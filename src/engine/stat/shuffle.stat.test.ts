import { describe, expect, it } from 'vitest';
import { createStream, shuffle, STREAM_DEAL } from '../rng';
import { ROSTER } from '../test-support/harness';
import { expectWithinWithRerun, type SeedRange } from '../test-support/stat';
import { CHI2_DF7_P01, pearson, ROLE_TABLE_195_LIMIT } from './chi-square';

const N = 100_000;

// Seed ranges fixed before the first run (A-40, A-81).
const SHUFFLE8_PRIMARY: SeedRange = { from: 10_000_000, count: N };
const SHUFFLE8_RERUN: SeedRange = { from: 20_000_000, count: N };
const SHUFFLE195_PRIMARY: SeedRange = { from: 30_000_000, count: N };
const SHUFFLE195_RERUN: SeedRange = { from: 40_000_000, count: N };

/** counts[item * k + position] over `count` shuffles of k items, one deal stream per seed. */
function positionTable(k: number, range: SeedRange): Float64Array {
  const items = Array.from({ length: k }, (_, i) => i);
  const counts = new Float64Array(k * k);
  for (let s = range.from; s < range.from + range.count; s++) {
    const out = shuffle(items, createStream(s, STREAM_DEAL));
    for (let pos = 0; pos < k; pos++) counts[(out[pos] as number) * k + pos]! += 1;
  }
  return counts;
}

function positionChi2(k: number, range: SeedRange, pos: number): number {
  const table = positionTable(k, range);
  const column = Array.from({ length: k }, (_, item) => table[item * k + pos] as number);
  return pearson(column, range.count / k);
}

describe('shuffle uniformity (AC-FE-03, NFR-06)', () => {
  it('AC-FE-03 a: 100,000 shuffles of 8 give a per-position chi-square <= 18.475 at every position', () => {
    const primary = positionTable(8, SHUFFLE8_PRIMARY);
    for (let pos = 0; pos < 8; pos++) {
      const column = Array.from({ length: 8 }, (_, item) => primary[item * 8 + pos] as number);
      const first = pearson(column, N / 8);
      expectWithinWithRerun(
        `AC-FE-03 a position ${pos}`,
        CHI2_DF7_P01,
        (range) => (range === SHUFFLE8_PRIMARY ? first : positionChi2(8, range, pos)),
        SHUFFLE8_PRIMARY,
        SHUFFLE8_RERUN,
      );
    }
  });

  it('AC-FE-03 b: 100,000 shuffles of the 195-role roster give a table Pearson sum <= 38,474.50', () => {
    expect(ROSTER).toHaveLength(195);
    expectWithinWithRerun(
      'AC-FE-03 b 195x195 table',
      ROLE_TABLE_195_LIMIT,
      (range) => pearson(positionTable(195, range), range.count / 195),
      SHUFFLE195_PRIMARY,
      SHUFFLE195_RERUN,
    );
  });
});
