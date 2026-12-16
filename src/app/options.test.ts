import { describe, expect, it } from 'vitest';
import { TRACKS } from './audio/tunes';
import { createOptions, DEFAULT_CLOCK, PRESETS } from './options';
import optionsSource from './options.ts?raw';

describe('rule options (AC-FE-18 e, f; A-152, A-207)', () => {
  it('defaults: 60 s and the Rules card on; six presets', () => {
    expect(PRESETS).toEqual([30, 60, 90, 120, 180, 300]);
    expect(DEFAULT_CLOCK).toBe(60);
    expect(createOptions().get()).toEqual({ clockSeconds: 60, showRules: true, tune: 'race-beat' });
  });

  it('f: kept across races; locked from Start the race until the result or the standings', () => {
    const o = createOptions();
    o.set({ clockSeconds: 30, showRules: false });
    o.lock();
    o.set({ clockSeconds: 300 });
    expect(o.get()).toEqual({ clockSeconds: 30, showRules: false, tune: 'race-beat' });
    expect(o.locked).toBe(true);
    o.unlock();
    o.set({ clockSeconds: 300 });
    expect(o.get().clockSeconds).toBe(300);
  });

  it('e: no pacing or prize-place option; a clock that is not a preset is refused', () => {
    const o = createOptions();
    o.set({ clockSeconds: 45 });
    expect(o.get().clockSeconds).toBe(60);
    expect(Object.keys(o.get()).sort()).toEqual(['clockSeconds', 'showRules', 'tune']);
  });

  it('f: reset on reload: nothing is stored (R-016)', () => {
    expect(optionsSource).not.toMatch(/localStorage|sessionStorage|document\.cookie|location/);
  });

  it('WI-20261216-01 AC-FE-04 a, b, c (FR-121, FR-122): the track defaults to race-beat, takes only an ID in TRACKS, and is ignored while locked', () => {
    const o = createOptions();
    expect(o.get().tune).toBe('race-beat');
    for (const id of TRACKS) {
      o.set({ tune: id });
      expect(o.get().tune).toBe(id);
    }
    o.set({ tune: 'jingle-bells' });
    for (const bad of ['Jingle Bells', 'random', '', null, 3, undefined]) o.set({ tune: bad as never });
    expect(o.get().tune).toBe('jingle-bells');
    o.set({ tune: 'nope' as never, clockSeconds: 90 }); // the whole patch is refused, as a non-preset clock is
    expect(o.get().clockSeconds).toBe(60);
    o.lock();
    o.set({ tune: 'mountain-king' });
    expect(o.get().tune).toBe('jingle-bells');
    o.unlock();
    o.set({ tune: 'mountain-king' });
    expect(o.get().tune).toBe('mountain-king');
  });
});
