// No WebGL, and the build under a GitHub Pages project path (AC-FE-11 b, AC-FE-12): TC-17, TC-18.
import { existsSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { app, dealButton, evidence, fillSetup, names, openApp, raceToPodium, setLang, toReady } from './app-helpers';

// The second preview's origin: 4174 by playwright.config.ts; a run on other ports (another preview holds 4173/4174) sets it.
const SUBPATH_ORIGIN = process.env.E2E_SUBPATH_ORIGIN ?? 'http://127.0.0.1:4174';

test('TC-17: no WebGL blocks the game with a panel on Setup', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null;
      return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof orig;
  });
  await openApp(page, '', 'webgl');
  await expect(page.getByRole('alert')).toHaveText('Trình duyệt này không vẽ được cuộc đua vì không có WebGL. Chia vai bị tắt.');
  await fillSetup(page, ['An', 'Bình']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  await dealButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(app(page)).not.toHaveAttribute('data-state', /./);
  await evidence(page, 'setup-error-webgl-vi');
  await setLang(page, 'en');
  await expect(page.getByRole('alert')).toHaveText('This browser cannot draw the race because WebGL is unavailable. Dealing is off.');
  // NFR-14 for the panel TC-15 never reaches: no clipping or ellipsis in either language.
  for (const lang of ['en', 'vi'] as const) {
    await setLang(page, lang);
    const fit = await page.getByRole('alert').locator('p').evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight, to: getComputedStyle(e).textOverflow }));
    expect(fit.sw).toBeLessThanOrEqual(fit.cw);
    expect(fit.sh).toBeLessThanOrEqual(fit.ch + 1);
    expect(fit.to).not.toBe('ellipsis');
  }
  await setLang(page, 'en');
  await evidence(page, 'setup-error-webgl-en');
});

test('TC-18: the build works from a project path', async ({ page }) => {
  test.setTimeout(120_000);
  // dist/ as built by the first web server (pnpm build)
  expect(existsSync('dist/.nojekyll')).toBe(true);
  expect(readdirSync('dist/assets').filter((f) => /^role-roster-195-.*\.json$/.test(f))).toHaveLength(1);

  const statuses: { url: string; status: number }[] = [];
  page.on('response', (r) => statuses.push({ url: r.url(), status: r.status() }));
  await page.goto(`${SUBPATH_ORIGIN}/werewolf-racing/`);
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  const initial = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .concat(performance.getEntriesByType('navigation'))
      .filter((r) => !r.name.includes('/art/'))
      .reduce((a, r) => a + (r as PerformanceResourceTiming).encodedBodySize, 0),
  );
  console.log(`TC-18 initial download without character art: ${initial} B`);
  expect(initial).toBeLessThanOrEqual(15 * 1024 * 1024);

  await toReady(page, names(5), 30);
  await raceToPodium(page);
  const roster = statuses.filter((s) => /\/werewolf-racing\/assets\/role-roster-195-.*\.json$/.test(s.url));
  expect(roster.map((s) => s.status)).toEqual([200]);
  const strips = statuses.filter((s) => s.url.includes('/werewolf-racing/art/'));
  expect(strips.length).toBeGreaterThan(0);
  expect(strips.filter((s) => s.status !== 200)).toEqual([]);
  expect(statuses.filter((s) => s.url.startsWith(`${SUBPATH_ORIGIN}/`) && !s.url.includes('/werewolf-racing/'))).toEqual([]);
});

