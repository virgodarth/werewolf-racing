import { describe, expect, it } from 'vitest';
import { createStream, nextFloat, nextInt, shuffle, STREAM_DEAL, STREAM_MOVEMENT, type Stream } from './rng';

function take(s: Stream, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(s.nextU32());
  return out;
}

/** A stream that replays fixed raw values, to observe rejection sampling. */
function fixed(values: number[]): Stream {
  let i = 0;
  const s: Stream = {
    draws: 0,
    nextU32() {
      s.draws++;
      const v = values[i++];
      if (v === undefined) throw new Error('fixed stream exhausted');
      return v;
    },
  };
  return s;
}

describe('rng (AC-FE-02)', () => {
  it('AC-FE-02 a: same seed and id repeat, different ids differ (TC-13)', () => {
    const a = take(createStream(42, STREAM_DEAL), 1000);
    const again = take(createStream(42, STREAM_DEAL), 1000);
    const b = take(createStream(42, STREAM_MOVEMENT), 1000);
    expect(again).toEqual(a);
    expect(b).not.toEqual(a);
    expect(take(createStream(43, STREAM_DEAL), 1000)).not.toEqual(a);
    for (const v of a) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(2 ** 32);
    }
  });

  it('AC-FE-02 b: nextInt rejects raw values at or above the largest multiple of n (TC-13)', () => {
    // 2^32 mod 3 = 1, so the limit is 4294967295 and only that raw value is rejected.
    const s = fixed([4294967295, 4294967294, 5]);
    expect(nextInt(s, 3)).toBe(4294967294 % 3);
    expect(s.draws).toBe(2);
    expect(nextInt(s, 3)).toBe(2);
    expect(s.draws).toBe(3);

    // n = 2^32 accepts every raw value; n = 1 always returns 0.
    expect(nextInt(fixed([4294967295]), 2 ** 32)).toBe(4294967295);
    expect(nextInt(fixed([123]), 1)).toBe(0);

    // n = 2^31 + 1: limit is 2^31 + 1, so 2^31 + 1 itself is rejected.
    const t = fixed([2 ** 31 + 1, 2 ** 31]);
    expect(nextInt(t, 2 ** 31 + 1)).toBe(2 ** 31);
    expect(t.draws).toBe(2);

    expect(() => nextInt(fixed([0]), 0)).toThrow(RangeError);
    expect(() => nextInt(fixed([0]), 2 ** 32 + 1)).toThrow(RangeError);
    expect(() => nextInt(fixed([0]), 2.5)).toThrow(RangeError);
  });

  it('AC-FE-02 c: each stream counts the uint32 values it produced', () => {
    const s = createStream(7, STREAM_DEAL);
    expect(s.draws).toBe(0);
    take(s, 5);
    expect(s.draws).toBe(5);
    nextFloat(s);
    expect(s.draws).toBe(6);
    const other = createStream(7, STREAM_MOVEMENT);
    expect(other.draws).toBe(0);
  });

  it('nextFloat is in [0, 1)', () => {
    expect(nextFloat(fixed([0]))).toBe(0);
    expect(nextFloat(fixed([4294967295]))).toBeLessThan(1);
  });

  it('shuffle is a Fisher-Yates permutation drawn from the stream', () => {
    const s = createStream(1, STREAM_DEAL);
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(items, s);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); // input untouched
    expect([...out].sort((x, y) => x - y)).toEqual(items);
    expect(s.draws).toBeGreaterThanOrEqual(7);
    expect(shuffle(items, createStream(1, STREAM_DEAL))).toEqual(out);
  });
});
