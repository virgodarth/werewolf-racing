// WI-20261222-01 AC-FE-03 d, e, f (FR-173 to FR-175, NFR-78, DRV-03; rulings G-02, G-03): the app's theme strips.
// The theme index is routed to list V001 and V002 and their theme strips are served from their normal files, so the
// specs see a theme folder at work before FE/art's sets are merged. Throttle: 50 Mbps down, 20 Mbps up, 20 ms (G-03).
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { app, dealButton, evidence, fillSetup, names, openApp, stateIs } from './app-helpers';

const LISTED = ['V001', 'V002'];
const STRIP = /\/art\/(sprites|themes\/[^/]+)\/([A-Z0-9]+)\/(idle|run|victory|defeat)\.webp$/;

async function themeFolder(page: Page): Promise<void> {
  await page.route('**/art/themes/christmas/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LISTED) }));
  await page.route('**/art/themes/christmas/*/*.webp', (r) => {
    const m = STRIP.exec(new URL(r.request().url()).pathname);
    if (!m) return r.fallback(); // not a role strip: the suite's stands/porch.webp
    return r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(`public/art/sprites/${m[2]}/${m[3]}.webp`) });
  });
}

async function throttle(page: Page): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: (50e6 / 8), uploadThroughput: (20e6 / 8) });
}

/** Strip requests from now on, as folder/role/anim. */
function strips(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r) => {
    const m = STRIP.exec(new URL(r.url()).pathname);
    if (m) seen.push(`${m[1]}/${m[2]}/${m[3]}`);
  });
  return seen;
}

const sceneTheme = (page: Page) => page.getByTestId('arena-root').getAttribute('data-scene-theme');

test('AC-FE-03 f: a fresh load draws Christmas (the list default); a pick of Normal then a deal draws Normal', async ({ page }) => {
  await themeFolder(page);
  const seen = strips(page);
  await openApp(page, { today: '2026-12-20' }); // WI-20261223-02 Q-08: the default case sets its own day
  await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', 'christmas', { timeout: 30_000 });
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'christmas', { timeout: 60_000 });
  for (const id of LISTED) expect(seen.filter((s) => s.startsWith(`themes/christmas/${id}/`))).toHaveLength(4);
  expect(seen.filter((s) => s.startsWith('sprites/V001/'))).toEqual([]);
  await page.locator('#setup-theme').selectOption('normal');
  await expect(app(page)).not.toHaveAttribute('data-strips-ready', 'christmas');
  await fillSetup(page, names(3), 30);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  expect(await sceneTheme(page)).toBe('normal');
  await evidence(page, 'theme-art-normal-after-pick');
});

test('AC-FE-03 d: after Christmas, a pick of Normal requests only art/sprites strips, ≤ 780, ready within 10 s at 50 Mbps', async ({ page }) => {
  test.setTimeout(120_000);
  await themeFolder(page);
  await openApp(page, { today: '2026-12-20' });
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'christmas', { timeout: 60_000 });
  await throttle(page);
  const seen = strips(page);
  const t0 = Date.now();
  await page.locator('#setup-theme').selectOption('normal');
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'normal', { timeout: 10_000 });
  const ms = Date.now() - t0;
  console.log(`AC-FE-03 d: Normal strips ready ${ms} ms after the pick; ${seen.length} strip requests`);
  expect(ms).toBeLessThanOrEqual(10_000);
  expect(seen.length).toBe(780); // RV-fe-1-02: 195 roles x 4 under Normal, none left in the store
  expect(seen.every((s) => s.startsWith('sprites/'))).toBe(true);
  // and back: Christmas again loads its listed roles from the theme folder, at most 780 plus 4 per fallback role
  seen.length = 0;
  await page.locator('#setup-theme').selectOption('christmas');
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'christmas', { timeout: 10_000 });
  expect(seen.filter((s) => s.startsWith('themes/'))).toHaveLength(LISTED.length * 4);
  expect(seen.length).toBeLessThanOrEqual(780);
});

test('AC-FE-03 e: a fresh load under Christmas at 50 Mbps, Deal the roles after 30 s on Setup: every strip ready within 10 s', async ({ page }) => {
  test.setTimeout(120_000);
  await themeFolder(page);
  await throttle(page);
  await openApp(page, { today: '2026-12-20' });
  await page.waitForTimeout(30_000); // NFR-17: the host spends 30 s on Setup
  await fillSetup(page, names(200), 60);
  const t0 = Date.now();
  await dealButton(page).click();
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'christmas', { timeout: 10_000 });
  console.log(`AC-FE-03 e: Christmas strips ready ${Date.now() - t0} ms after Deal the roles`);
  expect(Date.now() - t0).toBeLessThanOrEqual(10_000);
});
