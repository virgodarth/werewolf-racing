import { describe, expect, it } from 'vitest';
import { createGame } from '../index';
import { fixtureRegistry, makeNames, toReady } from '../test-support/harness';
import { expectWithinWithRerun, type SeedRange } from '../test-support/stat';
import { CHI2_DF7_P01, pearson } from './chi-square';

const N = 100_000;
const REGISTRY = fixtureRegistry(8); // A-59: each runner holds a distinct role
const ROLE_INDEX = new Map(REGISTRY.map((r, i) => [r['id'] as string, i]));

// Seed ranges fixed before the first run (A-40, A-81). WI-20261210-01 moves NFR-05 to the 30 s preset with
// pacing and adds places 2 and 3 (AC-FE-08 b); lanes and roles are counted on the same races.
const PRIMARY: SeedRange = { from: 50_000_000, count: N };
const RERUN: SeedRange = { from: 51_000_000, count: N };

interface Tally {
  lanes: Float64Array[];
  roles: Float64Array[];
}

/** Places 1, 2 and 3 per lane and per role over `range`: 8 runners, the 30 s preset with pacing, advance every 5 s. */
function tally(range: SeedRange): Tally {
  const lanes = [0, 1, 2].map(() => new Float64Array(8));
  const roles = [0, 1, 2].map(() => new Float64Array(8));
  for (let seed = range.from; seed < range.from + range.count; seed++) {
    const game = createGame(REGISTRY);
    toReady(game, { names: makeNames(8), clockSeconds: 30, seed });
    game.startRace(0);
    for (let t = 5000; game.snapshot().state !== 'FINISHED'; t += 5000) game.advance(t);
    const s = game.snapshot();
    expect(s.places).toHaveLength(3);
    s.places!.forEach((p, i) => {
      lanes[i]![p.lane]! += 1;
      roles[i]![ROLE_INDEX.get(s.participants[p.lane]!.roleId) as number]! += 1;
    });
  }
  return { lanes, roles };
}

const memo = new Map<number, Tally>();
const cached = (r: SeedRange) => {
  if (!memo.has(r.from)) {
    const t0 = performance.now();
    memo.set(r.from, tally(r));
    console.info(`NFR-05 ${r.count} races from seed ${r.from}: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  }
  return memo.get(r.from) as Tally;
};

describe('8-runner fairness for places 1 to 3 (AC-FE-08 b, NFR-05)', () => {
  for (const place of [1, 2, 3]) {
    it(`place ${place} per lane over 100,000 races gives chi-square <= 18.475`, () => {
      expectWithinWithRerun(`NFR-05 place ${place} lane`, CHI2_DF7_P01, (r) => pearson(cached(r).lanes[place - 1]!, r.count / 8), PRIMARY, RERUN);
    });
    it(`place ${place} per role over 100,000 races gives chi-square <= 18.475`, () => {
      expectWithinWithRerun(`NFR-05 place ${place} role`, CHI2_DF7_P01, (r) => pearson(cached(r).roles[place - 1]!, r.count / 8), PRIMARY, RERUN);
    });
  }
});
