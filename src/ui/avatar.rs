//! The avatar on screen: own face in the corner, the avatar shop and players' profiles.

use std::time::Instant;

use ratatui::prelude::*;
use ratatui::widgets::{Block, Clear, Paragraph, Wrap};

use super::{centered, dlc_tags, fg, key_style, popup_area, rank_color, sprite_lines};
use crate::avatar::{self, Avatar, Kind, Mood, Pixels};
use crate::constants::avatar::{AVATAR_HEIGHT, AVATAR_WIDTH};
use crate::sprites::Rgb;
use crate::dlc::{self, DlcPublic};
use crate::game::{Game, Player, Rank};
use crate::protocol::PlayerId;
use crate::utils::format_mp;

/// Columns and rows a face takes on screen.
pub const FACE_COLS: u16 = crate::constants::avatar::AVATAR_WIDTH as u16;
pub const FACE_ROWS: u16 = crate::constants::avatar::AVATAR_HEIGHT.div_ceil(2) as u16;

/// Pixels from the top of the portrait to the foot of the shoulders.
const PORTRAIT_HEIGHT: usize = AVATAR_HEIGHT + 4;
/// One breath, and how long of it the head sits a pixel lower.
const BREATH_MS: u128 = 2_800;
const SPARKS: usize = 7;

/// Pixels of a face, with the forehead number of the DLCs `viewer` owns; `public` is only built for owners.
fn face(avatar: &Avatar, mood: Mood, viewer: &Player, public: impl FnOnce() -> DlcPublic) -> Pixels {
    let mut owned = dlc::owned_by(viewer).peekable();
    let forehead = owned.peek().is_some().then(public).and_then(|public| owned.find_map(|d| d.forehead(&public)));
    avatar::compose(avatar, mood, forehead)
}

/// Height of the corner panel: the portrait plus its border.
pub fn corner_height() -> u16 {
    PORTRAIT_HEIGHT.div_ceil(2) as u16 + 2
}

/// Color of the aura behind the portrait: the rank's, unless the face is reacting.
fn aura_rgb(rank: Rank, mood: Mood) -> Rgb {
    match (mood, rank_color(rank)) {
        (Mood::Mogged | Mood::Sad, _) => (220, 50, 60),
        (Mood::Smug | Mood::Proud, _) => (255, 210, 70),
        (_, Color::Rgb(r, g, b)) => (r, g, b),
        (_, Color::Green) => (70, 200, 110),
        (_, Color::Cyan) => (60, 200, 220),
        (_, Color::Blue) => (60, 110, 230),
        (_, Color::Magenta) => (200, 70, 210),
        (_, Color::Yellow) => (240, 200, 60),
        (_, Color::Red) => (220, 70, 60),
        _ => (170, 175, 190),
    }
}

/// The corner portrait, `width` pixels wide and `t` milliseconds into its animation: an aura behind a breathing
/// head, shoulders in the same color and sparks rising beside them.
fn portrait(face: &Pixels, width: usize, aura: Rgb, t: u128) -> Pixels {
    let shade = |percent: u16| {
        let c = |v: u8| (u16::from(v) * percent / 100).min(255) as u8;
        Some((c(aura.0), c(aura.1), c(aura.2)))
    };
    let mut out: Pixels = vec![vec![None; width]; PORTRAIT_HEIGHT];
    let mid = (width as f32 - 1.0) / 2.0;
    let breath = usize::from(t % BREATH_MS > BREATH_MS / 2);
    let pulse = ((t % BREATH_MS) as f32 / BREATH_MS as f32 * std::f32::consts::TAU).sin();
    for (y, row) in out.iter_mut().enumerate() {
        for (x, px) in row.iter_mut().enumerate() {
            // Two rings of aura behind the head.
            let d = ((x as f32 - mid) / (15.0 + pulse)).hypot((y as f32 - 15.0) / (16.0 + pulse));
            *px = match d {
                d if d < 0.8 => shade(34),
                d if d < 1.0 => shade(20),
                _ => None,
            };
            // Shoulders, lit from the left, with the neckline under the chin.
            if y >= 24 {
                let from_mid = (x as f32 - mid).abs();
                if from_mid <= 7.0 + (y - 24) as f32 * 1.4 {
                    *px = match x as f32 - mid {
                        _ if from_mid < (29.0 - y as f32).max(0.0) => shade(40),
                        side if side < -5.0 => shade(115),
                        side if side > 5.0 => shade(60),
                        _ => shade(85),
                    };
                }
            }
        }
    }
    let left = width.saturating_sub(AVATAR_WIDTH) / 2;
    for (y, row) in face.iter().enumerate() {
        for (x, px) in row.iter().enumerate() {
            if let (Some(color), Some(dst)) = (px, out.get_mut(y + breath).and_then(|r| r.get_mut(left + x))) {
                *dst = Some(*color);
            }
        }
    }
    for i in 0..SPARKS {
        let phase = (t as usize / 120 + i * 11) % PORTRAIT_HEIGHT;
        // Alternating sides, clear of the face.
        let off = 13.0 + (i * 5 % 7) as f32;
        let x = (mid + if i % 2 == 0 { -off } else { off }).round();
        if x >= 0.0 && (x as usize) < width {
            out[PORTRAIT_HEIGHT - 1 - phase][x as usize] = shade(if phase % 4 < 2 { 150 } else { 100 });
        }
    }
    out
}

/// The own face, reacting to the last mog.
pub fn draw_corner(f: &mut Frame, area: Rect, g: &Game, now: Instant) {
    let (rank, mood) = (g.player.rank(), g.mood(now));
    let block = Block::bordered()
        .title(" Você ")
        .title(Line::styled(format!(" {} ", rank.label()), fg(rank_color(rank)).bold()).right_aligned())
        .title_bottom(Line::from(" [A] avatar ").right_aligned());
    let inner = block.inner(area);
    f.render_widget(block, area);
    let face = face(&g.player.avatar, mood, &g.player, || dlc::public(&g.player));
    let t = now.saturating_duration_since(g.started).as_millis();
    let pixels = portrait(&face, usize::from(inner.width), aura_rgb(rank, mood), t);
    f.render_widget(Paragraph::new(sprite_lines(&pixels, false)), inner);
}

/// Avatar shop: preview on the left, the parts of the current tab on the right.
pub fn draw_editor(f: &mut Frame, g: &Game, now: Instant) {
    let popup = popup_area(f.area(), 80, 80);
    f.render_widget(Clear, popup);
    let block = Block::bordered().title(" Avatar ").title_bottom(
        Line::from(vec![
            Span::styled(" ←→ ", key_style()),
            " parte ".into(),
            Span::styled(" ↑↓ ", key_style()),
            " opção ".into(),
            Span::styled(" Enter ", key_style()),
            " usar/comprar ".into(),
            Span::styled(" Esc ", key_style()),
            " fechar ".into(),
        ])
        .centered(),
    );
    let inner = block.inner(popup);
    f.render_widget(block, popup);
    let [left, right] = Layout::horizontal([Constraint::Length(FACE_COLS + 4), Constraint::Min(20)]).areas(inner);

    let editor = &g.avatar_editor;
    let p = &g.player;
    let preview = face(&editor.preview(&p.avatar), g.idle_mood(now), p, || dlc::public(p));
    f.render_widget(Paragraph::new(sprite_lines(&preview, false)), centered(left, FACE_COLS, FACE_ROWS));

    let tabs: Vec<Span> = Kind::ALL
        .iter()
        .enumerate()
        .flat_map(|(i, k)| {
            let style = if i == editor.tab { Style::new().bg(Color::Magenta).fg(Color::Black).bold() } else { fg(Color::Gray) };
            [Span::styled(format!(" {} ", k.label()), style), Span::raw(" ")]
        })
        .collect();
    let mut lines = vec![Line::from(tabs), Line::raw("")];
    let worn = p.avatar.get(editor.kind());
    for (i, d) in editor.kind().parts().enumerate() {
        let (status, color) = match d.block(p) {
            _ if d.part == worn => ("usando".to_string(), Color::LightGreen),
            Some(avatar::Block::Owned) => (d.block_label(avatar::Block::Owned), Color::Cyan),
            Some(block) => (d.block_label(block), Color::DarkGray),
            None => (format!("{} MP", format_mp(d.cost)), Color::Yellow),
        };
        let here = i == editor.cursor;
        lines.push(Line::from(vec![
            Span::styled(if here { "▶ " } else { "  " }, fg(Color::Magenta).bold()),
            Span::styled(format!("{:<24}", d.name), if here { Style::new().bold() } else { Style::new() }),
            Span::styled(status, fg(color)),
        ]));
    }
    lines.push(Line::raw(""));
    let d = editor.selected();
    let note = if editor.confirm == Some(d.part) {
        Line::styled(format!("Enter de novo para comprar {} por {} MP.", d.name, format_mp(d.cost)), fg(Color::Yellow).bold())
    } else if let Some(why) = d.purchase_block(p).filter(|_| !p.owns_part(d.part)) {
        Line::styled(why, fg(Color::Red))
    } else {
        Line::styled(format!("Você tem {} MP.", format_mp(p.mp)), fg(Color::Gray))
    };
    lines.push(note);
    f.render_widget(Paragraph::new(lines).wrap(Wrap { trim: false }), right);
}

/// A player's profile: face, rank, numbers and DLC tags; `id` `None` is the own one.
pub fn draw_profile(f: &mut Frame, g: &Game, id: Option<PlayerId>, now: Instant) {
    let peer = id.and_then(|id| g.peers.iter().find(|p| p.id == id));
    let own;
    let who = match peer {
        Some(p) => p,
        None => {
            own = g.own_peer(now);
            &own
        }
    };
    let mood = who.reacting(now).unwrap_or_else(|| g.idle_mood(now));
    let popup = popup_area(f.area(), 70, 60);
    f.render_widget(Clear, popup);
    let block = Block::bordered()
        .title(" Perfil ")
        .title_bottom(Line::from(vec![Span::styled(" ↑↓ ", key_style()), " outro jogador ".into(), Span::styled(" Esc ", key_style()), " fechar ".into()]).centered());
    let inner = block.inner(popup);
    f.render_widget(block, popup);
    let [left, right] = Layout::horizontal([Constraint::Length(FACE_COLS + 4), Constraint::Min(20)]).areas(inner);
    let shown = face(&who.avatar, mood, &g.player, || who.dlc.clone());
    f.render_widget(Paragraph::new(sprite_lines(&shown, false)), centered(left, FACE_COLS, FACE_ROWS));

    let rank = Rank::from_lifetime(who.lifetime);
    let mut title = vec![];
    if let Some(tag) = &who.clan_tag {
        title.push(Span::styled(format!("[{tag}] "), fg(Color::Cyan)));
    }
    title.push(Span::styled(who.name.clone(), Style::new().bold()));
    title.push(Span::styled(format!("  {}", rank.label()), fg(rank_color(rank)).bold()));
    title.extend(dlc_tags(&g.player, &who.dlc, who.statuses.iter().filter(|(_, until)| now < *until).map(|(st, _)| *st)));
    let mut lines = vec![Line::from(title), Line::raw("")];
    let row = |label: &str, value: String| Line::from(vec![Span::styled(format!("{label:<10}"), fg(Color::Gray)), Span::raw(value)]);
    lines.push(row("MP", format_mp(who.mp)));
    lines.push(row("Total", format_mp(who.lifetime)));
    lines.push(row("Poder", format_mp(who.attack)));
    lines.push(row("Defesa", format_mp(who.defense)));
    lines.push(row("Streak", who.streak.to_string()));
    lines.push(Line::raw(""));
    let parts: Vec<&str> = Kind::ALL.iter().map(|k| avatar::def(who.avatar.get(*k)).name).collect();
    lines.push(Line::styled(format!("Usando: {}", parts.join(", ")), fg(Color::DarkGray)));
    f.render_widget(Paragraph::new(lines).wrap(Wrap { trim: true }), right);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_portrait_keeps_the_whole_face_at_any_width_and_breath() {
        let face = avatar::compose(&Avatar::default(), Mood::Neutral, None);
        let drawn = face.iter().flatten().flatten().count();
        for (width, t, down) in [(25, 0, 0), (60, BREATH_MS - 1, 1)] {
            let px = portrait(&face, width, (200, 70, 210), t);
            assert_eq!((px.len(), px[0].len()), (PORTRAIT_HEIGHT, width));
            let left = (width - AVATAR_WIDTH) / 2;
            let kept = (0..AVATAR_HEIGHT).flat_map(|y| (0..AVATAR_WIDTH).map(move |x| (x, y)));
            assert_eq!(kept.filter(|&(x, y)| face[y][x].is_some() && px[y + down][left + x] == face[y][x]).count(), drawn);
        }
    }
}
