// WI-20261223-02 the New Year theme. date (AC-FE-03, FR-211, FR-212, A-692): the browser's calendar day picks the
// default theme on load; the host can still pick any theme.
import { expect, test } from '@playwright/test';
import { evidence, openApp } from './app-helpers';

const themeSel = (page: import('@playwright/test').Page) => page.locator('#setup-theme');
const sceneTheme = (page: import('@playwright/test').Page) => page.getByTestId('arena-root');

test.describe('date', () => {
  for (const [day, want, label] of [
    ['2027-01-10', 'newyear', 'Chúc Mừng Năm Mới'],
    ['2027-02-21', 'normal', 'Thường'],
    ['2026-12-26', 'christmas', 'Giáng Sinh'],
    ['2026-12-27', 'newyear', 'Chúc Mừng Năm Mới'],
  ] as const) {
    test(`date: on ${day} a fresh load picks ${want} and the scenery draws it`, async ({ page }) => {
      await openApp(page, { today: day });
      await expect(themeSel(page)).toHaveValue(want);
      await expect(themeSel(page).locator('option:checked')).toHaveText(label);
      await expect(sceneTheme(page)).toHaveAttribute('data-scene-theme', want, { timeout: 30_000 });
      if (day === '2027-01-10') await evidence(page, 'setup-newyear-default-success-vi');
    });
  }

  test('date: openApp pins E2E_TODAY (default 2026-12-20, Christmas) before the page loads', async ({ page }) => {
    await openApp(page);
    const day = await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    expect(day).toBe(process.env.E2E_TODAY ?? '2026-12-20');
  });
});
