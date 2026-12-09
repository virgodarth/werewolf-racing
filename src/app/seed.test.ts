import { afterEach, describe, expect, it, vi } from 'vitest';
import { debugSeed, drawSeed, nextSeed } from './seed';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('seeds (A-129, AC-FE-08 d)', () => {
  it('nextSeed is murmur3 fmix32 of (s + 0x9E3779B9) >>> 0 (vectors computed independently in Python)', () => {
    expect(nextSeed(0)).toBe(2462723854);
    expect(nextSeed(12345)).toBe(1200724404);
    expect(nextSeed(4294967295)).toBe(920564995);
  });

  it('drawSeed takes a uint32 from crypto.getRandomValues', () => {
    const getRandomValues = vi.fn((a: Uint32Array) => {
      a[0] = 4000000000;
      return a;
    });
    vi.stubGlobal('crypto', { getRandomValues });
    expect(drawSeed()).toBe(4000000000);
    expect(getRandomValues).toHaveBeenCalledOnce();
  });

  it('debugSeed reads ?seed= in 0 to 4294967295', () => {
    expect(debugSeed('?seed=12345')).toBe(12345);
    expect(debugSeed('?a=1&seed=0')).toBe(0);
    expect(debugSeed('?seed=4294967295')).toBe(4294967295);
  });

  it('no ?seed= is null without a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(debugSeed('')).toBeNull();
    expect(debugSeed('?lang=en')).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it.each(['?seed=4294967296', '?seed=-1', '?seed=1.5', '?seed=abc', '?seed=', '?seed=+1'])('%s is ignored with one warning', (q) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(debugSeed(q)).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});
