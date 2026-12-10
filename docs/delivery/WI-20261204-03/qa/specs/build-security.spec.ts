// TC-17 TC-18 TC-19 TC-Q21 TC-Q33
// TC-18 runs against the subpath server: `pnpm exec vite preview --base /werewolf-racing/` is NOT valid for base './';
// the project must serve dist/ under /werewolf-racing/ (small static server in the QA config, Gap G-06). BASE below comes from the env.
import { test, expect } from '@playwright/test';
import { S, rx, open, fill, deal, start, btn, names, untilWinner } from './helpers';
import { statSync, existsSync, readdirSync } from 'node:fs';

test('TC-17 no WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) {
      return /webgl/i.test(t) ? null : (orig as (...x: unknown[]) => unknown).call(this, t, ...a);
    } as typeof orig;
  });
  await open(page);
  await expect(page.getByText(/trình duyệt này không|this browser cannot/i)).toBeVisible(); // exact text is not in the string table excerpt: Gap G-04
  await fill(page, names(3));
  await expect(btn(page, 'deal')).toHaveAttribute('aria-disabled', 'true');
});

test.describe('subpath', () => {
  test.skip(!process.env.SUBPATH_URL, 'needs SUBPATH_URL, the dist/ build served under /werewolf-racing/');
  test('TC-18 project path', async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ baseURL: process.env.SUBPATH_URL });
    const page = await ctx.newPage();
    const bad: string[] = []; let bytes = 0; const art: string[] = [];
    page.on('response', async (r) => {
      const u = r.url();
      if (/art\/sprites\//.test(u)) art.push(u);
      else bytes += Number(r.headers()['content-length'] ?? 0);
      if (r.status() >= 400) bad.push(`${r.status()} ${u}`);
    });
    await page.goto('./');
    await expect(page.getByLabel(rx(S.names.vi))).toBeVisible();
    await fill(page, names(5), '22');
    await deal(page); await start(page);
    await untilWinner(page);
    expect(bad).toEqual([]);
    expect(art.length).toBeGreaterThan(0);
    expect(bytes).toBeLessThanOrEqual(15 * 1048576);
    expect(existsSync('dist/.nojekyll')).toBe(true);
    expect(readdirSync('dist/assets').some((f) => /^role-roster-195.*\.json$/.test(f))).toBe(true);
    expect(statSync('dist/index.html').size).toBeGreaterThan(0);
  });
});

test('TC-19 / TC-Q21 markup in a name stays text', async ({ page }) => {
  let dialogs = 0; page.on('dialog', (d) => { dialogs++; void d.dismiss(); });
  const payloads = ['<img src=x onerror=alert(1)>', '"><script>alert(2)</script>', "' onmouseover='alert(3)", '&lt;b&gt;'];
  await open(page);
  await fill(page, payloads, '22');
  await deal(page);
  for (const p of payloads) await expect(page.getByText(p, { exact: true }).first()).toBeVisible();
  expect(await page.locator('img[src="x"], script:not([src])').count()).toBe(0);
  await start(page);
  await untilWinner(page);
  expect(dialogs).toBe(0);
  const leaks = await page.evaluate((ps) => {
    const hay = [location.href, JSON.stringify({ ...localStorage }), JSON.stringify({ ...sessionStorage })].join('|');
    return ps.filter((p) => hay.includes(encodeURIComponent(p)) || hay.includes(p));
  }, payloads);
  expect(leaks).toEqual([]);
});

test('TC-Q33 a whole session logs no console error or page error and sends no request off-origin', async ({ page, baseURL }) => {
  const errs: string[] = []; const off: string[] = []; const posts: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!)) off.push(r.url()); if (r.method() !== 'GET') posts.push(r.url()); });
  await open(page);
  await fill(page, names(10), '22');
  await deal(page); await start(page); await untilWinner(page);
  expect(errs).toEqual([]);
  expect(posts).toEqual([]);
  expect(off, 'design spec names Google Fonts: see Gap G-07').toEqual([]);
});
