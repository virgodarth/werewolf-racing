// Reveal (AC-FE-03, AC-FE-04, AC-FE-07 b): TC-07, TC-08, TC-21.
import { expect, test } from '@playwright/test';
import { dealButton, evidence, fillSetup, langFromStartLine, LONG_NAME, names, openApp, raceToPodium, screen, setLang, startButton, stateIs, toLineButton, toReady, toReveal } from './app-helpers';

import { foldName as fold } from '../src/arena/find'; // the A-66 fold itself, not a copy (RV-QA-09)

test('TC-07 a: the Reveal of 200 runners at 1920x1080', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openApp(page, '?seed=3');
  const list = names(199);
  list.splice(7, 0, LONG_NAME);
  await fillSetup(page, list, 60);
  await dealButton(page).click();
  const opened = Date.now();
  await expect(screen(page, 'reveal')).toBeVisible();
  await expect(page.locator('.card.down').first()).toBeVisible(); // face-down first
  await evidence(page, 'reveal-loading-dealing-vi');
  await expect(toLineButton(page)).toBeFocused({ timeout: 3_000 });
  expect(Date.now() - opened).toBeLessThanOrEqual(3_500); // 3 s plus the test's own round trips
  await stateIs(page, 'READY');
  await expect(page.locator('.card.down')).toHaveCount(0);

  // Four faction bands with counts, in roster order, each sorted by the A-66 fold
  const bands = page.locator('.band');
  await expect(bands).toHaveCount(4);
  await expect(page.locator('.band-head .fchip')).toHaveText(['Dân Làng', 'Ma Sói', 'Độc Lập', 'Đặc Biệt']);
  let total = 0;
  for (let i = 0; i < 4; i++) {
    const cardNames = await bands.nth(i).locator('.card-name').allTextContents();
    await expect(bands.nth(i).locator('.band-count')).toHaveText(`${cardNames.length} người`);
    const keys = cardNames.map(fold);
    expect(keys).toEqual([...keys].sort());
    total += cardNames.length;
  }
  expect(total).toBe(200);
  await expect(page.locator('.reveal-summary')).toHaveText('200 người chạy, 195 vai · 5 vai được chia hai lần');
  await expect(page.locator('.badge')).toBeVisible();
  await expect(page.locator('.badge')).toHaveText('▨Hình tạm');

  // V060 in full on at most two lines; participant names carry lang="vi"
  const v060 = page.locator('.role-name', { hasText: 'Người Tạo Bằng Chứng Ngoại Phạm' }).first();
  await v060.scrollIntoViewIfNeeded();
  const box = await v060.evaluate((e) => {
    const lh = parseFloat(getComputedStyle(e).lineHeight);
    return { h: e.offsetHeight, lh, sw: e.scrollWidth, cw: e.clientWidth };
  });
  expect(box.h).toBeLessThanOrEqual(box.lh * 2 + 1);
  expect(box.sw).toBeLessThanOrEqual(box.cw);
  await expect(v060).toHaveAttribute('lang', 'vi');
  await expect(page.locator('.card-name').first()).toHaveAttribute('lang', 'vi');
  await evidence(page, 'reveal-success-vi');
  await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: set there, kept for the next Reveal (A-441)
  await toReveal(page, list, 60);
  await expect(page.locator('.reveal-summary')).toHaveText('200 runners, 195 roles · 5 roles dealt twice');
  await expect(page.locator('.role-name', { hasText: 'Alibi Maker' }).first()).toHaveAttribute('lang', 'en');
  await evidence(page, 'reveal-success-en');
});

test('TC-07 b: the reshuffle line shows only when the runners outnumber the roles', async ({ page }) => {
  await openApp(page, '?seed=3');
  await toReveal(page, names(195), 60);
  await expect(page.locator('.reveal-summary')).toHaveText('195 người chạy, 195 vai');
});

test.describe('TC-08: Find a name on the Reveal', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page, '?seed=5');
    await toReveal(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi'], 60);
  });

  test('"thu ha" scrolls to and highlights the card of "Thu Hà" for 3 s', async ({ page }) => {
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Tìm người chơi' }).fill('thu ha');
    const card = page.locator('.card', { has: page.locator('.card-name', { hasText: 'Thu Hà' }) });
    await expect(card).toHaveClass(/found/);
    await expect(card).toBeInViewport();
    await expect(page.locator('.find-live')).toHaveText('Đã tìm thấy Thu Hà');
    await expect(page.locator('.find-live')).toHaveAttribute('aria-live', 'polite');
    await evidence(page, 'reveal-success-find-one-vi');
    // The highlight lasts 3 s from when it appeared: measured in the page clock, no fixed sleep (RV-QA-01).
    const shownAt = await page.evaluate(() => performance.now());
    await expect(card).not.toHaveClass(/found/, { timeout: 4_500 });
    const heldMs = (await page.evaluate(() => performance.now())) - shownAt;
    expect(heldMs).toBeGreaterThan(2_000);
    expect(heldMs).toBeLessThan(4_000);
    await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
    await toReveal(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi'], 60);
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Find a participant' }).fill('thu');
    await expect(card).toHaveClass(/found/);
    await evidence(page, 'reveal-success-find-one-en');
  });

  test('"Linh" lists three names to choose from', async ({ page }) => {
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Tìm người chơi' }).fill('Linh');
    await expect(page.locator('.find-option')).toHaveText(['Linh An', 'Linh Bảo', 'Linh Chi']);
    await expect(page.locator('.find-live')).toHaveText('3 người khớp. Chọn một:');
    await evidence(page, 'reveal-error-find-many-vi');
    await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
    await toReveal(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi'], 60);
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Find a participant' }).fill('Linh');
    await expect(page.locator('.find-live')).toHaveText('3 runners match. Pick one:');
    await evidence(page, 'reveal-error-find-many-en');
    await page.getByRole('button', { name: 'Linh Bảo' }).click();
    await expect(page.locator('.card', { has: page.locator('.card-name', { hasText: 'Linh Bảo' }) })).toHaveClass(/found/);
    await expect(page.locator('.find-live')).toHaveText('Found Linh Bảo');
    await expect(page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Find a participant' })).toBeFocused(); // RV-FE-S3-02
  });

  test('typing on keeps one 3 s highlight, timed from the last keystroke (RV-FE-S3-01)', async ({ page }) => {
    const card = page.locator('.card', { has: page.locator('.card-name', { hasText: 'Thu Hà' }) });
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Tìm người chơi' }).pressSequentially('thu h', { delay: 400 }); // 5 single-match finds
    await expect(card).toHaveClass(/found/);
    const lastAt = await page.evaluate(() => performance.now());
    await expect(card).not.toHaveClass(/found/, { timeout: 4_500 });
    const heldMs = (await page.evaluate(() => performance.now())) - lastAt;
    expect(heldMs).toBeGreaterThan(2_500); // the first keystroke's timer would have ended it about 1.6 s early
  });

  test('"Quang" is not found, in the active language', async ({ page }) => {
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Tìm người chơi' }).fill('Quang');
    await expect(page.locator('.find-live')).toHaveText('Không tìm thấy “Quang”');
    await evidence(page, 'reveal-error-find-none-vi');
    await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
    await toReveal(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi'], 60);
    await page.locator('[data-screen=reveal]').getByRole('searchbox', { name: 'Find a participant' }).fill('Quang');
    await expect(page.locator('.find-live')).toHaveText('No runner named “Quang”');
    await evidence(page, 'reveal-error-find-none-en');
  });
});

test('TC-21: character art is slow, then missing', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/art/{sprites,themes}/**', async (route) => { // WI-20261222-01 Q-08: the theme folder too
    await new Promise((r) => setTimeout(r, 5_000));
    await route.fulfill({ status: 404, body: 'missing' });
  });
  await openApp(page, '?seed=11');
  await fillSetup(page, ['Thu Hà'], 30);
  await dealButton(page).click();
  await expect(page.locator('.art-progress')).toHaveText(/^Đang tải nhân vật \d+\/195$/);
  await expect(page.locator('.badge')).toBeVisible();
  await evidence(page, 'reveal-loading-art-vi');
  // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: the first Reveal comes before any race, so its English loading line is not reachable
  await stateIs(page, 'READY');
  await toLineButton(page).click();
  await setLang(page, 'en'); // on the start line; kept for the Podium
  await raceToPodium(page);
  const canvas = page.locator('canvas.victory');
  await expect(canvas).toHaveAttribute('data-source', 'placeholder');
  // Tinted: the drawn pixels carry colour, not the placeholder's greys.
  const coloured = await canvas.evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 200 && Math.max(d[i]!, d[i + 1]!, d[i + 2]!) - Math.min(d[i]!, d[i + 1]!, d[i + 2]!) > 30) n++;
    return n;
  });
  expect(coloured).toBeGreaterThan(100);
  await evidence(page, 'podium-loading-placeholder-en');
});
