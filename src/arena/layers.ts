// WI-20261223-02 image layers (FR-264, FR-269, FR-284, NFR-131, NFR-132, A-794): the theme's `bg/index.json` lists its
// approved settings; each listed setting's `anchors.json` and layer files and the `anim/` sheets (named in
// `anim/parts.json`) are fetched behind Setup. Bytes are kept; bitmaps are decoded off the main thread by
// createImageBitmap: S1, S2 and the sheets at the pick, the rest when the camera nears them. At most S1 (the fallback)
// plus the current and the next setting stay decoded. A failure is retried once after 2 s, then logged and reported;
// nothing here throws to the caller. A pick bumps the generation; late answers of an older pick are closed and dropped.
import type { Theme } from '../styles/themes';
import { BAND_Y, LOW_TRACK_TOP, TRACK_END } from './scenery-draw';

export type SettingKey = 's1' | 's2' | 's3' | 's4' | 's5';
export const SETTINGS: readonly SettingKey[] = ['s1', 's2', 's3', 's4', 's5'];
/** FR-264: S1 and S5 split the far layer into sky and roofs (the fireworks sit between them); S2 to S4 have one far. */
export const LAYER_FILES: Record<SettingKey, readonly string[]> = {
  s1: ['far-sky', 'far-roofs', 'mid', 'fence', 'near'],
  s2: ['far', 'mid', 'fence', 'near'],
  s3: ['far', 'mid', 'fence', 'near'],
  s4: ['far', 'mid', 'fence', 'near'],
  s5: ['far-sky', 'far-roofs', 'mid', 'fence', 'near'],
};
/** FAQ Q-13: one array of stage positions per kind, within the setting's tile. */
/** One anchor: a stage position in the tile; crowd groups name a sheet `variant`, branches their `kind` (FE/art's anchors.json). */
export interface AnchorPoint {
  x: number;
  y: number;
  variant?: number;
  kind?: string;
}
/** FAQ Q-13: a list per kind; anchors.json may also carry numbers (its tileWidth), which no kind reads. */
export type Anchors = Record<string, readonly AnchorPoint[] | number>;
export interface LayerSet {
  /** The setting whose files these are: the asked one, or S1 standing in for it (FR-267). */
  from: SettingKey;
  layers: Readonly<Record<string, ImageBitmap>>;
  anchors: Anchors;
  /** Bands that replace layer-draw.ts BANDS for this set (the dev stand-in's crop, FR-302). */
  bands?: Readonly<Partial<Record<'far' | 'mid' | 'fence' | 'near', { top: number; bottom: number }>>>;
  /** The dev-only plate stand-in (FR-302): never in a production build. */
  standin?: boolean;
}
/** Ruling (1): `approved` draws its own layers; `fallback` draws S1's; `normal` draws the Normal scenery (FR-267). */
export type SettingState = 'approved' | 'fallback' | 'normal';

export const RETRY_MS = 2000;

/** WI-20261224-01 FR-320: the prop sheets of a theme with a suite, by the name `sheet` gives them. */
const PROP_FILES = { stall: 'stalls', decor: 'decor', nearProp: 'near', drum: 'drum' };
/** AC-FE-19: parts whose missing file leaves only that part out: never in `failed()`, so Setup shows no notice. */
const OPTIONAL = new Set(['dragon', 'skyLanterns', 'kites', ...Object.keys(PROP_FILES)]);

/**
 * FE-code-3-05: performance marks around decodes, texture creation, setting changes and the lead banner, so a long task
 * in a race can be laid against them. Off unless the harness asks (`marks=1`): marks pile up in the timeline otherwise.
 */
let marking = false;
export const setMarks = (on: boolean): void => {
  marking = on;
};
export const nyMark = (name: string): void => {
  if (marking) performance.mark(`ny ${name}`);
};

export interface LayerDeps {
  fetch: typeof fetch;
  decode: (b: Blob) => Promise<ImageBitmap>;
  sleep: (ms: number) => Promise<void>;
  warn: (msg: string) => void;
}
const browserDeps = (): LayerDeps => ({
  fetch: (...a) => fetch(...a),
  // WebGL ignores UNPACK_FLIP_Y for an ImageBitmap, and Phaser uploads expecting it: decode flipped so it draws upright
  decode: (b) => createImageBitmap(b, { imageOrientation: 'flipY' }),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  warn: (m) => console.warn(m),
});

interface Setting {
  listed: boolean;
  failed: boolean;
  /** Bytes per layer name, once every file of the setting arrived. */
  bytes: Record<string, Blob> | null;
  anchors: Anchors | null;
  bitmaps: Record<string, ImageBitmap> | null;
  decoding: Promise<void> | null;
}

export function createLayerLoader(base: string, deps: LayerDeps = browserDeps()) {
  let gen = 0;
  let folder: string | null = null;
  let settings = new Map<SettingKey, Setting>();
  let sheets = new Map<string, ImageBitmap[] | null>();
  let failedFiles: string[] = [];
  let ready: Promise<void> = Promise.resolve();
  let current: SettingKey = 's1';
  /** FR-302: the dev-only plate stand-in and its label, loaded only under import.meta.env.DEV. */
  let standin: { set: LayerSet; label: { en: string; vi: string } } | null = null;

  /** One attempt and, after RETRY_MS, one more (FR-284); null after the second failure, logged and reported. */
  async function twice<T>(file: string, g: number, fn: () => Promise<T>, optional = false): Promise<T | null> {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await fn();
      } catch (e) {
        if (g !== gen) return null;
        if (attempt === 0) await deps.sleep(RETRY_MS);
        else {
          deps.warn(`arena: scenery ${file} failed: ${e instanceof Error ? e.message : String(e)}`);
          if (!optional) failedFiles.push(file);
        }
      }
      if (g !== gen) return null;
    }
    return null;
  }
  const url = (path: string) => `${base}${folder}/${path}`;
  async function get(path: string, kind: 'json' | 'image'): Promise<unknown> {
    const res = await deps.fetch(url(path));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get('content-type') ?? '';
    // vite preview and GitHub Pages can answer a missing file with an HTML page and status 200
    if (kind === 'image' && !type.startsWith('image/')) throw new Error(`not an image (${type || 'no content-type'})`);
    return kind === 'json' ? res.json() : res.blob();
  }
  const decodeImage = (path: string, g: number, blob: Blob, optional = false) =>
    twice(path, g, async () => {
      // FE-code-3-05: marks so a long task in a race can be laid against decodes (the perf spec reads them)
      nyMark(`decode-start ${path}`);
      const bmp = await deps.decode(blob);
      nyMark(`decode-end ${path}`);
      if (g !== gen) bmp.close(); // a later pick: drop the late decode (FAQ Q-02)
      return bmp;
    }, optional);

  async function fetchSetting(s: SettingKey, g: number): Promise<void> {
    const st = settings.get(s)!;
    const anchors = await twice(`bg/${s}/anchors.json`, g, async () => {
      const a = await get(`bg/${s}/anchors.json`, 'json');
      if (!a || typeof a !== 'object' || Array.isArray(a)) throw new Error('anchors.json is not an object');
      return a as Anchors;
    });
    const files = await Promise.all(LAYER_FILES[s].map((name) => twice(`bg/${s}/${name}.webp`, g, () => get(`bg/${s}/${name}.webp`, 'image') as Promise<Blob>)));
    if (g !== gen) return;
    if (!anchors || files.some((f) => f === null)) {
      st.failed = true;
      return;
    }
    st.anchors = anchors;
    st.bytes = Object.fromEntries(LAYER_FILES[s].map((n, i) => [n, files[i] as Blob]));
  }

  /** Decodes a fetched setting; a decode that fails twice marks the setting failed (FR-284). */
  function decodeSetting(s: SettingKey): Promise<void> {
    const st = settings.get(s);
    if (!st?.bytes || st.bitmaps || st.failed) return Promise.resolve();
    const g = gen;
    st.decoding ??= (async () => {
      const names = Object.keys(st.bytes!);
      const bmps = await Promise.all(names.map((n) => decodeImage(`bg/${s}/${n}.webp`, g, st.bytes![n]!)));
      st.decoding = null;
      if (g !== gen) return bmps.forEach((b) => b?.close());
      if (bmps.some((b) => b === null)) {
        bmps.forEach((b) => b?.close());
        st.failed = true;
        return;
      }
      // the camera may have moved on while this decoded: keep it only if still wanted
      if (!wanted().has(s)) return bmps.forEach((b) => b!.close());
      st.bitmaps = Object.fromEntries(names.map((n, i) => [n, bmps[i] as ImageBitmap]));
    })();
    return st.decoding;
  }

  async function fetchSheets(g: number, props: boolean): Promise<void> {
    const parts = await twice('anim/parts.json', g, () => get('anim/parts.json', 'json'));
    if (!parts || g !== gen) return;
    await Promise.all(
      [
        ...Object.entries(parts as Record<string, unknown>).map(([part, list]) => [part, Array.isArray(list) ? list.filter((f) => typeof f === 'string').map((f) => `anim/${f}`) : []] as const),
        ...(props ? Object.entries(PROP_FILES).map(([part, f]) => [part, [`props/${f}.webp`]] as const) : []),
      ].map(async ([part, files]) => {
        const optional = OPTIONAL.has(part);
        const bmps = await Promise.all(
          files.map(async (f) => {
            const blob = (await twice(f, g, () => get(f, 'image'), optional)) as Blob | null;
            return blob ? decodeImage(f, g, blob, optional) : null;
          }),
        );
        if (g !== gen) return bmps.forEach((b) => b?.close());
        // FR-284: an animation whose sheet failed stays off
        if (files.length === 0 || bmps.some((b) => b === null)) {
          bmps.forEach((b) => b?.close());
          sheets.set(part, null);
        } else sheets.set(part, bmps as ImageBitmap[]);
      }),
    );
  }

  /** S1 (the fallback) plus the current and the next setting (FR-269). */
  const wanted = () => new Set<SettingKey>(['s1', current, SETTINGS[Math.min(SETTINGS.indexOf(current) + 1, 4)]!]);

  function dropAll(): void {
    for (const st of settings.values()) for (const b of Object.values(st.bitmaps ?? {})) b.close();
    for (const list of sheets.values()) list?.forEach((b) => b.close());
  }

  /** Ruling (1): what a setting draws. */
  function state(s: SettingKey): SettingState {
    const own = settings.get(s);
    if (own?.listed && !own.failed && own.bytes) return 'approved';
    const s1 = settings.get('s1');
    return s1?.listed && !s1.failed && s1.bytes ? 'fallback' : 'normal';
  }
  /** The bitmaps to draw for a setting: its own, else S1's, else null (the Normal scenery; FR-267, FAQ Q-03). */
  function layerSet(s: SettingKey): LayerSet | null {
    const own = settings.get(s);
    if (own?.listed && own.bitmaps && own.anchors) return { from: s, layers: own.bitmaps, anchors: own.anchors };
    const s1 = settings.get('s1');
    return s1?.bitmaps && s1.anchors ? { from: 's1', layers: s1.bitmaps, anchors: s1.anchors } : (standin?.set ?? null);
  }

  return {
    /** FR-269: a pick. A theme with no ornaments loads nothing and every setting is `normal`. */
    load(theme: Theme): Promise<void> {
      dropAll();
      gen++;
      const g = gen;
      folder = theme.ornament ? theme.folder : null;
      settings = new Map(SETTINGS.map((s) => [s, { listed: false, failed: false, bytes: null, anchors: null, bitmaps: null, decoding: null }]));
      sheets = new Map();
      failedFiles = [];
      current = 's1';
      for (const b of Object.values(standin?.set.layers ?? {})) b.close();
      standin = null;
      if (!folder) return (ready = Promise.resolve());
      ready = (async () => {
        const index = await twice('bg/index.json', g, () => get('bg/index.json', 'json'));
        if (g !== gen) return;
        const listed = Array.isArray(index) ? SETTINGS.filter((s) => index.includes(s)) : [];
        for (const s of listed) settings.get(s)!.listed = true;
        await Promise.all([fetchSheets(g, !!theme.suite), ...listed.map((s) => fetchSetting(s, g))]);
        if (g !== gen) return;
        // S1 and S2 at the pick; a camera already further on when slow files arrive gets its own settings (RV-fe-1-05)
        await Promise.all([...wanted()].map(decodeSetting));
        // FR-302, AC-FE-58: on the dev server only, while no S1 layer is placed, the reference plate stands in
        if (import.meta.env.DEV && !settings.get('s1')!.bitmaps) {
          const m = await import('./standin');
          const set = await m.loadStandin(base, LOW_TRACK_TOP, { top: TRACK_END, bottom: BAND_Y }, deps.fetch);
          if (g === gen && set) standin = { set, label: m.LABEL };
        }
      })();
      return ready;
    },
    /** Resolves when the pick's files are fetched and S1, S2 and the sheets decoded (or failed). */
    ready: () => ready,
    /** The camera's setting: decodes it and the next one, frees the others but S1 (FR-269, NFR-131). */
    setCurrent(s: SettingKey): void {
      if (s === current) return;
      current = s;
      const want = wanted();
      for (const [k, st] of settings) {
        if (want.has(k) || !st.bitmaps) continue;
        for (const b of Object.values(st.bitmaps)) b.close();
        st.bitmaps = null;
      }
      for (const k of want) void decodeSetting(k);
    },
    state,
    layerSet,
    /** An animation part's frames, or null when its sheet is missing or failed (that animation stays off). */
    sheet: (part: string): readonly ImageBitmap[] | null => sheets.get(part) ?? null,
    /** FR-302: the stand-in's label while it draws (dev server only), else null. */
    standinLabel: () => standin?.label ?? null,
    /** Files that failed their retry, for the scenery notice (FR-284). */
    failed: (): readonly string[] => [...failedFiles],
    /** Ruling (1) and AC-FE-41: each setting's state and whether what it draws is decoded; resident texture bytes. */
    trace() {
      let bytes = 0;
      for (const st of settings.values()) for (const b of Object.values(st.bitmaps ?? {})) bytes += b.width * b.height * 4;
      for (const list of sheets.values()) for (const b of list ?? []) bytes += b.width * b.height * 4;
      const layers = Object.fromEntries(SETTINGS.map((s) => [s, { state: state(s), decoded: layerSet(s)?.from === (state(s) === 'approved' ? s : 's1') }]));
      return { layers, residentBytes: bytes, current, failed: [...failedFiles], standin: !!standin };
    },
  };
}
export type LayerLoader = ReturnType<typeof createLayerLoader>;

/** The app's one loader, under the site base (relative under `base: './'`, so it works under a project path). */
export const layers: LayerLoader = createLayerLoader(import.meta.env.BASE_URL);
