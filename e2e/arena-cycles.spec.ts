// AC-FE-14: lifecycle. setActive, reuse over 20 races, heap after forced GC, destroy.
import { expect, test } from '@playwright/test';
import { countGlDraws, glDraws, trace, waitFrames } from './helpers';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] } });

const stats = (p: import('@playwright/test').Page) => p.evaluate(() => window.__arenaTest!.stats() as { residentStrips: number });

test('a: setActive(false) hides the arena and stops drawing, but still reads the engine every frame', async ({ page }) => {
  await countGlDraws(page);
  await page.goto('arena.html?n=50&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await page.evaluate(() => window.__arenaTest!.setActive(false));
  await expect(page.getByTestId('arena-root')).toBeHidden();
  await waitFrames(page, 2);
  const a = await trace(page);
  const gl = await glDraws(page);
  await waitFrames(page, 30); // QA-02: a window of frames, not a sleep
  const b = await trace(page);
  expect(b.ticks - a.ticks).toBeGreaterThanOrEqual(25); // snapshot() keeps running
  expect(b.draws).toBe(a.draws); // the arena draws nothing
  expect(await glDraws(page)).toBe(gl); // and nothing renders the canvas (RV-FE-01)
  expect(b.wantedWhileInactive).toBeGreaterThan(0); // wanted strips stay current
  await page.evaluate(() => window.__arenaTest!.setActive(true));
  await expect(page.getByTestId('arena-root')).toBeVisible();
  await expect.poll(async () => (await trace(page)).draws).toBeGreaterThan(b.draws);
});

// c, as amended by Virgo on 2026-12-09 (FE5-01): heap after GC at cycle 20 is within 10% of heap after cycle 10.
// Each race is stopped 2 s after it reaches RACING (ruling on RV-FE-03), so every cycle really races.
test('b, c: 20 races, each stopped 2 s into RACING, on one arena and one sprite pool; heap at cycle 20 within 10% of cycle 10', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('arena.html?n=200&seed=1&clock=60&lang=vi&cycles=20');
  await expect.poll(() => page.evaluate(() => window.__arenaTest?.cycle ?? 0), { timeout: 30_000 }).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId('harness-status')).toHaveText('Cycles done: 20', { timeout: 280_000 });
  const t = await page.evaluate(() => window.__arenaTest!);
  expect(t.racedCycles).toBe(20); // RV-FE-03: every cycle reached RACING
  expect(t.created).toEqual({ arenas: 1 }); // reused, never re-created
  await expect(page.locator('canvas')).toHaveCount(1); // QA-03: retrying
  expect((await trace(page)).spritesCreated).toBe(200); // QA-07: the pool of 200 sprites (row 34), made once
  expect((await stats(page)).residentStrips).toBeGreaterThan(0); // textures kept between races (Q-01)
  expect((await trace(page)).wantedWhileInactive).toBeGreaterThan(0); // READY strips requested while inactive
  const { afterFirst, afterLast } = t.heap;
  expect(afterFirst).not.toBeNull();
  console.log(`heap by cycle: ${t.heap.byCycle.join(' ')}; resident strips: ${t.heap.resident.join(' ')}`);
  console.log(`heap after cycle 1: ${afterFirst} B; after cycle 20: ${afterLast} B; ratio ${(afterLast! / afterFirst!).toFixed(3)}`);
  const mid = t.heap.byCycle[9]!;
  console.log(`heap after cycle 10: ${mid} B; ratio of cycle 20 to cycle 10 ${(afterLast! / mid).toFixed(3)}`);
  expect(afterLast!).toBeLessThanOrEqual(mid * 1.1);
});

test('d: destroy removes the canvas, the overlay and the textures, stops the loop, and a second destroy is harmless', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // AC-FE-04 c: the host's own window handlers, a pair set before mount and a second pair set mid-race
  type Host = { __host: { blur: () => void; focus: () => void } };
  const setHost = () => {
    const pair = { blur: () => {}, focus: () => {} };
    (window as unknown as Host).__host = pair;
    window.onblur = pair.blur;
    window.onfocus = pair.focus;
  };
  const hostKept = () => page.evaluate(() => {
    const h = (window as unknown as Host).__host;
    return window.onblur === h.blur && window.onfocus === h.focus;
  });
  await page.addInitScript(setHost);
  await page.goto('arena.html?n=50&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await page.evaluate(setHost); // the second pair, mid-race
  await page.evaluate(() => window.__arenaTest!.destroy());
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByTestId('arena-overlay')).toHaveCount(0);
  await expect(page.getByTestId('arena-root')).toHaveCount(0);
  expect((await stats(page)).residentStrips).toBe(0);
  const a = await trace(page);
  await waitFrames(page, 20); // QA-02
  expect((await trace(page)).ticks).toBe(a.ticks);
  await page.evaluate(() => window.__arenaTest!.destroy()); // RV-FE-10: a second unmount
  await waitFrames(page, 5);
  expect(await hostKept()).toBe(true); // AC-FE-04 c: the mid-race pair, after destroy
  await page.evaluate(() => window.__arenaTest!.remount()); // a second mount and destroy
  await expect(page.locator('canvas')).toHaveCount(1);
  await waitFrames(page, 20);
  await page.evaluate(() => window.__arenaTest!.destroy());
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(await hostKept()).toBe(true);
  expect(errors).toEqual([]);
});

test('AC-FE-04 c: a host onblur/onfocus pair set before mount is the same after destroy, and after a second mount and destroy', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  type Host = { __host: { blur: () => void; focus: () => void } };
  await page.addInitScript(() => {
    const pair = { blur: () => {}, focus: () => {} };
    (window as unknown as Host).__host = pair;
    window.onblur = pair.blur;
    window.onfocus = pair.focus;
  });
  const hostKept = () => page.evaluate(() => {
    const h = (window as unknown as Host).__host;
    return window.onblur === h.blur && window.onfocus === h.focus;
  });
  await page.goto('arena.html?n=50&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await page.evaluate(() => window.__arenaTest!.destroy());
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(await hostKept()).toBe(true);
  await page.evaluate(() => window.__arenaTest!.remount());
  await expect(page.locator('canvas')).toHaveCount(1);
  await waitFrames(page, 20);
  await page.evaluate(() => window.__arenaTest!.destroy());
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(await hostKept()).toBe(true);
  expect(errors).toEqual([]);
});
