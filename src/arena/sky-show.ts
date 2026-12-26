// WI-20261224-01 FR-312 to FR-314, FR-319 (design spec "Fireworks", "Finale"): the fireworks of the race in every setting,
// the finale from the first finisher and how long the finish waits for it. Pure functions of what the caller passes: no
// clock, no randomness, no race state. The shapes are painted once into one sheet (paintSheet), then only placed.
import type { Theme } from '../styles/themes';
import { burstDots, burstStage, OPEN } from './burst';
import type { View } from './camera';
import { settingAt } from './journey';
import { keptOut } from './market';

const W = 1280;
const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;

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
const RISE = { top: 50, bottom: 98, rMin: 20, rMax: 24, cycle: 4000, cell: 448, lastCell: 336 } as const;
const burst = (x: number, y: number, r: number, pair: number, s: number | null): SkyBurst | null => {
  const at = s === null ? OPEN : burstStage(s);
  return at && { x, y: y + at.fall, r, pair, ring: at.scale < 1, alpha: at.alpha };
};
/** Under still: fixed on the stage, clear of the FinalStretch panel and Top 10. */
const STILL: readonly SkyBurst[] = ([[60, 74, 24], [850, 74, 24], [990, 73, 22]] as const).map(([x, y, r], i) => burst(x, y, r, i, null)!);

/**
 * FR-312: bursts on cells every 448 px of the far layer (parallax 0.25), so at most 3 show; every 336 px in the last
 * setting, at most 4. Each has its own phase in a 4 s cycle, and shows only 8 px clear of the panel and Top 10. The race
 * cut steps: 4 leaves one, 6 none.
 */
export function raceBursts(view: View, scroll: number, phaseMs: number, still: boolean, theme: Theme): readonly SkyBurst[] {
  const most = theme.suiteCut >= 6 ? 0 : theme.suiteCut >= 4 ? 1 : 4;
  if (still || most === 0) return STILL.slice(0, most);
  const cell = settingAt(view.center) === 4 ? RISE.lastCell : RISE.cell;
  const first = cell / 2 - scroll * 0.25;
  const out: SkyBurst[] = [];
  for (let k = Math.ceil((-RISE.rMax - first) / cell); first + k * cell < W + RISE.rMax && out.length < most; k++) {
    const h = hash(k, 285);
    const r = RISE.rMin + (h % (RISE.rMax - RISE.rMin + 1));
    const y = RISE.top + r + ((h >>> 5) % (RISE.bottom - RISE.top - 2 * r + 1));
    const x = first + k * cell;
    const b = keptOut(x, y, r) ? null : burst(x, y, r, mod(k, 3), mod(phaseMs + ((h >>> 11) % RISE.cycle), RISE.cycle) / 1000);
    if (b) out.push(b);
  }
  return out;
}

export const FINALE_MS = 4000;
/** The finale's fixed places, whatever the camera does: x, y, radius and first start in seconds; those that start at 0 burst again at 2.2 s. */
export const FINALE = [[165, 74, 24, 0], [60, 74, 23, 0], [270, 73, 22, 1.05], [375, 74, 24, 1.05], [700, 74, 24, 1.05], [600, 73, 22, 0], [805, 74, 23, 0], [1000, 74, 22, 0]] as const;
const AGAIN = 2.2;
const PIECES_MS = 2500;
/** Square cake, long cake, lì xì, yellow flower, pink flower. */
const KINDS = [0, 1, 2, 3, 4] as const;
const ORDER = [0, 2, 1, 3, 0, 4, 2, 3, 1, 4, 0, 3, 2, 4];
/** 96 pieces, 21 square cakes, 14 long ones, 20 lì xì, 21 yellow and 20 pink flowers: 18° to 162°, 150 to 320 px/s, sideways × 1.5. */
const THROWN = Array.from({ length: 96 }, (_, i) => {
  // golden-ratio steps, so that no kind gathers on one side
  const angle = ((18 + ((i * 0.618034) % 1) * 144) * Math.PI) / 180;
  const speed = 150 + (hash(i, 313) % 171);
  return { kind: ORDER[i % ORDER.length]!, vx: Math.cos(angle) * speed * 1.5, vy: Math.sin(angle) * speed };
});
/** Reused from frame to frame. */
const PIECES = THROWN.map(({ kind }) => ({ kind, x: 0, y: 0 }));

export interface Finale {
  bursts: SkyBurst[];
  /** The pieces' own array: read it before the next call. Empty when they are over or the arch is off screen. */
  pieces: readonly { kind: number; x: number; y: number }[];
  alpha: number;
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
  if ((!still && ms >= PIECES_MS) || finishX < 0 || finishX > W) return { bursts, pieces: [], alpha: 0 };
  const t = still ? 0.6 : s;
  THROWN.forEach((p, i) => {
    PIECES[i]!.x = finishX + p.vx * t;
    PIECES[i]!.y = 208 - p.vy * t + 110 * t * t;
  });
  return { bursts, pieces: PIECES, alpha: still ? 1 : Math.min(1, (PIECES_MS - ms) / 300) };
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
