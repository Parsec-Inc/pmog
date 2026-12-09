//! Soundtrack mixing.

use std::time::Duration;

pub const RATE: u32 = 48_000;
pub const CHANNELS: u16 = 2;
/// Crossfade between two screens' tracks.
pub const FADE: Duration = Duration::from_millis(1200);
/// How far ahead of the speakers the mix is written (Linux players). Bigger delays effects; smaller risks stutter.
pub const LEAD: Duration = Duration::from_millis(20);
/// Fade used when the game closes.
pub const FADE_OUT: Duration = Duration::from_millis(400);
pub const VOLUME: f32 = 0.6;
/// Volume change per key press, in percent.
pub const VOLUME_STEP: u8 = 10;
/// Effects over the soundtrack.
pub const SFX_VOLUME: f32 = 0.8;
/// Effects playing at once; more are dropped.
pub const SFX_VOICES: usize = 12;
/// Cues ignored right after joining a world, while the first state arrives.
pub const SFX_SETTLE: Duration = Duration::from_secs(2);
