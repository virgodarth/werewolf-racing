import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TRACKS } from './audio/tunes';
import { createOptions, DEFAULT_CLOCK, PRESETS, themeOptions } from './options';
import { preloadArt, setArtTheme, spriteUrl } from '../arena/assets';
import { normalTheme, THEMES, type Theme } from '../styles/themes';
import optionsSource from './options.ts?raw';

describe('rule options (AC-FE-18 e, f; A-152, A-207)', () => {
  // WI-20261223-02: the default now follows the date; these cases run on 2026-12-20 (Christmas), as openApp pins it
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 20, 12));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('defaults: 60 s and the Rules card on; seven presets, the Marathon last (WI-20261223-03 AC-FE-06)', () => {
    expect(PRESETS).toEqual([30, 60, 90, 120, 180, 300, 600]);
    expect(DEFAULT_CLOCK).toBe(60);
    expect(createOptions().get()).toEqual({ clockSeconds: 60, showRules: true, tune: TRACKS[0], theme: 'christmas', nightRace: false });
  });

  it('f: kept across races; locked from Start the race until the result or the standings', () => {
    const o = createOptions();
    o.set({ clockSeconds: 30, showRules: false });
    o.lock();
    o.set({ clockSeconds: 300 });
    expect(o.get()).toEqual({ clockSeconds: 30, showRules: false, tune: TRACKS[0], theme: 'christmas', nightRace: false });
    expect(o.locked).toBe(true);
    o.unlock();
    o.set({ clockSeconds: 300 });
    expect(o.get().clockSeconds).toBe(300);
  });

  it('e: no pacing or prize-place option; a clock that is not a preset is refused', () => {
    const o = createOptions();
    o.set({ clockSeconds: 45 });
    expect(o.get().clockSeconds).toBe(60);
    for (const c of [22, 450, 900]) {
      o.set({ clockSeconds: c });
      expect(o.get().clockSeconds, `${c} s`).toBe(60);
    }
    o.set({ clockSeconds: 600 }); // AC-FE-06: the Marathon is a preset
    expect(o.get().clockSeconds).toBe(600);
    o.set({ clockSeconds: 60 });
    expect(Object.keys(o.get()).sort()).toEqual(['clockSeconds', 'nightRace', 'showRules', 'theme', 'tune']);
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

  it('WI-20261222-01 AC-FE-01 (FR-170, FR-171): theme defaults to the list default, takes only a listed id, is ignored while locked', () => {
    const o = createOptions();
    expect(o.get().theme).toBe('christmas');
    o.set({ theme: 'normal' });
    expect(o.get().theme).toBe('normal');
    for (const bad of ['easter', '', null, 3, undefined]) o.set({ theme: bad as never });
    expect(o.get().theme).toBe('normal');
    o.lock();
    o.set({ theme: 'christmas', nightRace: false });
    expect(o.get().theme).toBe('normal');
  });

  it('WI-20261224-01 AC-FE-02 (FR-311): Night race is off at first, takes only a boolean, and is ignored while locked', () => {
    const o = createOptions();
    expect(o.get().nightRace).toBe(false);
    for (const bad of ['true', 1, null, undefined]) o.set({ nightRace: bad as never });
    expect(o.get().nightRace).toBe(false);
    o.set({ nightRace: true });
    o.lock();
    o.set({ nightRace: false });
    expect(o.get().nightRace).toBe(true);
  });

  it('WI-20261222-01 AC-FE-01 b (NFR-80): a third entry with a folder shows in the picker options and resolves its strip URLs', async () => {
    // WI-20261223-02: New Year is the third shipped entry, so the planted one is a fourth
    expect(themeOptions('vi')).toEqual([{ id: 'normal', label: 'Thường' }, { id: 'christmas', label: 'Giáng Sinh' }, { id: 'newyear', label: 'Chúc Mừng Năm Mới' }]);
    expect(themeOptions('en').map((x) => x.label)).toEqual(['Normal', 'Christmas', 'Happy New Year']);
    const third: Theme = { ...THEMES[0]!, id: 'easter', label: { en: 'Easter', vi: 'Phục Sinh' }, folder: 'art/themes/easter', windows: [] };
    (THEMES as Theme[]).push(third);
    vi.stubGlobal('fetch', async (url: string) =>
      url.endsWith('art/themes/easter/index.json')
        ? new Response('["V001"]', { status: 200, headers: { 'content-type': 'application/json' } })
        : new Response(new Blob(['x']), { status: 200, headers: { 'content-type': 'image/webp' } }),
    );
    vi.stubGlobal('createImageBitmap', async () => ({ width: 1024, height: 128, close: () => {} }));
    try {
      expect(themeOptions('en').at(-1)).toEqual({ id: 'easter', label: 'Easter' });
      const o = createOptions();
      o.set({ theme: 'easter' });
      expect(o.get().theme).toBe('easter');
      setArtTheme(third);
      await preloadArt(['V001']);
      expect(spriteUrl('V001', 'run')).toMatch(/art\/themes\/easter\/V001\/run\.webp$/);
    } finally {
      setArtTheme(normalTheme());
      vi.unstubAllGlobals();
      (THEMES as Theme[]).pop();
    }
  });
});

describe('date default in the options (WI-20261223-02 AC-FE-03, FR-211, NFR-110)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  const on = (y: number, m: number, d: number, h = 12) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(y, m - 1, d, h));
    return createOptions().get();
  };

  it('AC-FE-03: the browser local day picks the default theme, read once at creation; no season in the options', () => {
    expect([on(2026, 12, 26, 23).theme, on(2026, 12, 27, 0).theme]).toEqual(['christmas', 'newyear']);
    expect(on(2027, 1, 10).theme).toBe('newyear');
    expect(on(2027, 2, 21).theme).toBe('normal');
    expect(on(2027, 12, 28).theme).toBe('newyear');
    expect('season' in on(2027, 1, 10)).toBe(false);
    vi.setSystemTime(new Date(2026, 11, 26, 23, 59));
    const o = createOptions();
    vi.setSystemTime(new Date(2026, 11, 27, 0, 1)); // Q-06: across midnight the page keeps its default
    expect(o.get().theme).toBe('christmas');
  });

  it('AC-FE-03: the host picks any theme over the date default', () => {
    const o = createOptions();
    o.set({ theme: 'newyear' });
    expect(o.get().theme).toBe('newyear');
  });

  it('AC-FE-03: options.ts reads new Date() once and nowhere else', () => {
    expect(optionsSource.match(/\bDate\b/g)).toEqual(['Date']);
    expect(optionsSource).toMatch(/getFullYear\(\).*getMonth\(\) \+ 1.*getDate\(\)/);
  });
});
