// Sprite strips (A-87, A-106): fetched once into memory as bytes; textures are made on demand by residency.ts.
// WI-20261222-01 (FR-173 to FR-175, A-556): one theme at a time; a theme other than Normal lists its drawn roles in
// <folder>/index.json, every other role loads its normal set. A pick bumps a generation and drops older answers.
import { NORMAL_FOLDER, normalTheme, type Theme } from '../styles/themes';
export const ANIMS = ['idle', 'run', 'victory', 'defeat'] as const;
export type Anim = (typeof ANIMS)[number];

const STRIP_W = 1024; // 8 frames of 128 (FR-49, CH-05)
const STRIP_H = 128;
const CONCURRENCY = 6;

/** A strip in an art folder (FR-32, FR-172); relative under `base: './'`, so it works under a GitHub Pages project path. */
export function stripUrl(folder: string, roleId: string, anim: Anim): string {
  return `${import.meta.env.BASE_URL}${folder}/${roleId}/${anim}.webp`;
}

// Role id -> the folder its stored strips came from (AC-FE-03 c).
const source = new Map<string, string>();

/** The strip from the folder the role's strips came from (AC-FE-03 c); the normal folder until a theme set loaded. */
export function spriteUrl(roleId: string, anim: Anim): string {
  return stripUrl(source.get(roleId) ?? NORMAL_FOLDER, roleId, anim);
}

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

/** Fetches and size-checks one strip; returns the bytes, or throws with the reason. */
export async function fetchStrip(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  // vite preview and GitHub Pages can answer a missing file with an HTML page and status 200.
  if (!type.startsWith('image/')) throw new Error(`${url}: not an image (${type || 'no content-type'})`);
  const blob = await res.blob();
  const bmp = await createImageBitmap(blob);
  const { width, height } = bmp;
  bmp.close(); // keep bytes, not pixels: 780 decoded strips would be about 400 MB
  if (width !== STRIP_W || height !== STRIP_H) throw new Error(`${url}: ${width}x${height}, want ${STRIP_W}x${STRIP_H}`);
  return blob;
}

let theme: Theme = normalTheme();
let generation = 0;
let index: Promise<ReadonlySet<string>> | null = null;

/** FR-175: switches the art theme; clears both caches' bytes here (the arena resets its textures). Same theme: no-op. */
export function setArtTheme(next: Theme): number {
  if (next.id === theme.id) return generation;
  theme = next;
  generation++;
  store.clear();
  failedSet.clear();
  source.clear();
  index = null;
  return generation;
}

/** The current pick's generation: the shell drops a preload's result from an earlier one (Q-02). */
export const artGeneration = (): number => generation;

/** The theme's index, read once per pick; a missing or bad file lists no role (A-556). */
function listed(): Promise<ReadonlySet<string>> {
  if (theme.folder === NORMAL_FOLDER) return Promise.resolve(new Set());
  index ??= fetch(`${import.meta.env.BASE_URL}${theme.folder}/index.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((ids: unknown) => new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []))
    .catch(() => new Set<string>());
  return index;
}

/** The four strips from one folder; any one failing fails the set (G-08). */
const fetchSet = async (folder: string, roleId: string) => {
  const blobs = await Promise.all(ANIMS.map((a) => fetchStrip(stripUrl(folder, roleId, a))));
  return { folder, blobs: { idle: blobs[0], run: blobs[1], victory: blobs[2], defeat: blobs[3] } as Record<Anim, Blob> };
};

/** The theme set if listed, else (or on failure) the normal set; logs once when the role is not on its theme set (FR-174). */
async function loadRole(roleId: string, ids: ReadonlySet<string>): Promise<{ folder: string; blobs: Record<Anim, Blob> }> {
  const t = theme; // RV-fe-1-03: the pick this load belongs to, even if the host picks again while it runs
  const g = generation;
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
