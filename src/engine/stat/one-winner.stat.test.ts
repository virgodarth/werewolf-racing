import { describe, expect, it } from 'vitest';
import { createTestGame } from '../testing';
import { createGame } from '../index';
import { makeNames, ROSTER, runToWinner, toReady, type RunOptions } from '../test-support/harness';

const RACES = 10_000;
const SEED_BASE = 60_000_000; // fixed before the first run (A-40)

const CADENCE: RunOptions[] = [
  { gapMs: 16, extraCalls: 3 },
  { gapMs: 500, extraCalls: 3 },
  { gapMs: 16, stall: { fromRaceMs: 5000, ms: 8000 }, extraCalls: 3 },
];

describe('one winner (AC-FE-09, NFR-04)', () => {
  it('AC-FE-09: 10,000 seeded races with the roster emit exactly one winner and none after it (TC-10)', () => {
    let timeouts = 0;
    for (let i = 0; i < RACES; i++) {
      const runners = 1 + ((i * 37) % 200);
      const slowed = i % 4 === 3;
      // A slowed game cannot cross before 60 / 1.25 = 48 s, so a 22-47 s clock must end in a timeout pick.
      const clockSeconds = slowed ? 22 + (((i >> 2) * 7) % 26) : 22 + ((i * 131) % 879);
      const game = slowed ? createTestGame(ROSTER, { baseCrossSeconds: 60 }) : createGame(ROSTER);
      toReady(game, { names: makeNames(runners), clockSeconds, seed: SEED_BASE + i });
      const run = runToWinner(game, CADENCE[i % 3] as RunOptions);
      expect(run.winners, `race ${i}`).toHaveLength(1);
      if (slowed) {
        expect(run.winners[0]?.method, `race ${i}`).toBe('timeout');
        timeouts++;
      }
      expect(game.advance(run.lastNowMs + 100_000)).toEqual([]);
    }
    expect(timeouts).toBe(RACES / 4);
  });
});
