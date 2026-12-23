// AC-FE-18, TC-17, NFR-01 (A-316, A-319, A-366): desktop frame rate with sound on, in the app page. Runs only with
// PERF=1, headed with the GPU on the reference MacBook Pro M4 Pro, so `pnpm e2e` stays device-independent.
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join, resolve } from 'node:path';
import { CUT_STEPS, themeById } from '../src/styles/themes';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { audioLoaded, audioState } from './audio-helpers';

const SEEDS = [1, 2, 3];
// WI-20261222-01 AC-FE-13: PERF_REPORT names the report file; the theme is the one picked on Setup (the list default).
const REPORT = resolve(process.cwd(), process.env.PERF_REPORT ?? 'docs/delivery/WI-20261204-05/spike/frame-rate-sound.md');
/** The work item, AC and NFR the report answers, by the report file PERF_REPORT names. */
const [ITEM, AC, NFR] = !process.env.PERF_REPORT
  ? ['WI-20261204-05', 'AC-FE-18', 'NFR-01']
  : process.env.PERF_REPORT.includes('WI-20261223-02')
    ? ['WI-20261223-02', process.env.PILOT_FILL ? 'AC-FE-19' : 'AC-FE-11', 'NFR-102']
    : ['WI-20261222-01', 'AC-FE-13', 'NFR-79'];
/** WI-20261223-02 FAQ Q-08: the theme picked on Setup before each race; unset keeps the date default. */
const PERF_THEME = process.env.PERF_THEME;
/**
 * WI-20261223-02 A-690, FAQ Q-09: the absolute path of the 8 staged pilot sets (FE/art's git-ignored staging). Every role
 * folder of the routed theme is served from set `i mod 8`, i the role's place in the roster, with an index of all 195.
 */
const PILOT_DIR = process.env.PILOT_DIR;
const ROLE_IDS = (JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')) as { roles: { id: string }[] }).roles.map((r) => r.id);
const STRIP = /\/art\/(sprites|themes\/[^/]+)\/([A-Z0-9]+)\/(idle|run|victory|defeat)\.webp$/;

/** The 8 pilot sets, sorted by folder name; refuses a staging folder that does not hold exactly 8. */
function pilotSets(): string[] {
  const sets = readdirSync(PILOT_DIR!, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  if (sets.length !== 8) throw new Error(`PILOT_DIR ${PILOT_DIR} holds ${sets.length} sets, not 8 (A-690)`);
  return sets;
}

/** Serves every strip under `folder` (a URL glob) from the pilot set of its role, round-robin (A-690). */
async function routePilot(page: Page, folder: string, sets: string[]): Promise<void> {
  await page.route(`**/${folder}/*/*.webp`, (r) => {
    const m = STRIP.exec(new URL(r.request().url()).pathname)!;
    const set = sets[Math.max(0, ROLE_IDS.indexOf(m[2]!)) % sets.length]!;
    return r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(join(PILOT_DIR!, set, `${m[3]}.webp`)) });
  });
}

const indexOf = (page: Page, ids: string[]) =>
  page.route('**/art/themes/newyear/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ids) }));

/**
 * The runs (FR-221 a): without PILOT_DIR one run of the picked theme as shipped. With it, three: New Year with the pilot
 * strips; the pilot strips under Normal's landscape; Normal strips under New Year's (its index routed to []).
 */
interface Run {
  name: string;
  theme: string | undefined;
  setup(page: Page): Promise<void>;
}
const RUNS: Run[] = !PILOT_DIR
  ? [{ name: 'as shipped', theme: PERF_THEME, setup: async () => {} }]
  : [
      { name: 'pilot strips, New Year landscape', theme: 'newyear', setup: async (page) => (await indexOf(page, ROLE_IDS), await routePilot(page, 'art/themes/newyear', pilotSets())) },
      { name: 'pilot strips, Normal landscape', theme: 'normal', setup: async (page) => routePilot(page, 'art/sprites', pilotSets()) },
      { name: 'Normal strips, New Year landscape', theme: 'newyear', setup: async (page) => indexOf(page, []) },
    ];
/** Which FR-222 cut steps the New Year entry applies: step 1 is on when fireworksSparse is, steps 2 to 5 when their parts are off. */
const cutSteps = (): string => {
  const p = themeById('newyear')!.nightParts;
  const on = CUT_STEPS.map((keys, i) => (i === 0 ? p.fireworksSparse : keys.every((k) => !p[k])) && `step ${i + 1}`).filter(Boolean);
  return on.length ? on.join(', ') : 'none';
};

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
// A-366: headed, no SwiftShader flags (they would replace the GPU); the config's args are replaced, not merged.
test.use({ headless: false, viewport: { width: 1920, height: 1080 }, launchOptions: { args: [] } });

test('TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each', async ({ page }) => {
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
  test.setTimeout(600_000 * RUNS.length);
  const rows: { run: string; seed: number; frames: number; median: number; low1: number; sound: string; theme: string }[] = [];
  for (const run of RUNS) for (const seed of SEEDS) {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await run.setup(page);
    await openApp(page, `?seed=${seed}`);
    await audioLoaded(page);
    if (run.theme) await page.locator('#setup-theme').selectOption(run.theme);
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
    rows.push({ run: run.name, seed, frames: dts.length, median, low1, sound: `${s.context_state}, muted ${s.muted}, bed ${s.bed}`, theme });
  }
  const pass = rows.every((r) => r.median >= 55 && r.low1 >= 45);
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(
    REPORT,
    [
      `# Frame rate with sound on, desktop (${ITEM}, ${AC}, ${NFR})`,
      '',
      `Written by \`e2e/app-perf.spec.ts\` (PERF=1) on ${new Date().toISOString().slice(0, 10)}: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: ${cpus()[0]?.model ?? 'unknown'}. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.`,
      ...(ITEM === 'WI-20261223-02' ? ['', `Pilot sets: ${PILOT_DIR ? `\`${PILOT_DIR}\`, served round-robin to the 195 roles (A-690)` : 'none (the shipped folder)'}. New Year cut steps applied (FR-222): ${cutSteps()}.`] : []),
      '',
      '| Run | Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |',
      '|---|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.run} | ${r.seed} | ${r.theme} | ${r.frames} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} | ${r.sound} |`),
      '',
      'Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.',
      '',
      `${NFR}: ${pass ? 'PASS' : 'FAIL'}`,
      '',
    ].join('\n'),
  );
  for (const r of rows) {
    expect(r.median, `${r.run} seed ${r.seed} median`).toBeGreaterThanOrEqual(55);
    expect(r.low1, `${r.run} seed ${r.seed} 1% low`).toBeGreaterThanOrEqual(45);
  }
});
