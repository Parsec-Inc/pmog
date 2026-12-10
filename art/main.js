// @ts-check
// One row of 30 frames per item, over a pure green key that art/export.py turns into alpha.
import { createApp, setFrame, bakeScene, sheetEnv } from './engine/pixelcore.js';
import { N, FRAMES, ITEMS, KEYC, kit, formFlat, paintSurface, shapeRect, Z } from './kit.js';
import './aura.js';
import './gear.js';
import './figures.js';
import './prison.js';

const FRAME = { width: N * FRAMES, height: N * ITEMS.length };
setFrame(FRAME.width, FRAME.height);
const ENV = { palette: 'item', ...sheetEnv() , bloom: { threshold: 1, intensity: 0, radius: 1 } };

/** @param {any} app */
const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const view = [FRAME.width, FRAME.height];
    const baked = bakeScene({ seed: 1, view, size: view, layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
      stages: [{ name: 'items', paint(ctx) {
        const P = ctx.layers.surface;
        paintSurface(P, shapeRect(0, 0, ...view), formFlat(), { ramp: KEYC, body: 0, occ: 0, light: { unlit: true } }, { z: Z.WALL });
        ITEMS.forEach(({ draw }, row) => { for (let i = 0; i < FRAMES; i++) draw(kit(P, i * N, row * N, i / FRAMES)); });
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
