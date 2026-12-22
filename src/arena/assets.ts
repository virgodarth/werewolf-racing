// Sprite strips (A-87, A-106): fetched once into memory as bytes; textures are made on demand by residency.ts.
export const ANIMS = ['idle', 'run', 'victory', 'defeat'] as const;
export type Anim = (typeof ANIMS)[number];

const STRIP_W = 1024; // 8 frames of 128 (FR-49, CH-05)
const STRIP_H = 128;
const CONCURRENCY = 6;

/** A strip in an art folder (FR-32, FR-172); relative under `base: './'`, so it works under a GitHub Pages project path. */
export function stripUrl(folder: string, roleId: string, anim: Anim): string {
  return `${import.meta.env.BASE_URL}${folder}/${roleId}/${anim}.webp`;
}

/** The strip from the folder the role's strips came from (AC-FE-03 c); the normal folder until a theme set loaded. */
export function spriteUrl(roleId: string, anim: Anim): string {
  return stripUrl('art/sprites', roleId, anim);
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

async function loadRole(roleId: string): Promise<void> {
  const blobs = await Promise.all(ANIMS.map((a) => fetchStrip(spriteUrl(roleId, a))));
  failedSet.delete(roleId);
  store.set(roleId, { idle: blobs[0], run: blobs[1], victory: blobs[2], defeat: blobs[3] } as Record<Anim, Blob>);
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
  const worker = async () => {
    while (next < ids.length) {
      const id = ids[next++] as string;
      if (!store.has(id)) {
        try {
          await loadRole(id);
        } catch (e) {
          failed.push(id);
          failedSet.add(id);
          console.warn(`arena: role ${id} uses the placeholder: ${e instanceof Error ? e.message : String(e)}`);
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
