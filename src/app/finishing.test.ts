// Finishing decisions with no DOM (AC-FE-21 a, c, d; AC-FE-22 a; A-203, A-206, Q-17).
import { describe, expect, it, vi } from 'vitest';
import type { Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { finishingChrome, skippable } = await import('./screens/arena');
const { verificationVariant } = await import('./results-text');
const { createTestGame } = await import('../engine/testing');
const { makeNames, ROSTER, runToFinish, toReady } = await import('../engine/test-support/harness');

const runners = (n: number) => Array.from({ length: n }, (_, lane) => ({ lane, name: `R${lane}`, roleId: 'V001' }));
const snap = (n: number, finishedCount: number, state: Snapshot['state'] = 'RACING') => ({ state, finishedCount, participants: runners(n) });

describe('finishingChrome (AC-FE-21 a, d)', () => {
  it('no winner recorded: no card and no count', () => {
    expect(finishingChrome({ winner: undefined })).toEqual({ card: false, count: false });
  });
  it('RV-FE-S4-01: a real race that ends at T with nobody across (the engine records a timeout winner) shows no card and no count', () => {
    const game = createTestGame(ROSTER, { baseCrossSeconds: 10_000 });
    toReady(game, { names: makeNames(4), clockSeconds: 30, seed: 5 });
    runToFinish(game, { gapMs: 1000 });
    const s = game.snapshot();
    expect(s.state).toBe('FINISHED');
    expect(s.finishedCount).toBe(0);
    expect(s.winner?.method).toBe('timeout'); // the input the old test never fed
    expect(finishingChrome(s)).toEqual({ card: false, count: false });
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
