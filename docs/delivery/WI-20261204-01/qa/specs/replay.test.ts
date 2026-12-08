// TC-02 (AC-FE-11).
import { expect, it } from 'vitest';
import { roster, newReady, run, deal } from './helpers';
it('TC-02 seeds 0..999: two runs match in deal, positions after every step and winner', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const a = newReady(roster, { n: 8, seed }), b = newReady(roster, { n: 8, seed });
    expect(deal(a)).toEqual(deal(b));
    const ra = run(a), rb = run(b);
    expect(ra.positions).toEqual(rb.positions); expect(ra.winner).toEqual(rb.winner);
  }
}, 600_000);
