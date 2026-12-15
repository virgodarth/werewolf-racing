import { describe, expect, it } from 'vitest';
import { boardRows, changedSlots, FADE_FROM, LeadAnnouncer, SlotFades } from './board';
import overlaySource from './overlay.ts?raw';

const participants = Array.from({ length: 30 }, (_, l) => ({ lane: l }));

describe('the one ranked list (AC-FE-12 b, e)', () => {
  it('AC-FE-12 b: in READY and START_COUNTDOWN the start line lists lanes 0 to 9, unranked', () => {
    for (const state of ['READY', 'START_COUNTDOWN'] as const) {
      expect(boardRows({ state, top10: [29, 28], participants })).toEqual({ mode: 'start', lanes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
    }
    expect(boardRows({ state: 'READY', top10: [], participants: participants.slice(0, 3) }).lanes).toEqual([0, 1, 2]);
  });

  it('AC-FE-12 b: from GO the engine top 10, ranked; at FINISHED the first 10 rankings', () => {
    const top10 = [5, 4, 3, 2, 1, 0, 9, 8, 7, 6];
    expect(boardRows({ state: 'RACING', top10, participants })).toEqual({ mode: 'top10', lanes: top10 });
    const rankings = Array.from({ length: 30 }, (_, i) => ({ lane: 29 - i }));
    expect(boardRows({ state: 'FINISHED', top10, participants, rankings }).lanes).toEqual(rankings.slice(0, 10).map((r) => r.lane));
  });

  it('AC-FE-12 e (RV-FE-S3-02): exactly one list: the overlay keeps one list element and swaps it, never adds a second', () => {
    // a new list replaces the old one in place; the field starts as the one list
    expect(overlaySource.match(/'leaderboard-list'/g)).toHaveLength(2);
    expect(overlaySource).toMatch(/this\.board\.replaceWith\(list\);\s*this\.board = list;/);
    expect(overlaySource.match(/append\([^)]*this\.board\b/g) ?? []).toHaveLength(1);
    // and the mode follows the state: the unranked start list only before GO
    expect(boardRows({ state: 'READY', top10: [], participants }).mode).toBe('start');
    expect(boardRows({ state: 'RACING', top10: [], participants }).mode).toBe('top10');
    expect(boardRows({ state: 'FINISHED', top10: [], participants }).mode).toBe('top10');
  });

  it('RV-FE2-03: a slot fades from 0.5 when its name changes, but a second change within 500 ms swaps at once', () => {
    expect(FADE_FROM).toBe(0.5);
    const f = new SlotFades();
    expect(f.change(3, 1000)).toBe(true); // first change: crossfade
    expect(f.change(3, 1300)).toBe(false); // 300 ms later: no new fade
    expect(f.change(3, 1700)).toBe(false); // still churning: 400 ms after the last change
    expect(f.change(3, 2300)).toBe(true); // quiet for 600 ms: fades again
    expect(f.change(4, 2300)).toBe(true); // other slots are independent
    f.reset();
    expect(f.change(3, 2400)).toBe(true);
  });

  it('AC-FE-12 c (amended 2026-12-11, handoff row 41, "Fixed rows, crossfade"): only the slots whose runner changed crossfade; no row moves', () => {
    expect(changedSlots([1, 2, 3], [2, 1, 3])).toEqual([0, 1]);
    expect(changedSlots([1, 2, 3], [1, 2, 3])).toEqual([]);
    expect(changedSlots([1, 2, 3], [4, 1, 2])).toEqual([0, 1, 2]);
    expect(changedSlots([1, 2], [1, 2, 3])).toEqual([2]); // a new slot fades in
    expect(overlaySource).not.toMatch(/translateY/); // V-01: nothing slides, so two ranks never overlap
  });
});

describe('lead changes (AC-FE-12 d, A-157, A-202)', () => {
  const frames = (a: LeadAnnouncer, leaders: [number, number][], winner = false) =>
    leaders.map(([at, lane]) => a.frame({ state: 'RACING', leader: lane, now: at, winnerRecorded: winner }));

  it('announces a new leader, at most once every 3 s, never in the first 2 s of RACING', () => {
    const a = new LeadAnnouncer();
    // RACING starts at 1000; the lead changes at 2500 (inside the first 2 s), 3200, 4000 and 6300
    expect(frames(a, [[1000, 5], [2500, 6], [3200, 7], [4000, 8], [6300, 9]])).toEqual([null, null, 7, null, 9]);
  });

  it('the leader at the end of a quiet spell is announced once the 3 s have passed', () => {
    const a = new LeadAnnouncer();
    expect(frames(a, [[0, 1], [2100, 2], [2500, 3], [5100, 3], [5200, 3]])).toEqual([null, 2, null, 3, null]);
  });

  it('never after the winner is recorded, and never outside RACING', () => {
    const a = new LeadAnnouncer();
    expect(frames(a, [[0, 1], [3000, 2]], true)).toEqual([null, null]);
    expect(new LeadAnnouncer().frame({ state: 'READY', leader: 1, now: 0, winnerRecorded: false })).toBeNull();
  });

  it('a new race starts afresh', () => {
    const a = new LeadAnnouncer();
    frames(a, [[0, 1], [3000, 2]]);
    a.reset();
    expect(frames(a, [[10_000, 4], [11_000, 5]])).toEqual([null, null]);
  });
});
