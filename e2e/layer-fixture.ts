// WI-20261223-02 FAQ Q-09: the New Year image layers and anim sheets for the e2e specs. With LAYER_DIR (FE/art's staged
// `bg/` and `anim/`, an absolute path) the theme folder's `bg/` and `anim/` are served from it; without it, flat
// generated stand-ins (solid bands and blocks, no art) so the code paths run before FE/art stages anything.
import type { Page } from '@playwright/test';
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
const layer = (name: string): Buffer => {
  const shapes: Record<string, [number, number, (x: number, y: number) => readonly [number, number, number, number]]> = {
    'far-sky': [1200, 222, (_x, y) => [240, 150 + (y >> 2), 120, 255]],
    far: [1200, 222, (_x, y) => (y > 150 ? [120, 60, 40, 255] : [240, 150 + (y >> 2), 120, 255])],
    'far-roofs': [1200, 222, (_x, y) => (y > 150 ? [120, 60, 40, 255] : [0, 0, 0, 0])],
    mid: [1200, 228, (x, y) => (y > 80 ? [180 - (((x / 40) | 0) % 2) * 30, 110, 70, 255] : [0, 0, 0, 0])],
    fence: [1200, 64, (x, y) => (y > 40 || x % 60 < 8 ? [100, 64, 40, 255] : [0, 0, 0, 0])],
    near: [1200, 56, (x) => [80, 140 + ((x >> 5) % 2) * 30, 70, 255]],
    crowd: [6 * 80, 70, (x) => [40 * ((x / 80) | 0), 80, 200, 255]],
    lantern: [24, 36, () => [220, 40, 40, 255]],
    sun: [66, 66, (x, y) => ((x - 33) ** 2 + (y - 33) ** 2 < 900 ? [255, 220, 120, 255] : [0, 0, 0, 0])],
    cloud: [90, 30, () => [255, 255, 255, 200]],
    lion: [8 * 165, 82, (x, y) => (y > 40 ? [220, 60 + ((x / 165) | 0) * 20, 40, 255] : [240, 180, 40, 255])],
  };
  const [w, h, f] = shapes[name]!;
  return (STAND_IN[name] ??= png(w, h, f));
};
const ANCHORS = {
  crowd: [0, 150, 300, 450, 600, 750, 900, 1050].map((x) => ({ x, y: 166 })),
  lantern: [60, 260, 460, 660, 860, 1060].map((x) => ({ x, y: 90 })),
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

/** Routes the theme's `bg/` and `anim/` to LAYER_DIR, else to the stand-ins listing `listed`. Returns which was used. */
export async function routeLayers(page: Page, listed: readonly string[] = ['s1', 's5']): Promise<'LAYER_DIR' | 'stand-ins'> {
  const dir = process.env.LAYER_DIR;
  if (dir && existsSync(join(dir, 'bg/index.json'))) {
    await page.route(/\/art\/themes\/newyear\/(bg|anim)\//, (r) => {
      const rel = new URL(r.request().url()).pathname.split('/art/themes/newyear/')[1]!;
      const file = join(dir, rel);
      if (!existsSync(file)) return r.fulfill({ status: 404, body: '' });
      const type = rel.endsWith('.json') ? 'application/json' : 'image/webp';
      return r.fulfill({ status: 200, contentType: type, body: readFileSync(file) });
    });
    return 'LAYER_DIR';
  }
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/art/themes/newyear/bg/index.json', (r) => r.fulfill(json(listed)));
  await page.route(/\/art\/themes\/newyear\/bg\/s\d\/anchors\.json$/, (r) => r.fulfill(json(ANCHORS)));
  await page.route('**/art/themes/newyear/anim/parts.json', (r) => r.fulfill(json({ crowd: ['crowd.webp'], lanterns: ['lantern.webp'], sun: ['sun.webp'], clouds: ['cloud.webp'], lion: ['lion.webp'] })));
  await page.route(/\/art\/themes\/newyear\/(bg\/s\d|anim)\/[a-z-]+\.webp$/, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: layer(new URL(r.request().url()).pathname.split('/').pop()!.replace('.webp', '')) }));
  return 'stand-ins';
}
