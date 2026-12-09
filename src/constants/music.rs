//! Soundtrack mixing.

use std::time::Duration;

pub const RATE: u32 = 48_000;
pub const CHANNELS: u16 = 2;
/// Crossfade between two screens' tracks.
pub const FADE: Duration = Duration::from_millis(1200);
/// Fade used when the game closes.
pub const FADE_OUT: Duration = Duration::from_millis(400);
pub const VOLUME: f32 = 0.6;
