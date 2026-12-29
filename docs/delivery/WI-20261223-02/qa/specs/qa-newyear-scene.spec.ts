// QA draft v3 (WI-20261223-02, Part 1, Brief v3): the arena scenery in the harness. TC-02, TC-03, TC-04, TC-05 steps
// 2 to 4, TC-Q25 to TC-Q28, TC-Q33, TC-Q42. Q-202 (a): layer cases move to INC-2 if the scene misses 28 Dec 12:00. Harness flags from the API sketch: ?theme=newyear, ?force=1 (the 3 parts built off),
// ?still=1, ?phasestep=1, ?parts=-<key>. Canvas hashes as scene-hash.ts takes them (overlay hidden).
// Layers come from the placed folder, else LAYER_DIR (V2-N07); cases that need real layers skip without either.
import { expect, test, type Page } from '@playwright/test';
import { waitFrames } from './helpers';
import { captureView, distinctColours, openScene, sha256, VIEWS } from './scene-hash';
import { BG_INDEX, PLACES, SETTING_AT, mtrace, openNy, routeSeq, serveLayerDir } from './newyear-helpers';

const hashAt = async (page: Page, at: number) => sha256(await captureView(page, at));
const layersOr = async (page: Page) => {
  const staged = await serveLayerDir(page);
  const r = await page.request.get('art/themes/newyear/bg/index.json');
  const placed = r.ok() && ((await r.json().catch(() => [])) as unknown[]).length > 0; // ships as [] until a gate (ruling)
  test.skip(!staged && !placed, 'needs the placed M1 layers or LAYER_DIR');
};

test('TC-02: with bg/index.json listing s1 only, every setting draws the Chợ Tết layers and its own header name (VI, EN)', async ({ page }) => {
  await layersOr(page);
  await routeSeq(page, BG_INDEX, [['s1']]);
  for (const lang of ['vi', 'en'] as const) {
    await openNy(page, '&still=1', true, lang, false);
    for (const [i, at] of SETTING_AT.entries()) {
      await page.evaluate((c) => window.__arenaTest!.viewAt(c), at);
      await waitFrames(page, 3);
      await expect(page.getByTestId('location-name'), `S${i + 1} ${lang}`).toHaveText(PLACES[lang][i]!);
    }
  }
  // ruling V2-G01: S1 approved, S2 to S5 fall back to S1's layers; none on the Normal scenery
  const t = (await mtrace(page)).layers!;
  expect(t.s1.state).toBe('approved');
  for (const k of ['s2', 's3', 's4', 's5'] as const) expect(t[k].state, k).toBe('fallback');
});

test('TC-Q25: with no S1 the arena draws the Normal scenery with the New Year track: not blank, not Normal, no fireworks', async ({ page }) => {
  await routeSeq(page, BG_INDEX, [500]);
  await openNy(page, '&still=1');
  const s1 = await captureView(page, VIEWS.s1);
  expect(await distinctColours(page, s1)).toBeGreaterThanOrEqual(8);
  const finish = await hashAt(page, VIEWS.finish);
  await openNy(page, '&still=1&parts=-fireworks');
  expect(await hashAt(page, VIEWS.finish), 'fireworks off on the fallback (FR-285)').toBe(finish);
  await openScene(page, '&theme=normal');
  expect(sha256(await captureView(page, VIEWS.s1)), 'New Year track colours differ from Normal').not.toBe(sha256(s1));
});

test('TC-Q26: the header names follow the language on the fallback too (A-780)', async ({ page }) => {
  await routeSeq(page, BG_INDEX, [500]);
  for (const lang of ['vi', 'en'] as const) {
    await openNy(page, '', true, lang, false);
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), SETTING_AT[4]);
    await waitFrames(page, 3);
    await expect(page.getByTestId('location-name')).toHaveText(PLACES[lang][4]);
  }
});

test('TC-03 steps 2 and 3 and TC-Q33: lion dance follows the race clock only (paused clock, seeds 1 and 2)', async ({ browser }) => {
  // Ruling V2-G01: trace().market.
  const baseURL = test.info().project.use.baseURL;
  const at = async (seed: number, ms: number) => {
    const p = await browser.newPage({ baseURL }); // a fresh page per run: one clock install each
    await p.clock.install({ time: 0 });
    await p.clock.pauseAt(1000);
    await p.goto(`arena.html?n=40&seed=${seed}&clock=60&lang=vi&theme=newyear`);
    await expect(p.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    await p.clock.runFor(ms);
    await waitFrames(p, 2);
    const m = (await mtrace(p)).market;
    await p.close();
    return m;
  };
  const a = await at(1, 12_000);
  expect(a!.lion).not.toBeNull();
  expect((await at(2, 12_000))!.lion).toEqual(a!.lion);
  expect((await at(1, 5_000))!.lion, 'no pass before 8 s').toBeNull();
});

test('TC-Q33: the finish burst fires once per race, at the first finish, and again only after a new race finishes', async ({ page }) => {
  await page.goto('arena.html?n=12&seed=7&clock=30&lang=vi&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await expect.poll(async () => (await page.evaluate(() => window.__arenaTest!.race())).crossedAtMs.some((c) => c !== null), { timeout: 60_000 }).toBe(true);
  const fired = (await mtrace(page)).market!.burstFiredAtMs;
  expect(fired).not.toBeNull();
  await expect.poll(async () => (await page.evaluate(() => window.__arenaTest!.race())).state, { timeout: 60_000 }).not.toBe('RACING');
  expect((await mtrace(page)).market!.burstFiredAtMs, 'not again in the same race').toBe(fired);
  await page.evaluate(() => window.__arenaTest!.raceAgain());
  await expect.poll(async () => (await mtrace(page)).market!.burstFiredAtMs, { timeout: 5_000 }).toBeNull();
});

test('TC-04 and TC-Q28: finish fireworks only in the last setting; open and still under still', async ({ page }) => {
  await layersOr(page);
  await openNy(page, '&still=1');
  const s1 = await hashAt(page, VIEWS.s1);
  const fin = await hashAt(page, VIEWS.finish);
  await openNy(page, '&still=1&parts=-fireworks');
  expect(await hashAt(page, VIEWS.s1), 'no fireworks at S1').toBe(s1);
  expect(await hashAt(page, VIEWS.finish), 'fireworks at the finish').not.toBe(fin);
});

test('TC-05 steps 2 and 3: still in READY and in RACING with the camera held, reduced motion and the still flag', async ({ page }) => {
  for (const [flags, reduced] of [['&force=1', true], ['&force=1&still=1', false]] as const) {
    await openNy(page, flags, reduced);
    for (const at of [null, VIEWS.finish]) {
      const a = await captureView(page, at);
      await page.waitForTimeout(1000); // the case is two frames 1 s apart
      const b = await captureView(page, at);
      expect(await distinctColours(page, a)).toBeGreaterThanOrEqual(8);
      expect(sha256(b), `${flags} reduced=${reduced} view=${at}`).toBe(sha256(a));
    }
  }
});

test('TC-05 step 4: without still the market moves', async ({ page }) => {
  await openNy(page, '', false);
  const a = await captureView(page, VIEWS.s1);
  await page.waitForTimeout(1000); // two frames 1 s apart
  expect(sha256(await captureView(page, VIEWS.s1))).not.toBe(sha256(a));
});

test('TC-Q27: ?force=1 turns on the three parts built off (sparkles visible under still)', async ({ page }) => {
  await layersOr(page);
  await openNy(page, '&still=1');
  const off = await hashAt(page, VIEWS.s1);
  await openNy(page, '&still=1&force=1');
  expect(await hashAt(page, VIEWS.s1)).not.toBe(off);
});

test('TC-Q42 (A-830): on the Normal-scenery fallback the lion dance shows only when its sheet is placed', async ({ page }) => {
  await routeSeq(page, BG_INDEX, [500]);
  await page.route(/\/anim\/lion[^/]*\.webp$/, (r) => r.fulfill({ status: 404, body: '' }));
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('arena.html?n=40&seed=1&clock=60&lang=vi&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await page.clock.runFor(12_000);
  await waitFrames(page, 2);
  const t = await mtrace(page);
  expect(t.layers!.s1.state).toBe('normal');
  expect(t.market!.lion).toBeNull();
});
