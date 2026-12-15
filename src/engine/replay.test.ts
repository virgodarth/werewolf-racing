import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, toReady, traceRace } from './test-support/harness';

describe('seed replay (AC-FE-11; WI-20261210-01 AC-FE-07 c)', () => {
  it('AC-FE-07 c: for 1,000 seeds two runs give the same deal, positions after every step, crossing times and places (TC-09)', () => {
    for (let seed = 0; seed < 1000; seed++) {
      const runs = [0, 1].map(() => {
        const game = createGame(ROSTER);
        toReady(game, { names: makeNames(8), clockSeconds: 60, seed });
        return traceRace(game);
      });
      const [a, b] = runs;
      expect(a!.winner).toBeDefined();
      expect(b!.roleIds).toEqual(a!.roleIds);
      expect(b!.winner).toEqual(a!.winner);
      expect(a!.places).toHaveLength(3);
      expect(b!.places).toEqual(a!.places);
      expect(b!.crossedAtMs).toEqual(a!.crossedAtMs);
      expect(b!.positions.length).toBe(a!.positions.length);
      expect(b!.positions.every((p, i) => p === a!.positions[i])).toBe(true);
    }
  }, 120_000); // a long deterministic sweep, not a statistical check
});
