// TC-10 TC-11 TC-20 TC-Q11 TC-Q12
import { test, expect } from '@playwright/test';
import { S, rx, open, fill, deal, start, btn, names, untilWinner, heapMb, heapFlags } from './helpers';

test('TC-10 stop a race with no winner', async ({ page }) => {
  await open(page);
  await fill(page, names(50), '900');
  await expect(btn(page, 'stop')).toHaveCount(0); // not on Setup
  await deal(page);
  await expect(btn(page, 'stop')).toHaveCount(0); // not on Reveal (READY)
  await start(page);
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 });
  await btn(page, 'stop').click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toBeVisible();
  await expect(btn(page, 'stopCancel')).toBeFocused();
  const clock0 = await page.getByText(/\d+:\d\d|\d+(?:[.,]\d)? s/).first().innerText().catch(() => '');
  await page.keyboard.press('Escape');
  await expect(dlg).toHaveCount(0);
  await expect(btn(page, 'stop')).toBeFocused();
  await expect(page.getByText(/\d+:\d\d|\d+(?:[.,]\d)? s/).first()).not.toHaveText(clock0); // the race kept running
  await btn(page, 'stop').click();
  const t0 = Date.now();
  await btn(page, 'stopConfirm').click();
  await expect(page.getByLabel(rx(S.names.vi))).toHaveValue(names(50).join('\n'), { timeout: 1_000 });
  expect(Date.now() - t0).toBeLessThan(1_000);
  await expect(page.getByLabel(rx(S.clock.vi))).toHaveValue('900');
  await expect(page.getByText(rx(S.stopped.vi))).toBeVisible();
});

test('TC-11 a finish beats an open stop dialog', async ({ page }) => {
  await open(page, '?seed=12345');
  await fill(page, ['Solo'], '22');
  await deal(page); await start(page);
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 });
  await btn(page, 'stop').click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(page.getByRole('alertdialog')).toHaveCount(0, { timeout: 60_000 });
  await untilWinner(page);
  await expect(page.getByText(/Về đích đầu tiên sau \d+,\d giây/)).toBeVisible();
});

test.describe('heap', () => {
  test.use({ launchOptions: heapFlags });
  test('TC-20 twenty stops in a row', async ({ page }) => {
    test.setTimeout(900_000);
    await open(page);
    await fill(page, names(200), '900');
    const heap: number[] = [];
    for (let i = 1; i <= 20; i++) {
      await deal(page); await start(page);
      await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 });
      await page.getByText(/./).first().waitFor();
      await btn(page, 'stop').click();
      const t0 = Date.now();
      await btn(page, 'stopConfirm').click();
      await expect(page.getByLabel(rx(S.names.vi))).toHaveValue(names(200).join('\n'), { timeout: 1_000 });
      expect(Date.now() - t0).toBeLessThan(1_000);
      if (i === 10 || i === 20) heap.push(await heapMb(page));
    }
    expect(heap[1]).toBeLessThanOrEqual(heap[0] * 1.1);
  });
});

test('TC-Q11 no Stop race on Winner, nor on Reveal after Race again', async ({ page }) => {
  await open(page);
  await fill(page, names(3), '22');
  await deal(page); await start(page);
  await untilWinner(page);
  await expect(btn(page, 'stop')).toHaveCount(0);
  await btn(page, 'raceAgain').click();
  await expect(btn(page, 'start')).toBeFocused({ timeout: 1_000 });
  await expect(btn(page, 'stop')).toHaveCount(0);
});

test('TC-Q12 Keep racing button closes the dialog, focus returns to Stop race', async ({ page }) => {
  await open(page);
  await fill(page, names(5), '900');
  await deal(page); await start(page);
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 });
  await btn(page, 'stop').click();
  await btn(page, 'stopCancel').click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(btn(page, 'stop')).toBeFocused();
});
