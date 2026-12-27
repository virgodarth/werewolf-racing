// QA draft v3 (WI-20261223-02, Part 1, Brief v3): TC-18 (lowered horizon, tag rule), TC-19 (dev-only stand-in), TC-20
// (distinct roles), TC-Q43 (shipped empty manifests). Q-212 (a): the tag rule (TC-18 step 3) is n/a at M1 if version 13 is late.
import { expect, test } from '@playwright/test';
import { app } from './app-helpers';
import { waitFrames } from './helpers';
import { STANDIN_LABEL, mtrace, notice, openAt, requests, sceneryNotice, strips } from './newyear-helpers';

test('TC-18 step 3: under New Year at 10% with 200 runners, no two visible tags overlap (except leader and followed)', async ({ page }) => {
  for (const seed of [1, 2, 3]) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&theme=newyear`);
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    // V3-G02: positions read as course fractions
    await expect.poll(async () => Math.max(...(await page.evaluate(() => window.__arenaTest!.race())).positions), { timeout: 30_000 }).toBeGreaterThanOrEqual(0.1);
    const bad = await page.evaluate(() => new Promise<string[]>((resolve) => {
      const out: string[] = [];
      let n = 0;
      const tick = () => {
        const tags = [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]')].filter((t) => t.checkVisibility() && getComputedStyle(t).opacity !== '0');
        const r = tags.map((t) => t.getBoundingClientRect());
        for (let i = 0; i < r.length; i++)
          for (let j = i + 1; j < r.length; j++) {
            const a = r[i]!, b = r[j]!;
            const hit = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            // V3-G01: how the leader's and the followed runner's tags are marked is not named
            const exempt = [tags[i]!, tags[j]!].every((t) => t.dataset.leader !== undefined || t.dataset.followed !== undefined);
            if (hit && !exempt) out.push(`${n}: ${tags[i]!.textContent} / ${tags[j]!.textContent}`);
          }
        if (++n < 120) requestAnimationFrame(tick); // 2 s of frames
        else resolve(out);
      };
      tick();
    }));
    expect(bad, `seed ${seed}`).toEqual([]);
  }
});

test('TC-19 step 2: a production build never requests or shows the plate (app and harness, New Year, no layers placed)', async ({ page }) => {
  const plate = requests(page, /virgo-tet|\/docs\//);
  await openAt(page, '2027-01-10');
  await expect(page.getByText(STANDIN_LABEL)).toHaveCount(0);
  await page.goto('arena.html?n=40&seed=7&clock=60&lang=en&hold=1&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await waitFrames(page, 3);
  await expect(page.getByText(STANDIN_LABEL)).toHaveCount(0);
  expect(plate).toEqual([]);
});

test('TC-19 step 3: on the dev server, with no S1 layer placed, the stand-in shows with its label', async ({ page }) => {
  const dev = process.env.DEV_URL; // e.g. http://127.0.0.1:5173/ from `pnpm exec vite`; the suite's webServer serves only the build
  test.skip(!dev, 'set DEV_URL to a running vite dev server');
  await page.goto(new URL('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=newyear', dev).href);
  await expect(page.getByText(STANDIN_LABEL)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(STANDIN_LABEL)).toHaveText(/Ảnh tạm: ảnh tham khảo của Virgo, không phát hành/);
});

test('TC-20 step 2: harness deals of 200 under New Year on seeds 1 to 3: ≥ 195 distinct roles, none on more than 2 runners', async ({ page }) => {
  for (const seed of [1, 2, 3]) {
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&hold=1&theme=newyear`);
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    const ids = await page.evaluate(() => (window.__arenaTest!.roles() as unknown[]).map((r) => (typeof r === 'string' ? r : (r as { id: string }).id)));
    const count = new Map<string, number>();
    for (const id of ids) count.set(id, (count.get(id) ?? 0) + 1);
    expect(ids.length, `seed ${seed}`).toBe(200);
    expect(count.size, `seed ${seed}`).toBeGreaterThanOrEqual(195);
    expect(Math.max(...count.values()), `seed ${seed}`).toBeLessThanOrEqual(2);
  }
});

test('TC-Q43: with the shipped empty manifests (no routing) New Year loads quietly: no notice, normal strips, Normal scenery fallback', async ({ page }) => {
  const seen = strips(page);
  await openAt(page, '2027-01-10');
  await expect(app(page)).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 60_000 });
  await page.waitForTimeout(4_000); // absence across the 2 s retry window
  await expect(notice(page)).toHaveCount(0);
  await expect(sceneryNotice(page)).toHaveCount(0);
  expect(seen.filter((s) => s.includes('/art/themes/'))).toEqual([]);
  await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  expect((await mtrace(page)).layers!.s1.state).toBe('normal');
});
