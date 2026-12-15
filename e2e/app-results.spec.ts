// Verification, the Podium and Final results (WI-20261210-01 AC-FE-22), 30 s preset with Xem kết quả (A-209).
import { expect, test } from '@playwright/test';
import { evidence, flowIs, names, openApp, screen, setLang, skipWhenOffered, startButton, toReady } from './app-helpers';

test.setTimeout(120_000);
test.use({ viewport: { width: 1920, height: 1080 } });

test('(a, b, c, d) Verification for 2.5 s with times, then the Podium 2-1-3, then Final results with DNF last', async ({ page }) => {
  await openApp(page, '?seed=61');
  await toReady(page, names(12), 30);
  await startButton(page).click();
  await skipWhenOffered(page);
  await flowIs(page, 'Verification', 10_000);
  const t0 = await page.evaluate(() => performance.now());
  const panel = screen(page, 'verification').getByRole('status');
  await expect(panel).toContainText('Trọng tài kiểm tra');
  await expect(panel).toContainText('Xác nhận về đích');
  await expect(panel).toContainText('Hình chụp từ vị trí đã ghi tại bước quyết định. Không quyết định lại.');
  const rows = page.getByTestId('verify-row');
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i++) await expect(rows.nth(i)).toContainText(new RegExp(`^${i + 1}Người chạy \\d{3}\\d+,\\d\\d giây$`));
  await expect(screen(page, 'verification')).toHaveAttribute('data-variant', 'finish');
  // RV-UX-SB-04: the referee panel over the still only: no name tags, no ranked list; RV-UX-SB-02: focus on the panel
  await expect(page.getByTestId('leaderboard-list')).toBeHidden();
  await expect(page.getByTestId('name-tag').first()).toBeHidden();
  await expect(panel).toBeFocused();
  await evidence(page, 'verification-success-vi');
  await flowIs(page, 'Podium', 5_000);
  const held = (await page.evaluate(() => performance.now())) - t0;
  expect(held).toBeGreaterThan(2_000);
  expect(held).toBeLessThan(3_500);

  // RV-UX-SB-03: confetti covers the stage behind the heading, not a clipped band over it
  const layers = await page.evaluate(() => {
    const c = document.querySelector('.screen-podium .confetti') as HTMLElement;
    const t = document.querySelector('.screen-podium .podium-title') as HTMLElement;
    return { cz: Number(getComputedStyle(c).zIndex), tz: Number(getComputedStyle(t).zIndex), h: c.offsetHeight };
  });
  expect(layers.tz).toBeGreaterThan(layers.cz);
  expect(layers.h).toBeGreaterThanOrEqual(700);
  // Podium: places 2, 1, 3 from left to right; the winner's pose; Kết quả chung cuộc focused
  const steps = page.getByTestId('podium-place');
  await expect(steps).toHaveCount(3);
  expect(await steps.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.place))).toEqual(['2', '1', '3']);
  const xs = await steps.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x));
  expect(xs[0]! < xs[1]! && xs[1]! < xs[2]!).toBe(true);
  await expect(page.getByTestId('victory-pose')).toHaveAttribute('data-source', /placeholder|role/);
  // Design v3 Podium: places 2 and 3 show their idle sprites at 1.0x of the stage cell (FE6-02).
  for (const place of ['2', '3']) {
    const idle = page.locator(`[data-testid=podium-place][data-place="${place}"] canvas.idle`);
    await expect(idle).toHaveAttribute('data-source', /placeholder|role/);
    await expect(idle).toHaveAttribute('width', '128');
  }
  await expect(page.getByTestId('confetti-piece').first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Kết quả chung cuộc' })).toBeFocused();
  await expect(steps.nth(1).getByTestId('podium-detail')).toHaveText(/^\d+,\d\d giây$/);
  await evidence(page, 'podium-success-vi');
  await setLang(page, 'en');
  await expect(page.getByRole('button', { name: 'Final results' })).toBeVisible();
  await evidence(page, 'podium-success-en');
  await setLang(page, 'vi');

  // Final results
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await flowIs(page, 'Results');
  await expect(page.getByRole('heading', { name: 'Kết quả chung cuộc' })).toBeVisible();
  const res = page.getByTestId('results-row');
  await expect(res).toHaveCount(12);
  await expect(page.getByRole('button', { name: 'Đua lại' })).toBeFocused();
  const details = await res.getByTestId('results-detail').allTextContents();
  const firstDnf = details.indexOf('Chưa về đích');
  expect(firstDnf).toBeGreaterThanOrEqual(3);
  expect(details.slice(0, firstDnf).every((d) => /^\d+,\d\d giây$/.test(d))).toBe(true);
  expect(details.slice(firstDnf).every((d) => d === 'Chưa về đích')).toBe(true);
  // (d) no text calls anything official
  const text = await page.evaluate(() => document.body.innerText);
  expect(text.replace(/không chính thức/gi, '')).not.toMatch(/chính thức/i);
  await evidence(page, 'results-success-vi');
  await setLang(page, 'en');
  await expect(res.getByTestId('results-detail').filter({ hasText: 'DNF' }).first()).toBeVisible();
  await evidence(page, 'results-success-en');
});

test('(a, b, c) a place filled at random: Verification names the pick and its pool; the Podium and Final results say "Chọn ngẫu nhiên"', async ({ page }) => {
  // Seed 9531 with 3 runners at 30 s: two cross before T and place 3 is a timeout pick over the one runner left.
  await openApp(page, '?seed=9531');
  await toReady(page, names(3), 30);
  await startButton(page).click();
  await flowIs(page, 'Verification', 45_000);
  await expect(screen(page, 'verification')).toHaveAttribute('data-variant', 'finish');
  const rows = page.getByTestId('verify-row');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(2)).toContainText('Chọn ngẫu nhiên, cơ hội như nhau trong 1 người chưa có hạng');
  await expect(rows.nth(2)).not.toContainText('giây');
  await evidence(page, 'verification-random-place-vi');
  await flowIs(page, 'Podium', 5_000);
  await expect(page.locator('[data-testid=podium-place][data-place="3"] .podium-detail')).toHaveText('Chọn ngẫu nhiên');
  await evidence(page, 'podium-random-place-vi');
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await expect(page.getByTestId('results-row').nth(2).getByTestId('results-detail')).toHaveText('Chọn ngẫu nhiên');
});

test('(c) at 200 runners the list scrolls with the top 3 pinned; long names never push the top 3 over the list (RV-FE-S5-01, RV-UX-SB-01, RV-UX-SB-05)', async ({ page }) => {
  await openApp(page, '?seed=71');
  // 37 code points each, unique: the longest names the design allows to wrap
  const long = names(200).map((n) => `${n} Nguyễn Thị Phương Thảo Hoàng`.slice(0, 37));
  await toReady(page, long, 30);
  await startButton(page).click();
  await skipWhenOffered(page);
  await flowIs(page, 'Podium', 15_000);
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  const top = page.getByTestId('results-top');
  const rest = page.getByTestId('results-rest');
  await expect(top.getByTestId('results-row')).toHaveCount(3);
  const [topBox, restBox] = [await top.boundingBox(), await rest.boundingBox()];
  expect(topBox!.y + topBox!.height).toBeLessThanOrEqual(restBox!.y + 0.5); // no overlap
  // RV-FE2-02: only the pinned top 3 sit on plates; ranks 4 onward are plain rows on the stage
  const bg = (l: ReturnType<typeof page.getByTestId>) => l.getByTestId('results-row').first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await bg(rest)).toBe('rgba(0, 0, 0, 0)');
  expect(await bg(top)).not.toBe('rgba(0, 0, 0, 0)');
  // read down each column: the left column holds ranks 4 onward in order, the right column the second half
  const cells = await rest.getByTestId('results-row').evaluateAll((li) => li.map((e) => ({ rank: Number((e as HTMLElement).dataset.rank), x: e.getBoundingClientRect().x, y: e.getBoundingClientRect().y })));
  const left = cells.filter((c) => c.x === cells[0]!.x);
  expect(left.map((c) => c.rank)).toEqual(left.map((_, i) => 4 + i));
  for (let i = 1; i < left.length; i++) expect(left[i]!.y).toBeGreaterThan(left[i - 1]!.y);
  expect(await rest.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  await rest.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await expect(top.getByTestId('results-row').first()).toBeInViewport();
  await evidence(page, 'results-200-scrolled-vi');
});
