// TC-02, TC-05, TC-06, TC-07, TC-Q04, TC-Q06, TC-Q07. AC-FE-02 c, AC-FE-05, AC-FE-06 b, c.
import { expect, test } from '@playwright/test';
import { langs, trace, url } from './_shared';

const LABELS = { vi: ['Quảng trường làng', 'Cánh đồng lúa', 'Bờ sông', 'Rừng tre', 'Lễ hội đèn lồng'], en: ['Village square', 'Rice fields', 'Riverside', 'Bamboo grove', 'Lantern festival'] };

for (const lang of langs) {
  test(`header label follows the camera centre in order, ${lang}`, async ({ page }) => {
    await page.goto(url({ lang, clock: 300 }));
    await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });
    const seen: string[] = [];
    await expect
      .poll(async () => {
        const t = (await page.getByTestId('header-location').textContent())?.replace(/^(Vị trí:|Location:)\s*/, '') ?? '';
        if (seen.at(-1) !== t) seen.push(t);
        return seen.length;
      }, { timeout: 330_000, intervals: [500] })
      .toBeGreaterThanOrEqual(5);
    expect(seen.slice(0, 5)).toEqual(LABELS[lang]);
  });
}

test('selecting a runner behind passes back through the S2-S3 blend (centre falls, label returns to S2)', async ({ page }) => {
  await page.goto(url({ seed: 1, clock: 300 }));
  await expect.poll(async () => (await trace(page)).view.center, { timeout: 120_000 }).toBeGreaterThan(0.41);
  await page.getByTestId('find-input').fill('148'); // assumption G-3: runner 148 is behind at this time in seed 1
  await page.getByTestId('find-option').first().click();
  await expect.poll(async () => (await trace(page)).view.center, { timeout: 5_000 }).toBeLessThan(0.395);
  await expect(page.getByTestId('header-location')).toContainText('Cánh đồng lúa');
});

test('no file added under public/', async () => {
  const { execSync } = await import('node:child_process');
  expect(execSync('git diff --name-status main -- public', { encoding: 'utf8' }).trim()).toBe('');
});

test('landmark chip is hidden under a panel (stop dialog / winner card)', async ({ page }) => {
  await page.goto(url({ clock: 30 }));
  await expect(page.getByTestId('landmark-chip')).toBeVisible(); // start chip on the start line
  await expect(page.getByTestId('arena-status')).toHaveText('Đã về đích', { timeout: 60_000 });
  await expect(page.getByTestId('winner-card')).toBeVisible();
  await expect(page.getByTestId('landmark-chip')).toBeHidden();
});

test.describe('confetti and reduced motion', () => {
  test('confetti after a real crossing only', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 60 }));
    await expect(page.getByTestId('confetti-piece').first()).toBeVisible({ timeout: 90_000 });
  });
  test('no confetti when the clock runs out with nobody across', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 5 })); // short clock ends in a random pick (decision 8)
    await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('confetti-piece')).toHaveCount(0);
  });
  test('reduced motion: no confetti, layers still', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url({ seed: 1, clock: 60 }));
    await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 120_000 });
    await expect(page.getByTestId('confetti-piece')).toHaveCount(0);
    await ctx.close();
  });
});
