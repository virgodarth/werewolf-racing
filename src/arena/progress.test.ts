import { describe, expect, it } from 'vitest';
import { planProgress } from './progress';

const view = { center: 0.5, span: 0.1 };

describe('progress bar (AC-FE-12 a, b)', () => {
  it('AC-FE-12 a: one tick per runner at its distance, capped at the finish; leader diamond and a whole percentage capped at 100', () => {
    const p = planProgress({ state: 'RACING', positions: [0.2, 1.07, 0.555], top10: [1, 2, 0] }, null, view, null);
    expect(p.ticks).toEqual([0.2, 1, 0.555]);
    expect(p.leader).toEqual({ lane: 1, at: 1 });
    expect(p.leaderPct).toBe(100);
    expect(planProgress({ state: 'RACING', positions: [0.2, 0.555], top10: [1, 0] }, null, view, null).leaderPct).toBe(55);
    expect(p.count).toBe(3);
  });

  it('AC-FE-12 a: the followed triangle, the camera window and a found runner\'s pin', () => {
    const p = planProgress({ state: 'RACING', positions: [0.2, 0.6, 0.5], top10: [1, 2, 0] }, 2, view, 0);
    expect(p.followed).toEqual({ lane: 2, at: 0.5 });
    expect(p.window.start).toBeCloseTo(0.46, 9);
    expect(p.window.end).toBeCloseTo(0.56, 9);
    expect(p.pin).toEqual({ lane: 0, at: 0.2 });
    // the leader followed: no separate triangle
    expect(planProgress({ state: 'RACING', positions: [0.2, 0.6], top10: [1, 0] }, 1, view, null).followed).toBeNull();
  });

  it('AC-FE-12 b: no leader marker or percentage on the start line and in the countdown', () => {
    for (const state of ['READY', 'START_COUNTDOWN'] as const) {
      const p = planProgress({ state, positions: [0, 0, 0], top10: [0, 1, 2] }, null, { center: 0, span: 0.05 }, null);
      expect(p.leader).toBeNull();
      expect(p.leaderPct).toBeNull();
      expect(p.window.start).toBe(0);
    }
  });
});
