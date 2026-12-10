// @ts-check
// The avatar's layers: 25x28, one still each, stacked by src/avatar.rs. Silhouettes are symmetric around column 12;
// the forehead (rows 8..12) stays calm because the game writes a number there.
import { createApp, setFrame, bakeScene, sheetEnv } from './engine/pixelcore.js';
import { kit, formFlat, paintSurface, shapeRect, Z, KEYC, GOLD, AURA, SPARK, SKIN, HAIR, RED, BLUE, NAVY, GREEN, LIME, ORANGE, PINK, STEEL, WHITE, BLACK, WOOD } from './kit.js';

const W = 25, H = 28, COLS = 8;
const LAYERS = [];
const layer = (name, draw) => LAYERS.push({ name, draw });

// ---- faces
const ears = (k, r, body) => { k.ball(3.6, 16.5, 2.1, r, body); k.ball(21.4, 16.5, 2.1, r, body - 0.15); };
const nose = (k, r, body) => { k.vol(k.ell(12.5, 19, 1.6, 2.4), r, body); k.dot(11, 20, r, body - 0.35, 1, 1); k.dot(13, 20, r, body - 0.35, 1, 1); };
const blush = (k, r = PINK, body = 0.75) => { k.dot(6, 19, r, body, 2, 1); k.dot(17, 19, r, body, 2, 1); };
const head = (k, shape, r, body = 0.6) => { k.vol(shape, r, body); nose(k, r, body); };

const round = (k) => k.ell(12.5, 14.5, 9.2, 11.8);
const square = (k) => k.poly(6, 3, 19, 3, 21.5, 6, 21.5, 23, 18.5, 26.5, 6.5, 26.5, 3.5, 23, 3.5, 6);
const oval = (k) => k.ell(12.5, 14.5, 8.2, 12.4);
const chad = (k) => k.poly(8, 2.5, 17, 2.5, 21, 7, 21.5, 20, 19, 26, 15, 27, 10, 27, 6, 26, 3.5, 20, 4, 7);

layer('face_round', (k) => { ears(k, SKIN, 0.7); head(k, round(k), SKIN); blush(k); });
layer('face_square', (k) => { ears(k, SKIN, 0.7); head(k, square(k), SKIN); blush(k); });
layer('face_oval', (k) => { ears(k, SKIN, 0.7); head(k, oval(k), SKIN); blush(k); });
layer('face_chad', (k) => {
  ears(k, SKIN, 0.65); head(k, chad(k), SKIN);
  k.flat(k.line(5, 20.5, 8, 24.5, 1), SKIN, 0.6); k.flat(k.line(20, 20.5, 17, 24.5, 1), SKIN, 0.4);
  k.dot(12, 25, SKIN, 0.4, 1, 2);
});
layer('face_marble', (k) => {
  ears(k, WHITE, 0.65); head(k, chad(k), WHITE, 0.7);
  for (const p of [[5, 5, 9, 9], [9, 9, 8, 12], [20, 18, 17, 22], [17, 22, 18, 25], [16, 3, 18, 7]]) k.flat(k.line(p[0], p[1], p[2], p[3], 1), WHITE, 0.3);
  k.dot(12, 25, WHITE, 0.35, 1, 2);
});

const stem = (k) => { k.flat(k.line(12.5, 4, 13.5, 0.5, 1.4), WOOD, 0.5); k.vol(k.poly(14, 2, 18, 0, 19, 2, 16, 3.5), LIME, 0.65); };
layer('fruit_mamao', (k) => { head(k, oval(k), GOLD, 0.55); blush(k, ORANGE, 0.65); for (const [x, y] of [[8, 5], [17, 7], [6, 23], [18, 23]]) k.dot(x, y, ORANGE, 0.65); });
layer('fruit_pera', (k) => {
  const pear = k.or(k.ell(12.5, 19.5, 10, 7.6), k.ell(12.5, 9, 6, 6.5), k.poly(6.5, 9, 18.5, 9, 21.5, 19, 3.5, 19));
  stem(k); head(k, pear, LIME, 0.8);
  for (const [x, y] of [[7, 18], [18, 22], [9, 6], [16, 11]]) k.dot(x, y, LIME, 0.5);
});
layer('fruit_sixseven', (k) => {
  ears(k, GREEN, 0.65); head(k, square(k), GREEN, 0.65);
  for (const [x, y] of [[5, 6], [6, 7], [5, 21], [6, 23], [19, 21], [18, 23], [19, 5]]) k.dot(x, y, GREEN, 0.25);
});
layer('fruit_cenoura', (k) => {
  ears(k, ORANGE, 0.65);
  k.vol(k.poly(8, 4, 10, 0, 12.5, 3, 15, 0, 17, 4), LIME, 0.6);
  k.vol(oval(k), ORANGE, 0.6); head(k, k.ell(12.5, 15, 7, 10.5), WHITE, 0.8);
  k.flat(k.line(8, 24, 17, 24, 1), RED, 0.6); k.dot(12, 19, RED, 0.6, 1, 2);
});
layer('fruit_99', (k) => { ears(k, WOOD, 0.35); stem(k); head(k, square(k), WOOD, 0.4); });
layer('fruit_zero', (k) => { ears(k, ORANGE, 0.7); head(k, round(k), ORANGE, 0.65); blush(k, RED, 0.65); });

// ---- eyes: the left one is drawn, the right one is its mirror
const eyes = (k, x, y, lines, legend) => {
  k.rows(x, y, lines, legend);
  k.rows(25 - x - lines[0].length, y, lines.map((s) => [...s].reverse().join('')), legend);
};
const EYE = { b: [HAIR, 0.4], d: [BLACK, 0.5], w: [WHITE, 1], g: [WHITE, 0.7], u: [BLUE, 0.65], U: [SPARK, 0.55], y: [GOLD, 0.8], Y: [GOLD, 1], r: [RED, 0.6], s: [SPARK, 1] };

layer('eyes_plain', (k) => eyes(k, 7, 13, ['.bbb.', '.....', '.ddd.', 'wsdw.', '.ww..'].map((s) => s), EYE));
layer('eyes_hunter', (k) => eyes(k, 7, 13, ['bb...', '.bbb.', '..ddb', 'dwsd.', '.dd..'], EYE));
layer('eyes_big', (k) => eyes(k, 7, 12, ['.bbb.', '.ddd.', 'dwwwd', 'dsdwd', 'dddwd', '.ddd.'], EYE));
layer('eyes_star', (k) => eyes(k, 7, 13, ['.bbb.', '..y..', 'yyYyy', '.yYy.', '.y.y.'], EYE));
layer('eyes_sigma', (k) => eyes(k, 7, 13, ['bbbb.', '.dbbb', '.dddd', '.UsUd', '..uu.'], EYE));

layer('mood_blink_eyes', (k) => eyes(k, 7, 13, ['.bbb.', '.....', '.....', 'ddddd'], EYE));
layer('mood_smug_eyes', (k) => eyes(k, 7, 13, ['.....', 'bbbbb', 'ddddd', '.wdw.'], EYE));
layer('mood_mogged_eyes', (k) => eyes(k, 8, 14, ['d.d', '.d.', 'd.d'], EYE));
layer('mood_sad_eyes', (k) => eyes(k, 7, 13, ['...bb', 'bbb..', '.....', 'ddddd', '.sU..', '.U...', '.U...'], EYE));
layer('mood_proud_eyes', (k) => eyes(k, 7, 13, ['.bbb.', '.....', '..d..', '.d.d.', 'd...d'], EYE));

// ---- mouths, centred on column 12
const MOUTH = { l: [RED, 0.45], L: [RED, 0.75], w: [WHITE, 1], d: [BLACK, 0.5], y: [GOLD, 0.85], k: [SKIN, 0.45] };
const mouth = (lines, y = 22) => (k) => k.rows(12 - (lines[0].length >> 1), y, lines, MOUTH);
layer('mouth_plain', mouth(['lllll', '.LLL.']));
layer('mouth_smile', mouth(['l.....l', 'lwwwwwl', '.lLLLl.'], 21));
layer('mouth_mewing', mouth(['..lll..', '.......', '.......', 'kkkkkkk'], 22));
layer('mouth_smirk', mouth(['......l', 'llllll.', '.LLL...'], 21));
layer('mouth_gold', mouth(['l.....l', 'lwwywwl', '.lLLLl.'], 21));
layer('mood_smug_mouth', mouth(['......l', 'lwwwwl.', '.lll...'], 21));
layer('mood_mogged_mouth', mouth(['.lll.', 'ldddl', 'ldLdl', '.lll.'], 21));
layer('mood_sad_mouth', mouth(['.lllll.', 'l.....l'], 22));
layer('mood_proud_mouth', mouth(['lllllll', 'lwwwwwl', '.lLLLl.', '..lll..'], 21));

// ---- hair: a cap of volume that stops above the forehead number
const dome = (k, rx, ry, cy, line) => k.and(k.ell(12.5, cy, rx, ry), k.rect(0, 0, W, line));
const locks = (k, r, pts) => pts.forEach(([x0, y0, x1, y1], i) => k.flat(k.line(x0, y0, x1, y1, 1), r, i % 2 ? 0.35 : 0.8));
layer('hair_fade', (k) => {
  const top = k.sub(dome(k, 9.6, 10, 10.5, 13), k.ell(12.5, 14.5, 8, 8));
  k.vol(top, HAIR, 0.5);
  for (const x of [4, 20]) k.rows(x, 11, ['b', '.', 'b'], { b: [HAIR, 0.5] });
  locks(k, HAIR, [[8, 5, 11, 2], [12, 6, 15, 2], [16, 6, 18, 4], [6, 8, 8, 5]]);
});
layer('hair_zero', (k) => {
  const puff = [[6, 7], [9, 4.5], [12.5, 3.8], [16, 4.5], [19, 7]];
  puff.forEach(([x, y]) => k.ball(x, y, 3.4, BLACK, 0.8));
  for (const [x, y] of [[6, 5], [10, 3], [14, 5], [17, 3], [19, 7], [8, 7], [12, 2]]) k.dot(x, y, BLACK, 1);
});
layer('hair_afro', (k) => {
  const big = k.sub(k.or(k.ell(12.5, 9, 12.4, 9.4), k.ell(4, 13, 3.6, 4.5), k.ell(21, 13, 3.6, 4.5)), k.poly(6, 28, 6, 10, 9, 7.5, 16, 7.5, 19, 10, 19, 28));
  k.vol(big, HAIR, 0.45);
  for (let y = 1; y < 17; y += 2) for (let x = (y % 4) / 2; x < 25; x += 3) k.flat(k.and(k.rect(x, y, 1, 1), big), HAIR, (x + y) % 3 ? 0.65 : 0.2);
});
layer('hair_mohawk', (k) => {
  for (const x of [5, 18]) k.dot(x, 6, HAIR, 0.3, 2, 2);
  k.vol(k.poly(9.5, 9, 8.5, 3, 11, 4, 12.5, 0, 14, 4, 16.5, 3, 15.5, 9), PINK, 0.55);
  k.flat(k.line(12.5, 1, 12.5, 7, 1), PINK, 0.85);
});
layer('hair_fringe', (k) => {
  const hair = k.or(dome(k, 10, 10, 10.5, 8), k.poly(2.5, 7, 17, 7, 11, 10, 8, 14, 5, 12, 3, 18, 2.5, 12), k.poly(20, 7, 22.5, 7, 22, 15));
  k.vol(hair, NAVY, 0.4);
  locks(k, NAVY, [[17, 3, 7, 9], [14, 2, 5, 8], [11, 2, 4, 6], [19, 6, 12, 9]]);
});
layer('hair_dreads', (k) => {
  k.vol(dome(k, 10, 9.5, 10, 8), GREEN, 0.65);
  for (const [x, len] of [[3, 14], [5, 9], [19, 9], [21, 14]]) {
    k.cyl(x - 0.5, 6, 2, len, GREEN, 0.65);
    for (let y = 7; y < 6 + len; y += 3) k.dot(x, y, LIME, 0.65, 2, 1);
  }
  locks(k, GREEN, [[8, 7, 9, 2], [12.5, 7, 12.5, 1], [17, 7, 16, 2]]);
});

// ---- accessories
layer('acc_earrings', (k) => { for (const x of [3.5, 21.5]) { k.ball(x, 19.5, 1.5, GOLD, 0.8); k.dot(Math.floor(x), 21, SPARK, 0.7); } });
layer('acc_scar', (k) => k.rows(16, 14, ['...r', '..r.', '..R.', '....', '.r..', 'rR..', 'r...'], { r: [RED, 0.6], R: [PINK, 0.7] }));
layer('acc_cap', (k) => {
  k.vol(dome(k, 9.8, 8.5, 8.5, 7), BLUE, 0.6);
  k.bar(3, 6, 21, 2, BLUE, 0.4); k.dot(12, 0, WHITE, 0.9, 1, 1);
  k.ball(12.5, 4, 1.8, WHITE, 0.8);
});
layer('acc_shades', (k) => {
  k.dot(4, 13, BLACK, 0.7, 17, 1);
  for (const x of [6, 14]) { k.vol(k.poly(x, 13, x + 5, 13, x + 4.5, 17, x + 0.5, 17), NAVY, 0.4); k.dot(x + 1, 14, SPARK, 0.7, 2, 1); k.dot(x + 1, 15, SPARK, 0.4, 1, 1); }
});
layer('acc_crown', (k) => {
  k.vol(k.poly(5.5, 7, 4.5, 1, 8.5, 4, 12.5, 0, 16.5, 4, 20.5, 1, 19.5, 7), GOLD, 0.55);
  k.bar(5, 5, 15, 3, GOLD, 0.65);
  k.dot(12, 5, RED, 0.65, 1, 2); k.dot(8, 6, BLUE, 0.65); k.dot(16, 6, GREEN, 0.7);
});

const FRAME = { width: W * COLS, height: H * Math.ceil(LAYERS.length / COLS) };
setFrame(FRAME.width, FRAME.height);
const ENV = { palette: 'item', ...sheetEnv(), bloom: { threshold: 1, intensity: 0, radius: 1 } };
/** @param {any} app */
const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const view = [FRAME.width, FRAME.height];
    const baked = bakeScene({ seed: 1, view, size: view, layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
      stages: [{ name: 'avatar', paint(ctx) {
        const P = ctx.layers.surface;
        paintSurface(P, shapeRect(0, 0, ...view), formFlat(), { ramp: KEYC, body: 0, occ: 0, light: { unlit: true } }, { z: Z.WALL });
        LAYERS.forEach(({ draw }, i) => draw(kit(P, (i % COLS) * W, Math.floor(i / COLS) * H, 0, W, H)));
      } }] });
    app.renderer.setEnvironment(ENV);
    app.renderer.preloadPalette('item');
    app.setLayers(baked);
  },
  render() {},
  time() {},
  inspect: () => ({ warnings: [] }),
});

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), ...FRAME, seed: 1,
  scenes: { main: scene }, initial: 'main' });
app.start();
