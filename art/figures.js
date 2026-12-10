// @ts-check
// People, the mascot and the poses.
import { item, TAU, GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD } from './kit.js';

/** A bust-sized head: skin, hair cap, eyes and mouth. */
const head = (k, x, y, r = 8, o = {}) => {
  const { ell, rect, and, sub, vol, ball, dot } = k;
  ball(x - r, y + 1, 2, SKIN, 0.6); ball(x + r, y + 1, 2, SKIN, 0.5);
  vol(ell(x, y, r, r + 1), SKIN, 0.75);
  if (o.hair !== null) vol(sub(and(ell(x, y - 1, r + 0.6, r + 1), rect(0, 0, 32, y - r * 0.35)), ell(x + 2, y + 1, r - 2, r - 2)), o.hair || HAIR, 0.65);
  if (o.face !== false) {
    dot(x - 4, y - 1, BLACK, 0.3, 2, 2); dot(x + 2, y - 1, BLACK, 0.3, 2, 2);
    dot(x - 2, y + Math.round(r * 0.55), RED, 0.35, 4, 1);
  }
};
const limb = (k, x0, y0, x1, y1, w, r, body = 0.6) => k.vol(k.line(x0, y0, x1, y1, w), r, body);

item('sprites/mascot', (k) => {
  const { t, rect, poly, vol, flat, dot, sheen, twinkle } = k, y = k.wave(1);
  vol(poly(2, 31, 5, 24 + y, 11, 22 + y, 21, 22 + y, 27, 24 + y, 30, 31), AURA, 0.6);
  flat(poly(12, 22 + y, 20, 22 + y, 16, 28 + y), AURA, 0.3);
  head(k, 16, 13 + y, 10, { face: false });
  const shades = k.or(rect(7, 11 + y, 8, 5), rect(17, 11 + y, 8, 5), rect(7, 11 + y, 18, 2));
  vol(shades, BLACK, 0.6, 'cylinderX'); sheen(shades, SPARK, 0.8);
  dot(12, 19 + y, WHITE, 1, 8, 2); dot(20, 18 + y, WHITE, 1); dot(15, 16 + y, SKIN, 0.45, 2, 2);
  if (t > 0.7) twinkle(23, 12 + y, t > 0.76 && t < 0.92);
});

item('sprites/mid_fade', (k) => {
  const { t, poly, ell, vol, flat, dot, line } = k, y = k.wave(1);
  vol(poly(4, 31, 8, 25, 20, 25, 25, 31), BLUE, 0.65);
  vol(k.rect(11, 20, 8, 7), SKIN, 0.55, 'cylinder');
  vol(k.or(ell(15, 14, 9, 10), poly(18, 10, 27, 16, 23, 18, 23, 23, 15, 24)), SKIN, 0.75);
  flat(poly(6, 8, 14, 7, 15, 12, 12, 20, 7, 18), HAIR, 0.85);
  flat(poly(6, 8, 13, 7, 13, 12, 10, 15, 6, 13), HAIR, 0.6);
  vol(poly(5, 10, 6, 4, 13, 2 + y, 24, 3 + y, 27, 8 + y, 22, 9, 14, 9), HAIR, 0.55);
  dot(21, 13, BLACK, 0.3, 2, 2); dot(21, 20, RED, 0.5, 3, 1); vol(ell(12, 15, 2, 3), SKIN, 0.6);
  // the clipper climbing the side
  const cy = 24 - Math.round(((t * 1.5) % 1) * 11);
  vol(k.rect(1, cy, 6, 8), STEEL, 0.65, 'cylinder'); dot(6, cy, STEEL, 0.9, 2, 4);
  for (let i = 0; i < 3; i++) dot(8 + i, cy - 1 - ((i * 3 + Math.floor(t * 12)) % 4), HAIR, 0.4);
});

item('sprites/shoulder_pads', (k) => {
  const { poly, vol, sheen, motes, beat } = k, s = Math.round(2 * beat(2));
  vol(poly(8, 15, 24, 15, 21, 31, 11, 31), BLUE, 0.55);
  head(k, 16, 8, 6);
  vol(k.rect(14, 13, 4, 4), SKIN, 0.5, 'cylinder');
  for (const m of [1, -1]) {
    const x = (v) => 16 - m * v;
    limb(k, x(11), 21, x(12), 30, 4, BLUE, 0.6);
    vol(k.ell(x(10), 19 - s / 2, 6 + s / 2, 4.5), STEEL, 0.65);
    k.flat(k.line(x(14), 19 - s / 2, x(6), 18 - s / 2, 1), RED, 0.6);
  }
  sheen(k.rect(1, 12, 30, 12), SPARK, 0.85);
  motes([[3, 10], [29, 10], [16, 29]], GOLD, 5);
});

item('sprites/aura_farm', (k) => {
  const { t, ell, poly, vol, flat, bar, twinkle, sub } = k, y = k.wave(1);
  for (let i = 0; i < 3; i++) { const q = (t + i / 3) % 1; flat(sub(ell(16, 27, 6 + 10 * q, 2 + 3 * q), ell(16, 27, 4.5 + 10 * q, 1 + 3 * q)), AURA, 0.9 - 0.4 * q); }
  limb(k, 13, 22 + y, 10, 29, 4, NAVY, 0.75); limb(k, 19, 22 + y, 22, 29, 4, NAVY, 0.6);
  vol(poly(10, 12 + y, 22, 12 + y, 20, 24 + y, 12, 24 + y), AURA, 0.6);
  limb(k, 11, 14 + y, 5, 21 + y, 3.4, AURA, 0.7); limb(k, 21, 14 + y, 27, 21 + y, 3.4, AURA, 0.5);
  k.ball(5, 22 + y, 2, SKIN, 0.75); k.ball(27, 22 + y, 2, SKIN, 0.65);
  head(k, 16, 7 + y, 5);
  for (let i = 0; i < 10; i++) { const q = (t + i / 10) % 1; twinkle(2 + ((i * 13) % 29), 28 - 24 * q, q > 0.3 && q < 0.55, i % 2 ? SPARK : AURA); }
});

item('sprites/boat_dance', (k) => {
  const { t, poly, vol, flat, dot, rect } = k, y = k.wave(1), a = k.wave(4, 2);
  limb(k, 15, 17 + y, 13, 22 + y, 2.6, NAVY, 0.7); limb(k, 18, 17 + y, 20, 22 + y, 2.6, NAVY, 0.5);
  vol(rect(13, 11 + y, 7, 7), RED, 0.65, 'cylinder');
  limb(k, 13, 12 + y, 5, 12 + y - a, 2.2, SKIN, 0.75); limb(k, 20, 12 + y, 27, 12 + y + a, 2.2, SKIN, 0.6);
  head(k, 16 + k.wave(1, 2), 6 + y, 4, { face: false });
  dot(13 + k.wave(1, 2), 5 + y, BLACK, 0.3, 7, 2);
  vol(poly(2, 21 + y, 30, 21 + y, 25, 27 + y, 7, 27 + y), WOOD, 0.7, 'cylinderX');
  dot(2, 21 + y, WOOD, 1, 28, 1);
  for (let x = 0; x < 32; x++) { const h = Math.round(1.4 * Math.sin(TAU * (x / 11 + t * 2))); dot(x, 27 + h, BLUE, 0.85, 1, 1); dot(x, 28 + h, BLUE, 0.55, 1, 3 - h); }
});

item('sprites/door_lean', (k) => {
  const { t, rect, vol, flat, dot, bar } = k, b = k.wave(1);
  vol(rect(3, 2, 15, 27), WOOD, 0.6, 'cylinder'); flat(rect(5, 4, 11, 24), WOOD, 0.5);
  flat(rect(7, 6, 7, 8), WOOD, 0.3); flat(rect(7, 17, 7, 9), WOOD, 0.3); k.ball(15, 16, 1.5, GOLD, 0.8);
  bar(1, 29, 30, 2, STEEL, 0.6);
  limb(k, 21, 20, 20, 28, 3.4, NAVY, 0.75); limb(k, 22, 20, 28, 25, 3.4, NAVY, 0.6); limb(k, 28, 25, 22, 28, 3, NAVY, 0.5);
  vol(k.poly(18, 11 + b, 26, 11 + b, 25, 22, 20, 22), STEEL, 0.55);
  limb(k, 19, 14 + b, 27, 17 + b, 2.8, SKIN, 0.7); limb(k, 25, 14 + b, 19, 18 + b, 2.8, SKIN, 0.6);
  head(k, 22, 6 + b, 4.5, { face: false }); dot(23, 6 + b, BLACK, 0.3, 2, 1); dot(23, 9 + b, RED, 0.4, 2, 1);
  if (t > 0.6) k.twinkle(29, 5, t > 0.68 && t < 0.9);
});

item('sprites/height_67', (k) => {
  const { t, rect, vol, flat, dot, poly } = k, h = Math.round(5 * (0.5 - 0.5 * Math.cos(TAU * t))), top = 11 - h;
  flat(rect(3, 2, 4, 29), GOLD, 0.75);
  for (let y = 3; y < 30; y += 3) dot(3, y, WOOD, 0.4, y % 6 ? 2 : 3, 1);
  flat(poly(8, top - 4 < 1 ? 2 : top - 3, 12, top - 6 < 0 ? 0 : top - 5, 12, top - 1), RED, 0.65);
  limb(k, 18, 21, 17, 30, 3.6, NAVY, 0.75); limb(k, 23, 21, 24, 30, 3.6, NAVY, 0.55);
  vol(rect(16, top + 6, 10, 22 - top - 5), BLUE, 0.65, 'cylinder');
  limb(k, 16, top + 8, 13, top + 15, 2.6, SKIN, 0.75); limb(k, 25, top + 8, 29, top + 15, 2.6, SKIN, 0.55);
  head(k, 21, top + 1, 4.5);
});

item('sprites/jester', (k) => {
  const { t, poly, vol, flat, dot, ball, line } = k, s = k.wave(2, 2);
  head(k, 16, 20, 9, { hair: null, face: false });
  vol(poly(8, 15, 2 + s, 5, 13, 9, 15, 14), PINK, 0.6);
  vol(poly(24, 15, 30 + s, 5, 19, 9, 17, 14), BLUE, 0.65);
  vol(poly(11, 14, 16 - s, 1, 21, 14), AURA, 0.7);
  ball(2 + s, 6, 2, GOLD, 0.8); ball(30 + s, 6, 2, GOLD, 0.8); ball(16 - s, 2, 2, GOLD, 0.8);
  vol(k.rect(7, 13, 18, 3), GOLD, 0.7, 'cylinderX');
  dot(11, 19, BLACK, 0.3, 3, t > 0.85 ? 1 : 2); dot(19, 19, BLACK, 0.3, 3, 2);
  flat(poly(10, 23, 22, 23, 19, 27, 13, 27), RED, 0.55); dot(12, 23, WHITE, 1, 8, 1);
  dot(8, 22, RED, 0.7, 2, 2); dot(23, 22, RED, 0.7, 2, 2);
});

item('sprites/capoeira', (k) => {
  const { t, rect, flat, bar, twinkle, line, vol } = k;
  bar(2, 29, 28, 2, STEEL, 0.55);
  const a = TAU * t, s = Math.sin(a), c = Math.cos(a), hx = 16 + Math.round(2 * s);
  // handstand: the hands hold the floor while the legs turn like a windmill
  limb(k, hx - 3, 20, 9, 28, 2.8, SKIN, 0.75); limb(k, hx + 3, 20, 23, 28, 2.8, SKIN, 0.55);
  head(k, hx, 24, 4, { face: false });
  vol(line(hx, 21, 16, 13, 6), SKIN, 0.65);
  for (const m of [1, -1]) {
    const kx = 16 + m * 7 + c * 2, ky = 8 - m * s * 3, fx = 16 + m * (11 + c * 3), fy = 6 - m * s * 6;
    limb(k, 16, 13, kx, ky, 4, WHITE, m > 0 ? 0.6 : 0.8); limb(k, kx, ky, fx, Math.max(2, fy), 3, WHITE, m > 0 ? 0.55 : 0.75);
    k.ball(fx, Math.max(2, fy), 1.7, SKIN, 0.7);
  }
  flat(rect(13, 13, 6, 2), GOLD, 0.75);
  twinkle(4, 15 + c * 4, s > 0.5, AURA); twinkle(28, 15 - c * 4, s < -0.5, AURA);
});

item('sprites/wolf_hood', (k) => {
  const { t, poly, ell, vol, flat, dot, motes } = k, y = k.wave(1);
  vol(poly(3, 31, 5, 22, 27, 22, 29, 31), STEEL, 0.45);
  vol(poly(5, 12 + y, 5, 1 + y, 13, 7 + y), STEEL, 0.65); vol(poly(27, 12 + y, 27, 1 + y, 19, 7 + y), STEEL, 0.5);
  flat(poly(7, 9 + y, 7, 4 + y, 11, 7 + y), PINK, 0.4); flat(poly(25, 9 + y, 25, 4 + y, 21, 7 + y), PINK, 0.35);
  vol(ell(16, 16 + y, 12, 12), STEEL, 0.6);
  flat(ell(16, 19 + y, 8, 8.5), BLACK, 0.3);
  const open = t > 0.88 ? 1 : 2;
  for (const x of [11, 18]) { dot(x, 17 + y, SPARK, 0.7, 3, open); dot(x + 1, 17 + y, SPARK, 1, 1, open); }
  flat(poly(13, 10 + y, 16, 15 + y, 19, 10 + y), STEEL, 0.8);
  motes([[3, 18], [29, 15], [4, 8], [28, 6]]);
});

const eye = (k, x, y, iris, closed) => {
  const { ell, vol, flat, and, dot } = k;
  if (closed) { dot(x - 5, y, HAIR, 0.3, 11, 1); return; }
  const white = ell(x, y, 6, 3.4);
  vol(white, WHITE, 0.85);
  flat(and(ell(x, y, 2.8), white), iris, 0.55); flat(and(ell(x, y, 1.3), white), BLACK, 0.2); dot(x - 1, y - 1);
};

item('sprites/canthal', (k) => {
  const { t, line, vol, flat, sheen, twinkle } = k, lift = Math.round(2 * k.beat(1));
  for (const m of [1, -1]) {
    const x = 16 - m * 8;
    limb(k, x - m * 7, 8 - lift, x + m * 5, 12, 2.4, HAIR, 0.6);
    eye(k, x, 18, BLUE, t > 0.9);
    flat(line(x - m * 6, 15 - lift, x + m * 5, 19, 1), HAIR, 0.3);
    const tape = line(x - m * 8, 22 - lift, x - m * 3, 27 - lift, 3.4);
    vol(tape, SPARK, 0.75); sheen(tape);
  }
  twinkle(16, 6, t > 0.4 && t < 0.6);
});

item('sprites/fox_eyes', (k) => {
  const { t, line, flat, poly, vol, twinkle, motes } = k, lift = k.wave(1);
  for (const m of [1, -1]) {
    const x = 16 - m * 8;
    limb(k, x + m * 5, 13, x - m * 7, 6 - lift, 2.6, HAIR, 0.65);
    eye(k, x, 18, GREEN, t > 0.92);
    flat(line(x - m * 9, 12 - lift, x - m * 3, 16, 1.6), BLACK, 0.5);
    flat(line(x - m * 3, 14.5, x + m * 5, 16, 1), BLACK, 0.5);
  }
  vol(k.rect(12, 24, 8, 6), AURA, 0.65, 'cylinder'); k.dot(14, 22, STEEL, 0.8, 4, 2);
  motes([[3, 26], [28, 25], [16, 8]], PINK);
});
