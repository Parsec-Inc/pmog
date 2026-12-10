// @ts-check
// Aura, brainrot and trophies.
import { item, TAU, GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD } from './kit.js';

item('sprites/aura_scepter', (k) => {
  const { t, ell, poly, rect, ball, vol, cyl, flat, dot, glint, motes, sub, and } = k, b = k.beat();
  const ring = sub(ell(16, 11, 14, 3.6), ell(16, 10.7, 12.6, 2.5));
  const beads = [0, 1].map((n) => { const a = TAU * (t + n) / 2; return [16 + 13.2 * Math.cos(a), 11 + 3 * Math.sin(a), Math.sin(a)]; });
  const bead = ([x, y]) => { ball(x, y, 1.6, AURA, 0.8); dot(x - 1, y - 1); };
  flat(and(ring, rect(0, 0, 32, 11)), GOLD, 0.35);
  beads.filter((p) => p[2] < 0).forEach(bead);
  vol(poly(14, 20, 10, 18, 8, 15, 8, 14, 10, 15, 12, 17, 15, 18), GOLD, 0.7);
  vol(poly(18, 20, 22, 18, 24, 15, 24, 14, 22, 15, 20, 17, 17, 18), GOLD, 0.45);
  cyl(14, 21, 4, 6, GOLD, 0.6);
  for (const y of [22, 25]) { dot(14, y + 1, AURA, 0.8, 2, 1); dot(16, y, AURA, 0.6, 2, 1); }
  cyl(13, 26, 6, 2, GOLD, 0.7); ball(16, 29, 2, AURA, 0.6);
  vol(poly(12, 18, 20, 18, 18, 21, 14, 21), GOLD, 0.7, 'cylinder');
  dot(15, 19, AURA, 0.7 + 0.3 * b, 2, 2); dot(15, 19);
  const orb = ell(16, 10, 7);
  ball(16, 10, 7, AURA, 0.55 + 0.15 * b);
  for (let arm = 0; arm < 2; arm++) for (let j = 0; j < 7; j++) {
    const q = j / 7, a = TAU * (t + arm / 2) + q * 3.6, d = 1.5 + q * 4;
    flat(and(ell(16 + d * Math.cos(a), 10 + d * Math.sin(a) * 0.85, 1.2 - 0.5 * q), orb), AURA, 0.95 - 0.3 * q);
  }
  dot(15, 9, SPARK, 0.6, 2, 2); flat(ell(13, 7, 1.8, 1.4), SPARK, 1);
  flat(and(ring, rect(0, 11, 32, 21)), GOLD, 0.7);
  beads.filter((p) => p[2] >= 0).forEach(bead);
  glint(10, 4, 0); glint(22, 4, 0.5);
  motes([[3, 9], [29, 8], [5, 25], [27, 26], [16, 2], [8, 22]], AURA);
});

item('sprites/aura', (k) => {
  const { t, ell, sub, vol, twinkle, motes } = k, y = 16 + k.wave(1);
  const loop = (x) => sub(ell(x, y, 8, 7), ell(x, y, 4, 3.4));
  vol(loop(10), AURA, 0.65); vol(loop(22), AURA, 0.55);
  // a spark running the figure eight
  const a = TAU * t, x = 16 + 12 * Math.sin(a), yy = y + 5 * Math.sin(2 * a);
  for (let i = 3; i > 0; i--) twinkle(16 + 12 * Math.sin(a - i * 0.18), y + 5 * Math.sin(2 * (a - i * 0.18)), false, AURA);
  twinkle(x, yy);
  motes([[4, 7], [27, 6], [16, 27], [8, 28], [24, 28], [16, 7]], GOLD);
});

item('sprites/diamond', (k) => {
  const { poly, vol, flat, sheen, glint } = k, y = k.wave(1);
  const gem = poly(8, 6 + y, 24, 6 + y, 30, 13 + y, 16, 28 + y, 2, 13 + y);
  vol(gem, SPARK, 0.6);
  flat(poly(8, 6 + y, 13, 13 + y, 2, 13 + y), SPARK, 0.85);
  flat(poly(8, 6 + y, 24, 6 + y, 19, 13 + y, 13, 13 + y), SPARK, 0.65);
  flat(poly(13, 13 + y, 19, 13 + y, 16, 28 + y), SPARK, 0.5);
  flat(poly(30, 13 + y, 19, 13 + y, 16, 28 + y), SPARK, 0.3);
  flat(poly(13, 13 + y, 2, 13 + y, 16, 28 + y), SPARK, 0.75);
  sheen(gem, SPARK, 1);
  glint(9, 7 + y, 0); glint(25, 10 + y, 0.33); glint(16, 26 + y, 0.66);
});

item('sprites/crown', (k) => {
  const { poly, rect, vol, bar, ball, sheen, motes, glint } = k, y = k.wave(1);
  const body = poly(4, 23 + y, 3, 9 + y, 10, 15 + y, 16, 5 + y, 22, 15 + y, 29, 9 + y, 28, 23 + y);
  vol(body, GOLD, 0.65, 'cylinder');
  bar(4, 22 + y, 24, 4, GOLD, 0.75);
  for (const [x, yy] of [[3, 9], [16, 5], [29, 9]]) ball(x, yy + y, 2, GOLD, 0.8);
  ball(16, 18 + y, 3, RED, 0.65); ball(8, 20 + y, 1.8, BLUE, 0.65); ball(24, 20 + y, 1.8, GREEN, 0.7);
  sheen(body);
  glint(16, 3 + y, 0.2); glint(3, 8 + y, 0.55); glint(29, 8 + y, 0.8);
  motes([[7, 5], [25, 4], [12, 29], [21, 29]], GOLD);
});

item('sprites/trophy_67', (k) => {
  const { poly, ell, sub, rect, vol, cyl, rows, sheen, motes, glint } = k;
  const handle = (x) => sub(ell(x, 9, 4.5, 5), ell(x, 9, 2.2, 2.8));
  vol(handle(6), GOLD, 0.6); vol(handle(26), GOLD, 0.45);
  const cup = poly(7, 3, 25, 3, 23, 15, 19, 19, 13, 19, 9, 15);
  vol(cup, GOLD, 0.65, 'cylinder');
  cyl(14, 19, 4, 5, GOLD, 0.55); cyl(10, 24, 12, 3, GOLD, 0.7); cyl(8, 27, 16, 3, WOOD, 0.55);
  rows(11, 7, ['.###..####', '#.......#.', '###....#..', '#..#...#..', '.##...#...'], { '#': [WOOD, 0.2] });
  sheen(cup);
  glint(9, 4, 0.1); glint(24, 13, 0.6);
  motes([[4, 25], [28, 24], [16, 2]], GOLD);
});

item('sprites/third_eye', (k) => {
  const { t, poly, ell, sub, vol, flat, ball, and, motes, twinkle } = k;
  const tri = poly(16, 2, 31, 28, 1, 28);
  vol(sub(tri, poly(16, 8, 26, 25, 6, 25)), GOLD, 0.65);
  const open = t > 0.82 && t < 0.92 ? 0.8 : 4.6;
  const eye = ell(16, 20, 7.5, open);
  vol(eye, WHITE, 0.75);
  const x = 16 + k.wave(2);
  flat(and(ell(x, 20, 3.4), eye), BLUE, 0.55); flat(and(ell(x, 20, 1.6), eye), BLACK, 0.2);
  if (open > 2) twinkle(x - 1, 19, false);
  for (let i = 0; i < 5; i++) { const a = TAU * (t + i) / 5; twinkle(16 + 15 * Math.cos(a), 17 + 14 * Math.sin(a), k.beat(1) > 0.3 && i % 2 === 0, AURA); }
});

item('sprites/pocket_meteor', (k) => {
  const { t, poly, ball, flat, twinkle, ell } = k, y = k.wave(1);
  const f = k.wave(1, 5);
  flat(poly(2 - f, 2 + y, 24, 12 + y, 14, 24 + y), RED, 0.65);
  flat(poly(5 + f, 6 + y, 23, 14 + y, 15, 22 + y), ORANGE, 0.7);
  flat(poly(10 - f, 11 + y, 23, 16 + y, 17, 22 + y), GOLD, 0.85);
  ball(21, 21 + y, 9, AURA, 0.45);
  for (const [x, yy, r] of [[18, 18, 2.2], [24, 22, 1.8], [19, 26, 1.4], [25, 16, 1]]) { flat(ell(x, yy + y, r), AURA, 0.15); flat(ell(x + 0.6, yy + 0.8 + y, r * 0.6), AURA, 0.35); }
  for (let i = 0; i < 5; i++) { const q = (t + i / 5) % 1; twinkle(18 - 16 * q, 16 - 12 * q + y + ((i % 3) - 1) * 4, q < 0.3, GOLD); }
});

item('sprites/phoenix_feather', (k) => {
  const { t, poly, line, flat, vol, motes, twinkle } = k, x = k.wave(1);
  vol(poly(27 + x, 2, 29 + x, 8, 25, 17, 17, 25, 8, 27, 9, 20, 16, 9), RED, 0.65);
  vol(poly(26 + x, 4, 26 + x, 10, 22, 17, 15, 23, 10, 24, 12, 19, 18, 11), ORANGE, 0.7);
  vol(poly(25 + x, 5, 23, 12, 17, 20, 11, 23, 17, 13), GOLD, 0.85);
  flat(line(3, 30, 25 + x, 5, 1.2), WOOD, 0.85);
  for (const [a, b] of [[11, 18], [19, 11]]) flat(line(a, b, a + 4, b + 3, 1), RED, 0.15);
  for (let i = 0; i < 7; i++) { const q = (t + i / 7) % 1; twinkle(8 + i * 3 + 2 * Math.sin(TAU * q), 24 - i * 2 - 7 * q + (i % 2) * 6, q < 0.35, i % 2 ? GOLD : ORANGE); }
});

item('sprites/marble_bust', (k) => {
  const { rect, poly, ell, vol, flat, cyl, sheen, glint, dot } = k, x = 0;
  cyl(8, 27, 16, 4, STEEL, 0.65);
  const torso = poly(5, 28, 7, 23, 12, 21, 20, 21, 25, 23, 27, 28);
  vol(torso, WHITE, 0.65);
  cyl(13, 17, 6, 6, WHITE, 0.55);
  const head = ell(16, 11, 7, 9);
  vol(head, WHITE, 0.7);
  for (const [a, b, r] of [[11, 5, 3], [16, 3, 3.4], [21, 5, 3], [23, 9, 2], [9, 9, 2]]) vol(ell(a, b, r), WHITE, 0.6);
  flat(rect(11, 9, 4, 1), WHITE, 0.2); flat(rect(18, 9, 4, 1), WHITE, 0.2); dot(12, 11, WHITE, 0.15, 2, 1); dot(19, 11, WHITE, 0.15, 2, 1);
  flat(poly(16, 10, 17.5, 15, 15, 15), WHITE, 0.45); dot(14, 17, WHITE, 0.2, 5, 1);
  sheen(vol.length ? head : torso); sheen(torso, WHITE, 1, 0.5);
  glint(11, 4, 0.1); glint(24, 24, 0.6);
});

item('sprites/underdog', (k) => {
  const { t, line, ball, vol, flat, rect, poly } = k;
  vol(line(16, 30, 16, 18, 4), WOOD, 0.65, 'cylinder');
  vol(line(16, 19, 6, 7, 3.4), WOOD, 0.7); vol(line(16, 19, 26, 7, 3.4), WOOD, 0.5);
  for (const y of [22, 25, 28]) flat(rect(14, y, 4, 1), RED, 0.55);
  const pull = t < 0.7 ? Math.round(10 * Math.sin((t / 0.7) * Math.PI / 2)) : Math.round(10 * Math.max(0, 1 - (t - 0.7) * 12));
  flat(line(6, 7, 15, 8 + pull, 1.4), RED, 0.65); flat(line(26, 7, 17, 8 + pull, 1.4), RED, 0.5);
  if (t < 0.72) ball(16, 8 + pull, 2.6, STEEL, 0.65);
  else ball(16, 7 - (t - 0.72) * 22, 2.6, STEEL, 0.75);
});

item('sprites/wounded_ego', (k) => {
  const { ell, poly, or, sub, vol, flat, line, rect, sheen, twinkle } = k;
  const s = 1 + 0.9 * k.beat(2);
  const heart = or(ell(10, 11, 7 + s * 0.5), ell(22, 11, 7 + s * 0.5), poly(2.5 - s * 0.4, 13, 29.5 + s * 0.4, 13, 16, 29 + s * 0.3));
  vol(sub(heart, poly(15, 3, 18, 3, 15, 12, 19, 17, 15, 23, 17, 31, 15, 31, 13, 23, 16, 17, 12, 12)), RED, 0.6);
  vol(poly(18, 12, 26, 7, 29, 10, 21, 16), SKIN, 0.75);
  flat(line(22, 12, 25, 10, 1), SKIN, 0.5);
  flat(ell(8, 9, 2.4, 1.8), RED, 1);
  sheen(heart, RED, 0.9);
});

item('sprites/six_seven', (k) => {
  const { t, rows, vol, ell, poly, motes } = k, a = k.wave(2, 2), b = -a;
  const legend = { '#': [ORANGE, 0.7], o: [GOLD, 0.85] };
  rows(5, 3 + a, ['.oooo.', 'oo..##', '##....', '##....', '#####.', '##..##', '##..##', '##..##', '.####.'], legend);
  rows(21, 3 + b, ['oooooo', '#####o', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '..##..'], legend);
  const hand = (x, y) => { vol(poly(x - 6, y, x + 6, y, x + 4, y + 5, x - 4, y + 5), SKIN, 0.7); for (let i = -5; i <= 5; i += 3) vol(ell(x + i, y - 0.5, 1.4, 2.2), SKIN, 0.75); };
  hand(8, 22 + a); hand(24, 22 + b);
  motes([[16, 6], [15, 16], [17, 27]], GOLD);
});

item('sprites/combo_67', (k) => {
  const { t, ell, ball, flat, rows, dot, and, motes, sheen } = k, s = k.beat(2);
  ball(16, 16, 13 + s, AURA, 0.65);
  rows(8, 11 + k.wave(1, 2), ['.###', '#...', '###.', '#..#', '#..#', '.##.'], { '#': [WHITE, 1] });
  rows(19, 11 - k.wave(1, 2), ['####', '...#', '..#.', '..#.', '.#..', '.#..'], { '#': [GOLD, 0.85] });
  dot(15, 13, AURA, 0.2, 2, 2); dot(15, 17, AURA, 0.2, 2, 2);
  flat(ell(10, 8, 2.5, 1.6), AURA, 1);
  sheen(ell(16, 16, 13 + s), AURA, 0.95);
  for (let i = 0; i < 3; i++) { const a = TAU * (t + i / 3); k.twinkle(16 + 14.5 * Math.cos(a), 16 + 14.5 * Math.sin(a)); }
});
