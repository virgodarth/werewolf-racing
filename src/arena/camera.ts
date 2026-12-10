// Camera plan (FR-16, FR-17): which lanes are drawn, at what scale, row and x. Reads positions and state only,
// never a role or a name, and never writes to the snapshot (INV-2).
import type { GameState } from '../engine';

/** Design spec v2 "Camera rules", A-74, DA-02: 15% of the course, ending 0.8% ahead of the leader. */
export const SPAN = 0.15;
export const LEAD_AHEAD = 0.008;
/** During a cut the span ends 1% ahead of the target. */
export const CUT_AHEAD = 0.01;
export const MAX_DRAWN = 10; // FR-17
/** DA-03, NFR-15: 128 px for the focus, 96 px for the rest at 1280x720. */
export const SCALE_FOCUS = 1;
export const SCALE_OTHER = 0.75;
/** DA-04: four depth rows 32 px apart, in stage coordinates; row = lane mod 4. */
export const BASELINES = [282, 314, 346, 378] as const;
/** Characters stay left of the leaderboard panel. */
export const X_MIN = 70;
export const X_MAX = 890;

export interface DrawnLane {
  lane: number;
  scale: number;
  row: number;
  baseline: number;
  x: number;
}

export interface CameraPlan {
  span: { start: number; end: number };
  /** The lane at 1.0x: the leader, or the cut target. */
  focus: number;
  /** Rank order. */
  drawn: DrawnLane[];
  /** Every lane by rank: position descending, equal positions by lane. */
  ranked: number[];
}

export function rankLanes(positions: readonly number[]): number[] {
  return positions.map((_, l) => l).sort((a, b) => (positions[b] as number) - (positions[a] as number) || a - b);
}

export function planCamera(
  snapshot: { state: GameState; positions: readonly number[] },
  cut: { lane: number } | null,
): CameraPlan {
  const { positions } = snapshot;
  const ranked = rankLanes(positions);
  const pos = (l: number) => positions[l] as number;
  const atStart = snapshot.state === 'READY' || snapshot.state === 'START_COUNTDOWN' || positions.every((p) => p === 0);
  const target = cut && cut.lane < positions.length ? cut.lane : null;
  const focus = target ?? (ranked[0] ?? 0);
  const end = target !== null ? pos(target) + CUT_AHEAD : pos(focus) + LEAD_AHEAD;
  const start = end - SPAN;

  let lanes: number[];
  if (atStart && target === null) lanes = positions.map((_, l) => l).slice(0, MAX_DRAWN);
  else lanes = ranked.filter((l) => pos(l) >= start && pos(l) <= end).slice(0, MAX_DRAWN);
  if (target !== null && !lanes.includes(target)) {
    if (lanes.length === MAX_DRAWN) lanes.pop();
    lanes.push(target);
    lanes = ranked.filter((l) => lanes.includes(l));
  }

  const drawn = lanes.map((lane) => {
    const row = lane % BASELINES.length;
    const x = X_MIN + ((pos(lane) - start) / SPAN) * (X_MAX - X_MIN);
    return {
      lane,
      scale: lane === focus ? SCALE_FOCUS : SCALE_OTHER,
      row,
      baseline: BASELINES[row] as number,
      x: Math.min(X_MAX, Math.max(X_MIN, x)),
    };
  });
  return { span: { start, end }, focus, drawn, ranked };
}


// Version 5 camera (A-171, A-172, A-160): the followed runner at 40% of the race area, a span of 5% to 15% of the
// track, a 400 ms pan when the followed runner changes, a 600 ms span ease, and a stop at the finish.
export const FOLLOW_AT = 0.4;
export const MIN_SPAN = 0.05;
/** FinalStretch: 70% of the minimum (FR-57). */
export const MIN_SPAN_FINAL = 0.035;
export const MAX_SPAN = 0.15;
const SPARE = 0.03;
/** Within 10% of the finish the camera stops with the finish line at 40% (NFR-21's exemption). */
const FINISH_ZONE = 0.9;
export const PAN_MS = 400;
export const SPAN_EASE_MS = 600;

export interface View {
  /** The track position drawn at 40% of the race-area width. */
  center: number;
  /** Track share across the race-area width. */
  span: number;
}

export function viewTarget(input: { followedPos: number; candidatePositions: readonly number[]; finalStretch: boolean }): View {
  const center = input.followedPos >= FINISH_ZONE ? 1 : input.followedPos;
  const min = input.finalStretch ? MIN_SPAN_FINAL : MIN_SPAN;
  let span = min;
  for (const p of input.candidatePositions) {
    const q = p > 1 ? 1 : p; // displayed distance is capped at the finish (A-195)
    const need = q < center ? (center - q) / (FOLLOW_AT - SPARE) : (q - center) / (1 - FOLLOW_AT - SPARE);
    if (need > span) span = need;
  }
  return { center, span: span > MAX_SPAN ? MAX_SPAN : span };
}

/** Screen x of a track position: monotone in position, so the span never reorders x. */
export function screenX(pos: number, view: View, areaX0: number, areaW: number): number {
  return areaX0 + areaW * (FOLLOW_AT + (pos - view.center) / view.span);
}

const ease = (t: number) => (t >= 1 ? 1 : t * t * (3 - 2 * t));

/** The eased camera: steps toward the frame's target view with wall-clock dt. */
export class CameraView {
  view: View = { center: 0, span: MIN_SPAN };
  private followed: number | null = null;
  private pan: { from: number; elapsed: number } | null = null;
  private spanTween: { from: number; to: number; elapsed: number } | null = null;
  private started = false;

  reset(): void {
    this.started = false;
    this.followed = null;
    this.pan = null;
    this.spanTween = null;
  }

  step(target: View, followed: number, dt: number, reduced: boolean): View {
    if (!this.started) {
      this.started = true;
      this.followed = followed;
      this.view = { ...target };
      return this.view;
    }
    if (followed !== this.followed) {
      this.followed = followed;
      this.pan = reduced ? null : { from: this.view.center, elapsed: 0 };
    }
    let center = target.center;
    if (this.pan) {
      this.pan.elapsed += dt;
      const k = ease(this.pan.elapsed / PAN_MS);
      center = this.pan.from + (target.center - this.pan.from) * k;
      if (k >= 1) this.pan = null;
    }
    if (target.span !== this.view.span && (!this.spanTween || this.spanTween.to !== target.span)) {
      this.spanTween = { from: this.view.span, to: target.span, elapsed: 0 };
    }
    let span = this.view.span;
    if (this.spanTween) {
      this.spanTween.elapsed += dt;
      const k = ease(this.spanTween.elapsed / SPAN_EASE_MS);
      span = this.spanTween.from + (this.spanTween.to - this.spanTween.from) * k;
      if (k >= 1) this.spanTween = null;
    }
    this.view = { center, span };
    return this.view;
  }
}
