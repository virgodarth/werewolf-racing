import { describe, expect, it, vi } from 'vitest';
import type { Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { placeRows, resultRows, standingRows, timeText } = await import('./results-text');

const people = ['An', 'Bình', 'Chi', 'Dũng', 'Em'].map((name, lane) => ({ lane, name, roleId: `V00${lane + 1}` }));
const base = { state: 'WINNER_CELEBRATION', seed: 1, clockSeconds: 30, remainingMs: 0, participants: people, positions: [1.1, 1.02, 0.9, 1.05, 0.4], top10: [], crossedAtMs: [null, null, null, null, null], finishedCount: 3, lastRaceStopped: false } as Snapshot;

describe('timeText (Q-11)', () => {
  it('two decimals, comma in VI and point in EN', () => {
    expect(timeText(54_213, 'vi')).toBe('54,21');
    expect(timeText(54_213, 'en')).toBe('54.21');
    expect(timeText(30_000, 'vi')).toBe('30,00');
  });
});

describe('placeRows (AC-FE-22 a)', () => {
  it('a crossing shows its time; a random pick shows its pool', () => {
    const snap = { ...base, places: [{ place: 1, lane: 3, method: 'finish', atMs: 27_450 }, { place: 2, lane: 1, method: 'timeout', atMs: 30_000, pool: 4 }] } as Snapshot;
    const rows = placeRows(snap, 'vi');
    expect(rows.map((r) => [r.place, r.name, r.detail, r.random])).toEqual([
      [1, 'Dũng', '27,45 giây', false],
      [2, 'Bình', 'Chọn ngẫu nhiên, cơ hội như nhau trong 4 người chưa có hạng', true],
    ]);
    expect(placeRows(snap, 'en', false)[1]!.detail).toBe('Picked at random');
  });
});

describe('resultRows (AC-FE-22 c, A-163)', () => {
  it('ranks in the engine order; DNF reads "Chưa về đích" with no time', () => {
    const snap = {
      ...base,
      rankings: [
        { lane: 0, position: 1.1, crossedAtMs: 25_000, place: 1, method: 'finish', dnf: false },
        { lane: 3, position: 1.05, crossedAtMs: 26_000, place: 2, method: 'finish', dnf: false },
        { lane: 1, position: 1.02, crossedAtMs: 27_010, place: 3, method: 'finish', dnf: false },
        { lane: 2, position: 0.9, crossedAtMs: null, dnf: true },
        { lane: 4, position: 0.4, crossedAtMs: null, dnf: true },
      ],
    } as Snapshot;
    expect(resultRows(snap, 'vi').map((r) => `${r.rank} ${r.name} ${r.detail} ${r.kind}`)).toEqual([
      '1 An 25,00 giây time',
      '2 Dũng 26,00 giây time',
      '3 Bình 27,01 giây time',
      '4 Chi Chưa về đích dnf',
      '5 Em Chưa về đích dnf',
    ]);
  });
});

describe('standingRows (AC-FE-23 c, A-142)', () => {
  it('by distance, as a whole percentage capped at 100, lane breaks ties', () => {
    const snap = { ...base, positions: [0.5, 0.731, 0.5, 1.2, 0] } as Snapshot;
    expect(standingRows(snap).map((r) => `${r.name} ${r.pct}`)).toEqual(['Dũng 100%', 'Bình 73%', 'An 50%', 'Chi 50%', 'Em 0%']);
  });
});
