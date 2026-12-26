// WI-20261224-01 the background and the victory stand of a race (FR-412, FR-413), and the pictures of the screens.
// App layer only: neither pick reads or changes the race seed (BR-65).
import { suiteOn, type ScreenScene, type Theme, type VictoryStand } from '../styles/themes';

export interface Look {
  /** Null: plain dark blue. */
  scene: ScreenScene | null;
  /** Null: today's three blocks. */
  stand: VictoryStand | null;
}

/** The platform's own source, 0 up to 1; the one random call of the picks (Q-04). */
const platform = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

/** One of `list`, each equally likely and never `prev` again; the one named `pinned` when there is one. */
function pick<T extends { id: string }>(list: readonly T[], prev: T | null, pinned: string | null, draw: () => number): T | null {
  const rest = list.length > 1 ? list.filter((x) => x !== prev) : list;
  return list.find((x) => x.id === pinned) ?? rest[Math.floor(draw() * rest.length)] ?? null;
}

/**
 * The scene and the stand of the next race, two separate picks from the theme's lists while their switches are on.
 * `?scene=` and `?stand=` pin them for tests; like `?parts=` they store nothing.
 */
export function pickLook(theme: Theme, prev: Look, draw = platform, search = location.search): Look {
  const pinned = new URLSearchParams(search);
  return {
    scene: suiteOn(theme, 'screenBackground') ? pick(theme.scenes, prev.scene, pinned.get('scene'), draw) : null,
    stand: suiteOn(theme, 'victoryStand') ? pick(theme.stands, prev.stand, pinned.get('stand'), draw) : null,
  };
}

const url = (theme: Theme, file: string) => `${import.meta.env.BASE_URL}${theme.folder}/${file}.webp`;
/** `wide` from 16:9 up, `tall` for a narrower screen. */
export const shapeOf = (w: number, h: number): 'wide' | 'tall' => (w * 9 >= h * 16 ? 'wide' : 'tall');
export const sceneUrl = (t: Theme, s: ScreenScene, shape: 'wide' | 'tall') => url(t, `bg/screens/${s.id}-${shape}`);
export const standUrl = (t: Theme, s: VictoryStand) => url(t, `stands/${s.id}`);
export const sheetUrl = (t: Theme, sheet: 'ui/setup' | 'ui/screens' | 'bg/screens/stalls' | 'bg/screens/parts') => url(t, sheet);

const loaded = new Map<string, Promise<HTMLImageElement | null>>();
/** A decoded picture, or null when it fails: the caller leaves that part out. A failure is not kept, so the next screen tries again. */
export function picture(src: string): Promise<HTMLImageElement | null> {
  let p = loaded.get(src);
  if (!p) {
    const img = new Image();
    img.src = src;
    p = img.decode().then(
      () => img,
      () => (loaded.delete(src), null),
    );
    loaded.set(src, p);
  }
  return p;
}
