import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, toReady, traceRace } from './test-support/harness';
import type { Setup } from './types';

/** A-211's countdown restart: startRace, advance inside the countdown, stopRace, the same setup again, revealDone. */
function restartedTrace(setup: Setup) {
  const game = createGame(ROSTER);
  toReady(game, setup);
  game.startRace(1000);
  expect(game.advance(2500)).toEqual([]); // still START_COUNTDOWN
  game.stopRace(3200);
  toReady(game, setup);
  return traceRace(game);
}

function straightTrace(setup: Setup) {
  const game = createGame(ROSTER);
  toReady(game, setup);
  return traceRace(game);
}

describe('countdown restart replays the race (AC-FE-05 d, A-140, TC-07)', () => {
  it('for 200 seeds: same deal, positions after every step, crossing times and places', () => {
    for (let seed = 0; seed < 200; seed++) {
      const setup = { names: makeNames(8), clockSeconds: 30, seed: 7_000 + seed };
      expect(restartedTrace(setup)).toEqual(straightTrace(setup));
    }
  });

  it('with 200 names at the 60 s preset', () => {
    for (const seed of [1, 2]) {
      const setup = { names: makeNames(200), clockSeconds: 60, seed };
      const a = restartedTrace(setup);
      expect(a.places).toHaveLength(3);
      expect(a).toEqual(straightTrace(setup));
    }
  });
});
