// The rerun rule of A-81: a check that fails on its primary seed range is rerun once on a second
// range, fixed in the test file before the first run, and counts only if it fails again.
import { expect } from 'vitest';

export interface SeedRange {
  from: number;
  count: number;
}

/** Runs `compute` on the primary range; on a failure, once more on the rerun range. Returns the statistics seen. */
export function expectWithinWithRerun(
  label: string,
  limit: number,
  compute: (range: SeedRange) => number,
  primary: SeedRange,
  rerun: SeedRange,
): number[] {
  const first = compute(primary);
  console.info(`${label}: ${first.toFixed(3)} (limit ${limit}, seeds ${primary.from}+${primary.count})`);
  if (first <= limit) return [first];
  const second = compute(rerun);
  console.info(`${label}: RERUN ${second.toFixed(3)} (limit ${limit}, seeds ${rerun.from}+${rerun.count})`);
  expect(second, `${label} failed on both seed ranges`).toBeLessThanOrEqual(limit);
  return [first, second];
}
