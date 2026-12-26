// WI-20261225-03 AC-FE-05 (FR-363, FR-364, FR-374): the road's camera and the finish, on the real engine at 60 s with 200
// runners, and the design spec's HUD plates against every row and depth.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { finalStretchDue } from '../app/flow';
import { createGame, type Role, type Snapshot } from '../engine';
import { courseK, PAN_MS } from './camera';
import { candidates, rankOrder, type Box } from './draw';
import { pose } from './pose';
import { FIGURE, lineX, RoadCamera, roadPoint, ROAD, type RoadView } from './road';
import { layoutTags } from './tags';

const W = 1280;
const DT = 1000 / 60;
const ROLES = (roster as { roles: Role[] }).roles;
/** The share of the width along the road, before the slant of the row. */
const share = (pos: number, v: RoadView) => v.at + ((Math.min(1, pos) - v.center) * v.gap) / v.span;

interface Frame { snap: Snapshot; view: RoadView; found: number | null; sinceFind: number }
/** Races to the end of the finish; `find` names the lane to follow from a time on (ms after GO), or null for the leader. */
function race(seed: number, each: (f: Frame) => void, find: (ms: number, s: Snapshot, was: number | null) => number | null = () => null, reduced = false): void {
  const game = createGame(ROLES);
  game.confirmSetup({ names: Array.from({ length: 200 }, (_, i) => `N${i}`), clockSeconds: 60, seed });
  game.revealDone();
  game.startRace(0);
  const camera = new RoadCamera();
  let stretch = false;
  let go = 0;
  let found: number | null = null;
  let since = 1e9;
  for (let t = DT; t < 80_000; t += DT) {
    game.advance(t);
    const snap = game.snapshot();
    if (snap.state === 'START_COUNTDOWN') continue;
    go ||= t;
    stretch ||= finalStretchDue(snap.remainingMs, 60);
    const next = find(t - go, snap, found);
    since = next === found ? since + DT : 0;
    found = next;
    const view = camera.step({ positions: snap.positions, leader: snap.top10[0]!, found, candidates: candidates('RACING', rankOrder(snap.top10, snap.positions), found), finalStretch: stretch, k: courseK(60) }, DT, reduced);
    each({ snap, view, found, sinceFind: since });
    if (snap.state !== 'RACING') return;
  }
}

describe('the camera along the course (AC-FE-05, FR-363, FR-374)', () => {
  it.each([1, 2, 3])('seed %i: the leader at 60 to 70% of the width until 85% of the course, then easing to 50% at the line, never a jump', (seed) => {
    let last: number | null = null;
    let lineSeen = false;
    race(seed, ({ snap, view }) => {
      const p = snap.positions[snap.top10[0]!]!;
      const s = share(p, view);
      if (p < 0.85) expect(s).toBeGreaterThanOrEqual(0.6), expect(s).toBeLessThanOrEqual(0.7);
      else expect(s).toBeGreaterThanOrEqual(0.5 - 1e-9), expect(s).toBeLessThanOrEqual(0.7);
      if (last !== null) expect(Math.abs(s - last)).toBeLessThan(0.01);
      last = s;
      if (p >= 1) {
        lineSeen = true;
        expect(share(1, view)).toBeCloseTo(0.5, 6);
      }
    });
    expect(lineSeen).toBe(true);
  });

  it.each([1, 2, 3])('seed %i: the gap factor rises by at most 0.2 a second, stays from 1 to 2, and everyone is drawn in the true order', (seed) => {
    let last: RoadView | null = null;
    race(seed, ({ snap, view }) => {
      expect(view.gap).toBeGreaterThanOrEqual(1);
      expect(view.gap).toBeLessThanOrEqual(2);
      if (last) expect(view.gap - last.gap).toBeLessThanOrEqual((0.2 * DT) / 1000 + 1e-9);
      last = view;
      const order = snap.positions.map((_, l) => l).sort((a, b) => snap.positions[a]! - snap.positions[b]!);
      const along = order.map((l) => roadPoint(snap.positions[l]!, l, view).x + slant(l));
      expect(along.every((x, i) => i === 0 || x >= along[i - 1]! - 1e-6)).toBe(true);
    });
  });

  it('a found runner comes to 50% within the camera move with gap factor 1, and is kept until it finishes, also after the leader has', () => {
    let afterLeader = 0;
    let held = 0;
    race(2, ({ snap, view, found, sinceFind }) => {
      if (found === null || sinceFind < PAN_MS) return;
      const p = snap.positions[found]!;
      expect(share(p, view)).toBeGreaterThanOrEqual(0.4);
      expect(share(p, view)).toBeLessThanOrEqual(0.6);
      expect(view.gap).toBe(1);
      if (snap.positions[snap.top10[0]!]! >= 1 && p < 1) afterLeader++;
      if (p >= 1) held++, expect(view.center).toBe(1), expect(share(1, view)).toBeCloseTo(0.5, 6);
    }, (ms, s, was) => (ms < 10_000 ? null : (was ?? rankOrder(s.top10, s.positions)[99]!)));
    expect(afterLeader).toBeGreaterThan(30);
    expect(held).toBeGreaterThan(0);
  });

  it('back to the leader: 60 to 70% again after the move, the gap factor rising from 1; reduced motion cuts at once', () => {
    const find = (ms: number, s: Snapshot, was: number | null) => (ms < 8000 || ms > 12_000 ? null : (was ?? rankOrder(s.top10, s.positions)[150]!));
    let rising = 0;
    race(1, ({ snap, view, found, sinceFind }) => {
      if (found !== null || sinceFind < PAN_MS || sinceFind > 3000) return;
      const s = share(snap.positions[snap.top10[0]!]!, view);
      expect(s).toBeGreaterThanOrEqual(0.6);
      expect(s).toBeLessThanOrEqual(0.7);
      if (view.gap > 1 && view.gap < 2) rising++;
    }, find);
    expect(rising).toBeGreaterThan(60);
    race(1, ({ snap, view, found, sinceFind }) => {
      if (sinceFind > 0 || snap.state !== 'RACING') return;
      expect(share(snap.positions[found ?? snap.top10[0]!]!, view)).toBeCloseTo(found === null ? 0.66 : 0.5, 6);
    }, find, true);
  });
});

const slant = (lane: number) => 0.66 * W - lineX(0.5, lane, { center: 0.5, span: 0.15, at: 0.66, gap: 1 });

describe('the finish (AC-FE-05, FR-364)', () => {
  it.each([1, 2, 3])('seed %i: every runner is on the line within one frame of crossing, runs on, and stops within 15%% of the width', (seed) => {
    const crossed = new Map<number, number>();
    let before: number[] = [];
    let early = 0; // drawn on or past the line before crossing, or short of it after: one expect, not one a runner a frame
    race(seed, ({ snap, view }) => {
      for (const [l, p] of snap.positions.entries()) {
        const off = roadPoint(p, l, view).x - lineX(1, l, view);
        if ((snap.crossedAtMs[l] === null) !== off < 0) early++;
        if (snap.crossedAtMs[l] !== null) {
          expect(off).toBeLessThanOrEqual(0.15 * W);
          if (!crossed.has(l)) {
            crossed.set(l, off);
            // no further past the line than it ran in this frame
            expect(off).toBeLessThanOrEqual(((p - before[l]!) * W * view.gap) / view.span + 1e-6);
          }
        }
      }
      before = snap.positions;
    });
    expect(early).toBe(0);
    expect(crossed.size).toBeGreaterThan(5);
  });

  it('a finisher has all but stopped 3 s after crossing', () => {
    const v: RoadView = { center: 1, at: 0.5, span: 0.105, gap: 1.4 };
    const at = (s: number) => roadPoint(1 + s / 60, 7, v).x; // about base speed at 60 s
    expect(at(1) - at(0)).toBeGreaterThan(50);
    expect(at(3.5) - at(3)).toBeLessThan(8);
  });
});

/** The design spec's HUD table and today's places of the controls it keeps, stage px (measured on main, both languages). */
const PLATES: Record<string, Box> = {
  'title and clock, grown in the final stretch': { x0: 0, y0: 0, x1: 320, y1: 64 },
  'status and place name': { x0: 330, y0: 6, x1: 500, y1: 42 },
  'stop, sound and language': { x0: 963, y0: 0, x1: 1269, y1: 48 },
  'Top 10': { x0: 1053, y0: 52, x1: 1269, y1: 319 },
  'lead message': { x0: 250, y0: 622, x1: 520, y1: 662 },
  'find and follow': { x0: 16, y0: 632, x1: 236, y1: 716 },
  'progress bar and percent': { x0: 236, y0: 664, x1: 1104, y1: 716 },
  'number of runners': { x0: 1110, y0: 688, x1: 1270, y1: 708 },
};
/** The whole figure in its highest and lowest pose of every state, `size` times 54 px. */
const figure = (foot: { x: number; y: number }, size: number): Box => {
  let up = 0;
  let side = 0;
  for (const a of ['run', 'idle', 'victory', 'defeat'] as const)
    for (let i = 0; i <= 60; i++) {
      const p = pose(a, i / 60, false);
      up = Math.max(up, p.lift + 1 + p.stretch - p.squash);
      side = Math.max(side, Math.sin((Math.abs(p.lean) * Math.PI) / 180));
    }
  const h = FIGURE.h * size;
  return { x0: foot.x - (FIGURE.w * size) / 2 - side * h, y0: foot.y - up * h, x1: foot.x + (FIGURE.w * size) / 2 + side * h, y1: foot.y };
};
const meets = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const covering = (b: Box) => Object.entries(PLATES).filter(([, p]) => meets(b, p)).map(([k]) => k);
/** Lanes 0 to 79 hold each of the 5 rows' 16 depths once. */
const places = Array.from({ length: 5 * ROAD.depths }, (_, l) => l);

describe('nothing of the HUD covers a runner that matters (AC-FE-05)', () => {
  const view = (at: number): RoadView => ({ center: 0.5, span: 0.15, at, gap: 1 });

  it('a followed leader from 66% to 50%, and through the camera moves at 60 to 70%', () => {
    for (const l of places) for (let at = 0.5; at <= 0.7; at += 0.01) expect(covering(figure(roadPoint(0.5, l, view(at)), 1)), `lane ${l} at ${at.toFixed(2)}`).toEqual([]);
  });
  it('a followed found runner at 50%, twice the size', () => {
    for (const l of places) expect(covering(figure(roadPoint(0.5, l, view(0.5)), 2)), `lane ${l}`).toEqual([]);
  });
  it('a finisher in view while the leader is followed, from the line to where it stops', () => {
    const v: RoadView = { center: 1, at: 0.5, span: 0.105, gap: 2 };
    for (const l of places) for (let p = 1; p < 1.2; p += 0.002) expect(covering(figure(roadPoint(p, l, v), 1)), `lane ${l} at ${p}`).toEqual([]);
  });

  it('tags move clear of the Top 10 as today: no shown tag sits under it', () => {
    const board = PLATES['Top 10']!;
    race(3, ({ snap, view: v }) => {
      if (snap.state !== 'RACING' || Math.round(snap.remainingMs / DT) % 30) return;
      const figures = snap.positions.map((p, lane) => ({ lane, box: figure(roadPoint(p, lane, v), 1) }));
      const tags = layoutTags({ figures, order: rankOrder(snap.top10, snap.positions), leader: snap.top10[0]!, followed: snap.top10[0]!, size: () => ({ w: 90, h: 18 }), area: { x0: 0, y0: 48, x1: W, y1: 656 }, avoid: [board] });
      for (const t of tags) if (!t.hidden) expect(meets({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.h }, board)).toBe(false);
      expect(tags.filter((t) => t.kind === 'both' && !t.hidden)).toHaveLength(1);
    });
  });
});
