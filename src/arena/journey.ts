// The journey plan (FR-90 to FR-92, FR-94, FR-98, NFR-43, A-333, A-334, A-372): which of the five settings the camera
// is in, how far it has blended into the next, which landmarks are in view and which label the header offers.
// A pure function of the camera view: it reads no race state, no time and no randomness (BR-15).
import { FOLLOW_AT, type View } from './camera';

/** S1 Quảng trường làng to S5 Lễ hội đèn lồng, by course position. */
export type Setting = 0 | 1 | 2 | 3 | 4;
export type Landmark = 'start' | 'bridge' | 'finish';

/** Setting boundaries in track share (delta §3.1). */
export const BOUNDARIES = [0.2, 0.4, 0.6, 0.8] as const;
/** Each blend spans 4% of the track, centred on its boundary (A-333). */
export const BLEND = 0.04;
/** The label switches 0.5% past a boundary in the direction of travel (A-333). */
export const HYSTERESIS = 0.005;
const LANDMARKS: readonly [Landmark, number][] = [['start', 0], ['bridge', 0.5], ['finish', 1]];

export interface JourneyPlan {
  /** The setting behind the blend front, and the one sweeping in from the right (equal away from a boundary). */
  from: Setting;
  to: Setting;
  /** Blend weight 0 to 1 of `to` over `from`. */
  w: number;
  /** Landmarks inside the camera window. */
  landmarks: Landmark[];
  /**
   * The setting by the boundary alone, for the trace and tests. The header never reads it: it shows `shownLabel`, which
   * switches 0.5% past a boundary (RV-FE-S3-01; journey.test guards arena.ts).
   */
  label: Setting;
  /** Reduced motion: layers and details still; blends and the label still follow position (FR-97). */
  still: boolean;
}

const smoothstep = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function settingAt(c: number): Setting {
  const k = Math.floor(c / 0.2);
  return (k < 0 ? 0 : k > 4 ? 4 : k) as Setting;
}

/** WI-20261223-03 FR-247: the blend width at course factor k, at most 16% of the track. */
export const blendWidth = (k: number): number => (BLEND * k > 0.16 ? 0.16 : BLEND * k);

/** `k`: the course factor (courseK); blends widen with it, so they take as long on screen as at 180 s (FR-247). */
export function planJourney(view: View, reduced: boolean, k = 1): JourneyPlan {
  const c = view.center;
  const blend = blendWidth(k);
  let from = settingAt(c);
  let to = from;
  let w = 0;
  let past = false;
  for (const [i, b] of BOUNDARIES.entries()) {
    if (Math.abs(c - b) < blend / 2) {
      from = i as Setting;
      to = (i + 1) as Setting;
      w = smoothstep((c - (b - blend / 2)) / blend);
      past = c > b; // read from the boundary, not from w, so float rounding at exactly 40% keeps S2
    }
  }
  const lo = c - view.span * FOLLOW_AT;
  const hi = c + view.span * (1 - FOLLOW_AT);
  return {
    from,
    to,
    w,
    landmarks: LANDMARKS.filter(([, at]) => at >= lo && at <= hi).map(([k]) => k),
    label: past ? to : from,
    still: reduced,
  };
}

/**
 * The header label after `center` moved in `direction` (sign of travel): it changes only 0.5% × k past a boundary
 * (FR-249: the same screen distance at every clock).
 */
export function shownLabel(prev: Setting, center: number, direction: number, k = 1): Setting {
  const hysteresis = HYSTERESIS * k;
  if (direction > 0) {
    const ahead = BOUNDARIES.filter((b) => center > b + hysteresis).length as Setting;
    return ahead > prev ? ahead : prev;
  }
  if (direction < 0) {
    const behind = BOUNDARIES.filter((b) => center >= b - hysteresis).length as Setting;
    return behind < prev ? behind : prev;
  }
  return prev;
}
