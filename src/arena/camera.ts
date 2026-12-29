// Camera view (FR-16, FR-26, FR-27, FR-57): where the race area looks. Reads positions only, never a role or a name,
// and never writes to the snapshot (INV-2).

// Version 5 camera (A-171, A-172, A-160): the followed runner at 40% of the race area, a span of 5% to 15% of the
// track, a 400 ms pan when the followed runner changes, a 600 ms span ease, and a hold at the finish.
export const FOLLOW_AT = 0.4;
export const MIN_SPAN = 0.05;
/** FinalStretch: 70% of the minimum (FR-57). */
export const MIN_SPAN_FINAL = 0.035;
export const MAX_SPAN = 0.15;
const SPARE = 0.03;
export const PAN_MS = 400;
export const SPAN_EASE_MS = 600;
/** The span's time constant: three of them make the 600 ms ease (about 95% of a step). */
const SPAN_TAU_MS = SPAN_EASE_MS / 3;
/** Within this track share of the target the span settles on it. */
const SPAN_SNAP = 0.0005;

export interface View {
  /** The track position drawn at `at` of the race-area width. */
  center: number;
  /** Track share across the race-area width. */
  span: number;
  /** WI-20261227-01 FR-417: where `center` is drawn, as a share of the race-area width; FOLLOW_AT when absent. */
  at?: number;
}

export const atOf = (view: View): number => view.at ?? FOLLOW_AT;

/**
 * WI-20261223-03 FR-240, A-721: the course factor, 180 ÷ clock. The camera's span limits, the blend, the label switch and
 * the snow drift scale by it, so runners cross the screen at the 180 s speed at every preset. The one place the clock
 * reaches the camera; kill switch: return 1.
 */
export const courseK = (clockSeconds: number): number => 180 / clockSeconds;

/**
 * FR-250, A-690: the FinalStretch minimum applies only once the flow is FinalStretch and the leader is at 85% or past,
 * so at short clocks the zoom waits for the leader instead of the time trigger.
 */
export const stretchTightens = (flowIsFinalStretch: boolean, leaderPos: number): boolean =>
  flowIsFinalStretch && (leaderPos > 1 ? 1 : leaderPos) >= 0.85;

/** FR-241: span = max(MIN × k, min(fit × min(1, k), MAX × k)); at k = 1 the version 5 rule. */
export function viewTarget(input: { followedPos: number; candidatePositions: readonly number[]; finalStretch: boolean }, k = 1): View {
  // Row 39 (Virgo, 2026-12-11, "Follow to the line"): follow the runner until it reaches the line, then hold there.
  const center = input.followedPos > 1 ? 1 : input.followedPos;
  let fit = 0;
  for (const p of input.candidatePositions) {
    const q = p > 1 ? 1 : p; // displayed distance is capped at the finish (A-195)
    const need = q < center ? (center - q) / (FOLLOW_AT - SPARE) : (q - center) / (1 - FOLLOW_AT - SPARE);
    if (need > fit) fit = need;
  }
  const min = (input.finalStretch ? MIN_SPAN_FINAL : MIN_SPAN) * k;
  const max = MAX_SPAN * k;
  const scaled = fit * (k < 1 ? k : 1);
  const capped = scaled > max ? max : scaled;
  return { center, span: capped > min ? capped : min };
}

/** Screen x of a track position: monotone in position, so the span never reorders x. */
export function screenX(pos: number, view: View, areaX0: number, areaW: number): number {
  return areaX0 + areaW * (atOf(view) + (pos - view.center) / view.span);
}

/** The track position at screen x: screenX's inverse (RV-FE-S1-06). */
export function worldAt(x: number, view: View, areaX0: number, areaW: number): number {
  return view.center + ((x - areaX0) / areaW - atOf(view)) * view.span;
}

const ease = (t: number) => (t >= 1 ? 1 : t * t * (3 - 2 * t));

/** The eased camera: steps toward the frame's target view with wall-clock dt. */
export class CameraView {
  view: View = { center: 0, span: MIN_SPAN };
  private followed: number | null = null;
  private pan: { from: number; elapsed: number } | null = null;
  private started = false;

  reset(): void {
    this.started = false;
    this.followed = null;
    this.pan = null;
  }

  /** `courseFactor` (courseK) below 1 shrinks the settle distance with the span, so a Marathon's zoom has no last-frame jump. */
  step(target: View, followed: number, dt: number, reduced: boolean, courseFactor = 1): View {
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
    // RV-FE2-01: an exponential approach, not a tween: a step in the target, even mid-ease, moves at most about 8% of
    // the gap in a 60 Hz frame and is about 95% done in 600 ms (3 time constants); a drifting target is tracked.
    let span = this.view.span + (target.span - this.view.span) * (1 - Math.exp(-dt / SPAN_TAU_MS));
    if (Math.abs(target.span - span) < SPAN_SNAP * Math.min(1, courseFactor)) span = target.span;
    this.view = { center, span };
    return this.view;
  }
}
