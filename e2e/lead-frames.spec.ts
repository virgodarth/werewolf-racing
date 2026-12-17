// WI-20261211-01 AC-FE-20 b (Q-77, Q-78, A-445 to A-447): the frame times in the 500 ms after each lead banner, on the
// harness with 200 runners at the 60 s preset, seeds 1 to 3, headed Chrome. REPORTS only: each window's worst frame
// and its longest run of frames over 33 ms go to the run report (annotations, an attachment and the console). The
// gate (worst < 33 ms, no run of 3 or more over 33 ms) is applied only by measure-7a.mjs on the reference Mac (b2).
import { expect, test } from '@playwright/test';

test.use({
  headless: false,
  viewport: { width: 1920, height: 1080 },
  // as measure-7a.mjs: an occluded or background window must not be throttled
  launchOptions: { args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] },
});

type LeadWindow = { atMs: number; frames: number[]; worstMs: number; over33: number; longestRun33: number };

for (const seed of [1, 2, 3]) {
  test(`AC-FE-20 b lead-change frames, seed ${seed} (reported, not asserted)`, async ({ page }, info) => {
    test.setTimeout(150_000);
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=en`);
    await expect.poll(() => page.evaluate(() => !!window.__arenaPerf), { timeout: 140_000 }).toBe(true);
    const windows = await page.evaluate(() => (window.__arenaPerf as unknown as { leadWindows: LeadWindow[] }).leadWindows);
    expect(Array.isArray(windows)).toBe(true); // the hook exists; its numbers are reported, not gated
    const lines = windows.map(
      (w, i) => `seed ${seed} banner ${i + 1} at ${Math.round(w.atMs)} ms: worst ${w.worstMs.toFixed(1)} ms, ${w.over33} over 33 ms, longest run ${w.longestRun33}, ${w.frames.length} frames`,
    );
    const worst = Math.max(0, ...windows.map((w) => w.worstMs));
    const run = Math.max(0, ...windows.map((w) => w.longestRun33));
    const summary = `seed ${seed}: ${windows.length} banners, worst ${worst.toFixed(1)} ms, longest run over 33 ms ${run} (not gated in pnpm e2e, Q-78)`;
    info.annotations.push({ type: 'lead-frames', description: summary }, ...lines.map((description) => ({ type: 'lead-window', description })));
    await info.attach(`lead-windows-seed-${seed}.json`, { body: JSON.stringify(windows, null, 1), contentType: 'application/json' });
    console.log([summary, ...lines].join('\n'));
  });
}
