// D20-1: decide the race winner for one simulated step. Imports no role code (BR-01).
import { nextInt, type Stream } from './rng';

/** A runner crossing in this step; `t` is in the same unit as `T` and `stepEnd`. */
export interface Crossing {
  lane: number;
  t: number;
}

export interface WinnerInput {
  winnerRecorded: boolean;
  crossings: readonly Crossing[];
  /** Clock expiry. */
  T: number;
  /** End of the step being resolved. */
  stepEnd: number;
  runners: number;
}

export type Decision =
  | { action: 'none' }
  | { action: 'finish'; lane: number; t: number }
  | { action: 'timeout'; lane: number };

const NONE: Decision = { action: 'none' };

export function decideWinner(input: WinnerInput, tieBreak: Stream, timeout: Stream): Decision {
  const { winnerRecorded, crossings, T, stepEnd, runners } = input;
  if (winnerRecorded) return NONE; // row 1
  if (crossings.length > 0) {
    let earliest = Infinity;
    for (const c of crossings) if (c.t < earliest) earliest = c.t;
    if (earliest <= T) {
      // row 2: earliest t; an exact tie is a seeded draw among the tied runners, in lane order
      const tied = crossings.filter((c) => c.t === earliest).sort((a, b) => a.lane - b.lane);
      const pick = tied.length === 1 ? tied[0] : tied[nextInt(tieBreak, tied.length)];
      return { action: 'finish', lane: (pick as Crossing).lane, t: earliest };
    }
    return { action: 'timeout', lane: nextInt(timeout, runners) }; // row 3
  }
  if (stepEnd >= T) return { action: 'timeout', lane: nextInt(timeout, runners) }; // row 4
  return NONE; // row 5
}
