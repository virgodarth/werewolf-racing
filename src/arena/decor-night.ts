// WI-20261223-02 night parts (FR-223 to FR-229, design spec direction A "Phố giao thừa"): the moon, fireworks, mist,
// road props and the finish where both New Years meet. Named by part, never by theme (A-694); each part is drawn only
// when its switch is on (FR-227). Pure functions of world position, the camera view, the switches and (fireworks only)
// a wall-clock phase passed in: no engine import, no randomness and no clock of its own (BR-15, BR-16, AC-FE-04).
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import type { NightColors, NightParts } from '../styles/themes';
import { screenX, type View } from './camera';
import type { Geo } from './decor';
import { settingAt } from './journey';
import { planScenery, SCENERY_PX as px } from './scenery';

type G = Phaser.GameObjects.Graphics;
const W = 1280;
const AREA = { x0: 0, y0: 48, w: W, h: 608 };
const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;

/** The moon, as Christmas places it (A-652): centre and radius in stage px. */
export const MOON = { x: 236, y: 76, r: 16 };

/** FR-223: the moon with its shading; drawn in every setting, whatever the fireworks switch. */
export function drawMoon(g: G, c: NightColors): void {
  g.fillStyle(hex(c.moon), 0.08).fillCircle(MOON.x, MOON.y, MOON.r * 1.6);
  g.fillStyle(hex(c.moon)).fillCircle(MOON.x, MOON.y, MOON.r);
  g.fillStyle(hex(c.moonShade)).fillRect(MOON.x - 9, MOON.y - 6, px * 2, px * 2).fillRect(MOON.x + 3, MOON.y + 4, px * 3, px * 2);
}

// ---------- fireworks (A-652, A-653) ----------

/** Burst cells every 256 px on the far layer; at most 6 centres fall in the 1,280 px view widened by r each side. */
const CELL = 256;
const R_MIN = 14;
const R_MAX = 24;
/** The sky band a burst stays inside: y - r ≥ 50 and y + r ≤ 131 (FR-223). */
export const BURST_TOP = 50;
export const BURST_BOTTOM = 131;
const CYCLE = 4000;
/** A cell's centre sits within ±20 px of the cell's middle. */
const JITTER = 20;
/** Ring 0.3 s, open 0.6 s, fade 0.9 s, then 2.2 s dark (A-652). */
const RING_END = 300;
const OPEN_END = 900;
const FADE_END = 1800;
/** The finish arch boards' box at either arch (version 12 board with its rim, the cổng chào board), for the keep-out. */
const ARCH_TOP = (112 * 720) / 1080;
export const ARCH_KEEP = { half: 56, top: ARCH_TOP - 8, bottom: ARCH_TOP + px * 5 + 3 };
const KEEP_GAP = 8;

export interface Burst {
  x: number;
  y: number;
  r: number;
  colour: string;
  stage: 'ring' | 'open' | 'fade';
}

/** S1: k mod 6 = 0; S2 to S4: k mod 6 in {0, 3}; S5: every cell (A-652). */
const shows = (setting: number, k: number) => (setting === 4 ? true : setting === 0 ? mod(k, 6) === 0 : mod(k, 3) === 0);

/** Distance from (x, y) to the box [x0, x1] by [y0, y1]; 0 inside. */
const toBox = (x: number, y: number, x0: number, x1: number, y0: number, y1: number) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));

/**
 * FR-223, A-652, A-653: the bursts in view for a camera view. Which cells burst is a fixed pattern by setting (the view
 * centre's), not a probability; `cut` (cut step 1, FR-222) keeps even cells only. Each cell's radius, height, colour
 * and cycle offset come from a hash of the cell; the stage from the wall-clock phase. Under reduced motion every burst
 * the pattern shows is fully open, in place (NFR-108). A burst whose centre lies within r + 8 px of an arch board is
 * not drawn.
 */
export function bursts(view: View, phaseMs: number, reduced: boolean, cut: boolean, colours: readonly string[] = ['#EBA94A', '#C8323A', '#4FCB95', '#E6E9F5']): Burst[] {
  const far = planScenery(view, AREA, reduced).far;
  const setting = settingAt(view.center);
  const arches = [screenX(0, view, AREA.x0, AREA.w), screenX(1, view, AREA.x0, AREA.w)];
  const out: Burst[] = [];
  for (let k = Math.floor((-R_MAX - JITTER - far - CELL / 2) / CELL); far + CELL / 2 + k * CELL < W + R_MAX + JITTER; k++) {
    if (!shows(setting, k) || (cut && mod(k, 2) !== 0)) continue;
    const h = hash(k, 2027);
    const r = R_MIN + (h % (R_MAX - R_MIN + 1));
    const x = far + CELL / 2 + k * CELL + ((h >>> 5) % (JITTER * 2 + 1)) - JITTER;
    if (x < -r || x >= W + r) continue;
    const y = BURST_TOP + r + ((h >>> 11) % (BURST_BOTTOM - BURST_TOP - 2 * r + 1));
    if (arches.some((ax) => toBox(x, y, ax - ARCH_KEEP.half, ax + ARCH_KEEP.half, ARCH_KEEP.top, ARCH_KEEP.bottom) < r + KEEP_GAP)) continue;
    const t = mod(phaseMs + ((h >>> 17) % CYCLE), CYCLE);
    const stage = reduced ? 'open' : t < RING_END ? 'ring' : t < OPEN_END ? 'open' : t < FADE_END ? 'fade' : null;
    if (stage) out.push({ x, y, r, colour: colours[(h >>> 3) % colours.length] as string, stage });
  }
  return out;
}

/** A burst: a white heart and 12 rays of sparks 2 x 2 px; 2 sparks at 0.6 r while it rings; dim and drooping as it fades. */
export function drawBurst(g: G, b: Burst): void {
  const n = b.stage === 'ring' ? 2 : 3;
  const rr = b.stage === 'ring' ? b.r * 0.6 : b.r;
  const a = b.stage === 'fade' ? 0.45 : 1;
  const col = hex(b.colour);
  g.fillStyle(0xffffff, a).fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    for (let j = 1; j <= n; j++) {
      const d = (rr * j) / n;
      g.fillStyle(j === 1 ? 0xffffff : col, a).fillRect(b.x + Math.cos(ang) * d - 1, b.y + Math.sin(ang) * d - 1 + (b.stage === 'fade' ? j * 1.5 : 0), 2, 2);
    }
  }
}

// ---------- mist (A-661) ----------

/** The mist band: just above the fence, never over the track rows. */
export const MIST_TOP = 232;
export const MIST_BOTTOM = 248;

/** Two stacked translucent bands, composite at most 26% at the core (30% in S3); still, so reduced motion needs nothing. */
export function drawMist(g: G, geo: Geo, c: NightColors, setting: number): void {
  const bottom = Math.min(MIST_BOTTOM, geo.fenceTop);
  const h = bottom - MIST_TOP;
  const o = setting === 2 ? 0.16 : 0.14;
  g.fillStyle(hex(c.mist), o).fillRect(0, MIST_TOP, geo.w, h);
  g.fillStyle(hex(c.mist), o * 0.8).fillRect(0, MIST_TOP + h * 0.3, geo.w, h * 0.4);
}

/** The sky's night parts, drawn after the sky bands and stars: the moon always, then the bursts when `fireworks` is on. */
export function drawNightSky(g: G, view: View, phaseMs: number, reduced: boolean, parts: NightParts, c: NightColors): void {
  drawMoon(g, c);
  if (!parts.fireworks) return;
  for (const b of bursts(view, phaseMs, reduced, parts.fireworksSparse, c.burst)) drawBurst(g, b);
}
