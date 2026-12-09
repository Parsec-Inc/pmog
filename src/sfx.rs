//! Sound effects: picks the effect for what changed on screen since the last frame.

use std::time::Instant;

use rand::seq::SliceRandom;

use crate::app::{App, Confirm, Screen};
use crate::constants::music::SFX_SETTLE;
use crate::duel::{Board, DuelView, Phase};
use crate::avatar::Avatar;
use crate::items::Category;
use crate::game::{Overlay, Rank, TimingTier, Tone};
use crate::protocol::Fx;

macro_rules! sounds {
    ($($id:ident = $file:literal),* $(,)?) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum Sfx { $($id),* }

        /// In the order of `Sfx`.
        pub const FILES: &[&[u8]] = &[$(include_bytes!(concat!("../assets/sfx/", $file, ".ogg"))),*];
    };
}

sounds! {
    MogBad1 = "mog_bad_1", MogBad2 = "mog_bad_2", MogOk1 = "mog_ok_1", MogOk2 = "mog_ok_2",
    MogGood1 = "mog_good_1", MogGood2 = "mog_good_2",
    MogPerfect1 = "mog_perfect_1", MogPerfect2 = "mog_perfect_2", MogPerfect3 = "mog_perfect_3", MogPerfect4 = "mog_perfect_4",
    HitTaken1 = "hit_taken_1", HitTaken2 = "hit_taken_2", HitTaken3 = "hit_taken_3", HitTakenHeavy = "hit_taken_heavy",
    Mew = "mew",
    ShieldBlock = "fx_shield_block", ShieldBounce = "fx_shield_bounce", MirrorHeld = "fx_mirror_held",
    MirrorCracked = "fx_mirror_cracked", TapeSaved = "fx_tape_saved", Combo = "fx_combo", IceBounce = "fx_ice_bounce",
    Rush = "fx_rush", ItemUse1 = "item_use_1", ItemUse2 = "item_use_2", Potion = "item_potion",
    Invite = "invite_received", QueueJoin = "queue_join",
    Tick1 = "countdown_tick_1", Tick2 = "countdown_tick_2", Tick3 = "countdown_tick_3", Go = "countdown_go",
    KeyOk = "key_ok", KeyErr = "key_err", RhythmHit = "rhythm_hit", MacrosRight = "macros_right", MacrosWrong = "macros_wrong",
    RoundWin = "round_win", RoundLose = "round_lose", DuelWin = "duel_win", DuelLose = "duel_lose",
    ShopBuy = "shop_buy", ShopFail = "shop_fail", RankUp = "rank_up", Achievement = "achievement",
    UiMove = "ui_move", UiConfirm = "ui_confirm", UiCancel = "ui_cancel", Chat = "chat_msg",
    StaredownGo = "staredown_go", StaredownPress = "staredown_press",
    DraftMove = "draft_move", DraftPick = "draft_pick", DraftTurn = "draft_turn",
    MgHit1 = "mg_hit_1", MgHit2 = "mg_hit_2", MgHit3 = "mg_hit_3", MgMiss = "mg_miss", MgTick = "mg_tick", Shutter = "mg_shutter",
    DuelDraw = "duel_draw", AvatarEquip = "avatar_equip",
    ClanInvite = "clan_invite", ClanJoin = "clan_join", ClanLeave = "clan_leave",
    Disconnect = "disconnect", UpdateAvailable = "update_available", Alert = "alert",
}

use Sfx::*;

/// One of `group`, so repeated actions do not sound the same.
fn any(group: &[Sfx]) -> Sfx {
    *group.choose(&mut rand::thread_rng()).expect("non-empty group")
}

#[derive(Default)]
struct Typing {
    typed: usize,
    errors: u32,
}

/// What the last scan saw; the next scan plays what differs.
#[derive(Default)]
pub struct Cues {
    screen: Option<Screen>,
    joined: Option<Instant>,
    mog: Option<Instant>,
    taken: Option<Instant>,
    fx: Option<Instant>,
    used: Option<Instant>,
    shop_result: Option<Instant>,
    mews: u64,
    rank: Option<Rank>,
    achievements: usize,
    invites: usize,
    queued: bool,
    unread: usize,
    overlay: Option<Overlay>,
    lobby_cursor: usize,
    shop_cursor: usize,
    inventory: (usize, Option<Category>),
    duel: Option<(Phase, u32)>,
    countdown_left: Option<u64>,
    typing: Typing,
    macros: (usize, u32),
    rhythm_hits: u32,
    /// Hits and misses of the minigame being played, as that game counts them.
    progress: (usize, usize),
    staredown: (bool, bool),
    draft: (usize, bool, usize),
    avatar: Option<Avatar>,
    clan_tag: Option<String>,
    clan_invites: usize,
    update_asked: bool,
    banner: Option<Instant>,
}

fn fx_sound(fx: Fx) -> Sfx {
    match fx {
        Fx::ShieldBlocked => ShieldBlock,
        Fx::ShieldBounced => ShieldBounce,
        Fx::AngleStrike | Fx::ComboHit | Fx::CologneHit => Combo,
        Fx::MirrorHeld => MirrorHeld,
        Fx::MirrorCracked => MirrorCracked,
        Fx::TapeSaved => TapeSaved,
        Fx::RushPress => Rush,
        Fx::IceBounced => IceBounce,
    }
}

impl Cues {
    /// Effects for what changed since the previous call. Silent while a world's first state is still arriving.
    pub fn scan(&mut self, app: &App, now: Instant) -> Vec<Sfx> {
        let mut out = Vec::new();
        let g = &app.game;
        let left_world = self.screen == Some(Screen::Playing) && app.screen == Screen::Lobby;
        if self.screen != Some(app.screen) {
            self.screen = Some(app.screen);
            // Only a world's first state needs time to settle; the lobby's menus sound right away.
            self.joined = (app.screen == Screen::Playing).then_some(now);
        }
        // These come from the app, not from a world's state, so they never wait for it to settle.
        if left_world && app.notice.as_ref().is_some_and(|(tone, _)| *tone == Tone::Bad) {
            out.push(Disconnect);
        }
        let asking = app.confirm == Some(Confirm::Update);
        if asking && !std::mem::replace(&mut self.update_asked, asking) {
            out.push(UpdateAvailable);
        }
        self.update_asked = asking;
        let settled = self.joined.is_none_or(|t| now.saturating_duration_since(t) >= SFX_SETTLE);
        let mut play = |s: Sfx| {
            if settled {
                out.push(s);
            }
        };

        let seen = |slot: &mut Option<Instant>, at: Option<Instant>| at.is_some() && std::mem::replace(slot, at) != at;
        if seen(&mut self.mog, g.last_mog.map(|h| h.at)) {
            play(match g.last_mog.map(|h| h.tier) {
                Some(TimingTier::Bad) => any(&[MogBad1, MogBad2]),
                Some(TimingTier::Ok) => any(&[MogOk1, MogOk2]),
                Some(TimingTier::Good) => any(&[MogGood1, MogGood2]),
                _ => any(&[MogPerfect1, MogPerfect2, MogPerfect3, MogPerfect4]),
            });
        }
        if seen(&mut self.taken, g.last_taken.as_ref().map(|h| h.at)) {
            let heavy = g.last_taken.as_ref().is_some_and(|h| h.intensity() >= 1.6);
            play(if heavy { HitTakenHeavy } else { any(&[HitTaken1, HitTaken2, HitTaken3]) });
        }
        if seen(&mut self.fx, g.last_fx.map(|(at, _)| at))
            && let Some((_, fx)) = g.last_fx
        {
            play(fx_sound(fx));
        }
        if seen(&mut self.used, g.last_used.map(|(at, _)| at))
            && let Some((_, item)) = g.last_used
        {
            play(if format!("{item:?}").contains("Potion") { Potion } else { any(&[ItemUse1, ItemUse2]) });
        }
        if seen(&mut self.shop_result, g.shop_result.as_ref().map(|r| r.2)) {
            play(if g.shop_result.as_ref().is_some_and(|r| r.0) { ShopBuy } else { ShopFail });
        }

        if g.player.mews > std::mem::replace(&mut self.mews, g.player.mews) {
            play(Mew);
        }
        let rank = g.player.rank();
        if self.rank.replace(rank).is_some_and(|old| rank > old) {
            play(RankUp);
        }
        if g.player.achievements.len() > std::mem::replace(&mut self.achievements, g.player.achievements.len()) {
            play(Achievement);
        }
        if g.invites.len() > std::mem::replace(&mut self.invites, g.invites.len()) {
            play(Invite);
        }
        if g.queued.is_some() && !std::mem::replace(&mut self.queued, g.queued.is_some()) {
            play(QueueJoin);
        }
        self.queued = g.queued.is_some();
        if g.chat.unread() > std::mem::replace(&mut self.unread, g.chat.unread()) {
            play(Chat);
        }

        if g.clan.pending() > std::mem::replace(&mut self.clan_invites, g.clan.pending()) {
            play(ClanInvite);
        }
        match (std::mem::replace(&mut self.clan_tag, g.clan_tag.clone()), &g.clan_tag) {
            (None, Some(_)) => play(ClanJoin),
            (Some(_), None) => play(ClanLeave),
            _ => {}
        }
        if self.avatar.replace(g.player.avatar).is_some_and(|old| old != g.player.avatar) {
            play(AvatarEquip);
        }
        match &g.duel {
            Some(d) => self.scan_duel(d, g.duel_elapsed(now), g.draft_cursor, &mut play),
            None => {
                self.duel = None;
                self.countdown_left = None;
                let overlay = (app.screen == Screen::Playing).then_some(g.overlay);
                match (self.overlay.replace(overlay.unwrap_or(Overlay::None)), overlay) {
                    (Some(Overlay::None), Some(o)) if o != Overlay::None => play(UiConfirm),
                    (Some(old), Some(Overlay::None)) if old != Overlay::None => play(UiCancel),
                    _ => {}
                }
                if std::mem::replace(&mut self.lobby_cursor, app.lobby_cursor) != app.lobby_cursor && app.screen == Screen::Lobby {
                    play(UiMove);
                }
                if std::mem::replace(&mut self.shop_cursor, g.shop_cursor) != g.shop_cursor && overlay == Some(Overlay::Shop) {
                    play(UiMove);
                }
                let inventory = (g.inventory_cursor, Some(g.inventory_tab));
                if std::mem::replace(&mut self.inventory, inventory) != inventory && overlay == Some(Overlay::Inventory) {
                    play(UiMove);
                }
            }
        }
        // A warning banner only speaks when nothing else did.
        let banner = g.banner.as_ref().map(|b| b.until);
        if banner.is_some() && std::mem::replace(&mut self.banner, banner) != banner && g.banner.as_ref().is_some_and(|b| b.tone == Tone::Bad) && out.is_empty() && settled {
            out.push(Alert);
        }
        out
    }

    fn scan_duel(&mut self, d: &DuelView, elapsed: f64, cursor: usize, play: &mut impl FnMut(Sfx)) {
        let before = self.duel.replace((d.phase, d.round));
        if before.is_none() {
            self.draft = (0, false, 0);
        }
        let entered = before != Some((d.phase, d.round));
        if d.phase == Phase::Countdown {
            let left = ((d.phase_len_ms as f64 / 1000.0 - elapsed).ceil().max(0.0)) as u64;
            if self.countdown_left.replace(left) != Some(left) && (1..=3).contains(&left) {
                play([Tick1, Tick2, Tick3][left as usize - 1]);
            }
        } else {
            self.countdown_left = None;
        }
        if entered {
            match d.phase {
                Phase::Play if matches!(before, Some((Phase::Countdown | Phase::Show, _))) => play(Go),
                Phase::RoundOver => match d.i_won_round {
                    Some(true) => play(RoundWin),
                    Some(false) => play(RoundLose),
                    None => {}
                },
                Phase::Finished => match d.i_won {
                    Some(Some(true)) => play(DuelWin),
                    Some(Some(false)) => play(DuelLose),
                    Some(None) => play(DuelDraw),
                    None => {}
                },
                _ => {}
            }
        }
        match &d.board {
            Board::Typing { mine, .. } => {
                if mine.typed > std::mem::replace(&mut self.typing.typed, mine.typed) {
                    play(KeyOk);
                }
                if mine.errors > std::mem::replace(&mut self.typing.errors, mine.errors) {
                    play(KeyErr);
                }
            }
            Board::Macros { mine, .. } => {
                if mine.solved > std::mem::replace(&mut self.macros.0, mine.solved) {
                    play(MacrosRight);
                }
                if mine.errors > std::mem::replace(&mut self.macros.1, mine.errors) {
                    play(MacrosWrong);
                }
            }
            Board::Rhythm { mine, .. } => {
                if mine.hits > std::mem::replace(&mut self.rhythm_hits, mine.hits) {
                    play(RhythmHit);
                }
            }
            Board::Staredown { go, i_pressed, .. } => {
                let (was_go, was_pressed) = std::mem::replace(&mut self.staredown, (*go, *i_pressed));
                if *go && !was_go {
                    play(StaredownGo);
                }
                if *i_pressed && !was_pressed {
                    play(StaredownPress);
                }
            }
            Board::Draft { picks, my_turn } => {
                let (was_cursor, was_turn, was_picks) = std::mem::replace(&mut self.draft, (cursor, *my_turn, picks.len()));
                if picks.len() > was_picks {
                    play(DraftPick);
                }
                if cursor != was_cursor {
                    play(DraftMove);
                }
                if *my_turn && !was_turn {
                    play(DraftTurn);
                }
            }
            board => {
                let (good, bad) = progress(board);
                let (was_good, was_bad) = std::mem::replace(&mut self.progress, (good, bad));
                if bad > was_bad {
                    play(MgMiss);
                }
                if good > was_good {
                    play(match board {
                        Board::Photo { .. } => Shutter,
                        Board::Mewing { .. } | Board::Posture { .. } => MgTick,
                        _ => any(&[MgHit1, MgHit2, MgHit3]),
                    });
                }
            }
        }
        if entered && d.phase == Phase::Countdown {
            self.typing = Typing::default();
            self.macros = (0, 0);
            self.rhythm_hits = 0;
            self.progress = (0, 0);
            self.staredown = (false, false);
        }
    }
}

fn placed<T>(v: &[Option<T>]) -> usize {
    v.iter().flatten().count()
}

/// How many things the player got right and wrong so far in a minigame, as that game counts them.
fn progress(board: &Board) -> (usize, usize) {
    match board {
        Board::Skincare { mine, .. } => (mine.steps, usize::from(mine.failed)),
        Board::Mewing { mine, .. } => (*mine as usize, 0),
        Board::Angle { mine, .. } => (mine.len(), 0),
        Board::Hunter { mine, .. } | Board::Hair { mine, .. } => (mine.hits as usize, mine.mistakes as usize),
        Board::Jawline { mine, .. } => (mine.cursor, mine.error as usize),
        Board::Posture { mine, .. } => (mine.presses.len(), 0),
        Board::FitCheck { mine, .. } => (mine.locked.len(), 0),
        Board::Hydration { mine, .. } => (usize::from(mine.locked), 0),
        Board::Photo { mine, .. } => (placed(mine), 0),
        Board::Status { mine, .. } => (mine.len(), 0),
        Board::ReverseMog { mine, .. } => (placed(mine), 0),
        Board::Brow { mine, .. } => (placed(mine), 0),
        _ => (0, 0),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::server::Ports;

    #[test]
    fn plays_a_sound_for_what_changed() {
        let now = Instant::now();
        let mut app = App::new("a".into(), "b".into(), None, None, Ports::default());
        let mut cues = Cues::default();
        assert!(cues.scan(&app, now).is_empty());
        app.lobby_cursor = 1;
        let later = now + SFX_SETTLE;
        assert_eq!(cues.scan(&app, later), [UiMove]);
        assert!(cues.scan(&app, later).is_empty());
    }

    #[test]
    fn every_effect_decodes() {
        for file in FILES {
            lewton::inside_ogg::OggStreamReader::new(std::io::Cursor::new(*file)).expect("ogg vorbis");
        }
    }
}
