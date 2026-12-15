// Rounds in a row (WI-20261210-01 AC-FE-24; WI-03 TC-13, TC-20): 30 s preset with Xem kết quả (A-209).
// Heap after a forced GC, cycle 20 against cycle 10 (A-25).
import { expect, test } from '@playwright/test';
import { dealButton, flowIs, heapAfterGc, names, openApp, presetRadio, screen, skipWhenOffered, startButton, stateIs, toLineButton, toReady } from './app-helpers';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] } });

test('TC-13, AC-FE-24 a, b, c: twenty Race again rounds, then New race from Final results and from the start line', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  await openApp(page, '?seed=99');
  const list = names(200);
  await toReady(page, list, 30);
  await startButton(page).click();
  await skipWhenOffered(page);
  await flowIs(page, 'Podium', 15_000);
  const heap: (number | null)[] = [];
  const readyMs: number[] = [];
  for (let c = 1; c <= 20; c++) {
    const again = await page.getByRole('button', { name: 'Đua lại', exact: true }).elementHandle();
    const t0 = await again!.evaluate((b: HTMLButtonElement) => {
      const t = performance.now(); // time from the press, not from locator resolution
      b.click();
      return t;
    });
    await flowIs(page, 'Ready', 2_000);
    await expect(startButton(page)).toBeFocused({ timeout: 1_000 });
    readyMs.push((await page.evaluate(() => performance.now())) - t0);
    await startButton(page).click();
    await skipWhenOffered(page);
    await flowIs(page, 'Podium', 15_000);
    heap.push(await heapAfterGc(page));
  }
  console.log(`TC-13 Race again to the start line ms: ${readyMs.map((x) => x.toFixed(0)).join(' ')}`);
  console.log(`TC-13 heap by cycle: ${heap.join(' ')}; cycle 20 / cycle 10 = ${(heap[19]! / heap[9]!).toFixed(3)}`);
  expect(Math.max(...readyMs)).toBeLessThanOrEqual(1_000);
  expect(heap[9], 'heap at cycle 10 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19], 'heap at cycle 20 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19]!).toBeLessThanOrEqual(heap[9]! * 1.1);

  // New race from Final results: the Rules card (option on), then Setup prefilled
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await flowIs(page, 'Results');
  await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
  await flowIs(page, 'Rules', 1_000);
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(page.getByTestId('setup-names')).toHaveValue(list.join('\n'));
  await expect(presetRadio(page, 30)).toHaveAttribute('aria-checked', 'true');
  // New race from the start line, after a new deal
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await toLineButton(page).click();
  await flowIs(page, 'Ready');
  await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
  await flowIs(page, 'Rules', 1_000);
});

test('TC-20, AC-FE-24 c: twenty stops in a row', async ({ page }) => {
  test.setTimeout(8 * 60_000);
  await openApp(page, '?seed=7');
  await page.getByLabel('Hiện thẻ luật chơi khi bắt đầu').uncheck(); // New race lands on Setup
  const list = names(200);
  const heap: (number | null)[] = [];
  const stopMs: number[] = [];
  await toReady(page, list, 120);
  for (let c = 1; c <= 20; c++) {
    if (c > 1) {
      await dealButton(page).click();
      await stateIs(page, 'READY', 10_000);
      await toLineButton(page).click();
    }
    await startButton(page).click();
    await stateIs(page, 'RACING', 10_000);
    await page.getByRole('button', { name: 'Dừng đua' }).click();
    const confirm = await page.getByRole('button', { name: 'Dừng, không có người thắng', exact: true }).elementHandle();
    const t0 = await confirm!.evaluate((b: HTMLButtonElement) => {
      const t = performance.now();
      b.click();
      return t;
    });
    await expect(page.getByTestId('cancel-notice')).toBeVisible({ timeout: 1_000 });
    stopMs.push((await page.evaluate(() => performance.now())) - t0);
    await expect(page.getByTestId('standings')).toBeVisible({ timeout: 3_000 });
    await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
    await expect(screen(page, 'setup')).toBeVisible();
    await expect(page.getByTestId('setup-names')).toHaveValue(list.join('\n'));
    heap.push(await heapAfterGc(page));
  }
  console.log(`TC-20 stop to Cancelled ms: ${stopMs.map((x) => x.toFixed(0)).join(' ')}`);
  console.log(`TC-20 heap by cycle: ${heap.join(' ')}; cycle 20 / cycle 10 = ${(heap[19]! / heap[9]!).toFixed(3)}`);
  expect(heap[9], 'heap at cycle 10 was not measured (is gc exposed?)').not.toBeNull();
  expect(heap[19], 'heap at cycle 20 was not measured (is gc exposed?)').not.toBeNull();
  expect(Math.max(...stopMs)).toBeLessThanOrEqual(1_000);
  expect(heap[19]!).toBeLessThanOrEqual(heap[9]! * 1.1);
});
