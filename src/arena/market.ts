// WI-20261223-02 the Tết market's moving parts (FR-270 to FR-276, FR-280, design spec "Animations", §4a, A-770 to
// A-773, A-777): crowd, lanterns, petals, sparkles, branches, awnings, sun and clouds, as pure functions of the setting's
// anchors, the index and a wall-clock phase passed in. No engine import, no clock and no randomness of their own
// (BR-15, BR-16, BR-50). A part switched off draws at rest (branches upright, awnings on frame 0, crowd on frame 0,
// lanterns upright, sun and clouds fixed); sparkles switched off are not drawn. Still (reduced motion or the toggle)
// draws every part at rest. arena.ts draws the result below the sprites, tags, chips and panels.
import type { ThemeParts } from '../styles/themes';
import type { Anchors } from './layers';

const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;
const W = 1280;

/** §4a: the most of each part on screen. */
export const MAX = { crowd: 24, lanterns: 30, petals: 120, sparkles: 40, branches: 12, awnings: 8, clouds: 6 } as const;
/** The sun, fixed on the stage above the far roofline (design spec "Composition"). */
export const SUN = { x: 640, y: 84, r: 22 } as const;

/** Where a layer's tiles sit on screen: the leftmost tile's left edge and the tile width (layer-draw.ts LayerOp). */
export interface Tiling {
  x: number;
  tileW: number;
}
export interface MarketInput {
  anchors: Anchors;
  /** The mid layer's tiling: crowd, lanterns, branches and awnings hang on it (A-740). */
  mid: Tiling;
  /** The track's world x at the area's left edge (scenery.ts): the clouds' parallax 0.1. */
  scroll: number;
  phaseMs: number;
  still: boolean;
  parts: ThemeParts;
  cutStep: number;
}
export interface Placed {
  x: number;
  y: number;
  /** The anchor's index in its kind's list: picks the file and the phase offset. */
  k: number;
}
export interface MarketFrame {
  crowd: (Placed & { frame: number })[];
  lanterns: (Placed & { angle: number })[];
  branches: (Placed & { angle: number })[];
  awnings: (Placed & { frame: number })[];
  petals: { x: number; y: number; size: number; gold: boolean }[];
  sparkles: { x: number; y: number }[];
  sun: { x: number; y: number; alpha: number } | null;
  clouds: (Placed & { x: number })[];
}

/** Each anchor of a kind, repeated across the tiles in view (x within [-pad, W + pad)), at most `max`. */
function placed(list: Anchors[string] | undefined, t: Tiling, pad: number, max: number): Placed[] {
  const out: Placed[] = [];
  if (!list || t.tileW <= 0) return out;
  for (let tile = t.x; tile < W + pad; tile += t.tileW) {
    list.forEach((a, k) => {
      const x = tile + a.x;
      if (x >= -pad && x < W + pad && out.length < max) out.push({ x, y: a.y, k });
    });
  }
  return out;
}

/** FR-270, A-770: 6 frames at 125 ms; group k starts on frame 2k mod 6, so 3 phases on screen. */
export const crowdFrame = (k: number, t: number, move: boolean) => (move ? mod(Math.floor(t / 125) + 2 * k, 6) : 0);
/** FR-271, A-771: 6° · sin(2πt/P + φ), P 2, 3 or 4 s and φ by a hash of the lantern. */
export const lanternAngle = (k: number, t: number, move: boolean) => {
  if (!move) return 0;
  const h = hash(k, 271);
  return 6 * Math.sin((2 * Math.PI * t) / (2000 + (h % 3) * 1000) + ((h >>> 4) % 628) / 100);
};
/** FR-274: ±3° over 4 s, offset by a hash of the branch. */
export const branchAngle = (k: number, t: number, move: boolean) => (move ? 3 * Math.sin((2 * Math.PI * t) / 4000 + ((hash(k, 274) % 628) / 100)) : 0);
/** FR-275: 4 frames at 150 ms, offset per stall. */
export const awningFrame = (k: number, t: number, move: boolean) => (move ? mod(Math.floor(t / 150) + (hash(k, 275) % 4), 4) : 0);

/**
 * FR-272, A-772: up to 120 petals over the stage from y 48 to 640, 2 or 3 px, two-thirds peach and one third gold;
 * falling 14 to 30 px/s with a ±6 px sway over 3 s, wrapping at y 640. Still: fixed places. Cut step 5 halves them.
 */
export function petals(t: number, move: boolean, count: number): MarketFrame['petals'] {
  const out: MarketFrame['petals'] = [];
  const s = move ? t / 1000 : 0;
  for (let i = 0; i < count; i++) {
    const h = hash(i, 272);
    const fall = 14 + (h % 17);
    const y = 48 + mod(((h >>> 5) % 592) + s * fall, 592);
    const x = mod((h >>> 13) % W + 6 * Math.sin((2 * Math.PI * s) / 3 + i), W);
    out.push({ x, y, size: h % 2 ? 3 : 2, gold: i % 3 === 2 });
  }
  return out;
}

/** FR-273: up to 40 gold 2 px dots in y 52 to 128, drifting up 4 px/s, constant alpha (never blinking). */
export function sparkles(t: number, move: boolean): MarketFrame['sparkles'] {
  const s = move ? t / 1000 : 0;
  return Array.from({ length: MAX.sparkles }, (_, i) => {
    const h = hash(i, 273);
    return { x: (h >>> 7) % W, y: 52 + mod((h % 76) - s * 4, 76) };
  });
}

/** FR-276, A-773: the sun's alpha 0.85 to 1.0 over 6 s; up to 6 clouds at y 52 to 84 drifting 4 to 8 px/s plus parallax 0.1. */
export function sunClouds(anchors: Anchors, scroll: number, t: number, move: boolean): Pick<MarketFrame, 'sun' | 'clouds'> {
  const s = move ? t / 1000 : 0;
  const alpha = move ? 0.925 + 0.075 * Math.sin((2 * Math.PI * s) / 6) : 1;
  const span = W + 400;
  const clouds = (anchors.cloud ?? []).slice(0, MAX.clouds).map((a, k) => {
    const speed = 4 + (hash(k, 276) % 5);
    return { x: mod(a.x + s * speed - (move ? scroll * 0.1 : 0) + 200, span) - 200, y: Math.min(84, Math.max(52, a.y)), k };
  });
  return { sun: { x: SUN.x, y: SUN.y, alpha }, clouds };
}

/**
 * The market parts for one frame. FR-283's cut steps up to `cutStep`: 1 sparkles off, 2 branches off (upright),
 * 3 awnings off (frame 0), 4 sun and clouds still, 5 petals halved, 6 petals off, 7 crowd off (frame 0), 9 lanterns
 * off (upright); 8 (lion dance), 10 (fireworks) and 11 (UI animate-in) are read by their own code.
 */
export function marketFrame(m: MarketInput): MarketFrame {
  const p = m.parts;
  const c = m.cutStep;
  const t = m.phaseMs;
  const moving = (on: boolean, step: number) => on && !m.still && c < step;
  const pad = 64;
  const crowdMove = moving(p.crowd, 7);
  const lanternMove = moving(p.lanterns, 9);
  const branchMove = moving(p.branches, 2);
  const awningMove = moving(p.awnings, 3);
  const scMove = moving(p.sunClouds, 4);
  const petalCount = !p.petals || c >= 6 ? 0 : c >= 5 ? MAX.petals / 2 : MAX.petals;
  return {
    crowd: placed(m.anchors.crowd, m.mid, pad, MAX.crowd).map((a) => ({ ...a, frame: crowdFrame(a.k, t, crowdMove) })),
    lanterns: placed(m.anchors.lantern, m.mid, pad, MAX.lanterns).map((a) => ({ ...a, angle: lanternAngle(a.k, t, lanternMove) })),
    branches: placed(m.anchors.branch, m.mid, pad, MAX.branches).map((a) => ({ ...a, angle: branchAngle(a.k, t, branchMove) })),
    awnings: placed(m.anchors.awning, m.mid, pad, MAX.awnings).map((a) => ({ ...a, frame: awningFrame(a.k, t, awningMove) })),
    // petals hold still under still; switched off they are not drawn (they have no rest place on the scenery)
    petals: petals(t, !m.still, petalCount),
    sparkles: p.sparkles && c < 1 ? sparkles(t, !m.still) : [],
    ...sunClouds(m.anchors, m.scroll, t, scMove),
  };
}
