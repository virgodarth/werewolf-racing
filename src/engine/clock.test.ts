import { describe, expect, it } from 'vitest';
import {
  COUNTDOWN_MS,
  expiryStep,
  MAX_STEPS_PER_CALL,
  raceStartMs,
  remainingMs,
  stepsDue,
  stepsToMs,
} from './clock';

describe('clock (AC-FE-08)', () => {
  it('AC-FE-08 a: the countdown lasts 3,000 ms and race time 0 is startRace time + 3,000 ms', () => {
    expect(COUNTDOWN_MS).toBe(3000);
    expect(raceStartMs(1000)).toBe(4000);
  });

  it('AC-FE-08 b: simulated expiry falls on step 60 x clock', () => {
    expect(expiryStep(22)).toBe(1320);
    expect(expiryStep(900)).toBe(54000);
    expect(stepsToMs(expiryStep(22))).toBe(22000);
  });

  it('converts wall time to whole steps due, capped at expiry and never negative', () => {
    expect(stepsDue(3000, 3000, 22)).toBe(0);
    expect(stepsDue(2000, 3000, 22)).toBe(0);
    expect(stepsDue(3016, 3000, 22)).toBe(0);
    expect(stepsDue(3017, 3000, 22)).toBe(1);
    expect(stepsDue(25000, 3000, 22)).toBe(1320); // wall-clock T
    expect(stepsDue(24999, 3000, 22)).toBe(1319);
    expect(stepsDue(99999, 3000, 22)).toBe(1320);
  });

  it('AC-FE-08 e: at most 300 steps per call', () => {
    expect(MAX_STEPS_PER_CALL).toBe(300);
  });

  it('AC-FE-08 f: remainingMs follows the wall clock, floored at 0 (TC-08)', () => {
    expect(remainingMs(22, 10130, 3000)).toBe(14870);
    expect(remainingMs(22, 25130, 3000)).toBe(0);
    expect(remainingMs(60, 3000, 3000)).toBe(60000);
  });
});
