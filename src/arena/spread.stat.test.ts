// WI-20261227-01 AC-FE-03 (NFR-210 to NFR-213, NFR-46): 200 runners, seeds 1 to 3, at 30 to 180 s, stepped at 60 Hz with
// the real engine through the arena's own camera pieces, on the 1280 px race area. Each figure is printed on a
// `SPREAD_MD ` line. Christmas uses Normal's rows; New Year's rows are lowered (setLoweredTrack).
import { afterAll, describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { finalStretchDue } from '../app/flow';
import { createGame, type Role } from '../engine';
import { atOf, CameraView, courseK, screenX, stretchTightens, viewTarget, type View } from './camera';
import { candidates, figureBox, footY, overlapShare, rankOrder, setLoweredTrack } from './draw';
import { TrackScroll } from './scenery';
import { AREA, H } from './scenery-draw';
import { drawnPos, PackSpread } from './spread';

const ROLES = (roster as { roles: Role[] }).roles;
const N = 200;
const SEEDS = [1, 2, 3];
const DT = 1000 / 60;
const PHASES = ['0-1 s', '1-3 s', '3-6 s', '6 s-85%'] as const;

/** Share of the runners on screen whose body box overlaps another's by more than half, in %, and how many are on screen. */
function crowding(xs: readonly number[], newYear: boolean): { share: number; seen: number } {
  setLoweredTrack(newYear);
  const boxes = xs.map((x, l) => figureBox(x, footY(l, H, N), 0.5)).filter((b) => b.x1 > AREA.x0 && b.x0 < AREA.x0 + AREA.w);
  setLoweredTrack(false);
  const covered = boxes.filter((b, i) => boxes.some((q, j) => j !== i && overlapShare(b, q) > 0.5));
  return { share: (100 * covered.length) / boxes.length, seen: boxes.length };
}

interface Run {
  normal: number;
  newYear: number;
  seen: number;
  /** Per phase: runners on screen over all frames, and those moving back over the ground faster than 10 px/s. */
  back: { on: number; sliding: number }[];
  wrongOrder: number;
  orderChecks: number;
  /** NFR-46: share of frames with the leader within 5 points of its place. */
  inPlace: number;
}

function run(clockSeconds: number, seed: number): Run {
  const game = createGame(ROLES);
  game.confirmSetup({ names: Array.from({ length: N }, (_, i) => `Người ${i + 1}`), clockSeconds, seed });
  game.revealDone();
  game.startRace(0);
  const k = courseK(clockSeconds);
  const camera = new CameraView();
  const spread = new PackSpread();
  const scroll = new TrackScroll();
  const normal: number[] = [];
  const newYear: number[] = [];
  const back = PHASES.map(() => ({ on: 0, sliding: 0 }));
  let seen = N, wrongOrder = 0, orderChecks = 0, frames = 0, inPlace = 0;
  let stretch = false;
  let go: number | null = null;
  let prev: { xs: number[]; px: number } | null = null;
  for (let frame = 0; ; frame++) {
    const now = frame * DT;
    game.advance(now);
    const s = game.snapshot();
    if (s.state === 'RACING') go ??= now;
    else if (go !== null) break;
    const runOut = 1 + 0.3 * camera.view.span;
    const pos = (l: number) => Math.min(Math.max(s.positions[l] ?? 0, 0), runOut);
    const leader = s.top10[0] ?? 0;
    const leaderPos = Math.min(pos(leader), 1);
    if (go !== null && finalStretchDue(s.remainingMs, clockSeconds)) stretch = true;
    const cands = candidates(s.state, go === null ? s.positions.map((_, l) => l) : rankOrder(s.top10, s.positions), null);
    const target = viewTarget({ followedPos: pos(leader), candidatePositions: cands.map(pos), finalStretch: stretchTightens(stretch && !s.winner, leaderPos) }, k);
    const stepped = camera.step(target, leader, DT, false, k);
    const { at, widen } = spread.step({ positions: s.positions, leader: leaderPos, span: stepped.span, k, dt: DT, follows: true, cut: false });
    const view: View = { ...stepped, at };
    const px = scroll.at(view, AREA.w);
    if (go === null) continue;

    const t = now - go;
    const xs = s.positions.map((_, l) => screenX(drawnPos(pos(l), leaderPos, widen), view, AREA.x0, AREA.w));
    if (t >= 2000 && leaderPos < 0.9) {
      frames++;
      if (Math.abs((xs[leader]! - AREA.x0) / AREA.w - atOf(view)) <= 0.05) inPlace++;
    }
    if (prev && leaderPos < 0.85) {
      const phase = back[t < 1000 ? 0 : t < 3000 ? 1 : t < 6000 ? 2 : 3]!;
      const ground = prev.px - px;
      for (let l = 0; l < N; l++) {
        const x = xs[l]!;
        if (x <= AREA.x0 || x >= AREA.x0 + AREA.w) continue;
        phase.on++;
        if ((x - prev.xs[l]! - ground) * 60 < -10) phase.sliding++;
      }
    }
    if (frame % 30 === 0) {
      orderChecks++;
      const lanes = s.positions.map((_, l) => l).sort((a, b) => pos(a) - pos(b));
      for (let i = 1; i < N; i++) if (xs[lanes[i]!]! < xs[lanes[i - 1]!]! - 1e-6) wrongOrder++;
    }
    if (normal.length < 8 && leaderPos >= (normal.length + 1) / 10) {
      const a = crowding(xs, false);
      normal.push(a.share);
      newYear.push(crowding(xs, true).share);
      seen = Math.min(seen, a.seen);
    }
    prev = { xs, px };
  }
  expect(normal, `${clockSeconds} s, seed ${seed}: samples`).toHaveLength(8);
  return { normal: mean(normal), newYear: mean(newYear), seen, back, wrongOrder, orderChecks, inPlace: inPlace / frames };
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('the spread pack in whole races (AC-FE-03)', () => {
  const rows: string[] = [];
  afterAll(() => {
    for (const l of ['| Clock | Seed | Normal % | New Year % | fewest seen | sliding back % by phase | wrong order | leader in place |', '|---|---|---|---|---|---|---|---|', ...rows]) console.log(`SPREAD_MD ${l}`);
  });

  for (const clock of [30, 60, 90, 120, 180]) {
    it(`${clock} s: crowding, sliding back, order, runners on screen and the leader's place`, () => {
      const [normal, newYear, back] = clock === 30 ? [65, 55, 15] : [60, 50, 8];
      const runs = SEEDS.map((seed) => run(clock, seed));
      const sliding = (rs: Run[]) => PHASES.map((_, p) => mean(rs.map((r) => (100 * r.back[p]!.sliding) / r.back[p]!.on)));
      const row = (name: string, rs: Run[]) =>
        rows.push(`| ${clock} s | ${name} | ${mean(rs.map((r) => r.normal)).toFixed(1)} | ${mean(rs.map((r) => r.newYear)).toFixed(1)} | ${Math.min(...rs.map((r) => r.seen))} | ${sliding(rs).map((x) => x.toFixed(1)).join(' / ')} | ${rs.reduce((n, r) => n + r.wrongOrder, 0)} | ${(100 * Math.min(...rs.map((r) => r.inPlace))).toFixed(1)}% |`);
      runs.forEach((r, i) => row(String(SEEDS[i]), [r]));
      row('all', runs);
      for (const [i, r] of runs.entries()) {
        const what = `${clock} s, seed ${SEEDS[i]}`;
        expect.soft(r.seen, `${what}: NFR-213`).toBeGreaterThanOrEqual(180);
        expect.soft(r.orderChecks, `${what}: NFR-212 checks`).toBeGreaterThan(clock);
        expect.soft(r.wrongOrder, `${what}: NFR-212`).toBe(0);
        expect.soft(r.inPlace, `${what}: NFR-46`).toBeGreaterThanOrEqual(0.95);
      }
      // NFR-210 and NFR-211 are judged on the mean of the seeds
      expect.soft(mean(runs.map((r) => r.normal)), `${clock} s: NFR-210 Normal`).toBeLessThanOrEqual(normal);
      expect.soft(mean(runs.map((r) => r.newYear)), `${clock} s: NFR-210 New Year`).toBeLessThanOrEqual(newYear);
      sliding(runs).forEach((x, p) => expect.soft(x, `${clock} s, ${PHASES[p]}: NFR-211`).toBeLessThanOrEqual(back));
    });
  }
});
