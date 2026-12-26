// Sprite strips (A-87, A-106): fetched once into memory as bytes; textures are made on demand by residency.ts.
// WI-20261222-01 (FR-173 to FR-175, A-556): one theme at a time; a theme other than Normal lists its drawn roles in
// <folder>/index.json, every other role loads its normal set. A pick bumps a generation and drops older answers.
import { NORMAL_FOLDER, normalTheme, type Theme } from '../styles/themes';
export const ANIMS = ['idle', 'run', 'victory', 'defeat'] as const;
export type Anim = (typeof ANIMS)[number];

const STRIP_W = 1024; // 8 frames of 128 (FR-49, CH-05)
const STRIP_H = 128;
/** WI-20261225-03 design spec "The characters": a still's side; its feet stand on y 240, a standing adult is 200 px tall. */
export const STILL = { px: 256, feet: 240, adult: 200 } as const;
/**
 * Virgo's art package (2026-12-26): a finished role's strips of 256 px cells, idle and victory in six directions (SE, SW, W, NW,
 * NE, E) and one run cycle facing E. The race draws SE to wait and to win, and NE for a runner still on the road at the end.
 */
const PACKAGE = { idle: { file: 'idle', cells: 6 }, run: { file: 'run-cycle', cells: 8 }, victory: { file: 'victory', cells: 6 }, defeat: { file: 'idle', cells: 6 } } as const;
export const viewOf = (anim: Anim): number => (anim === 'defeat' ? 4 : 0);
const CONCURRENCY = 6;

/** A strip in an art folder (FR-32, FR-172); relative under `base: './'`, so it works under a GitHub Pages project path. */
export function stripUrl(folder: string, roleId: string, anim: Anim): string {
  return `${import.meta.env.BASE_URL}${folder}/${roleId}/${anim}.webp`;
}

// Role id -> the folder its stored strips came from (AC-FE-03 c).
const source = new Map<string, string>();

/** The strip from the folder the role's strips came from (AC-FE-03 c); the normal folder until a theme set loaded. */
export function spriteUrl(roleId: string, anim: Anim): string {
  if (theme.stills) return hasPackage(roleId) ? stripUrlOf(theme.stills, roleId, anim) : stillUrl(standIns(theme.stills), roleId);
  return stripUrl(source.get(roleId) ?? NORMAL_FOLDER, roleId, anim);
}

const stillUrl = (folder: string, roleId: string): string => `${import.meta.env.BASE_URL}${folder}/${roleId}.webp`;
const stripUrlOf = (stills: string, roleId: string, anim: Anim): string => `${import.meta.env.BASE_URL}${stills}/${roleId}/${PACKAGE[anim].file}.webp`;
const standIns = (stills: string): string => `${stills}/stand-in`;
/** WI-20261225-03: the role runs on its own art package, not on a stand-in moved by code. */
export const hasPackage = (roleId: string): boolean => !!theme.stills && source.get(roleId) === theme.stills;
/** WI-20261225-03: spriteUrl gives 256 px art whose first cell faces the viewer, not a strip of 8 frames of 128, for this role. */
export const isStill = (roleId: string): boolean => !!theme.stills && !failedSet.has(roleId);

/** The FR-31 placeholder set, outside the roster's sprite folder (A-109). */
export function placeholderUrl(anim: Anim): string {
  return `${import.meta.env.BASE_URL}art/fallback/PLACEHOLDER/${anim}.webp`;
}

// Role id -> its four strips. A role is present only when all four passed (FR-49).
const store = new Map<string, Record<Anim, Blob>>();
const failedSet = new Set<string>();
/** Roles whose last preload failed: drawn with the placeholder, never counted as pop-in (AC-FE-07 c). */
export const failedRoles: ReadonlySet<string> = failedSet;

export function stripBlob(roleId: string, anim: Anim): Blob | undefined {
  return store.get(roleId)?.[anim];
}

/** Fetches and size-checks one strip (or a still); returns the bytes, or throws with the reason. */
export async function fetchStrip(url: string, w: number = STRIP_W, h: number = STRIP_H): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  // vite preview and GitHub Pages can answer a missing file with an HTML page and status 200.
  if (!type.startsWith('image/')) throw new Error(`${url}: not an image (${type || 'no content-type'})`);
  const blob = await res.blob();
  const bmp = await createImageBitmap(blob);
  const { width, height } = bmp;
  bmp.close(); // keep bytes, not pixels: 780 decoded strips would be about 400 MB
  if (width !== w || height !== h) throw new Error(`${url}: ${width}x${height}, want ${w}x${h}`);
  return blob;
}

let theme: Theme = normalTheme();
let generation = 0;
let index: Promise<ReadonlySet<string>> | null = null;
let celebrate: Promise<ReadonlySet<string>> | null = null;

/** FR-175: switches the art theme; clears both caches' bytes here (the arena resets its textures). Same theme and same look: no-op. */
export function setArtTheme(next: Theme): number {
  if (next.id === theme.id && next.stills === theme.stills) return generation;
  theme = next;
  generation++;
  store.clear();
  failedSet.clear();
  source.clear();
  index = null;
  celebrate = null;
  return generation;
}

/** The current pick's generation: the shell drops a preload's result from an earlier one (Q-02). */
export const artGeneration = (): number => generation;

/** WI-20261223-02 FR-232: the role index retries once after this, then the CR-02 notice shows. */
export const INDEX_RETRY_MS = 2000;
let indexListener: ((failed: boolean) => void) | null = null;
/** The shell's CR-02 notice: told after each pick's index read (and each Try again) whether the index failed. */
export const onIndexState = (fn: ((failed: boolean) => void) | null): void => {
  indexListener = fn;
};
const reportIndex = (failed: boolean, g: number) => {
  if (g === generation) indexListener?.(failed);
};

/** One read of the theme's index: non-OK, a network error or anything but an array of strings fails; `[]` is fine. */
async function readIndex(folder: string): Promise<ReadonlySet<string>> {
  const r = await fetch(`${import.meta.env.BASE_URL}${folder}/index.json`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const ids: unknown = await r.json();
  if (!Array.isArray(ids) || ids.some((x) => typeof x !== 'string')) throw new Error('not a list of role ids');
  return new Set(ids as string[]);
}

/**
 * The theme's index, read once per pick; after a failure read once more after INDEX_RETRY_MS (FR-232). A file that
 * still fails lists no role (A-556), so every role loads its normal set, and the shell shows the CR-02 notice.
 */
function listed(): Promise<ReadonlySet<string>> {
  // WI-20261225-03 FR-353, ruling G-04: a failed list of approved stills gives stand-ins and a console line, no notice
  if (theme.stills)
    return (index ??= readIndex(theme.stills).catch((e: unknown) => {
      console.warn(`arena: approved stills: ${e instanceof Error ? e.message : String(e)}`);
      return new Set<string>();
    }));
  if (theme.folder === NORMAL_FOLDER) return Promise.resolve(new Set());
  void celebrateListed(); // AC-FE-49: read with index.json at the pick
  const { folder } = theme;
  const g = generation;
  index ??= readIndex(folder)
    .catch(() => new Promise((ok) => setTimeout(ok, INDEX_RETRY_MS)).then(() => readIndex(folder)))
    .then(
      (ids) => (reportIndex(false, g), ids),
      () => (reportIndex(true, g), new Set<string>()),
    );
  return index;
}

/**
 * WI-20261223-02 FR-286, AC-FE-49: the theme folder's celebrate.json, the roles whose podium celebrate clip passed its
 * gate; read once per pick. A missing or bad file lists none, with no notice. Only a theme with UI ornaments has the clip
 * (so the other themes' podiums make no extra request).
 */
export function celebrateListed(): Promise<ReadonlySet<string>> {
  if (theme.folder === NORMAL_FOLDER || !theme.ornament) return Promise.resolve(new Set());
  celebrate ??= fetch(`${import.meta.env.BASE_URL}${theme.folder}/celebrate.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((ids: unknown) => new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []))
    .catch(() => new Set<string>());
  return celebrate;
}
/** A listed role's celebrate strip in the current theme's folder (8 frames of 128, like victory). */
export const celebrateUrl = (roleId: string): string => `${import.meta.env.BASE_URL}${theme.folder}/${roleId}/celebrate.webp`;

/**
 * FR-232, ruling G-04: Try again: exactly one more read of the current theme's index. Null on a failure or after a later
 * pick, and nothing changes. Else the change itself, for the caller to run when no race shows the strips (RV-fe-1-04): the
 * strips start over (a new generation; the caller preloads again and resets the arena's textures). It answers false, and
 * does nothing, once a later pick owns the art.
 */
export async function retryArtTheme(): Promise<(() => boolean) | null> {
  if (theme.folder === NORMAL_FOLDER) return null;
  const g = generation;
  try {
    const ids = await readIndex(theme.folder);
    if (g !== generation) return null;
    return () => {
      if (g !== generation) return false;
      generation++;
      store.clear();
      failedSet.clear();
      source.clear();
      index = Promise.resolve(ids);
      reportIndex(false, generation);
      return true;
    };
  } catch {
    reportIndex(true, g);
    return null;
  }
}

/** The four strips from one folder; any one failing fails the set (G-08). */
const fetchSet = async (folder: string, roleId: string) => {
  const blobs = await Promise.all(ANIMS.map((a) => fetchStrip(stripUrl(folder, roleId, a))));
  return { folder, blobs: { idle: blobs[0], run: blobs[1], victory: blobs[2], defeat: blobs[3] } as Record<Anim, Blob> };
};

/** WI-20261225-03 FR-353: the role's own art package, else its stand-in: one still for all four animations. */
async function loadStill(stills: string, roleId: string, approved: boolean): Promise<{ folder: string; blobs: Record<Anim, Blob> }> {
  if (approved)
    try {
      const [idle, run, victory] = await Promise.all((['idle', 'run', 'victory'] as const).map((a) => fetchStrip(stripUrlOf(stills, roleId, a), PACKAGE[a].cells * STILL.px, STILL.px)));
      return { folder: stills, blobs: { idle, run, victory, defeat: idle } as Record<Anim, Blob> };
    } catch (e) {
      console.warn(`arena: role ${roleId} uses its stand-in: ${e instanceof Error ? e.message : String(e)}`);
    }
  const folder = standIns(stills);
  const b = await fetchStrip(stillUrl(folder, roleId), STILL.px, STILL.px);
  return { folder, blobs: { idle: b, run: b, victory: b, defeat: b } };
}

/** The theme set if listed, else (or on failure) the normal set; logs once when the role is not on its theme set (FR-174). */
async function loadRole(roleId: string, ids: ReadonlySet<string>): Promise<{ folder: string; blobs: Record<Anim, Blob> }> {
  const t = theme; // RV-fe-1-03: the pick this load belongs to, even if the host picks again while it runs
  const g = generation;
  if (t.stills) return loadStill(t.stills, roleId, ids.has(roleId));
  if (t.folder === NORMAL_FOLDER) return fetchSet(NORMAL_FOLDER, roleId);
  const why = ids.has(roleId) ? 'failed' : 'unlisted';
  if (why === 'failed') {
    try {
      return await fetchSet(t.folder, roleId);
    } catch {
      // falls back to the normal set below, unless a later pick has dropped this load
      if (g !== generation) throw Object.assign(new Error('dropped'), { logged: true });
    }
  }
  const tag = `arena: role ${roleId} theme ${t.id} uses`;
  try {
    const set = await fetchSet(NORMAL_FOLDER, roleId);
    (why === 'failed' ? console.warn : console.info)(`${tag} normal (${why})`);
    return set;
  } catch (e) {
    console.warn(`${tag} placeholder (${why})`);
    throw Object.assign(e instanceof Error ? e : new Error(String(e)), { logged: true });
  }
}

/** Fetches every role's four strips once. Never rejects: a failed role is listed, warned once and drawn with the placeholder. */
export async function preloadArt(
  roleIds: readonly string[],
  onProgress?: (loaded: number, total: number) => void,
): Promise<{ loaded: number; failed: string[] }> {
  const ids = [...new Set(roleIds)];
  const failed: string[] = [];
  let done = 0;
  let next = 0;
  const gen = generation;
  const list = await listed();
  const worker = async () => {
    while (next < ids.length && gen === generation) {
      const id = ids[next++] as string;
      if (!store.has(id)) {
        try {
          const set = await loadRole(id, list);
          if (gen !== generation) return; // a later pick: drop this answer (Q-02)
          failedSet.delete(id);
          source.set(id, set.folder);
          store.set(id, set.blobs);
        } catch (e) {
          if (gen !== generation) return;
          failed.push(id);
          failedSet.add(id);
          if (!(e as { logged?: boolean }).logged) console.warn(`arena: role ${id} uses the placeholder: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      try {
        onProgress?.(++done, ids.length);
      } catch {
        // A caller's progress display failing must not stop the load (RV-FE-18): §7 says never rejects.
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, ids.length) }, worker));
  failed.sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
  return { loaded: ids.length - failed.length, failed };
}
