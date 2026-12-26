// WI-20261223-02 AC-FE-41: the layer loader on fixture manifests: listed, unlisted, failed, late and evicted settings.
import { describe, expect, it } from 'vitest';
import { themeById } from '../styles/themes';
import { createLayerLoader, LAYER_FILES, RETRY_MS, type LayerDeps, type SettingKey } from './layers';
import layersSource from './layers.ts?raw';

const NY = themeById('newyear')!;
const BASE = '/x/';
type Answer = { status?: number; type?: string; body?: unknown } | 'network';
interface Bmp {
  width: number;
  height: number;
  closed: boolean;
  close(): void;
  name: string;
}

/** A fixture server: `files` maps a path under the theme folder to its answer (a list answers in turn, the last repeats). */
function fixture(files: Record<string, Answer | Answer[]>, opts: { decodeFails?: Set<string>; holdDecode?: boolean } = {}) {
  const requests: string[] = [];
  const sleeps: number[] = [];
  const warns: string[] = [];
  const bitmaps: Bmp[] = [];
  const held: (() => void)[] = [];
  const served = new Map<string, number>();
  const deps: LayerDeps = {
    fetch: (async (u: string) => {
      const path = u.slice(`${BASE}art/themes/newyear/`.length);
      requests.push(path);
      const list = files[path];
      const n = served.get(path) ?? 0;
      served.set(path, n + 1);
      const a = Array.isArray(list) ? list[Math.min(n, list.length - 1)] : list;
      if (a === undefined) return new Response('nope', { status: 404, headers: { 'content-type': 'text/html' } });
      if (a === 'network') throw new TypeError('network');
      const isJson = path.endsWith('.json');
      const body = isJson ? JSON.stringify(a.body) : new Blob([path]);
      return new Response(body, { status: a.status ?? 200, headers: { 'content-type': a.type ?? (isJson ? 'application/json' : 'image/webp') } });
    }) as typeof fetch,
    decode: async (b) => {
      const name = await b.text();
      if (opts.decodeFails?.has(name)) throw new Error('corrupt');
      if (opts.holdDecode) await new Promise<void>((r) => held.push(r));
      const bmp: Bmp = { width: 100, height: 10, closed: false, close() { bmp.closed = true; }, name };
      bitmaps.push(bmp);
      return bmp as unknown as ImageBitmap;
    },
    sleep: async (ms) => void sleeps.push(ms),
    warn: (m) => void warns.push(m),
  };
  return { deps, requests, sleeps, warns, bitmaps, release: () => held.splice(0).forEach((r) => r()) };
}
const ok: Answer = {};
const PROPS = ['props/stalls.webp', 'props/near.webp', 'props/decor.webp', 'props/drum.webp'];
/** Every file of the given settings, their anchors, the index listing them, and two animation sheets. */
function full(listed: SettingKey[], extra: Record<string, Answer | Answer[]> = {}) {
  const files: Record<string, Answer | Answer[]> = {
    ...Object.fromEntries(PROPS.map((f) => [f, ok])),
    'bg/index.json': { body: listed },
    'anim/parts.json': { body: { crowd: ['crowd.webp'], lion: ['lion.webp'] } },
    'anim/crowd.webp': ok,
    'anim/lion.webp': ok,
  };
  for (const s of listed) {
    files[`bg/${s}/anchors.json`] = { body: { crowd: [{ x: 10, y: 246 }] } };
    for (const n of LAYER_FILES[s]) files[`bg/${s}/${n}.webp`] = ok;
  }
  return { ...files, ...extra };
}
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('layer loader (AC-FE-41, FR-264, FR-269, FR-284)', () => {
  it('AC-FE-41: listed S1 only: S1 approved and decoded at the pick, S2 to S5 fall back to S1, the sheets decoded', async () => {
    const f = fixture(full(['s1']));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    expect(L.state('s1')).toBe('approved');
    for (const s of ['s2', 's3', 's4', 's5'] as const) {
      expect(L.state(s)).toBe('fallback');
      expect(L.layerSet(s)?.from).toBe('s1');
    }
    expect(Object.keys(L.layerSet('s1')!.layers).sort()).toEqual([...LAYER_FILES.s1].sort());
    expect(L.sheet('crowd')).toHaveLength(1);
    expect(L.trace().layers.s3).toEqual({ state: 'fallback', decoded: true });
    expect(f.requests.filter((r) => r.startsWith('bg/s2'))).toEqual([]); // unlisted settings are never fetched
    expect(L.failed()).toEqual([]);
  });

  it('AC-FE-41: S1 and S2 decoded at the pick, later settings only when the camera nears them', async () => {
    const f = fixture(full(['s1', 's2', 's3', 's4', 's5']));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    // every listed file is fetched behind Setup
    for (const s of ['s1', 's2', 's3', 's4', 's5'] as const) for (const n of LAYER_FILES[s]) expect(f.requests).toContain(`bg/${s}/${n}.webp`);
    expect(L.layerSet('s2')?.from).toBe('s2');
    expect(L.layerSet('s4')?.from).toBe('s1'); // not decoded yet: the fallback shows
    expect(L.trace().layers.s4).toEqual({ state: 'approved', decoded: false });
    L.setCurrent('s3');
    await settle();
    expect(L.layerSet('s4')?.from).toBe('s4');
  });

  it('AC-FE-41 (RV-fe-1-05): files that arrive while the camera already stands in S5 decode S5, with no further setting change', async () => {
    const f = fixture(full(['s1', 's2', 's3', 's4', 's5']));
    let arrive!: () => void;
    const slow = new Promise<void>((r) => (arrive = r));
    const L = createLayerLoader(BASE, { ...f.deps, fetch: (async (u: string) => (u.endsWith('.webp') && (await slow), f.deps.fetch(u))) as typeof fetch });
    const loaded = L.load(NY);
    await settle();
    L.setCurrent('s5');
    arrive();
    await loaded;
    expect(L.layerSet('s5')?.from).toBe('s5');
    expect(L.layerSet('s2')?.from).toBe('s1'); // not wanted there: never decoded
  });

  it('AC-FE-41: at most S1 + current + next resident; an evicted setting shows S1 until decoded again (FAQ Q-03)', async () => {
    const f = fixture(full(['s1', 's2', 's3', 's4', 's5']));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    const s2 = L.layerSet('s2')!.layers;
    L.setCurrent('s4');
    await settle();
    expect(Object.values(s2).every((b) => (b as unknown as Bmp).closed)).toBe(true);
    const resident = (['s1', 's2', 's3', 's4', 's5'] as const).filter((s) => L.layerSet(s)?.from === s);
    expect(resident).toEqual(['s1', 's4', 's5']);
    expect(L.trace().residentBytes).toBe((5 + 4 + 5 + 2 + 4) * 100 * 10 * 4); // 14 layers, 2 animation sheets and 4 prop sheets of 100 x 10
    L.setCurrent('s2'); // the camera jumps back
    expect(L.layerSet('s2')?.from).toBe('s1');
    await settle();
    expect(L.layerSet('s2')?.from).toBe('s2');
    expect((['s1', 's2', 's3', 's4', 's5'] as const).filter((s) => L.layerSet(s)?.from === s)).toEqual(['s1', 's2', 's3']);
  });

  it('AC-FE-41, AC-FE-14: a failure is retried once after 2 s; a second failure falls back, is logged and reported', async () => {
    const f = fixture(full(['s1', 's2'], { 'bg/s2/mid.webp': [{ status: 500 }, { status: 500 }], 'bg/s1/fence.webp': ['network', ok] }));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    expect(f.sleeps).toEqual([RETRY_MS, RETRY_MS]); // one wait before each retry: s1 fence and s2 mid
    expect(f.requests.filter((r) => r === 'bg/s2/mid.webp')).toHaveLength(2);
    expect(f.requests.filter((r) => r === 'bg/s1/fence.webp')).toHaveLength(2);
    expect(L.state('s1')).toBe('approved'); // the retry succeeded
    expect(L.state('s2')).toBe('fallback');
    expect(L.failed()).toEqual(['bg/s2/mid.webp']);
    expect(f.warns.join('\n')).toContain('bg/s2/mid.webp');
  });

  it('AC-FE-41: an HTML answer with status 200 and a corrupt image both fail; with S1 failed every setting is normal', async () => {
    const f = fixture(full(['s1'], { 'bg/s1/near.webp': { type: 'text/html' } }));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    expect(L.state('s3')).toBe('normal');
    expect(L.layerSet('s3')).toBeNull();
    const g = fixture(full(['s1']), { decodeFails: new Set(['bg/s1/mid.webp']) });
    const M = createLayerLoader(BASE, g.deps);
    await M.load(NY);
    expect(M.layerSet('s1')).toBeNull();
    expect(M.failed()).toEqual(['bg/s1/mid.webp']);
    expect(M.trace().layers.s1).toEqual({ state: 'normal', decoded: false });
  });

  it('AC-FE-41, AC-FE-14: a failed sheet leaves its animation off; a missing index lists nothing', async () => {
    const f = fixture(full(['s1'], { 'anim/lion.webp': { status: 404 } }));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    expect(L.sheet('lion')).toBeNull();
    expect(L.sheet('crowd')).toHaveLength(1);
    const g = fixture({});
    const M = createLayerLoader(BASE, g.deps);
    await M.load(NY);
    expect(M.state('s1')).toBe('normal');
    expect(M.failed()).toContain('bg/index.json');
  });

  it('WI-20261224-01 AC-FE-19: the prop sheets load by the list they serve; a missing prop or sky pass leaves only itself out, with no notice', async () => {
    const passes = { dragon: ['dragon.webp'], skyLanterns: ['sky-lantern.webp'], kites: ['kite.webp'] };
    const parts = { 'anim/parts.json': { body: { lion: ['lion.webp'], ...passes } }, 'anim/dragon.webp': ok, 'anim/sky-lantern.webp': ok, 'anim/kite.webp': ok };
    const f = fixture(full(['s1'], parts));
    const L = createLayerLoader(BASE, f.deps);
    await L.load(NY);
    const mine = ['stall', 'nearProp', 'decor', 'drum', 'dragon', 'skyLanterns', 'kites'];
    for (const p of mine) expect(L.sheet(p), p).toHaveLength(1);
    const files = [...PROPS, 'anim/dragon.webp', 'anim/sky-lantern.webp', 'anim/kite.webp'];
    for (const [i, file] of files.entries()) {
      for (const bad of [{ files: { [file]: { status: 404 } } }, { files: {}, decodeFails: new Set([file]) }]) {
        const g = fixture(full(['s1'], { ...parts, ...bad.files }), { decodeFails: bad.decodeFails });
        const M = createLayerLoader(BASE, g.deps);
        await M.load(NY);
        expect(mine.filter((p) => M.sheet(p) === null), file).toEqual([mine[i]]);
        expect(M.failed(), file).toEqual([]);
        expect(M.state('s1')).toBe('approved');
      }
    }
  });

  it('AC-FE-41: a late decode of an older pick is closed and dropped (FAQ Q-02); Normal and Christmas fetch nothing', async () => {
    const f = fixture(full(['s1']), { holdDecode: true });
    const L = createLayerLoader(BASE, f.deps);
    const first = L.load(NY);
    await settle();
    await settle();
    await L.load(themeById('normal')!);
    f.release();
    await first;
    expect(f.bitmaps.length).toBeGreaterThan(0);
    expect(f.bitmaps.every((b) => b.closed)).toBe(true);
    expect(L.layerSet('s1')).toBeNull();
    const before = f.requests.length;
    await L.load(themeById('christmas')!);
    expect(f.requests.length).toBe(before);
    expect(L.trace().layers.s1).toEqual({ state: 'normal', decoded: false });
  });

  it('AC-FE-41: decode is createImageBitmap (off the main thread); nothing reads a clock or random', () => {
    expect(layersSource).toMatch(/createImageBitmap\(b, \{ imageOrientation: 'flipY' \}\)/);
    expect(layersSource).not.toMatch(/Math\.random|\bDate\b|performance\.now/);
  });
});

describe('performance marks (FE-code-3-05)', () => {
  it('marks only when the harness turns them on', async () => {
    const { nyMark, setMarks } = await import('./layers');
    performance.clearMarks();
    nyMark('off');
    setMarks(true);
    nyMark('on');
    setMarks(false);
    expect(performance.getEntriesByType('mark').map((m) => m.name)).toEqual(['ny on']);
  });
});
