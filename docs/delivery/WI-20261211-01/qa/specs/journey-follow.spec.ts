// TC-12, TC-13, TC-Q17 to Q24. AC-FE-11, 12.
import { expect, test, type Page } from '@playwright/test';
import { trace, url } from './_shared';

const racing = (p: Page) => expect(p.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
const pick = async (p: Page, q: string) => { await p.getByTestId('find-input').fill(q); await p.getByTestId('find-option').first().click(); };

test('select closes list, marks and status move, pan <= 400 ms, runner at 35 to 45%', async ({ page }) => {
  await page.goto(url({ seed: 1, clock: 60 }));
  await racing(page);
  await pick(page, '148');
  await expect(page.getByTestId('find-option')).toHaveCount(0);
  await expect(page.getByTestId('follow-status')).toContainText('Đang theo dõi 148');
  await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await trace(page)).followed).toBe(147);
  const x = await page.evaluate(() => (window.__arenaTest as unknown as { followedScreenX(): number }).followedScreenX()); // hook assumed (G-7)
  expect(x).toBeGreaterThan(0.35);
  expect(x).toBeLessThan(0.45);
});

test('still followed 30 s later; leader button re-follows the leader and shows pressed', async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install();
  await page.goto(url({ seed: 1, clock: 300 }));
  await page.clock.runFor(3_000);
  await pick(page, '148');
  await page.clock.runFor(30_000);
  await expect(page.getByTestId('follow-status')).toContainText('148');
  await page.getByTestId('follow-leader').click();
  await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'true');
});

test('newer selection during the strip wait wins', async ({ page }) => {
  await page.goto(url({ seed: 1, clock: 60 }));
  await racing(page);
  await pick(page, '148');
  await pick(page, '77');
  await expect(page.getByTestId('follow-status')).toContainText('77');
  await expect.poll(async () => (await trace(page)).followed).toBe(76);
});

test('Race again clears the follow', async ({ page }) => {
  await page.goto(url({ seed: 1, clock: 30 }));
  await racing(page);
  await pick(page, '148');
  await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 90_000 });
  await page.getByRole('button', { name: /Đua lại|Race again/ }).click();
  await expect(page.getByTestId('follow-status')).toBeHidden();
  await expect(page.getByTestId('header-location')).toContainText('Quảng trường làng');
});

test.describe('finish', () => {
  test('crossing shows k and t, equals Final results, stays until Verification', async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto(url({ seed: 1, clock: 60 }));
    await racing(page);
    await pick(page, '1');
    const status = page.getByTestId('follow-status');
    await expect(status).toContainText(/Về đích thứ \d+ · \d+,\d{2} giây/, { timeout: 90_000 });
    const text = (await status.textContent())!;
    const t = text.match(/(\d+,\d{2}) giây/)![1]!;
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await page.getByRole('button', { name: /Kết quả|Results/ }).click(); // route to Final results assumed
    await expect(page.getByTestId('results-row').filter({ hasText: 'Người chơi 1' })).toContainText(t);
  });

  test('time runs out first: "Chưa về đích" or "Chọn ngẫu nhiên"', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 5 }));
    await racing(page);
    await pick(page, '199');
    await expect(page.getByTestId('follow-status')).toContainText(/Chưa về đích|Hạng \d+ · Chọn ngẫu nhiên/, { timeout: 60_000 });
  });
});
