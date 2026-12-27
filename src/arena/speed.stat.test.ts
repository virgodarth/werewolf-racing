// WI-20261223-03 NFR-120 (AC-FE-01, AC-FE-07, TC-01, A-723): the on-screen scroll rate at every preset against the
// 180 s rate R(N). Steps the engine at 60 Hz and follows the leader through the arena's own camera pieces (candidates,
// viewTarget with k = courseK(clock), stretchTightens, CameraView, PackSpread, TrackScroll at the race-area width), with the
// FinalStretch flow from finalStretchDue as the shell fires it. Rate = TrackScroll px per second, from the gun to the leader at 85% of the course, and from there to
// the first finish.
//   SPEED_RECORD=1: the 180 s figures only, printed as one `SPEED_BASE <json>` line (T-FE-01, at the merge base).
//   otherwise: 7 presets × 8, 10, 200 runners × seeds 1 to 3; each cell's mean within ±10% of R(N) from speed-base.json;
//   the table is printed as `SPEED_MD ` lines for perf/speed.md.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { finalStretchDue } from '../app/flow';
import { createGame, type Role } from '../engine';
import { CameraView, courseK, stretchTightens, viewTarget } from './camera';
import { candidates, rankOrder } from './draw';
import { TrackScroll } from './scenery';
import { AREA } from './scenery-draw';
import { PackSpread, spreads } from './spread';

const ROLES = (roster as { roles: Role[] }).roles;
const PRESETS = [30, 60, 90, 120, 180, 300, 600];
const FIELDS = [8, 10, 200];
const SEEDS = [1, 2, 3];
const DT = 1000 / 60;
const AT = 0.85;

interface Run {
  /** px/s from the gun to the leader at 85%. */
  to85: number;
  /** px/s from the leader at 85% to the first finish. */
  after85: number;
  /** The leader's position when finalStretchDue first held (null: a winner came first). */
  leaderAtStretch: number | null;
}

function run(clockSeconds: number, n: number, seed: number): Run {
  const game = createGame(ROLES);
  game.confirmSetup({ names: Array.from({ length: n }, (_, i) => `Người ${i + 1}`), clockSeconds, seed });
  game.revealDone();
  game.startRace(0);
  const k = courseK(clockSeconds);
  const camera = new CameraView();
  const spread = new PackSpread();
  const scroll = new TrackScroll();
  let stretch = false;
  let leaderAtStretch: number | null = null;
  let gun: { t: number; px: number } | null = null;
  let at85: { t: number; px: number } | null = null;
  for (let frame = 0; ; frame++) {
    const now = frame * DT;
    game.advance(now);
    const s = game.snapshot();
    const runOut = 1 + 0.3 * camera.view.span;
    const pos = (l: number) => {
      const p = s.positions[l] ?? 0;
      return p < 0 ? 0 : p > runOut ? runOut : p;
    };
    const leader = s.top10[0] ?? 0;
    const leaderPos = Math.min(pos(leader), 1);
    if (s.state === 'RACING' && !s.winner && !stretch && finalStretchDue(s.remainingMs, clockSeconds)) {
      stretch = true;
      leaderAtStretch = leaderPos;
    }
    const atStart = s.state === 'READY' || s.state === 'START_COUNTDOWN';
    const cands = candidates(s.state, atStart ? Array.from({ length: n }, (_, l) => l) : rankOrder(s.top10, s.positions), null);
    const finalStretch = stretchTightens(stretch && !s.winner, leaderPos);
    const target = viewTarget({ followedPos: pos(leader), candidatePositions: cands.map(pos), finalStretch }, k);
    const view = camera.step(target, leader, DT, false, k);
    // WI-20261227-01 AC-FE-05: a race of 50 or more names spreads, as in the arena
    const at = spreads(n, clockSeconds) ? spread.step({ positions: s.positions, leader: leaderPos, span: view.span, k, dt: DT, follows: true, cut: false }).at : undefined;
    const px = scroll.at({ ...view, at }, AREA.w);
    if (s.state !== 'RACING' && gun === null) continue;
    gun ??= { t: now, px };
    if (at85 === null && leaderPos >= AT) at85 = { t: now, px };
    if (at85 !== null && (s.winner || s.state !== 'RACING')) {
      return { to85: ((at85.px - gun.px) * 1000) / (at85.t - gun.t), after85: ((px - at85.px) * 1000) / (now - at85.t || DT), leaderAtStretch };
    }
    if (now > (clockSeconds + 10) * 1000) throw new Error(`clock ${clockSeconds}, ${n} runners, seed ${seed}: no finish`);
  }
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const r1 = (x: number) => Math.round(x * 10) / 10;
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const RECORD = env['SPEED_RECORD'] === '1';

interface Base {
  /** R(N): px/s to the leader at 85% at 180 s, per seed and mean. */
  R: Record<string, { seeds: number[]; mean: number }>;
  /** 85%-to-finish px/s at 180 s, per seed and mean. */
  after85: Record<string, { seeds: number[]; mean: number }>;
}
const BASE_PATH = '/docs/delivery/WI-20261223-03/speed-base.json';
const bases = import.meta.glob<Base>('/docs/delivery/WI-20261223-03/speed-base.json', { import: 'default', eager: true });

describe('same speed at every preset (NFR-120)', () => {
  it.runIf(RECORD)('SPEED_RECORD: R(8), R(10), R(200) and the 85%-to-finish rates at 180 s', () => {
    const base: Base = { R: {}, after85: {} };
    for (const n of FIELDS) {
      const runs = SEEDS.map((seed) => run(180, n, seed));
      base.R[n] = { seeds: runs.map((r) => r1(r.to85)), mean: r1(mean(runs.map((r) => r.to85))) };
      base.after85[n] = { seeds: runs.map((r) => r1(r.after85)), mean: r1(mean(runs.map((r) => r.after85))) };
    }
    console.log(`SPEED_BASE ${JSON.stringify(base)}`);
  });

  it.skipIf(RECORD)('7 presets × 8, 10, 200 runners × seeds 1 to 3: each cell within ±10% of R(N) up to the leader at 85%', () => {
    const base = bases[BASE_PATH];
    expect(base, `${BASE_PATH} is recorded`).toBeDefined();
    const rows: string[] = [];
    const misses: string[] = [];
    for (const clock of PRESETS) {
      for (const n of FIELDS) {
        const runs = SEEDS.map((seed) => run(clock, n, seed));
        const to85 = mean(runs.map((r) => r.to85));
        const R = base!.R[n]!.mean;
        const ratio = to85 / R;
        const stretchAt = runs.map((r) => r.leaderAtStretch).filter((x): x is number => x !== null);
        rows.push(`| ${clock} s | ${n} | ${r1(to85)} | ${R} | ${ratio.toFixed(3)} | ${r1(mean(runs.map((r) => r.after85)))} | ${base!.after85[n]!.mean} | ${stretchAt.length ? Math.min(...stretchAt).toFixed(3) : '-'} |`);
        if (!(Math.abs(ratio - 1) <= 0.1)) misses.push(`${clock} s, ${n} runners: ${ratio.toFixed(3)} of R(${n})`);
        // A-690: at 180 s and longer the time-based FinalStretch never comes before the leader's 85%.
        if (clock >= 180) for (const x of stretchAt) expect(x, `${clock} s, ${n} runners: leader at FinalStretch`).toBeGreaterThanOrEqual(AT);
      }
    }
    const lines = [
      '# NFR-120 scroll rate by preset (WI-20261223-03 AC-FE-07)',
      '',
      `Target: at every preset and field size, the mean scroll rate from the gun to the leader at 85% of the course is within ±10% of R(N). Verdict: ${misses.length ? `FAIL (${misses.join('; ')})` : 'PASS, all 21 cells'}. The 85%-to-finish columns are reported, not gated.`,
      '',
      '| Term | Meaning |',
      '|---|---|',
      '| scroll rate | px per second the track scrolls on the 1280 px race area (TrackScroll), following the leader; mean of seeds 1 to 3 |',
      '| R(N) | the same rate at the 180 s preset with N runners, measured on the merge base (speed-base.json), px/s |',
      '| ratio | to 85% ÷ R(N); the target is 0.9 to 1.1 |',
      '| 85% to finish | the rate from the leader at 85% to the first finish, beside the 180 s figure; reported only |',
      '| leader at FinalStretch (min) | the lowest leader position, as a share of the course (0 to 1), over the 3 seeds when the time-based FinalStretch first fired; at 180 s and longer it must be 0.85 or more |',
      '',
      '| Clock | N | to 85% (px/s) | R(N) | ratio | 85% to finish (px/s) | 180 s 85% to finish | leader at FinalStretch (min) |',
      '|---|---|---|---|---|---|---|---|',
      ...rows,
    ];
    for (const l of lines) console.log(`SPEED_MD ${l}`);
    expect(misses).toEqual([]);
  });
});
