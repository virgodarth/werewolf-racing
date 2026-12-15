// NFR-13 (AC-FE-08 c, A-199, A-30): the first finish lands near 90% of the clock at every preset.
// Drives the race core to the first crossing with the same baseCrossSeconds(clock, N) createGame uses (FAQ Q-14).
import { describe, expect, it } from 'vitest';
import { baseCrossSeconds, PRESET_SECONDS } from '../pacing';
import { firstFinishSeconds, median } from '../test-support/first-finish';

const RACES = 10_000;
// Seed ranges fixed before the first run, below 2,000,000,000 and apart from the calibration seeds (Q-12).
const PRIMARY_FROM = 110_000_000;
const RERUN_FROM = 120_000_000;

interface Cell {
  clock: number;
  runners: number;
  /** The NFR-13 window as shares of the clock, and the share of races that must land in it. */
  window: [number, number];
}
const windowFor = (n: number): [number, number] => (n < 8 ? [0.8, 1.0] : [0.85, 0.95]);
const CELLS: Cell[] = [
  ...PRESET_SECONDS.flatMap((clock) => [1, 7, 8, 200].map((runners) => ({ clock, runners, window: windowFor(runners) }))),
  { clock: 90, runners: 37, window: windowFor(37) }, // a count that is not an anchor
];

interface Result {
  inside: number;
  median: number;
  p5: number;
  p95: number;
  ms: number;
}

function measure(cell: Cell, from: number): Result {
  const t0 = performance.now();
  const base = baseCrossSeconds(cell.clock, cell.runners);
  const shares: number[] = [];
  for (let i = 0; i < RACES; i++) shares.push(firstFinishSeconds(from + i, cell.runners, base) / cell.clock);
  shares.sort((a, b) => a - b);
  const inside = shares.filter((s) => s >= cell.window[0] && s <= cell.window[1]).length / RACES;
  return { inside, median: median(shares), p5: shares[RACES * 0.05] as number, p95: shares[RACES * 0.95] as number, ms: performance.now() - t0 };
}

const pass = (r: Result) => r.inside >= 0.9 && r.median >= 0.88 && r.median <= 0.92;
const pct = (x: number) => `${(x * 100).toFixed(2)}%`;

describe('pacing lands the first finish near 90% of the clock (AC-FE-08 c, NFR-13, TC-04)', () => {
  CELLS.forEach((cell, ci) => {
    it(`${cell.clock} s preset, ${cell.runners} runners: >= 90% inside ${pct(cell.window[0])} to ${pct(cell.window[1])}, median 88% to 92%`, () => {
      const base = baseCrossSeconds(cell.clock, cell.runners);
      let r = measure(cell, PRIMARY_FROM + ci * RACES);
      const line = (tag: string, x: Result) =>
        console.info(
          `NFR-13 ${tag} clock=${cell.clock} runners=${cell.runners} base=${base.toFixed(4)} inside=${pct(x.inside)} median=${pct(x.median)} p5=${pct(x.p5)} p95=${pct(x.p95)} time=${(x.ms / 1000).toFixed(1)}s`,
        );
      line('primary', r);
      if (!pass(r)) {
        r = measure(cell, RERUN_FROM + ci * RACES); // A-166: one rerun on fresh seeds
        line('RERUN', r);
      }
      expect(r.inside).toBeGreaterThanOrEqual(0.9);
      expect(r.median).toBeGreaterThanOrEqual(0.88);
      expect(r.median).toBeLessThanOrEqual(0.92);
    });
  });
});
