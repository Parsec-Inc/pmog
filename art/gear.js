// @ts-check
// Things: gear, bottles, tools.
import { item, TAU, GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, LIME, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD } from './kit.js';

item('sprites/mewing', (k) => {
  const { t, rect, poly, vol, flat, dot, cyl, twinkle } = k, y = k.wave(1);
  vol(rect(8, 2 + y, 16, 28), STEEL, 0.45, 'cylinder');
  flat(rect(10, 5 + y, 12, 21), BLUE, 0.55);
  dot(14, 3 + y, STEEL, 0.1, 4, 1); dot(15, 27 + y, STEEL, 0.9, 2, 2);
  vol(poly(13, 9 + y, 21, 14 + y, 13, 19 + y), WHITE, 0.85);
  dot(11, 23 + y, STEEL, 0.5, 10, 1); dot(11, 23 + y, RED, 0.75, 1 + Math.floor(t * 9), 1);
  k.sheen(rect(10, 5 + y, 12, 21), BLUE, 0.85);
  twinkle(4, 9 + k.wave(3), k.beat() > 0.2); twinkle(28, 20 - k.wave(3), k.beat() < 0.2);
});

item('sprites/sunscreen', (k) => {
  const { t, rect, poly, vol, cyl, flat, ball, dot, sheen } = k;
  cyl(12, 3, 8, 4, WHITE, 0.7);
  const tube = poly(9, 7, 23, 7, 25, 27, 7, 27);
  vol(tube, GOLD, 0.7, 'cylinder'); cyl(7, 27, 18, 3, ORANGE, 0.7);
  ball(16, 15, 4, ORANGE, 0.7);
  for (let i = 0; i < 8; i++) { const a = TAU * (i + t) / 8; dot(16 + 6 * Math.cos(a), 15 + 6 * Math.sin(a), WHITE, 1); }
  flat(rect(10, 22, 12, 3), WHITE, 0.9); dot(12, 23, NAVY, 0.3, 8, 1);
  sheen(tube);
  k.motes([[4, 10], [28, 12], [5, 24], [28, 26]], GOLD);
});

item('sprites/gua_sha', (k) => {
  const { ell, or, poly, vol, flat, sheen, glint, sub } = k, y = k.wave(2);
  const stone = sub(or(ell(10, 12 + y, 8), ell(22, 12 + y, 8), poly(2.5, 14 + y, 29.5, 14 + y, 16, 29 + y)), ell(16, 4 + y, 3.5));
  vol(stone, GREEN, 0.65);
  flat(ell(9, 10 + y, 2.5, 1.8), GREEN, 1);
  flat(poly(19, 14 + y, 25, 12 + y, 18, 23 + y), GREEN, 0.75);
  sheen(stone, GREEN, 0.95);
  glint(7, 9 + y, 0); glint(23, 20 + y, 0.5);
});

item('sprites/water_bottle', (k) => {
  const { rect, poly, vol, cyl, flat, dot, sheen, and, t, or } = k;
  cyl(13, 2, 6, 3, BLUE, 0.65);
  const bottle = poly(13, 5, 19, 5, 24, 10, 24, 30, 8, 30, 8, 10);
  vol(bottle, SPARK, 0.55, 'cylinder');
  const w = 12 + k.wave(1, 1);
  flat(and(bottle, poly(8, w + 1, 12, w - 1 + k.wave(1, 2), 16, w, 20, w + 1, 24, w - 1, 24, 30, 8, 30)), BLUE, 0.7);
  vol(rect(8, 17, 16, 6), BLUE, 0.5, 'cylinder'); dot(11, 19, WHITE, 1, 10, 2);
  for (let i = 0; i < 4; i++) { const q = (t + i / 4) % 1; dot(11 + i * 3, 29 - q * 15, SPARK, 1); }
  dot(10, 9, SPARK, 1, 1, 7); dot(10, 24, SPARK, 1, 1, 4);
});

item('sprites/creatine', (k) => {
  const { rect, vol, cyl, flat, dot, sheen, motes, ball } = k, y = k.wave(1);
  cyl(8, 3 + y, 16, 5, STEEL, 0.55);
  const tub = rect(6, 8 + y, 20, 21);
  vol(tub, WHITE, 0.75, 'cylinder');
  flat(rect(7, 13 + y, 18, 10), BLUE, 0.55);
  k.rows(12, 14 + y, ['.######', '##.....', '##.....', '##.....', '##.....', '.######'], { '#': [WHITE, 1] });
  for (let i = 0; i < 4; i++) dot(9 + i * 4, 25 + y, STEEL, 0.5, 2, 2);
  sheen(tub);
  motes([[3, 22], [29, 18], [4, 8], [28, 29]]);
});

item('sprites/gum', (k) => {
  const { rect, vol, dot, sheen, twinkle, t } = k, a = k.wave(2), b = -a;
  const piece = (x, y, r) => { vol(rect(x, y, 18, 8), r, 0.7, 'cylinderX'); dot(x + 2, y + 2, WHITE, 1, 6, 1); sheen(rect(x, y, 18, 8), r, 1); };
  piece(4 + a, 6, AURA); piece(10 + b, 18, PINK);
  twinkle(27, 9, k.beat() > 0.2); twinkle(5, 23, k.beat() < 0.2);
});

item('sprites/dumbbell', (k) => {
  const { vol, cyl, bar, rect, sheen, motes, dot } = k, y = k.wave(3);
  bar(8, 14 + y, 16, 4, STEEL, 0.75);
  for (const [x, w, h] of [[2, 4, 14], [6, 4, 20], [22, 4, 20], [26, 4, 14]]) { cyl(x, 16 - h / 2 + y, w, h, STEEL, 0.45); dot(x, 16 - h / 2 + y, STEEL, 0.85, w, 1); }
  for (let x = 12; x < 20; x += 2) dot(x, 15 + y, STEEL, 0.4, 1, 3);
  sheen(rect(2, 4 + y, 28, 24), STEEL, 0.85);
  motes([[15, 8], [18, 28], [11, 28]], SPARK);
});

item('sprites/skincare', (k) => {
  const { t, rect, vol, cyl, flat, dot, ball, sheen, motes } = k;
  cyl(10, 3, 3, 4, WHITE, 0.8); dot(10, 2, WHITE, 0.9, 7, 2);
  cyl(9, 7, 6, 3, PINK, 0.9);
  vol(rect(6, 10, 12, 20), PINK, 0.7, 'cylinder'); flat(rect(7, 16, 10, 7), WHITE, 0.85); dot(9, 18, PINK, 0.4, 6, 1); dot(9, 20, PINK, 0.4, 4, 1);
  cyl(20, 21, 10, 9, PINK, 0.8); cyl(20, 18, 10, 4, WHITE, 0.8);
  sheen(rect(6, 10, 12, 20), PINK, 1);
  const q = (t * 2) % 1;
  if (q < 0.7) { ball(18 + 3 * q, 3 + 11 * q * q, 1.5, SPARK, 0.7); }
  motes([[24, 8], [28, 14], [3, 14]]);
});

item('sprites/insoles', (k) => {
  const { t, poly, vol, flat, dot, line, rect, twinkle } = k, y = -Math.round(4 * Math.abs(Math.sin(TAU * t)));
  vol(poly(5, 8 + y, 13, 8 + y, 18, 15 + y, 28, 18 + y, 29, 22 + y, 4, 22 + y), WHITE, 0.75);
  flat(line(8, 9 + y, 9, 15 + y, 2), RED, 0.65);
  for (let i = 0; i < 3; i++) flat(line(13 + i * 2, 13 + y + i * 1.5, 17 + i * 2, 11 + y + i * 2, 1), STEEL, 0.6);
  vol(rect(4, 22 + y, 26, 3), NAVY, 0.7, 'cylinderX');
  vol(poly(4, 25 + y, 30, 25 + y, 30, 26, 16, 29, 4, 30), ORANGE, 0.7, 'cylinderX');
  for (let i = 0; i < 2; i++) { const q = (t + i / 2) % 1; flat(poly(28, 12 - q * 8, 31, 15 - q * 8, 25, 15 - q * 8), LIME, 0.75); }
});

item('sprites/ring_light', (k) => {
  const { t, ell, sub, line, vol, flat, ball, and, rect, twinkle } = k, b = k.beat(1);
  vol(line(16, 22, 16, 30, 2), STEEL, 0.6); vol(line(16, 27, 9, 31, 1.6), STEEL, 0.5); vol(line(16, 27, 23, 31, 1.6), STEEL, 0.4);
  const ring = sub(ell(16, 12.5, 12), ell(16, 12.5, 7.5));
  vol(sub(ell(16, 12.5, 12.8), ell(16, 12.5, 6.8)), BLACK, 0.8);
  vol(ring, b > 0.15 ? SPARK : WHITE, 0.75);
  flat(and(ring, rect(0, 0, 32, 8 + t * 10)), SPARK, 1);
  ball(16, 12.5, 2.5, STEEL, 0.45); twinkle(15, 11, false);
  if (b > 0.5) for (const [x, y] of [[2, 3], [30, 3], [2, 23], [30, 23]]) twinkle(x, y);
});

item('sprites/perfume', (k) => {
  const { t, rect, ell, vol, cyl, ball, flat, dot, sheen, twinkle } = k;
  cyl(13, 3, 6, 3, STEEL, 0.65); cyl(11, 6, 10, 5, GOLD, 0.65);
  const glass = ell(15, 20, 11, 10);
  vol(glass, AURA, 0.7);
  flat(rect(9, 18, 12, 6), BLACK, 0.4); dot(11, 20, GOLD, 0.8, 8, 2);
  dot(7, 15, WHITE, 1, 2, 3); sheen(glass, AURA, 0.95);
  for (let i = 0; i < 7; i++) { const q = (t + i / 7) % 1; twinkle(20 + 10 * q, 5 - 3 * q + ((i % 3) - 1) * 4 * q, q > 0.3 && q < 0.55, i % 2 ? AURA : SPARK); }
});

item('sprites/cologne', (k) => {
  const { t, rect, poly, vol, cyl, flat, dot, sheen, twinkle } = k;
  cyl(13, 3, 6, 4, STEEL, 0.55); cyl(11, 7, 10, 4, STEEL, 0.75);
  const glass = poly(8, 11, 24, 11, 25, 30, 7, 30);
  vol(glass, GREEN, 0.7, 'cylinder');
  flat(rect(10, 17, 12, 8), WHITE, 0.85); dot(12, 19, GREEN, 0.2, 8, 1); dot(13, 22, GOLD, 0.7, 6, 2);
  dot(9, 13, GREEN, 1, 1, 8); sheen(glass, GREEN, 0.95);
  for (let i = 0; i < 6; i++) { const q = (t + i / 6) % 1, s = i % 2 ? 1 : -1; twinkle(16 + s * (6 + 8 * q), 8 - 5 * q + (i % 3) * 2, q > 0.3 && q < 0.6, i % 3 ? PINK : SPARK); }
});

item('sprites/sunglasses', (k) => {
  const { poly, rect, line, vol, flat, sheen, glint } = k, y = k.wave(2);
  const lens = (x) => poly(x, 11 + y, x + 12, 11 + y, x + 11, 20 + y, x + 8, 23 + y, x + 3, 23 + y, x + 1, 20 + y);
  vol(rect(2, 9 + y, 28, 3), BLACK, 1, 'cylinderX');
  for (const x of [2, 18]) { vol(lens(x), AURA, 0.4); flat(line(x + 3, 20 + y, x + 8, 13 + y, 2), AURA, 0.7); sheen(lens(x), SPARK, 1, x > 10 ? 0.1 : 0); }
  flat(line(14, 12 + y, 18, 12 + y, 2), BLACK, 1);
  glint(5, 13 + y, 0.4); glint(28, 18 + y, 0.8);
});

item('sprites/couch', (k) => {
  const { t, rect, vol, cyl, bar, rows, dot } = k, s = k.wave(1);
  vol(rect(6, 8 + s * 0, 20, 14), AURA, 0.5, 'cylinderX');
  cyl(2, 15, 6, 12, AURA, 0.6); cyl(24, 15, 6, 12, AURA, 0.5);
  bar(7, 20, 18, 5, AURA, 0.75); bar(5, 24, 22, 4, AURA, 0.45);
  dot(5, 28, WOOD, 0.6, 3, 3); dot(24, 28, WOOD, 0.6, 3, 3); dot(11, 12, AURA, 1, 2, 2); dot(19, 12, AURA, 1, 2, 2);
  const heart = ['.#.#.', '#####', '.###.', '..#..'];
  for (let i = 0; i < 2; i++) { const q = (t + i / 2) % 1; if (q < 0.75) rows(7 + i * 14, 8 - 7 * q, heart, { '#': [PINK, 0.7] }); }
});

item('sprites/veneers', (k) => {
  const { rect, ell, sub, vol, flat, dot, sheen, glint, and } = k, y = k.wave(1);
  const mouth = ell(16, 16 + y, 14, 10);
  vol(mouth, RED, 0.65, 'cylinderX');
  const inner = ell(16, 16 + y, 11, 7);
  flat(inner, BLACK, 0.4);
  for (let i = 0; i < 5; i++) { vol(and(rect(6 + i * 4, 9 + y, 3, 7), inner), WHITE, 0.85, 'cylinder'); vol(and(rect(6 + i * 4, 17 + y, 3, 6), inner), WHITE, 0.75, 'cylinder'); }
  sheen(inner, SPARK, 1);
  glint(10, 11 + y, 0); glint(22, 19 + y, 0.35); glint(18, 11 + y, 0.7);
});

item('sprites/phonk', (k) => {
  const { ell, sub, rect, and, vol, cyl, rows, flat } = k, b = k.beat(4), s = Math.round(b);
  vol(and(sub(ell(16, 15, 13, 12), ell(16, 15, 10, 9)), rect(0, 0, 32, 16)), AURA, 0.55);
  cyl(2 - s, 14, 7 + s, 13, AURA, 0.7); cyl(23, 14, 7 + s, 13, AURA, 0.55);
  flat(rect(4 - s, 18, 3, 4), PINK, 0.9); flat(rect(25 + s, 18, 3, 4), PINK, 0.9);
  rows(12, 13 - s - k.wave(1), ['...###', '...#.#', '...#..', '...#..', '.###..', '####..', '.##...'], { '#': [GOLD, 0.85] });
  for (let i = 0; i < 5; i++) { const h = 1 + Math.round(3 * Math.abs(Math.sin(TAU * (k.t * 2 + i * 0.23)))); k.dot(11 + i * 2, 30 - h, PINK, 0.8, 1, h); }
});

item('sprites/watch', (k) => {
  const { t, rect, ell, vol, cyl, flat, line, ball, glint } = k;
  vol(rect(11, 1, 10, 8), WOOD, 0.6, 'cylinder'); vol(rect(11, 23, 10, 8), WOOD, 0.5, 'cylinder');
  ball(16, 16, 11, GOLD, 0.65); cyl(27, 14, 3, 4, GOLD, 0.6);
  flat(ell(16, 16, 8), WHITE, 0.85);
  for (let i = 0; i < 12; i += 3) { const a = TAU * i / 12; k.dot(15.5 + 6.5 * Math.cos(a), 15.5 + 6.5 * Math.sin(a), STEEL, 0.4); }
  flat(line(16, 16, 16 + 4 * Math.sin(TAU * t / 1), 16 - 4 * Math.cos(TAU * t), 1.6), NAVY, 0.3);
  flat(line(16, 16, 16 + 6.5 * Math.sin(TAU * t * 3), 16 - 6.5 * Math.cos(TAU * t * 3), 1), RED, 0.65);
  ball(16, 16, 1.5, GOLD, 0.5);
  glint(9, 9, 0.2); glint(24, 22, 0.7);
});

const camera = (k, lens) => {
  const { rect, vol, cyl, ball, ell, flat, dot, twinkle } = k;
  vol(rect(7, 6, 10, 5), STEEL, 0.55, 'cylinder'); cyl(22, 6, 4, 4, RED, 0.65);
  vol(rect(2, 10, 28, 18), STEEL, 0.45, 'cylinder'); dot(2, 14, BLACK, 1, 28, 1);
  ball(16, 19, 8.5, STEEL, 0.7); flat(ell(16, 19, 6), BLACK, 0.4);
  ball(16, 19, lens, BLUE, 0.65); twinkle(14, 17, false);
  dot(25, 13, SPARK, 0.8, 3, 2);
  k.sheen(rect(2, 10, 28, 18), STEEL, 0.8);
};
const flash = (k, ph) => {
  const q = (k.t - ph + 1) % 1;
  if (q < 0.2) { k.flat(k.ell(26, 13, q < 0.1 ? 4 : 2), SPARK, 1); k.twinkle(26, 6); k.twinkle(20, 12); k.twinkle(30, 19); }
};

item('sprites/camera', (k) => { camera(k, 4.5 - k.beat(1)); flash(k, 0.55); });

item('sprites/photographer', (k) => {
  const { line, vol, bar } = k;
  vol(line(14, 27, 8, 31, 2), STEEL, 0.5); vol(line(18, 27, 24, 31, 2), STEEL, 0.4); vol(line(16, 27, 16, 31, 2), STEEL, 0.6);
  camera(k, 3.5 + k.beat(2));
  bar(3, 8, 5, 3, STEEL, 0.6);
  flash(k, 0.1); flash(k, 0.6);
});

item('sprites/lotus', (k) => {
  const { poly, vol, ell, flat, sheen, twinkle, bar, t } = k, o = Math.round(2 * Math.sin(TAU * t));
  bar(4, 25, 24, 4, GREEN, 0.55);
  const petal = (x0, y0, x1, y1, r, body) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / l * 4.5, ny = (x1 - x0) / l * 4.5; vol(poly(x0, y0, mx + nx, my + ny, x1, y1, mx - nx, my - ny), r, body); };
  petal(15, 26, 2 - o * 0.5, 17, PINK, 0.55); petal(17, 26, 30 + o * 0.5, 17, PINK, 0.45);
  petal(15, 26, 6 - o, 9, PINK, 0.7); petal(17, 26, 26 + o, 9, PINK, 0.6);
  petal(16, 26, 16, 6, PINK, 0.85);
  flat(ell(16, 24, 3, 1.8), GOLD, 0.8);
  for (let i = 0; i < 4; i++) { const q = (t + i / 4) % 1; if (q < 0.8) twinkle(8 + i * 5 + 2 * Math.sin(TAU * q), 12 - 10 * q, q > 0.3 && q < 0.55, GOLD); }
});

item('sprites/jet', (k) => {
  const { t, poly, vol, dot, flat, ell, rect } = k, y = k.wave(2);
  for (let i = 0; i < 4; i++) { const x = 30 - ((t + i / 4) % 1) * 36; flat(rect(x, 4 + i * 8 - (i > 1 ? -1 : 0), 6, 1), SPARK, 0.7); }
  vol(poly(3, 7 + y, 9, 7 + y, 13, 15 + y, 6, 15 + y), RED, 0.6);
  vol(ell(17, 17 + y, 13, 4.5), WHITE, 0.75, 'cylinderX');
  vol(poly(13, 18 + y, 21, 18 + y, 12, 29 + y, 8, 29 + y), STEEL, 0.75);
  vol(ell(9, 20 + y, 4, 2), STEEL, 0.6, 'cylinderX');
  for (let x = 15; x < 24; x += 3) dot(x, 16 + y, BLUE, 0.7, 2, 2);
  flat(poly(25, 14 + y, 29, 16 + y, 25, 17 + y), BLUE, 0.45);
  flat(ell(3 - (t * 8 % 1), 20 + y, 2, 1), ORANGE, 0.8);
});

item('sprites/mansion', (k) => {
  const { t, rect, poly, vol, cyl, flat, dot, bar, ball, motes } = k;
  bar(2, 28, 28, 3, GREEN, 0.7);
  vol(rect(7, 13, 18, 15), WHITE, 0.75, 'cylinder');
  vol(poly(4, 13, 16, 4, 28, 13), ORANGE, 0.65);
  cyl(21, 5, 3, 5, STEEL, 0.5);
  for (const [x, ph] of [[9, 0], [20, 0.5], [9, 0.75], [20, 0.25]]) { const y = ph === 0.75 || ph === 0.25 ? 21 : 15; flat(rect(x, y, 3, 4), (t + ph) % 1 < 0.6 ? GOLD : BLUE, (t + ph) % 1 < 0.6 ? 0.85 : 0.6); }
  flat(rect(14, 20, 4, 8), WOOD, 0.55); dot(16, 24, GOLD, 0.8); flat(rect(14, 14, 4, 4), BLUE, 0.7);
  ball(4, 25, 3.5, GREEN, 0.65); ball(28, 25, 3.5, GREEN, 0.55);
  for (let i = 0; i < 2; i++) { const q = (t + i / 2) % 1; ball(23 + q * 4, 4 - q * 3, 1 + q, WHITE, 0.6); }
  motes([[3, 8], [8, 4]], GOLD);
});

item('sprites/dna', (k) => {
  const { t, line, ball, flat } = k;
  const x = (y, side) => 16 + side * 9 * Math.sin(TAU * (t + y / 24));
  const depth = (y, side) => side * Math.cos(TAU * (t + y / 24));
  for (let y = 4; y <= 28; y += 4) flat(line(x(y, -1), y, x(y, 1), y, 1.2), GOLD, 0.75);
  for (const front of [false, true]) for (const side of [-1, 1]) for (let y = 2; y < 30; y += 1.5) {
    if ((depth(y, side) >= 0) !== front) continue;
    flat(line(x(y, side), y, x(y + 1.5, side), y + 1.5, front ? 3.4 : 2.4), side < 0 ? AURA : BLUE, front ? 0.75 : 0.4);
  }
  for (const y of [2, 30]) for (const side of [-1, 1]) ball(x(y, side), y, 1.8, side < 0 ? AURA : BLUE, 0.75);
  k.motes([[3, 10], [29, 22], [4, 24], [28, 8]]);
});

item('sprites/energy_drink', (k) => {
  const { t, rect, vol, cyl, flat, rows, sheen, motes } = k, y = k.wave(1, 3) * 0;
  cyl(10, 2, 12, 3, STEEL, 0.75);
  const can = rect(8, 5, 16, 23);
  vol(can, NAVY, 0.7, 'cylinder'); cyl(10, 28, 12, 3, STEEL, 0.6);
  flat(rect(10, 6, 2, 21), BLUE, 0.7);
  rows(13, 10 + y, ['....###', '...###.', '..###..', '.######', '...###.', '..###..', '..##...', '.##....', '.#.....'], { '#': [t * 6 % 1 < 0.5 ? GOLD : ORANGE, 0.85] });
  sheen(can, BLUE, 0.9);
  motes([[4, 12], [28, 9], [4, 26], [28, 24]], GOLD);
});

item('sprites/shield', (k) => {
  const { poly, vol, rows, sheen, glint, ell, sub, flat } = k, y = k.wave(1);
  const outer = poly(3, 3 + y, 29, 3 + y, 28, 18 + y, 22, 26 + y, 16, 30 + y, 10, 26 + y, 4, 18 + y);
  vol(outer, STEEL, 0.75);
  const inner = poly(5.5, 5.5 + y, 26.5, 5.5 + y, 25.5, 17 + y, 21, 24 + y, 16, 27 + y, 11, 24 + y, 6.5, 17 + y);
  vol(inner, BLUE, 0.65);
  rows(11, 9 + y, ['##########', '##########', '.###....##', '..###.....', '...###....', '..###.....', '.###....##', '##########', '##########'], { '#': [WHITE, 1] });
  sheen(outer);
  glint(5, 5 + y, 0.4);
});

item('sprites/shaker', (k) => {
  const { rect, poly, vol, cyl, rows, flat, sheen, twinkle } = k, x = k.wave(2, 3);
  cyl(13 + x, 2, 6, 4, STEEL, 0.55); cyl(8 + x, 6, 16, 5, STEEL, 0.75);
  const cup = poly(8 + x, 11, 24 + x, 11, 22 + x, 30, 10 + x, 30);
  vol(cup, AURA, 0.7, 'cylinder');
  rows(13 + x, 15, ['...##.', '..##..', '.##...', '######', '...##.', '..##..', '.##...', '.#....'], { '#': [GOLD, 0.85] });
  sheen(cup, AURA, 0.95);
  twinkle(3, 10, k.beat(3) > 0.3); twinkle(29, 16, k.beat(3) < 0.1); twinkle(4, 24, k.beat(2) > 0.3);
});

item('sprites/mirror', (k) => {
  const { rect, ell, vol, cyl, flat, sheen, glint, ball } = k, x = k.wave(1);
  cyl(14 + x, 21, 4, 10, GOLD, 0.6); ball(16 + x, 29, 2.4, GOLD, 0.7);
  vol(ell(16 + x, 12, 12, 11.5), GOLD, 0.65);
  const glass = ell(16 + x, 12, 8.8, 8.4);
  vol(glass, SPARK, 0.55);
  flat(k.line(11 + x, 14, 17 + x, 6, 2), SPARK, 0.95);
  sheen(glass, SPARK, 1);
  glint(6 + x, 5, 0); glint(25 + x, 19, 0.5);
});

item('sprites/jaw_tape', (k) => {
  const { t, ell, sub, vol, flat, and, rect, line, glint } = k, y = k.wave(1);
  const roll = sub(ell(15, 16 + y, 13, 12), ell(15, 16 + y, 6, 5.5));
  vol(roll, WHITE, 0.75);
  vol(sub(ell(15, 16 + y, 7, 6.5), ell(15, 16 + y, 5, 4.5)), WOOD, 0.8);
  const end = 3 + Math.round(2 * Math.sin(TAU * t));
  vol(line(24, 23 + y, 28 + end / 2, 28 + y, 5), WHITE, 0.9);
  flat(and(roll, line(4, 22 + y, 26, 8 + y, 1)), WHITE, 0.45);
  k.sheen(roll, SPARK, 1);
  glint(6, 8 + y, 0.2); glint(27, 7 + y, 0.65);
});

item('sprites/ice_pack', (k) => {
  const { t, ell, vol, cyl, flat, dot, twinkle } = k, s = k.wave(1);
  cyl(12, 2, 8, 4, STEEL, 0.6); cyl(13, 6, 6, 4, BLUE, 0.55);
  const bag = ell(16, 20, 13 + s * 0.5, 11 - s * 0.5);
  vol(bag, BLUE, 0.7);
  for (const [x, y] of [[11, 17], [20, 15], [17, 24], [24, 22], [8, 23]]) { dot(x - 1, y, SPARK, 0.85, 3, 1); dot(x, y - 1, SPARK, 0.85, 1, 3); dot(x, y); }
  flat(ell(9, 15, 2, 2.5), BLUE, 1);
  for (let i = 0; i < 4; i++) { const q = (t + i / 4) % 1; twinkle([4, 28, 7, 26][i], [9, 8, 4, 3][i] - q * 3, q < 0.3); }
});

item('sprites/minoxidil', (k) => {
  const { t, rect, vol, cyl, flat, dot, ball, sheen, line } = k;
  cyl(11, 2, 6, 5, STEEL, 0.55); cyl(12, 7, 4, 3, WHITE, 0.8);
  const bottle = rect(6, 10, 16, 20);
  vol(bottle, WOOD, 0.65, 'cylinder');
  flat(rect(8, 15, 12, 10), WHITE, 0.85); dot(10, 17, BLUE, 0.6, 8, 3); dot(10, 22, STEEL, 0.5, 6, 1);
  sheen(bottle, WOOD, 0.95);
  const q = (t * 2) % 1;
  ball(26, 5 + 20 * q * q, 1.8, SPARK, 0.65);
  for (let i = 0; i < 3; i++) flat(line(24 + i * 2, 31, 24 + i * 3 + k.wave(1, 1, i / 3), 26 - i % 2 * 2, 1), HAIR, 0.7);
});

item('sprites/dermaroller', (k) => {
  const { t, rect, vol, line, bar, dot, flat } = k, x = k.wave(3);
  vol(line(17 + x, 16, 27 + x / 2, 30, 4), PINK, 0.65);
  vol(line(16 + x, 10, 19 + x, 19, 2.2), STEEL, 0.7);
  bar(4 + x, 4, 22, 10, STEEL, 0.65);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    const px = 6 + x + ((i * 3.5 + t * 14) % 19);
    dot(px, 5 + j * 3 + (i % 2), SPARK, 1);
  }
  for (let i = 0; i < 6; i++) { dot(5 + x + i * 4, 2 + ((i + Math.floor(t * 6)) % 2), STEEL, 0.9); dot(5 + x + i * 4, 14 + ((i + Math.floor(t * 6)) % 2), STEEL, 0.9); }
});

item('sprites/sleep_kit', (k) => {
  const { t, ell, or, line, vol, flat, rows } = k, y = k.wave(1);
  flat(line(1, 20 + y, 31, 20 + y, 2), AURA, 0.25);
  vol(or(ell(9, 23 + y, 8, 6), ell(23, 23 + y, 8, 6), k.rect(9, 19 + y, 14, 6)), AURA, 0.6);
  for (const x of [9, 23]) flat(line(x - 4, 23 + y, x, 25 + y, 1), AURA, 0.15), flat(line(x, 25 + y, x + 4, 23 + y, 1), AURA, 0.15);
  const Z7 = ['#####', '...#.', '..#..', '.#...', '#####'], z3 = ['###', '.#.', '###'];
  for (let i = 0; i < 3; i++) { const q = (t + i / 3) % 1; rows(10 + q * 13 + 2 * Math.sin(TAU * q), 13 - q * 12, q > 0.4 ? Z7 : z3, { '#': [SPARK, 0.85] }); }
});

item('sprites/whey', (k) => {
  const { rect, vol, cyl, flat, dot, sheen, motes } = k, y = k.wave(1);
  cyl(7, 3 + y, 18, 5, BLACK, 1);
  const tub = rect(5, 8 + y, 22, 22);
  vol(tub, WHITE, 0.75, 'cylinder');
  flat(rect(6, 13 + y, 20, 12), RED, 0.65);
  k.rows(11, 15 + y, ['##.....##', '##.....##', '##..#..##', '##.###.##', '####.####', '###...###'], { '#': [WHITE, 1] });
  dot(9, 22 + y, GOLD, 0.85, 14, 1);
  sheen(tub);
  motes([[3, 10], [29, 8], [29, 26]], GOLD);
});

item('sprites/sahur_bat', (k) => {
  const { t, line, vol, flat, ball, dot } = k, tilt = Math.round(3 * Math.sin(TAU * t * 2));
  // the log with the bat
  vol(k.rect(5, 9, 13, 19), WOOD, 0.75, 'cylinder'); vol(k.ell(11.5, 9, 6.5, 2.5), WOOD, 0.95);
  for (const x of [8, 14]) { ball(x, 15, 2.4, WHITE, 0.9); dot(x, 15, BLACK, 0.2, 1, 2); }
  flat(line(8, 21, 15, 21, 1.4), BLACK, 0.6);
  vol(line(7, 28, 7, 31, 2.4), WOOD, 0.5); vol(line(16, 28, 16, 31, 2.4), WOOD, 0.5);
  vol(line(20, 24, 27 + tilt, 4 + Math.abs(tilt), 4.5), WOOD, 0.8);
  vol(line(16, 18, 21, 23, 2.2), WOOD, 0.6);
  if (Math.abs(tilt) > 2) { k.twinkle(29, 12); k.twinkle(22, 2); }
});

item('sprites/croc_bomber', (k) => {
  const { t, poly, ell, vol, flat, dot, ball, rect } = k, y = k.wave(2);
  vol(poly(3, 6 + y, 8, 7 + y, 12, 15 + y, 5, 15 + y), GREEN, 0.5);
  vol(ell(15, 16 + y, 12, 5), GREEN, 0.65, 'cylinderX');
  vol(poly(20, 13 + y, 31, 16 + y, 31, 19 + y, 20, 21 + y), GREEN, 0.7);
  for (let x = 22; x < 31; x += 2) dot(x, 19 + y, WHITE, 1, 1, 2);
  ball(23, 12 + y, 2.4, GOLD, 0.8); dot(23, 12 + y, BLACK, 0.2);
  vol(poly(11, 17 + y, 19, 17 + y, 11, 25 + y, 6, 25 + y), GREEN, 0.45);
  const prop = t * 15 % 2 < 1;
  dot(9, 20 + y - (prop ? 3 : 1), STEEL, 0.8, 2, prop ? 7 : 3);
  const q = (t * 1.5) % 1;
  ball(18, 23 + y + 8 * q, 2, STEEL, 0.4); dot(18, 21 + y + 8 * q, RED, 0.7);
});

item('sprites/shark', (k) => {
  const { t, poly, ell, vol, flat, dot, line } = k, y = k.wave(1, 2);
  [[9, 0], [16, 0.33], [23, 0.66]].forEach(([x, ph]) => {
    const s = k.wave(2, 2, ph), up = Math.max(0, k.wave(2, 2, ph + 0.25));
    vol(line(x, 19 + y, x + s, 27 - up, 2.4), STEEL, 0.5);
    vol(k.ell(x + s + 1, 28 - up, 3.2, 2), BLUE, 0.65); dot(x + s - 2, 30 - up, WHITE, 1, 6, 1);
  });
  vol(poly(13, 11 + y, 18, 2 + y, 21, 11 + y), STEEL, 0.6);
  vol(poly(5, 15 + y, 1, 6 + y, 8, 13 + y), STEEL, 0.5);
  vol(ell(17, 15 + y, 14, 6.5), BLUE, 0.7, 'cylinderX');
  flat(k.and(ell(17, 15 + y, 14, 6.5), k.rect(0, 17 + y, 32, 8)), WHITE, 0.8);
  dot(25, 12 + y, BLACK, 0.2, 2, 2); dot(25, 12 + y, WHITE, 1);
  for (let x = 22; x < 30; x += 2) dot(x, 17 + y, BLACK, 0.4);
});

item('sprites/banana_monkey', (k) => {
  const { t, ell, poly, line, vol, flat, ball, dot } = k, y = k.wave(2, 2);
  vol(poly(9, 12 + y, 5, 18 + y, 6, 26 + y, 12, 30 + y, 21, 30 + y, 27, 25 + y, 28, 17 + y, 23, 23 + y, 15, 22 + y, 13, 12 + y), GOLD, 0.75);
  vol(line(25, 20 + y, 29, 15 + y, 3), GOLD, 0.6); dot(29, 13 + y, WOOD, 0.4, 2, 2);
  vol(poly(18, 23 + y, 27, 14 + y, 25, 24 + y), GOLD, 0.9);
  ball(4, 10 + y, 3, HAIR, 0.65); ball(19, 10 + y, 3, HAIR, 0.55);
  ball(11.5, 10 + y, 8, HAIR, 0.7);
  vol(k.or(ell(9, 9 + y, 3), ell(14, 9 + y, 3), ell(11.5, 13 + y, 5, 3.6)), SKIN, 0.75);
  const blink = t > 0.9;
  dot(9, 9 + y, BLACK, 0.2, 1, blink ? 1 : 2); dot(14, 9 + y, BLACK, 0.2, 1, blink ? 1 : 2);
  flat(ell(11.5, 14 + y, 2, t * 4 % 1 < 0.5 ? 1.4 : 0.6), BLACK, 0.5);
});
