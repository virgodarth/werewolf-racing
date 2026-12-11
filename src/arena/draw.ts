// Track rows, figure scale and who is drawn (FR-16, FR-17, A-169, A-170, A-186). Reads lanes, ranks and boxes only,
// never a role or a participant's text, and writes nothing to the engine.
import type { GameState } from '../engine';

export const ROWS = 10;
export const MAX_DRAWN = 10;
/** A-63, A-65: cells at 0.5x; a found runner at 1.0x. The leader followed by default stays 0.5x (AC-FE-09 b, amended 2026-12-11). */
export const SCALE_CELL = 0.5;
export const SCALE_FOLLOWED = 1;
/** The art cell in stage px at 1.0x on the 1280x720 stage, and the figure inside it (about 37 x 78 of a 96 px cell). */
export const CELL_PX = 128;
const FIGURE_W = 37 / 96;
const FIGURE_H = 78 / 96;
/** Skip above 20% of the smaller box; a skipped figure returns only below 15%. */
const SKIP_OVER = 0.2;
const RETURN_UNDER = 0.15;

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const rowOf = (lane: number): number => lane % ROWS;

/** Baseline of a row: 232 + 82 r px at 1080p, scaled with the stage height. */
export const baselineY = (row: number, stageH: number): number => ((232 + 82 * row) * stageH) / 1080;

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

export interface PickInput {
  /** In rank order. */
  candidates: readonly number[];
  leader: number;
  followed: number | null;
  /** A found runner (find, or the harness's find=<rank>), drawn at 1.0x; null when the leader is followed. */
  zoomed?: number | null;
  box(lane: number, scale: number): Box;
  /** Lanes skipped last frame. */
  skipped: ReadonlySet<number>;
}

/**
 * The draw rule (A-169): walk the followed runner, the leader, then the rest by rank. The first two always draw;
 * another figure covering a drawn box by more than 20% of the smaller box is skipped this frame, and once skipped
 * returns only below 15%. Returns the drawn figures back rows first, and this frame's skipped lanes.
 */
export function pickDrawn(input: PickInput): { drawn: DrawnFigure[]; skipped: Set<number> } {
  const order: number[] = [];
  for (const l of [input.followed, input.leader, ...input.candidates]) if (l !== null && !order.includes(l)) order.push(l);
  const drawn: DrawnFigure[] = [];
  const skipped = new Set<number>();
  for (const lane of order) {
    if (drawn.length === MAX_DRAWN) break;
    const scale = scaleOf(lane, input.zoomed ?? null);
    const box = input.box(lane, scale);
    const always = lane === input.followed || lane === input.leader;
    const limit = input.skipped.has(lane) ? RETURN_UNDER : SKIP_OVER;
    if (!always && drawn.some((d) => overlapShare(d.box, box) > limit)) {
      skipped.add(lane);
      continue;
    }
    drawn.push({ lane, row: rowOf(lane), scale, box });
  }
  drawn.sort((a, b) => a.row - b.row);
  return { drawn, skipped };
}
