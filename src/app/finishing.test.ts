// Finishing decisions with no DOM (AC-FE-21 a, c, d; AC-FE-22 a; A-203, A-206, Q-17).
import { describe, expect, it, vi } from 'vitest';
import type { Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { finishingChrome, skippable } = await import('./screens/arena');
const { verificationVariant } = await import('./results-text');

const runners = (n: number) => Array.from({ length: n }, (_, lane) => ({ lane, name: `R${lane}`, roleId: 'V001' }));
const snap = (n: number, finishedCount: number, state: Snapshot['state'] = 'RACING') => ({ state, finishedCount, participants: runners(n) });

describe('finishingChrome (AC-FE-21 a, d)', () => {
  it('no winner recorded (nobody crossed, including a race ended at T): no card and no count', () => {
    expect(finishingChrome({ winner: undefined })).toEqual({ card: false, count: false });
  });
  it('a winner: card and count', () => {
    expect(finishingChrome({ winner: { lane: 0, method: 'finish', atMs: 1 } })).toEqual({ card: true, count: true });
  });
});

describe('skippable (AC-FE-21 c, A-206, Q-17)', () => {
  it('offered once P are across and some runner still runs', () => {
    expect(skippable(snap(12, 2))).toBe(false);
    expect(skippable(snap(12, 3))).toBe(true);
    expect(skippable(snap(12, 12))).toBe(false);
    expect(skippable(snap(12, 5, 'FINISHED'))).toBe(false);
  });
  it('one runner: never; two runners: never (finishedCount >= P means everyone crossed)', () => {
    expect(skippable(snap(1, 0))).toBe(false);
    expect(skippable(snap(1, 1))).toBe(false);
    for (const k of [0, 1, 2]) expect(skippable(snap(2, k))).toBe(false);
  });
});

describe('verificationVariant (AC-FE-22 a, A-179)', () => {
  it('all places random: the timeout variant; any crossing: finish', () => {
    expect(verificationVariant([{ random: true }, { random: true }, { random: true }])).toBe('timeout');
    expect(verificationVariant([{ random: false }, { random: true }])).toBe('finish');
    expect(verificationVariant([])).toBe('finish');
  });
});
