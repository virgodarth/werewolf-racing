import { describe, expect, it } from 'vitest';
import { clockText } from './clock-text';

describe('clockText (AC-FE-20 a, FR-51): time left as m:ss, rounded up', () => {
  it.each([
    [300_000, '5:00'],
    [60_000, '1:00'],
    [59_001, '1:00'],
    [59_000, '0:59'],
    [1, '0:01'],
    [0, '0:00'],
    [-5, '0:00'],
  ])('%d ms reads %s', (ms, want) => expect(clockText(ms)).toBe(want));
});
