import { describe, expect, it } from 'vitest';
import { TRACKS } from './audio/tunes';
import { createOptions, DEFAULT_CLOCK, PRESETS } from './options';
import optionsSource from './options.ts?raw';

describe('rule options (AC-FE-18 e, f; A-152, A-207)', () => {
  it('defaults: 60 s and the Rules card on; six presets', () => {
    expect(PRESETS).toEqual([30, 60, 90, 120, 180, 300]);
    expect(DEFAULT_CLOCK).toBe(60);
    expect(createOptions().get()).toEqual({ clockSeconds: 60, showRules: true, tune: TRACKS[0] });
  });

  it('f: kept across races; locked from Start the race until the result or the standings', () => {
    const o = createOptions();
    o.set({ clockSeconds: 30, showRules: false });
    o.lock();
    o.set({ clockSeconds: 300 });
    expect(o.get()).toEqual({ clockSeconds: 30, showRules: false, tune: TRACKS[0] });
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

  it('WI-20261221-01 AC-FE-01 (b), (c) (FR-146, FR-122): the track defaults to TRACKS[0], takes only an ID in TRACKS, refuses the synthesised IDs, and is ignored while locked', () => {
    const o = createOptions();
    expect(o.get().tune).toBe(TRACKS[0]);
    for (const id of TRACKS) {
      o.set({ tune: id });
      expect(o.get().tune).toBe(id);
    }
    const last = TRACKS.at(-1)!;
    const synth = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'].filter((x) => !TRACKS.includes(x));
    // RV-fe-1-03 (A-482): only IDs no folder can list; a '/' cannot be in a file name, so NOT_LISTED is never a track
    const NOT_LISTED = `${TRACKS.join('/')}/`;
    for (const bad of [...synth, 'North Pole GP', 'random'].filter((x) => !TRACKS.includes(x)).concat(NOT_LISTED)) o.set({ tune: bad as never });
    for (const bad of ['', null, 3, undefined]) o.set({ tune: bad as never });
    expect(o.get().tune).toBe(last);
    o.set({ tune: NOT_LISTED as never, clockSeconds: 90 }); // the whole patch is refused, as a non-preset clock is
    expect(o.get().clockSeconds).toBe(60);
    o.set({ tune: TRACKS[0] });
    o.lock();
    o.set({ tune: last });
    expect(o.get().tune).toBe(TRACKS[0]);
    o.unlock();
    o.set({ tune: last });
    expect(o.get().tune).toBe(last);
  });
});
