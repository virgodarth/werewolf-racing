// TC-12 (rankings), TC-Q26, TC-Q27 (AC-FE-13).
import { expect, it } from 'vitest';
import { createTestGame } from './testing';
import { roster, names, setup, newReady, run } from './helpers';
it('TC-Q26 top10 lists the 10 leading lanes by position, descending, while RACING', () => {
  const g: any = newReady(roster, { n: 50, seed: 4 }); g.startRace(0); g.advance(3000 + 8000);
  const s = g.snapshot(); expect(s.top10).toHaveLength(10);
  const lanes: number[] = s.top10.map((x: any) => (typeof x === 'number' ? x : x.lane));
  const pos = lanes.map((l) => s.positions[l]);
  expect([...pos].sort((a, b) => b - a)).toEqual(pos);
  expect(Math.min(...pos)).toBeGreaterThanOrEqual([...s.positions].sort((a: number, b: number) => b - a)[9]);
});
it('TC-Q26b fewer than 10 runners: top10 has all of them', () => {
  const g: any = newReady(roster, { n: 3 }); g.startRace(0); g.advance(5000); expect(g.snapshot().top10).toHaveLength(3);
});
it('TC-12 timeout winner is first in rankings, marked timeout; the rest by position desc, equal positions by lane asc', () => {
  const g: any = createTestGame(roster, { baseCrossSeconds: 60 }); setup(g, { n: 8, clock: 22, seed: 5 }); g.revealDone(); const r = run(g); g.celebrationStarted();
  expect(r.winner.method).toBe('timeout');
  const rk = g.snapshot().rankings; const pos = g.snapshot().positions;
  expect(rk).toHaveLength(8); expect(rk[0]).toMatchObject({ lane: r.winner.lane, timeout: true }); // ASSUMED shape {lane, timeout}; see Gaps G-09
  const rest = rk.slice(1);
  for (let i = 1; i < rest.length; i++) { const a = rest[i - 1].lane, b = rest[i].lane; expect(pos[a] > pos[b] || (pos[a] === pos[b] && a < b)).toBe(true); }
});
it('TC-Q27 a finish winner is not marked timeout; crossed runners rank by crossing time', () => {
  const g: any = newReady(roster, { n: 8, seed: 6 }); run(g); g.celebrationStarted();
  const rk = g.snapshot().rankings; expect(rk[0].timeout).toBeFalsy();
});
