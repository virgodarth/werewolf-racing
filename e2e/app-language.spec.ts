// Language and toggles on every screen (AC-FE-09 a, b, c, e): TC-15.
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, fillSetup, LONG_NAME, names, openApp, startButton, stateIs } from './app-helpers';

/** The visible part of the page this check owns: the shown screen, plus the shell's layer and controls on the arena. */
const OWNED = '[data-screen]:not([hidden]) .app-stage, [data-screen=arena]:not([hidden]) .arena-layer, .toggles, .stop-btn';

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
        if (cs.textOverflow === 'ellipsis') bad.push(`ellipsis: ${e.className} "${e.textContent}"`);
        if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) || e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement) continue;
        if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
          bad.push(`overflow: ${e.tagName}.${e.className} "${e.textContent?.slice(0, 50)}" ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`);
      }
    }
    return bad;
  }, OWNED);

/** Switches language by the toggle and checks everything TC-15 asks of one screen state. */
async function switchAndCheck(page: Page, label: string): Promise<void> {
  const viewport = page.viewportSize()!;
  // a: the controls, top right, as aria-pressed buttons
  const vi = page.getByRole('button', { name: 'Tiếng Việt', exact: true });
  const en = page.getByRole('button', { name: 'English', exact: true });
  for (const b of [vi, en, page.getByRole('button', { name: /^(Âm thanh|Sound)$/ }), page.getByRole('button', { name: /^(Toàn màn hình|Fullscreen)$/ })]) {
    await expect(b).toBeVisible();
    await expect(b).toHaveAttribute('aria-pressed', /true|false/);
    // The stage is fitted on the next resize callback after a screen shows, so poll the position.
    await expect.poll(async () => (await b.boundingBox())!.x, { message: label }).toBeGreaterThan(viewport.width * 0.6);
    expect((await b.boundingBox())!.y, label).toBeLessThan(viewport.height * 0.2);
  }
  await expect(page.getByRole('group', { name: /^(Ngôn ngữ|Language)$/ })).toBeVisible();
  const stateBefore = await app(page).getAttribute('data-state');
  const namesBefore = await page.locator('#setup-names').inputValue();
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
    expect(await page.locator('[data-screen]:not([hidden]) .card-name:not([lang=vi]), [data-screen]:not([hidden]) .rank-name:not([lang=vi])').count()).toBe(0);
    // e: nothing clipped
    expect(await clipped(page), `${label} ${lang}`).toEqual([]);
  }
  // b: state and the names typed unchanged (the race keeps running underneath, as it should)
  const after = await app(page).getAttribute('data-state');
  if (stateBefore !== 'RACING' && stateBefore !== 'START_COUNTDOWN') expect(after, label).toBe(stateBefore);
  expect(await page.locator('#setup-names').inputValue()).toBe(namesBefore);
}

for (const size of [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
]) {
  test(`TC-15: switch the language on every screen at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(size);
    await openApp(page, '?seed=8');
    const list = names(199);
    list.splice(0, 0, LONG_NAME); // lane 0: drawn in camera at the start
    await fillSetup(page, list, 60);
    await switchAndCheck(page, 'Setup');
    await dealButton(page).click();
    await stateIs(page, 'READY', 10_000);
    await switchAndCheck(page, 'Reveal');
    await startButton(page).click();
    await stateIs(page, 'START_COUNTDOWN', 1_000);
    await switchAndCheck(page, 'countdown');
    await stateIs(page, 'RACING', 5_000);
    await page.getByRole('button', { name: 'Dừng cuộc đua' }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await switchAndCheck(page, 'racing with the Stop dialog');
    await page.keyboard.press('Escape');
    await stateIs(page, 'WINNER_CELEBRATION', 60_000);
    await switchAndCheck(page, 'Winner');
  });
}
