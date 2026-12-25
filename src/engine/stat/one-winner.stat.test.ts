import { describe, expect, it } from 'vitest';
import { createTestGame } from '../testing';
import { createGame } from '../index';
import { PRESET_SECONDS } from '../pacing';
import { placesFor } from '../places';
import { makeNames, ROSTER, runToFinish, toReady, type RunOptions } from '../test-support/harness';

const RACES = 10_000;
const SEED_BASE = 60_000_000; // fixed before the first run (A-40)

const CADENCE: Omit<RunOptions, 'extraCalls'>[] = [
  { gapMs: 16 },
  { gapMs: 500 },
  { gapMs: 16, stall: { fromRaceMs: 5000, ms: 8000 } },
];

// WI-20261210-01 AC-FE-08 a: the seven presets with pacing, each race run on to FINISHED (NFR-04).
describe('one winner and P places (AC-FE-08 a, NFR-04)', () => {
  it('10,000 seeded races over 1 to 200 runners and the seven presets emit one winner and P places (TC-10)', () => {
    const t0 = performance.now();
    let timeouts = 0;
    for (let i = 0; i < RACES; i++) {
      const runners = 1 + ((i * 37) % 200);
      const slowed = i % 4 === 3;
      const clockSeconds = PRESET_SECONDS[i % 7] as number;
      // A slowed game (base 4 x clock) cannot cross before 3.2 x clock, so it must end at T with timeout picks.
      const game = slowed ? createTestGame(ROSTER, { baseCrossSeconds: clockSeconds * 4 }) : createGame(ROSTER);
      toReady(game, { names: makeNames(runners), clockSeconds, seed: SEED_BASE + i });
      const run = runToFinish(game, CADENCE[i % 3] as Omit<RunOptions, 'extraCalls'>);
      expect(run.winners, `race ${i}`).toHaveLength(1);
      const placeEvents = run.events.filter((e) => e.type === 'places');
      expect(placeEvents, `race ${i}`).toHaveLength(1);
      const s = game.snapshot();
      expect(s.state).toBe('FINISHED');
      expect(s.places, `race ${i}`).toHaveLength(placesFor(runners));
      expect(new Set(s.places!.map((p) => p.lane)).size).toBe(placesFor(runners));
      expect(s.places![0]!.lane).toBe(run.winners[0]!.lane);
      if (slowed) {
        expect(run.winners[0]?.method, `race ${i}`).toBe('timeout');
        timeouts++;
      }
      expect(game.advance(run.lastNowMs + 100_000)).toEqual([]);
    }
    expect(timeouts).toBe(RACES / 4);
    console.info(`NFR-04 ${RACES} races: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  });
});
