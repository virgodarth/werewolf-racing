// Pacing (FR-34, BR-09, A-194): the base crossing seconds for a clock and a runner count, one value for every
// runner of a race. Reads only the clock and the count, never a role, name or lane.
// Only + - * / and comparisons, so the value is identical across browsers (FAQ Q-12).
//
// Table: RATIOS[preset][anchor] = base / clock, fitted so the median first finish is 90% of the clock.
// Regenerate (FAQ Q-13): CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts
// seeds: 2,000,000,000 + i; races per cell: 0; calibrated: 2026-12-10 (provisional: every ratio 0.9, not yet fitted)
// Rerun whenever a constant in race.ts changes.

export const PRESET_SECONDS: readonly number[] = [30, 60, 90, 120, 180, 300];
export const ANCHOR_COUNTS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 50, 75, 100, 150, 200];

const ROW = [0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9];
export const RATIOS: readonly (readonly number[])[] = [ROW, ROW, ROW, ROW, ROW, ROW];

/** base / clock at preset row `pi`, linear in the runner count between anchors (counts above 200 use 200). */
function ratioAt(pi: number, runners: number): number {
  const row = RATIOS[pi] as readonly number[];
  const last = ANCHOR_COUNTS.length - 1;
  if (runners >= (ANCHOR_COUNTS[last] as number)) return row[last] as number;
  if (runners <= (ANCHOR_COUNTS[0] as number)) return row[0] as number;
  let ai = 0;
  while ((ANCHOR_COUNTS[ai + 1] as number) < runners) ai++;
  const n0 = ANCHOR_COUNTS[ai] as number;
  const n1 = ANCHOR_COUNTS[ai + 1] as number;
  const r0 = row[ai] as number;
  const r1 = row[ai + 1] as number;
  return r0 + ((r1 - r0) * (runners - n0)) / (n1 - n0);
}

/** Base crossing seconds: the ratio linear in clock seconds between presets, the 30 s or 300 s ratio outside them. */
export function baseCrossSeconds(clockSeconds: number, runners: number): number {
  const last = PRESET_SECONDS.length - 1;
  if (clockSeconds <= (PRESET_SECONDS[0] as number)) return ratioAt(0, runners) * clockSeconds;
  if (clockSeconds >= (PRESET_SECONDS[last] as number)) return ratioAt(last, runners) * clockSeconds;
  let pi = 0;
  while ((PRESET_SECONDS[pi + 1] as number) < clockSeconds) pi++;
  const c0 = PRESET_SECONDS[pi] as number;
  const c1 = PRESET_SECONDS[pi + 1] as number;
  const r0 = ratioAt(pi, runners);
  const r1 = ratioAt(pi + 1, runners);
  return (r0 + ((r1 - r0) * (clockSeconds - c0)) / (c1 - c0)) * clockSeconds;
}
