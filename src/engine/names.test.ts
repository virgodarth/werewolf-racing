import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, toReady, traceRace } from './test-support/harness';

describe('names never change a race (AC-FE-17 a, Story 1.5)', () => {
  it('AC-FE-17 a: for seeds 0 to 999, replaced or permuted names leave deal, every step and winner lane unchanged (TC-18)', () => {
    const original = makeNames(8);
    const replaced = original.map((_, i) => `Một cái tên khác hẳn #${i * 31} 🐺`);
    for (let seed = 0; seed < 1000; seed++) {
      // a per-seed permutation of the names across lanes
      const permuted = original.map((_, i) => original[(i * 3 + seed) % 8] as string);
      const [a, b, c] = [original, replaced, permuted].map((names) => {
        const game = createGame(ROSTER);
        toReady(game, { names, clockSeconds: 60, seed });
        return traceRace(game);
      });
      for (const other of [b!, c!]) {
        expect(other.roleIds).toEqual(a!.roleIds);
        expect(other.winner?.lane).toBe(a!.winner?.lane);
        expect(other.places).toEqual(a!.places); // WI-20261210-01: places never read a name (BR-09)
        expect(other.positions.length).toBe(a!.positions.length);
        expect(other.positions.every((p, i) => p === a!.positions[i])).toBe(true);
      }
    }
  }, 120_000); // a long deterministic sweep, not a statistical check
});
