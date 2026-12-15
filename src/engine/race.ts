// Movement (A-36): fixed 60 Hz steps on a track of length 1.0. Imports no role code (BR-01).
// Only + - * / and comparisons on float64, so replay is identical across browsers (FAQ Q-12).
import { STEPS_PER_SECOND } from './clock';
import { nextFloat, type Stream } from './rng';

/** Base crossing time in seconds: pacing.ts gives it per clock and count (FR-34); only testing.ts fixes it (A-199). */
export interface RaceRules {
  readonly baseCrossSeconds: number;
}

const TARGET_REDRAW_STEPS = 30;
const SPEED_MIN = 0.6; // x base
const SPEED_SPAN = 0.8; // up to 1.4 x base
const CATCH_UP = 3; // x base per track share behind (+) or ahead of (-) the pack mean
const SPEED_FLOOR = 0.2; // x base: a far leader never stops
const LATE_FROM = 0.85; // track share where the final stretch starts
const LATE_MIN = 0.4; // x base
const LATE_SPAN = 1.2; // up to 1.6 x base
const MAX_SPEED_CHANGE = 0.02; // x base, per step

export interface Race {
  /** Steps simulated so far. */
  step: number;
  positions: Float64Array;
  speeds: Float64Array;
  targets: Float64Array;
  /** Interpolated crossing time in steps since race time 0; NaN until the runner crosses. */
  crossedAt: Float64Array;
}

const NO_CROSSINGS: readonly number[] = Object.freeze([]);

export function createRace(runners: number): Race {
  return {
    step: 0,
    positions: new Float64Array(runners),
    speeds: new Float64Array(runners),
    targets: new Float64Array(runners),
    crossedAt: new Float64Array(runners).fill(NaN),
  };
}

/**
 * Simulates one step. Draws come from the movement stream in lane order (A-37).
 * Returns the lanes that crossed in this step; their times are in `race.crossedAt`.
 */
export function stepRace(race: Race, rules: RaceRules, movement: Stream): readonly number[] {
  const base = 1 / (rules.baseCrossSeconds * STEPS_PER_SECOND);
  const n = race.positions.length;
  const s = race.step + 1;
  if (s === 1) {
    for (let i = 0; i < n; i++) {
      const v = (SPEED_MIN + SPEED_SPAN * nextFloat(movement)) * base;
      race.speeds[i] = v;
      race.targets[i] = v;
    }
  } else if ((s - 1) % TARGET_REDRAW_STEPS === 0) {
    // Suspense: the pack mean is read before any target changes, so every lane sees the same positions.
    let mean = 0;
    for (let i = 0; i < n; i++) mean += race.positions[i] as number;
    mean /= n;
    for (let i = 0; i < n; i++) {
      const p = race.positions[i] as number;
      const late = p >= LATE_FROM;
      const m = ((late ? LATE_MIN : SPEED_MIN) + (late ? LATE_SPAN : SPEED_SPAN) * nextFloat(movement)) + CATCH_UP * (mean - p);
      race.targets[i] = (m > SPEED_FLOOR ? m : SPEED_FLOOR) * base;
    }
  }
  const maxChange = MAX_SPEED_CHANGE * base;
  let crossed: number[] | undefined;
  for (let i = 0; i < n; i++) {
    const v0 = race.speeds[i] as number;
    let d = (race.targets[i] as number) - v0;
    if (d > maxChange) d = maxChange;
    else if (d < -maxChange) d = -maxChange;
    const v = v0 + d;
    race.speeds[i] = v;
    const before = race.positions[i] as number;
    const after = before + v;
    race.positions[i] = after;
    if (before < 1 && after >= 1) {
      race.crossedAt[i] = s - 1 + (1 - before) / v;
      (crossed ??= []).push(i);
    }
  }
  race.step = s;
  return crossed ?? NO_CROSSINGS;
}
