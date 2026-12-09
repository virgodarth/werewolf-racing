import { describe, expect, it } from 'vitest';
import { countdownDigit } from './countdown';

describe('countdownDigit (AC-FE-05 b)', () => {
  const t = 10_000;
  it.each([
    [t, 3],
    [t + 999, 3],
    [t + 1000, 2],
    [t + 1999, 2],
    [t + 2000, 1],
    [t + 2999.9, 1],
    [t + 3000, null],
    [t + 9000, null],
  ])('at %d shows %s', (now, want) => expect(countdownDigit(t, now)).toBe(want));

  it('never shows more than 3, even for a clock read just before the press', () => {
    expect(countdownDigit(t, t - 50)).toBe(3);
  });
});
