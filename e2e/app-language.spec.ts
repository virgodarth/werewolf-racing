// Language and toggles on every screen (AC-FE-09 a, b, c, e): TC-15. WI-20261211-01 AC-FE-19: the toggles on the race screen only.
import { expect, test, type Page } from '@playwright/test';
import { app, continueRules, dealButton, fillSetup, flowIs, LONG_NAME, names, openApp, skipWhenOffered, startButton, stateIs, toLineButton } from './app-helpers';

/** The visible part of the page this check owns: the shown screen, plus the shell's layer and controls on the arena. */
const OWNED = '[data-screen]:not([hidden]) .app-stage, [data-screen=arena]:not([hidden]) .arena-layer, .toggles, .race-actions';

/** Elements whose text is clipped, overflows its box or ends in an ellipsis (NFR-14). */
const clipped = (page: Page) =>
  page.evaluate((sel) => {
    const bad: string[] = [];
    for (const root of document.querySelectorAll<HTMLElement>(sel)) {
      for (const e of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
        if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; // not rendered
        if (e.closest('.sr-only')) continue; // screen-reader text is 1 px by design
        const own = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
        if (!own) continue;
        const cs = getComputedStyle(e);
        // AC-FE-25 b: every text in Barlow Condensed or Be Vietnam Pro
        if (!/^["']?(Barlow Condensed|Be Vietnam Pro)/.test(cs.fontFamily)) bad.push(`font: ${e.className} "${e.textContent?.slice(0, 30)}" ${cs.fontFamily}`);
        if (cs.textOverflow === 'ellipsis') bad.push(`ellipsis: ${e.className} "${e.textContent}"`);
        if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) || e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement) continue;
        if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
          bad.push(`overflow: ${e.tagName}.${e.className} "${e.textContent?.slice(0, 50)}" ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`);
      }
    }
    return bad;
  }, OWNED);

/**
 * A-382 (T-FE-22, AC-FE-19 d): a screen without the toggles (VI/EN, sound, fullscreen are on the race screen only): none
 * shows, the language set on the race screen holds, and nothing is clipped in it.
 */
async function noTogglesCheck(page: Page, label: string, lang: 'vi' | 'en'): Promise<void> {
  for (const name of ['VI', 'EN']) await expect(page.getByRole('button', { name, exact: true }), label).toBeHidden();
  await expect(page.getByRole('button', { name: /^(Âm thanh|Sound|Toàn màn hình|Fullscreen)$/ }), label).toBeHidden();
  await expect(page.locator('html'), label).toHaveAttribute('lang', lang);
  for (const r of await page.locator('[data-screen]:not([hidden]) .role-name').all()) await expect(r).toHaveAttribute('lang', lang);
  expect(await clipped(page), `${label} ${lang}`).toEqual([]);
}

/** Switches language by the toggle and checks everything TC-15 asks of one screen state. */
async function switchAndCheck(page: Page, label: string): Promise<void> {
  const viewport = page.viewportSize()!;
  // a: the controls, top right, as aria-pressed buttons
  const vi = page.getByRole('button', { name: 'VI', exact: true });
  const en = page.getByRole('button', { name: 'EN', exact: true });
  for (const b of [vi, en, page.getByRole('button', { name: /^(Âm thanh|Sound)$/ }), page.getByRole('button', { name: /^(Toàn màn hình|Fullscreen)$/ })]) {
    await expect(b).toBeVisible();
    await expect(b).toHaveAttribute('aria-pressed', /true|false/);
    // The stage is fitted on the next resize callback after a screen shows, so poll the position.
    await expect.poll(async () => (await b.boundingBox())!.x, { message: label }).toBeGreaterThan(viewport.width * 0.6);
    expect((await b.boundingBox())!.y, label).toBeLessThan(viewport.height * 0.2);
  }
  await expect(page.getByRole('group', { name: /^(Ngôn ngữ|Language)$/ })).toBeVisible();
  const stateBefore = await app(page).getAttribute('data-state');
  const namesBefore = await page.getByTestId('setup-names').inputValue();
  for (const lang of ['en', 'vi'] as const) {
    const button = lang === 'en' ? en : vi;
    // b: every string within 200 ms of the press, measured in the page
    const ms = await button.evaluate(async (b: HTMLButtonElement, want) => {
      b.focus();
      const t0 = performance.now();
      b.click();
      while (document.documentElement.lang !== want) await new Promise((r) => requestAnimationFrame(r));
      return performance.now() - t0;
    }, lang);
    expect(ms, label).toBeLessThanOrEqual(200);
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    // c: role names carry the active language, participant names carry vi
    for (const r of await page.locator('[data-screen]:not([hidden]) .role-name').all()) await expect(r).toHaveAttribute('lang', lang);
    await expect(page.locator('[data-screen]:not([hidden]) .card-name:not([lang=vi]), [data-screen]:not([hidden]) .podium-name:not([lang=vi]), [data-screen]:not([hidden]) .results-name:not([lang=vi]), [data-screen]:not([hidden]) .standings-name:not([lang=vi])')).toHaveCount(0);
    // e: nothing clipped
    expect(await clipped(page), `${label} ${lang}`).toEqual([]);
  }
  // b: state and the names typed unchanged (the race keeps running underneath, as it should)
  const after = await app(page).getAttribute('data-state');
  if (!['RACING', 'START_COUNTDOWN', 'FINISHED'].includes(stateBefore ?? '')) expect(after, label).toBe(stateBefore);
  await expect(page.getByTestId('setup-names')).toHaveValue(namesBefore);
}

for (const size of [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
]) {
  test(`TC-15: switch the language on every screen at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(size);
    await openApp(page, '?seed=8', 'ok', 'keep');
    await noTogglesCheck(page, 'Rules', 'vi');
    await continueRules(page);
    const list = names(199);
    list.splice(0, 0, LONG_NAME); // lane 0: drawn in camera at the start
    await fillSetup(page, list, 30);
    await noTogglesCheck(page, 'Setup', 'vi');
    await dealButton(page).click();
    await stateIs(page, 'READY', 10_000);
    await noTogglesCheck(page, 'Reveal', 'vi');
    await toLineButton(page).click();
    await flowIs(page, 'Ready');
    await switchAndCheck(page, 'start line');
    await startButton(page).click();
    await stateIs(page, 'START_COUNTDOWN', 1_000);
    await switchAndCheck(page, 'countdown');
    await stateIs(page, 'RACING', 5_000);
    await page.getByRole('button', { name: 'Dừng đua' }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await switchAndCheck(page, 'racing with the Stop dialog');
    await page.keyboard.press('Escape');
    await flowIs(page, 'FinalStretch', 30_000);
    await switchAndCheck(page, 'FinalStretch');
    await flowIs(page, 'Finishing', 30_000);
    await switchAndCheck(page, 'Finishing');
    await skipWhenOffered(page);
    await flowIs(page, 'Podium', 15_000);
    await noTogglesCheck(page, 'Podium', 'vi');
    await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
    await noTogglesCheck(page, 'Final results', 'vi');
    // The stop path: Cancelled, then the standings
    await page.getByRole('button', { name: 'Đua lại' }).click();
    await flowIs(page, 'Ready');
    await startButton(page).click();
    await stateIs(page, 'RACING', 5_000);
    await page.getByRole('button', { name: 'Dừng đua' }).click();
    await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
    await expect(page.getByTestId('standings')).toBeVisible({ timeout: 3_000 });
    await noTogglesCheck(page, 'standings at stop', 'vi');
  });
}
