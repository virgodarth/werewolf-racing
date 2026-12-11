// Layout measurements (WI-20261210-01 AC-FE-26; NFR-10, NFR-15, NFR-18 to NFR-21, A-176, A-200).
// (a) on the app; (b) to (e) on the Task 6.a harness at the 60 s preset, 200 runners, 1920x1080.
import { expect, test, type Page } from '@playwright/test';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';

/** A-176: the camera view (between the top bar and the bottom band) minus the opaque panels over it, as a share of the viewport. */
const layout = (page: Page) =>
  page.evaluate(() => {
    const vis = (e: Element | null) => !!e && (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
    const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const vw = innerWidth;
    const vh = innerHeight;
    const top = r('.ar-top').bottom;
    const band = r('.ar-progress');
    const view = { x: 0, y: top, w: vw, h: band.top - top };
    let covered = 0;
    for (const sel of ['.ar-board', '.ar-banner', '.stretch-panel', '.winner-card']) {
      const e = document.querySelector(sel);
      if (!vis(e)) continue;
      const b = e!.getBoundingClientRect();
      const w = Math.max(0, Math.min(b.right, view.x + view.w) - Math.max(b.left, view.x));
      const h = Math.max(0, Math.min(b.bottom, view.y + view.h) - Math.max(b.top, view.y));
      covered += w * h;
    }
    return {
      race: (view.w * view.h - covered) / (vw * vh),
      band: band.height / vh,
      lists: [...document.querySelectorAll('[data-testid=leaderboard-list]')].filter(vis).length,
    };
  });

for (const size of [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
]) {
  test(`(a) race area ≥ 75% and bottom band ≤ 10% in every race flow state at ${size.width}x${size.height}, one ranked list`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size);
    await openApp(page, '?seed=61');
    await toReady(page, names(12), 30);
    const seen: Record<string, { race: number; band: number; lists: number }> = {};
    const take = async (flow: string) => {
      await flowIs(page, flow, 40_000);
      // The stage is fitted on the next resize callback after a screen shows: read once the race area has settled.
      await expect.poll(async () => (seen[flow] = await layout(page)).race, { timeout: 2_000 }).toBeGreaterThanOrEqual(0.75);
    };
    await take('Ready');
    await startButton(page).click();
    await take('Countdown');
    await take('Racing');
    await take('FinalStretch');
    await take('Finishing');
    console.log(`AC-FE-26 a ${size.width}x${size.height}: ${JSON.stringify(seen)}`);
    for (const [flow, m] of Object.entries(seen)) {
      expect(m.race, flow).toBeGreaterThanOrEqual(0.75);
      expect(m.band, flow).toBeLessThanOrEqual(0.1);
      expect(m.lists, flow).toBe(1);
    }
  });
}

test.describe('(b) to (e) on the harness: 3 seeded 200-runner races at 60 s, leader followed and find=5', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  for (const mode of ['', '&find=5']) {
    for (const seed of [101, 202, 303]) {
      test(`seed ${seed}${mode || ' (leader followed)'}`, async ({ page }) => {
        test.setTimeout(150_000);
        await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi${mode}`);
        await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
        // (e) names at 1080p
        const px = await page.evaluate(() =>
          [...document.querySelectorAll('[data-testid=name-tag]:not([hidden]), [data-testid=leaderboard-row]')].map((e) => {
            const scale = e.getBoundingClientRect().height / (e as HTMLElement).offsetHeight || 1;
            return parseFloat(getComputedStyle(e).fontSize) * scale;
          }),
        );
        expect(px.length).toBeGreaterThan(0);
        expect(Math.min(...px)).toBeGreaterThanOrEqual(12);
        await expect.poll(() => page.evaluate(() => (window as unknown as { __arenaPerf?: unknown }).__arenaPerf), { timeout: 120_000 }).toBeTruthy();
        const p = (await page.evaluate(() => (window as unknown as { __arenaPerf: Record<string, number> }).__arenaPerf))!;
        console.log(`AC-FE-26 seed ${seed}${mode}: over20Share ${p.over20Share} over50OtherFrames ${p.over50OtherFrames} leaderFollowed50Share ${p.leaderFollowed50Share} tagCollisionFrames ${p.tagCollisionFrames} keyTagMissingFrames ${p.keyTagMissingFrames} followedXShare ${p.followedXShare} longestPanMs ${p.longestPanMs} drawnMean ${p.drawnMean} racingFrames ${p.racingFrames}`);
        expect(p.racingFrames).toBeGreaterThan(0);
        // (b) A-200 overlap is reported, not gated (AC-FE-26 b as amended by row 34): the console line above records it.
        // (c) no overlapping visible tags; the leader's and the followed runner's tags in every RACING frame
        expect(p.tagCollisionFrames).toBe(0);
        expect(p.keyTagMissingFrames).toBe(0);
        // (d) the followed runner at 35% to 45% of the width in >= 95% of frames; a pan within 400 ms
        expect(p.followedXShare).toBeGreaterThanOrEqual(0.95);
        expect(p.longestPanMs).toBeLessThanOrEqual(400);
      });
    }
  }
});
