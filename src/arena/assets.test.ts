import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANIMS, artGeneration, celebrateListed, celebrateUrl, failedRoles, INDEX_RETRY_MS, hasPackage, isStill, onIndexState, preloadArt, retryArtTheme, setArtTheme, spriteUrl, stripBlob, type Anim, viewOf } from './assets';
import { themeById, withoutLook, type Theme } from '../styles/themes';

/** Normal as the strips draw it: its stills (WI-20261225-03) have their own block below. */
const STRIPS = withoutLook(themeById('normal')!);

type Case = 'good' | '404' | 'html' | 'wide' | 'tall';

/** Fake fetch: the strip's case comes from a table keyed by role id and anim. */
function install(cases: Record<string, Partial<Record<Anim, Case>>>) {
  const fetchFn = vi.fn(async (url: string) => {
    const m = /art\/sprites\/([^/]+)\/(\w+)\.webp$/.exec(url);
    const c = (m && cases[m[1] as string]?.[m[2] as Anim]) ?? 'good';
    if (c === '404') return new Response('nope', { status: 404 });
    if (c === 'html') return new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } });
    return new Response(new Blob([c], { type: 'image/webp' }), { status: 200, headers: { 'content-type': 'image/webp' } });
  });
  // Fake decoder: the blob's text names the case, which picks the decoded size.
  const decode = vi.fn(async (blob: Blob) => {
    const c = await blob.text();
    const size = c === 'wide' ? [1100, 128] : c === 'tall' ? [1024, 130] : [1024, 128];
    return { width: size[0], height: size[1], close: vi.fn() };
  });
  vi.stubGlobal('fetch', fetchFn);
  vi.stubGlobal('createImageBitmap', decode);
  return { fetchFn, decode };
}

describe('assets (AC-FE-02)', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeAll(() => void setArtTheme(STRIPS));
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    warn.mockRestore();
  });

  it('a: spriteUrl follows BASE_URL and the A-87 layout for the four anims', () => {
    expect(ANIMS).toEqual(['idle', 'run', 'victory', 'defeat']);
    for (const a of ANIMS) expect(spriteUrl('V001', a)).toBe(`${import.meta.env.BASE_URL}art/sprites/V001/${a}.webp`);
  });

  it('b: a good set loads, fetches each strip once and reports progress per role', async () => {
    const { fetchFn } = install({});
    const progress: [number, number][] = [];
    const r = await preloadArt(['V001', 'V002', 'V001'], (l, t) => progress.push([l, t]));
    expect(r).toEqual({ loaded: 2, failed: [] });
    expect(fetchFn).toHaveBeenCalledTimes(8);
    expect(progress).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(stripBlob('V001', 'run')).toBeInstanceOf(Blob);
    expect(warn).not.toHaveBeenCalled();
    // A second preload does not fetch again.
    await preloadArt(['V001']);
    expect(fetchFn).toHaveBeenCalledTimes(8);
  });

  it.each([
    ['404', /404/],
    ['html', /not an image/],
    ['wide', /1100x128/],
    ['tall', /1024x130/],
  ] as const)('b, c, d: a %s strip fails the whole role, warned once, never rejecting', async (c, reason) => {
    install({ W076: { run: c } });
    const r = await preloadArt(['W076', 'V010']);
    expect(r).toEqual({ loaded: 1, failed: ['W076'] });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toMatch(/W076/);
    expect(String(warn.mock.calls[0]?.[0])).toMatch(reason);
    // c: no sprite set at all, so all four animations use the placeholder, even the good strips.
    for (const a of ANIMS) expect(stripBlob('W076', a)).toBeUndefined();
    expect(stripBlob('V010', 'idle')).toBeInstanceOf(Blob);
  });

  it('RV-FE-19: a failed role lands in failedRoles, and a later success takes it out', async () => {
    install({ N172: { idle: '404' } });
    await preloadArt(['N172']);
    expect(failedRoles.has('N172')).toBe(true);
    install({});
    await preloadArt(['N172']);
    expect(failedRoles.has('N172')).toBe(false);
  });

  it('RV-FE-18: a throwing onProgress does not reject preloadArt or stop the other roles', async () => {
    install({});
    const r = await preloadArt(['I140', 'I141', 'I142'], () => {
      throw new Error('progress node gone');
    });
    expect(r).toEqual({ loaded: 3, failed: [] });
    for (const id of ['I140', 'I141', 'I142']) expect(stripBlob(id, 'run')).toBeInstanceOf(Blob);
  });

  it('b: a decode error and a network error list the role and never reject', async () => {
    install({});
    vi.stubGlobal('createImageBitmap', vi.fn(async () => Promise.reject(new Error('bad data'))));
    expect(await preloadArt(['I131'])).toEqual({ loaded: 0, failed: ['I131'] });
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))));
    expect(await preloadArt(['I132'])).toEqual({ loaded: 0, failed: ['I132'] });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

describe('WI-20261222-01 AC-FE-03: theme strips, fallback and caches (FR-173 to FR-175, A-556)', () => {
  const XMAS = themeById('christmas')!;
  const NORMAL = STRIPS;
  let warn: ReturnType<typeof vi.spyOn>;
  let info: ReturnType<typeof vi.spyOn>;
  /** index: the index.json answer; bad: theme strips that 404, as 'ID/anim'; normalBad: normal strips that 404. */
  function serve(index: unknown, bad: string[] = [], normalBad: string[] = [], hold?: Promise<void>) {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.endsWith('art/themes/christmas/index.json')) {
        if (index === 404) return new Response('no', { status: 404 });
        return new Response(typeof index === 'string' ? index : JSON.stringify(index), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (hold) await hold;
      const m = /art\/(sprites|themes\/christmas)\/([^/]+)\/(\w+)\.webp$/.exec(url)!;
      const key = `${m[2]}/${m[3]}`;
      if ((m[1] === 'sprites' ? normalBad : bad).includes(key)) return new Response('nope', { status: 404 });
      return new Response(new Blob([m[1]!]), { status: 200, headers: { 'content-type': 'image/webp' } });
    });
    vi.stubGlobal('fetch', fetchFn);
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 1024, height: 128, close: vi.fn() })));
    return fetchFn;
  }
  const lines = () => [...warn.mock.calls, ...info.mock.calls].map((c) => String(c[0]));
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    info = vi.spyOn(console, 'info').mockImplementation(() => {});
  });
  afterEach(() => {
    setArtTheme(NORMAL);
    vi.unstubAllGlobals();
    warn.mockRestore();
    info.mockRestore();
  });

  it('AC-FE-03 a, c: listed roles from the theme folder, unlisted from art/sprites; one line per role not on its theme set; index read once', async () => {
    const fetchFn = serve(['V001', 'W076'], ['W076/run']);
    setArtTheme(XMAS);
    const r = await preloadArt(['V001', 'W076', 'I131']);
    expect(r).toEqual({ loaded: 3, failed: [] });
    expect(fetchFn.mock.calls.filter((c) => String(c[0]).endsWith('index.json'))).toHaveLength(1);
    expect(await stripBlob('V001', 'run')!.text()).toBe('themes/christmas');
    expect(await stripBlob('W076', 'idle')!.text()).toBe('sprites'); // G-08: one failed strip, the whole normal set
    expect(await stripBlob('I131', 'run')!.text()).toBe('sprites');
    expect(spriteUrl('V001', 'run')).toMatch(/art\/themes\/christmas\/V001\/run\.webp$/);
    expect(spriteUrl('W076', 'run')).toMatch(/art\/sprites\/W076\/run\.webp$/);
    expect(spriteUrl('I131', 'run')).toMatch(/art\/sprites\/I131\/run\.webp$/);
    expect(lines().sort()).toEqual(['arena: role I131 theme christmas uses normal (unlisted)', 'arena: role W076 theme christmas uses normal (failed)']);
    expect(fetchFn.mock.calls.length).toBeLessThanOrEqual(1 + 12 + 4); // NFR-78: 4 per role plus 4 per fallback role
  });

  it('AC-FE-03 a: a listed role whose normal set fails too gets the placeholder; a missing or bad index lists no role', async () => {
    serve(['N172'], ['N172/idle'], ['N172/idle']);
    setArtTheme(XMAS);
    expect(await preloadArt(['N172'])).toEqual({ loaded: 0, failed: ['N172'] });
    expect(failedRoles.has('N172')).toBe(true);
    expect(lines()).toEqual(['arena: role N172 theme christmas uses placeholder (failed)']);
    for (const index of [404, '{not json', { roles: ['V001'] }, [1, 2]]) {
      setArtTheme(NORMAL);
      serve(index);
      setArtTheme(XMAS);
      vi.useFakeTimers({ toFake: ['setTimeout'] });
      const p = preloadArt(['V001']);
      await vi.advanceTimersByTimeAsync(INDEX_RETRY_MS); // WI-20261223-02 FR-232: one more read after 2 s
      vi.useRealTimers();
      await p;
      expect(await stripBlob('V001', 'run')!.text(), String(index)).toBe('sprites');
    }
  });

  describe('WI-20261223-02 AC-FE-14: the role index retries once after 2 s, then the CR-02 notice; Try again is one read', () => {
    const indexReads = (f: ReturnType<typeof serve>) => f.mock.calls.filter((c) => String(c[0]).endsWith('index.json')).length;
    afterEach(() => {
      onIndexState(null);
      vi.useRealTimers();
    });

    it('AC-FE-14: a failing index is read again after 2 s; a second failure reports failed once and lists no role', async () => {
      const told: boolean[] = [];
      onIndexState((f) => told.push(f));
      const f = serve(404);
      setArtTheme(XMAS);
      vi.useFakeTimers({ toFake: ['setTimeout'] });
      const p = preloadArt(['V001']);
      await vi.advanceTimersByTimeAsync(INDEX_RETRY_MS - 1);
      expect(indexReads(f)).toBe(1);
      expect(told).toEqual([]);
      await vi.advanceTimersByTimeAsync(1);
      await p;
      expect(indexReads(f)).toBe(2);
      expect(told).toEqual([true]);
      expect(await stripBlob('V001', 'run')!.text()).toBe('sprites');
    });

    it('AC-FE-14: a valid [] is success with no retry; a retry that succeeds reports not failed', async () => {
      const told: boolean[] = [];
      onIndexState((f) => told.push(f));
      let f = serve([]);
      setArtTheme(XMAS);
      await preloadArt(['V001']);
      expect([indexReads(f), told]).toEqual([1, [false]]);
      setArtTheme(NORMAL);
      let first = true;
      f = serve(['V001']);
      const ok = f.getMockImplementation()!;
      f.mockImplementation(async (url: string) => (url.endsWith('index.json') && first ? ((first = false), new Response('no', { status: 500 })) : ok(url)));
      setArtTheme(XMAS);
      vi.useFakeTimers({ toFake: ['setTimeout'] });
      const p = preloadArt(['V001']);
      await vi.advanceTimersByTimeAsync(INDEX_RETRY_MS);
      await p;
      expect(told).toEqual([false, false]);
      expect(await stripBlob('V001', 'run')!.text()).toBe('themes/christmas');
    });

    it('AC-FE-14 (ruling G-04): retryArtTheme reads the index exactly once; success starts a new generation with the listed roles', async () => {
      const told: boolean[] = [];
      onIndexState((f) => told.push(f));
      const f = serve(404);
      setArtTheme(XMAS);
      vi.useFakeTimers({ toFake: ['setTimeout'] });
      const p = preloadArt(['V001']);
      await vi.advanceTimersByTimeAsync(INDEX_RETRY_MS);
      await p;
      vi.useRealTimers();
      expect(await retryArtTheme()).toBeNull();
      expect([indexReads(f), told]).toEqual([3, [true, true]]);
      serve(['V001']);
      const g = artGeneration();
      const apply = await retryArtTheme();
      // RV-fe-1-04: the read alone changes nothing, so a race under way keeps its strips
      expect([artGeneration(), told]).toEqual([g, [true, true]]);
      expect(await stripBlob('V001', 'run')!.text()).toBe('sprites');
      expect(apply!()).toBe(true);
      expect(artGeneration()).toBe(g + 1);
      expect(told).toEqual([true, true, false]);
      expect(apply!()).toBe(false); // once only
      await preloadArt(['V001']);
      expect(await stripBlob('V001', 'run')!.text()).toBe('themes/christmas');
    });

    it('AC-FE-14 (RV-fe-1-04): a success kept for later does nothing after another pick', async () => {
      serve(['V001']);
      setArtTheme(XMAS);
      const apply = await retryArtTheme();
      const g = setArtTheme(NORMAL);
      expect(apply!()).toBe(false);
      expect(artGeneration()).toBe(g);
    });
  });

  it('AC-FE-03 b: a pick bumps the generation, clears the store and failed set, and drops late answers and progress of the earlier pick', async () => {
    let release!: () => void;
    serve(['V001'], [], [], new Promise<void>((r) => (release = r)));
    const g1 = setArtTheme(XMAS);
    const progress: number[] = [];
    const old = preloadArt(['V001', 'W076'], (l) => progress.push(l));
    const g2 = setArtTheme(NORMAL);
    expect(g2).toBe(g1 + 1);
    expect(setArtTheme(NORMAL)).toBe(g2); // the theme already picked: nothing happens
    release();
    await old;
    expect(progress).toEqual([]);
    expect(stripBlob('V001', 'run')).toBeUndefined();
    await preloadArt(['V001']);
    expect(await stripBlob('V001', 'run')!.text()).toBe('sprites');
    serve([], [], ['V001/run']);
    setArtTheme(XMAS);
    await preloadArt(['V001']);
    expect(failedRoles.has('V001')).toBe(true);
    setArtTheme(NORMAL);
    expect(failedRoles.has('V001')).toBe(false);
    expect(stripBlob('V001', 'run')).toBeUndefined();
  });
});

describe('WI-20261223-02 AC-FE-49: celebrate.json (FR-286)', () => {
  const NY = themeById('newyear')!;
  const NORMAL = STRIPS;
  const serveCelebrate = (answer: unknown) => {
    const f = vi.fn(async (url: string) => {
      if (url.endsWith('newyear/celebrate.json')) return answer === 404 ? new Response('no', { status: 404 }) : new Response(typeof answer === 'string' ? answer : JSON.stringify(answer), { status: 200 });
      return new Response('[]', { status: 200 });
    });
    vi.stubGlobal('fetch', f);
    return () => f.mock.calls.filter((c) => String(c[0]).endsWith('celebrate.json')).length;
  };
  afterEach(() => {
    setArtTheme(NORMAL);
    vi.unstubAllGlobals();
  });

  it('AC-FE-49: the listed role ids, read once per pick; the strip is in the theme folder', async () => {
    const reads = serveCelebrate(['V001', 3, 'W080']);
    setArtTheme(NY);
    expect([...(await celebrateListed())]).toEqual(['V001', 'W080']);
    await celebrateListed();
    expect(reads()).toBe(1);
    expect(celebrateUrl('V001')).toMatch(/art\/themes\/newyear\/V001\/celebrate\.webp$/);
  });

  it('AC-FE-49: a missing or bad file lists none; themes without UI ornaments never read it', async () => {
    for (const answer of [404, '{bad', { roles: ['V001'] }]) {
      setArtTheme(NORMAL);
      serveCelebrate(answer);
      setArtTheme(NY);
      expect((await celebrateListed()).size, String(answer)).toBe(0);
    }
    for (const id of ['normal', 'christmas']) {
      setArtTheme(NORMAL);
      const reads = serveCelebrate(['V001']);
      setArtTheme(withoutLook(themeById(id)!));
      expect((await celebrateListed()).size).toBe(0);
      expect(reads(), id).toBe(0);
    }
  });
});

describe('WI-20261225-03 AC-FE-02: stills (FR-350, FR-353)', () => {
  const LOOK: Theme = { ...STRIPS, stills: 'art/themes/normal' };
  let warn: ReturnType<typeof vi.spyOn>;
  /** index: the approved list's answer (404 or a body); bad: files that 404; wide: files of the wrong size. */
  function serve(index: unknown, bad: string[] = [], wide: string[] = []) {
    const f = vi.fn(async (url: string) => {
      if (url.endsWith('index.json')) return index === 404 ? new Response('no', { status: 404 }) : new Response(JSON.stringify(index), { status: 200 });
      const file = /art\/(.+)\.webp$/.exec(url)![1]!;
      if (bad.includes(file)) return new Response('nope', { status: 404 });
      return new Response(new Blob([wide.includes(file) ? 'wide' : file]), { status: 200, headers: { 'content-type': 'image/webp' } });
    });
    vi.stubGlobal('fetch', f);
    vi.stubGlobal('createImageBitmap', vi.fn(async (b: Blob) => {
      const t = await b.text();
      return { width: t === 'wide' ? 1024 : t.endsWith('/run-cycle') ? 2048 : /\/(idle|victory)$/.test(t) ? 1536 : 256, height: 256, close: vi.fn() };
    }));
    return () => f.mock.calls.map((c) => /art\/(.+)$/.exec(String(c[0]))![1]!);
  }
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setArtTheme(LOOK);
  });
  afterEach(() => {
    setArtTheme(STRIPS);
    vi.unstubAllGlobals();
    warn.mockRestore();
  });

  it('a listed role loads its art package, idle, run cycle and victory; any other role one stand-in for every animation', async () => {
    const asked = serve(['V001']);
    expect(await preloadArt(['V001', 'W076'])).toEqual({ loaded: 2, failed: [] });
    expect(asked()).toEqual(['themes/normal/index.json', ...['idle', 'run-cycle', 'victory'].map((f) => `themes/normal/V001/${f}.webp`), 'themes/normal/stand-in/W076.webp']);
    const file = { idle: 'idle', run: 'run-cycle', victory: 'victory', defeat: 'idle' };
    for (const a of ANIMS) expect(await stripBlob('V001', a)!.text()).toBe(`themes/normal/V001/${file[a]}`);
    expect([hasPackage('V001'), hasPackage('W076')]).toEqual([true, false]);
    expect([viewOf('idle'), viewOf('victory'), viewOf('defeat')]).toEqual([0, 0, 4]); // SE, SE, NE
    expect(await stripBlob('W076', 'run')!.text()).toBe('themes/normal/stand-in/W076');
    expect(spriteUrl('V001', 'idle')).toMatch(/art\/themes\/normal\/V001\/idle\.webp$/);
    expect(spriteUrl('W076', 'victory')).toMatch(/art\/themes\/normal\/stand-in\/W076\.webp$/);
    expect([isStill('V001'), isStill('W076')]).toEqual([true, true]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('a listed package with a file missing or the wrong size gives the stand-in; when that fails too the role is failed: the placeholder', async () => {
    serve(['V001', 'V002', 'V003'], ['themes/normal/V001/run-cycle', 'themes/normal/V003/idle', 'themes/normal/stand-in/V003'], ['themes/normal/V002/victory']);
    expect(await preloadArt(['V001', 'V002', 'V003'])).toEqual({ loaded: 2, failed: ['V003'] });
    for (const id of ['V001', 'V002']) expect(await stripBlob(id, 'run')!.text()).toBe(`themes/normal/stand-in/${id}`);
    expect([...failedRoles]).toEqual(['V003']);
    expect(isStill('V003')).toBe(false);
    expect(warn).toHaveBeenCalledTimes(4); // one per still that failed, one for the role on the placeholder
  });

  it('a missing or bad approved list: every role its stand-in, a console warning, no notice and no second read', async () => {
    const told: boolean[] = [];
    onIndexState((x) => told.push(x));
    for (const index of [404, { V001: true }]) {
      setArtTheme(STRIPS);
      const asked = serve(index);
      setArtTheme(LOOK);
      await preloadArt(['V001']);
      expect(asked()).toEqual(['themes/normal/index.json', 'themes/normal/stand-in/V001.webp']);
    }
    expect(warn).toHaveBeenCalledTimes(2);
    expect(told).toEqual([]);
    onIndexState(null);
  });

  it('the same theme with its look off is another pick: strips from art/sprites, no still (the kill switch)', async () => {
    const g = setArtTheme(LOOK);
    expect(setArtTheme({ ...LOOK })).toBe(g);
    expect(setArtTheme(STRIPS)).toBe(g + 1);
    expect(isStill('V001')).toBe(false);
    expect(spriteUrl('V001', 'run')).toMatch(/art\/sprites\/V001\/run\.webp$/);
  });

  it.each(['christmas', 'newyear'])('%s: a missing file gives the sprite from art/sprites, never a still or a stand-in', async (id) => {
    const theme = themeById(id)!;
    const asked = serve(['V001'], [`themes/${id}/V001/run`]);
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 1024, height: 128, close: vi.fn() })));
    vi.spyOn(console, 'info').mockImplementation(() => {});
    setArtTheme(theme);
    await preloadArt(['V001', 'W076']);
    for (const r of ['V001', 'W076']) expect(await stripBlob(r, 'run')!.text()).toBe(`sprites/${r}/run`);
    expect(asked().filter((u) => u.startsWith('themes/normal'))).toEqual([]);
  });
});
