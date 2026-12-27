// WI-20261223-02 FAQ Q-09, RV-cr-1-11: the New Year image layers and anim sheets for the e2e specs. The specs test the
// placed art (public/art/themes/newyear/bg and anim) whenever its index lists a setting. LAYER_DIR (an absolute path to
// staged `bg/` and `anim/`) is served instead when set. Flat generated stand-ins (solid bands and blocks, no art) only
// when a spec asks for them by naming the settings to list, or when this checkout has no placed art.
import { expect, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

/** A PNG of w x h from a pixel function (RGBA), with no dependency. */
export function png(w: number, h: number, rgba: (x: number, y: number) => readonly [number, number, number, number]): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(rgba(x, y), y * (w * 4 + 1) + 1 + x * 4);
  const crc = (b: Buffer) => {
    let c = ~0;
    for (const v of b) {
      c ^= v;
      for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
    return ~c >>> 0;
  };
  const chunk = (t: string, d: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(d.length);
    const td = Buffer.concat([Buffer.from(t), d]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0);
  ih.writeUInt32BE(h, 4);
  ih[8] = 8;
  ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const STAND_IN: Record<string, Buffer> = {};
/** The placed art's sizes at 1080p on the lowered horizon (far 138 px, mid 164, fence 64, near 56; the sheets' own). */
const layer = (name: string): Buffer => {
  const shapes: Record<string, [number, number, (x: number, y: number) => readonly [number, number, number, number]]> = {
    'far-sky': [1200, 138, (_x, y) => [240, 150 + (y >> 1), 120, 255]],
    far: [1200, 138, (_x, y) => (y > 92 ? [120, 60, 40, 255] : [240, 150 + (y >> 1), 120, 255])],
    'far-roofs': [1200, 138, (_x, y) => (y > 92 ? [120, 60, 40, 255] : [0, 0, 0, 0])],
    mid: [1200, 164, (x, y) => (y > 58 ? [180 - (((x / 40) | 0) % 2) * 30, 110, 70, 255] : [0, 0, 0, 0])],
    fence: [1200, 64, (x, y) => (y > 40 || x % 60 < 8 ? [100, 64, 40, 255] : [0, 0, 0, 0])],
    near: [1200, 56, (x) => [80, 140 + ((x >> 5) % 2) * 30, 70, 255]],
    crowd: [6 * 72, 54, (x) => [40 * ((x / 72) | 0), 80, 200, 255]],
    lantern: [24, 33, () => [220, 40, 40, 255]],
    branch: [120, 105, (x, y) => (Math.abs(x - 60) < 6 || y < 40 ? [242, 122, 154, 255] : [0, 0, 0, 0])],
    awning: [4 * 72, 24, (x) => [200, 60 + ((x / 72) | 0) * 30, 60, 255]],
    sun: [54, 54, (x, y) => ((x - 27) ** 2 + (y - 27) ** 2 < 700 ? [255, 220, 120, 255] : [0, 0, 0, 0])],
    cloud: [90, 27, () => [255, 255, 255, 200]],
    lion: [8 * 120, 60, (x, y) => (y > 30 ? [220, 60 + ((x / 120) | 0) * 20, 40, 255] : [240, 180, 40, 255])],
  };
  const [w, h, f] = shapes[name]!;
  return (STAND_IN[name] ??= png(w, h, f));
};
const ANCHORS = {
  crowd: [0, 150, 300, 450, 600, 750, 900, 1050].map((x) => ({ x, y: 166 })),
  lantern: [60, 260, 460, 660, 860, 1060].map((x) => ({ x, y: 90 })),
  branch: [200, 700].map((x) => ({ x, y: 101, kind: 'peach' })),
  awning: [120, 520, 920].map((x) => ({ x, y: 110 })),
  cloud: [{ x: 100, y: 58 }, { x: 700, y: 66 }],
};

/**
 * An empty New Year role index (every role on its normal strips) while this checkout has none, for specs that pause the
 * clock: a missing index waits 2 s to read again (FR-232), which a paused clock never reaches.
 */
export async function routeRoleIndex(page: Page): Promise<void> {
  if (existsSync('public/art/themes/newyear/index.json')) return;
  await page.route('**/art/themes/newyear/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
}

const PLACED = 'public/art/themes/newyear';
/** The settings the placed bg/index.json of a theme's folder lists; none when this checkout has no placed art. */
export const placedSettings = (folder = PLACED): string[] => (existsSync(join(folder, 'bg/index.json')) ? (JSON.parse(readFileSync(join(folder, 'bg/index.json'), 'utf8')) as string[]) : []);
export type LayerSource = 'placed' | 'LAYER_DIR' | 'stand-ins';
/** The source as a report names it. */
export const sourceText = (s: LayerSource): string => (s === 'placed' ? `the placed art (\`${PLACED}/bg\`, settings ${placedSettings().join(', ')}, and \`anim\`)` : s === 'LAYER_DIR' ? `LAYER_DIR \`${process.env.LAYER_DIR}\`` : 'flat generated stand-ins (not the shipped art)');

/**
 * Makes the theme's `bg/` and `anim/` available and returns which are served: the stand-ins listing `standIns` when a
 * spec names them, else LAYER_DIR, else the placed art (no route: the build's own files), else the stand-ins.
 */
export async function routeLayers(page: Page, standIns?: readonly string[]): Promise<LayerSource> {
  const dir = process.env.LAYER_DIR;
  if (!standIns && dir && existsSync(join(dir, 'bg/index.json'))) {
    await page.route(/\/art\/themes\/newyear\/(bg|anim)\//, (r) => {
      const rel = new URL(r.request().url()).pathname.split('/art/themes/newyear/')[1]!;
      const file = join(dir, rel);
      if (!existsSync(file)) return r.fulfill({ status: 404, body: '' });
      const type = rel.endsWith('.json') ? 'application/json' : 'image/webp';
      return r.fulfill({ status: 200, contentType: type, body: readFileSync(file) });
    });
    return 'LAYER_DIR';
  }
  if (!standIns && placedSettings().length > 0) return 'placed';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/art/themes/newyear/bg/index.json', (r) => r.fulfill(json(standIns ?? ['s1', 's5'])));
  await page.route(/\/art\/themes\/newyear\/bg\/s\d\/anchors\.json$/, (r) => r.fulfill(json(ANCHORS)));
  await page.route('**/art/themes/newyear/anim/parts.json', (r) => r.fulfill(json({ crowd: ['crowd.webp'], lanterns: ['lantern.webp'], branches: ['branch.webp'], awnings: ['awning.webp'], sun: ['sun.webp'], clouds: ['cloud.webp'], lion: ['lion.webp'] })));
  await page.route(/\/art\/themes\/newyear\/(bg\/s\d|anim)\/[a-z-]+\.webp$/, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: layer(new URL(r.request().url()).pathname.split('/').pop()!.replace('.webp', '')) }));
  return 'stand-ins';
}

/**
 * On the harness page: the theme's own scenery is what draws. S1 is approved and decoded, no layer, anchor list or sheet
 * failed, and bitmaps are resident. A spec that measures New Year calls this, so a fall-back to Normal can't pass as it.
 */
export async function sceneryDrawn(page: Page): Promise<void> {
  const read = () => page.evaluate(() => (window.__arenaTest?.trace() ?? null) as { layers: Record<string, { state: string; decoded: boolean }>; layersFailed: string[]; layerBytes: number } | null); // null until the harness page has mounted
  await expect.poll(async () => (await read())?.layers.s1, { message: 'S1 layers approved and decoded', timeout: 30_000 }).toEqual({ state: 'approved', decoded: true });
  const t = (await read())!;
  expect(t.layersFailed, 'no layer, anchor list or sheet failed').toEqual([]);
  expect(t.layerBytes, 'layer bitmaps resident').toBeGreaterThan(1_000_000);
}
