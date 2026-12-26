// WI-20261225-03 FR-360 to FR-364, FR-374: the slanted road. One pure mapping turns a place along the course and a lane
// into stage px, for runners, lines and signs alike, so nobody can seem to cross early; and the road's own camera. Reads
// positions and lane numbers only (BR-70).
import { ease, PAN_MS, SPAN_TAU_MS, stretchTightens, viewTarget } from './camera';
import { depthIndex, rowOf, SCALE_CELL, type Box } from './draw';

const W = 1280;
/**
 * Measured on Virgo's `race-background.webp` (design spec "The road"), stage px: heights at x = 0 of the road's far edge,
 * the four row lines and its near edge; px down for each px to the right; px to the left for each row nearer to the viewer.
 */
export const ROAD = { lines: [66, 160, 259, 362, 464, 555], kerb: 8, slope: 0.1, slant: 45, depths: 16 } as const;
/** A standing adult in the race and the body box NFR-181 measures. */
export const FIGURE = { h: 54, w: 54 * 0.65 } as const;
/** Finishers run on past the line and stop within this share of the width (FR-364). */
const RUN_ON = 0.15;
const LEADER_AT = 0.66;
const LINE_AT = 0.5;
const STRETCH_FROM = 0.85;
/** FR-362: the largest gap factor, the share of the field it keeps in view, and how fast it may rise in a second. */
const GAP_MAX = 2;
const KEEP = 0.95;
const GAP_RISE = 0.2;

export interface RoadView {
  /** The place along the course drawn at `at`, a share of the width, in the middle row. */
  center: number;
  at: number;
  /** The share of the course across the width while the gap factor is 1. */
  span: number;
  gap: number;
}

/** 0 to 1 inside the lane's row, from the lane alone. */
const depth = (lane: number): number => (depthIndex(lane) + 0.5) / ROAD.depths;
/** Stage x of a place along the course `across` rows down the road (0 the far edge, 5 the near one). */
const acrossX = (pos: number, across: number, v: RoadView): number => W * (v.at + ((pos - v.center) * v.gap) / v.span) - ROAD.slant * (across - 2.5);
/** The same at the lane's own depth. */
export const lineX = (pos: number, lane: number, v: RoadView): number => acrossX(pos, rowOf(lane) + depth(lane), v);
/** Where a line across the road at `pos` meets the far edge, the row lines and the near edge, back to front. */
export const lineAcross = (pos: number, v: RoadView): { x: number; y: number }[] =>
  ROAD.lines.map((y, i) => {
    const x = acrossX(pos, i, v);
    return { x, y: y + ROAD.slope * x };
  });

/** The foot of the lane's runner. Past the line it slows from its own speed to a stop. */
export function roadPoint(pos: number, lane: number, v: RoadView): { x: number; y: number } {
  const past = pos > 1 ? W * RUN_ON * (1 - Math.exp(((1 - pos) * v.gap) / (v.span * RUN_ON))) : 0;
  const x = lineX(Math.min(1, pos), lane, v) + past;
  const row = rowOf(lane);
  const from = ROAD.lines[row]! + (row === 0 ? ROAD.kerb : 0);
  return { x, y: from + (ROAD.lines[row + 1]! - from) * depth(lane) + ROAD.slope * x };
}

/**
 * FR-362: the largest factor from 1 to 2 that keeps 95% of the field in view, or 1 where even that is too much. In view:
 * at least half of the figure's width is on the stage (ruling G-11).
 */
export function gapFor(positions: readonly number[], v: Omit<RoadView, 'gap'>): number {
  const most = positions.map((p, lane) => {
    const x = lineX(v.center, lane, { ...v, gap: 1 });
    const d = (W * (Math.min(1, p) - v.center)) / v.span;
    return d === 0 ? Infinity : ((d < 0 ? 1 : W - 1) - x) / d; // 1 px inside, so rounding never drops the last one
  });
  const last = most.sort((a, b) => b - a)[Math.ceil(KEEP * most.length) - 1] ?? GAP_MAX;
  return Math.max(1, Math.min(GAP_MAX, last));
}

/** The runner's body box, feet on (x, y); `scale` as draw.ts has it: 0.5 in the race, 1 for a found runner. */
export const bodyBox = (x: number, y: number, scale: number): Box => {
  const k = scale / SCALE_CELL;
  return { x0: x - (FIGURE.w * k) / 2, y0: y - FIGURE.h * k, x1: x + (FIGURE.w * k) / 2, y1: y };
};

export interface RoadCameraInput {
  positions: readonly number[];
  leader: number;
  /** The runner the host found, or null while the leader is followed. */
  found: number | null;
  candidates: readonly number[];
  finalStretch: boolean;
  /** courseK of the race's clock. */
  k: number;
}

/** FR-363, FR-364, FR-374: the leader at 66% until 85% of the course, easing to 50% at the line; a found runner at 50%. */
export class RoadCamera {
  private view: RoadView | null = null;
  private found: number | null = null;
  private pan: { from: RoadView; elapsed: number } | null = null;

  reset(): void {
    this.view = this.pan = null;
  }

  step(i: RoadCameraInput, dt: number, reduced: boolean): RoadView {
    const pos = (l: number) => Math.min(1, i.positions[l] ?? 0);
    const lead = pos(i.leader);
    let at = i.found === null ? LEADER_AT + (LINE_AT - LEADER_AT) * ease(Math.max(0, (lead - STRETCH_FROM) / (1 - STRETCH_FROM))) : LINE_AT;
    const want = viewTarget({ followedPos: pos(i.found ?? i.leader), candidatePositions: i.candidates.map(pos), finalStretch: stretchTightens(i.finalStretch, lead) }, i.k, at);
    let { center, span } = want;
    const last = this.view;
    if (last) {
      if (i.found !== this.found) this.pan = reduced ? null : { from: last, elapsed: 0 };
      span = last.span + (span - last.span) * (1 - Math.exp(-dt / SPAN_TAU_MS));
    }
    this.found = i.found;
    let moved = 1;
    if (this.pan) {
      const { from } = this.pan;
      moved = ease((this.pan.elapsed += dt) / PAN_MS);
      center = from.center + (center - from.center) * moved;
      at = from.at + (at - from.at) * moved;
    }
    let gap: number;
    if (i.found === null) gap = Math.min(gapFor(i.positions, { center, span, at }), last ? last.gap + (GAP_RISE * dt) / 1000 : GAP_MAX);
    else gap = this.pan ? 1 + (this.pan.from.gap - 1) * (1 - moved) : 1;
    if (moved === 1) this.pan = null;
    return (this.view = { center, at, span, gap });
  }
}
