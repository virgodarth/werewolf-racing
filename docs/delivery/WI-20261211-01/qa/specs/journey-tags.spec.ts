// TC-08, TC-17, TC-18, TC-Q10 to Q12, Q25, Q26, Q29 to Q35. AC-FE-08, 13, 16, 17.
import { expect, test, type Page } from '@playwright/test';
import { trace, url } from './_shared';

test.use({ viewport: { width: 1920, height: 1080 } });
const racing = (p: Page) => expect(p.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
const visibleTags = (p: Page) => p.getByTestId('name-tag').filter({ visible: true });

/** Per-frame check, run in the page: overlap count and tag count over `frames` frames. */
const sample = (p: Page, frames: number) =>
  p.evaluate((n) => new Promise<{ overlaps: number; max: number; keyMissing: number }>((res) => {
    let overlaps = 0, max = 0, keyMissing = 0, i = 0;
    const f = () => {
      const tags = [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')];
      const r = tags.map((t) => t.getBoundingClientRect());
      max = Math.max(max, tags.length);
      for (let a = 0; a < r.length; a++) for (let b = a + 1; b < r.length; b++)
        if (r[a]!.left < r[b]!.right && r[b]!.left < r[a]!.right && r[a]!.top < r[b]!.bottom && r[b]!.top < r[a]!.bottom) overlaps++;
      if (!document.querySelector('[data-testid=name-tag].leader:not([hidden])')) keyMissing++;
      if (++i < n) requestAnimationFrame(f); else res({ overlaps, max, keyMissing });
    };
    requestAnimationFrame(f);
  }), frames);

test.describe('marks', () => {
  test('leader tag has crown, number and name; hidden text names the leader', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 60 }));
    await racing(page);
    const lead = page.locator('[data-testid=name-tag].leader:not([hidden])');
    await expect(lead.getByTestId('tag-icon-crown')).toBeVisible();
    await expect(lead).toContainText(/\d+/);
    await expect(lead.locator('.sr-only, [class*=hidden]')).toContainText(/Dẫn đầu: người chạy \d+, \d+%/);
  });

  test('followed found runner: triangle, ring, pointer, text; leader button not pressed', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 60 }));
    await racing(page);
    await page.getByTestId('find-input').fill('148');
    await page.getByTestId('find-option').first().click();
    const tag = page.locator('[data-testid=name-tag]:not([hidden])', { has: page.getByTestId('tag-icon-triangle') });
    await expect(tag).toContainText('148');
    await expect(tag.getByTestId('tag-pointer')).toBeVisible();
    await expect(page.getByTestId('ground-ring')).toBeVisible();
    await expect(tag.locator('.sr-only, [class*=hidden]')).toContainText('Đang theo dõi 148');
    await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'false');
  });

  test('1 runner: one combined tag; 0 console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url({ n: 1, clock: 60 }));
    await racing(page);
    const tag = visibleTags(page);
    await expect(tag).toHaveCount(1);
    await expect(tag.getByTestId('tag-icon-crown')).toBeVisible();
    await expect(tag.getByTestId('tag-icon-triangle')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const seed of [1, 2, 3]) for (const mode of ['leader', 'found'] as const) {
  test(`seed ${seed}, ${mode}: no overlap, key tags always, at most 50 tags`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto(url({ seed, clock: 60 }));
    await racing(page);
    if (mode === 'found') {
      await page.getByTestId('find-input').fill('5');
      await page.getByTestId('find-option').first().click();
    }
    const r = await sample(page, 3_000);
    expect(r.overlaps).toBe(0);
    expect(r.max).toBeLessThanOrEqual(50);
    expect(r.keyMissing).toBe(0);
    expect(typeof (await trace(page)).followed).toBe('number');
  });
}

test.describe('role', () => {
  test('line 2 is the registry role, 12 px, translated on language switch; find and ranked lists show none', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 60 }));
    await racing(page);
    const lead = page.locator('[data-testid=name-tag].leader:not([hidden])');
    const role = lead.getByTestId('tag-role');
    await expect(role).toHaveAttribute('lang', 'vi');
    expect(await role.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeCloseTo(12 * (1920 / 1280) / (1920 / 1280) * 1, 0); // 12 px at 1080p stage scale: confirm against stage scale in Part 2
    const vi = (await role.textContent())!;
    await page.getByRole('button', { name: /EN|English/ }).click(); // language toggle name assumed
    await expect(role).toHaveAttribute('lang', 'en');
    await expect.poll(() => role.textContent()).not.toBe(vi);
    await expect(page.getByTestId('leaderboard-row').first()).not.toContainText(await role.textContent() ?? '###');
    await page.getByTestId('find-input').fill('1');
    await expect(page.getByTestId('find-option').first()).not.toContainText(await role.textContent() ?? '###');
  });

  test('no role line says official / chính thức', async ({ page }) => {
    await page.goto(url({ seed: 1, clock: 60 }));
    await racing(page);
    for (const t of await page.getByTestId('tag-role').allTextContents()) expect(t).not.toMatch(/official|chính thức/i);
  });

  test('dense frame (seed 20261210): 0 overlaps and >= 48 of 50 tags', async ({ page }) => {
    await page.goto(url({ seed: 20261210, clock: 60, extra: 'rolesort=longest' })); // rolesort: assumed harness param (G-1)
    await racing(page);
    await expect.poll(async () => (await trace(page)).view.center, { timeout: 60_000 }).toBeGreaterThan(0.3);
    const r = await sample(page, 60);
    expect(r.overlaps).toBe(0);
    expect(r.max).toBeGreaterThanOrEqual(48);
  });
});
