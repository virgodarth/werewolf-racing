// WI-20261222-01 FAQ Q-09 (AC-FE-04 b, A-559): the canvas box's sha256 at 7 course views, harness, reduced motion,
// 1920x1080, HTML overlay hidden. A Playwright screenshot, not canvas.toDataURL(): the arena is WebGL without
// preserveDrawingBuffer, so toDataURL would read a cleared buffer. Works at the merge base (no theme parameter: Normal).
import { expect, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { waitFrames } from './helpers';

/** S1 to S5, the bridge and the finish, as journey-scenery.spec.ts places them. */
export const VIEWS = { s1: 0.1, s2: 0.3, s3: 0.45, bridge: 0.5, s4: 0.7, s5: 0.9, finish: 0.99 } as const;
export type ViewName = keyof typeof VIEWS;

/** `clock`: the race clock in seconds (WI-20261223-03 AC-FE-01: 180 for the same-speed baseline). */
export async function openScene(page: Page, query = '', reduced = true, clock = 60, lang: 'vi' | 'en' = 'vi'): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.goto(`arena.html?n=40&seed=7&clock=${clock}&lang=${lang}&hold=1${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await page.evaluate(async () => void (await document.fonts.ready));
  await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
}

/** The canvas box's PNG at one course share. */
export async function captureView(page: Page, center: number | null): Promise<Buffer> {
  if (center !== null) await page.evaluate((c) => window.__arenaTest!.viewAt(c), center);
  await waitFrames(page, 3);
  const box = (await page.locator('#arena canvas').boundingBox())!;
  return page.screenshot({ clip: box });
}

export const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

/** Distinct RGB colours in a PNG, decoded in the page (a cleared buffer has one). */
export async function distinctColours(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = new OffscreenCanvas(img.width, img.height);
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    const set = new Set<number>();
    for (let i = 0; i < d.length && set.size < 64; i += 4) set.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
    return set.size;
  }, png.toString('base64'));
}

/** `ready`: what must have drawn before the first view (WI-20261224-01: New Year's image layers). */
export async function sceneHashes(page: Page, query = '', clock = 60, lang: 'vi' | 'en' = 'vi', ready?: (page: Page) => Promise<void>): Promise<Record<ViewName, string>> {
  await openScene(page, query, true, clock, lang);
  await ready?.(page);
  const out = {} as Record<ViewName, string>;
  for (const [name, c] of Object.entries(VIEWS) as [ViewName, number][]) {
    const png = await captureView(page, c);
    expect(await distinctColours(page, png), `${name}: not a cleared buffer`).toBeGreaterThanOrEqual(8);
    out[name] = sha256(png);
  }
  return out;
}
