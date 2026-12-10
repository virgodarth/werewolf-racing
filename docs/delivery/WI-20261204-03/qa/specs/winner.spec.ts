// TC-12 TC-13 TC-14 TC-21 TC-22 TC-Q28
import { test, expect } from '@playwright/test';
import { S, rx, open, fill, deal, start, btn, names, untilWinner, heapMb, heapFlags } from './helpers';

test('TC-12 winner screen after a finish', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: S.lang.en }).click();
  await fill(page, names(20), '22', 'en');
  await deal(page, 'en'); await start(page, 'en');
  await untilWinner(page, 'en');
  await expect(page.getByText(/\d+\.\d s/)).toBeVisible(); // wording: Gap G-02
  const canvas = page.locator('canvas').last();
  const box = await canvas.boundingBox();
  expect(box!.width).toBe(256);
  const ol = page.getByRole('list').filter({ has: page.getByRole('listitem') }).last();
  await expect(ol.locator('li').first()).toBeInViewport();
  await expect(ol.locator('li').nth(9)).toBeInViewport();
  await expect(btn(page, 'raceAgain', 'en')).toBeFocused();
  await page.getByRole('button', { name: S.lang.vi }).click();
  await expect(page.getByText(/\d+,\d giây/)).toBeVisible();
});

test.describe('heap', () => {
  test.use({ launchOptions: heapFlags });
  test('TC-13 twenty rounds, then New race from the celebration and from READY', async ({ page }) => {
    test.setTimeout(1_800_000);
    await open(page);
    const list = names(200);
    await fill(page, list, '22');
    await deal(page); await start(page);
    const heap: number[] = [];
    for (let i = 1; i <= 20; i++) {
      await untilWinner(page);
      if (i === 10 || i === 20) heap.push(await heapMb(page));
      if (i === 20) break;
      const t0 = Date.now();
      await btn(page, 'raceAgain').click();
      await expect(btn(page, 'start')).toBeFocused({ timeout: 1_000 });
      expect(Date.now() - t0).toBeLessThan(1_000);
      await start(page);
    }
    expect(heap[1]).toBeLessThanOrEqual(heap[0] * 1.1);
    await btn(page, 'newRace').click();
    await expect(page.getByLabel(rx(S.names.vi))).toHaveValue(list.join('\n'));
    await expect(page.getByLabel(rx(S.clock.vi))).toHaveValue('22');
    await deal(page);
    await btn(page, 'newRace').click(); // from READY
    await expect(page.getByLabel(rx(S.names.vi))).toHaveValue(list.join('\n'));
  });
});

test('TC-14 debug seed replays the session', async ({ browser }) => {
  test.setTimeout(300_000);
  const run = async () => {
    const page = await (await browser.newContext()).newPage();
    await open(page, '?seed=12345');
    await fill(page, names(20), '22');
    await deal(page);
    const roles = await page.locator('main').innerText();
    const winners: string[] = [];
    await start(page);
    for (let i = 0; i < 3; i++) {
      await untilWinner(page);
      winners.push(await page.getByRole('heading', { level: 1 }).last().innerText()); // winner name element: Gap G-01
      if (i < 2) { await btn(page, 'raceAgain').click(); await start(page); }
    }
    await page.context().close();
    return { roles, winners };
  };
  const a = await run(); const b = await run();
  expect(b.roles).toBe(a.roles);
  expect(b.winners).toEqual(a.winners);
});

test('TC-21 slow then missing art', async ({ page }) => {
  await page.route('**/art/sprites/**', async (r) => { await new Promise((s) => setTimeout(s, 5_000)); await r.fulfill({ status: 404, body: '' }); });
  await open(page, '?seed=12345');
  await fill(page, ['Solo'], '22');
  await btn(page, 'deal').click();
  await expect(page.getByText(/Đang tải nhân vật \d+\/\d+/)).toBeVisible();
  await expect(page.getByText(rx(S.badge.vi)).first()).toBeVisible();
  await expect(btn(page, 'start')).toBeEnabled({ timeout: 15_000 });
  await start(page);
  await untilWinner(page);
  const px = await page.locator('canvas').last().evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return n;
  });
  expect(px).toBeGreaterThan(0); // drawn; the role-colour tint is judged on the screenshot attached to the case
  await expect(page).toHaveScreenshot('winner-placeholder-tinted.png', { maxDiffPixelRatio: 0.02 });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('TC-22 no countdown zoom, static confetti, frame 0', async ({ page }) => {
    await open(page);
    await fill(page, names(5), '22');
    await deal(page); await start(page);
    const digit = page.locator('[data-countdown]');
    await expect(digit).toBeVisible();
    expect(await digit.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
    await untilWinner(page);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    const a = await page.locator('canvas').last().evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await page.evaluate(() => new Promise((r) => setTimeout(r, 1_000)));
    const b = await page.locator('canvas').last().evaluate((c: HTMLCanvasElement) => c.toDataURL());
    expect(b).toBe(a); // victory canvas holds frame 0
  });
});

test('TC-Q28 winner rankings: 200 rows, full order scrollable, one confetti burst', async ({ page }) => {
  await open(page);
  await fill(page, names(200), '22');
  await deal(page); await start(page);
  await untilWinner(page);
  const ol = page.getByRole('list').filter({ has: page.getByRole('listitem') }).last();
  expect(await ol.locator('li').count()).toBe(200);
  const sc = await ol.evaluate((e) => e.scrollHeight > e.clientHeight || e.parentElement!.scrollHeight > e.parentElement!.clientHeight);
  expect(sc).toBe(true);
  await expect(ol.locator('li').nth(199)).not.toBeInViewport();
});
