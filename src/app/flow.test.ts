import { describe, expect, it } from 'vitest';
import { CANCELLED_MS, finalStretchDue, flowFor, VERIFICATION_MS, type Beats } from './flow';
import flowSource from './flow.ts?raw';

const beats = (over: Partial<Beats> = {}): Beats => ({
  now: 10_000,
  rules: false,
  atStartLine: false,
  finalStretch: false,
  verificationAt: null,
  resultsShown: false,
  cancelledAt: null,
  ...over,
});
const snap = (state: string, winner = false) => ({ state, winner: winner ? { lane: 0 } : undefined }) as never;

describe('flow states over engine states (AC-FE-17, D19, A-137)', () => {
  it('a: SETUP is Rules with the card on, Assembly otherwise, Cancelled after a stop', () => {
    expect(flowFor(snap('SETUP'), beats({ rules: true }))).toBe('Rules');
    expect(flowFor(snap('SETUP'), beats())).toBe('Assembly');
    expect(flowFor(snap('SETUP'), beats({ cancelledAt: 9_000 }))).toBe('Cancelled');
  });

  it('a: the deal and the Reveal are Assembly; READY is Assembly until To the start line, then Ready', () => {
    for (const s of ['ROLE_SHUFFLING', 'CHARACTER_REVEAL', 'READY']) expect(flowFor(snap(s), beats())).toBe('Assembly');
    expect(flowFor(snap('READY'), beats({ atStartLine: true }))).toBe('Ready');
    expect(flowFor(snap('START_COUNTDOWN'), beats({ atStartLine: true }))).toBe('Countdown');
  });

  it('a: RACING is Racing, FinalStretch once fired, Finishing once a winner is recorded; FINISHED is Finishing, with or without a winner (A-203)', () => {
    expect(flowFor(snap('RACING'), beats())).toBe('Racing');
    expect(flowFor(snap('RACING'), beats({ finalStretch: true }))).toBe('FinalStretch');
    expect(flowFor(snap('RACING', true), beats({ finalStretch: true }))).toBe('Finishing');
    expect(flowFor(snap('FINISHED'), beats())).toBe('Finishing');
    expect(flowFor(snap('FINISHED', true), beats())).toBe('Finishing');
  });

  it('a, c: WINNER_CELEBRATION is Verification for 2.5 s, then Podium, then Results once shown', () => {
    expect(VERIFICATION_MS).toBe(2500);
    expect(CANCELLED_MS).toBe(2000);
    expect(flowFor(snap('WINNER_CELEBRATION', true), beats({ verificationAt: 8_000 }))).toBe('Verification');
    expect(flowFor(snap('WINNER_CELEBRATION', true), beats({ verificationAt: 7_500 }))).toBe('Podium');
    expect(flowFor(snap('WINNER_CELEBRATION', true), beats({ verificationAt: 1_000, resultsShown: true }))).toBe('Results');
  });

  it('b: FinalStretch is due at remainingMs ≤ 0.1 × clock + 10 s: race time 17, 44, 71, 98, 152 and 260 s', () => {
    const at: Record<number, number> = { 30: 17, 60: 44, 90: 71, 120: 98, 180: 152, 300: 260 };
    for (const [k, t] of Object.entries(at)) {
      const c = Number(k);
      expect(finalStretchDue((c - t) * 1000, c)).toBe(true);
      expect(finalStretchDue((c - t) * 1000 + 1, c)).toBe(false);
    }
  });

  it('d: flow.ts imports types only and sends no engine command, reads no time and draws no randomness', () => {
    const code = flowSource.replace(/\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/\.(advance|confirmSetup|revealDone|startRace|stopRace|skipToResults|celebrationStarted|restart|newRace)\(/);
    expect(code).not.toMatch(/Math\.random|performance\.now|Date\.now|crypto/);
    for (const m of code.matchAll(/^import (.*)$/gm)) expect(m[1]).toMatch(/^type /);
  });
});
