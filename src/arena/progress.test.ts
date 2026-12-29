import { describe, expect, it } from 'vitest';
import { barLabelLefts, barName, planProgress, LEADER_CLEAR_FLAG, LEADER_CLEAR_START } from './progress';
import { arenaStrings } from './strings';

const view = { center: 0.5, span: 0.1 };

describe('progress bar (AC-FE-12 a, b)', () => {
  it('AC-FE-12 a: one tick per runner at its distance, capped at the finish; leader diamond and a whole percentage capped at 100', () => {
    const p = planProgress({ state: 'RACING', positions: [0.2, 1.07, 0.555], top10: [1, 2, 0] }, null, view);
    expect(p.ticks).toEqual([0.2, 1, 0.555]);
    expect(p.leader).toEqual({ lane: 1, at: 1 });
    expect(p.leaderPct).toBe(100);
    expect(planProgress({ state: 'RACING', positions: [0.2, 0.555], top10: [1, 0] }, null, view).leaderPct).toBe(55);
    expect(p.count).toBe(3);
  });

  it('bar b (A-382: the pin is gone, FR-102): the followed triangle and the camera window', () => {
    const p = planProgress({ state: 'RACING', positions: [0.2, 0.6, 0.5], top10: [1, 2, 0] }, 2, view);
    expect(p.followed).toEqual({ lane: 2, at: 0.5 });
    expect(p.combined).toBe(false);
    expect(p.window.start).toBeCloseTo(0.46, 9);
    expect(p.window.end).toBeCloseTo(0.56, 9);
    expect('pin' in p).toBe(false);
    // bar a: the leader followed: no separate triangle, one combined label above
    const both = planProgress({ state: 'RACING', positions: [0.2, 0.6], top10: [1, 0] }, 1, view);
    expect([both.followed, both.combined]).toEqual([null, true]);
  });

  it('WI-20261227-01 AC-FE-01, FR-423: with the leader at 65% the window marks the track the scenery shows; the ticks stay true', () => {
    const p = planProgress({ state: 'RACING', positions: [0.2, 0.5], top10: [1, 0] }, null, { ...view, at: 0.65 });
    expect(p.window.start).toBeCloseTo(0.435, 9);
    expect(p.window.end).toBeCloseTo(0.535, 9);
    expect([p.ticks, p.leader]).toEqual([[0.2, 0.5], { lane: 1, at: 0.5 }]);
  });

  it('bar: a runner followed on the start line has its triangle; no crown there', () => {
    const p = planProgress({ state: 'READY', positions: [0, 0, 0], top10: [0, 1, 2] }, 0, { center: 0, span: 0.05 });
    expect([p.leader, p.followed, p.combined]).toEqual([null, { lane: 0, at: 0 }, false]);
  });

  it('bar d: the bar\'s accessible name includes the leader, the count, "Nửa đường 50%" and "Đích 100%"', () => {
    const p = planProgress({ state: 'RACING', positions: Array.from({ length: 200 }, (_, l) => (l === 9 ? 0.505 : 0.1)), top10: [9] }, 9, view);
    expect(barName(p, arenaStrings.vi)).toBe('Dẫn đầu: người chạy 10, 50%, 200 người tham gia, Nửa đường 50%, Đích 100%');
    const f = planProgress({ state: 'RACING', positions: [0.3, 0.6], top10: [1, 0] }, 0, view);
    expect(barName(f, arenaStrings.en)).toBe('Leader: runner 2, 60%, Following 1, 2 participants, Halfway 50%, Finish 100%');
  });

  it('AC-FE-12 b: no leader marker or percentage on the start line and in the countdown', () => {
    for (const state of ['READY', 'START_COUNTDOWN'] as const) {
      const p = planProgress({ state, positions: [0, 0, 0], top10: [0, 1, 2] }, null, { center: 0, span: 0.05 });
      expect(p.leader).toBeNull();
      expect(p.leaderPct).toBeNull();
      expect(p.window.start).toBe(0);
    }
  });
});

describe('V-03 (AC-FE-12 a): the leader and followed labels never stack into one reading', () => {
  const bar = { x0: 470, x1: 1240 };
  const span = (left: number, w: number) => [left, left + w] as const;
  it('equal positions: the two labels sit on opposite sides of the shared marker, each touching it, never over each other', () => {
    for (const x of [480, 700, 1000, 1235]) {
      const l = barLabelLefts({ ...bar, leaderX: x, leaderW: 70, pinX: x, pinW: 110 });
      const [l0, l1] = span(l.leader!, 70);
      const [p0, p1] = span(l.pin!, 110);
      expect(l1 <= p0 || p1 <= l0).toBe(true); // no horizontal overlap
      for (const [a, b] of [[l0, l1], [p0, p1]] as const) {
        expect(a).toBeGreaterThanOrEqual(bar.x0 - 1e-9);
        expect(b).toBeLessThanOrEqual(bar.x1 + 1e-9);
      }
      // each next to its own marker: the edge facing the marker is within 8 px of it (at either end of the bar, where one
      // side has no room, the leader's touches it and the pin's sits beside the leader's)
      // (at the finish the leader's label also stops short of the flag, RV-UX-Sc-04)
      expect(Math.min(Math.abs(l1 - x), Math.abs(l0 - x))).toBeLessThanOrEqual(x > 1200 ? LEADER_CLEAR_FLAG : 8);
      if (x >= 700 && x <= 1000) expect(Math.min(Math.abs(p1 - x), Math.abs(p0 - x))).toBeLessThanOrEqual(8);
    }
  });
  it('RV-UX-Sc-04, Sc-05: the leader label clears the finish flag at 100% and the count at 0%, alone or with the pin', () => {
    for (const pin of [null, 600]) {
      const end = barLabelLefts({ ...bar, leaderX: bar.x1, leaderW: 70, pinX: pin, pinW: pin === null ? 0 : 110 });
      expect(end.leader! + 70).toBeLessThanOrEqual(bar.x1 - LEADER_CLEAR_FLAG);
      const start = barLabelLefts({ ...bar, leaderX: bar.x0, leaderW: 70, pinX: pin, pinW: pin === null ? 0 : 110 });
      expect(start.leader!).toBeGreaterThanOrEqual(bar.x0 + LEADER_CLEAR_START);
    }
    expect([LEADER_CLEAR_START, LEADER_CLEAR_FLAG]).toEqual([8, 15]);
  });
  it('apart: the leader label centres on its marker and the pin starts at its own', () => {
    const l = barLabelLefts({ ...bar, leaderX: 1000, leaderW: 70, pinX: 600, pinW: 110 });
    expect(l.leader).toBe(965);
    expect(l.pin).toBe(600);
  });
});

describe('RV-FE2-05: bar labels cost no layout read per frame', () => {
  it('placeBarLabels reads widths through the per-text cache only', async () => {
    const src = (await import('./overlay.ts?raw')).default as string;
    const body = src.slice(src.indexOf('private placeBarLabels'), src.indexOf('\n  }\n', src.indexOf('private placeBarLabels')));
    expect(body).not.toMatch(/offsetWidth/);
    expect(body).toMatch(/this\.labelWidth\(this\.leaderPct\)/);
  });
});
