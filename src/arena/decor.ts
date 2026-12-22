// WI-20261222-01 landscape decorations (FR-183 to FR-185): stars, Christmas trees, string lights, the finish arch's
// garland, lights and wreath, and falling snow. Each is drawn only when its theme switch is on (FR-186, FR-187).
// Pure functions of world position, the theme and (snow only) a wall-clock phase: no engine import, no randomness and
// no clock of their own (BR-15, BR-16). Snow caps sit inside the setting drawers in scenery-draw.ts, on their shapes.
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import type { DecorColors } from '../styles/themes';
import { SCENERY_PX as px } from './scenery';

type G = Phaser.GameObjects.Graphics;
/** The stage lines the decorations sit on, passed in by scenery-draw.ts (which imports this file). */
export interface Geo {
  w: number;
  skyTop: number;
  skyEnd: number;
  fenceTop: number;
  trackTop: number;
  bottom: number;
}

const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;
/** Cell k of a layer stands at `off + k * step`; fn runs for every cell whose x lies in [-pad, w + pad). */
function cells(off: number, step: number, w: number, pad: number, fn: (x: number, k: number) => void): void {
  for (let k = Math.floor((-pad - off) / step); off + k * step < w + pad; k++) fn(off + k * step, k);
}

/** FR-183: stars in the sky band only, by a hash of their far-layer cell; never blinking (A-560). */
export function drawStars(g: G, far: number, geo: Geo, c: DecorColors): void {
  g.fillStyle(hex(c.star));
  const band = geo.skyEnd - geo.skyTop - px * 2;
  cells(far, 23, geo.w, 0, (x, k) => {
    const h = hash(k, 311);
    if (h % 3 === 0) return;
    const s = h % 7 === 0 ? px : px * 0.5;
    g.fillRect(x + ((h >>> 8) % 20), geo.skyTop + px * 0.5 + (((h >>> 4) % 1000) / 1000) * (band - s), s, s);
  });
}

/** FR-184: Christmas trees on the strip, just behind the fence, every 240 px of the tall-prop layer (midway between S5's lantern poles). */
export function drawTrees(g: G, near: number, geo: Geo, c: DecorColors): void {
  const tree = hex(c.tree);
  const trunk = hex(c.trunk);
  cells(near + 60, 240, geo.w, px * 8, (x) => {
    const base = geo.fenceTop;
    g.fillStyle(trunk).fillRect(x - px, base - px * 2, px * 2, px * 2);
    g.fillStyle(tree);
    for (let i = 0; i < 4; i++) g.fillRect(x - px * (6 - i * 1.5), base - px * (5 + i * 3.5), px * (12 - i * 3), px * 3.5);
  });
}

/** FR-184: string lights hung under the fence rail, one bulb per 10 px of the fence (at track speed), steady (A-560). */
export function drawLights(g: G, fence: number, geo: Geo, c: DecorColors): void {
  const n = c.lights.length;
  cells(fence, 10, geo.w, 10, (x, k) => {
    g.fillStyle(hex(c.lights[mod(k, n)] as string)).fillRect(x, geo.trackTop - px * 2, px, px);
  });
}

/** FR-184: the finish arch's garland along the board's top, its lights, and a wreath with a bow on the post. */
export function dressArch(g: G, x: number, top: number, boardW: number, boardH: number, c: DecorColors): void {
  const garland = hex(c.garland);
  g.fillStyle(garland).fillRect(x - boardW / 2 - px, top - px * 2 - 2, boardW + px * 2, px * 2);
  for (let i = 0, lx = x - boardW / 2; lx < x + boardW / 2; i++, lx += px * 4) {
    g.fillStyle(hex(c.lights[i % c.lights.length] as string)).fillRect(lx, top - px * 2 - 2, px, px);
  }
  const wy = top + boardH + px * 11;
  g.fillStyle(garland).fillCircle(x, wy, px * 3);
  g.fillStyle(hex(c.bow)).fillRect(x - px * 1.5, wy - px * 4, px * 3, px * 1.5).fillRect(x - px * 0.5, wy - px * 3, px, px * 2);
}
