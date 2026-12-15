import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
async function racing(page: import('@playwright/test').Page, n = 20, clock = 30) {
  await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, names(n), clock);
  await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
}
test.describe('TC-14, 15, 21, Q11-Q13, Q17, Q18, Q24', () => {
  test('TC-15 start-line list has no ranks; Top 10 from GO', async ({ page }) => {
    await racing(page);
    await expect(page.getByRole('heading', { name: 'Vạch xuất phát' })).toBeVisible();
    await expect(page.locator('[data-testid=ranked-list] li')).toHaveCount(10); // [assumed]
    await expect(page.getByText(/Dẫn đầu \d+%/)).toHaveCount(0);
    await startButton(page).click(); await stateIs(page, 'RACING', 10_000);
    await expect(page.getByRole('heading', { name: 'Top 10' })).toBeVisible();
    await expect(page.locator('ol')).toHaveCount(1); // exactly one ranked list
  });
  test('TC-14 find on the start line pins and follows for 3 s', async ({ page }) => {
    await racing(page, 200, 60);
    await page.getByTestId('find-input').fill('Người chạy 150');
    await expect(page.getByTestId('strip-pin')).toBeVisible();
    await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'true', { timeout: 5_000 });
  });
  test('TC-Q13 find: no match message; find not offered in countdown', async ({ page }) => {
    await racing(page);
    await page.getByTestId('find-input').fill('zzzz-không-có');
    await expect(page.getByTestId('find-result')).toContainText(/không|not found/i);
    await startButton(page).click();
    await expect(page.getByTestId('find-input')).toBeDisabled();
  });
  test('TC-21 FinalStretch once at race time 17 s (30 s preset)', async ({ page }) => {
    await racing(page); await startButton(page).click();
    await stateIs(page, 'RACING', 10_000);
    await expect(page.getByText('Nước rút')).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText('Nước rút')).toHaveCount(1);
  });
  test('TC-Q12 clock is a timer in m:ss, "Thời gian còn lại"', async ({ page }) => {
    await racing(page); await startButton(page).click(); await stateIs(page, 'RACING', 10_000);
    await expect(page.getByRole('timer')).toHaveText(/\d+:\d{2}/);
    await expect(page.getByText('Thời gian còn lại')).toBeVisible();
  });
  test('TC-Q14 hostile names render as text', async ({ page }) => {
    const dialogs: string[] = []; page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
    await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await toReady(page, ['<img src=x onerror=alert(1)>', 'a&b', LONG_NAME, ...names(7)], 30);
    await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
    expect(await page.locator('img[src=x]').count()).toBe(0);
    expect(dialogs).toEqual([]);
  });
  test('TC-Q11 reduced motion: race still runs', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await racing(page); await startButton(page).click(); await stateIs(page, 'RACING', 10_000);
  });
});
