import { beforeAll, describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, runToWinner, toReady } from './test-support/harness';

// Seed ranges fixed before the first run.
const ONE_RUNNER_SEEDS = { from: 80_000_000, count: 1000 };
const FULL_FIELD_SEEDS = { from: 81_000_000, count: 100 };

/** First-crossing times (race ms) of real createGame races at a 60 s clock. */
function firstCrossings(runners: number, range: { from: number; count: number }): number[] {
  const out: number[] = [];
  for (let seed = range.from; seed < range.from + range.count; seed++) {
    const game = createGame(ROSTER);
    toReady(game, { names: makeNames(runners), clockSeconds: 60, seed });
    const w = runToWinner(game, { gapMs: 5000 }).winners[0]!;
    expect(w.method).toBe('finish');
    out.push(w.atMs);
  }
  return out;
}

describe('the shipped engine keeps A-36 timing (AC-FE-19, TC-20)', () => {
  // Run in beforeAll, not at collection, so a failure names the clause that broke (RV-04).
  let one: number[] = [];
  beforeAll(() => {
    one = firstCrossings(1, ONE_RUNNER_SEEDS);
  }, 60_000);

  it('AC-FE-19 a: over 1,000 one-runner races no crossing is before 16 s', () => {
    expect(Math.min(...one)).toBeGreaterThanOrEqual(16_000);
  });

  it('AC-FE-19 b: at least 99% of those races finish by 22 s', () => {
    expect(one.filter((t) => t <= 22_000).length).toBeGreaterThanOrEqual(990);
  });

  it('AC-FE-19 c: over 100 two-hundred-runner races every first crossing is between 17.5 s and 20 s', () => {
    const full = firstCrossings(200, FULL_FIELD_SEEDS);
    console.info(`AC-FE-19: 1 runner ${Math.min(...one)}-${Math.max(...one)} ms; 200 runners ${Math.min(...full)}-${Math.max(...full)} ms`);
    expect(Math.min(...full)).toBeGreaterThanOrEqual(17_500);
    expect(Math.max(...full)).toBeLessThanOrEqual(20_000);
  }, 60_000);
});
