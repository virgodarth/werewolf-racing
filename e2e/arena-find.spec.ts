// AC-FE-11: find a runner and Follow leader (FR-26, FR-27, A-66, A-67, BR-07).
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = process.env.EVIDENCE_DIR;
const NAMES = ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi', 'Đức'];
const open = (page: Page, lang: 'vi' | 'en' = 'vi', names = NAMES) =>
  page.goto(`arena.html?seed=1&clock=300&lang=${lang}&names=${encodeURIComponent(names.join('|'))}`);
const input = (p: Page) => p.getByTestId('find-input');
const follow = (p: Page) => p.getByTestId('follow-leader');
const live = (p: Page) => p.getByTestId('find-live');
/** Version 5 hooks: the followed runner's name tag (`data-lane` equals the camera's followed lane). */
const followedName = (p: Page) =>
  p.evaluate(() => {
    const lane = (window.__arenaTest!.trace() as { followed: number | null }).followed;
    return document.querySelector(`[data-testid=name-tag][data-lane="${lane}"]:not([hidden]) .ar-tag-name`)?.textContent ?? null; // A-382: the name part (T-FE-10)
  });
const expectFollowed = (p: Page, name: string, timeout?: number) => expect.poll(() => followedName(p), { timeout }).toBe(name);
/** The camera follows the leader: the followed lane is ranked 1st and its tag is the leader's. */
const expectLeaderFollowed = (p: Page) =>
  expect
    .poll(() =>
      p.evaluate(() => {
        const lane = (window.__arenaTest!.trace() as { followed: number | null }).followed;
        return document.querySelector(`[data-testid=name-tag][data-lane="${lane}"]:not([hidden])`)?.matches('.leader, .both') ?? false; // A-382: the leader followed carries the combined tag (T-FE-10)
      }),
    )
    .toBe(true);
const racing = (p: Page, lang: 'vi' | 'en' = 'vi') =>
  expect(p.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });

test('e: find and Follow leader are disabled in the countdown and at the finish; Escape does nothing there', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=vi&names=${encodeURIComponent(NAMES.join('|'))}`);
  await expect(page.getByTestId('arena-status')).toHaveText('Chuẩn bị', { timeout: 30_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
  await input(page).focus();
  await page.keyboard.type('Linh');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-loading-disabled.png` });
  await racing(page);
  await input(page).fill('Đức');
  await expect(page.getByTestId('strip-pin')).toHaveText('Đức');
  await expect(page.getByTestId('arena-status')).toHaveText('Đã về đích', { timeout: 100_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
  // RV-FE-12: Escape at FINISHED keeps the field, the announcement and the pin.
  await input(page).press('Escape');
  await expect(input(page)).toHaveValue('Đức');
  await expect(live(page)).toContainText('Đức');
  await expect(page.getByTestId('strip-pin')).toHaveText('Đức');
});

test('A-201: on the start line (READY) a single find pins the runner and the camera follows it', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=vi&hold=1&names=${encodeURIComponent(NAMES.join('|'))}`);
  await expect(page.getByTestId('leaderboard-name')).toHaveText(NAMES, { timeout: 30_000 }); // lanes 0 to 4, no ranks
  await expect(page.getByTestId('leaderboard-rank')).toHaveCount(0);
  await expect(input(page)).toHaveAttribute('aria-disabled', 'false');
  await input(page).fill('Đức');
  await expect(page.getByTestId('strip-pin')).toHaveText('Đức');
  await expect(live(page)).toContainText('Đức');
  await expectFollowed(page, 'Đức');
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-start-line.png` });
});

test('a, b, c: one match pins, cuts for 3 s, announces, then the camera returns to the leader', async ({ page }) => {
  await open(page);
  await racing(page);
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  // RV-UX-01: the polite live region is in the accessibility tree before any text arrives.
  await expect(live(page)).toHaveAttribute('aria-live', 'polite');
  expect(await live(page).evaluate((e) => getComputedStyle(e).display)).not.toBe('none');
  // QA-04: time the release in the page, from the press to the release of Follow leader.
  const held = page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const btn = document.querySelector('[data-testid=follow-leader]')!;
        let start = 0;
        const f = (t: number) => {
          const pressed = btn.getAttribute('aria-pressed') === 'true';
          if (!pressed && !start) start = t;
          if (pressed && start) return resolve(t - start);
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
  );
  await input(page).fill('thu ha');
  await expect(live(page)).toHaveText('Đã tìm thấy Thu Hà'); // no rank outside the leaderboard (RV-UX-SA-01)
  await expect(page.getByTestId('strip-pin')).toHaveText('Thu Hà');
  await expectFollowed(page, 'Thu Hà');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-cut.png` });
  const ms = await held;
  expect(ms).toBeGreaterThanOrEqual(2980); // the 3,000 ms cut, within a frame
  expect(ms).toBeLessThan(3300); // plus at most the 250 ms texture wait
  await expectLeaderFollowed(page);
  await expect(page.getByTestId('strip-pin')).toHaveText('Thu Hà'); // the pin stays until the field is cleared
});

test('a, c: several matches list up to 10 in rank order; arrows and Enter pick one; the list is named', async ({ page }) => {
  await open(page);
  await racing(page);
  await input(page).fill('Linh');
  await expect(page.getByTestId('find-result')).toHaveCount(3);
  await expect(live(page)).toHaveText('3 người khớp. Chọn một:');
  await expect(page.getByRole('listbox', { name: 'Tìm người chơi' })).toBeVisible(); // RV-FE-13
  await expect(input(page)).toHaveAttribute('aria-autocomplete', 'list');
  // QA-05: listed in rank order, as ranked when the list was made.
  const ranks = (await page.getByTestId('find-result').evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset.rank))));
  expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  const listed = await page.getByTestId('find-result').allTextContents();
  expect([...listed].sort()).toEqual(['Linh An', 'Linh Bảo', 'Linh Chi']);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-many.png` });
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('find-result').nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  await expect(page.getByTestId('strip-pin')).toHaveText(listed[1]!);
  await expectFollowed(page, listed[1]!);
});

test('a, c: none says not found in the active language; an empty field shows nothing', async ({ page }) => {
  await open(page, 'en');
  await racing(page, 'en');
  await input(page).fill('Zed');
  await expect(live(page)).toHaveText('No runner named “Zed”');
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-error-not-found.png` });
  await input(page).fill('   ');
  await expect(live(page)).toHaveText('');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-empty.png` });
});

test('d: Follow leader while released returns at once; pressing it while pressed does nothing', async ({ page }) => {
  await open(page);
  await racing(page);
  await follow(page).click();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  await input(page).fill('Đức');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
  await expectFollowed(page, 'Đức');
  await follow(page).click();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  await expectLeaderFollowed(page);
});

test('b: a new find during a cut restarts the 3 s with the new target', async ({ page }) => {
  await open(page);
  await racing(page);
  const notice = page.getByTestId('cut-notice');
  await input(page).fill('Thu');
  await expectFollowed(page, 'Thu Hà');
  // QA-01: wait on the cut's own countdown (`data-left`), not a sleep: 1 s left means at least 2 s into the cut.
  await expect(notice).toHaveText('Người chơi đã chọn: Thu Hà'); // design v3 find_selected
  await expect(notice).toHaveAttribute('data-left', '1');
  await input(page).fill('Đức');
  await expectFollowed(page, 'Đức');
  await expect(notice).toHaveText('Người chơi đã chọn: Đức');
  await expect(notice).toHaveAttribute('data-left', '3');
  // At least 2 s into the new cut, so more than 3 s after the first find: the restarted cut still holds.
  await expect(notice).toHaveAttribute('data-left', '1', { timeout: 4000 });
  await expectFollowed(page, 'Đức');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
});

test('a: twelve matches list exactly ten', async ({ page }) => {
  await open(page, 'en', Array.from({ length: 12 }, (_, i) => `Linh ${String.fromCharCode(65 + i)}`));
  await racing(page, 'en');
  await input(page).fill('linh');
  await expect(page.getByTestId('find-result')).toHaveCount(10);
});
