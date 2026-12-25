// AC-FE-03 a and d (BR-15, NFR-47, R-001, R-003, R-004): the scenery, the reduced-motion setting and the role lines
// never change what the arena asks of the engine or what the engine returns. Each seed runs a 200-runner race at the
// 30 s preset under Playwright's paused clock with frozen snapshots, several ways; the arena's call-and-hash logs must
// be identical. FAIR=100 runs 100 seeds (Task 7.b); the default is 10.
import { expect, test, type Page } from '@playwright/test';
import { routeLayers, routeRoleIndex, sceneryDrawn } from './layer-fixture';

const SEEDS = Array.from({ length: Number(process.env.FAIR ?? 10) }, (_, i) => i + 1);
const STEP_MS = 2000;

type Log = { calls: string[]; hashes: string[] };

async function run(page: Page, seed: number, extra: string, reduced: boolean): Promise<Log> {
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`arena.html?n=200&seed=${seed}&clock=30&lang=vi&freeze=1&log=1${extra}`);
  // startRace happens in the same task as the arena's creation, after the art preload: wait for it before time moves.
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  if (extra.includes('theme=newyear')) await sceneryDrawn(page); // else the log would be Normal's scenery again
  for (let t = 0; t < 40_000; t += STEP_MS) {
    await page.clock.runFor(STEP_MS);
    const done = await page.evaluate(() => window.__arenaTest!.log().hashes.length > 0 && !!window.__arenaPerf);
    if (done) break;
  }
  expect(await page.evaluate(() => !!window.__arenaPerf), 'the race reached FINISHED').toBe(true);
  const log = await page.evaluate(() => window.__arenaTest!.log());
  const errors = await page.evaluate(() => window.__arenaTest!.events.filter((l) => /error/i.test(l)));
  expect(errors).toEqual([]);
  return log;
}

for (const seed of SEEDS) {
  test(`AC-FE-03 a, d: seed ${seed}: scenery on and off, reduced motion on and off, role lines on and off give one log`, async ({ browser }) => {
    test.setTimeout(600_000);
    const ways: [string, string, boolean][] = [
      ['scenery on', '', false],
      ['scenery on, reduced', '', true],
      ['scenery=0', '&scenery=0', false],
      ['scenery=0, reduced', '&scenery=0', true],
      ['rolelines=0', '&rolelines=0', false],
    ];
    const logs: Log[] = [];
    for (const [, extra, reduced] of ways) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      logs.push(await run(page, seed, extra, reduced));
      await ctx.close();
    }
    const first = logs[0]!;
    // the race ran to FINISHED and the arena only ever called advance and snapshot
    expect(first.calls.some((c) => c.startsWith('advance'))).toBe(true);
    expect(first.calls.every((c) => c === 'snapshot' || /^advance \d+(\.\d+)?$/.test(c) || /^harness startRace /.test(c))).toBe(true);
    for (const [i, log] of logs.entries()) {
      expect.soft(log.calls, ways[i]![0]).toEqual(first.calls);
      expect.soft(log.hashes, ways[i]![0]).toEqual(first.hashes);
    }
  });
}

// WI-20261222-01 AC-FE-11 a (BR-29, NFR-82, DRV-06): the theme changes neither the arena's engine calls nor the races.
// WI-20261223-01 AC-FE-12 a (BR-31, NFR-88): the Christmas run draws every part the entry has on (all 8 while building,
// A-613): the sleigh on elapsed race time, the sky, banners and greeting chips, the props.
// WI-20261223-02 AC-FE-16 (BR-40, BR-42, BR-50): so does New Year with every animation switch on (force=1) and its layers.
for (const seed of [1, 2, 3]) {
  test(`AC-FE-11 a: seed ${seed}: Normal, Christmas and New Year give one log (calls, places, step hashes)`, async ({ browser }) => {
    test.setTimeout(600_000);
    const logs: (Log & { places: unknown })[] = [];
    for (const extra of ['&theme=normal', '&theme=christmas', '&theme=christmas', '&theme=newyear&force=1', '&theme=newyear&force=1&still=1']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      await routeLayers(page);
      await routeRoleIndex(page);
      const log = await run(page, seed, extra, extra === '&theme=christmas' && logs.length === 2);
      logs.push({ ...log, places: await page.evaluate(() => window.__arenaTest!.race().places) });
      await ctx.close();
    }
    expect(logs[0]!.calls.some((c) => c.startsWith('advance'))).toBe(true);
    for (const log of logs.slice(1)) {
      expect(log.calls).toEqual(logs[0]!.calls);
      expect(log.hashes).toEqual(logs[0]!.hashes);
      expect(log.places).toEqual(logs[0]!.places);
    }
  });
}
