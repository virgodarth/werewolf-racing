// AC-FE-18, TC-17, NFR-01 (A-316, A-319, A-366): desktop frame rate with sound on, in the app page. Runs only with
// PERF=1, headed with the GPU on the reference MacBook Pro M4 Pro, so `pnpm e2e` stays device-independent.
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { audioLoaded, audioState } from './audio-helpers';

const SEEDS = [1, 2, 3];
// WI-20261222-01 AC-FE-13: PERF_REPORT names the report file; the theme is the one picked on Setup (the list default).
const REPORT = join(process.cwd(), process.env.PERF_REPORT ?? 'docs/delivery/WI-20261204-05/spike/frame-rate-sound.md');
/** The work item, AC and NFR the report answers, read from the PERF_REPORT path; WI-20261204-05's without one. */
const [ITEM, AC, NFR] = process.env.PERF_REPORT?.includes('WI-20261223-01')
  ? ['WI-20261223-01', 'AC-FE-14 a', 'NFR-89'] // Christmas, the default, with every part its entry has on
  : process.env.PERF_REPORT
    ? ['WI-20261222-01', 'AC-FE-13', 'NFR-79']
    : ['WI-20261204-05', 'AC-FE-18', 'NFR-01'];

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
// A-366: headed, no SwiftShader flags (they would replace the GPU); the config's args are replaced, not merged.
test.use({ headless: false, viewport: { width: 1920, height: 1080 }, launchOptions: { args: [] } });

test('TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each', async ({ page }) => {
  test.setTimeout(600_000);
  // Test-only rAF counter (A-366): frame times while __sampling is on.
  await page.addInitScript(() => {
    const w = window as unknown as { __frames: number[]; __sampling: boolean };
    w.__frames = [];
    w.__sampling = false;
    const tick = (t: number) => {
      if (w.__sampling) w.__frames.push(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const rows: { seed: number; frames: number; median: number; low1: number; sound: string; theme: string }[] = [];
  for (const seed of SEEDS) {
    await openApp(page, `?seed=${seed}`);
    await audioLoaded(page);
    const theme = await page.locator('#setup-theme').inputValue();
    await toReady(page, names(200), 60);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    const s = (await audioState(page))!;
    await page.evaluate(() => ((window as unknown as { __sampling: boolean }).__sampling = true));
    await flowIs(page, /Finishing|Verification/, 120_000);
    const ts = await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __sampling: boolean };
      w.__sampling = false;
      const out = w.__frames.slice();
      w.__frames.length = 0;
      return out;
    });
    const dts = ts.slice(1).map((t, i) => t - ts[i]!).sort((a, b) => a - b);
    const median = 1000 / dts[Math.floor(dts.length / 2)]!;
    const low1 = 1000 / dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.99))]!;
    rows.push({ seed, frames: dts.length, median, low1, sound: `${s.context_state}, muted ${s.muted}, bed ${s.bed}`, theme });
  }
  const pass = rows.every((r) => r.median >= 55 && r.low1 >= 45);
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(
    REPORT,
    [
      `# Frame rate with sound on, desktop (${ITEM}, ${AC}, ${NFR})`,
      '',
      `Written by \`e2e/app-perf.spec.ts\` (PERF=1) on ${new Date().toISOString().slice(0, 10)}: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: ${cpus()[0]?.model ?? 'unknown'}. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.`,
      '',
      '| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |',
      '|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.seed} | ${r.theme} | ${r.frames} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} | ${r.sound} |`),
      '',
      'Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.',
      '',
      `${NFR}: ${pass ? 'PASS' : 'FAIL'}`,
      '',
    ].join('\n'),
  );
  for (const r of rows) {
    expect(r.median, `seed ${r.seed} median`).toBeGreaterThanOrEqual(55);
    expect(r.low1, `seed ${r.seed} 1% low`).toBeGreaterThanOrEqual(45);
  }
});
