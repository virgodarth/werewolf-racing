// QA draft v3 (WI-20261223-02, Part 1, Brief v3): TC-08, TC-Q06 to TC-Q16, TC-Q22 to TC-Q24, TC-Q36. All n/a at M1 under Q-212 (a) if version 13 is late.
// AC-FE-14 (FR-232, FR-284, A-656, A-657, A-776; rulings G-01 to G-04). Timers run in real time (A-711), so the 2 s
// retry is waited on; the three waitForTimeout calls prove an absence across that window.
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, fillSetup, langFromStartLine, names, stateIs } from './app-helpers';
import {
  BG_INDEX, LAYER_REQ, LISTED, NOTICE, namesBox, notice, openAt, requests, retryButton, routeIndex, routeSeq, sceneryNotice,
  serveLayerDir, serveThemeStrips, strips, themeSel,
} from './newyear-helpers';

const NY = '2027-01-10';
const RETRY_MS = 2_000;
const boxH = async (page: Page) => Math.round((await namesBox(page).boundingBox())!.height);

test('TC-08: role index and S1 mid layer each fail twice: both notices, CR-02 first; the race starts on the fallback scenery', async ({ page }) => {
  await routeIndex(page, 'newyear', [500]);
  await serveLayerDir(page);
  const mid = await routeSeq(page, /\/art\/themes\/newyear\/bg\/s1\/mid[^/]*\.webp$/, [500]);
  await openAt(page, NY);
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  await expect(sceneryNotice(page)).toBeVisible({ timeout: 10_000 });
  expect(mid.times).toHaveLength(2);
  const [a, b] = await Promise.all([notice(page).boundingBox(), sceneryNotice(page).boundingBox()]);
  expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height); // CR-02 first
  expect(await boxH(page)).toBe(85);
  await fillSetup(page, names(12), 30);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', 'newyear');
});

for (const lang of ['vi', 'en'] as const)
  test(`TC-Q06: a 404 role index twice shows the CR-02 notice in ${lang}, under the Theme row, names box 110 px, one retry after 2 s`, async ({ page }) => {
    const { times } = await routeIndex(page, 'newyear', [404]);
    await serveLayerDir(page);
    await openAt(page, NY);
    if (lang === 'en') await langFromStartLine(page, 'en');
    await expect(notice(page)).toBeVisible({ timeout: 10_000 });
    await expect(notice(page)).toHaveAttribute('role', 'alert');
    await expect(notice(page)).toContainText(NOTICE[lang].text);
    await expect(retryButton(page)).toHaveText(NOTICE[lang].retry);
    const [sel, n, box] = await Promise.all([themeSel(page).boundingBox(), notice(page).boundingBox(), namesBox(page).boundingBox()]);
    expect(n!.y).toBeGreaterThanOrEqual(sel!.y + sel!.height);
    expect(n!.y + n!.height).toBeLessThanOrEqual(box!.y);
    expect(await boxH(page)).toBe(110);
    expect(times).toHaveLength(2);
    expect(times[1]! - times[0]!).toBeGreaterThanOrEqual(RETRY_MS - 100);
  });

test('TC-Q07: a network failure twice shows the CR-02 notice', async ({ page }) => {
  const { times } = await routeIndex(page, 'newyear', ['abort']);
  await openAt(page, NY);
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  expect(times).toHaveLength(2);
});

for (const body of ['{}', '[1, 2]', '["V001", null]', 'not json'])
  test(`TC-Q08: a malformed role index ${body} shows the CR-02 notice`, async ({ page }) => {
    await routeIndex(page, 'newyear', [{ body }]);
    await openAt(page, NY);
    await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  });

test('TC-Q09: a valid empty role index is success: no notice, one request, only sprites strips', async ({ page }) => {
  const { times } = await routeIndex(page, 'newyear', [[]]);
  const seen = strips(page);
  await openAt(page, NY);
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 60_000 });
  await page.waitForTimeout(RETRY_MS + 1_000); // absence across the retry window
  await expect(notice(page)).toHaveCount(0);
  expect(times).toHaveLength(1);
  expect(seen.every((s) => s.includes('/art/sprites/'))).toBe(true);
});

test('TC-Q10: the retry succeeds on its own: the notice never shows', async ({ page }) => {
  const { times } = await routeIndex(page, 'newyear', [500, LISTED]);
  await serveThemeStrips(page, 'newyear');
  let shown = false;
  await page.exposeFunction('__qaNoticeShown', () => { shown = true; });
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('[data-testid=theme-notice]')) (window as unknown as { __qaNoticeShown: () => void }).__qaNoticeShown();
    }).observe(document, { childList: true, subtree: true });
  });
  await openAt(page, NY);
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 60_000 });
  expect(times).toHaveLength(2);
  expect(shown).toBe(false);
});

for (const lang of ['en', 'vi'] as const)
  test(`TC-Q11: Try again while busy (${lang}): busy label, aria-disabled, focusable, one request per press; a failure re-inserts the alert`, async ({ page }) => {
    const idx = await routeIndex(page, 'newyear', [500, 500, 'hold', 500]);
    await openAt(page, NY);
    if (lang === 'en') await langFromStartLine(page, 'en');
    await expect(notice(page)).toBeVisible({ timeout: 10_000 });
    const oldAlert = await notice(page).elementHandle();
    await retryButton(page).click();
    await expect(retryButton(page)).toHaveText(NOTICE[lang].busy);
    await expect(retryButton(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(retryButton(page)).not.toHaveAttribute('disabled', /.*/);
    await retryButton(page).focus();
    await expect(retryButton(page)).toBeFocused();
    await retryButton(page).click();
    expect(idx.times).toHaveLength(3); // the press while busy adds none
    idx.release();
    await expect(retryButton(page)).toHaveText(NOTICE[lang].retry, { timeout: 10_000 });
    await expect(retryButton(page)).not.toHaveAttribute('aria-disabled', 'true');
    await page.waitForTimeout(RETRY_MS + 500); // ruling G-04: no extra 2 s retry after a press
    expect(idx.times).toHaveLength(3);
    expect(await oldAlert!.evaluate((e) => e.isConnected)).toBe(false); // ruling G-03: re-inserted, announced again
  });

test('TC-Q12: a successful Try again from the keyboard moves focus to the theme select and loads New Year strips', async ({ page }) => {
  await routeIndex(page, 'newyear', [500, 500, LISTED]);
  await serveThemeStrips(page, 'newyear');
  await openAt(page, NY);
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  await retryButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(notice(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(themeSel(page)).toBeFocused();
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 30_000 });
});

test.describe('TC-Q13: picking another theme clears the notices', () => {
  test('TC-Q13 step 1: pick Christmas: notice gone, one Christmas index request', async ({ page }) => {
    await routeIndex(page, 'newyear', [500]);
    const xmas = await routeIndex(page, 'christmas', [LISTED]);
    await openAt(page, NY);
    await expect(notice(page)).toBeVisible({ timeout: 10_000 });
    await themeSel(page).selectOption('christmas');
    await expect(notice(page)).toHaveCount(0);
    await expect.poll(() => xmas.times.length).toBe(1);
  });

  test('TC-Q13 step 2: pick Normal: both notices gone, no index, bg or anim request', async ({ page }) => {
    await routeIndex(page, 'newyear', [500]);
    await routeSeq(page, BG_INDEX, [500]);
    await openAt(page, NY);
    await expect(notice(page)).toBeVisible({ timeout: 10_000 });
    await expect(sceneryNotice(page)).toBeVisible({ timeout: 10_000 });
    const after = requests(page, /index\.json$|\/(bg|anim)\//);
    await themeSel(page).selectOption('normal');
    await expect(notice(page)).toHaveCount(0);
    await expect(sceneryNotice(page)).toHaveCount(0);
    expect(after).toEqual([]);
  });

  test('TC-Q13 step 3 (FAQ Q-02): a pick during the 2 s retry drops the stale answer', async ({ page }) => {
    const ny = await routeIndex(page, 'newyear', [500]);
    await routeIndex(page, 'christmas', [LISTED]);
    await openAt(page, NY);
    await expect.poll(() => ny.times.length).toBe(1);
    await themeSel(page).selectOption('christmas');
    await page.waitForTimeout(RETRY_MS + 2_000); // absence across the stale retry's window
    await expect(notice(page)).toHaveCount(0);
    await expect(themeSel(page)).toHaveValue('christmas');
  });
});

test('TC-Q14: the CR-02 notice shows under Christmas, never under Normal', async ({ page }) => {
  await routeIndex(page, 'christmas', [500]);
  await routeIndex(page, 'newyear', [500]);
  await openAt(page, '2026-12-20');
  await expect(themeSel(page)).toHaveValue('christmas');
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  await expect(sceneryNotice(page)).toHaveCount(0); // Christmas has no layers
  const idx = requests(page, /index\.json$/);
  await themeSel(page).selectOption('normal');
  await page.waitForTimeout(RETRY_MS + 2_000); // absence
  await expect(notice(page)).toHaveCount(0);
  expect(idx).toEqual([]);
});

test('TC-Q15: with the CR-02 notice the host deals; runners use normal strips', async ({ page }) => {
  await routeIndex(page, 'newyear', [500]);
  await openAt(page, NY);
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  const seen = strips(page);
  await fillSetup(page, names(12), 30);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', 'newyear');
  expect(seen.filter((s) => s.includes('/art/themes/'))).toEqual([]);
});

for (const size of [{ width: 1920, height: 1080 }, { width: 375, height: 812 }])
  for (const lang of ['vi', 'en'] as const)
    test(`TC-Q16: both notices at ${size.width}x${size.height} in ${lang}: no clip, 44 px button, Deal in view, Tab reaches Try again`, async ({ page }) => {
      await page.setViewportSize(size);
      await routeIndex(page, 'newyear', [500]);
      await routeSeq(page, BG_INDEX, [500]);
      await openAt(page, NY);
      if (lang === 'en') await langFromStartLine(page, 'en');
      await expect(sceneryNotice(page)).toBeVisible({ timeout: 10_000 });
      for (const n of [notice(page), sceneryNotice(page)]) {
        const clip = await n.locator('*').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
        expect(clip).toEqual([]);
      }
      expect((await retryButton(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await dealButton(page).scrollIntoViewIfNeeded();
      await expect(dealButton(page)).toBeInViewport();
      await themeSel(page).focus();
      for (let i = 0; i < 4 && !(await retryButton(page).evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
      await expect(retryButton(page)).toBeFocused();
    });

for (const lang of ['vi', 'en'] as const)
  test(`TC-Q22: bg/index.json fails twice: the scenery notice alone in ${lang}, role alert, no button, names box 130 px`, async ({ page }) => {
    const bg = await routeSeq(page, BG_INDEX, [500]);
    await routeIndex(page, 'newyear', [LISTED]);
    await serveThemeStrips(page, 'newyear');
    await openAt(page, NY);
    if (lang === 'en') await langFromStartLine(page, 'en');
    await expect(sceneryNotice(page)).toBeVisible({ timeout: 10_000 });
    await expect(sceneryNotice(page)).toHaveAttribute('role', 'alert');
    await expect(sceneryNotice(page)).toContainText(NOTICE[lang].scenery);
    await expect(sceneryNotice(page).getByRole('button')).toHaveCount(0);
    await expect(notice(page)).toHaveCount(0);
    expect(await boxH(page)).toBe(130);
    expect(bg.times).toHaveLength(2);
    const [sel, s] = await Promise.all([themeSel(page).boundingBox(), sceneryNotice(page).boundingBox()]);
    expect(s!.y).toBeGreaterThanOrEqual(sel!.y + sel!.height); // V2-N06: alone, under the Theme row
  });

// One file of each kind fails twice; the rest are served from LAYER_DIR (skipped without it: needs real layers).
for (const [kind, re] of [
  ['anchor list', /\/bg\/s1\/anchors\.json$/],
  ['layer', /\/bg\/s1\/far[^/]*\.webp$/],
  ['animation sheet', /\/anim\/crowd[^/]*\.webp$/],
] as const)
  test(`TC-Q23: a failing ${kind} is retried once, then the scenery notice; Deal still works`, async ({ page }) => {
    test.skip(!(await serveLayerDir(page)), 'needs LAYER_DIR or the placed M1 folder');
    const f = await routeSeq(page, re, [500]);
    await openAt(page, NY);
    await expect(sceneryNotice(page)).toBeVisible({ timeout: 15_000 });
    expect(f.times).toHaveLength(2);
    await fillSetup(page, names(3), 30);
    await dealButton(page).click();
    await stateIs(page, 'READY', 10_000);
  });

test('TC-Q24: no scenery notice and no bg or anim request under Normal or Christmas', async ({ page }) => {
  await routeSeq(page, BG_INDEX, [500]);
  const layer = requests(page, LAYER_REQ);
  await openAt(page, '2026-12-20'); // Christmas by date
  await themeSel(page).selectOption('normal');
  await page.waitForTimeout(RETRY_MS + 2_000); // absence
  await expect(sceneryNotice(page)).toHaveCount(0);
  expect(layer).toEqual([]);
});

test('TC-Q36: while layers load, Setup shows no spinner or notice and Deal works at once', async ({ page }) => {
  const bg = await routeSeq(page, BG_INDEX, ['hold']);
  await openAt(page, NY);
  await expect.poll(() => bg.times.length).toBe(1);
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(sceneryNotice(page)).toHaveCount(0);
  await expect(page.locator('[aria-busy=true]')).toHaveCount(0);
  await fillSetup(page, names(3), 30);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  bg.release();
});
