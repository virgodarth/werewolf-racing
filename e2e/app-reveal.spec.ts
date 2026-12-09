// Reveal (AC-FE-03, AC-FE-04, AC-FE-07 b): TC-07, TC-08, TC-21.
import { expect, test } from '@playwright/test';
import { dealButton, evidence, fillSetup, LONG_NAME, names, openApp, raceToWinner, screen, setLang, startButton, stateIs, toReady } from './app-helpers';

const fold = (s: string) => s.trim().normalize('NFC').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/\p{M}/gu, '');

test('TC-07: the Reveal of 200 runners at 1920x1080', async ({ page }) => {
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
  await expect(startButton(page)).toBeFocused({ timeout: 3_000 });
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
  await setLang(page, 'en');
  await expect(page.locator('.reveal-summary')).toHaveText('200 runners, 195 roles · 5 roles dealt twice');
  await expect(page.locator('.role-name', { hasText: 'Alibi Maker' }).first()).toHaveAttribute('lang', 'en');
  await evidence(page, 'reveal-success-en');
});

test('TC-07: the reshuffle line shows only when the runners outnumber the roles', async ({ page }) => {
  await openApp(page, '?seed=3');
  await toReady(page, names(195), 60);
  await expect(page.locator('.reveal-summary')).toHaveText('195 người chạy, 195 vai');
});

test.describe('TC-08: Find a name on the Reveal', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page, '?seed=5');
    await toReady(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi'], 60);
  });

  test('"thu ha" scrolls to and highlights the card of "Thu Hà" for 3 s', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Tìm tên' }).fill('thu ha');
    const card = page.locator('.card', { has: page.locator('.card-name', { hasText: 'Thu Hà' }) });
    await expect(card).toHaveClass(/found/);
    await expect(card).toBeInViewport();
    await expect(page.locator('.find-live')).toHaveText('Đã tìm thấy Thu Hà');
    await expect(page.locator('.find-live')).toHaveAttribute('aria-live', 'polite');
    await evidence(page, 'reveal-success-find-one-vi');
    await page.waitForTimeout(2_500);
    await expect(card).toHaveClass(/found/);
    await expect(card).not.toHaveClass(/found/, { timeout: 1_500 });
    await setLang(page, 'en');
    await expect(page.locator('.find-live')).toHaveText('Found Thu Hà');
    await page.getByRole('searchbox', { name: 'Find a name' }).fill('thu');
    await expect(card).toHaveClass(/found/);
    await evidence(page, 'reveal-success-find-one-en');
  });

  test('"Linh" lists three names to choose from', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Tìm tên' }).fill('Linh');
    await expect(page.locator('.find-option')).toHaveText(['Linh An', 'Linh Bảo', 'Linh Chi']);
    await expect(page.locator('.find-live')).toHaveText('3 người khớp. Chọn một:');
    await evidence(page, 'reveal-error-find-many-vi');
    await setLang(page, 'en');
    await expect(page.locator('.find-live')).toHaveText('3 runners match. Pick one:');
    await evidence(page, 'reveal-error-find-many-en');
    await page.locator('.find-option', { hasText: 'Linh Bảo' }).click();
    await expect(page.locator('.card', { has: page.locator('.card-name', { hasText: 'Linh Bảo' }) })).toHaveClass(/found/);
    await expect(page.locator('.find-live')).toHaveText('Found Linh Bảo');
  });

  test('"Quang" is not found, in the active language', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Tìm tên' }).fill('Quang');
    await expect(page.locator('.find-live')).toHaveText('Không tìm thấy “Quang”');
    await evidence(page, 'reveal-error-find-none-vi');
    await setLang(page, 'en');
    await expect(page.locator('.find-live')).toHaveText('No runner named “Quang”');
    await evidence(page, 'reveal-error-find-none-en');
  });
});

test('TC-21: character art is slow, then missing', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/art/sprites/**', async (route) => {
    await new Promise((r) => setTimeout(r, 5_000));
    await route.fulfill({ status: 404, body: 'missing' });
  });
  await openApp(page, '?seed=11');
  await fillSetup(page, ['Thu Hà'], 22);
  await dealButton(page).click();
  await expect(page.locator('.art-progress')).toHaveText(/^Đang tải nhân vật \d+\/195$/);
  await expect(page.locator('.badge')).toBeVisible();
  await evidence(page, 'reveal-loading-art-vi');
  await setLang(page, 'en');
  await expect(page.locator('.art-progress')).toHaveText(/^Loading characters \d+\/195$/);
  await evidence(page, 'reveal-loading-art-en');
  await stateIs(page, 'READY');
  await raceToWinner(page);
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
  await evidence(page, 'winner-loading-placeholder-en');
  await setLang(page, 'vi');
  await evidence(page, 'winner-loading-placeholder-vi');
});
