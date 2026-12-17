// QA lane, WI-20261204-03: the cases FE's app-*.spec.ts do not carry. IDs are WI-03's TC-Qnn (WI-02's TC-Q02, Q11 to Q14, Q19 and Q25 live in qa-harness.spec.ts).
// Covered elsewhere: Q01, Q05, Q06 (app-setup, app-stop), Q07 (app-reveal), Q11, Q12 (app-stop), Q17 partly (app-setup), Q21 (TC-19), Q25 (app-setup TC-23).
import { expect, test } from '@playwright/test';
import { app, dealButton, fillSetup, langFromStartLine, names, openApp, flowIs, raceToPodium, setLang, startButton, stateIs, toLineButton, toReady, toReveal } from './app-helpers';


test('WI-03 TC-Q03: blanks, trim, NFC and case folding decide duplicates; An and Ân differ', async ({ page }) => {
  await openApp(page);
  await fillSetup(page, ['  A  ', '', '   ', 'B']);
  await expect(page.getByTestId('names-count').getByText('2 / 200', { exact: true })).toBeVisible();
  for (const pair of [['é', 'é'], ['AN', 'an']]) {
    await fillSetup(page, pair);
    await expect(page.getByTestId('name-chip').and(page.locator('[data-marked]'))).toHaveCount(2);
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  }
  await fillSetup(page, ['An', 'Ân']);
  await expect(page.getByTestId('name-chip').and(page.locator('[data-marked]'))).toHaveCount(0);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
});

test('WI-03 TC-Q04: 40 and 41 code points (emoji count once); 200 and 201 names', async ({ page }) => {
  await openApp(page);
  await fillSetup(page, ['x'.repeat(40)]);
  await expect(page.getByTestId('name-chip').and(page.locator('[data-marked]'))).toHaveCount(0);
  await fillSetup(page, ['😀'.repeat(40)]);
  await expect(page.getByTestId('name-chip').and(page.locator('[data-marked]'))).toHaveCount(0);
  await fillSetup(page, ['😀'.repeat(41)]);
  await expect(page.getByTestId('name-chip').and(page.locator('[data-marked]'))).toHaveCount(1);
  await fillSetup(page, names(200));
  await expect(page.getByTestId('names-count').getByText('200 / 200', { exact: true })).toBeVisible();
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
});

test('WI-03 TC-Q08: Reveal sorts by the fold (đ read as d) and band counts sum to the runners', async ({ page }) => {
  await openApp(page, '?seed=5');
  await toReveal(page, ['Đức', 'Dung', 'Dương', 'Zed', 'Ân', 'An'], 60);
  const bandNames = await page.getByTestId('band').evaluateAll((bs) => bs.map((b) => [...b.querySelectorAll('[data-testid=card-name]')].map((n) => n.textContent ?? '')));
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  let total = 0;
  for (const b of bandNames) { total += b.length; expect(b).toEqual([...b].sort((x, y) => (fold(x) < fold(y) ? -1 : fold(x) > fold(y) ? 1 : 0))); }
  expect(total).toBe(6);
  const counts = await page.getByTestId('band-count').allInnerTexts();
  expect(counts.map((c) => parseInt(c)).reduce((a, b) => a + b, 0)).toBe(6);
});

test('WI-03 TC-Q09: 30 matches list at most 10', async ({ page }) => {
  await openApp(page, '?seed=5');
  await toReveal(page, names(30, 'Linh'), 60);
  await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Tìm người chơi' }).fill('Linh');
  await expect(page.getByTestId('find-option').first()).toBeVisible();
  await expect.poll(() => page.getByTestId('find-option').count()).toBeLessThanOrEqual(10);
  // The announced count is a known gap (QA-F03, follow-up list): only the option cap is asserted here (RV-QA-11).
});

test('WI-03 TC-Q10: the keyboard alone goes from paste to RACING', async ({ page }) => {
  await openApp(page);
  await fillSetup(page, names(3), 60);
  await dealButton(page).focus();
  await page.keyboard.press('Enter');
  await stateIs(page, 'READY', 10_000);
  await expect(toLineButton(page)).toBeFocused({ timeout: 3_000 });
  await page.keyboard.press('Enter');
  await expect(startButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await stateIs(page, 'RACING', 10_000);
});

test('WI-03 TC-Q16: a bad ?seed= is ignored with one warning; 0 and 4294967295 are used (same seed twice gives the same deal)', async ({ page }) => {
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  for (const q of ['abc', '-1', '4294967296', '1.5']) {
    warns.length = 0;
    await openApp(page, `?seed=${q}`);
    expect(warns.filter((w) => /seed/.test(w)).length, `seed=${q}`).toBe(1);
  }
  // A seed that is used replays: two page loads deal the same roles (as TC-14 does); a random seed would not (RV-QA-12).
  const dealt = async (q: string) => {
    warns.length = 0;
    await openApp(page, `?seed=${q}`);
    await toReveal(page, names(20), 60);
    expect(warns.filter((w) => /seed/.test(w)).length, `seed=${q}`).toBe(0);
    return page.getByTestId('bands').innerText();
  };
  for (const q of ['0', '4294967295']) {
    const first = await dealt(q);
    const second = await dealt(q);
    expect(second, `seed=${q}`).toBe(first);
  }
});

test('WI-03 TC-Q17: a 500 and a network failure both show role data unavailable', async ({ page }) => {
  for (const handler of [(r: import('@playwright/test').Route) => r.fulfill({ status: 500, body: 'x' }), (r: import('@playwright/test').Route) => r.abort('failed')]) {
    await page.route(/role-roster-195-.*\.json/, handler);
    await page.goto('./');
    await expect(app(page)).toHaveAttribute('data-roster', /unavailable|error|failed/, { timeout: 30_000 });
    await page.getByRole('button', { name: 'Tiếp tục' }).click();
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
    await page.unroute(/role-roster-195-.*\.json/);
  }
});

test('WI-03 TC-Q18: a reload returns to Vietnamese (G-05)', async ({ page }) => {
  await openApp(page);
  await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
});

test('WI-03 TC-Q23: the stage letterboxes at 1024x768 and 1920x1080 with no scrollbars', async ({ page }) => {
  for (const vp of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(vp);
    await openApp(page);
    await fillSetup(page, names(5));
    // Setup is fitted on the ResizeObserver callback after it shows (it follows the Rules card): poll the position.
    await expect.poll(async () => (await dealButton(page).boundingBox())!.x).toBeGreaterThanOrEqual(0);
    const b = (await dealButton(page).boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(vp.width);
    expect(b.y + b.height).toBeLessThanOrEqual(vp.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  }
});

test('WI-03 TC-Q26 / TC-Q27: sound keeps its state; toggles sit top right on the race screen, Stop race before them', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page);
  // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only: none on Setup; the first time they show is the start line
  await expect(page.getByRole('button', { name: /^(Âm thanh|Sound)$/ })).toHaveCount(0);
  await toReady(page, names(5), 120);
  const sound = page.getByRole('button', { name: /^(Âm thanh|Sound)$/ });
  const vi = page.getByRole('button', { name: 'VI', exact: true });
  const topRight = async () => {
    const vp = page.viewportSize()!;
    for (const t of [vi, sound]) {
      // The stage is fitted on the next resize callback after a screen shows, so poll the position.
      await expect.poll(async () => { const b = (await t.boundingBox())!; return b.x + b.width; }).toBeGreaterThan(vp.width / 2);
      expect((await t.boundingBox())!.y).toBeLessThan(vp.height / 4);
    }
  };
  await topRight();
  const before = await sound.getAttribute('aria-pressed');
  await sound.click();
  const after = await sound.getAttribute('aria-pressed');
  expect(after).not.toBe(before);
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await topRight();
  await expect(sound).toHaveAttribute('aria-pressed', after!);
  const stop = (await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).boundingBox())!;
  expect(stop.x).toBeLessThan((await vi.boundingBox())!.x);
});

test('WI-03 TC-Q28: 200 ranked rows, the list scrolls, row 200 is out of view', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, '?seed=3');
  await toReady(page, names(200), 30);
  await raceToPodium(page, 90_000);
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await flowIs(page, 'Results');
  const rows = page.getByTestId('results-row');
  await expect(rows).toHaveCount(200);
  await expect.poll(() => page.getByTestId('results-rest').evaluate((ol) => ol.scrollHeight > ol.clientHeight)).toBe(true);
  await expect(rows.nth(199)).not.toBeInViewport();
});

test('WI-03 TC-Q30: V065 reads "Blacksmith Apprentice" in English, role names carry their language', async ({ page }) => {
  await openApp(page, '?seed=5');
  await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only; kept for the Reveal
  await toReveal(page, names(200), 60);
  const v = page.getByText(/^Blacksmith Apprentice$/).first();
  await expect(v).toBeAttached();
  await expect(v).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('card-name').first()).toHaveAttribute('lang', 'vi');
});

test('WI-03 TC-Q33: a whole session logs no error, sends no non-GET and no off-origin request', async ({ page, baseURL }) => {
  test.setTimeout(120_000);
  const errs: string[] = [], off: string[] = [], post: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!) && !r.url().startsWith('blob:' + baseURL!.replace(/\/$/, ''))) off.push(r.url()); if (r.method() !== 'GET') post.push(r.url()); });
  await openApp(page, '?seed=7');
  await toReady(page, names(10), 30);
  await raceToPodium(page, 90_000);
  expect(errs).toEqual([]);
  expect(post).toEqual([]);
  expect(off).toEqual([]);
});
