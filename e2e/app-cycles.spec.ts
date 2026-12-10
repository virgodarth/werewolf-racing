// Rounds in a row (AC-FE-06 e, AC-FE-08 a b c): TC-13, TC-20. Heap after a forced GC, cycle 20 against cycle 10 (A-136).
import { expect, test } from '@playwright/test';
import { dealButton, heapAfterGc, names, openApp, screen, startButton, stateIs, toReady } from './app-helpers';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] } });

test('TC-13: twenty Race again rounds, then New race from the celebration and from READY', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  await openApp(page, '?seed=99');
  const list = names(200);
  await toReady(page, list, 22);
  await startButton(page).click();
  await stateIs(page, 'WINNER_CELEBRATION', 60_000);
  const heap: (number | null)[] = [];
  const readyMs: number[] = [];
  for (let c = 1; c <= 20; c++) {
    const again = await page.getByRole('button', { name: 'Đua lại', exact: true }).elementHandle();
    const t0 = await again!.evaluate((b: HTMLButtonElement) => {
      const t = performance.now(); // time from the press, not from locator resolution
      b.click();
      return t;
    });
    await stateIs(page, 'READY', 2_000);
    await expect(startButton(page)).toBeFocused({ timeout: 1_000 });
    readyMs.push((await page.evaluate(() => performance.now())) - t0);
    await expect(page.locator('.card.down')).toHaveCount(0); // face-up, no flip (Q-13)
    await startButton(page).click();
    await stateIs(page, 'WINNER_CELEBRATION', 60_000);
    heap.push(await heapAfterGc(page));
  }
  console.log(`TC-13 Race again to READY ms: ${readyMs.map((x) => x.toFixed(0)).join(' ')}`);
  console.log(`TC-13 heap by cycle: ${heap.join(' ')}; cycle 20 / cycle 10 = ${(heap[19]! / heap[9]!).toFixed(3)}`);
  expect(Math.max(...readyMs)).toBeLessThanOrEqual(1_000);
  expect(heap[9], 'heap at cycle 10 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19], 'heap at cycle 20 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19]!).toBeLessThanOrEqual(heap[9]! * 1.1);

  // New race from WINNER_CELEBRATION
  await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
  await stateIs(page, 'SETUP', 1_000);
  await expect(page.locator('#setup-names')).toHaveValue(list.join('\n'));
  await expect(page.locator('#setup-clock')).toHaveValue('22');
  // New race from READY, after a new deal
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
  await stateIs(page, 'SETUP', 1_000);
  await expect(page.locator('#setup-names')).toHaveValue(list.join('\n'));
  await expect(page.locator('#setup-clock')).toHaveValue('22');
});

test('TC-20: twenty stops in a row', async ({ page }) => {
  test.setTimeout(5 * 60_000);
  await openApp(page, '?seed=7');
  const list = names(200);
  const heap: (number | null)[] = [];
  const stopMs: number[] = [];
  await toReady(page, list, 900);
  for (let c = 1; c <= 20; c++) {
    if (c > 1) {
      await dealButton(page).click();
      await stateIs(page, 'READY', 10_000);
    }
    await startButton(page).click();
    await stateIs(page, 'RACING', 10_000);
    await page.getByRole('button', { name: 'Dừng cuộc đua' }).click();
    const confirm = await page.getByRole('button', { name: 'Dừng, không có người thắng', exact: true }).elementHandle();
    const t0 = await confirm!.evaluate((b: HTMLButtonElement) => {
      const t = performance.now();
      b.click();
      return t;
    });
    await expect(screen(page, 'setup')).toBeVisible({ timeout: 1_000 });
    stopMs.push((await page.evaluate(() => performance.now())) - t0);
    await stateIs(page, 'SETUP', 1_000);
    await expect(page.locator('#setup-names')).toHaveValue(list.join('\n'));
    heap.push(await heapAfterGc(page));
  }
  console.log(`TC-20 stop to Setup ms: ${stopMs.map((x) => x.toFixed(0)).join(' ')}`);
  console.log(`TC-20 heap by cycle: ${heap.join(' ')}; cycle 20 / cycle 10 = ${(heap[19]! / heap[9]!).toFixed(3)}`);
  expect(heap[9], 'heap at cycle 10 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19], 'heap at cycle 20 was not measured (is gc exposed?)').not.toBeNull();
  expect(Math.max(...stopMs)).toBeLessThanOrEqual(1_000);
  expect(heap[19]!).toBeLessThanOrEqual(heap[9]! * 1.1);
});
