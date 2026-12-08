// TC-20 (AC-FE-19): the real createGame, no hook.
import { expect, it } from 'vitest';
import { roster, newReady, run } from './helpers';
it('TC-20a/b 1,000 one-runner races at 60 s: none before 16 s, >= 99% by 22 s', () => {
  let late = 0;
  for (let seed = 0; seed < 1000; seed++) { const w = run(newReady(roster, { n: 1, seed })).winner; expect(w.method).toBe('finish'); expect(w.atMs).toBeGreaterThanOrEqual(16000); if (w.atMs > 22000) late++; }
  expect(1000 - late).toBeGreaterThanOrEqual(990);
}, 600_000);
it('TC-20c 100 two-hundred-runner races at 60 s: first crossing in [17.5 s, 20 s]', () => {
  for (let seed = 0; seed < 100; seed++) { const w = run(newReady(roster, { n: 200, seed })).winner; expect(w.atMs).toBeGreaterThanOrEqual(17500); expect(w.atMs).toBeLessThanOrEqual(20000); }
}, 600_000);
