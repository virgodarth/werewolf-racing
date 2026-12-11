// Camera view (FR-16, FR-26, FR-27, FR-57): where the race area looks. Reads positions only, never a role or a name,
// and never writes to the snapshot (INV-2).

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
    // A moving target is retargeted in place, not restarted, so each ease completes in 600 ms (RV-FE-S2-02).
    if (this.spanTween) this.spanTween.to = target.span;
    else if (target.span !== this.view.span) this.spanTween = { from: this.view.span, to: target.span, elapsed: 0 };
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
