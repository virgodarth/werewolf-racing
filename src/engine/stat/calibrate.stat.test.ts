// Pacing calibration (A-194, FAQ Q-13). Runs only with CALIBRATE=1 and prints the RATIOS table for pacing.ts:
//   CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts
// For each preset and anchor count: the base whose median first finish over 2,000 races on seeds
// 2,000,000,000 + i is 90% of the clock to within 0.2 points. The same seeds every iteration; the first
// finish is close to proportional to the base, so each iteration scales the base by target / median.
import { describe, expect, it } from 'vitest';
import { ANCHOR_COUNTS, PRESET_SECONDS } from '../pacing';
import { firstFinishSeconds, median } from '../test-support/first-finish';

const RACES_PER_CELL = 2000;
const SEED_FROM = 2_000_000_000;
const TARGET = 0.9;
const TOLERANCE = 0.002;

function medianShare(clock: number, runners: number, base: number): number {
  const firsts: number[] = [];
  for (let i = 0; i < RACES_PER_CELL; i++) firsts.push(firstFinishSeconds(SEED_FROM + i, runners, base));
  return median(firsts) / clock;
}

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.skipIf(env['CALIBRATE'] !== '1')('pacing calibration (A-194)', () => {
  it('fits every cell and prints the table', () => {
    const t0 = performance.now();
    const rows: string[] = [];
    for (const clock of PRESET_SECONDS) {
      const ratios: string[] = [];
      for (const n of ANCHOR_COUNTS) {
        let base = TARGET * clock;
        let share = medianShare(clock, n, base);
        for (let k = 0; k < 12 && Math.abs(share - TARGET) > TOLERANCE / 4; k++) {
          base *= TARGET / share;
          share = medianShare(clock, n, base);
        }
        expect(Math.abs(share - TARGET)).toBeLessThanOrEqual(TOLERANCE);
        ratios.push((base / clock).toFixed(6));
        console.info(`calibrate ${clock} s, ${n} runners: base ${base.toFixed(4)} s, median first finish ${(share * 100).toFixed(3)}% of the clock`);
      }
      rows.push(`  [${ratios.join(', ')}], // ${clock} s`);
    }
    const secs = ((performance.now() - t0) / 1000).toFixed(0);
    console.info(`RATIOS (races per cell: ${RACES_PER_CELL}, seeds ${SEED_FROM} + i, ${secs} s):\n[\n${rows.join('\n')}\n]`);
  });
});
