// QA lane, WI-20261223-03. TC-Q06 to TC-Q11 on the arena harness.
// Titles start "WI-20261223-03" so `-g TC-Q02` in AC-FE-06's command never matches these cases.
// Uses only the harness URL, `harness-status` and `__arenaTest` (trace gains `k`, `leaderPos` in this item, API sketch).
import { expect, test, type Page } from '@playwright/test';

const MIN_SPAN = 0.05;
const MAX_SPAN = 0.15;
const EPS = 0.0005;
const PRESETS = [30, 60, 90, 120, 180, 300, 600];
const RANGE = '30, 60, 90, 120, 180, 300 or 600';

type T = { k: number; leaderPos: number; followed: number | null; view: { center: number; span: number } };
const tr = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as T);

test.use({ viewport: { width: 1920, height: 1080 } });

/** Opens the harness held on the start line and waits until the test hooks exist. */
async function openHeld(page: Page, q: string): Promise<void> {
  await page.goto(`arena.html?${q}&lang=en&hold=1`);
  await page.waitForFunction(() => typeof window.__arenaTest?.start === 'function', null, { timeout: 60_000 });
}
const start = (page: Page) => page.evaluate(() => window.__arenaTest!.start!());

/**
 * Samples trace() every animation frame until `until` leaderPos (or the race ends); sets FinalStretch once the leader
 * passes `flowAt` when given. Sampling in the page keeps every frame, with no fixed sleeps.
 */
const sample = (page: Page, until: number, flowAt: number | null) =>
  page.evaluate(
    ([until, flowAt]) =>
      new Promise<{ t: number; span: number; leaderPos: number; k: number; followedPos: number | null }[]>((resolve) => {
        const out: { t: number; span: number; leaderPos: number; k: number; followedPos: number | null }[] = [];
        let flowSet = false;
        const f = () => {
          const a = window.__arenaTest!;
          const t = a.trace() as { k: number; leaderPos: number; followed: number | null; view: { span: number } };
          const r = a.race();
          const lead = Math.max(...r.positions);
          // the followed runner's course share, scaled from the leader's (positions are linear in distance)
          const followedPos = t.followed === null || lead === 0 ? null : (r.positions[t.followed]! / lead) * t.leaderPos;
          out.push({ t: performance.now(), span: t.view.span, leaderPos: t.leaderPos, k: t.k, followedPos });
          if (flowAt !== null && !flowSet && t.leaderPos >= flowAt) {
            a.setFlow('FinalStretch');
            flowSet = true;
          }
          if (t.leaderPos >= until || r.state === 'FINISHED') resolve(out);
          else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
    [until, flowAt] as const,
  );

test('WI-20261223-03 TC-Q06 harness refuses a clock outside the seven presets, with the range text', async ({ page }) => {
  for (const c of ['22', '45', '450', '599', '601', '900', '0', '-600', 'abc']) {
    await page.goto(`arena.html?n=1&seed=1&clock=${c}&lang=en`);
    const s = page.getByTestId('harness-status');
    await expect(s, `clock=${c}`).toContainText('Not started', { timeout: 30_000 });
    await expect(s, `clock=${c}`).toContainText(RANGE);
  }
  for (const c of [30, 600]) {
    await page.goto(`arena.html?n=1&seed=1&clock=${c}&lang=en`);
    await expect(page.getByTestId('arena-status')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('harness-status'), `clock=${c}`).not.toContainText('Not started');
  }
});

for (const clock of PRESETS) {
  test(`WI-20261223-03 TC-Q07 k and the READY span at ${clock} s`, async ({ page }) => {
    await openHeld(page, `n=200&seed=1&clock=${clock}`);
    const k = 180 / clock;
    await expect.poll(async () => (await tr(page)).k).toBeCloseTo(k, 9);
    const { view } = await tr(page);
    expect(view.span).toBeGreaterThanOrEqual(MIN_SPAN * k - EPS);
    expect(view.span).toBeLessThanOrEqual(MAX_SPAN * k + EPS);
  });
}

test('WI-20261223-03 TC-Q08 k is held through the race and after raceAgain and newRace', async ({ page }) => {
  test.setTimeout(240_000);
  await openHeld(page, 'n=20&seed=2&clock=30');
  await start(page);
  const run = await sample(page, 2, null); // to the finish
  expect(new Set(run.map((s) => s.k))).toEqual(new Set([6]));
  await expect.poll(() => page.evaluate(() => window.__arenaTest!.race().places.length), { timeout: 60_000 }).toBeGreaterThan(0);
  await page.evaluate(() => window.__arenaTest!.raceAgain());
  expect(new Set((await sample(page, 0.3, null)).map((s) => s.k))).toEqual(new Set([6]));
  await page.evaluate(() => window.__arenaTest!.newRace(Array.from({ length: 20 }, (_, i) => `R${i + 1}`)));
  expect(new Set((await sample(page, 0.3, null)).map((s) => s.k))).toEqual(new Set([6]));
});

for (const clock of [30, 600]) {
  // Changed 2026-12-25: RV-cr-1-01 and Virgo's "Yes, widen it". The still never frames less than the 180 s view.
  test(`WI-20261223-03 TC-Q09 the referee still keeps places 1 to 3 in view at ${clock} s`, async ({ page }) => {
    await openHeld(page, `n=200&seed=1&clock=${clock}`);
    await start(page);
    await sample(page, 0.05, null);
    // the real still: the three leading runners at the line, 0.02 and 0.05 behind it, the rest 0.1 behind
    await page.evaluate(() => {
      const t = window.__arenaTest!;
      const live = t.race().positions;
      const top = live.map((v, lane) => ({ v, lane })).sort((a, b) => b.v - a.v).slice(0, 3).map((r) => r.lane);
      t.setFlow('Verification');
      t.showStill(live.map((_, lane) => [1, 0.98, 0.95][top.indexOf(lane)] ?? 0.9));
    });
    const m = Math.max(180 / clock, 1);
    await expect.poll(async () => (await tr(page)).view.center, { timeout: 5_000 }).toBeCloseTo(1, 6);
    // settled: the same span twice, 300 ms apart
    await expect
      .poll(async () => {
        const a = (await tr(page)).view.span;
        await page.waitForTimeout(300);
        return Math.abs((await tr(page)).view.span - a);
      }, { timeout: 10_000 })
      .toBeLessThan(1e-9);
    const { span } = (await tr(page)).view;
    expect(span).toBeGreaterThanOrEqual(MIN_SPAN * m - EPS);
    expect(span).toBeLessThanOrEqual(MAX_SPAN * m + EPS);
    // place 3 stands 0.05 behind the line, which is drawn at 40% of the width
    expect(0.4 - 0.05 / span, 'place 3, as a share of the width').toBeGreaterThan(0.03);
  });
}

test('WI-20261223-03 TC-Q10 @slow a 10-runner Marathon keeps the speed: span at most MAX_SPAN × 0.3 to mid-race', async ({ page }) => {
  test.skip(!process.env.SLOW, 'SLOW=1 only: about 5 minutes of a 600 s race (Virgo, 2026-12-25: no test race over 60 s)');
  test.setTimeout(480_000);
  await openHeld(page, 'n=10&seed=1&clock=600');
  await start(page);
  const run = await sample(page, 0.5, null);
  expect(run.at(-1)!.leaderPos).toBeGreaterThanOrEqual(0.5);
  expect(Math.max(...run.map((s) => s.span))).toBeLessThanOrEqual(MAX_SPAN * 0.3 + EPS);
});

test('WI-20261223-03 TC-Q11 the 60 s camera waits for the leader at 85% before tightening', async ({ page }) => {
  test.setTimeout(180_000);
  await openHeld(page, 'n=200&seed=1&clock=60');
  await start(page);
  const run = await sample(page, 0.9, 0.6);
  const k = 3;
  const before = run.filter((s) => s.leaderPos < 0.85);
  expect(before.length).toBeGreaterThan(0);
  expect(Math.min(...before.map((s) => s.span))).toBeGreaterThanOrEqual(MIN_SPAN * k - EPS);
  const at = run.find((s) => s.leaderPos >= 0.85)!;
  expect(at, 'the leader reached 85%').toBeDefined();
  const tight = run.find((s) => s.t >= at.t && s.span < MIN_SPAN * k - EPS);
  expect(tight, 'span tightened after 85%').toBeDefined();
  expect(tight!.t - at.t).toBeLessThanOrEqual(200);
});
