// Test-only: drive the race core to its first crossing (A-199, FAQ Q-14), for calibration and NFR-13.
import { createRace, stepRace } from '../race';
import { createStream, STREAM_MOVEMENT } from '../rng';

/** First crossing time in seconds of a race on `seed`'s movement stream, as the game would run it with this base. */
export function firstFinishSeconds(seed: number, runners: number, baseCrossSeconds: number): number {
  const race = createRace(runners);
  const movement = createStream(seed, STREAM_MOVEMENT);
  const rules = { baseCrossSeconds };
  for (;;) {
    const lanes = stepRace(race, rules, movement);
    if (lanes.length > 0) {
      let first = Infinity;
      for (const l of lanes) first = Math.min(first, race.crossedAt[l] as number);
      return first / 60;
    }
  }
}

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}
