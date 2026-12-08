// TC-18a, TC-Q25 (AC-FE-17a). The 200-lane chi-square (17b) lives in engine.stat.test.ts.
import { expect, it } from 'vitest';
import { roster, names, newReady, run, deal } from './helpers';
it('TC-18 seeds 0..999, 8 runners: renamed and permuted names change no deal, position or winner lane', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const orig = names(8), renamed = names(8, 'ZZ-Đặng '), perm = [...orig].reverse();
    const runs = [orig, renamed, perm].map((nm) => { const g = newReady(roster, { seed, nm }); const r = run(g); return { d: deal(g), p: r.positions, lane: r.winner.lane }; });
    expect(runs[1]).toEqual(runs[0]); expect(runs[2]).toEqual(runs[0]);
  }
}, 600_000);
it('TC-Q25 role names/colors are never read by a draw: renaming every role changes no positions or winner', () => {
  const alt = roster.map((r) => ({ ...r, name_en: `X ${r.id}`, name_vi: `Y ${r.id}`, color: '#000000' }));
  for (let seed = 0; seed < 50; seed++) { const a = run(newReady(roster, { seed })), b = run(newReady(alt, { seed })); expect(b.positions).toEqual(a.positions); expect(b.winner).toEqual(a.winner); }
});
