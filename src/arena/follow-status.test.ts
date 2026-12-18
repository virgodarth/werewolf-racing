import { describe, expect, it, vi } from 'vitest';

vi.mock('./arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { timeText: resultsTimeText } = await import('../app/results-text');
import { followOutcome, followParts, followStatus, ordinal, timeText } from './follow-status';
import { arenaStrings } from './strings';

const racing = (crossedAtMs: (number | null)[]) => ({ state: 'RACING' as const, crossedAtMs, places: undefined });

describe('the followed runner\'s finish (AC-FE-12)', () => {
  it('finish a: "Đang theo dõi {n}" while running; once crossed, the place k by time then lane and t by timeText', () => {
    expect(followStatus(racing([null, null, null]), 1, 'vi')).toBe('Đang theo dõi 2');
    expect(followOutcome(racing([null, null, null]), 1, 'vi')).toBeNull();
    const snap = racing([20_500, 18_250, 20_500, null]);
    expect(followStatus(snap, 0, 'vi')).toBe('Đang theo dõi 1 · Về đích thứ 2 · 20,50 giây');
    expect(followStatus(snap, 2, 'vi')).toBe('Đang theo dõi 3 · Về đích thứ 3 · 20,50 giây'); // a tie: lane order
    expect(followStatus(snap, 1, 'en')).toBe('Following 2 · Finished 1st · 18.25 s');
  });

  it('RV-FE-S4-01 ruling: on an exact tie the engine\'s place from the snapshot wins; lane order only without one', () => {
    const fin = {
      state: 'FINISHED' as const,
      crossedAtMs: [20_500, 20_500, null],
      places: [
        { place: 1, lane: 1, method: 'finish' as const, atMs: 20_500 },
        { place: 2, lane: 0, method: 'finish' as const, atMs: 20_500 },
      ],
    };
    expect(followOutcome(fin, 1, 'en')).toBe('Finished 1st · 20.50 s'); // lane order alone would say 2nd
    expect(followOutcome(fin, 0, 'en')).toBe('Finished 2nd · 20.50 s');
    expect(followOutcome(racing([20_500, 20_500]), 1, 'en')).toBe('Finished 2nd · 20.50 s'); // no places yet: lane order
  });

  it('RV-FE2-02: from FINISHED the place is the runner\'s row in rankings, as Final results prints it, ties across place 3 included', () => {
    const row = (lane: number, crossedAtMs: number) => ({ lane, position: 1, crossedAtMs, dnf: false, roleId: 'V001' });
    const fin = {
      state: 'FINISHED' as const,
      crossedAtMs: [9_000, 10_000, 11_000, 11_000],
      places: [
        { place: 1, lane: 0, method: 'finish' as const, atMs: 9_000 },
        { place: 2, lane: 1, method: 'finish' as const, atMs: 10_000 },
        { place: 3, lane: 3, method: 'finish' as const, atMs: 11_000 },
      ],
      rankings: [row(0, 9_000), row(1, 10_000), row(3, 11_000), row(2, 11_000)],
    };
    expect(followOutcome(fin, 3, 'en')).toBe('Finished 3rd · 11.00 s');
    expect(followOutcome(fin, 2, 'en')).toBe('Finished 4th · 11.00 s'); // lane order alone would say 3rd
  });

  it('decision 39: following the leader shows "{n}" (after the triangle) while it runs, then the outcome', () => {
    expect(followParts(racing([null, null, null, null]), 3, true, 'vi')).toEqual({ head: '4', out: null });
    expect(followStatus(racing([null, null, null, 9_000]), 3, 'en', true)).toBe('4 · Finished 1st · 9.00 s');
    expect(followParts(racing([null, null]), 1, false, 'en')).toEqual({ head: 'Following 2', out: null });
  });

  it('finish a: English ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111, 200].map((k) => `${k}${ordinal(k)}`)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th', '200th']);
  });

  it('finish c: time ran out first: "Chưa về đích"; a place filled by random pick: "Hạng {p} · Chọn ngẫu nhiên" (the results\' picked string)', () => {
    const fin = {
      state: 'FINISHED' as const,
      crossedAtMs: [null, 12_000, null, null],
      places: [
        { place: 1, lane: 1, method: 'finish' as const, atMs: 12_000 },
        { place: 2, lane: 3, method: 'timeout' as const, atMs: null, pool: 3 },
      ],
    };
    expect(followStatus(fin, 0, 'vi')).toBe('Đang theo dõi 1 · Chưa về đích');
    expect(followStatus(fin, 0, 'en')).toBe('Following 1 · Did not finish');
    expect(followStatus(fin, 3, 'vi')).toBe(`Đang theo dõi 4 · Hạng 2 · ${arenaStrings.vi.picked}`);
    expect(followStatus(fin, 3, 'en')).toBe('Following 4 · Place 2 · Picked at random');
    expect(followOutcome(fin, 1, 'vi')).toBe('Về đích thứ 1 · 12,00 giây');
  });

  it('finish e: the time is Final results\' own timeText (one function)', () => {
    expect(resultsTimeText).toBe(timeText);
    expect([timeText(20_504, 'vi'), timeText(20_504, 'en')]).toEqual(['20,50', '20.50']);
  });
});
