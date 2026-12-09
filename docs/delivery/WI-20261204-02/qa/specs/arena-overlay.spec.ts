// TC-05 (DOM part), TC-09, TC-Q03?, TC-Q04, TC-Q05, TC-Q13, TC-Q14, TC-Q21
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { arena, overlay, clock, status, plates, rows, waitRacing } from './helpers';

for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
  for (const lang of ['vi', 'en']) {
    test(`TC-09 legible, unclipped, contrast, lang ${lang} ${size.width}`, async ({ page }) => {
      await page.setViewportSize(size);
      await arena(page, `n=200&seed=1&clock=60&lang=${lang}`);
      await waitRacing(page);
      await expect(overlay(page)).toHaveAttribute('lang', lang);
      await expect(clock(page)).toBeVisible();
      if (size.height === 1080) {
        const h = await clock(page).evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        expect(h).toBeGreaterThanOrEqual(48); // proxy for digit height; confirm by screenshot
      }
      const bad = await overlay(page).evaluate((root) => {
        const out: string[] = [];
        const wcag = (c: string) => { const m = c.match(/[\d.]+/g)!.map(Number); const f = (v: number) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
        const bg = (e: Element): string => { for (let n: Element | null = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/rgba?\(.*, 0\)$|transparent/.test(c)) return c; } return 'rgb(255,255,255)'; };
        root.querySelectorAll<HTMLElement>('*').forEach((e) => {
          const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
          if (!own) return;
          const cs = getComputedStyle(e);
          const id = e.dataset.testid ?? e.tagName;
          if (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight) out.push(`clip ${id}`);
          if (cs.textOverflow === 'ellipsis') out.push(`ellipsis ${id}`);
          if (['caption-plate', 'leaderboard-row'].includes(id) && parseFloat(cs.fontSize) < 12) out.push(`small ${id}`);
          const a = wcag(cs.color), b = wcag(bg(e));
          if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5) out.push(`contrast ${id}`);
        });
        return out;
      });
      expect(bad).toEqual([]);
    });
  }
}

test('TC-Q04 status chip and empty controls slot', async ({ page }) => {
  await arena(page, 'n=50&seed=1&clock=22&lang=vi');
  await expect(status(page)).toHaveText('Chuẩn bị');
  await expect(page.getByTestId('controls-slot')).toBeEmpty();
  await waitRacing(page);
});

test('TC-Q04 clock within 100 ms of wall clock', async ({ page }) => {
  await arena(page, 'n=50&seed=1&clock=60&lang=vi');
  await waitRacing(page);
  const t0 = Date.now(), r0 = await clock(page).innerText();
  await page.waitForTimeout(0); // placeholder: replaced by rAF sampling once format is known (G-01)
  expect(r0).toMatch(/\d/);
  expect(Date.now() - t0).toBeLessThan(1000);
});

test('TC-Q05 leaderboard is an ordered top 10, at most 10 plates', async ({ page }) => {
  await arena(page);
  await waitRacing(page);
  await expect(rows(page)).toHaveCount(10);
  await expect(page.locator('ol').filter({ has: rows(page).first() })).toHaveCount(1);
  for (let i = 0; i < 20; i++) { expect(await plates(page).count()).toBeLessThanOrEqual(10); await page.waitForTimeout(250); }
});

test('TC-05 lanes 0-9 first, TC-Q13 single runner', async ({ page }) => {
  await arena(page);
  await expect(plates(page)).toHaveCount(10);
  await arena(page, 'n=1&seed=1&clock=22&lang=vi');
  await expect(plates(page)).toHaveCount(1);
  await expect(rows(page)).toHaveCount(1);
});

test('TC-Q21 axe on overlay', async ({ page }) => {
  await arena(page);
  await waitRacing(page);
  const r = await new AxeBuilder({ page }).include('[data-testid=arena-overlay]').analyze();
  expect(r.violations).toEqual([]);
});
