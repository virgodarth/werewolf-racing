// AC-FE-03 a and d (BR-15, NFR-47, R-001, R-003, R-004): the scenery, the reduced-motion setting and the role lines
// never change what the arena asks of the engine or what the engine returns. Each seed runs a 200-runner race at the
// 30 s preset under Playwright's paused clock with frozen snapshots, several ways; the arena's call-and-hash logs must
// be identical. FAIR=100 runs 100 seeds (Task 7.b); the default is 10.
import { expect, test, type Page } from '@playwright/test';
import { buttonNamed, flowIs, names, toReady } from './app-helpers';
import { routeLayers, routeRoleIndex, sceneryDrawn } from './layer-fixture';
import { go, openRace, openTheme, PAIRS, raceTo, settled, type RaceTrace } from './tet-helpers';

const SEEDS = Array.from({ length: Number(process.env.FAIR ?? 10) }, (_, i) => i + 1);
const STEP_MS = 2000;

type Log = { calls: string[]; hashes: string[] };

async function run(page: Page, seed: number, extra: string, reduced: boolean): Promise<Log> {
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  // no clock.install before it: the page's clock would start at the ms between the two commands, and the race with it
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

// WI-20261224-01 TC-02 (AC-FE-16, BR-65, NFR-162): the Tết suite never decides a race. Per seed, 200 runners on 30 s:
// on the race page the engine calls, the hash of every snapshot and the places are those of a Normal race with every
// part and Night race on; in the app, with one of the 9 scene and stand pairs, the deal, order and times are too. The
// time is stepped (stepped.ts), so both races get the same moments. `-g tet --workers=4` runs the seeds side by side.
test.describe('tet', () => {
  test.describe.configure({ mode: 'parallel' });
  test.use({ actionTimeout: 20_000 });
  for (const seed of SEEDS) {
    const { scene, stand } = PAIRS[(seed - 1) % PAIRS.length]!;
    test(`tet: seed ${seed}: a New Year race with every part, Night race, ${scene} and ${stand} is the Normal race`, async ({ page }) => {
      test.setTimeout(300_000);
      const race = async (theme: 'normal' | 'newyear') => {
        await openRace(page, `&n=200&seed=${seed}&clock=30&freeze=1&log=1&force=1&night=1`, theme);
        // the start line waits for the art, so how many frames it drew differs from load to load: count from the start
        const read = () => page.evaluate(() => window.__arenaTest!.log());
        const { calls, hashes } = await read();
        await go(page);
        const drawn = await page.evaluate(async () => {
          const T = window.__arenaTest!;
          const most = { bursts: 0, night: 0, props: 0 };
          await window.__steps.until(() => {
            const { suite: s } = T.trace() as RaceTrace;
            Object.assign(most, { bursts: Math.max(most.bursts, s.bursts), night: Math.max(most.night, s.night), props: Math.max(most.props, s.props.length) });
            return !!window.__arenaPerf; // set at FINISHED
          }, 50, 40_000);
          return most;
        });
        const log = await read();
        return { drawn, log: { calls: log.calls.slice(calls.length), hashes: log.hashes.slice(hashes.length) }, places: await page.evaluate(() => window.__arenaTest!.race().places) };
      };
      const [plain, tet] = [await race('normal'), await race('newyear')];
      expect(plain.log.calls.filter((c) => c.startsWith('advance')).length).toBeGreaterThan(300);
      expect(tet.log.calls, 'what the arena asks of the engine').toEqual(plain.log.calls);
      expect(tet.log.hashes, 'what the engine answers').toEqual(plain.log.hashes);
      expect(tet.places).toEqual(plain.places);
      expect(tet.drawn.night, 'the race was run at full night').toBe(1);
      expect(Math.min(tet.drawn.bursts, tet.drawn.props), 'with fireworks and props').toBeGreaterThan(0);

      const results = async (theme: 'normal' | 'newyear') => {
        await openTheme(page, theme, `?seed=${seed}&scene=${scene}&stand=${stand}`);
        if (theme === 'newyear') await page.getByTestId('night-toggle').click();
        await toReady(page, names(200), 30);
        await raceTo(page, 'Podium');
        if (theme === 'newyear') await settled(page, 'podium', { scene, stand });
        await buttonNamed(page, 'final').click();
        await flowIs(page, 'Results');
        return page.getByTestId('results-row').evaluateAll((rows) => rows.map((r) => [...r.children].map((c) => c.textContent).join(' | ')));
      };
      const normal = await results('normal');
      expect(normal).toHaveLength(200);
      expect(await results('newyear'), 'rank, name, role and time of all 200').toEqual(normal);
    });
  }
});
