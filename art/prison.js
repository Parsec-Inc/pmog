// @ts-check
// The Cadeia DLC.
import { item, TAU, GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, LIME, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD } from './kit.js';

const potion = (k, r) => {
  const { t, ell, rect, vol, cyl, flat, and, dot, twinkle, sheen } = k;
  cyl(13, 2, 6, 4, WOOD, 0.7);
  cyl(13, 6, 6, 8, SPARK, 0.7); cyl(11, 7, 10, 2, SPARK, 0.8);
  const glass = ell(16, 20, 11, 10.5);
  vol(glass, SPARK, 0.6);
  const w = 17 + k.wave(1);
  flat(and(glass, k.poly(4, w + k.wave(1, 2), 12, w - 1, 20, w + 1, 28, w - k.wave(1, 2), 28, 32, 4, 32)), r, 0.6);
  vol(and(ell(17, 23, 8, 6), and(glass, rect(0, w + 2, 32, 16))), r, 0.75);
  for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; dot(10 + i * 4, 28 - q * 9, r, 1); }
  dot(9, 15, WHITE, 1, 2, 4); dot(9, 21, WHITE, 1, 1, 2);
  sheen(glass);
  for (let i = 0; i < 3; i++) { const q = (t + i / 3) % 1; twinkle(18 + 5 * i - 4 + 2 * Math.sin(TAU * q), 6 - 4 * q, q > 0.25 && q < 0.55, r); }
};
item('dlc/prison/green_potion', (k) => potion(k, LIME));
item('dlc/prison/red_potion', (k) => potion(k, RED));
item('dlc/prison/black_potion', (k) => potion(k, AURA));

item('dlc/prison/prison_dlc', (k) => {
  const { t, rect, vol, cyl, bar, flat, dot, sheen, glint } = k;
  flat(rect(3, 3, 26, 26), NAVY, 0.15);
  // two eyes in the dark cell
  if (t < 0.45 || t > 0.55) { dot(11 + k.wave(2), 13, GOLD, 0.85, 3, 2); dot(18 + k.wave(2), 13, GOLD, 0.85, 3, 2); }
  for (let x = 4; x < 30; x += 6) cyl(x, 3, 3, 26, STEEL, 0.6);
  bar(1, 1, 30, 4, STEEL, 0.5); bar(1, 27, 30, 4, STEEL, 0.45); bar(1, 18, 30, 3, STEEL, 0.55);
  vol(rect(12, 17, 8, 8), GOLD, 0.65, 'cylinder'); dot(15, 20, BLACK, 0.2, 2, 3);
  sheen(rect(1, 1, 30, 30), STEEL, 1);
  glint(13, 18, 0.2);
});

item('dlc/prison/pull_up_bar', (k) => {
  const { t, rect, vol, cyl, bar, dot } = k, up = Math.round(6 * (0.5 - 0.5 * Math.cos(TAU * t)));
  cyl(2, 4, 4, 27, STEEL, 0.55); cyl(26, 4, 4, 27, STEEL, 0.45);
  dot(1, 30, STEEL, 0.5, 6, 2); dot(25, 30, STEEL, 0.5, 6, 2);
  const top = 16 - up;
  for (const m of [1, -1]) { vol(k.line(16 - m * 8, 6, 16 - m * 5, top + 6, 2.4), SKIN, 0.7); }
  vol(rect(12, top + 4, 8, 8), ORANGE, 0.65, 'cylinder');
  vol(k.line(14, top + 11, 13, top + 16, 3), NAVY, 0.7); vol(k.line(18, top + 11, 19, top + 16, 3), NAVY, 0.55);
  k.ball(16, top, 4.4, SKIN, 0.75); dot(13, top - 4, HAIR, 0.5, 6, 3); dot(14, top, BLACK, 0.3); dot(17, top, BLACK, 0.3);
  bar(1, 4, 30, 3, STEEL, 0.75);
  dot(7, 4, SKIN, 0.8, 3, 3); dot(22, 4, SKIN, 0.65, 3, 3);
  if (up > 4) { k.twinkle(7, 15); k.twinkle(25, 12); }
});

item('dlc/prison/crutch', (k) => {
  const { t, line, vol, bar, dot, twinkle } = k, x = k.wave(2);
  bar(7 + x, 2, 16, 5, BLACK, 1);
  vol(line(10 + x, 6, 14, 24, 2.6), WOOD, 0.75); vol(line(21 + x, 6, 18, 24, 2.6), WOOD, 0.55);
  bar(11 + x / 2, 13, 10, 3, WOOD, 0.65);
  vol(line(16, 23, 16, 29, 4), WOOD, 0.6, 'cylinder'); vol(k.rect(14, 28, 5, 3), STEEL, 0.4, 'cylinder');
  dot(15, 18, STEEL, 0.9, 2, 2);
  k.sheen(k.rect(6, 2, 20, 28), GOLD, 0.8);
  twinkle(4, 20, k.beat() > 0.2, GOLD); twinkle(28, 10, k.beat() < 0.1, GOLD);
});

item('dlc/prison/carrot_hook', (k) => {
  const { t, ell, poly, vol, flat, dot, line, twinkle } = k;
  const q = (t * 1.5) % 1, x = q < 0.4 ? -3 + 8 * Math.sin((q / 0.4) * Math.PI / 2) : 5 - 8 * ((q - 0.4) / 0.6);
  const X = Math.round(x);
  for (let i = 0; i < 3; i++) if (q < 0.45) flat(line(1, 9 + i * 6, 5 + X, 9 + i * 6, 1), SPARK, 0.8);
  vol(poly(3 + X, 13, 9 + X, 10, 9 + X, 23, 3 + X, 21), WHITE, 0.8, 'cylinderX');
  for (let i = 0; i < 3; i++) dot(4 + X + i * 2, 12, GREEN, 0.6, 1, 10);
  vol(ell(17 + X, 15, 10, 9), ORANGE, 0.65);
  vol(ell(15 + X, 22, 6, 4), ORANGE, 0.55);
  for (const y of [11, 15, 19]) flat(line(22 + X, y, 26 + X, y, 1), ORANGE, 0.25);
  dot(12 + X, 9, ORANGE, 1, 4, 2);
  if (q > 0.35 && q < 0.5) { twinkle(29, 9, true, GOLD); twinkle(30, 17, true, GOLD); twinkle(28, 24, true, GOLD); }
});

item('dlc/prison/mil_ear', (k) => {
  const { t, ell, sub, rect, and, vol, flat } = k, y = k.wave(1);
  const ear = k.or(ell(12, 13 + y, 9, 11), ell(13, 23 + y, 6, 6));
  vol(ear, SKIN, 0.75);
  vol(sub(ell(13, 13 + y, 5.5, 7.5), ell(14.5, 15 + y, 4, 6)), SKIN, 0.45);
  flat(ell(13, 17 + y, 2.4, 3), SKIN, 0.3); k.dot(10, 6 + y, SKIN, 1, 3, 2);
  for (let i = 0; i < 3; i++) {
    const q = (t + i / 3) % 1, r = 6 + 12 * (1 - q);
    flat(and(sub(ell(17, 16, r), ell(17, 16, r - 1.2)), rect(22, 5, 10, 22)), SPARK, 0.5 + 0.5 * q);
  }
});

item('dlc/prison/folder_77', (k) => {
  const { t, rect, poly, vol, flat, dot, rows, sheen, twinkle } = k, o = Math.round(3 * Math.max(0, Math.sin(TAU * t)));
  vol(poly(2, 7, 12, 7, 15, 10, 30, 10, 30, 27, 2, 27), ORANGE, 0.55, 'cylinder');
  flat(rect(6, 9 - o, 20, 12), WHITE, 0.85); for (let y = 11; y < 16; y += 2) dot(8, y - o, STEEL, 0.5, 14, 1);
  const front = poly(2, 13, 30, 13, 29, 29, 3, 29);
  vol(front, GOLD, 0.7, 'cylinder');
  const seven = ['#####', '####.', '...#.', '..#..', '..#..', '.#...', '.#...'];
  rows(9, 17, seven, { '#': [BLACK, 0.5] }); rows(18, 17, seven, { '#': [BLACK, 0.5] });
  sheen(front);
  twinkle(27, 5, o > 1); twinkle(4, 3, o > 2, GOLD);
});

item('dlc/prison/pera_uniform', (k) => {
  const { poly, vol, flat, dot, ball, sheen, glint, line } = k, x = k.wave(1);
  flat(line(16, 1, 16 + x, 6, 1), STEEL, 0.7);
  const coat = poly(9 + x, 6, 23 + x, 6, 31 + x, 13, 27 + x, 18, 24 + x, 15, 24 + x, 30, 8 + x, 30, 8 + x, 15, 5 + x, 18, 1 + x, 13);
  vol(coat, BLUE, 0.65, 'cylinder');
  flat(poly(11 + x, 6, 16 + x, 14, 21 + x, 6), WHITE, 0.85);
  flat(poly(15 + x, 8, 17 + x, 8, 18 + x, 17, 16 + x, 20, 14 + x, 17), NAVY, 0.4);
  for (const y of [19, 23, 27]) dot(15 + x, y, GOLD, 0.85, 2, 2);
  ball(21 + x, 17, 2.6, GOLD, 0.75); dot(9 + x, 22, NAVY, 0.7, 5, 1);
  dot(2 + x, 13, GOLD, 0.8, 4, 1); dot(26 + x, 13, GOLD, 0.8, 4, 1);
  sheen(coat, BLUE, 0.9);
  glint(21 + x, 15, 0.3);
});

item('dlc/prison/tower_key', (k) => {
  const { t, ell, sub, rect, or, vol, ball, sheen, glint, motes } = k, y = k.wave(2);
  const bow = sub(ell(9, 13 + y, 8, 8), ell(9, 13 + y, 3.4, 3.4));
  const shank = or(rect(15, 12 + y, 16, 4), rect(22, 15 + y, 3, 6), rect(27, 15 + y, 3, 8));
  vol(shank, GOLD, 0.65, 'cylinderX');
  vol(bow, GOLD, 0.7);
  ball(9, 6 + y, 2, RED, 0.7);
  sheen(or(bow, shank));
  glint(5, 9 + y, 0); glint(29, 12 + y, 0.5);
  motes([[6, 28], [16, 5], [26, 4], [17, 28]], GOLD);
});

item('dlc/prison/soap', (k) => {
  const { t, rect, ell, vol, flat, dot, ball, sub, sheen } = k, x = k.wave(2);
  const bar_ = k.or(rect(7 + x, 18, 18, 11), ell(7 + x, 23.5, 4, 5.5), ell(25 + x, 23.5, 4, 5.5));
  vol(bar_, PINK, 0.7, 'cylinderX');
  flat(ell(16 + x, 23, 7, 3), PINK, 0.55); dot(8 + x, 20, WHITE, 1, 6, 1);
  sheen(bar_, PINK, 1);
  [[8, 3, 0], [21, 4.2, 0.3], [15, 2.4, 0.6], [26, 2, 0.8], [4, 1.8, 0.45]].forEach(([bx, r, ph]) => {
    const q = (t + ph) % 1, by = 18 - 17 * q;
    if (q < 0.85) { vol(sub(ell(bx + Math.sin(TAU * q) * 2, by, r), ell(bx + Math.sin(TAU * q) * 2 + 0.4, by + 0.4, r - 1.1)), SPARK, 0.65); dot(bx + Math.sin(TAU * q) * 2 - r / 2, by - r / 2); }
  });
});

item('dlc/prison/carrot_pill', (k) => {
  const { t, line, vol, flat, dot, rows } = k, a = TAU * t, dx = 9 * Math.cos(0.7 + 0.35 * Math.sin(a)), dy = 9 * Math.sin(0.7 + 0.35 * Math.sin(a));
  const cy = 19 + k.wave(1);
  vol(line(15 - dx, cy - dy, 15, cy, 10), WHITE, 0.8); k.ball(15 - dx, cy - dy, 5, WHITE, 0.8);
  vol(line(15, cy, 15 + dx, cy + dy, 10), ORANGE, 0.7); k.ball(15 + dx, cy + dy, 5, ORANGE, 0.7);
  flat(line(15 - dx, cy - dy - 3, 13, cy - 4, 1.4), WHITE, 1);
  const z = ['####', '..#.', '.#..', '####'];
  for (let i = 0; i < 2; i++) { const q = (t + i / 2) % 1; rows(20 + q * 7, 11 - q * 10, z, { '#': [SPARK, 0.85] }); }
});
