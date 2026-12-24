// WI-20261223-02 FR-302, AC-FE-58 (design spec 2.1 "Dev-only plate stand-in", A-853): on the Vite dev server only, while
// no S1 layer is placed, Virgo's reference plate stands in for the Chợ Tết scenery so the rest can be judged. Loaded only
// through `import.meta.env.DEV` branches (layers.ts, arena.ts), so a production build has no path to it, its file path
// or its label (NFR-153, AC-FE-59). The plate is never shipped, edited or traced (FR-265).
import type { LayerSet } from './layers';

/** The plate under the project root, served by the dev server from `docs/`; never copied under `public/`. */
export const PLATE_PATH = 'docs/discovery/werewolf-chase/design/wi-20261223-02/reference/virgo-tet-market-plate.webp';
export const LABEL = {
  en: "Stand-in: Virgo's reference plate, not shipped",
  vi: 'Ảnh tạm: ảnh tham khảo của Virgo, không phát hành',
} as const;
/** The plate's size and the rows design spec 2.1 places: its fence bottom (row 335) and the near strip (rows 885 to 941). */
export const PLATE = { w: 1672, h: 941, fenceBottom: 335, nearTop: 885 } as const;
/** Drawn at the stage width: 1,280 / 1,672 = 0.7656. */
export const PLATE_SCALE = 1280 / PLATE.w;

export type Crop = (blob: Blob, sx: number, sy: number, sw: number, sh: number) => Promise<ImageBitmap>;
const browserCrop: Crop = (blob, sx, sy, sw, sh) => createImageBitmap(blob, sx, sy, sw, sh, { imageOrientation: 'flipY' });

/**
 * The stand-in as a layer set for S1: the plate's rows down to its fence bottom as the `mid` layer, cropped at the top
 * so the fence bottom sits on the lowered track top (it scrolls with the mid layer), and rows 885 to 941 as the `near`
 * strip. Its bands override the layer bands (layer-draw.ts). No anchors: only the parts that need none animate.
 */
export async function loadStandin(base: string, trackTop: number, near: { top: number; bottom: number }, fetcher: typeof fetch = fetch, crop: Crop = browserCrop): Promise<LayerSet | null> {
  try {
    const res = await fetcher(`${base}${PLATE_PATH}`);
    if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/')) return null;
    const blob = await res.blob();
    const [upper, low] = await Promise.all([crop(blob, 0, 0, PLATE.w, PLATE.fenceBottom), crop(blob, 0, PLATE.nearTop, PLATE.w, PLATE.h - PLATE.nearTop)]);
    return {
      from: 's1',
      anchors: {},
      layers: { mid: upper, near: low },
      bands: { mid: { top: trackTop - PLATE.fenceBottom * PLATE_SCALE, bottom: trackTop }, near },
      standin: true,
    };
  } catch {
    return null; // no plate on this checkout: the Normal scenery shows, as in a build
  }
}
