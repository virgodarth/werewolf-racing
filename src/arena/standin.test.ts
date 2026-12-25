// WI-20261223-02 AC-FE-58 (FR-302, A-853): the dev-only plate stand-in: its crop and scale, and that only DEV branches reach it.
import { describe, expect, it } from 'vitest';
import { LABEL, loadStandin, PLATE, PLATE_PATH, PLATE_SCALE } from './standin';
import { BANDS, planLayers } from './layer-draw';
import { planJourney } from './journey';
import { BAND_Y, LOW_TRACK_TOP, TRACK_END } from './scenery-draw';
import layersSource from './layers.ts?raw';
import arenaSource from './arena.ts?raw';
import stringsSource from '../app/strings.ts?raw';

const fakeFetch = (ok: boolean) =>
  (async () => (ok ? new Response(new Blob(['plate']), { status: 200, headers: { 'content-type': 'image/webp' } }) : new Response('<html>', { status: 200, headers: { 'content-type': 'text/html' } }))) as unknown as typeof fetch;
const crops: number[][] = [];
const fakeCrop = async (_b: Blob, sx: number, sy: number, sw: number, sh: number) => (crops.push([sx, sy, sw, sh]), { width: sw, height: sh, close() {} } as unknown as ImageBitmap);

describe('dev-only plate stand-in (AC-FE-58, FR-302)', () => {
  it('AC-FE-58: the plate at the stage width (0.7656), its fence bottom (row 335) on the lowered track top, rows 885 to 941 in the near strip', async () => {
    const set = (await loadStandin('/', LOW_TRACK_TOP, { top: TRACK_END, bottom: BAND_Y }, fakeFetch(true), fakeCrop))!;
    expect(PLATE_SCALE).toBeCloseTo(0.7656, 4);
    expect(crops).toEqual([[0, 0, 1672, 335], [0, 885, 1672, 56]]);
    expect(set.standin).toBe(true);
    expect(set.bands!.mid!.bottom).toBeCloseTo(LOW_TRACK_TOP, 9);
    expect(set.bands!.mid!.top).toBeCloseTo(LOW_TRACK_TOP - PLATE.fenceBottom * PLATE_SCALE, 9);
    const { ops } = planLayers(planJourney({ center: 0.1, span: 0.05 }, false), 500, () => set);
    const mid = ops.find((o) => o.name === 'mid')!;
    expect(mid.tileW).toBeCloseTo(1280, 6); // repeats every 1,280 px
    expect(mid.y + mid.h).toBeCloseTo(LOW_TRACK_TOP, 9);
    expect(mid.x).toBeCloseTo(-((500 * 0.6) % 1280), 6); // scrolls with the mid layer
    const near = ops.find((o) => o.name === 'near')!;
    expect([near.y, near.y + near.h]).toEqual([TRACK_END, BAND_Y]);
    expect(BANDS.near).toEqual({ top: TRACK_END, bottom: BAND_Y });
  });

  it('AC-FE-58: no plate (a checkout without it, or an HTML answer): no stand-in', async () => {
    expect(await loadStandin('/', LOW_TRACK_TOP, { top: TRACK_END, bottom: BAND_Y }, fakeFetch(false), fakeCrop)).toBeNull();
  });

  it('AC-FE-58: the labels in both languages; the module is reached only inside import.meta.env.DEV branches; strings.ts does not hold them', () => {
    expect(LABEL).toEqual({ en: "Stand-in: Virgo's reference plate, not shipped", vi: 'Ảnh tạm: ảnh tham khảo của Virgo, không phát hành' });
    expect(PLATE_PATH).toBe('docs/discovery/werewolf-chase/design/wi-20261223-02/reference/virgo-tet-market-plate.webp'); // committed on main at 383bac2
    for (const src of [layersSource, arenaSource]) {
      expect(src).not.toMatch(/^import .*standin/m); // never a static import
      for (const m of src.matchAll(/standin(?:Label)?\(|import\('\.\/standin'\)/g)) {
        const before = src.slice(Math.max(0, m.index! - 900), m.index);
        if (m[0].startsWith('import')) expect(before).toMatch(/if \(import\.meta\.env\.DEV/);
      }
    }
    expect(arenaSource).toMatch(/if \(import\.meta\.env\.DEV\) \{\n\s+\/\/ FR-302/);
    expect(stringsSource).not.toMatch(/Stand-in|Ảnh tạm|virgo-tet/);
  });
});
