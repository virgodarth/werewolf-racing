// NFR-24 (AC-FE-08 d, A-199): places filled at T are uniform over lanes and roles.
// Two populations of 8-runner races at the 30 s preset on the 8-role fixture (A-59), driven through the facade:
// (i) no crossing: a fixed base of 60 s, so places 1, 2 and 3 are all timeout picks;
// (ii) one crossing: a fixed base of 30 / r8, r8 the calibrated 8-runner ratio of first finish to base at the 30 s
//      preset (0.9 / RATIOS[30 s][8]), keeping only races that end at T with exactly one crossing until 100,000
//      are kept; places 2 and 3 are the timeout picks. The acceptance rate is printed.
import { describe, expect, it } from 'vitest';
import { ANCHOR_COUNTS, RATIOS } from '../pacing';
import { fixtureRegistry, makeNames, toReady } from '../test-support/harness';
import { expectWithinWithRerun, type SeedRange } from '../test-support/stat';
import { createTestGame } from '../testing';
import { CHI2_DF7_P01, pearson } from './chi-square';

const N = 100_000;
const REGISTRY = fixtureRegistry(8);
const ROLE_INDEX = new Map(REGISTRY.map((r, i) => [r['id'] as string, i]));
const R8 = 0.9 / ((RATIOS[0] as readonly number[])[ANCHOR_COUNTS.indexOf(8)] as number);
const ONE_CROSSING_BASE = 30 / R8;

// Seed ranges fixed before the first run (Q-12): below 2,000,000,000, apart from every other suite.
const NONE_PRIMARY: SeedRange = { from: 130_000_000, count: N };
const NONE_RERUN: SeedRange = { from: 131_000_000, count: N };
const ONE_PRIMARY: SeedRange = { from: 132_000_000, count: N }; // count = races kept; seeds run on from `from`
const ONE_RERUN: SeedRange = { from: 142_000_000, count: N };

interface Tally {
  /** [place index][lane] and [place index][role]: counts for places 1, 2 and 3. */
  lanes: Float64Array[];
  roles: Float64Array[];
  tried: number;
}

/** Races 8-runner 30 s games on `base` until `range.count` of them end at T with exactly `crossings` crossings. */
function tally(range: SeedRange, base: number, crossings: number): Tally {
  const lanes = [0, 1, 2].map(() => new Float64Array(8));
  const roles = [0, 1, 2].map(() => new Float64Array(8));
  let kept = 0;
  let seed = range.from;
  for (; kept < range.count; seed++) {
    if (seed >= 2_000_000_000) throw new Error('seed range exhausted');
    const game = createTestGame(REGISTRY, { baseCrossSeconds: base });
    toReady(game, { names: makeNames(8), clockSeconds: 30, seed });
    game.startRace(0);
    for (let t = 5000; game.snapshot().state !== 'FINISHED'; t += 5000) game.advance(t);
    const s = game.snapshot();
    if (s.finishedCount !== crossings) continue;
    kept++;
    expect(s.places).toHaveLength(3);
    s.places!.forEach((p, i) => {
      expect(p.method).toBe(i < crossings ? 'finish' : 'timeout');
      lanes[i]![p.lane]! += 1;
      roles[i]![ROLE_INDEX.get(s.participants[p.lane]!.roleId) as number]! += 1;
    });
  }
  return { lanes, roles, tried: seed - range.from };
}

const memo = new Map<string, Tally>();
function cached(range: SeedRange, base: number, crossings: number): Tally {
  const key = `${range.from}:${base}:${crossings}`;
  if (!memo.has(key)) {
    const t0 = performance.now();
    const t = tally(range, base, crossings);
    console.info(
      `NFR-24 population crossings=${crossings} base=${base.toFixed(4)} seeds ${range.from}+: kept ${range.count} of ${t.tried} races (acceptance ${((range.count / t.tried) * 100).toFixed(2)}%), ${((performance.now() - t0) / 1000).toFixed(1)} s`,
    );
    memo.set(key, t);
  }
  return memo.get(key) as Tally;
}

describe('places filled at T are fair (AC-FE-08 d, NFR-24, TC-03)', () => {
  for (const place of [1, 2, 3]) {
    for (const kind of ['lanes', 'roles'] as const) {
      it(`no crossing: place ${place} per ${kind.slice(0, -1)}, chi-square <= 18.475`, () => {
        expectWithinWithRerun(`NFR-24 none place ${place} ${kind}`, CHI2_DF7_P01, (r) => pearson(cached(r, 60, 0)[kind][place - 1]!, r.count / 8), NONE_PRIMARY, NONE_RERUN);
      });
    }
  }
  for (const place of [2, 3]) {
    for (const kind of ['lanes', 'roles'] as const) {
      it(`one crossing: place ${place} per ${kind.slice(0, -1)}, chi-square <= 18.475`, () => {
        expectWithinWithRerun(
          `NFR-24 one place ${place} ${kind}`,
          CHI2_DF7_P01,
          (r) => pearson(cached(r, ONE_CROSSING_BASE, 1)[kind][place - 1]!, r.count / 8),
          ONE_PRIMARY,
          ONE_RERUN,
        );
      });
    }
  }
});
