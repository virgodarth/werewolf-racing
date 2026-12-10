import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, toReady } from './test-support/harness';

describe('step budget (AC-FE-15)', () => {
  it('AC-FE-15, AC-FE-07 d: 300 steps of 200 runners take at most 16 ms, median of 20 runs (TC-11)', () => {
    const times: number[] = [];
    for (let run = 0; run < 21; run++) {
      const game = createGame(ROSTER);
      toReady(game, { names: makeNames(200), clockSeconds: 60, seed: run });
      game.startRace(0);
      game.advance(3000);
      const t0 = performance.now();
      game.advance(8000); // 5 s of race time: one capped catch-up of 300 steps
      const dt = performance.now() - t0;
      expect(game.snapshot().winner).toBeUndefined(); // paced at the 60 s preset, nobody crosses in the first 5 s
      if (run > 0) times.push(dt); // run 0 warms up the JIT
    }
    times.sort((a, b) => a - b);
    const median = (times[9]! + times[10]!) / 2;
    console.info(`AC-FE-15 median ${median.toFixed(3)} ms over 20 runs, max ${times[19]!.toFixed(3)} ms`);
    expect(median).toBeLessThanOrEqual(16);
  });
});
