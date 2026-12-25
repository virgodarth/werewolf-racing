// AC-FE-18, TC-17, NFR-01 (A-316, A-319, A-366): desktop frame rate with sound on, in the app page. Runs only with
// PERF=1, headed with the GPU on the reference MacBook Pro M4 Pro, so `pnpm e2e` stays device-independent.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { app, flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { audioLoaded, audioState } from './audio-helpers';

// WI-20261223-03: PERF_SEEDS is a comma-separated list of seeds; PERF_SEEDS=1 runs seed 1 only (Virgo, 2026-12-25: one race is enough at 600 s).
const SEEDS = (process.env.PERF_SEEDS ?? '1,2,3').split(',').map(Number);
// WI-20261223-03 AC-FE-11 (NFR-122): PERF_CLOCK picks the preset (default 60); 30 and 600 s for the same-speed item.
const CLOCK = Number(process.env.PERF_CLOCK ?? 60);
// WI-20261222-01 AC-FE-13: PERF_REPORT names the report file; the theme is the one picked on Setup (the list default).
const REPORT = join(process.cwd(), process.env.PERF_REPORT ?? 'docs/delivery/WI-20261204-05/spike/frame-rate-sound.md');
/** Stills of each race go to this git-ignored folder: with the art counts, the proof of what was on screen. */
const SHOTS = join('art/work/perf-shots', `${CLOCK}s`);
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8' }).trim();
/** The work item, AC and NFR the report answers, read from the PERF_REPORT path; WI-20261204-05's without one. */
const [ITEM, AC, NFR] = process.env.PERF_REPORT?.includes('WI-20261223-03')
  ? ['WI-20261223-03', 'AC-FE-11', 'NFR-122']
  : process.env.PERF_REPORT?.includes('WI-20261223-01')
  ? ['WI-20261223-01', 'AC-FE-14 a', 'NFR-89'] // Christmas, the default, with every part its entry has on
  : process.env.PERF_REPORT
    ? ['WI-20261222-01', 'AC-FE-13', 'NFR-79']
    : ['WI-20261204-05', 'AC-FE-18', 'NFR-01'];

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
// A-366: headed, no SwiftShader flags (they would replace the GPU); the config's args are replaced, not merged.
test.use({ headless: false, viewport: { width: 1920, height: 1080 }, launchOptions: { args: [] } });

test(`TC-17 NFR-01 with sound on: ${SEEDS.length} seeded 200-runner race(s) at ${CLOCK} s, median ≥ 55 fps and 1% low ≥ 45 fps each`, async ({ page }) => {
  test.setTimeout(SEEDS.length * (CLOCK + 120) * 1000);
  // Test-only rAF counter (A-366): frame times while __sampling is on.
  await page.addInitScript(() => {
    const w = window as unknown as { __frames: number[]; __sampling: boolean; __hidden: number };
    w.__frames = [];
    w.__sampling = false;
    w.__hidden = 0;
    document.addEventListener('visibilitychange', () => document.hidden && w.__sampling && w.__hidden++);
    const tick = (t: number) => {
      if (w.__sampling) w.__frames.push(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const rows: { seed: number; frames: number; median: number; low1: number; sound: string; theme: string }[] = [];
  const proof: string[] = [];
  let art = new Map<string, number>(); // folder -> image files answered 200 since page load
  let warnings: string[] = [];
  page.on('response', (res) => {
    const folder = /\/(art\/(?:themes\/[^/]+|[^/]+))\//.exec(res.url())?.[1];
    if (folder && res.ok() && res.headers()['content-type']?.startsWith('image/')) art.set(folder, (art.get(folder) ?? 0) + 1);
  });
  page.on('console', (m) => m.text().startsWith('arena: role') && warnings.push(m.text()));
  mkdirSync(SHOTS, { recursive: true });
  for (const seed of SEEDS) {
    art = new Map();
    warnings = [];
    await openApp(page, `?seed=${seed}`);
    await audioLoaded(page);
    const theme = await page.locator('#setup-theme').inputValue();
    await expect(app(page)).toHaveAttribute('data-strips-ready', theme, { timeout: 60_000 }); // the theme's strips, not a fallback mid-load
    await toReady(page, names(200), CLOCK);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    const s = (await audioState(page))!;
    await page.evaluate(() => ((window as unknown as { __sampling: boolean }).__sampling = true));
    // One still a third of the way in. Sampling is off while it is taken; NaN marks the break, so no frame time spans it.
    await page.waitForTimeout((CLOCK / 3) * 1000);
    await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __sampling: boolean };
      w.__sampling = false;
      w.__frames.push(NaN);
    });
    const finished = await page.getByTestId('finished-count').textContent();
    await page.screenshot({ path: join(SHOTS, `seed-${seed}-mid.png`) });
    await page.evaluate(() => ((window as unknown as { __sampling: boolean }).__sampling = true));
    await flowIs(page, /Finishing|Verification/, (CLOCK + 60) * 1000);
    const ts = await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __sampling: boolean };
      w.__sampling = false;
      const out = w.__frames.slice();
      w.__frames.length = 0;
      return out;
    });
    await page.screenshot({ path: join(SHOTS, `seed-${seed}-end.png`) });
    const hidden = await page.evaluate(() => (window as unknown as { __hidden: number }).__hidden);
    const files = [...art].map(([f, n]) => `${f} ${n}`).join(', ');
    const longest = Math.max(...ts.slice(1).map((t, i) => t - ts[i]!).filter(Number.isFinite));
    proof.push(`| ${seed} | ${files} | ${warnings.length} | ${finished} | ${hidden} | ${longest.toFixed(0)} ms |`);
    const dts = ts.slice(1).map((t, i) => t - ts[i]!).filter(Number.isFinite).sort((a, b) => a - b);
    const median = 1000 / dts[Math.floor(dts.length / 2)]!;
    const low1 = 1000 / dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.99))]!;
    rows.push({ seed, frames: dts.length, median, low1, sound: `${s.context_state}, muted ${s.muted}, bed ${s.bed}`, theme });
  }
  const pass = rows.every((r) => r.median >= 55 && r.low1 >= 45);
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(
    REPORT,
    [
      `# Frame rate with sound on, desktop (${ITEM}, ${AC}, ${NFR}, ${CLOCK} s clock)`,
      '',
      `Written by \`e2e/app-perf.spec.ts\` (PERF=1) on ${new Date().toISOString().slice(0, 10)}: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the ${CLOCK} s preset, sound on. Machine: ${cpus()[0]?.model ?? 'unknown'}. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.`,
      '',
      '| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |',
      '|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.seed} | ${r.theme} | ${r.frames} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} | ${r.sound} |`),
      '',
      '## What was on screen',
      '',
      `Commit \`${git('rev-parse', '--short', 'HEAD')}\`${git('status', '--porcelain', '--', 'src', 'public', 'index.html') ? ' with uncommitted app changes' : ', app code clean'}. Each race started only after the app reported every strip of the picked theme loaded or fallen back. Stills: \`${SHOTS}/seed-<n>-mid.png\` and \`-end.png\` (git-ignored). Sampling pauses while the mid-race still is taken, and no frame time spans that pause.`,
      '',
      '| Seed | Art images loaded, by folder | Roles not on the theme set | Finished count at the mid-race still | Times the page was hidden while sampling | Longest frame |',
      '|---|---|---|---|---|---|',
      ...proof,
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
