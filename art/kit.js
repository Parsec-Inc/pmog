// @ts-check
// The sprite standard: 32 px, 30 frames, 3D forms banded by their normals under one key from the top left.
import { rampFrom, buildPalette, registerPalette, shapeRect, shapePoly, shapeEllipse, shapeOp, formFlat, formRound, paintSurface, Z } from './engine/pixelcore.js';

export const N = 32, FRAMES = 30, TAU = Math.PI * 2;
const KEY = /** @type {[number, number]} */ ([-0.6, -0.8]);
const ramp = (c) => rampFrom(c, 6);
export const GOLD = ramp([0x3d1c08, 0x7a3a0a, 0xb86c10, 0xeaa81c, 0xffd94a, 0xfff6c0]);
export const AURA = ramp([0x230a45, 0x45127a, 0x6c1ea8, 0x9c2cc8, 0xd648d0, 0xff9ae8]);
export const SPARK = ramp([0x2f6fa8, 0x4fa4d8, 0x8ad8ff, 0xc4efff, 0xe8faff, 0xffffff]);
export const SKIN = ramp([0x3c1c14, 0x6e3a28, 0xa8664a, 0xd8946a, 0xf4bc90, 0xffe0c0]);
export const HAIR = ramp([0x170c08, 0x2c180e, 0x482816, 0x6c3e20, 0x945c30, 0xbe8448]);
export const RED = ramp([0x30040c, 0x62081a, 0x9c1028, 0xd22436, 0xf4545a, 0xff9c96]);
export const BLUE = ramp([0x081038, 0x10246c, 0x1c44a8, 0x2c6cdc, 0x58a0f8, 0xa8d4ff]);
export const NAVY = ramp([0x070818, 0x101430, 0x1a2250, 0x283474, 0x3c4c98, 0x6474bc]);
export const GREEN = ramp([0x04201c, 0x0a4030, 0x147048, 0x24a060, 0x58cc80, 0xb0f0b0]);
export const LIME = ramp([0x14300c, 0x2c5c10, 0x4c9418, 0x80c828, 0xb8ec50, 0xe8ffa8]);
export const ORANGE = ramp([0x3c1004, 0x782408, 0xb84408, 0xee7414, 0xffa438, 0xffd488]);
export const PINK = ramp([0x4a1030, 0x842050, 0xc04078, 0xec709c, 0xffa4c0, 0xffd8e4]);
export const STEEL = ramp([0x14141e, 0x2c2e3c, 0x4c5062, 0x787e92, 0xaab0c0, 0xe0e4ee]);
export const WHITE = ramp([0x585c74, 0x8488a0, 0xb0b4c8, 0xd4d8e4, 0xececf4, 0xffffff]);
export const BLACK = ramp([0x050408, 0x0c0a12, 0x15121e, 0x201c2c, 0x302a40, 0x464058]);
export const WOOD = ramp([0x1c0a04, 0x381808, 0x5c2c10, 0x844418, 0xac6428, 0xd49048]);
const KEYC = rampFrom([0x00ff00, 0x00ff00], 1);
registerPalette('item', buildPalette({ ramps: [GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, LIME, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD, KEYC] }));
export { KEYC };

/** name -> draw(k); art/export.py reads the names from the `item('…'` calls, in file order. */
export const ITEMS = [];
export const item = (name, draw) => ITEMS.push({ name, draw });

/** The drawing kit of one frame: coordinates are frame px (0..32), `t` in [0,1) is the loop phase. */
export function kit(P, ox, oy, t, w = N, h = N) {
  const X = (x) => ox + x, Y = (y) => oy + y;
  const rect = (x, y, w, h) => shapeRect(X(Math.round(x)), Y(Math.round(y)), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  const ell = (x, y, rx, ry = rx) => shapeEllipse(X(x), Y(y), rx, ry);
  const poly = (...p) => shapePoly(p.map((v, j) => (j % 2 ? Y(v) : X(v))));
  const line = (x0, y0, x1, y1, w = 1) => {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = ((y0 - y1) / l) * w * 0.5, ny = ((x1 - x0) / l) * w * 0.5;
    return poly(x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny);
  };
  const or = (...s) => s.reduce((a, b) => shapeOp(a, b, 'or'));
  const sub = (a, ...b) => b.reduce((s, c) => shapeOp(s, c, 'sub'), a);
  const and = (a, b) => shapeOp(a, b, 'and');
  const frame = rect(0, 0, w, h);
  const put = (shape, form, r, body) => {
    paintSurface(P, and(shape, frame), form, { ramp: r, body: Math.round(body * (r.length - 1)), occ: 0, light: { unlit: true } },
      { z: Z.SURFACE, ztest: false, shade: { light: KEY, steps: 1 } });
  };
  const flat = (s, r, body = 0.6) => put(s, formFlat(), r, body);
  /** A shape with volume: `of` sphere | cylinder (upright) | cylinderX (lying). */
  const vol = (s, r, body = 0.6, of = 'sphere') => put(s, formRound({ of, box: [s.x, s.y, s.w, s.h], light: KEY, bands: 5 }), r, body);
  const ball = (x, y, radius, r, body) => vol(ell(x, y, radius), r, body);
  const cyl = (x, y, w, h, r, body) => vol(rect(x, y, w, h), r, body, 'cylinder');
  const bar = (x, y, w, h, r, body) => vol(rect(x, y, w, h), r, body, 'cylinderX');
  const dot = (x, y, r = SPARK, body = 1, w = 1, h = 1) => flat(rect(x, y, w, h), r, body);
  const twinkle = (x, y, big = true, r = SPARK) => {
    x = Math.round(x); y = Math.round(y);
    if (big) { dot(x - 1, y, r, 0.8, 3, 1); dot(x, y - 1, r, 0.8, 1, 3); }
    dot(x, y, r, 1);
  };
  /** A blink of light at (x, y) around phase `ph`. */
  const glint = (x, y, ph = 0, r = SPARK) => {
    const q = (t - ph + 1) % 1;
    if (q < 0.3) twinkle(x, y, q > 0.07 && q < 0.22, r);
  };
  /** A highlight band crossing `shape` once per loop. */
  const sheen = (shape, r = SPARK, body = 0.9, ph = 0) => {
    const x = -14 + ((t + ph) % 1) * 90;
    flat(and(shape, poly(x, 0, x + 3, 0, x - 9, 32, x - 12, 32)), r, body);
  };
  /** Motes rising from each [x, y], spread over the loop. */
  const motes = (pts, r = SPARK, rise = 3) => pts.forEach(([x, y], i) => {
    const q = (t + i / pts.length) % 1;
    if (q < 0.65) twinkle(x, y - rise * q, q > 0.2 && q < 0.45, r);
  });
  /** Pixel art in rows; every char in `legend` is [ramp, body]. */
  const rows = (x, y, lines, legend) => lines.forEach((s, j) => [...s].forEach((c, i) => { if (legend[c]) dot(x + i, y + j, ...legend[c]); }));
  const wave = (amp, cycles = 1, ph = 0) => Math.round(amp * Math.sin(TAU * (t * cycles + ph)));
  const beat = (cycles = 2) => Math.max(0, Math.sin(TAU * t * cycles)) ** 3;
  return { t, rect, ell, poly, line, or, sub, and, flat, vol, ball, cyl, bar, dot, twinkle, glint, sheen, motes, rows, wave, beat };
}
export { formFlat, paintSurface, shapeRect, Z };
