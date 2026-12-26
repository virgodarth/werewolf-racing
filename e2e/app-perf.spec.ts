// AC-FE-18, TC-17, NFR-01 (A-316, A-319, A-366): desktop frame rate with sound on, in the app page. Runs only with
// PERF=1, headed with the GPU on the reference MacBook Pro M4 Pro, so `pnpm e2e` stays device-independent.
import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join, resolve } from 'node:path';
import { app, flowIs, lookOff, names, openApp, startButton, toReady } from './app-helpers';
import { routeLayers, sceneryDrawn, sourceText, type LayerSource } from './layer-fixture';
import { audioLoaded, audioState } from './audio-helpers';

// WI-20261223-03: PERF_SEEDS is a comma-separated list of seeds; PERF_SEEDS=1 runs seed 1 only (Virgo, 2026-12-25: one race is enough at 600 s).
const SEEDS = (process.env.PERF_SEEDS ?? '1,2,3').split(',').map(Number);
// WI-20261223-03 AC-FE-11 (NFR-122): PERF_CLOCK picks the preset (default 60); 30 and 600 s for the same-speed item.
const CLOCK = Number(process.env.PERF_CLOCK ?? 60);
// WI-20261222-01 AC-FE-13: PERF_REPORT names the report file; the theme is the one picked on Setup (the list default).
const REPORT = resolve(process.cwd(), process.env.PERF_REPORT ?? 'docs/delivery/WI-20261204-05/spike/frame-rate-sound.md');
/** Stills of each race go to this git-ignored folder: with the art counts, the proof of what was on screen. */
const SHOTS = join('art/work/perf-shots', `${CLOCK}s`);
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8' }).trim();
/** The work item, AC and NFR the report answers, by the report file PERF_REPORT names. */
const [ITEM, AC, NFR] = !process.env.PERF_REPORT
  ? ['WI-20261204-05', 'AC-FE-18', 'NFR-01']
  : process.env.PERF_REPORT.includes('WI-20261225-03')
    ? ['WI-20261225-03', 'AC-FE-11', 'NFR-180']
  : process.env.PERF_REPORT.includes('WI-20261223-03')
    ? ['WI-20261223-03', 'AC-FE-11', 'NFR-122']
  : process.env.PERF_REPORT.includes('WI-20261223-02')
    ? ['WI-20261223-02', /frame-rate-m\d/.test(process.env.PERF_REPORT) ? 'AC-FE-19' : 'AC-FE-11', 'NFR-102'] // m1, m2: the merge runs
    : process.env.PERF_REPORT.includes('WI-20261223-01')
      ? ['WI-20261223-01', 'AC-FE-14 a', 'NFR-89'] // Christmas, the default, with every part its entry has on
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

/** The staged sets, sorted by folder name (each a role id holding the four strips). */
function pilotSets(): string[] {
  return readdirSync(PILOT_DIR!, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(PILOT_DIR!, d.name, 'run.webp')))
    .map((d) => d.name)
    .sort();
}

/**
 * A-690: with exactly 8 staged sets every role is served from set `i mod 8`, round-robin (the pilot). With more (a kit
 * gate's staging), each role with its own staged set is served from it and the others keep their normal strips (the
 * ruling that dropped PILOT_FILL: placed kit and mount sets, normal sprites for the rest).
 */
async function routePilot(page: Page, folder: string, sets: string[]): Promise<string[]> {
  const own = sets.length !== 8;
  await page.route(`**/${folder}/*/*.webp`, (r) => {
    const m = STRIP.exec(new URL(r.request().url()).pathname)!;
    if (own && !sets.includes(m[2]!)) return r.continue(); // no staged set: its own strips
    const set = own ? m[2]! : sets[Math.max(0, ROLE_IDS.indexOf(m[2]!)) % sets.length]!;
    return r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(join(PILOT_DIR!, set, `${m[3]}.webp`)) });
  });
  return own ? sets : ROLE_IDS;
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
  /** New Year strips its page must get: every role's four, some (a pilot folder), or none (its index routed to []). */
  strips?: 'all' | 'some' | 'none';
  setup(page: Page): Promise<void>;
}
const RUNS: Run[] = !PILOT_DIR
  ? [{ name: 'as shipped', theme: PERF_THEME, strips: 'all', setup: async () => {} }]
  : [
      { name: 'pilot strips, New Year landscape', theme: 'newyear', strips: 'some', setup: async (page) => { await indexOf(page, await routePilot(page, 'art/themes/newyear', pilotSets())); } },
      { name: 'pilot strips, Normal landscape', theme: 'normal', setup: async (page) => { await routePilot(page, 'art/sprites', pilotSets()); } },
      { name: 'Normal strips, New Year landscape', theme: 'newyear', strips: 'none', setup: async (page) => indexOf(page, []) },
    ];

/** The commit a report was measured at, and whether the app or its art had uncommitted changes. */
const commitText = (): string => `\`${git('rev-parse', '--short', 'HEAD')}\`${git('status', '--porcelain', '--', 'src', 'public', 'index.html') ? ' with uncommitted app changes' : ', app code clean'}`;
/** RV-cr-1-13: the New Year files a page got an ok answer for, since the last clear(). */
function newYearFiles(page: Page): { strips: Set<string>; scene: Set<string>; clear(): void } {
  const strips = new Set<string>();
  const scene = new Set<string>();
  page.on('response', (r) => {
    const rel = new URL(r.url()).pathname.split('/art/themes/newyear/')[1];
    if (!rel || !r.ok()) return;
    if (/^(bg|anim)\/.*\.webp$/.test(rel)) scene.add(rel);
    else if (/^[VWIN]\d{3}\/(idle|run|victory|defeat)\.webp$/.test(rel)) strips.add(rel);
  });
  return { strips, scene, clear: () => (strips.clear(), scene.clear()) };
}

/** RV-cr-1-13: New Year is measured only on its own art; a file that failed would fall back to Normal's. */
async function newYearShown(page: Page, got: ReturnType<typeof newYearFiles>, run: Run): Promise<void> {
  await expect.poll(() => got.scene.size, { message: 'New Year layers and sheets answered', timeout: 30_000 }).toBeGreaterThanOrEqual(6);
  await page.waitForTimeout(3_000); // past the 2 s retry, after which a failed file shows its notice
  await expect(page.getByTestId('theme-notice')).toHaveCount(0);
  await expect(page.getByTestId('scenery-notice')).toHaveCount(0);
  const bg = [...got.scene].filter((f) => f.startsWith('bg/')).length;
  expect(bg, 'image layers answered ok').toBeGreaterThanOrEqual(5);
  expect(got.scene.size - bg, 'animation sheets answered ok').toBeGreaterThan(0);
  if (run.strips === 'all') expect(got.strips.size, 'New Year strips answered ok').toBe(ROLE_IDS.length * 4);
  else if (run.strips === 'none') expect(got.strips.size).toBe(0);
  else expect(got.strips.size).toBeGreaterThan(0);
}
/**
 * What was on screen in the harness-page runs (decode, memory, cost), as TC-17 records it for the app page: art by folder,
 * roles not on the theme set, the times the page was hidden, a still. `row` fails when the scene or the kits were not New
 * Year's: S1 not drawn, a file failed, or a role without its New Year strips (all 780; with PILOT_DIR, some).
 */
async function onScreen(page: Page): Promise<{ reset(): void; row(label: string): Promise<string> }> {
  await page.addInitScript(() => {
    const w = window as unknown as { __hidden: number };
    w.__hidden = 0;
    document.addEventListener('visibilitychange', () => document.hidden && w.__hidden++);
  });
  const got = newYearFiles(page);
  let art = new Map<string, number>(); // folder -> image files answered 200 since page load
  let warnings: string[] = [];
  page.on('response', (res) => {
    const folder = /\/(art\/(?:themes\/[^/]+|[^/]+))\//.exec(res.url())?.[1];
    if (folder && res.ok() && res.headers()['content-type']?.startsWith('image/')) art.set(folder, (art.get(folder) ?? 0) + 1);
  });
  page.on('console', (m) => m.text().startsWith('arena: role') && warnings.push(m.text()));
  mkdirSync(SHOTS, { recursive: true });
  return {
    reset() {
      got.clear();
      art = new Map();
      warnings = [];
    },
    async row(label) {
      await sceneryDrawn(page);
      if (PILOT_DIR) expect(got.strips.size, `${label}: New Year strips answered ok`).toBeGreaterThan(0);
      else expect([got.strips.size, warnings.length], `${label}: every role on its New Year strips`).toEqual([ROLE_IDS.length * 4, 0]);
      const hidden = await page.evaluate(() => (window as unknown as { __hidden: number }).__hidden);
      const still = join(SHOTS, `${label.replace(/\W+/g, '-')}.png`);
      await page.screenshot({ path: still });
      return `| ${label} | ${[...art].map(([f, n]) => `${f} ${n}`).join(', ')} | ${got.scene.size} | ${warnings.length} | ${hidden} | \`${still}\` |`;
    },
  };
}
const PROOF_HEAD = ['', 'What was on screen (each race checked: S1 drawn, nothing failed, every role on its New Year strips; the stills are git-ignored and taken after the measured frames):', '', '| Race | Art images loaded, by folder | Layers and sheets | Roles not on the theme set | Times the page was hidden | Still |', '|---|---|---|---|---|---|'];

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
/**
 * A-366: headed, no SwiftShader flags (they would replace the GPU); the config's args are replaced, not merged.
 * WI-20261223-02 A-793: the floor runs keep the display rate; PERF_UNCAPPED=1 (the cost runs) lifts vsync and the cap.
 */
const UNCAPPED = !!process.env.PERF_UNCAPPED;
// PERF_HEADLESS=1 is for a smoke run of the code paths only (no GPU, not evidence)
test.use({ headless: !!process.env.PERF_HEADLESS, viewport: { width: 1920, height: 1080 }, launchOptions: { args: UNCAPPED ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : process.env.PERF_HEADLESS ? ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] } });
/** WI-20261223-02 AC-FE-11: PERF_FORCE drives the harness page with every New Year switch on instead of the app page. */
const FORCE = !!process.env.PERF_FORCE;

/** The display's rate: the median requestAnimationFrame interval over 1 s on a blank page, in Hz. */
async function displayHz(page: Page): Promise<number> {
  await page.goto('about:blank');
  return page.evaluate(
    () =>
      new Promise<number>((done) => {
        const ts: number[] = [];
        const tick = (t: number) => {
          ts.push(t);
          if (ts.length < 61) requestAnimationFrame(tick);
          else {
            const d = ts.slice(1).map((v, i) => v - ts[i]!).sort((a, b) => a - b);
            done(1000 / d[d.length >> 1]!);
          }
        };
        requestAnimationFrame(tick);
      }),
  );
}

/**
 * AC-FE-11 (FR-221, FR-283, A-793, A-806): the harness page `arena.html?n=200&theme=newyear&force=1`, layers and sheets from
 * the placed art (LAYER_DIR when set; named in the report), the 8 pilot sets round-robin: the
 * full run, New Year strips over the Normal scenery (bg/index.json routed to []), Normal strips over the New Year layers.
 */
test('AC-FE-11 pilot v2: 3 seeded 200-runner 60 s races per run on the harness page, median ≥ 55 fps and 1% low ≥ 45 fps each', async ({ page }) => {
  test.skip(!FORCE, 'PERF_FORCE=1 only');
  test.setTimeout(3 * 3 * 180_000);
  const hz = await displayHz(page);
  const runs: { name: string; setup(p: Page): Promise<string> }[] = [
    { name: 'full: pilot strips, New Year layers', setup: async (p) => (PILOT_DIR && (await indexOf(p, await routePilot(p, 'art/themes/newyear', pilotSets()))), routeLayers(p)) },
    { name: 'pilot strips, Normal scenery', setup: async (p) => (PILOT_DIR && (await indexOf(p, await routePilot(p, 'art/themes/newyear', pilotSets()))), await p.route('**/art/themes/newyear/bg/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })), 'none') },
    { name: 'Normal strips, New Year layers', setup: async (p) => (await indexOf(p, []), routeLayers(p)) },
  ];
  const rows: { run: string; seed: number; median: number; low1: number; textures: number; layers: string }[] = [];
  for (const run of runs) for (const seed of SEEDS) {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    const layers = await run.setup(page);
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&theme=newyear&force=1`);
    if (layers !== 'none') await sceneryDrawn(page);
    await page.waitForFunction(() => !!(window as unknown as { __arenaPerf?: unknown }).__arenaPerf, null, { timeout: 150_000, polling: 1000 });
    const r = await page.evaluate(() => (window as unknown as { __arenaPerf: { medianFps: number; low1Fps: number; peakTextureBytes: number } }).__arenaPerf);
    rows.push({ run: run.name, seed, median: r.medianFps, low1: r.low1Fps, textures: r.peakTextureBytes, layers });
  }
  const pass = rows.every((r) => r.median >= 55 && r.low1 >= 45);
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(
    REPORT,
    [
      '# Pilot frame rate, v2 (WI-20261223-02, AC-FE-11, NFR-102)',
      '',
      `Written by \`e2e/app-perf.spec.ts\` (PERF=1 PERF_FORCE=1) on ${new Date().toISOString().slice(0, 10)} at commit ${commitText()}: ${process.env.PERF_HEADLESS ? 'HEADLESS smoke run (software rendering, not evidence)' : 'headed Chrome, GPU on'}, 1920 x 1080, ${UNCAPPED ? 'uncapped (--disable-gpu-vsync --disable-frame-rate-limit)' : 'at the display rate'}; the harness page with every New Year switch on (\`force=1\`), 200 runners, the 60 s clock. Display rate measured: ${hz.toFixed(1)} Hz. Machine: ${cpus()[0]?.model ?? 'unknown'}. Frames recorded by the harness from RACING to FINISHED.`,
      '',
      `Pilot sets: ${PILOT_DIR ? `\`${PILOT_DIR}\` (${pilotSets().length} sets: ${pilotSets().length === 8 ? 'round-robin to the 195 roles, A-690' : 'each role with a staged set from it, normal strips for the rest'})` : 'none (Normal strips)'}. The Layers column says what each run drew: placed, LAYER_DIR, stand-ins or none; S1 was checked as drawn before each race that has layers. Cut step applied (FR-283): 0.`,
      '',
      '| Run | Seed | Layers | Median fps | 1% low fps | Peak textures (MB) |',
      '|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.run} | ${r.seed} | ${r.layers} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} | ${(r.textures / 1e6).toFixed(1)} |`),
      '',
      'Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps. If the strips-only run misses it, nothing is cut and the pilot stops at the gate (FR-283).',
      '',
      `NFR-102: ${pass ? 'PASS' : 'FAIL'}`,
      '',
    ].join('\n'),
  );
  for (const r of rows) {
    expect(r.median, `${r.run} seed ${r.seed} median`).toBeGreaterThanOrEqual(55);
    expect(r.low1, `${r.run} seed ${r.seed} 1% low`).toBeGreaterThanOrEqual(45);
  }
});

test(`TC-17 NFR-01 with sound on: ${SEEDS.length} seeded 200-runner race(s) at ${CLOCK} s, median ≥ 55 fps and 1% low ≥ 45 fps each`, async ({ page }) => {
  test.skip(FORCE, 'PERF_FORCE=1 runs the harness page instead');
  test.setTimeout(RUNS.length * SEEDS.length * (CLOCK + 180) * 1000);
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
  const hz = await displayHz(page);
  const got = newYearFiles(page);
  const rows: { run: string; seed: number; frames: number; median: number; low1: number; sound: string; theme: string }[] = [];
  const proof: string[] = [];
  let art = new Map<string, number>(); // folder -> image files answered 200 since page load
  let warnings: string[] = [];
  page.on('response', (res) => {
    const folder = /\/(art\/(?:themes\/[^/]+|[^/]+))\//.exec(res.url())?.[1];
    if (folder && res.ok() && res.headers()['content-type']?.startsWith('image/')) art.set(folder, (art.get(folder) ?? 0) + 1);
  });
  page.on('console', (m) => m.text().startsWith('arena: role') && warnings.push(m.text()));
  mkdirSync(SHOTS, { recursive: true });
  for (const run of RUNS) for (const seed of SEEDS) {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await run.setup(page);
    art = new Map();
    warnings = [];
    got.clear();
    await openApp(page, PILOT_DIR ? lookOff(`?seed=${seed}`) : `?seed=${seed}`); // the pilot serves strips, which only the old look asks for
    await audioLoaded(page);
    if (run.theme) await page.locator('#setup-theme').selectOption(run.theme);
    const theme = await page.locator('#setup-theme').inputValue();
    await expect(app(page)).toHaveAttribute('data-strips-ready', theme, { timeout: 60_000 }); // the theme's strips, not a fallback mid-load
    if (theme === 'newyear') await newYearShown(page, got, run);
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
    const shot = RUNS.length > 1 ? `run-${RUNS.indexOf(run) + 1}-seed-${seed}` : `seed-${seed}`;
    await page.screenshot({ path: join(SHOTS, `${shot}-mid.png`) });
    await page.evaluate(() => ((window as unknown as { __sampling: boolean }).__sampling = true));
    await flowIs(page, /Finishing|Verification/, (CLOCK + 60) * 1000);
    const ts = await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __sampling: boolean };
      w.__sampling = false;
      const out = w.__frames.slice();
      w.__frames.length = 0;
      return out;
    });
    await page.screenshot({ path: join(SHOTS, `${shot}-end.png`) });
    const hidden = await page.evaluate(() => (window as unknown as { __hidden: number }).__hidden);
    const files = [...art].map(([f, n]) => `${f} ${n}`).join(', ');
    const longest = Math.max(...ts.slice(1).map((t, i) => t - ts[i]!).filter(Number.isFinite));
    proof.push(`| ${run.name} | ${seed} | ${files} | ${got.strips.size} + ${got.scene.size} | ${warnings.length} | ${finished} | ${hidden} | ${longest.toFixed(0)} ms |`);
    const dts = ts.slice(1).map((t, i) => t - ts[i]!).filter(Number.isFinite).sort((a, b) => a - b);
    const median = 1000 / dts[Math.floor(dts.length / 2)]!;
    const low1 = 1000 / dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.99))]!;
    rows.push({ run: run.name, seed, frames: dts.length, median, low1, sound: `${s.context_state}, muted ${s.muted}, bed ${s.bed}`, theme });
  }
  const pass = rows.every((r) => r.median >= 55 && r.low1 >= 45);
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(
    REPORT,
    [
      `# Frame rate with sound on, desktop (${ITEM}, ${AC}, ${NFR}, ${CLOCK} s clock)`,
      '',
      `Written by \`e2e/app-perf.spec.ts\` (PERF=1) on ${new Date().toISOString().slice(0, 10)}: ${process.env.PERF_HEADLESS ? 'HEADLESS smoke run (software rendering, not evidence)' : 'headed Chrome, GPU on'}, 1920x1080, the app page, 200 runners at the ${CLOCK} s preset, sound on. Machine: ${cpus()[0]?.model ?? 'unknown'}. Display rate measured: ${hz.toFixed(1)} Hz. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.`,
      ...(PILOT_DIR ? ['', `Pilot sets: \`${PILOT_DIR}\`, ${pilotSets().length === 8 ? 'round-robin to the 195 roles (A-690)' : 'each role with a set there from it, normal strips for the rest'}.`] : []),
      '',
      '| Run | Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |',
      '|---|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.run} | ${r.seed} | ${r.theme} | ${r.frames} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} | ${r.sound} |`),
      '',
      '## What was on screen',
      '',
      `Commit ${commitText()}. Each race started only after the app reported every strip of the picked theme loaded or fallen back${rows.some((r) => r.theme === 'newyear') ? ', and under New Year only with no notice showing and the layers, sheets and strips answered ok (AC-FE-19)' : ''}. Stills: \`${SHOTS}/seed-<n>-mid.png\` and \`-end.png\` (git-ignored). Sampling pauses while the mid-race still is taken, and no frame time spans that pause.`,
      '',
      '| Run | Seed | Art images loaded, by folder | New Year strips + layers and sheets | Roles not on the theme set | Finished count at the mid-race still | Times the page was hidden while sampling | Longest frame |',
      '|---|---|---|---|---|---|---|---|',
      ...proof,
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

// ---------- AC-FE-51 (NFR-135, NFR-131, NFR-132, FR-283): animation cost, decode long tasks, texture memory ----------

/** Replaces this test's own section of the report (between its heading and the next), keeping the others. */
function writeSection(title: string, body: string[]): void {
  const before = existsSync(REPORT) ? readFileSync(REPORT, 'utf8') : '# Animation cost, decode and memory (WI-20261223-02, AC-FE-51)\n';
  const head = `## ${title}`;
  const parts = before.split(/\n(?=## )/);
  const kept = parts.filter((p) => !p.startsWith(head));
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(REPORT, `${[...kept, [head, '', ...body].join('\n')].join('\n').trimEnd()}\n`);
}
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[s.length >> 1]! : NaN;
};
interface Frame {
  dt: number;
  e: number;
  lion: boolean;
  burst: number | null;
  fw: number;
}
/** One harness race with every frame's time, race elapsed time and the market's state, RACING to FINISHED. */
async function sampledRace(page: Page, query: string, clock: number): Promise<Frame[]> {
  await page.goto(`arena.html?n=200&clock=${clock}&lang=vi&theme=newyear&force=1${query}`);
  await sceneryDrawn(page); // RV-cr-1-14: on minus off of a scenery that failed is 0, and passes
  await page.waitForFunction(() => window.__arenaTest?.race().state === 'RACING', null, { timeout: 120_000, polling: 100 });
  return page.evaluate(
    (ms) =>
      new Promise<Frame[]>((done) => {
        const out: Frame[] = [];
        let last = 0;
        const tick = (t: number) => {
          const r = window.__arenaTest!.race();
          const m = (window.__arenaTest!.trace() as { market: { lion: unknown; burstFiredAtMs: number | null; fireworks: number } }).market;
          if (last) out.push({ dt: t - last, e: ms - r.remainingMs, lion: m.lion !== null, burst: m.burstFiredAtMs === null ? null : t - m.burstFiredAtMs, fw: m.fireworks });
          last = t;
          if (r.state === 'RACING') requestAnimationFrame(tick);
          else done(out);
        };
        requestAnimationFrame(tick);
      }),
    clock * 1000,
  );
}
async function routeAll(page: Page): Promise<LayerSource> {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  if (PILOT_DIR) await indexOf(page, await routePilot(page, 'art/themes/newyear', pilotSets()));
  return routeLayers(page);
}
/** §4a's frame-cost lines (ms) and their FR-283 cut steps. */
const BUDGET: Record<string, number> = { crowd: 0.6, lanterns: 0.3, petals: 0.4, sparkles: 0.2, branches: 0.3, awnings: 0.2, sunClouds: 0.2, lionDance: 0.3, uiIn: 0.1, finishBurst: 0.3, fireworks: 0.4 };
const WINDOWED = new Set(['lionDance', 'finishBurst', 'fireworks']);

test('AC-FE-51 cost: each part on minus off (windowed for the lion dance, the burst and the fireworks); total all on minus all off ≤ 3.8 ms', async ({ page }) => {
  test.skip(!FORCE || !UNCAPPED, 'PERF=1 PERF_FORCE=1 PERF_UNCAPPED=1 only');
  const reps = Number(process.env.PERF_REPS ?? 10);
  test.setTimeout(6 * 60 * 60_000);
  // the raw frame times tell whether the cap was lifted: differences alone read 0 whenever the display holds every frame
  // to the same length (a blank page's rate does not tell: with nothing to draw it stays at the display's)
  const held: string[] = [];
  const layers = await routeAll(page);
  const seen = await onScreen(page);
  const proof: string[] = [];
  const raw: string[] = [];
  const rows: string[] = [];
  const cost: Record<string, number[]> = {};
  let total: number[] = [];
  for (const seed of SEEDS) {
    // every frame of a 60 s race: all on, all off, and each switch off alone
    seen.reset();
    const on = await sampledRace(page, `&seed=${seed}`, 60);
    proof.push(await seen.row(`cost seed ${seed} all on`));
    const none = await sampledRace(page, `&seed=${seed}&only=`, 60);
    const shape = (f: Frame[]) => {
      const d = f.map((x) => x.dt).sort((a, b) => a - b);
      return [0.05, 0.5, 0.95].map((q) => d[Math.floor(q * (d.length - 1))]!.toFixed(2)).join(' | ');
    };
    const m = median(on.map((f) => f.dt));
    if ([60, 120].some((h) => Math.abs((m * h) / 1000 - 1) < 0.05)) held.push(`seed ${seed}: ${m.toFixed(2)} ms`);
    raw.push(`| ${seed} | all on | ${on.length} | ${shape(on)} |`, `| ${seed} | all off | ${none.length} | ${shape(none)} |`);
    total.push(median(on.map((f) => f.dt)) - median(none.map((f) => f.dt)));
    for (const k of Object.keys(BUDGET).filter((x) => !WINDOWED.has(x))) {
      const off = await sampledRace(page, `&seed=${seed}&off=${k}`, 60);
      (cost[k] ??= []).push(median(on.map((f) => f.dt)) - median(off.map((f) => f.dt)));
    }
    // the windowed parts over `reps` 30 s races: their window in the on race, the same race time with the switch off
    for (let i = 0; i < reps; i++) {
      const s = `&seed=${seed + 1000 * i}`;
      const on30 = await sampledRace(page, s, 30);
      const lionE = on30.filter((f) => f.lion).map((f) => f.e);
      const burstE = on30.filter((f) => f.burst !== null && f.burst < 1500).map((f) => f.e);
      const fwE = on30.filter((f) => f.fw > 0).map((f) => f.e);
      for (const [k, es] of [['lionDance', lionE], ['finishBurst', burstE], ['fireworks', fwE]] as const) {
        expect(es.length, `seed ${seed} rep ${i}: ${k} was drawn in the on race`).toBeGreaterThan(0);
        const [lo, hi] = [Math.min(...es), Math.max(...es)];
        const off = (await sampledRace(page, `${s}&off=${k}`, 30)).filter((f) => f.e >= lo && f.e <= hi);
        const onW = on30.filter((f) => (k === 'lionDance' ? f.lion : k === 'finishBurst' ? f.burst !== null && f.burst < 1500 : f.fw > 0));
        expect(off.length, `seed ${seed} rep ${i}: frames in ${k}'s window with it off`).toBeGreaterThan(0);
        (cost[k] ??= []).push(median(onW.map((f) => f.dt)) - median(off.map((f) => f.dt)));
      }
    }
  }
  const t = median(total);
  for (const k of Object.keys(BUDGET)) {
    expect(cost[k]?.length ?? 0, `${k}: samples`).toBe(SEEDS.length * (WINDOWED.has(k) ? reps : 1));
    const c = median(cost[k]!);
    const flag = c > BUDGET[k]! + 0.3 ? 'FLAG: over its line by more than 0.3 ms' : '';
    rows.push(`| ${k} | ${c.toFixed(3)} | ${BUDGET[k]} | ${cost[k]!.length} | ${flag} |`);
  }
  writeSection('Cost (NFR-135)', [
    `Commit ${commitText()}, ${new Date().toISOString().slice(0, 10)}, ${process.env.PERF_HEADLESS ? 'HEADLESS smoke run (software rendering, not evidence)' : 'headed Chrome'} uncapped (--disable-gpu-vsync --disable-frame-rate-limit), 1920 x 1080, the harness page, 200 runners, every New Year switch on (force=1). Machine: ${cpus()[0]?.model ?? 'unknown'}. Layers: ${sourceText(layers)}. Pilot sets: ${PILOT_DIR ?? 'none'}. Per part: the median frame time with every switch on minus the same seed with that switch off (60 s races, ${SEEDS.length > 1 ? 'seeds' : 'seed'} ${SEEDS.join(', ')}); the lion dance, the burst and the fireworks over their active windows in ${reps} 30 s races per seed. uiIn is CSS on the app page and draws nothing in the harness, so its line reads near 0 here.`,
    '',
    '| Part | Median cost (ms) | Line (ms) | Samples | Flag |',
    '|---|---|---|---|---|',
    ...rows,
    '',
    `Raw frame times, the interval between animation frames. ${held.length ? `HELD to a display rate (${held.join('; ')}): the costs above say nothing.` : 'None sits at a 60 or 120 Hz interval, so the cap was lifted and the costs above are real differences.'} The interval holds the page's own work; graphics work shows only once it holds frames back.`,
    '',
    '| Seed | Switches | Frames | 5% (ms) | Median (ms) | 95% (ms) |',
    '|---|---|---|---|---|---|',
    ...raw,
    ...PROOF_HEAD,
    ...proof,
    '',
    `total on minus off: ${t.toFixed(3)} ms (gate ≤ 3.8 ms) per seed ${total.map((x) => x.toFixed(3)).join(', ')}`,
    '',
    'Cut steps applied (FR-283): 0.',
  ]);
  expect(held, 'frames held to the display rate: the cap was not lifted').toEqual([]);
  expect(t).toBeLessThanOrEqual(3.8);
});

test('AC-FE-51 decode: 0 long tasks of 50 ms or more in a 60 s and the longest preset race (600 s once version 15 adds it)', async ({ page }) => {
  test.skip(!FORCE, 'PERF=1 PERF_FORCE=1 only');
  test.setTimeout(90 * 60_000);
  const layers = await routeAll(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __long: { start: number; duration: number }[] };
    w.__long = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) w.__long.push({ start: e.startTime, duration: e.duration });
    }).observe({ type: 'longtask', buffered: true });
  });
  const seen = await onScreen(page);
  const proof: string[] = [];
  const rows: string[] = [];
  const traced: string[] = [];
  let worst = 0;
  // NFR-132 asks for a 600 s race; this branch's clock presets end at 300 s until version 15 (ADR-014) adds 600 s.
  // PERF_DECODE_CLOCKS and PERF_SEEDS widen the runs for FE-code-3-05's search (headless with PERF_HEADLESS=1).
  const clocks = (process.env.PERF_DECODE_CLOCKS ?? '60,300').split(',').map(Number);
  for (const clock of clocks) {
    for (const seed of clock === 60 ? SEEDS.slice(0, process.env.PERF_SEEDS ? undefined : 1) : [1]) {
      seen.reset();
      await page.goto(`arena.html?n=200&seed=${seed}&clock=${clock}&lang=vi&theme=newyear&force=1&marks=1`);
      await sceneryDrawn(page);
      await page.waitForFunction(() => window.__arenaTest?.race().state === 'RACING', null, { timeout: 120_000, polling: 100 });
      const t0 = await page.evaluate(() => performance.now());
      await page.waitForFunction(() => window.__arenaTest!.race().state !== 'RACING', null, { timeout: (clock + 60) * 1000, polling: 1000 });
      // FE-code-3-05: each long task against race time and the marks just before and inside it (decodes, textures,
      // setting changes, the lead banner)
      const { long, marks } = await page.evaluate((from) => {
        const all = (window as unknown as { __long: { start: number; duration: number }[] }).__long.filter((e) => e.start >= from && e.duration >= 50);
        const m = performance.getEntriesByType('mark').filter((e) => e.name.startsWith('ny ')).map((e) => ({ name: e.name.slice(3), at: e.startTime }));
        return { long: all, marks: m };
      }, t0);
      worst = Math.max(worst, long.length);
      rows.push(`| ${clock} s | ${seed} | ${long.length} | ${long.map((e) => e.duration.toFixed(0)).join(', ') || '-'} |`);
      for (const e of long) {
        const near = marks.filter((m) => m.at >= e.start - 100 && m.at <= e.start + e.duration + 16).map((m) => `${m.name} (${(m.at - e.start).toFixed(0)} ms)`);
        traced.push(`| ${clock} s | ${seed} | ${((e.start - t0) / 1000).toFixed(2)} s | ${e.duration.toFixed(0)} | ${near.join('; ') || 'no mark within 100 ms before or during'} |`);
      }
      await page.evaluate(() => performance.clearMarks());
      proof.push(await seen.row(`decode ${clock} s seed ${seed}`)); // after the race: a still is itself a long task
    }
  }
  writeSection('Decode and upload long tasks (NFR-132)', [
    `Commit ${commitText()}; ${process.env.PERF_HEADLESS ? 'HEADLESS (software rendering, a search run, not evidence)' : 'headed, GPU on'}; the harness page, 200 runners, every switch on, layers ${sourceText(layers)}; pilot sets ${PILOT_DIR ?? 'none'}. Every main-thread long task of 50 ms or more during RACING is counted (a long task cannot be attributed to decode alone, so this is the stricter count). Marks (harness marks=1): decode start and end, strip, layer and sheet texture creation, setting changes, the lead banner.`,
    '',
    '| Race | Seed | Long tasks ≥ 50 ms | Durations (ms) |',
    '|---|---|---|---|',
    ...rows,
    '',
    '| Race | Seed | At (race time) | Duration (ms) | Marks from 100 ms before to its end (offset from its start) |',
    '|---|---|---|---|---|',
    ...(traced.length ? traced : ['| - | - | - | - | none |']),
    ...PROOF_HEAD,
    ...proof,
  ]);
  expect(worst).toBe(0);
});

test('AC-FE-51 memory: resident layer and sheet texture bytes at the bridge and the finish ≤ 64 MB; the total with strips reported', async ({ page }) => {
  test.skip(!FORCE, 'PERF=1 PERF_FORCE=1 only');
  test.setTimeout(10 * 60_000);
  const layers = await routeAll(page);
  const seen = await onScreen(page);
  const proof: string[] = [];
  const rows: string[] = [];
  let worst = 0;
  for (const seed of SEEDS) {
    seen.reset();
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&theme=newyear&force=1`);
    await sceneryDrawn(page);
    for (const [name, at] of [['bridge', 0.5], ['finish', 0.99]] as const) {
      await page.waitForFunction((p) => Math.max(...(window.__arenaTest?.race().positions ?? [0])) >= p, at, { timeout: 120_000, polling: 'raf' });
      const t = await page.evaluate(() => window.__arenaTest!.trace() as { layerBytes: number });
      const stats = await page.evaluate(() => window.__arenaTest!.stats() as { peakTextureBytes: number });
      expect(t.layerBytes, `seed ${seed} ${name}: layers and sheets resident`).toBeGreaterThan(1_000_000);
      worst = Math.max(worst, t.layerBytes);
      rows.push(`| ${seed} | ${name} | ${(t.layerBytes / 1e6).toFixed(1)} | ${(stats.peakTextureBytes / 1e6).toFixed(1)} |`);
    }
    proof.push(await seen.row(`memory seed ${seed} finish`));
  }
  writeSection('Texture memory (NFR-131)', [
    `Commit ${commitText()}; layers ${sourceText(layers)}; pilot sets ${PILOT_DIR ?? 'none'}. Layer and sheet bytes: decoded bitmaps resident (width x height x 4). Peak textures: every GPU texture so far, strips included (the ruling of 24 Dec: reported for Virgo, no total limit).`,
    '',
    '| Seed | Where | Layers and sheets (MB) | Peak textures, all (MB) |',
    '|---|---|---|---|',
    ...rows,
    ...PROOF_HEAD,
    ...proof,
  ]);
  expect(worst).toBeLessThanOrEqual(64e6);
});
