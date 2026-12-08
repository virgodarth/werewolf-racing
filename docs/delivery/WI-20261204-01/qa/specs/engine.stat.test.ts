// TC-03b, TC-10, TC-18b, TC-19, TC-Q28 (AC-FE-03, 09, 10, 17b, 18). Runs under `npm run test:stat` (timeout 1,800,000 ms).
// ASSUMED: roles.ts dealRoles(registry, count, seed) -> { roleIds } ; winner.ts decideWinner as in winner.test.ts.
import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { createTestGame } from './testing';
import { dealRoles } from './roles';
import { decideWinner } from './winner';
import { createStream } from './rng';
import { chi2, rerunOnce, CRIT7, CRIT199, PEARSON195, fixtureRoles, roster, setup, run, Ev, names } from './helpers';
const T = 1_800_000;
// Seed ranges are fixed here, before any run (A-81): A = [0, N), B = [10_000_000, 10_000_000 + N).
const A = 0, B = 10_000_000;

describe('shuffle uniformity (AC-FE-03)', () => {
  it('TC-03b 100,000 shuffles of 8: every position chi-square <= 18.475', () => {
    for (let pos = 0; pos < 8; pos++) {
      const stat = (base: number) => { const c = new Array(8).fill(0); for (let i = 0; i < 100000; i++) c[Number(dealRoles(fixtureRoles(8), 8, base + i).roleIds[pos].slice(1)) - 1]++; return chi2(c); };
      // note: one shuffle per seed; the per-position test reuses the same shuffles in practice, recomputing is cheap for k=8
      expect(rerunOnce(stat, CRIT7, A, B), `position ${pos}`).toBeLessThanOrEqual(CRIT7);
    }
  }, T);
  it('TC-03b 100,000 shuffles of the 195 roster: Pearson sum over 195x195 table <= 38,474.50', () => {
    const idx = new Map(roster.map((r, i) => [r.id, i]));
    const stat = (base: number) => { const t = new Float64Array(195 * 195); for (let i = 0; i < 100000; i++) dealRoles(roster, 195, base + i).roleIds.forEach((id, p) => t[idx.get(id)! * 195 + p]++); return chi2([...t], 100000 / 195); };
    expect(rerunOnce(stat, PEARSON195, A, B)).toBeLessThanOrEqual(PEARSON195);
  }, T);
});

describe('one winner (AC-FE-09)', () => {
  it('TC-10 10,000 mixed races: exactly one winner event and none after it; slowed ones end by timeout', () => {
    for (let i = 0; i < 10000; i++) {
      const n = 1 + ((i * 37) % 200), slowed = i % 4 === 3;
      const clock = slowed ? 22 + (i % 26) : 22 + ((i * 53) % 879);
      const g: any = slowed ? createTestGame(roster, { baseCrossSeconds: 60 }) : createGame(roster);
      setup(g, { n, clock, seed: i }); g.revealDone(); g.startRace(0);
      const mode = i % 3, wins: Ev[] = []; let now = 0, stalled = false, guard = 0;
      while (!g.snapshot().winner && guard++ < 10_000_000) {
        if (mode === 2 && !stalled && now >= 3000 + 5000) { now += 8000; stalled = true; } else now += mode === 1 ? 500 : 16;
        wins.push(...g.advance(now).filter((e: Ev) => e.type === 'winner'));
      }
      for (let k = 0; k < 5; k++) now += 500, wins.push(...g.advance(now).filter((e: Ev) => e.type === 'winner'));
      expect(wins, `race ${i}`).toHaveLength(1);
      if (slowed) expect(wins[0].method, `race ${i}`).toBe('timeout');
    }
  }, T);
});

describe('fairness (AC-FE-10, 17b, 18)', () => {
  const counts = (n: number, races: number, base: number, mk: () => any, clock: number, by: 'lane' | 'role') => {
    const c = new Array(n).fill(0);
    for (let i = 0; i < races; i++) { const g = mk(); setup(g, { n, clock, seed: base + i }); g.revealDone(); const w = run(g).winner; c[by === 'lane' ? w.lane : Number(g.snapshot().participants[w.lane].roleId.slice(1)) - 1]++; }
    return c;
  };
  const real8 = () => createGame(fixtureRoles(8));
  it.each(['lane', 'role'] as const)('TC-10 100,000 8-runner races at 60 s: wins per %s chi-square <= 18.475', (by) => {
    expect(rerunOnce((b) => chi2(counts(8, 100000, b, real8, 60, by)), CRIT7, A, B)).toBeLessThanOrEqual(CRIT7);
  }, T);
  it('TC-18b 10,000 200-runner races at 60 s: wins per lane chi-square <= 248.33', () => {
    expect(rerunOnce((b) => chi2(counts(200, 10000, b, () => createGame(roster), 60, 'lane')), CRIT199, A, B)).toBeLessThanOrEqual(CRIT199);
  }, T);
  it('TC-19a 100,000 8-runner races at 22 s, base 60: all timeout picks; lane chi-square <= 18.475', () => {
    const stat = (b: number) => { const c = new Array(8).fill(0); for (let i = 0; i < 100000; i++) { const g: any = createTestGame(fixtureRoles(8), { baseCrossSeconds: 60 }); setup(g, { n: 8, clock: 22, seed: b + i }); g.revealDone(); const w = run(g).winner; expect(w.method).toBe('timeout'); c[w.lane]++; } return chi2(c); };
    expect(rerunOnce(stat, CRIT7, A, B)).toBeLessThanOrEqual(CRIT7);
  }, T);
  it('TC-19b 100,000 tie draws between 8 runners at the same crossing time: chi-square <= 18.475', () => {
    const stat = (b: number) => { const c = new Array(8).fill(0); for (let i = 0; i < 100000; i++) { const r: any = decideWinner({ recorded: false, crossings: Array.from({ length: 8 }, (_, lane) => ({ lane, t: 10.2 })), T: 60, stepEnd: 10.2167, runners: 8, tieStream: createStream(b + i, 3), timeoutStream: createStream(b + i, 4) } as any); c[r.lane]++; } return chi2(c); };
    expect(rerunOnce(stat, CRIT7, A, B)).toBeLessThanOrEqual(CRIT7);
  }, T);
});
