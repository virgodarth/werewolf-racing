// TC-04, TC-Q08 (AC-FE-04 c), QA lane copy; independent of the FE specs in arena-cycles.spec.ts.
// Host handlers are set before mount and again mid-race; identity, not null, is asserted.
import { expect, test } from '@playwright/test';

test('TC-04: host onblur/onfocus survive destroy, and a second mount and destroy', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__h1 = () => 'blur1';
    w.__f1 = () => 'focus1';
    window.onblur = w.__h1 as () => void;
    window.onfocus = w.__f1 as () => void;
  });
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await page.evaluate(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__h2 = () => 'blur2';
    w.__f2 = () => 'focus2';
    window.onblur = w.__h2 as () => void;
    window.onfocus = w.__f2 as () => void;
  });
  await page.evaluate(() => window.__arenaTest!.destroy());
  await expect(page.locator('canvas')).toHaveCount(0);
  const same = () =>
    page.evaluate(() => {
      const w = window as unknown as Record<string, unknown>;
      return window.onblur === w.__h2 && window.onfocus === w.__f2;
    });
  expect(await same()).toBe(true);
  // Second mount and destroy via the harness remount hook.
  await page.evaluate(() => window.__arenaTest!.remount());
  await page.evaluate(() => window.__arenaTest!.destroy());
  expect(await same()).toBe(true);
  expect(errors).toEqual([]);
});
