// WI-20261222-01 landscape decorations (FR-183 to FR-185): stars, fir trees, string lights, the finish arch's
// garland, lights and wreath, and falling snow. Each is drawn only when its theme switch is on (FR-186, FR-187).
// Pure functions of world position, the theme and (snow only) a wall-clock phase: no engine import, no randomness and
// no clock of their own (BR-15, BR-16). Snow caps sit inside the setting drawers in scenery-draw.ts, on their shapes.
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import type { DecorColors } from '../styles/themes';
import type { View } from './camera';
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

/** The 1280x720 stage's race area (scenery-draw.ts AREA and BAND_Y), the default for flakes(). */
const STAGE = { w: 1280, skyTop: 48, bottom: 656 };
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

/** FR-184: fir trees on the strip, just behind the fence, every 240 px of the tall-prop layer (midway between S5's lantern poles). */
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

const FLAKES = 200;
/** Flakes drift sideways with the camera at this many stage px per unit of course share (a far-ish layer), ÷ k (FR-246). */
const DRIFT = 4000;

/**
 * FR-185, AC-FE-07: about 200 flakes over the race area of the 1280x720 stage, from index, world position (the camera
 * centre) and wall-clock phase; under reduced motion phase is held at 0, so they stand still in fixed places.
 */
export function flakes(view: View, phaseMs: number, reduced: boolean, geo: Pick<Geo, 'w' | 'skyTop' | 'bottom'> = STAGE, k = 1): { x: number; y: number; size: number }[] {
  const t = reduced ? 0 : phaseMs / 1000;
  const span = geo.bottom - geo.skyTop;
  const out: { x: number; y: number; size: number }[] = [];
  for (let i = 0; i < FLAKES; i++) {
    const h = hash(i, 4099);
    const size = h % 5 === 0 ? px : px * 0.5;
    const fall = 18 + (h % 23); // stage px per second
    const x = mod((h >>> 3) % 4096 - (view.center * DRIFT) / k + Math.sin(t * 0.8 + i) * px * 2, geo.w);
    const y = geo.skyTop + mod(((h >>> 12) % 1000) / 1000 * span + t * fall, span - size);
    out.push({ x: Math.min(x, geo.w - size), y, size });
  }
  return out;
}

/** The flakes, drawn last on the scenery graphics: below the sprites, the HTML tags and the bottom band (Q-06). */
export function drawFlakes(g: G, view: View, phaseMs: number, reduced: boolean, geo: Geo, c: DecorColors, k: number): void {
  g.fillStyle(hex(c.snow));
  for (const f of flakes(view, phaseMs, reduced, geo, k)) g.fillRect(f.x, f.y, f.size, f.size);
}

// WI-20261223-01: the holiday-eve parts (design spec "Arena layout"). Each is drawn only while its theme part is on.

/** One sleigh pixel: 4 stage px (1.5 scenery px), so Santa reads from the back of a room (A-588). */
const SP = 4;
/** The sleigh group's box: 47 x 11 sleigh px; the drawing origin is 2 sleigh px below the box top (the hat). */
export const SLEIGH_W = 47 * SP;
export const SLEIGH_H = 11 * SP;
const PASS_MS = 8000;
const FIRST_MS = 6000;
/** A-570: the reduced-motion still, just left of the moon (disc from x 220). */
const SLEIGH_STILL = { x: 8, y: 54 };

/** FR-189: the start times of the passes on a clock, each 8 s, none started that would end after the clock. */
export function sleighPasses(clockSeconds: number): number[] {
  const every = clockSeconds <= 30 ? 12_000 : 24_000;
  const out: number[] = [];
  for (let t = FIRST_MS; t + PASS_MS <= clockSeconds * 1000; t += every) out.push(t);
  return out;
}

/**
 * FR-189, FR-190, BR-31, A-569: the sleigh box's top-left on the stage at an elapsed race time, or null between passes and
 * outside RACING (elapsedMs null). Left to right, x −188 to 1280, top 54 at the edges and 50 mid-pass. Its only inputs
 * are these three; under reduced motion it stands still beside the moon for the whole of RACING (FR-197).
 */
export function sleighAt(elapsedMs: number | null, clockSeconds: number, reduced: boolean): { x: number; y: number } | null {
  if (elapsedMs === null) return null;
  if (reduced) return SLEIGH_STILL;
  const t0 = sleighPasses(clockSeconds).find((t) => elapsedMs >= t && elapsedMs < t + PASS_MS);
  if (t0 === undefined) return null;
  const u = (elapsedMs - t0) / PASS_MS;
  return { x: -SLEIGH_W + (1280 + SLEIGH_W) * u, y: 54 - 4 * Math.sin(Math.PI * u) };
}

type Cell = readonly [x: number, y: number, w?: number, h?: number];
/** Pixel-art cells in units of u from (gx, gy). */
function cellsAt(g: G, gx: number, gy: number, cs: readonly Cell[], colour: string, u: number): void {
  g.fillStyle(hex(colour));
  for (const [a, b, w = 1, h = 1] of cs) g.fillRect(gx + a * u, gy + b * u, w * u, h * u);
}

/** One reindeer side-on, facing right, 9 x 7 cells of u, legs by phase 0 or 1. No red nose and no name (BR-33, A-609). */
export function drawReindeer(g: G, x: number, y: number, legs: number, c: DecorColors, u: number = px): void {
  cellsAt(g, x, y, [[1, 2, 6, 2], [6, 1, 2, 1], [7, 0, 2, 2], [8, 2, 1, 1]], c.reindeer, u);
  cellsAt(g, x, y, [[6, -2, 1, 2], [7, -3, 1, 1], [8, -2, 1, 1], [5, -3, 1, 1]], c.antler, u);
  cellsAt(g, x, y, legs ? [[1, 4, 1, 2], [2, 4, 1, 1], [5, 4, 1, 2], [6, 4, 1, 1]] : [[0, 4, 1, 1], [2, 4, 1, 2], [4, 4, 1, 1], [6, 4, 1, 2]], c.reindeer, u);
}

/**
 * FR-196: Santa in a red sleigh with his sack, and a team of four reindeer on reins ahead, box top-left at `at`; legs
 * alternate by `legs` (0 or 1). A generic Santa, original code-drawn shapes (BR-33).
 */
export function drawSleigh(g: G, at: { x: number; y: number }, legs: number, c: DecorColors): void {
  const x = at.x;
  const y = at.y + SP * 2;
  cellsAt(g, x, y, [[0, 4, 1, 2], [1, 5, 10, 2], [10, 3, 1, 2], [9, 2, 2, 1]], c.sleigh, SP);
  cellsAt(g, x, y, [[0, 8, 12, 1], [11, 7, 1, 1], [12, 6, 1, 1], [2, 7, 1, 1], [8, 7, 1, 1]], c.brass, SP);
  cellsAt(g, x, y, [[3, 1, 4, 4], [4, -2, 3, 2], [7, -2, 1, 1]], c.santa, SP);
  cellsAt(g, x, y, [[3, 0, 4, 1], [3, 4, 4, 1], [8, -1, 1, 1], [4, 0, 3, 1]], c.trim, SP);
  cellsAt(g, x, y, [[6, 1, 1, 1]], c.face, SP);
  cellsAt(g, x, y, [[1, 2, 2, 3]], c.sack, SP);
  cellsAt(g, x, y, [[12, 5, 33, 0.5]], c.harness, SP);
  for (let i = 0; i < 4; i++) drawReindeer(g, x + (14 + i * 8) * SP, y + (i % 2 ? 2 : 3) * SP, (i + legs) % 2, c, SP);
}

/** The bright star's plus with its core, centred at (x, y); also the big tree's top (A-591). */
export function drawBrightStar(g: G, x: number, y: number, c: DecorColors): void {
  g.fillStyle(hex(c.brightStar)).fillRect(x - px / 2, y - px * 3, px, px * 7).fillRect(x - px * 3, y, px * 7, px).fillRect(x - px, y - px / 2, px * 2, px * 2);
}

/**
 * FR-191, A-589: a full moon at (236, 76), r 16, with a faint halo and three craters, and one bright star at (340, 58),
 * fixed on the stage and steady; drawn after the version 12 stars and before the far layers (they pass in front).
 */
export function drawEveSky(g: G, c: DecorColors): void {
  const [cx, cy] = [236, 76];
  g.fillStyle(hex(c.moon), 0.08).fillCircle(cx, cy, 16 * 1.55);
  g.fillStyle(hex(c.moon)).fillCircle(cx, cy, 16);
  g.fillStyle(hex(c.moonShade)).fillRect(cx - 9, cy - 6, px * 2, px * 2).fillRect(cx + 3, cy + 4, px * 3, px * 2).fillRect(cx - 2, cy + 10, px, px);
  drawBrightStar(g, 340, 58, c);
}

/** A-590: the track banner's board, 128 stage px wide, at the arch board's height. */
export const BANNER_W = 128;
/**
 * FR-193, A-572: a track banner over the far side of the track, built like the arch board (rim, plate outline, gold
 * edge) with a green board, on two posts at x ± 60 from the board down to the fence, a bow at each top corner.
 */
export function drawBanner(g: G, x: number, top: number, geo: Geo, rim: number | null, plate: number, c: Pick<DecorColors, 'banner' | 'bannerEdge' | 'post' | 'bow'>): void {
  const h = px * 5;
  const bw = BANNER_W;
  g.fillStyle(hex(c.post)).fillRect(x - 60 - px, top, px * 2, geo.fenceTop - top + px * 5).fillRect(x + 60 - px, top, px * 2, geo.fenceTop - top + px * 5);
  if (rim !== null) g.fillStyle(rim).fillRect(x - bw / 2 - 3, top - 3, bw + 6, h + 6);
  g.fillStyle(plate).fillRect(x - bw / 2 - 2, top - 2, bw + 4, h + 4);
  g.fillStyle(hex(c.bannerEdge)).fillRect(x - bw / 2 - 1, top - 1, bw + 2, h + 2);
  g.fillStyle(hex(c.banner)).fillRect(x - bw / 2, top, bw, h);
  for (const bx of [x - bw / 2 - px, x + bw / 2 - px * 2]) cellsAt(g, bx, top - px * 2, [[0, 0], [2, 0], [1, 0, 1, 2]], c.bow, px);
}

/** FR-195, A-592: behind the fence, one prop every 240 px of the tall-prop layer at offset 180 (between the fir trees). */
function backProp(g: G, x: number, kind: number, base: number, c: DecorColors): void {
  if (kind === 0) drawReindeer(g, x, base - px * 6, 0, c); // standing, legs to the fence line
  else if (kind === 1) {
    // a snowman: two snowballs, coal eyes, a carrot nose and a red scarf
    cellsAt(g, x, base, [[0, -4, 4, 4], [0.5, -7, 3, 3]], c.trim, px);
    cellsAt(g, x, base, [[1, -6], [2.5, -6]], c.coal, px);
    cellsAt(g, x, base, [[3.5, -5.5, 1.5, 0.75]], c.carrot, px);
    cellsAt(g, x, base, [[0.5, -4.25, 3, 0.75]], c.cane, px);
  } else {
    // a bell post: a pair of brass bells with a red bow on a 1 px post
    cellsAt(g, x, base, [[1.5, -8, 1, 8]], c.post, px);
    cellsAt(g, x, base, [[0, -7, 2, 2], [2, -7, 2, 2], [0.5, -5, 1, 0.75], [2.5, -5, 1, 0.75]], c.brass, px);
    cellsAt(g, x, base, [[1, -8.5, 2, 1]], c.bow, px);
  }
}

/**
 * FR-195, BR-33: props by a hash of their world cell, so they never jump: reindeer, snowmen and bell posts standing on
 * the fence line (tops at y 224 or lower), presents and candy canes in the foreground strip (tops below TRACK_END), never
 * on a lane. Steady: no phase (BR-16).
 */
export function drawBackProps(g: G, near: number, geo: Geo, c: DecorColors): void {
  cells(near + 180, 240, geo.w, px * 10, (x, k) => backProp(g, x, hash(k, 733) % 3, geo.fenceTop, c));
}
export function drawForeProps(g: G, fore: number, geo: Geo, c: DecorColors): void {
  cells(fore + 150, 200, geo.w, px * 6, (x, k) => {
    const h = hash(k, 977);
    if (h % 2 === 0) {
      cellsAt(g, x, geo.bottom, [[0, -5, 5, 4]], c.presents[(h >>> 4) % c.presents.length] as string, px);
      cellsAt(g, x, geo.bottom, [[2, -5, 1, 4], [0, -3.5, 5, 0.75], [1, -6, 1, 1], [3, -6, 1, 1]], c.trim, px);
    } else {
      cellsAt(g, x, geo.bottom, [[1, -6, 1, 5], [1.5, -7, 1.5, 1], [2.5, -6.5, 0.75, 1.5]], c.trim, px);
      cellsAt(g, x, geo.bottom, [[1, -5, 1, 0.75], [1, -3, 1, 0.75], [1.5, -7, 0.75, 1]], c.cane, px);
    }
  });
}

/**
 * FR-195, A-591: the big tree left of the finish arch, centred at arch x − 96 on the fence line: a 4 x 3 px trunk, 6
 * tiers 5 px tall from 24 down to 4 px wide, ornaments, and the bright star on top. Clear of the board and both chips.
 */
export function drawBigTree(g: G, archX: number, geo: Geo, c: DecorColors): void {
  const x = archX - 96;
  const base = geo.fenceTop;
  g.fillStyle(hex(c.trunk)).fillRect(x - px * 2, base - px * 3, px * 4, px * 3);
  g.fillStyle(hex(c.tree));
  for (let i = 0; i < 6; i++) g.fillRect(x - px * (12 - i * 2), base - px * (3 + (i + 1) * 5), px * (24 - i * 4), px * 5);
  const orn = [c.santa, c.trim, c.ornament, c.brass];
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 3 - Math.floor(i / 2); k++) {
      g.fillStyle(hex(orn[(i + k) % 4] as string)).fillRect(x - px * (10 - i * 2) + k * px * (7 - i), base - px * (4 + i * 5) - (k % 2) * px * 2, px, px);
    }
  }
  drawBrightStar(g, x, base - px * 35, c);
}
