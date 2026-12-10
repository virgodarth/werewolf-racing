// Movement (A-36): fixed 60 Hz steps on a track of length 1.0. Imports no role code (BR-01).
// Only + - * / and comparisons on float64, so replay is identical across browsers (FAQ Q-12).
import { STEPS_PER_SECOND } from './clock';
import { nextFloat, type Stream } from './rng';

/** Base crossing time in seconds: pacing.ts gives it per clock and count (FR-34); only testing.ts fixes it (A-199). */
export interface RaceRules {
  readonly baseCrossSeconds: number;
}

const TARGET_REDRAW_STEPS = 30;
const SPEED_MIN = 0.75; // x base
const SPEED_SPAN = 0.5; // up to 1.25 x base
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
    for (let i = 0; i < n; i++) race.targets[i] = (SPEED_MIN + SPEED_SPAN * nextFloat(movement)) * base;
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
