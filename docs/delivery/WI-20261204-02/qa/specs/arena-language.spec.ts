// TC-14. setStrings needs a hook (G-04): window.__arenaTest.setLang('en').
import { test, expect } from '@playwright/test';
import { arena, overlay, clock, rows, waitRacing } from './helpers';

test('TC-14 language switch changes text only', async ({ page }) => {
  await arena(page, 'n=50&seed=1&clock=300&lang=vi');
  await waitRacing(page);
  const before = await rows(page).allInnerTexts();
  await page.getByTestId('find-input').focus();
  await page.evaluate(() => (window as any).__arenaTest.setLang('en'));
  await expect(overlay(page)).toHaveAttribute('lang', 'en', { timeout: 200 });
  await expect(page.getByTestId('arena-status')).toHaveText('Racing', { timeout: 200 }); // EN string per strings.ts
  await expect(page.getByTestId('find-input')).toBeFocused();
  expect(await rows(page).allInnerTexts()).toHaveLength(before.length);
  await expect(clock(page)).toBeVisible();
});
