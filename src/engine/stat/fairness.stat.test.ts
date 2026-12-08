import { describe, expect, it } from 'vitest';
import { createGame } from '../index';
import { createStream, STREAM_TIE_BREAK, STREAM_TIMEOUT } from '../rng';
import { makeNames, ROSTER, runToWinner, toReady } from '../test-support/harness';
import { expectWithinWithRerun, type SeedRange } from '../test-support/stat';
import { createTestGame } from '../testing';
import { decideWinner } from '../winner';
import { CHI2_DF199_P01, CHI2_DF7_P01, pearson } from './chi-square';

// Seed ranges fixed before the first run (A-40, A-81).
const LANE200_PRIMARY: SeedRange = { from: 70_000_000, count: 10_000 };
const LANE200_RERUN: SeedRange = { from: 71_000_000, count: 10_000 };
const TIMEOUT_PRIMARY: SeedRange = { from: 72_000_000, count: 100_000 };
const TIMEOUT_RERUN: SeedRange = { from: 73_000_000, count: 100_000 };
const TIE_PRIMARY: SeedRange = { from: 74_000_000, count: 100_000 };
const TIE_RERUN: SeedRange = { from: 75_000_000, count: 100_000 };

describe('lane fairness at full size and the uniform draws (AC-FE-17 b, AC-FE-18)', () => {
  it('AC-FE-17 b: 10,000 200-runner races at a 60 s clock give a wins-per-lane chi-square <= 248.33 (TC-18)', () => {
    const lanes = (range: SeedRange) => {
      const wins = new Float64Array(200);
      for (let seed = range.from; seed < range.from + range.count; seed++) {
        const game = createGame(ROSTER);
        toReady(game, { names: makeNames(200), clockSeconds: 60, seed });
        const { winners } = runToWinner(game, { gapMs: 5000 });
        expect(winners).toHaveLength(1);
        wins[winners[0]!.lane]! += 1;
      }
      return pearson(wins, range.count / 200);
    };
    expectWithinWithRerun('AC-FE-17 b 200 lanes', CHI2_DF199_P01, lanes, LANE200_PRIMARY, LANE200_RERUN);
  });

  it('AC-FE-18 a: 100,000 slowed 8-runner races at 22 s all end in a timeout pick, uniform over lanes (TC-19)', () => {
    const lanes = (range: SeedRange) => {
      const wins = new Float64Array(8);
      for (let seed = range.from; seed < range.from + range.count; seed++) {
        const game = createTestGame(ROSTER, { baseCrossSeconds: 60 });
        toReady(game, { names: makeNames(8), clockSeconds: 22, seed });
        const { winners } = runToWinner(game, { gapMs: 5000 });
        expect(winners).toHaveLength(1);
        expect(winners[0]!.method).toBe('timeout');
        wins[winners[0]!.lane]! += 1;
      }
      return pearson(wins, range.count / 8);
    };
    expectWithinWithRerun('AC-FE-18 a timeout pick', CHI2_DF7_P01, lanes, TIMEOUT_PRIMARY, TIMEOUT_RERUN);
  });

  it('AC-FE-18 b: over 100,000 tie-break seeds an 8-way exact tie picks each runner uniformly (TC-19)', () => {
    const crossings = Array.from({ length: 8 }, (_, lane) => ({ lane, t: 1200.5 }));
    const picks = (range: SeedRange) => {
      const wins = new Float64Array(8);
      for (let seed = range.from; seed < range.from + range.count; seed++) {
        const d = decideWinner(
          { winnerRecorded: false, crossings, T: 3600, stepEnd: 1201, runners: 8 },
          createStream(seed, STREAM_TIE_BREAK),
          createStream(seed, STREAM_TIMEOUT),
        );
        if (d.action !== 'finish') throw new Error('expected a finish');
        wins[d.lane]! += 1;
      }
      return pearson(wins, range.count / 8);
    };
    expectWithinWithRerun('AC-FE-18 b tie draw', CHI2_DF7_P01, picks, TIE_PRIMARY, TIE_RERUN);
  });
});
