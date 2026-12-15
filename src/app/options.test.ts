import { describe, expect, it } from 'vitest';
import { createOptions, DEFAULT_CLOCK, PRESETS } from './options';
import optionsSource from './options.ts?raw';

describe('rule options (AC-FE-18 e, f; A-152, A-207)', () => {
  it('defaults: 60 s and the Rules card on; six presets', () => {
    expect(PRESETS).toEqual([30, 60, 90, 120, 180, 300]);
    expect(DEFAULT_CLOCK).toBe(60);
    expect(createOptions().get()).toEqual({ clockSeconds: 60, showRules: true });
  });

  it('f: kept across races; locked from Start the race until the result or the standings', () => {
    const o = createOptions();
    o.set({ clockSeconds: 30, showRules: false });
    o.lock();
    o.set({ clockSeconds: 300 });
    expect(o.get()).toEqual({ clockSeconds: 30, showRules: false });
    expect(o.locked).toBe(true);
    o.unlock();
    o.set({ clockSeconds: 300 });
    expect(o.get().clockSeconds).toBe(300);
  });

  it('e: no pacing or prize-place option; a clock that is not a preset is refused', () => {
    const o = createOptions();
    o.set({ clockSeconds: 45 });
    expect(o.get().clockSeconds).toBe(60);
    expect(Object.keys(o.get()).sort()).toEqual(['clockSeconds', 'showRules']);
  });

  it('f: reset on reload: nothing is stored (R-016)', () => {
    expect(optionsSource).not.toMatch(/localStorage|sessionStorage|document\.cookie|location/);
  });
});
