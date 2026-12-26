// WI-20261224-01 FR-312 to FR-314, FR-319 (design spec "Fireworks", "Finale"): the fireworks of the race in every setting,
// the finale from the first finisher and how long the finish waits for it. Pure functions of what the caller passes: no
// clock, no randomness, no race state. The shapes are painted once into one sheet (paintSheet), then only placed.
import type { Theme } from '../styles/themes';
import { burstDots, burstStage, OPEN } from './burst';
import type { View } from './camera';
import { settingAt } from './journey';
import { FW_KEEP_OUT, hash, mod } from './market';

const W = 1280;

export interface SkyBurst {
  x: number;
  y: number;
  r: number;
  /** Which colour pair: its index mod 3. */
  pair: number;
  /** The ring stage, drawn at 0.6 of the radius. */
  ring: boolean;
  alpha: number;
}
const RISE = { top: 50, bottom: 98, rMin: 20, rMax: 24, cycle: 2400 } as const;
const burst = (x: number, y: number, r: number, pair: number, s: number | null): SkyBurst | null => {
  const at = s === null ? OPEN : burstStage(s);
  return at && { x, y: y + at.fall, r, pair, ring: at.scale < 1, alpha: at.alpha };
};
/** Under still: fixed on the stage, clear of the FinalStretch panel and Top 10. */
const STILL: readonly SkyBurst[] = ([[60, 74, 24], [850, 74, 24], [990, 73, 22]] as const).map(([x, y, r], i) => burst(x, y, r, i, null)!);

/** The open sky left of the FinalStretch panel and between it and Top 10, for a burst's centre at the widest radius. */
const FREE = [
  { lo: -RISE.rMax, hi: FW_KEEP_OUT[0].x0 - 8 - RISE.rMax },
  { lo: FW_KEEP_OUT[0].x1 + 8 + RISE.rMax, hi: FW_KEEP_OUT[1].x0 - 8 - RISE.rMax },
] as const;
/**
 * Four launch places, in the order the cut steps keep them: the part of the open sky and the px of it where a burst
 * begins, wide enough apart for two in one part, and when in the cycle. The fourth is the last setting's.
 */
const PLACES = [
  { free: 1, from: 885, to: 1021, at: 800 }, // to 905 while the fourth launches
  { free: 0, from: 320, to: 459, at: 1600 },
  { free: 0, from: 110, to: 230, at: 0 },
  { free: 1, from: 1000, to: 1021, at: 2000 },
] as const;
const RING_MS = 300;
const LEAVE_MS = 300;
/** Crowns pass in front of the bursts, up to 45 px to the left while one is open: how clear of every tree x is, 64 at most. */
const clearOf = (x: number, trees: Trees): number =>
  trees.reduce((d, t) => (t.y > 150 ? d : Math.min(d, t.x > x ? Math.max(0, t.x - x - 45) : x - t.x)), 64);
/** The branches in view, stage px; those above y 150 stand in the big crowns. */
type Trees = readonly { x: number; y: number }[];

/**
 * FR-312: each place launches a burst every 2.4 s for its 1.8 s life, so 2 or 3 show at a time, 3 or 4 in the last
 * setting, never more than 2 starts in a second near each other. A burst drifts with the far layer (parallax 0.25) and
 * stops at the edge of its open sky, 8 px clear of the panels. It always plays from its ring to its end: a change of
 * setting or of the tint only decides about the next launch. The race cut steps: 4 leaves one place, 6 none.
 */
export class RaceShow {
  private readonly slots = PLACES.map(() => ({ n: NaN, start: 0, x: 0, scroll: 0, y: 0, r: 0, pair: 0, open: false }));
  /** The bursts of the last step, the newest first. */
  private last: SkyBurst[] = [];

  step(view: View, scroll: number, phaseMs: number, still: boolean, theme: Theme, trees: Trees = []): readonly SkyBurst[] {
    const most = theme.suiteCut >= 6 ? 0 : theme.suiteCut >= 4 ? 1 : 4;
    if (still) {
      this.reset();
      return STILL.slice(0, most);
    }
    const last = settingAt(view.center) === 4;
    const out: SkyBurst[] = [];
    const starts = new Map<SkyBurst, number>();
    this.slots.forEach((s, i) => {
      const p = PLACES[i]!;
      const n = Math.floor((phaseMs - p.at) / RISE.cycle);
      if (n !== s.n) {
        s.n = n;
        s.start = p.at + n * RISE.cycle;
        // a launch missed by more than the ring waits for the next one
        s.open = phaseMs - s.start < RING_MS && i < most && (i < 3 || last);
        const h = hash(n, 285 + i);
        s.r = RISE.rMin + (h % (RISE.rMax - RISE.rMin + 1));
        s.y = RISE.top + s.r + ((h >>> 5) % (RISE.bottom - RISE.top - 2 * s.r + 1));
        // from a place by the hash on, the first of the clearest places between the trees
        const wide = (i === 0 && last ? 905 : p.to) - p.from + 1;
        let best = -1;
        for (let step = 0; step < wide && best < 64; step += 7) {
          const x = p.from + (((h >>> 11) + step) % wide);
          const clear = clearOf(x, trees);
          if (clear > best) [best, s.x] = [clear, x];
        }
        s.scroll = scroll;
        s.pair = mod(n + i, 3);
      }
      if (!s.open) return;
      const { lo, hi } = FREE[p.free];
      const x = Math.max(lo, Math.min(hi, s.x - (scroll - s.scroll) * 0.25));
      const b = burst(x, s.y, s.r, s.pair, (phaseMs - s.start) / 1000);
      if (b) starts.set(b, s.start), out.push(b);
    });
    this.last = [...out].sort((a, b) => starts.get(b)! - starts.get(a)!);
    return out;
  }

  /**
   * What still showed when the finale began, fading out over 0.3 s; at most `room`, so that both together keep to 8. A
   * fourth is the oldest, in the last 0.2 s of its own fade.
   */
  leave(ms: number, room: number): SkyBurst[] {
    return ms >= LEAVE_MS ? [] : this.last.slice(0, room).map((b) => ({ ...b, alpha: b.alpha * (1 - ms / LEAVE_MS) }));
  }

  /** While something else holds the sky: the next launch starts afresh. */
  reset(): void {
    this.last = [];
    for (const s of this.slots) {
      s.n = NaN;
      s.open = false;
    }
  }
}

export const FINALE_MS = 4000;
/** The finale's fixed places, whatever the camera does: x, y, radius and first start in seconds; those that start at 0 burst again at 2.2 s. */
export const FINALE = [[165, 74, 24, 0], [60, 74, 23, 0], [270, 73, 22, 1.05], [375, 74, 24, 1.05], [700, 74, 24, 1.05], [600, 73, 22, 0], [805, 74, 23, 0], [1000, 74, 22, 0]] as const;
const AGAIN = 2.2;
const PIECES_MS = 2500;
/** Square cake, long cake, lì xì, yellow flower, pink flower. */
const KINDS = [0, 1, 2, 3, 4] as const;
const ORDER = [0, 2, 1, 3, 0, 4, 2, 3, 1, 4, 0, 3, 2, 4];
/** 96 pieces, 21 square cakes, 14 long ones, 20 lì xì, 21 yellow and 20 pink flowers: 35° to 145°, 200 to 320 px/s, sideways × 1.8. */
const THROWN = Array.from({ length: 96 }, (_, i) => {
  // golden-ratio steps, so that no kind gathers on one side
  const angle = ((35 + ((i * 0.618034) % 1) * 110) * Math.PI) / 180;
  const speed = 200 + (hash(i, 313) % 121);
  return { kind: ORDER[i % ORDER.length]!, vx: Math.cos(angle) * speed * 1.8, vy: Math.sin(angle) * speed };
});
/**
 * NFR-165: pieces show only over the heads of the street and the runners, y 176, and in full from y 152 up. A crowd at the
 * line already brings the flash scan to its limit, and pieces passing between the figures went over it.
 */
const HEADS = { full: 152, none: 176 } as const;
/** Reused from frame to frame. */
const PIECES = THROWN.map(({ kind }) => ({ kind, x: 0, y: 0, alpha: 0 }));

export interface Finale {
  bursts: SkyBurst[];
  /** The pieces' own array: read it before the next call. Empty when they are over or the arch is off screen. */
  pieces: readonly { kind: number; x: number; y: number; alpha: number }[];
}
/**
 * FR-313: the finale `ms` after the race's first finisher, null before and after its 4 s. Under still every burst stands
 * open and the pieces where they are at 0.6 s. Race cut step 5 keeps four bursts.
 */
export function finaleAt(ms: number, still: boolean, finishX: number, cut = 0): Finale | null {
  if (ms < 0 || ms >= FINALE_MS) return null;
  const s = ms / 1000;
  const bursts: SkyBurst[] = [];
  for (const [i, [x, y, r, at]] of FINALE.entries()) {
    if (cut >= 5 && i >= 4) break;
    const b = burst(x, y, r, i % 3, still ? null : s - (at === 0 && s >= AGAIN ? AGAIN : at));
    if (b) bursts.push(b);
  }
  if ((!still && ms >= PIECES_MS) || finishX < 0 || finishX > W) return { bursts, pieces: [] };
  const t = still ? 0.6 : s;
  const fade = still ? 1 : Math.min(1, (PIECES_MS - ms) / 300);
  THROWN.forEach((p, i) => {
    const y = 208 - p.vy * t + 110 * t * t;
    PIECES[i]!.x = finishX + p.vx * t;
    PIECES[i]!.y = y;
    PIECES[i]!.alpha = fade * Math.max(0, Math.min(1, (HEADS.none - y) / (HEADS.none - HEADS.full)));
  });
  return { bursts, pieces: PIECES };
}

/**
 * FR-319: ms from FINISHED to Verification: 1,500, or to the end of a running finale. `finaleStartedMs`: how long before
 * FINISHED it began, null when none did; `skipped`: the host pressed Xem kết quả.
 */
export const finishWait = (finaleStartedMs: number | null, skipped: boolean): number =>
  finaleStartedMs === null || skipped ? 1500 : Math.max(1500, FINALE_MS - finaleStartedMs);

// ---------- the sheet ----------

/** Burst cells of 52 px, 10 a row: radius 20 to 24, open then ring, one row a colour pair; then the pieces and the lantern glow. */
const CELL = 52;
const PIECE = { w: 22, h: 16 };
export const SHEET = { w: CELL * 10, h: CELL * 4 };
export const burstFrame = (b: SkyBurst): number => b.pair * 10 + (b.r - RISE.rMin) * 2 + (b.ring ? 1 : 0);
export const pieceFrame = (kind: number): number => 30 + kind;
export const GLOW_FRAME = 35;
export const FRAMES: readonly { x: number; y: number; w: number; h: number }[] = [
  ...Array.from({ length: 30 }, (_, i) => ({ x: (i % 10) * CELL, y: Math.floor(i / 10) * CELL, w: CELL, h: CELL })),
  ...KINDS.map((i) => ({ x: i * PIECE.w, y: 3 * CELL, ...PIECE })),
  { x: 9 * CELL, y: 3 * CELL, w: CELL, h: CELL },
];
type Rect = [x: number, y: number, w: number, h: number, colour: string];
/** A 9 px flower: 1 light, 2 base, 3 shade, 4 centre. */
const FLOWER = ['   222   ', '   212   ', ' 2221222 ', '211232112', '222343222', ' 2233322 ', ' 2122212 ', ' 312 213 ', '  33 33  '];

/** One finale piece as rects around its centre. */
export function pieceRects(kind: number, theme: Theme): Rect[] {
  const { cake, cloth, mai, dao } = theme.suite!;
  const [leaf, light, dark, string, line] = cake;
  const box = (w: number, h: number, edge: string): Rect[] => [[-w / 2 - 1, -h / 2, w + 2, h, edge], [-w / 2, -h / 2 - 1, w, h + 2, edge]];
  if (kind === 0) return [...box(12, 12, line), [-6, -6, 12, 12, leaf], [-6, -6, 12, 1, light], [-6, -6, 1, 12, light], [-6, 4, 12, 2, dark], [4, -6, 2, 12, dark], ...[-2, 2].flatMap((k): Rect[] => [[k, -6, 1, 12, string], [-6, k, 12, 1, string]])];
  if (kind === 1) return [...box(18, 8, line), [-9, -4, 18, 8, leaf], [-9, -4, 18, 2, light], [-9, 2, 18, 2, dark], ...[-5, -1, 3].map((k): Rect => [k, -4, 1, 8, string]), [-9, 0, 18, 1, string]];
  const gold = theme.ornament!.gold;
  if (kind === 2) return [...box(8, 10, cloth[2]), [-4, -5, 8, 10, cloth[0]], [-4, -5, 8, 1, cloth[1]], [-4, -2, 8, 1, gold], [-1, 0, 3, 3, gold]];
  const tones = kind === 3 ? mai : dao;
  return FLOWER.flatMap((row, y) => [...row].flatMap((c, x): Rect[] => (c === ' ' ? [] : [[x - 5, y - 5, 1, 1, tones[Number(c) - 1]!]])));
}

/** Paints every shape once; `glow` holds full night's three discs, drawn fainter at dusk. */
export function paintSheet(g: CanvasRenderingContext2D, theme: Theme): void {
  const { bursts, burstCore, lanternGlow } = theme.suite!;
  const at = (i: number, rects: readonly Rect[]) => {
    const f = FRAMES[i]!;
    for (const [x, y, w, h, c] of rects) {
      g.fillStyle = c;
      g.fillRect(f.x + f.w / 2 + x, f.y + f.h / 2 + y, w, h);
    }
  };
  for (let i = 0; i < 30; i++) {
    const r = RISE.rMin + ((i % 10) >> 1);
    at(i, burstDots(i % 2 ? Math.round(r * 0.6) : r, bursts[Math.floor(i / 10)]!, burstCore).map((d): Rect => [d.x, d.y, d.size, d.size, d.colour]));
  }
  KINDS.forEach((k) => at(pieceFrame(k), pieceRects(k, theme)));
  const f = FRAMES[GLOW_FRAME]!;
  g.fillStyle = lanternGlow;
  for (const [r, a] of [[26, 0.17], [18, 0.22], [12, 0.31]] as const) {
    g.globalAlpha = a;
    g.beginPath();
    g.arc(f.x + CELL / 2, f.y + CELL / 2, r, 0, 2 * Math.PI);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** The glow's alpha: it comes with dusk (design: 0.16, 0.12, 0.09) and grows to the sheet's own at full night. */
export const glowAlpha = (dusk: number, night: number): number => (dusk / 0.4) * (0.56 + 0.44 * night);
