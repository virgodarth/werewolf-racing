import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
const cont = (p: import('@playwright/test').Page) => p.getByRole('button', { name: /^(Tiếp tục|Continue)$/ });
const windows: [number, string][] = [[30, '26 đến 28'], [60, '51 đến 57'], [180, '153 đến 171'], [300, '255 đến 285']];

test.describe('TC-18, TC-Q05, TC-Q19', () => {
  test('TC-18 Rules card then Setup shows each preset window and no pacing or prize control', async ({ page }) => {
    await openApp(page);
    await expect(cont(page)).toBeFocused();
    await cont(page).click();
    await expect(page.getByRole('radiogroup')).toBeVisible();
    await expect(page.getByRole('radio', { checked: true })).toHaveAccessibleName(/60/);
    for (const [clock, text] of windows) {
      await page.getByRole('radio', { name: new RegExp(`^${clock}`) }).click();
      await expect(page.getByRole('status').filter({ hasText: text })).toBeVisible();
    }
    await expect(page.getByText(/pacing|nhịp|prize|giải thưởng/i)).toHaveCount(0);
  });
  test('TC-Q19 window for 90 and 120 s', async ({ page }) => {
    await openApp(page); await cont(page).click();
    for (const [clock, text] of [[90, '77 đến 85'], [120, '102 đến 114']] as const) {
      await page.getByRole('radio', { name: new RegExp(`^${clock}`) }).click();
      await expect(page.getByRole('status').filter({ hasText: text })).toBeVisible();
    }
  });
  test('TC-Q05 credit line on Rules card and Setup; Chia vai disabled when empty', async ({ page }) => {
    await openApp(page);
    await expect(page.getByText(/không chính thức/)).toBeVisible();
    await cont(page).click();
    await expect(page.getByText(/không chính thức/)).toBeVisible();
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  });
});
