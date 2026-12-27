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
        // WI-20261211-01 T-FE-21: the stage's scale, not each element's rect / offsetHeight, which offsetHeight's integer
        // rounding skews (a 14.66 px small tag reads 15, so its 12 px text measured 11.7); the assertion is unchanged.
        const px = await page.evaluate(() => {
          const stage = document.querySelector('[data-testid=arena-stage]') as HTMLElement;
          const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
          return [...document.querySelectorAll('[data-testid=name-tag]:not([hidden]), [data-testid=leaderboard-row]')].map((e) => parseFloat(getComputedStyle(e).fontSize) * scale);
        });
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
        // (d) NFR-46: the followed runner within 5 points of its place (65% for the leader of a spread race, else 40%) in >= 95% of frames; a pan within 400 ms
        expect(p.followedXShare).toBeGreaterThanOrEqual(0.95);
        expect(p.longestPanMs).toBeLessThanOrEqual(400);
      });
    }
  }
});

/** V-02: the glyph boxes of every text in the bottom band (bar labels, count, the pin) against the band and the stage. */
const bandText = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
    const band = document.querySelector('.ar-progress')!.getBoundingClientRect();
    const out: { text: string; bottom: number; top: number; left: number; right: number }[] = [];
    const roots = [document.querySelector('.ar-progress')!, document.querySelector('[data-testid=strip-pin]')!];
    for (const root of roots) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const el = n.parentElement!;
        if (!n.textContent!.trim() || el.closest('[hidden]') || getComputedStyle(el).visibility === 'hidden') continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const b of range.getClientRects()) out.push({ text: n.textContent!, top: b.top, bottom: b.bottom, left: b.left, right: b.right });
      }
    }
    return { scale: stage.width / 1280, stage: { top: stage.top, bottom: stage.bottom, left: stage.left, right: stage.right }, band: { top: band.top, bottom: band.bottom }, boxes: out };
  });

for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
  test(`V-02, AC-FE-25 d: every bottom-band text sits fully inside the band and the stage at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size);
    // find=5 pins a runner, so the pin label is measured too
    await page.goto('arena.html?n=200&seed=1&clock=60&lang=vi&find=5');
    await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
    for (const lang of ['vi', 'en'] as const) {
      if (lang === 'en') await page.evaluate(() => window.__arenaTest!.setLang('en'));
      await expect.poll(async () => (await bandText(page)).boxes.some((b) => /người tham gia|participants/.test(b.text))).toBe(true);
      const { scale, stage, band, boxes } = await bandText(page);
      const margin = 4 * scale; // a 6 px clear margin at 1080p: no text reaches the bottom edge
      for (const b of boxes) {
        expect(b.bottom, `${lang} "${b.text}" bottom`).toBeLessThanOrEqual(Math.min(band.bottom, stage.bottom) - margin);
        expect(b.top, `${lang} "${b.text}" top`).toBeGreaterThanOrEqual(band.top);
        expect(b.left, `${lang} "${b.text}" left`).toBeGreaterThanOrEqual(stage.left + margin);
        expect(b.right, `${lang} "${b.text}" right`).toBeLessThanOrEqual(stage.right - margin);
      }
    }
  });
}

for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
  test(`V-02 on the app: the bottom band's texts sit inside the band at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size);
    await openApp(page, '?seed=7');
    await toReady(page, names(200), 60);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await page.getByTestId('find-input').fill('Người chạy 148');
    await page.getByTestId('find-input').press('Enter'); // A-382 (T-FE-12, T-FE-13, Brief §8): one match shows its row; Enter follows
    await expect(page.getByTestId('strip-pin')).toBeVisible();
    const { scale, stage, band, boxes } = await bandText(page);
    expect(boxes.length).toBeGreaterThan(3);
    for (const b of boxes) {
      expect(b.bottom, `"${b.text}" bottom`).toBeLessThanOrEqual(Math.min(band.bottom, stage.bottom) - 4 * scale);
      expect(b.left, `"${b.text}" left`).toBeGreaterThanOrEqual(stage.left + 4 * scale);
      expect(b.right, `"${b.text}" right`).toBeLessThanOrEqual(stage.right - 4 * scale);
    }
    // the pin never covers the count, and the find label stays clear of the input's focus ring
    const r = (sel: string) => page.locator(sel).evaluate((e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; });
    const [count, pin, label, input] = [await r('.ar-course'), await r('[data-testid=strip-pin]'), await r('.ar-find-label'), await r('[data-testid=find-input]')];
    expect(count.r <= pin.l || pin.r <= count.l || count.b <= pin.t || pin.b <= count.t, 'pin over the count').toBe(true);
    expect(label.r, 'find label into the input and its ring').toBeLessThanOrEqual(input.l - 6 * scale);
  });
}
