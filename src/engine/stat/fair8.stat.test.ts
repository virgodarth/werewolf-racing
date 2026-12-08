import { describe, expect, it } from 'vitest';
import { createGame } from '../index';
import { fixtureRegistry, makeNames, runToWinner, toReady } from '../test-support/harness';
import { expectWithinWithRerun, type SeedRange } from '../test-support/stat';
import { CHI2_DF7_P01, pearson } from './chi-square';

const N = 100_000;
const REGISTRY = fixtureRegistry(8); // A-59: each runner holds a distinct role
const ROLE_INDEX = new Map(REGISTRY.map((r, i) => [r['id'] as string, i]));

// Seed ranges fixed before the first run (A-40, A-81).
const LANE_PRIMARY: SeedRange = { from: 50_000_000, count: N };
const LANE_RERUN: SeedRange = { from: 51_000_000, count: N };
const ROLE_PRIMARY: SeedRange = { from: 52_000_000, count: N };
const ROLE_RERUN: SeedRange = { from: 53_000_000, count: N };

/** Wins per lane and per role over `range`, 8 runners at a 60 s clock, advance every 5 s. */
function wins(range: SeedRange): { lanes: Float64Array; roles: Float64Array } {
  const lanes = new Float64Array(8);
  const roles = new Float64Array(8);
  for (let seed = range.from; seed < range.from + range.count; seed++) {
    const game = createGame(REGISTRY);
    toReady(game, { names: makeNames(8), clockSeconds: 60, seed });
    const { winners } = runToWinner(game, { gapMs: 5000 });
    const w = winners[0];
    expect(winners).toHaveLength(1);
    expect(w?.method).toBe('finish');
    const lane = w!.lane;
    lanes[lane]! += 1;
    roles[ROLE_INDEX.get(game.snapshot().participants[lane]!.roleId) as number]! += 1;
  }
  return { lanes, roles };
}

describe('8-runner fairness (AC-FE-10, NFR-05)', () => {
  it('AC-FE-10 a: wins per lane over 100,000 races give chi-square <= 18.475', () => {
    expectWithinWithRerun('AC-FE-10 a lane', CHI2_DF7_P01, (r) => pearson(wins(r).lanes, r.count / 8), LANE_PRIMARY, LANE_RERUN);
  });

  it('AC-FE-10 b: wins per role over 100,000 races give chi-square <= 18.475', () => {
    expectWithinWithRerun('AC-FE-10 b role', CHI2_DF7_P01, (r) => pearson(wins(r).roles, r.count / 8), ROLE_PRIMARY, ROLE_RERUN);
  });
});
