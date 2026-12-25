import { describe, expect, it, vi } from 'vitest';
import { TRACKS } from './audio/tunes';
import { createOptions, DEFAULT_CLOCK, PRESETS, themeOptions } from './options';
import { preloadArt, setArtTheme, spriteUrl } from '../arena/assets';
import { normalTheme, THEMES, type Theme } from '../styles/themes';
import optionsSource from './options.ts?raw';

describe('rule options (AC-FE-18 e, f; A-152, A-207)', () => {
  it('defaults: 60 s and the Rules card on; seven presets, the Marathon last (WI-20261223-03 AC-FE-06)', () => {
    expect(PRESETS).toEqual([30, 60, 90, 120, 180, 300, 600]);
    expect(DEFAULT_CLOCK).toBe(60);
    expect(createOptions().get()).toEqual({ clockSeconds: 60, showRules: true, tune: TRACKS[0], theme: 'christmas' });
  });

  it('f: kept across races; locked from Start the race until the result or the standings', () => {
    const o = createOptions();
    o.set({ clockSeconds: 30, showRules: false });
    o.lock();
    o.set({ clockSeconds: 300 });
    expect(o.get()).toEqual({ clockSeconds: 30, showRules: false, tune: TRACKS[0], theme: 'christmas' });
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
    expect(Object.keys(o.get()).sort()).toEqual(['clockSeconds', 'showRules', 'theme', 'tune']);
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
    for (const bad of ['newyear', '', null, 3, undefined]) o.set({ theme: bad as never });
    expect(o.get().theme).toBe('normal');
    o.lock();
    o.set({ theme: 'christmas' });
    expect(o.get().theme).toBe('normal');
  });

  it('WI-20261222-01 AC-FE-01 b (NFR-80): a third entry with a folder shows in the picker options and resolves its strip URLs', async () => {
    expect(themeOptions('vi')).toEqual([{ id: 'normal', label: 'Thường' }, { id: 'christmas', label: 'Giáng Sinh' }]);
    expect(themeOptions('en').map((x) => x.label)).toEqual(['Normal', 'Christmas']);
    const third: Theme = { ...THEMES[0]!, id: 'newyear', label: { en: 'New Year', vi: 'Tết' }, folder: 'art/themes/newyear', isDefault: false };
    (THEMES as Theme[]).push(third);
    vi.stubGlobal('fetch', async (url: string) =>
      url.endsWith('art/themes/newyear/index.json')
        ? new Response('["V001"]', { status: 200, headers: { 'content-type': 'application/json' } })
        : new Response(new Blob(['x']), { status: 200, headers: { 'content-type': 'image/webp' } }),
    );
    vi.stubGlobal('createImageBitmap', async () => ({ width: 1024, height: 128, close: () => {} }));
    try {
      expect(themeOptions('en').at(-1)).toEqual({ id: 'newyear', label: 'New Year' });
      const o = createOptions();
      o.set({ theme: 'newyear' });
      expect(o.get().theme).toBe('newyear');
      setArtTheme(third);
      await preloadArt(['V001']);
      expect(spriteUrl('V001', 'run')).toMatch(/art\/themes\/newyear\/V001\/run\.webp$/);
    } finally {
      setArtTheme(normalTheme());
      vi.unstubAllGlobals();
      (THEMES as Theme[]).pop();
    }
  });
});
