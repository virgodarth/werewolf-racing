// WI-20261225-03 AC-FE-04 (NFR-181, NFR-182, RK-162): the real engine at 60 s with 200 runners, seeds 1 to 3, through the
// road's own camera with its final stretch. Crowding is the share of runners in view whose body box overlaps another's by
// more than half; in view means at least half of its width is on the stage (ruling G-11); the leader at 10, 30, 50, 70 and 90% of the course.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { finalStretchDue } from '../app/flow';
import { createGame, type Role } from '../engine';
import { courseK } from './camera';
import { FIGURE, RoadCamera, roadPoint } from './road';

const ROLES = (roster as { roles: Role[] }).roles;
const DT = 1000 / 60;
const POINTS = [0.1, 0.3, 0.5, 0.7, 0.9];

interface Seen { crowding: number; inView: number; gap: number }

function race(seed: number): { at: Seen[]; lowest: number } {
  const game = createGame(ROLES);
  game.confirmSetup({ names: Array.from({ length: 200 }, (_, i) => `N${i}`), clockSeconds: 60, seed });
  game.revealDone();
  game.startRace(0);
  const camera = new RoadCamera();
  const at: Seen[] = [];
  let lowest = 200;
  let stretch = false;
  for (let t = DT; ; t += DT) {
    game.advance(t);
    const s = game.snapshot();
    if (s.state === 'START_COUNTDOWN') continue;
    const leader = s.top10[0]!;
    if (s.state !== 'RACING' || s.positions[leader]! >= 1) return { at, lowest };
    stretch ||= finalStretchDue(s.remainingMs, 60);
    const view = camera.step({ positions: s.positions, leader, found: null, candidates: s.top10, finalStretch: stretch, k: courseK(60) }, DT, false);
    const seen = s.positions.map((p, l) => roadPoint(p, l, view)).filter(({ x }) => x >= 0 && x <= 1280);
    lowest = Math.min(lowest, seen.length);
    if (at.length === POINTS.length || s.positions[leader]! < POINTS[at.length]!) continue;
    const hit = seen.filter((a, i) => seen.some((b, j) => i !== j && Math.max(0, FIGURE.w - Math.abs(a.x - b.x)) * Math.max(0, FIGURE.h - Math.abs(a.y - b.y)) > 0.5 * FIGURE.w * FIGURE.h));
    at.push({ crowding: (100 * hit.length) / seen.length, inView: seen.length, gap: view.gap });
  }
}

describe('crowding on the road (AC-FE-04, NFR-181, NFR-182)', () => {
  it('60 s, 200 runners, seeds 1 to 3: crowding ≤ 65% on average and ≤ 75% at each point; at least 190 in view at each', () => {
    const races = [1, 2, 3].map(race);
    for (const [i, r] of races.entries()) console.log(`seed ${i + 1}: ${r.at.map((a, j) => `${POINTS[j]! * 100}% ${a.crowding.toFixed(0)}% crowded, ${a.inView} in view, gap ${a.gap.toFixed(2)}`).join(' | ')} | lowest in the race ${r.lowest}`);
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const byPoint = POINTS.map((_, j) => mean(races.map((r) => r.at[j]!.crowding)));
    console.log(`crowding by point ${byPoint.map((x) => x.toFixed(1)).join(', ')}; mean ${mean(byPoint).toFixed(1)}; lowest in view ${Math.min(...races.map((r) => r.lowest))}`);
    expect(mean(byPoint)).toBeLessThanOrEqual(65);
    for (const [j, x] of byPoint.entries()) expect(x, `${POINTS[j]}`).toBeLessThanOrEqual(75);
    for (const r of races) for (const a of r.at) expect(a.inView).toBeGreaterThanOrEqual(190);
  });
});
