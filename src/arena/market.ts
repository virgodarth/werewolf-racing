// WI-20261223-02 the market scene's moving parts (FR-270 to FR-276, FR-280, design spec "Animations", §4a, A-770 to
// A-773, A-777): crowd, lanterns, petals, sparkles, branches, awnings, sun and clouds, as pure functions of the setting's
// anchors, the index and a wall-clock phase passed in. No engine import, no clock and no randomness of their own
// (BR-15, BR-16, BR-50). A part switched off draws at rest (branches upright, awnings on frame 0, crowd on frame 0,
// lanterns upright, sun and clouds fixed); sparkles switched off are not drawn. Still (reduced motion or the toggle)
// draws every part at rest. arena.ts draws the result below the sprites, tags, chips and panels.
import type { Ornament, ThemeParts } from '../styles/themes';
import type { View } from './camera';
import { settingAt, type JourneyPlan } from './journey';
import type { Anchors } from './layers';

export const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
export const mod = (v: number, m: number) => ((v % m) + m) % m;
const W = 1280;

/** §4a and design spec 2.1: the most of each part on screen. */
export const MAX = { crowd: 23, lanterns: 30, petals: 120, sparkles: 40, branches: 12, awnings: 8, clouds: 6 } as const;
/** FR-325's count. */
export const MORE_PETALS = 160;
/** Design spec 2.1 at the lowered horizon: the sun between the panel and the Top 10, above the far roofline. */
export const SUN = { x: 920, y: 104, r: 18 } as const;
/**
 * Design spec 2.1's bands at the lowered horizon (stage px): crowd feet just behind the rail, lantern pivots, awnings,
 * clouds, sparkles and the petals' fall. An anchor's y is held inside its band.
 */
export const BANDS2 = { crowdFeet: 201.3, lantern: [113.3, 145.3], awning: [135.3, 147.3], cloud: [52, 100], sparkle: [52, 143], petal: [48, 610] } as const;
const clampY = (y: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, y));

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
  /** WI-20261224-01 FR-325: 160 petals, half of them yellow (`gold`) and half pink. */
  morePetals?: boolean;
  /** Last frame's petals, written over. */
  petalsInto?: MarketFrame['petals'];
}
export interface Placed {
  x: number;
  y: number;
  /** The anchor's index in its kind's list: the phase offset, and the file when the anchor names none. */
  k: number;
  /** The anchor's own file in its part's list (a crowd `variant`, a branch `kind`), when it names one. */
  file?: number;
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

/** anim/parts.json's branch files in order (peach, mai, kumquat), for an anchor's `kind`. */
const BRANCH_KINDS = ['peach', 'mai', 'kumquat'];
/** Each anchor of a kind, repeated across the tiles in view (x within [-pad, W + pad)), at most `max`. */
export function placed(list: Anchors[string] | undefined, t: Tiling, pad: number, max: number): Placed[] {
  const out: Placed[] = [];
  if (!Array.isArray(list) || t.tileW <= 0) return out;
  for (let tile = t.x; tile < W + pad; tile += t.tileW) {
    list.forEach((a, k) => {
      const x = tile + a.x;
      const file = a.variant ?? (a.kind !== undefined && BRANCH_KINDS.includes(a.kind) ? BRANCH_KINDS.indexOf(a.kind) : undefined);
      if (x >= -pad && x < W + pad && out.length < max) out.push(file === undefined ? { x, y: a.y, k } : { x, y: a.y, k, file });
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
export function petals(t: number, move: boolean, count: number, half = false, out: MarketFrame['petals'] = []): MarketFrame['petals'] {
  out.length = Math.min(out.length, count);
  const s = move ? t / 1000 : 0;
  for (let i = 0; i < count; i++) {
    const h = hash(i, 272);
    const fall = 14 + (h % 17);
    const span = BANDS2.petal[1] - BANDS2.petal[0];
    const y = BANDS2.petal[0] + mod(((h >>> 5) % span) + s * fall, span);
    const x = mod((h >>> 13) % W + 6 * Math.sin((2 * Math.PI * s) / 3 + i), W);
    const p = (out[i] ??= { x: 0, y: 0, size: 0, gold: false });
    p.x = x;
    p.y = y;
    p.size = h % 2 ? 3 : 2;
    p.gold = half ? i % 2 === 0 : i % 3 === 2;
  }
  return out;
}

/** FR-273: up to 40 gold 2 px dots over the sky, drifting up 4 px/s, constant alpha (never blinking). */
export function sparkles(t: number, move: boolean): MarketFrame['sparkles'] {
  const s = move ? t / 1000 : 0;
  return Array.from({ length: MAX.sparkles }, (_, i) => {
    const h = hash(i, 273);
    const span = BANDS2.sparkle[1] - BANDS2.sparkle[0];
    return { x: (h >>> 7) % W, y: BANDS2.sparkle[0] + mod((h % span) - s * 4, span) };
  });
}

/** FR-276, A-773: the sun's alpha 0.85 to 1.0 over 6 s; up to 6 clouds at y 52 to 100 drifting 4 to 8 px/s plus parallax 0.1. */
export function sunClouds(anchors: Anchors, scroll: number, t: number, move: boolean): Pick<MarketFrame, 'sun' | 'clouds'> {
  const s = move ? t / 1000 : 0;
  const alpha = move ? 0.925 + 0.075 * Math.sin((2 * Math.PI * s) / 6) : 1;
  const span = W + 400;
  const list = Array.isArray(anchors.cloud) ? anchors.cloud : [];
  const clouds = list.slice(0, MAX.clouds).map((a, k) => {
    const speed = 4 + (hash(k, 276) % 5);
    return { x: mod(a.x + s * speed - (move ? scroll * 0.1 : 0) + 200, span) - 200, y: clampY(a.y, BANDS2.cloud), k };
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
  const more = !!m.morePetals && c < 5;
  const petalCount = more ? MORE_PETALS : !p.petals || c >= 6 ? 0 : c >= 5 ? MAX.petals / 2 : MAX.petals;
  return {
    crowd: placed(m.anchors.crowd, m.mid, pad, MAX.crowd).map((a) => ({ ...a, y: BANDS2.crowdFeet, frame: crowdFrame(a.k, t, crowdMove) })),
    lanterns: placed(m.anchors.lantern, m.mid, pad, MAX.lanterns).map((a) => ({ ...a, y: clampY(a.y, BANDS2.lantern), angle: lanternAngle(a.k, t, lanternMove) })),
    branches: placed(m.anchors.branch, m.mid, pad, MAX.branches).map((a) => ({ ...a, angle: branchAngle(a.k, t, branchMove) })),
    awnings: placed(m.anchors.awning, m.mid, pad, MAX.awnings).map((a) => ({ ...a, y: clampY(a.y, BANDS2.awning), frame: awningFrame(a.k, t, awningMove) })),
    // petals hold still under still; switched off they are not drawn (they have no rest place on the scenery)
    petals: petals(t, !m.still, petalCount, more, m.petalsInto),
    sparkles: p.sparkles && c < 1 ? sparkles(t, !m.still) : [],
    ...sunClouds(m.anchors, m.scroll, t, scMove),
  };
}

// ---------- the lion dance (FR-277, NFR-138, A-774) ----------

/** Design spec 2.1: the troupe 80 x 40 stage px, feet at y 205.3 behind the fence, in front of the crowd. */
export const LION = { w: 80, h: 40, feetY: 205.3, frames: 8, frameMs: 100, passMs: 10_000, first: 8000, every: 40_000 } as const;
/** Under still: the troupe stands this far (stage px) before the finish line, on frame 0. */
export const LION_STILL_FROM_FINISH = -520;

/**
 * FR-277: where the troupe is, from the race's elapsed time and its clock only (BR-50): a pass starts at 8 + 40k s if
 * it ends within the clock, crossing the stage from x -80 to 1,280 in 10 s whatever the camera does. Null between
 * passes. Under still it stands at the finish - 520 (`world`: an offset from the finish's screen x) on frame 0.
 */
export function lionAt(elapsedMs: number, clockSeconds: number, still: boolean): { x: number; frame: number; world: boolean; start: number } | null {
  if (still) return { x: LION_STILL_FROM_FINISH, frame: 0, world: true, start: 0 };
  if (elapsedMs < LION.first) return null;
  const k = Math.floor((elapsedMs - LION.first) / LION.every);
  const start = LION.first + k * LION.every;
  const into = elapsedMs - start;
  if (into > LION.passMs || start + LION.passMs > clockSeconds * 1000) return null;
  return { x: -LION.w + ((W + LION.w) * into) / LION.passMs, frame: Math.floor(into / LION.frameMs) % LION.frames, world: false, start };
}

// ---------- the finish burst (FR-279, A-775) ----------

export const BURST_MS = 1500;
/** Design spec 2.1: the fence line at the lowered horizon. */
const BURST_Y = 210.3;
const GRAVITY = 220;
export interface BurstPiece {
  x: number;
  y: number;
  /** A lì xì (6 x 8, red with a gold band) or a petal (3 px). */
  lixi: boolean;
  /** The lì xì's 2-frame flip. */
  flip: 0 | 1;
  alpha: number;
}

/**
 * FR-279: 40 lì xì and 20 petals from the finish arch's x at the fence line, 60 to 160 px/s at 27° to 153° upward under
 * 220 px/s², fading over the last 0.3 s of 1.5 s. Under still a fixed scatter, the positions at 0.6 s, for 1.5 s.
 * Null before the first finish and after 1.5 s.
 */
export function burstAt(msSinceFirstFinish: number, still: boolean, archX: number): BurstPiece[] | null {
  const t = msSinceFirstFinish;
  if (t < 0 || t >= BURST_MS) return null;
  const s = (still ? 600 : t) / 1000;
  const alpha = still || t < BURST_MS - 300 ? 1 : (BURST_MS - t) / 300;
  const flip = (still ? 0 : Math.floor(t / 100) % 2) as 0 | 1;
  return Array.from({ length: 60 }, (_, i) => {
    const h = hash(i, 279);
    const speed = 60 + (h % 101);
    const ang = ((27 + ((h >>> 8) % 127)) * Math.PI) / 180;
    return { x: archX + Math.cos(ang) * speed * s, y: BURST_Y - Math.sin(ang) * speed * s + (GRAVITY / 2) * s * s, lixi: i < 40, flip, alpha };
  });
}

/** FR-279, FAQ Q-06: the burst's clock: the first frame of a race with finishedCount ≥ 1 starts it, once per race. */
export class BurstClock {
  private race: unknown = null;
  private firstAt: number | null = null;

  /** The frame time the current race's burst fired at, or null (the harness trace, ruling 1). */
  get firedAt(): number | null {
    return this.firstAt;
  }

  /** Ms since this race's first finish, or null before it. `race` changes with each new race (Race again included). */
  at(nowMs: number, finishedCount: number, race: unknown): number | null {
    if (race !== this.race) {
      this.race = race;
      this.firstAt = null;
    }
    if (this.firstAt === null && finishedCount >= 1) this.firstAt = nowMs;
    return this.firstAt === null ? null : nowMs - this.firstAt;
  }
}

// ---------- finish fireworks and dusk (FR-285, NFR-139, A-755, A-763, A-764) ----------

const FW = { cell: 336, rMin: 20, rMax: 28, top: 50, roofline: 106, gap: 8, cycle: 4000, ring: 300, open: 900, fade: 1800 } as const;
/**
 * A-763, A-788 at the lowered horizon: the boxes a burst keeps 8 px clear of, so bursts sit left and right of the
 * FinalStretch panel (its widest, English, box) and off the Top 10 (stage px).
 */
export const FW_KEEP_OUT = [
  { x0: 491, y0: 52, x1: 789, y1: 116 },
  { x0: 1053, y0: 56, x1: 1269, y1: 300 },
] as const;
/** Whether a circle comes within 8 px of one of those boxes. */
const keptOut = (x: number, y: number, r: number): boolean =>
  FW_KEEP_OUT.some((b) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) < r + FW.gap);
export interface Firework {
  x: number;
  y: number;
  r: number;
  colour: string;
  stage: 'ring' | 'open' | 'fade';
}

/**
 * FR-285, design spec 2.1: bursts in the last setting only, on cells every 336 px of the far layer (parallax 0.25), so
 * at most 4 in the 1,328 px view; r 20 to 28, the circle in the open sky, y 50 to the street's roofs (106); a cell bursts only if its
 * circle stays 8 px clear of the panel and Top 10 boxes (FW_KEEP_OUT); each cell's 4 s cycle (ring 0.3, open 0.6, fade 0.9, dark 2.2 s)
 * offset by a hash of the cell. `colours`: the entry's ornament.burst, their one source (A-763). `scroll`: the
 * layers' own (the camera's travel, stepped only under reduced motion), so a burst keeps its place in the far sky through
 * a zoom and under the still switch. Under still every burst stands fully open. Cut step 10 turns them off.
 */
export function fireworks(view: View, phaseMs: number, still: boolean, cutStep: number, colours: Ornament['burst'], scroll: number): Firework[] {
  if (cutStep >= 10 || settingAt(view.center) !== 4) return [];
  const far = -scroll * 0.25;
  const out: Firework[] = [];
  for (let k = Math.ceil((-FW.rMax - far - FW.cell / 2) / FW.cell); far + FW.cell / 2 + k * FW.cell < W + FW.rMax; k++) {
    const h = hash(k, 285);
    const x = far + FW.cell / 2 + k * FW.cell;
    const r = FW.rMin + (h % (FW.rMax - FW.rMin + 1));
    const y = FW.top + r + ((h >>> 5) % (FW.roofline - FW.top - 2 * r + 1));
    if (keptOut(x, y, r)) continue;
    const t = mod(phaseMs + ((h >>> 11) % FW.cycle), FW.cycle);
    const stage = still ? 'open' : t < FW.ring ? 'ring' : t < FW.open ? 'open' : t < FW.fade ? 'fade' : null;
    if (stage) out.push({ x, y, r, colour: colours[(h >>> 3) % 4]!, stage });
  }
  return out;
}

/**
 * A-764: the dusk tint over the last setting's far sky, 40% at its top to 15% at its bottom, faded in by the blend
 * weight into the last setting; null elsewhere.
 */
export function dusk(plan: JourneyPlan): { top: number; bottom: number } | null {
  const w = plan.to === 4 && plan.from !== 4 ? (plan.still ? (plan.w < 0.5 ? 0 : 1) : plan.w) : plan.from === 4 ? 1 : 0;
  return w > 0 ? { top: 0.35 * w, bottom: 0.08 * w } : null;
}
