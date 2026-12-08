// Wall time to simulation steps. Time enters only as the caller's nowMs (INV-4); imports no role code.

export const COUNTDOWN_MS = 3000;
export const STEPS_PER_SECOND = 60;
/** 5 s of race time: the most one call may simulate (A-34). */
export const MAX_STEPS_PER_CALL = 300;

/** Race time 0: the countdown end, not the call that notices it (FAQ Q-06). */
export function raceStartMs(startRaceNowMs: number): number {
  return startRaceNowMs + COUNTDOWN_MS;
}

/** T in steps: the clock expiry, on a step boundary. */
export function expiryStep(clockSeconds: number): number {
  return clockSeconds * STEPS_PER_SECOND;
}

/** Whole steps whose end is at or before nowMs, capped at expiry. */
export function stepsDue(nowMs: number, raceStart: number, clockSeconds: number): number {
  const due = Math.floor(((nowMs - raceStart) * STEPS_PER_SECOND) / 1000);
  if (due < 0) return 0;
  const t = expiryStep(clockSeconds);
  return due > t ? t : due;
}

export function stepsToMs(steps: number): number {
  return (steps * 1000) / STEPS_PER_SECOND;
}

/** While racing with no winner: the clock minus wall time since race time 0, floored at 0 (FAQ Q-13). */
export function remainingMs(clockSeconds: number, lastNowMs: number, raceStart: number): number {
  const left = clockSeconds * 1000 - (lastNowMs - raceStart);
  return left > 0 ? left : 0;
}
