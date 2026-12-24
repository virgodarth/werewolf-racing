// QA draft (WI-20261223-01, Part 1): arena cases of qa/test-cases.md. Titles start with the case ID (-g <ID>).
// Harness only (arena.html, window.__arenaTest); Brief §7 API sketch and AC-FE-04/07 trace fields.
import { expect, test } from '@playwright/test';
import { captureView, distinctColours, openScene, sha256, VIEWS } from './scene-hash';
import { GREETING, ID, openHeld, overlaps, runToElapsed, xtrace } from './christmas-helpers';

const XMAS = 'n=40&clock=60&lang=en&theme=christmas';

test.describe('TC-01 sleigh follows the race clock only', () => {
  // The paused clock steps in 100 ms; each seed's countdown ends on a different frame, so the two races are sampled at
  // elapsed times a few ms apart. Each box is checked against the design spec's path at the elapsed time that race had,
  // within one frame (16.7 ms at 183.5 px/s ≈ 3.1 px): position follows elapsed time only, never the seed.
  test('TC-01 step 4: seeds 1 and 2 put the sleigh where its path says for their elapsed time near 10 s', async ({ browser }) => {
    for (const seed of [1, 2]) {
      const page = await browser.newPage();
      await openHeld(page, `${XMAS}&seed=${seed}`);
      await runToElapsed(page, 10_000, 60);
      const box = (await xtrace(page)).sleigh;
      const e = 60_000 - (await page.evaluate(() => window.__arenaTest!.race().remainingMs));
      const u = (e - 6000) / 8000;
      expect(box, `seed ${seed}`).not.toBeNull();
      expect(Math.abs(box!.x - (-188 + 1468 * u)), `seed ${seed} x at ${e} ms`).toBeLessThanOrEqual(3.1);
      expect(Math.abs(box!.y - (54 - 4 * Math.sin(Math.PI * u))), `seed ${seed} y`).toBeLessThanOrEqual(0.1);
      await page.close();
    }
  });

  test('TC-01 step 5: no sleigh between passes (3 s, 20 s)', async ({ page }) => {
    await openHeld(page, `${XMAS}&seed=7`);
    await runToElapsed(page, 3_000, 60);
    expect((await xtrace(page)).sleigh).toBeNull();
    await runToElapsed(page, 20_000, 60);
    expect((await xtrace(page)).sleigh).toBeNull();
  });

  test('TC-01 step 6: reduced motion, the sleigh stands still at 5 s and 40 s, left of the moon (x < 220)', async ({ page }) => {
    await openHeld(page, `${XMAS}&seed=7`, true);
    await runToElapsed(page, 5_000, 60);
    const a = (await xtrace(page)).sleigh;
    await runToElapsed(page, 40_000, 60);
    const b = (await xtrace(page)).sleigh;
    expect(a).not.toBeNull();
    expect(b).toEqual(a);
    expect(a!.x + a!.width).toBeLessThanOrEqual(220); // design spec: still box x 8 to 196, moon disc from x 220
  });
});

test('TC-Q01: no sleigh on the start line (READY)', async ({ page }) => {
  await openHeld(page, `${XMAS}&seed=7`);
  expect((await page.evaluate(() => window.__arenaTest!.race())).state).toBe('READY');
  expect((await xtrace(page)).sleigh).toBeNull();
});

// The harness's only way out of RACING mid-pass is newRace(): stop, then a new deal into the start countdown (skip() and
// raceAgain() are no-ops mid-race). The next drawn frame, in START_COUNTDOWN, must have no sleigh. The state-by-state rule (null in
// READY, countdown, FINISHED, celebration) is decor.test.ts AC-FE-03's elapsedOf case.
test('TC-Q02: leaving RACING mid-pass cuts the sleigh from the next frame', async ({ page }) => {
  await openHeld(page, `${XMAS}&seed=7`);
  await runToElapsed(page, 10_000, 60);
  expect((await xtrace(page)).sleigh).not.toBeNull();
  const draws = await page.evaluate(() => (window.__arenaTest!.trace() as { draws: number }).draws);
  await page.evaluate(() => window.__arenaTest!.newRace(Array.from({ length: 40 }, (_, i) => `R${i + 1}`)));
  await page.clock.runFor(100);
  expect((await page.evaluate(() => window.__arenaTest!.race())).state).not.toBe('RACING');
  expect(await page.evaluate(() => (window.__arenaTest!.trace() as { draws: number }).draws)).toBeGreaterThan(draws);
  expect((await xtrace(page)).sleigh).toBeNull();
});

test('TC-Q03: toggling reduced motion mid-pass jumps to the still and back', async ({ page }) => {
  await openHeld(page, `${XMAS}&seed=7`, true);
  await runToElapsed(page, 1_000, 60);
  const still = (await xtrace(page)).sleigh;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await runToElapsed(page, 10_000, 60);
  const moving = (await xtrace(page)).sleigh;
  expect(moving).not.toEqual(still);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(100);
  expect((await xtrace(page)).sleigh).toEqual(still);
});

test('TC-Q05: under Normal, no sleigh and no greetings mid-pass', async ({ page }) => {
  await openHeld(page, 'n=40&clock=60&lang=en&theme=normal&seed=7');
  await runToElapsed(page, 10_000, 60);
  const t = await xtrace(page);
  expect(t.sleigh ?? null).toBeNull();
  expect(t.greetings ?? []).toEqual([]);
  await expect(page.getByTestId(ID.chip)).toHaveCount(0);
});

test('TC-Q07: ?parts=-sleigh turns the sleigh off alone', async ({ page }) => {
  await openHeld(page, `${XMAS}&seed=7&parts=-sleigh`);
  await runToElapsed(page, 10_000, 60);
  await page.evaluate(() => window.__arenaTest!.viewAt(0.25)); // greetings are traced only while a board is in view
  await page.clock.runFor(100);
  const t = await xtrace(page);
  expect(t.sleigh).toBeNull();
  expect(t.greetings.length).toBeGreaterThan(0);
});

test.describe('TC-03 greeting over the track and the finish', () => {
  test('TC-03 steps 3, 4, 6: banner chip and finish chip read the greeting in EN, then VI', async ({ page }) => {
    await openHeld(page, `${XMAS}&seed=7`);
    await page.evaluate(() => window.__arenaTest!.viewAt(0.25));
    await page.clock.runFor(100);
    await expect(page.getByTestId(ID.chip).filter({ visible: true }).first()).toHaveText(GREETING.en);
    await page.evaluate(() => window.__arenaTest!.viewAt(0.99));
    await page.clock.runFor(100);
    const fin = (await xtrace(page)).greetings.find((g) => g.which === 'finish')!;
    expect(fin.box.y).toBeGreaterThanOrEqual(128); // design spec: finish greeting at y 128 to 146 stage px (G-09)
    expect(fin.box.y + fin.box.height).toBeLessThanOrEqual(146);
    await expect(page.getByText(/^(FINISH)$/)).toBeVisible();
    await page.evaluate(() => window.__arenaTest!.setLang('vi'));
    await page.clock.runFor(100);
    for (const t of await page.getByTestId(ID.chip).filter({ visible: true }).allTextContents()) expect(t).toBe(GREETING.vi);
  });

  test('TC-03 step 5: a banner chip under the ranked list is hidden', async ({ page }) => {
    await openHeld(page, `${XMAS}&seed=7`);
    // step the camera until the 25% chip is not clear of panels (it passes under the list as the view moves)
    let seen = false;
    for (let c = 0.2; c <= 0.3 && !seen; c += 0.002) {
      await page.evaluate((v) => window.__arenaTest!.viewAt(v), c);
      await page.clock.runFor(100);
      const g = (await xtrace(page)).greetings.find((x) => x.which === 'b25' && x.boardOnScreen && !x.clearOfPanels);
      if (g) {
        expect(g.hidden).toBe(true);
        seen = true;
      }
    }
    expect(seen, 'the 25% chip passed under a panel in the sweep').toBe(true);
  });
});

test('TC-Q06: ?parts=-greeting leaves no chip and FINISH unchanged', async ({ page }) => {
  await openHeld(page, `${XMAS}&seed=7&parts=-greeting`);
  for (const v of [0.25, 0.75, 0.99]) {
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), v);
    await page.clock.runFor(100);
    await expect(page.getByTestId(ID.chip)).toHaveCount(0);
  }
  expect((await xtrace(page)).greetings).toEqual([]);
  await expect(page.getByText(/^FINISH$/)).toBeVisible();
});

test('TC-Q09: chip text follows the language both ways', async ({ page }) => {
  await openHeld(page, 'n=40&clock=60&lang=vi&theme=christmas&seed=7');
  await page.evaluate(() => window.__arenaTest!.viewAt(0.25));
  await page.clock.runFor(100);
  const chip = page.getByTestId(ID.chip).filter({ visible: true }).first();
  await expect(chip).toHaveText(GREETING.vi);
  await page.evaluate(() => window.__arenaTest!.setLang('en'));
  await page.clock.runFor(100);
  await expect(chip).toHaveText(GREETING.en);
  await page.evaluate(() => window.__arenaTest!.setLang('vi'));
  await page.clock.runFor(100);
  await expect(chip).toHaveText(GREETING.vi);
});

test('TC-Q10: FINISH / ĐÍCH chip text is the same with the greeting on and off', async ({ page }) => {
  for (const lang of ['en', 'vi'] as const) {
    const label = lang === 'en' ? 'FINISH' : 'ĐÍCH';
    for (const extra of ['', '&parts=-greeting']) {
      await openHeld(page, `n=40&clock=60&lang=${lang}&theme=christmas&seed=7${extra}`);
      await page.evaluate(() => window.__arenaTest!.viewAt(0.99));
      await page.clock.runFor(100);
      await expect(page.getByText(new RegExp(`^${label}$`))).toBeVisible();
    }
  }
});

test('TC-02 step 6: each of the 7 views draws differently with eveSky and props on than off', async ({ page }) => {
  test.setTimeout(180_000);
  await openScene(page, '&theme=christmas');
  const on: Record<string, string> = {};
  for (const [n, c] of Object.entries(VIEWS)) on[n] = sha256(await captureView(page, c));
  await openScene(page, '&theme=christmas&parts=-eveSky,-props');
  for (const [n, c] of Object.entries(VIEWS)) expect(sha256(await captureView(page, c)), n).not.toBe(on[n]);
});

test('TC-04 step 3: reduced motion, RACING, camera held: two frames 1 s apart are equal', async ({ page }) => {
  await openScene(page, '&theme=christmas'); // reduced motion, overlay hidden; harness without hold starts RACING
  await page.evaluate(() => window.__arenaTest!.start?.());
  await expect.poll(() => page.evaluate(() => window.__arenaTest!.race().state)).toBe('RACING');
  // the race area only (stage y 48 to 656): the progress bar below follows the leader in RACING, which is race state, not décor
  const area = async () => {
    const box = (await page.locator('#arena canvas').boundingBox())!;
    const k = box.height / 720;
    return page.screenshot({ clip: { x: box.x, y: box.y + 48 * k, width: box.width, height: 608 * k } });
  };
  await captureView(page, 0.3);
  const a = await area();
  await page.waitForTimeout(1000); // the measurement window of NFR-93
  const b = await area();
  expect(await distinctColours(page, a)).toBeGreaterThanOrEqual(8);
  expect(sha256(b)).toBe(sha256(a));
});

test('TC-08 step 2: greeting visibility over 3 seeds, 200 runners, 60 s, sampled every 100 ms', async ({ page }) => {
  test.setTimeout(900_000);
  for (const seed of [1, 2, 3]) {
    await openHeld(page, `n=200&clock=60&lang=en&theme=christmas&seed=${seed}`);
    await page.evaluate(() => window.__arenaTest!.start!());
    const clear: Record<string, number> = {};
    const shown: Record<string, number> = {};
    let overShown = 0;
    for (;;) {
      await page.clock.runFor(100);
      const r = await page.evaluate(() => window.__arenaTest!.race().state);
      if (r !== 'RACING') break;
      const { greetings } = await xtrace(page);
      // obstacle boxes for (a): the DOM tags, chips, marks and panels; runner figure boxes come from the trace's
      // hidden flag, which AC-FE-07's unit cases prove; here we check the DOM side independently.
      // trace boxes are stage px (1280 x 720, G-02); DOM rects are mapped onto the stage through the canvas box.
      const obstacles = await page.evaluate(() => {
        const cv = document.querySelector('#arena canvas')!.getBoundingClientRect();
        const k = 1280 / cv.width;
        return [...document.querySelectorAll<HTMLElement>('.ar-tag, [data-testid=landmark-chip], [data-testid=final-stretch], [data-testid=winner-card], .arena-overlay [class*=chip]:not([data-testid=greeting-chip])')]
          .filter((e) => e.offsetParent !== null)
          .map((e) => {
            const r = e.getBoundingClientRect();
            return { x: (r.left - cv.left) * k, y: (r.top - cv.top) * k, width: r.width * k, height: r.height * k };
          });
      });
      for (const g of greetings) {
        if (!g.hidden && obstacles.some((o) => overlaps(g.box, o))) overShown++;
        if (g.boardOnScreen && g.clearOfPanels) {
          clear[g.which] = (clear[g.which] ?? 0) + 1;
          if (!g.hidden) shown[g.which] = (shown[g.which] ?? 0) + 1;
        }
      }
    }
    expect(overShown, `seed ${seed}: samples with a chip over an obstacle`).toBe(0);
    for (const k of Object.keys(clear)) expect((shown[k] ?? 0) / clear[k]!, `seed ${seed} ${k}`).toBeGreaterThanOrEqual(0.9);
  }
});
