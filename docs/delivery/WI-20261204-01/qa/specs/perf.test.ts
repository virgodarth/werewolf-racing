// TC-11 perf half (AC-FE-15). Test files may use performance.now (AC-FE-12 exemption).
import { expect, it } from 'vitest';
import { roster, newReady } from './helpers';
it('TC-11 median of 20 runs of 300 steps x 200 runners <= 16 ms', () => {
  const ms: number[] = [];
  for (let i = 0; i < 20; i++) {
    const g: any = newReady(roster, { n: 200, clock: 900, seed: i }); g.startRace(0); g.advance(3000); // enter RACING
    const t0 = performance.now(); g.advance(3000 + 5001); ms.push(performance.now() - t0);
  }
  ms.sort((a, b) => a - b); expect((ms[9] + ms[10]) / 2).toBeLessThanOrEqual(16);
});
