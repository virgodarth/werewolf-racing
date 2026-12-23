// WI-20261222-01 QA helpers (draft; moves to e2e/ in Part 2, so imports are relative to e2e/).
// Selectors come only from the Brief §8 (`#setup-theme`) and §7 (`data-scene-theme`, `data-rim` on the arena root),
// plus test IDs the app already has (`arena-root`, `arena-stage`). Option values are assumed to be theme ids.
import { createHash } from 'node:crypto';
import { expect, type Page } from '@playwright/test';
import { flowIs } from './app-helpers';
import { waitFrames } from './helpers';

export const themeSelect = (page: Page) => page.locator('#setup-theme');
export const arenaRoot = (page: Page) => page.getByTestId('arena-root');
export const pickTheme = (page: Page, id: 'normal' | 'christmas') => themeSelect(page).selectOption(id);
/** G-02 ruling: the app root carries data-strips-ready="<theme>" once every strip of the picked theme loaded or fell back. */
export const stripsReady = (page: Page, theme: 'normal' | 'christmas', timeout = 60_000) =>
  expect(page.locator('#app')).toHaveAttribute('data-strips-ready', theme, { timeout });
export const newRaceButton = (page: Page) => page.getByRole('button', { name: /^(Cuộc đua mới|New race)$/ });

/** New race from the start line or Final results, through the Rules card when it shows, to Setup. */
export async function newRaceToSetup(page: Page): Promise<void> {
  await newRaceButton(page).click();
  await flowIs(page, /Rules|Assembly/, 10_000);
  if ((await page.locator('#app').getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await flowIs(page, 'Assembly', 10_000);
}

/** Every strip (*.webp under art/) the page requests, by path, with the time of the request and of its answer. */
export type Strip = { path: string; at: number; doneAt?: number; status?: number };
export function recordStrips(page: Page): Strip[] {
  const list: Strip[] = [];
  page.on('request', (r) => {
    const path = new URL(r.url()).pathname;
    if (/\/art\/.*\.webp$/.test(path)) list.push({ path, at: Date.now() });
  });
  page.on('response', (r) => {
    const path = new URL(r.url()).pathname;
    const s = [...list].reverse().find((x) => x.path === path && x.doneAt === undefined);
    if (s) Object.assign(s, { doneAt: Date.now(), status: r.status() });
  });
  return list;
}
export const stripsOf = (list: Strip[], id: string) => list.filter((s) => s.path.includes(`/${id}/`));

/** Console text from page load; FR-174's line is `arena: role <id> theme <theme> uses <normal|placeholder> (<unlisted|failed>)`. */
export function recordConsole(page: Page): string[] {
  const lines: string[] = [];
  page.on('console', (m) => lines.push(m.text()));
  return lines;
}
export const fallbackLines = (lines: string[], id: string) => lines.filter((l) => l.startsWith(`arena: role ${id} theme `));

/** Uncaught page errors from page load. */
export function recordPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/**
 * Answers the Christmas strip URLs of `ids` (or every role) with the role's normal strip bytes, so a case proves routing
 * without depending on which sets are gated (Gap G-09). route.fetch does not fire page 'request', so counts stay clean.
 */
export async function proxyThemeToNormal(page: Page, ids: string[] | 'all'): Promise<void> {
  await page.route('**/art/themes/christmas/*/*.webp', async (route) => {
    const href = route.request().url();
    const id = /art\/themes\/christmas\/([^/]+)\//.exec(href)![1]!;
    if (ids !== 'all' && !ids.includes(id)) return route.fallback();
    const res = await route.fetch({ url: href.replace(`art/themes/christmas/${id}/`, `art/sprites/${id}/`) });
    await route.fulfill({ response: res });
  });
}
export const answerIndex = (page: Page, body: string, status = 200) =>
  page.route('**/art/themes/christmas/index.json', (route) => route.fulfill({ status, contentType: 'application/json', body }));

/**
 * Canvas box capture (FAQ Q-09): hide every element but the canvas, wait 3 frames, screenshot clipped to the canvas box.
 * Returns the PNG's sha256 and its distinct colours (≥ 8 means not a cleared buffer).
 */
export async function canvasShot(page: Page): Promise<{ hash: string; colours: number }> {
  const style = await page.addStyleTag({ content: 'body *{visibility:hidden!important} [data-testid=arena-root] canvas{visibility:visible!important}' });
  await waitFrames(page, 3);
  const box = await page.locator('[data-testid=arena-root] canvas').first().boundingBox();
  expect(box, 'the arena canvas is on screen').not.toBeNull();
  const png = await page.screenshot({ clip: box!, animations: 'allow' });
  await style.evaluate((s) => (s as Element).remove());
  const colours = await page.evaluate(async (b64) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const g = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d')!;
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
    const set = new Set<number>();
    for (let i = 0; i < d.length; i += 4) set.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
    return set.size;
  }, png.toString('base64'));
  return { hash: createHash('sha256').update(png).digest('hex'), colours };
}

/** CDP network throttle (Gap G-03): 50 Mbps down, 20 Mbps up, 20 ms latency. Chrome only. */
export async function throttle50(page: Page): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 20,
    downloadThroughput: (50_000_000 / 8) | 0,
    uploadThroughput: (20_000_000 / 8) | 0,
  });
}
