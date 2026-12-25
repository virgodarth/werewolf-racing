// Track rows, figure scale and who is drawn (FR-16, FR-17, A-169, A-170, A-186). Reads lanes, ranks and boxes only,
// never a role or a participant's text, and writes nothing to the engine.
import type Phaser from 'phaser';
import type { GameState } from '../engine';

/** Row 34 (Virgo, 2026-12-11): 5 track rows, more landscape around them. */
export const ROWS = 5;
/** Camera candidates (the span and the tags): the top 10. Drawing is not capped (row 34). */
export const MAX_DRAWN = 10;
/** A-63, A-65: cells at 0.5x; a found runner at 1.0x. The leader followed by default stays 0.5x (AC-FE-09 b, amended 2026-12-11). */
export const SCALE_CELL = 0.5;
export const SCALE_FOLLOWED = 1;
/** The art cell in stage px at 1.0x on the 1280x720 stage, and the figure inside it (about 37 x 78 of a 96 px cell). */
export const CELL_PX = 128;
const FIGURE_W = 37 / 96;
const FIGURE_H = 78 / 96;

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const rowOf = (lane: number): number => lane % ROWS;

/**
 * WI-20261223-02 FR-300, AC-FE-56 (design spec 2.1 "Pack spread"): under a theme with ornaments the horizon is lowered: feet span
 * y 325 to 920 at 1080p in 5 bands of 119 px, each lane at one of 16 fixed depths in its band. Set by the arena with
 * the theme; drawing only: nothing here reaches the engine (BR-60). A theme with no ornaments keeps the shipped rows.
 */
let lowered = false;
export const setLoweredTrack = (on: boolean): void => {
  lowered = on;
};
export const isLoweredTrack = (): boolean => lowered;
/** The lowered rows at 1080p: the first band's top edge, the band height and the depths per band. */
export const LOWERED = { feetTop: 325, band: 119, depths: 16 } as const;

/** Baseline of a row: 476 + 101 r px at 1080p (design O1, AC-FE-18 a; row 4 stays at 880), scaled with the stage height; lowered, the band's middle. */
export const baselineY = (row: number, stageH: number): number =>
  ((lowered ? LOWERED.feetTop + LOWERED.band * (row + 0.5) : 476 + 101 * row) * stageH) / 1080;
/** Lowered: lane's depth index 0 to 15 in its band, from the lane alone; stepped by 7, so 16 neighbours in a row never share one. */
export const depthIndex = (lane: number): number => (Math.floor(lane / ROWS) * 7) % LOWERED.depths;

/**
 * Row 35 (Virgo, 2026-12-11, "Stagger depth"): each lane stands at its own depth inside its row, 8 depths 11 × 101 / 125
 * = 8.9 px apart at 1080p (±31.1 px, scaled with the 101 px pitch of design O1, AC-FE-18 a), stepped by 3 so neighbours in a row never share one. A pure function
 * of the lane, never of who runs in it, with no randomness; it changes only where a figure is drawn.
 */
export const laneOffset = (lane: number): number =>
  lowered ? LOWERED.band * ((depthIndex(lane) + 0.5) / LOWERED.depths - 0.5) : ((Math.floor(lane / ROWS) * 3) % 8 - 3.5) * ((11 * 101) / 125);

/** The foot of a lane's figure on the stage: its row's baseline plus its own depth. */
export function footY(lane: number, stageH: number, count: number): number {
  const row = rowOf(lane);
  const offset = count <= row + ROWS ? 0 : laneOffset(lane);
  return baselineY(row, stageH) + (offset * stageH) / 1080;
}

export const scaleOf = (lane: number, zoomed: number | null): number => (lane === zoomed ? SCALE_FOLLOWED : SCALE_CELL);

/** The figure's box, feet on the baseline, centred on x. */
export function figureBox(x: number, baseline: number, scale: number): Box {
  const w = CELL_PX * scale * FIGURE_W;
  const h = CELL_PX * scale * FIGURE_H;
  return { x0: x - w / 2, y0: baseline - h, x1: x + w / 2, y1: baseline };
}

/** Intersection area over the smaller box's area. */
export function overlapShare(a: Box, b: Box): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (w <= 0 || h <= 0) return 0;
  const small = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0));
  return (w * h) / small;
}

/** Every lane by rank: the engine's top 10, then the others by position, ties by lane (RV-FE-S2-01). */
export function rankOrder(top10: readonly number[], positions: ArrayLike<number>): number[] {
  const inTop = new Set(top10);
  const rest: number[] = [];
  for (let l = 0; l < positions.length; l++) if (!inTop.has(l)) rest.push(l);
  rest.sort((a, b) => (positions[b] ?? 0) - (positions[a] ?? 0) || a - b);
  return [...top10, ...rest];
}

/** The top 10 by rank (lanes 0 to 9 on the start line); a followed runner outside them replaces the 10th (A-186, A-201). */
export function candidates(state: GameState, ranked: readonly number[], followed: number | null): number[] {
  const atStart = state === 'READY' || state === 'START_COUNTDOWN';
  const top = atStart ? ranked.map((_, l) => l).slice(0, MAX_DRAWN) : ranked.slice(0, MAX_DRAWN);
  if (followed === null || followed >= ranked.length || top.includes(followed)) return top;
  if (top.length === MAX_DRAWN) top.pop();
  top.push(followed);
  return top;
}

export interface DrawnFigure {
  lane: number;
  row: number;
  scale: number;
  box: Box;
}

/** Row 34: the lanes whose figure box meets the camera window. */
export function inView(lanes: readonly number[], box: (lane: number) => Box, area: Box): number[] {
  return lanes.filter((l) => {
    const b = box(l);
    return b.x1 > area.x0 && b.x0 < area.x1 && b.y1 > area.y0 && b.y0 < area.y1;
  });
}

export interface PickInput {
  /** Lanes in the camera window. */
  lanes: readonly number[];
  leader: number;
  followed: number | null;
  /** A found runner (find, or the harness's find=<rank>), drawn at 1.0x; null when the leader is followed. */
  zoomed?: number | null;
  box(lane: number, scale: number): Box;
}

/**
 * The draw rule, amended by rows 34 and 35 (Virgo, 2026-12-11: "Everyone in view", "Stagger depth"): every lane in
 * the camera window is drawn, and the leader and the followed runner always are; nothing is skipped for overlap.
 * Painted by the foot's on-screen y across all rows, lower in front, ties by lane, so a rank swap never flips it.
 */
export function pickDrawn(input: PickInput): DrawnFigure[] {
  const lanes = new Set(input.lanes);
  for (const l of [input.leader, input.followed]) if (l !== null) lanes.add(l);
  return [...lanes]
    .map((lane) => {
      const scale = scaleOf(lane, input.zoomed ?? null);
      return { lane, row: rowOf(lane), scale, box: input.box(lane, scale) };
    })
    .sort((a, b) => a.box.y1 - b.box.y1 || a.lane - b.lane);
}

/** Row 35 report: the figure whose box the figures painted after it cover most (summed, over its own area); null if none. */
export function mostCovered(painted: readonly { lane: number; box: Box }[]): number | null {
  let best: number | null = null;
  let most = 0;
  painted.forEach((f, i) => {
    const area = (f.box.x1 - f.box.x0) * (f.box.y1 - f.box.y0);
    let covered = 0;
    for (let j = i + 1; j < painted.length; j++) {
      const g = painted[j]!.box;
      const w = Math.min(f.box.x1, g.x1) - Math.max(f.box.x0, g.x0);
      const h = Math.min(f.box.y1, g.y1) - Math.max(f.box.y0, g.y0);
      if (w > 0 && h > 0) covered += (w * h) / area;
    }
    if (covered > most) {
      most = covered;
      best = f.lane;
    }
  });
  return best;
}

/** Row 35 report: per runner ever most covered, its share of those frames; the largest share and the mean. */
export function coverSpread(counts: ReadonlyMap<number, number>): { maxShare: number; meanShare: number; runners: number } {
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  if (total === 0) return { maxShare: 0, meanShare: 0, runners: 0 };
  return { maxShare: Math.max(...counts.values()) / total, meanShare: 1 / counts.size, runners: counts.size };
}

/**
 * The followed runner's ring (FR-52, SC 1.4.1): a plate edge, a white ring and the theme's road at its centre (CH-01);
 * with `rim` (a theme's tagRim, FR-188) a 1 px muted rim outside the plate edge. The ink is scenery-draw.ts COLOR, passed
 * in because that file imports this one.
 */
export function drawRing(g: Phaser.GameObjects.Graphics, x: number, baseline: number, k: number, road: number, rim: boolean, COLOR: { plate: number; white: number; muted: number }): void {
  if (rim) g.fillStyle(COLOR.muted).fillEllipse(x, baseline, 64 * k + 6, 16 * k + 5);
  g.fillStyle(COLOR.plate).fillEllipse(x, baseline, 64 * k + 4, 16 * k + 3);
  g.fillStyle(COLOR.white).fillEllipse(x, baseline, 60 * k + 4, 13 * k + 3);
  g.fillStyle(road).fillEllipse(x, baseline, 50 * k, 8 * k);
}
