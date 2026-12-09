import { describe, expect, it, vi } from 'vitest';
import type { Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { winnerText } = await import('./winner-text');

const base = {
  state: 'WINNER_CELEBRATION',
  seed: 1,
  clockSeconds: 60,
  remainingMs: 0,
  positions: [],
  top10: [],
  lastRaceStopped: false,
  participants: [
    { lane: 0, name: 'Thu Hà', roleId: 'V001' },
    { lane: 1, name: 'Linh', roleId: 'W001' },
    { lane: 2, name: 'Bảo', roleId: 'V002' },
  ],
} as const;

const finish = {
  ...base,
  winner: { lane: 1, method: 'finish', atMs: 47_216 },
  rankings: [
    { lane: 1, position: 1.004, crossedAtMs: 47_216, method: 'finish' },
    { lane: 0, position: 1.0001, crossedAtMs: 47_540 },
    { lane: 2, position: 0.97, crossedAtMs: null },
  ],
} as unknown as Snapshot;

const timeout = {
  ...base,
  winner: { lane: 2, method: 'timeout', atMs: 22_000 },
  rankings: [
    { lane: 2, position: 0.61, crossedAtMs: null, method: 'timeout' },
    { lane: 0, position: 0.9, crossedAtMs: null },
    { lane: 1, position: 0.8, crossedAtMs: null },
  ],
} as unknown as Snapshot;

describe('winnerText (AC-FE-07 a, c)', () => {
  it('a finish: the time with a point in EN and a comma in VI', () => {
    expect(winnerText(finish, 'en').method).toBe('First over the line after 47.2 s');
    expect(winnerText(finish, 'vi').method).toBe('Về đích đầu tiên sau 47,2 giây');
  });

  it('a finish: rows in the engine order, with each crossing time', () => {
    expect(winnerText(finish, 'vi').rows).toEqual([
      { rank: 1, lane: 1, name: 'Linh', time: '47,2 giây', picked: false },
      { rank: 2, lane: 0, name: 'Thu Hà', time: '47,5 giây', picked: false },
      { rank: 3, lane: 2, name: 'Bảo', time: null, picked: false },
    ]);
  });

  it('a timeout pick: the method line names the field, and the winner is first and tagged', () => {
    const t = winnerText(timeout, 'en');
    expect(t.method).toBe('Time ran out. Picked at random from all 3 runners.');
    expect(winnerText(timeout, 'vi').method).toBe('Hết giờ. Chọn ngẫu nhiên 1 trong 3 người chạy.');
    expect(t.rows[0]).toEqual({ rank: 1, lane: 2, name: 'Bảo', time: null, picked: true });
    expect(t.rows.slice(1).every((r) => !r.picked)).toBe(true);
  });
});
