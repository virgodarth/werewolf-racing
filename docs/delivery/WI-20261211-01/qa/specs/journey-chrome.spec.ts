// TC-09, TC-14, TC-Q08, TC-Q13, TC-Q37. AC-FE-07, 09, 14, 17 f.
import { expect, test } from '@playwright/test';
import { langs, sizes, url } from './_shared';

for (const size of sizes) for (const lang of langs) {
  test.describe(`${size.width}x${size.height} ${lang}`, () => {
    test.use({ viewport: size });

    test('label: hidden prefix, no live region, >= 18 px at 1080p scale, absent on results', async ({ page }) => {
      await page.goto(url({ lang, clock: 30 }));
      await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });
      const label = page.getByTestId('header-location');
      await expect(label).toContainText(lang === 'vi' ? 'Vị trí:' : 'Location:');
      await expect(label.locator('[aria-live]')).toHaveCount(0);
      expect(await label.evaluate((e) => e.closest('[aria-live]') === null)).toBe(true);
      const px = await label.evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * (e.ownerDocument.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect().width / 1280) * (1920 / 1280));
      expect(px).toBeGreaterThanOrEqual(18);
      await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 90_000 });
      await expect(label).toBeHidden();
    });

    test('bar: accessible name includes halfway and finish; labels unclipped', async ({ page }) => {
      await page.goto(url({ lang, clock: 60 }));
      await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });
      const name = (await page.getByRole('img', { name: /50%/ }).first().getAttribute('aria-label')) ?? '';
      expect(name).toContain(lang === 'vi' ? 'Nửa đường 50%' : 'Halfway 50%'); // en wording assumed (G-10)
      expect(name).toContain(lang === 'vi' ? 'Đích 100%' : 'Finish 100%');
      const clipped = await page.getByTestId('bar-label').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
      expect(clipped).toBe(0);
    });
  });
}
// Layout fractions (R-018) stay in e2e/race-layout.spec.ts and run as part of this item's gate.
