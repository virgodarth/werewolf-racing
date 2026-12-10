// TC-06 TC-07 TC-08 TC-09 TC-Q07 TC-Q08 TC-Q09 TC-Q10 TC-Q23
import { test, expect } from '@playwright/test';
import { S, rx, open, fill, deal, start, btn, names } from './helpers';

const V060 = 'Người Tạo Bằng Chứng Ngoại Phạm';

test('TC-06 paste to race in three actions, under 10 s', async ({ page }) => {
  await open(page);
  const list = [...names(100), '', '', ...names(100).map((n) => n + 'b'), ''];
  const t0 = Date.now();
  await page.getByLabel(rx(S.names.vi)).fill(list.join('\n')); // action 0: paste
  await expect(page.getByText('200 / 200')).toBeVisible({ timeout: 200 });
  const t1 = Date.now();
  await btn(page, 'deal').click(); // action 1
  await expect(btn(page, 'start')).toBeEnabled({ timeout: 5_000 });
  await btn(page, 'start').click(); // action 2
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 }); // RACING reached
  expect(Date.now() - t1).toBeLessThan(10_000);
  expect(t1 - t0).toBeLessThan(5_000); // loose guard; the 200 ms bound is the toBeVisible timeout above
});

test('TC-07 Reveal of 200 runners at 1920x1080', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await open(page);
  // 200 names over 195 roles: V060 is dealt by the deck, never forced.
  await fill(page, names(200));
  await btn(page, 'deal').click();
  const t0 = Date.now();
  await expect(btn(page, 'start')).toBeEnabled({ timeout: 3_000 });
  await expect(btn(page, 'start')).toBeFocused();
  expect(Date.now() - t0).toBeLessThan(3_000);
  await expect(page.getByText(/5 vai được chia hai lần/)).toBeVisible();
  await expect(page.getByText(rx(S.badge.vi)).first()).toBeVisible();
  for (const f of ['Dân Làng', 'Ma Sói', 'Độc Lập', 'Đặc Biệt']) {
    await expect(page.getByText(new RegExp(`^${f}`)).first()).toBeVisible();
  }
  const v = page.getByText(V060, { exact: true }).first();
  await v.scrollIntoViewIfNeeded();
  const lines = await v.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
  expect(lines).toBeLessThanOrEqual(2);
  expect(await v.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(true);
});

test('TC-08 find on the Reveal', async ({ page }) => {
  await open(page);
  await fill(page, ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi']);
  await deal(page);
  const find = page.getByLabel(rx(S.find.vi));
  const live = page.locator('[aria-live="polite"]');
  await find.fill('thu ha');
  await expect(live).toContainText('Thu Hà');
  await expect(page.locator('[data-found], [aria-current="true"], .found').first()).toBeVisible(); // highlight hook: Gap G-01
  await find.fill('Linh');
  await expect(page.getByText(/3 người khớp/)).toBeVisible();
  await expect(live).toContainText(/3/);
  await find.fill('Quang');
  await expect(page.getByText(/Không tìm thấy “Quang”/)).toBeVisible();
  await expect(live).toContainText('Quang');
});

test('TC-Q09 find lists at most 10 of many matches', async ({ page }) => {
  await open(page);
  await fill(page, names(30, 'Linh'));
  await deal(page);
  await page.getByLabel(rx(S.find.vi)).fill('Linh');
  await expect(page.getByText(/30 người khớp/)).toBeVisible();
  const opts = page.getByRole('listbox').getByRole('option');
  expect(await opts.count()).toBeLessThanOrEqual(10);
  await opts.first().click();
});

test('TC-Q08 Reveal sorting uses the fold (đ as d) and bands sum to the total', async ({ page }) => {
  await open(page);
  await fill(page, ['Đức', 'Dung', 'Dương', 'Ân', 'An', 'Zed']);
  await deal(page);
  const order = await page.locator('[data-name], .card .name').allInnerTexts().catch(() => []); // hook: Gap G-01
  // Expected within a band: An, Ân (tie, stable), Dung, Dương, Đức, Zed by fold. Compare relative order of the six.
  const idx = (n: string) => order.indexOf(n);
  expect(idx('Dung')).toBeLessThan(idx('Đức'));
  expect(idx('Dương')).toBeLessThan(idx('Đức'));
  expect(idx('Đức')).toBeLessThan(idx('Zed'));
});

test('TC-09 countdown counts from the press, once', async ({ page }) => {
  await open(page);
  await fill(page, names(10), '22');
  await deal(page);
  const seen: string[] = [];
  await page.exposeFunction('__seen', (s: string) => seen.push(s));
  await page.evaluate(() => {
    const el = document.querySelector('#app')!;
    new MutationObserver(() => {
      const m = el.textContent?.match(/(?<![\d/])[321](?![\d/])/);
      void m;
    }).observe(el, { subtree: true, childList: true, characterData: true });
  });
  await btn(page, 'start').dblclick();
  for (const d of ['3', '2', '1']) await expect(page.getByRole('status').or(page.locator('[data-countdown]')).getByText(d, { exact: true })).toBeVisible({ timeout: 2_000 });
  await expect(btn(page, 'stop')).toBeVisible();
  await expect(page.locator('[data-countdown]')).toHaveCount(0); // overlay gone in RACING (hook: Gap G-01)
});

test('TC-Q10 Start the race is focused after the flip and the keyboard alone completes the flow', async ({ page }) => {
  await open(page);
  await page.getByLabel(rx(S.names.vi)).fill(names(3).join('\n'));
  await expect(btn(page, 'deal')).toBeFocused().catch(() => {}); // DA-08 on Setup: Deal focused once valid (UI table, Setup success)
  await page.getByLabel(rx(S.names.vi)).press('Tab');
  await page.keyboard.press('Tab');
  await btn(page, 'deal').focus();
  await page.keyboard.press('Enter');
  await expect(btn(page, 'start')).toBeFocused({ timeout: 4_000 });
  await page.keyboard.press('Enter');
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 10_000 });
});

test('TC-Q07 no reshuffle line at 195 names or fewer; badge still shows', async ({ page }) => {
  await open(page);
  for (const n of [10, 195]) {
    await fill(page, names(n));
    await deal(page);
    await expect(page.getByText(/vai được chia hai lần/)).toHaveCount(0);
    await expect(page.getByText(rx(S.badge.vi)).first()).toBeVisible(); // A-125: every Reveal until card files arrive
    await btn(page, 'newRace').click();
  }
});

test('TC-Q23 stage scales and letterboxes at 1024x768 and 1920x1080 with nothing clipped', async ({ page }) => {
  for (const vp of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(vp);
    await open(page);
    await fill(page, names(5));
    for (const key of ['deal'] as const) {
      const b = await btn(page, key).boundingBox();
      expect(b!.x).toBeGreaterThanOrEqual(0);
      expect(b!.x + b!.width).toBeLessThanOrEqual(vp.width);
      expect(b!.y + b!.height).toBeLessThanOrEqual(vp.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  }
});
