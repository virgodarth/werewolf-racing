import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANIMS, failedRoles, preloadArt, spriteUrl, stripBlob, type Anim } from './assets';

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
