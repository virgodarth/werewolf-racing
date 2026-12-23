// WI-20261222-01 QA: the theme never changes the race (TC-07 harness part, TC-Q20 app part). BR-29, AC-FE-11 a.
// Independent of FE's journey-fairness.spec.ts: same method (paused clock, frozen snapshots, call-and-hash log), with
// the harness's test-only ?theme= (FAQ Q-03).
import { expect, test, type Page } from '@playwright/test';
import { names, openApp, skipWhenOffered, startButton, toReady, flowIs } from './app-helpers';
import { pickTheme } from './qa-theme-helpers';

type Log = { calls: string[]; hashes: string[] };

async function run(page: Page, seed: number, theme: string): Promise<Log> {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`arena.html?n=200&seed=${seed}&clock=30&lang=vi&freeze=1&log=1&theme=${theme}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  for (let t = 0; t < 40_000; t += 2000) {
    await page.clock.runFor(2000);
    if (await page.evaluate(() => window.__arenaTest!.log().hashes.length > 0 && !!window.__arenaPerf)) break;
  }
  expect(await page.evaluate(() => !!window.__arenaPerf), 'the race reached FINISHED').toBe(true);
  expect(await page.evaluate(() => window.__arenaTest!.events.filter((l) => /error/i.test(l)))).toEqual([]);
  return page.evaluate(() => window.__arenaTest!.log());
}

for (const seed of [1, 2, 3]) {
  test(`TC-07: seed ${seed}: Normal and Christmas give one call log and one hash log`, async ({ browser }) => {
    test.setTimeout(600_000);
    const logs: Log[] = [];
    for (const theme of ['normal', 'christmas']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      logs.push(await run(page, seed, theme));
      // the harness really drew the theme it was asked for, so the comparison is not Normal against Normal
      await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', theme);
      await ctx.close();
    }
    expect(logs[1]!.calls).toEqual(logs[0]!.calls);
    expect(logs[1]!.hashes).toEqual(logs[0]!.hashes);
  });
}

test('TC-Q20: in the app, the same seed and names give the same finishers in the same places under Normal and Christmas', async ({ browser }) => {
  test.setTimeout(300_000);
  const standings: string[] = [];
  for (const theme of ['normal', 'christmas'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    await openApp(page, '?seed=11');
    await pickTheme(page, theme);
    await toReady(page, names(40), 30);
    await startButton(page).click();
    await skipWhenOffered(page);
    await flowIs(page, 'Podium', 60_000);
    await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
    await flowIs(page, 'Results');
    // Skip to results stops on wall-clock time, so runners not yet home stand where the skip caught them; only the
    // places of runners who finished are fixed by the seed (Part 2 triage). Compare the rows above the first unfinished one.
    const lines = (await page.locator('[data-screen=results]').innerText()).split('\n');
    const firstUnfinished = lines.indexOf('Chưa về đích');
    const head = firstUnfinished === -1 ? lines : lines.slice(0, firstUnfinished - 3);
    expect(head.length, 'at least the winner finished').toBeGreaterThan(3);
    standings.push(head.join('\n'));
    await ctx.close();
  }
  expect(standings[1]).toBe(standings[0]);
});
