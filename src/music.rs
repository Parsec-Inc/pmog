//! Soundtrack: one looping track per screen, crossfaded when the screen changes.

use std::f32::consts::FRAC_PI_2;
use std::io::Cursor;
use std::sync::{Arc, Mutex};
use std::sync::atomic::{AtomicU8, Ordering};
use std::time::Duration;

use lewton::inside_ogg::OggStreamReader;
use serde::{Deserialize, Serialize};

use crate::app::{App, Screen};
use crate::constants::music::{CHANNELS, FADE, FADE_OUT, RATE, SFX_VOICES, SFX_VOLUME, VOLUME, VOLUME_STEP};
use crate::duel::{Minigame, Phase};
use crate::game::{Category, Overlay};
use crate::sfx::{self, Sfx};

/// Volume and mute of one kind of sound.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct Level {
    /// 0 to 100.
    pub volume: u8,
    pub muted: bool,
}

impl Default for Level {
    fn default() -> Level {
        Level { volume: 100, muted: false }
    }
}

impl Level {
    /// What is actually heard: 0 when muted.
    pub fn heard(self) -> u8 {
        if self.muted { 0 } else { self.volume }
    }

    /// Moves the volume by `steps` presses; any change unmutes.
    pub fn step(&mut self, steps: i8) {
        let volume = (i16::from(self.volume) + i16::from(steps) * i16::from(VOLUME_STEP)).clamp(0, 100) as u8;
        if volume != self.volume {
            self.muted = false;
        }
        self.volume = volume;
    }
}

/// Settings of the audio screen.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Audio {
    pub music: Level,
    pub sfx: Level,
}

/// Perceived loudness grows slower than the slider: squaring feels even.
fn gain(heard: u8) -> f32 {
    let x = f32::from(heard) / 100.0;
    x * x
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Track {
    Intro,
    Mog,
    Duel,
    Staredown,
    Typing,
    Runway,
    Shop,
    Dlc,
}

/// In the order of `Track`. All 48 kHz stereo, cut to loop end to start.
const FILES: [&[u8]; 8] = [
    include_bytes!("../assets/ost/intro.ogg"),
    include_bytes!("../assets/ost/mog.ogg"),
    include_bytes!("../assets/ost/duel.ogg"),
    include_bytes!("../assets/ost/staredown.ogg"),
    include_bytes!("../assets/ost/typing.ogg"),
    include_bytes!("../assets/ost/runway.ogg"),
    include_bytes!("../assets/ost/shop.ogg"),
    include_bytes!("../assets/ost/dlc.ogg"),
];

/// "Play nothing": fade everything out.
const SILENCE: u8 = u8::MAX;
/// Fade everything out and end the stream.
const QUIT: u8 = u8::MAX - 1;

/// The track the current screen asks for.
pub fn track_for(app: &App) -> Track {
    if app.screen == Screen::Lobby {
        return Track::Intro;
    }
    let g = &app.game;
    if let Some(d) = &g.duel {
        return match d.game {
            _ if d.phase == Phase::Draft => Track::Duel,
            Minigame::Staredown => Track::Staredown,
            Minigame::Typing => Track::Typing,
            Minigame::FitCheck | Minigame::Photo => Track::Runway,
            _ => Track::Duel,
        };
    }
    match g.overlay {
        Overlay::Shop if matches!(g.shop_category(), Category::Dlc(_)) => Track::Dlc,
        Overlay::Shop => Track::Shop,
        Overlay::Inventory if matches!(g.inventory_tab, Category::Dlc(_)) => Track::Dlc,
        _ => Track::Mog,
    }
}

#[derive(Default)]
struct Voice {
    reader: Option<OggStreamReader<Cursor<&'static [u8]>>>,
    packet: Vec<i16>,
    at: usize,
    /// Position in the fade, 0 (silent) to 1.
    level: f32,
}

impl Voice {
    fn sample(&mut self, file: &'static [u8]) -> f32 {
        let mut rewound = false;
        while self.at >= self.packet.len() {
            if self.reader.is_none() {
                // A second rewind without a sample means a broken file: stay silent instead of spinning.
                if rewound {
                    return 0.0;
                }
                rewound = true;
                self.reader = OggStreamReader::new(Cursor::new(file)).ok();
            }
            match self.reader.as_mut().and_then(|r| r.read_dec_packet_itl().ok().flatten()) {
                Some(packet) => (self.packet, self.at) = (packet, 0),
                None => self.reader = None,
            }
        }
        self.at += 1;
        f32::from(self.packet[self.at - 1]) / 32768.0
    }
}

/// Endless interleaved stereo mix; ends only after `QUIT` has faded out.
struct Mixer {
    wanted: Arc<AtomicU8>,
    voices: [Voice; FILES.len()],
    channel: u16,
    target: u8,
    /// Heard volume of the music and of the effects, 0 to 100.
    gains: Arc<[AtomicU8; 2]>,
    /// Effects asked for and not yet started.
    cues: Arc<Mutex<Vec<Sfx>>>,
    /// Decoded effects, mono, in the order of `Sfx`.
    sounds: Vec<Vec<f32>>,
    /// Effects playing: which one and where it is.
    playing: Vec<(usize, usize)>,
    music_gain: f32,
    sfx_gain: f32,
}

fn decode(file: &'static [u8]) -> Vec<f32> {
    let Ok(mut reader) = OggStreamReader::new(Cursor::new(file)) else { return Vec::new() };
    let mut samples = Vec::new();
    while let Ok(Some(packet)) = reader.read_dec_packet_itl() {
        samples.extend(packet.into_iter().map(|s| f32::from(s) / 32768.0));
    }
    samples
}

impl Mixer {
    fn new(wanted: Arc<AtomicU8>, cues: Arc<Mutex<Vec<Sfx>>>, gains: Arc<[AtomicU8; 2]>) -> Mixer {
        let sounds = sfx::FILES.iter().map(|f| decode(f)).collect();
        Mixer { wanted, voices: Default::default(), channel: 0, target: SILENCE, gains, cues, sounds, playing: Vec::new(), music_gain: 1.0, sfx_gain: 1.0 }
    }
}

impl Iterator for Mixer {
    type Item = f32;

    fn next(&mut self) -> Option<f32> {
        if self.channel == 0 {
            self.target = self.wanted.load(Ordering::Relaxed);
            self.music_gain = gain(self.gains[0].load(Ordering::Relaxed));
            self.sfx_gain = gain(self.gains[1].load(Ordering::Relaxed));
            // try_lock: the audio thread never waits for the game thread.
            if let Ok(mut cues) = self.cues.try_lock() {
                for cue in cues.drain(..) {
                    if self.playing.len() < SFX_VOICES {
                        self.playing.push((cue as usize, 0));
                    }
                }
            }
        }
        let fade = if self.target == QUIT { FADE_OUT } else { FADE };
        let step = 1.0 / (fade.as_secs_f32() * RATE as f32);
        let (mut mix, mut audible) = (0.0, false);
        for (i, voice) in self.voices.iter_mut().enumerate() {
            let on = usize::from(self.target) == i;
            if !on && voice.level <= 0.0 {
                continue;
            }
            if self.channel == 0 {
                voice.level = if on { (voice.level + step).min(1.0) } else { (voice.level - step).max(0.0) };
            }
            // Equal power, so the crossfade does not dip in the middle.
            mix += voice.sample(FILES[i]) * (voice.level * FRAC_PI_2).sin();
            audible = true;
            // Lobby and mog screen resume where they were; the others start over next time.
            if !on && voice.level <= 0.0 && i > Track::Mog as usize && self.channel == CHANNELS - 1 {
                *voice = Voice::default();
            }
        }
        let mut effects = 0.0;
        for (id, at) in &self.playing {
            effects += self.sounds[*id].get(*at).copied().unwrap_or(0.0);
        }
        if self.channel == CHANNELS - 1 {
            for (_, at) in &mut self.playing {
                *at += 1;
            }
            let sounds = &self.sounds;
            self.playing.retain(|(id, at)| *at < sounds[*id].len());
        }
        if self.target == QUIT && !audible && self.playing.is_empty() && self.channel == 0 {
            return None;
        }
        self.channel = (self.channel + 1) % CHANNELS;
        Some((mix * VOLUME * self.music_gain + effects * SFX_VOLUME * self.sfx_gain).clamp(-1.0, 1.0))
    }
}

/// The running soundtrack. Without an audio device the game just stays silent.
pub struct Music {
    wanted: Arc<AtomicU8>,
    cues: Arc<Mutex<Vec<Sfx>>>,
    gains: Arc<[AtomicU8; 2]>,
    output: Option<output::Output>,
}

impl Music {
    pub fn start() -> Music {
        let wanted = Arc::new(AtomicU8::new(SILENCE));
        let cues = Arc::new(Mutex::new(Vec::new()));
        let gains = Arc::new([AtomicU8::new(100), AtomicU8::new(100)]);
        let output = output::Output::start(Mixer::new(wanted.clone(), cues.clone(), gains.clone()));
        Music { wanted, cues, gains, output }
    }

    pub fn set_audio(&self, audio: Audio) {
        self.gains[0].store(audio.music.heard(), Ordering::Relaxed);
        self.gains[1].store(audio.sfx.heard(), Ordering::Relaxed);
    }

    pub fn effect(&self, sound: Sfx) {
        // Capped: with no player draining it (no audio device) the queue must not grow for the whole session.
        if let Ok(mut cues) = self.cues.lock()
            && cues.len() < SFX_VOICES
        {
            cues.push(sound);
        }
    }

    pub fn play(&self, track: Option<Track>) {
        self.wanted.store(track.map_or(SILENCE, |t| t as u8), Ordering::Relaxed);
    }
}

impl Drop for Music {
    fn drop(&mut self) {
        self.wanted.store(QUIT, Ordering::Relaxed);
        if let Some(output) = self.output.take() {
            output.finish(FADE_OUT + Duration::from_secs(2));
        }
    }
}

/// Linux pipes into the system's player: linking ALSA would break the static musl binary.
#[cfg(target_os = "linux")]
mod output {
    use std::io::Write;
    use std::process::{Command, Stdio};
    use std::sync::mpsc::{self, Receiver};
    use std::thread;
    use std::os::fd::AsRawFd;
    use std::time::Duration;

    use super::Mixer;
    use crate::constants::music::{CHANNELS, LEAD, RATE};

    const PLAYERS: [(&str, &[&str]); 2] = [
        ("pacat", &["--raw", "--format=s16le", "--rate=48000", "--channels=2", "--latency-msec=30", "--process-time-msec=10"]),
        ("aplay", &["-q", "-t", "raw", "-f", "S16_LE", "-r", "48000", "-c", "2", "-B", "30000"]),
    ];
    /// 5 ms of stereo audio.
    const CHUNK: usize = 480;

    /// Signalled when the player has drained and exited.
    pub struct Output(Receiver<()>);

    impl Output {
        pub fn start(mut mixer: Mixer) -> Option<Output> {
            let (done, finished) = mpsc::channel();
            thread::Builder::new()
                .name("music".into())
                .spawn(move || {
                    play(&mut mixer);
                    let _ = done.send(());
                })
                .ok()
                .map(|_| Output(finished))
        }

        /// Waits for the player to drain the fade out, but never longer than `limit`: a hung player must not block quitting.
        pub fn finish(self, limit: Duration) {
            let _ = self.0.recv_timeout(limit);
        }
    }

    /// Bytes written to the pipe that the player has not read yet.
    fn queued(pipe: &std::process::ChildStdin) -> Option<usize> {
        let mut n: libc::c_int = 0;
        // SAFETY: FIONREAD writes one c_int through the pointer and touches nothing else.
        (unsafe { libc::ioctl(pipe.as_raw_fd(), libc::FIONREAD, &mut n) } == 0).then_some(n as usize)
    }

    /// Writes the mix to the first player that takes it. A new chunk goes out only when the pipe is nearly empty,
    /// so an effect never waits behind audio queued earlier. (Pacing by clock leaves a permanent backlog: the
    /// player reads nothing until it connects to the sound server, and whatever piled up before stays queued.)
    fn play(mixer: &mut Mixer) {
        for (program, args) in PLAYERS {
            let Ok(mut child) =
                Command::new(program).args(args).stdin(Stdio::piped()).stdout(Stdio::null()).stderr(Stdio::null()).spawn()
            else {
                continue;
            };
            let Some(mut pipe) = child.stdin.take() else { continue };
            let mut bytes = Vec::with_capacity(CHUNK * 2);
            // PMOG_AUDIO_LEAD_MS tunes the delay against stutter without rebuilding.
            let lead = std::env::var("PMOG_AUDIO_LEAD_MS").ok().and_then(|v| v.parse().ok()).map_or(LEAD, Duration::from_millis);
            let keep = (lead.as_secs_f64() * f64::from(RATE)) as usize * 2 * usize::from(CHANNELS);
            let chunk = Duration::from_secs_f64((CHUNK / usize::from(CHANNELS)) as f64 / f64::from(RATE));
            let done = loop {
                match queued(&pipe) {
                    Some(n) if n > keep => {
                        // A dead player never drains the pipe: stop waiting and let the next one try.
                        if child.try_wait().is_ok_and(|exited| exited.is_some()) {
                            break false;
                        }
                        thread::sleep(Duration::from_millis(1));
                        continue;
                    }
                    Some(_) => {}
                    None => thread::sleep(chunk), // shortcut: no FIONREAD, fall back to real-time pacing
                }
                bytes.clear();
                bytes.extend(mixer.by_ref().take(CHUNK).flat_map(|s| ((s * 32767.0) as i16).to_le_bytes()));
                if bytes.is_empty() {
                    break true;
                }
                if pipe.write_all(&bytes).is_err() {
                    break false;
                }
            };
            drop(pipe);
            let _ = child.wait();
            if done {
                return;
            }
        }
    }
}

#[cfg(not(target_os = "linux"))]
mod output {
    use std::num::NonZero;
    use std::thread;
    use std::time::Duration;

    use rodio::{ChannelCount, DeviceSinkBuilder, MixerDeviceSink, SampleRate, Source};

    use super::Mixer;
    use crate::constants::music::{CHANNELS, FADE_OUT, RATE};

    impl Source for Mixer {
        fn current_span_len(&self) -> Option<usize> {
            None
        }
        fn channels(&self) -> ChannelCount {
            NonZero::new(CHANNELS).expect("stereo")
        }
        fn sample_rate(&self) -> SampleRate {
            NonZero::new(RATE).expect("non-zero rate")
        }
        fn total_duration(&self) -> Option<Duration> {
            None
        }
    }

    pub struct Output(MixerDeviceSink);

    impl Output {
        pub fn start(mixer: Mixer) -> Option<Output> {
            let mut sink = DeviceSinkBuilder::open_default_sink().ok()?;
            sink.log_on_drop(false);
            sink.mixer().add(mixer);
            Some(Output(sink))
        }

        pub fn finish(self, _limit: Duration) {
            thread::sleep(FADE_OUT + Duration::from_millis(100));
            drop(self.0); // closes the device once the fade has played
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const SECOND: usize = RATE as usize * CHANNELS as usize;

    #[test]
    fn levels_step_clamp_and_unmute() {
        let mut level = Level { volume: 90, muted: true };
        assert_eq!(level.heard(), 0);
        level.step(1);
        assert_eq!((level.volume, level.muted), (100, false));
        level.step(1);
        assert_eq!(level.volume, 100);
        level.step(-20);
        assert_eq!(level.volume, 0);
    }

    #[test]
    fn gains_scale_and_silence_the_mix() {
        let wanted = Arc::new(AtomicU8::new(Track::Mog as u8));
        let loud = |music: u8, sfx: u8| {
            let gains = Arc::new([AtomicU8::new(music), AtomicU8::new(sfx)]);
            let cues = Arc::new(Mutex::new(vec![Sfx::MogPerfect1]));
            Mixer::new(wanted.clone(), cues, gains).take(SECOND).fold(0.0f32, |m, s| m.max(s.abs()))
        };
        assert_eq!(loud(0, 0), 0.0);
        assert!(loud(100, 0) > 0.0 && loud(0, 100) > 0.0);
        assert!(loud(50, 0) < loud(100, 0) && loud(0, 50) < loud(0, 100));
    }

    #[test]
    fn every_track_decodes_in_the_expected_format() {
        for file in FILES {
            let reader = OggStreamReader::new(Cursor::new(file)).expect("ogg vorbis");
            assert_eq!((reader.ident_hdr.audio_sample_rate, u16::from(reader.ident_hdr.audio_channels)), (RATE, CHANNELS));
        }
    }

    #[test]
    fn mixer_crossfades_loops_and_ends_on_quit() {
        let wanted = Arc::new(AtomicU8::new(Track::Mog as u8));
        let mut mixer = Mixer::new(wanted.clone(), Default::default(), Arc::new([AtomicU8::new(100), AtomicU8::new(100)]));
        let level = |m: &Mixer, t: Track| m.voices[t as usize].level;
        // The mog track is 30 s long: 31 s goes past the loop point.
        assert!(mixer.by_ref().take(31 * SECOND).skip(30 * SECOND).any(|s| s != 0.0));

        wanted.store(Track::Shop as u8, Ordering::Relaxed);
        let halfway: Vec<f32> = mixer.by_ref().take(SECOND / 2).collect();
        assert!(level(&mixer, Track::Mog) > 0.0 && level(&mixer, Track::Shop) > 0.0);
        assert!(halfway.iter().skip(SECOND / 4).any(|s| s.abs() > 0.01), "audible while crossfading");
        // Both voices are decoded and summed in the same loop: the incoming one has really been playing.
        assert!(mixer.voices[Track::Shop as usize].at > 0 && !mixer.voices[Track::Shop as usize].packet.is_empty(), "incoming track plays");
        mixer.by_ref().take(SECOND).count();
        assert_eq!((level(&mixer, Track::Mog), level(&mixer, Track::Shop)), (0.0, 1.0));
        assert!(mixer.voices[Track::Mog as usize].reader.is_some(), "mog resumes where it was");

        // An effect is mixed on top of the music, as long as it lasts.
        let silent = Arc::new(AtomicU8::new(SILENCE));
        let cues = Arc::new(Mutex::new(vec![Sfx::MogPerfect1]));
        let mut effects = Mixer::new(silent, cues, Arc::new([AtomicU8::new(100), AtomicU8::new(100)]));
        assert!(effects.by_ref().take(SECOND / 2).any(|s| s.abs() > 0.05), "effect is audible");
        assert!(effects.by_ref().take(2 * SECOND).skip(SECOND).all(|s| s == 0.0), "effect ends");

        wanted.store(QUIT, Ordering::Relaxed);
        let tail: Vec<f32> = mixer.by_ref().take(SECOND).collect();
        let fade_samples = (FADE_OUT.as_secs_f32() * SECOND as f32) as usize;
        assert!(tail[..SECOND / 20].iter().any(|s| s.abs() > 0.01), "fades out instead of cutting");
        assert!(tail.len().abs_diff(fade_samples) < SECOND / 10, "ends when the fade ends: {}", tail.len());
    }
}
