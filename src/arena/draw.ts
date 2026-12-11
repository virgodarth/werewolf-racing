// Track rows, figure scale and who is drawn (FR-16, FR-17, A-169, A-170, A-186). Reads lanes, ranks and boxes only,
// never a role or a participant's text, and writes nothing to the engine.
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

/** Baseline of a row: 380 + 125 r px at 1080p (row 34), scaled with the stage height. */
export const baselineY = (row: number, stageH: number): number => ((380 + 125 * row) * stageH) / 1080;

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
 * The draw rule, amended by row 34 (Virgo, 2026-12-11: "Everyone in view"): every lane in the camera window is drawn,
 * and the leader and the followed runner always are; nothing is skipped for overlap. Back rows first; within a row by
 * lane, with the leader and then the followed runner painted last, so a rank swap never flips the paint order.
 */
export function pickDrawn(input: PickInput): DrawnFigure[] {
  const lanes = new Set(input.lanes);
  for (const l of [input.leader, input.followed]) if (l !== null) lanes.add(l);
  const key = (l: number) => (l === input.followed ? 2 : l === input.leader ? 1 : 0);
  return [...lanes]
    .map((lane) => {
      const scale = scaleOf(lane, input.zoomed ?? null);
      return { lane, row: rowOf(lane), scale, box: input.box(lane, scale) };
    })
    .sort((a, b) => a.row - b.row || key(a.lane) - key(b.lane) || a.lane - b.lane);
}
