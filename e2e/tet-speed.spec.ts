// WI-20261224-01 TC-04 (AC-FE-18, NFR-163, NFR-164, NFR-167, NFR-208, NFR-131, NFR-132): the Tết suite stays fast.
// Real time, headed, on the reference Mac with nothing else running: PERF=1 pnpm exec playwright test e2e/tet-speed.spec.ts --headed
// PERF_HEADLESS=1 only walks the code paths; its figures are no evidence and it writes no report.
import { chromium, expect, test, type Page } from '@playwright/test';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { SUITE_KEYS } from '../src/styles/themes';
import { app, buttonNamed, flowIs, names, openApp, screen, startButton, stateIs, toReady } from './app-helpers';
import { sceneryDrawn } from './layer-fixture';
import { DAY, SCENES, STANDS, type ThemeId } from './tet-helpers';

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
const HEADLESS = !!process.env.PERF_HEADLESS;
// headed without the config's software-drawing flags, as app-perf.spec.ts (A-366)
test.use({ headless: HEADLESS, viewport: { width: 1920, height: 1080 }, actionTimeout: 20_000, ...(HEADLESS ? {} : { launchOptions: { args: [] } }) });
const REPORT = join(process.cwd(), 'docs/delivery/WI-20261224-01/perf/speed.md');
/** Seconds of Podium and of Results measured; only a headless walk may shorten it. */
const SCREEN_S = HEADLESS ? 3 : 30;

/** Replaces one section of the report and keeps the other, so either case can be run again alone. */
function write(title: string, lines: string[]): void {
  if (HEADLESS) return;
  const head = '# Speed of the Tết suite (WI-20261224-01, AC-FE-18, TC-04)';
  const old = existsSync(REPORT) ? readFileSync(REPORT, 'utf8').split(/\n(?=## )/).slice(1) : [];
  const commit = `Commit \`${execSync('git rev-parse --short HEAD').toString().trim()}\`${execSync('git status --porcelain -- src public index.html').toString().trim() ? ' with uncommitted app changes' : ''}, ${new Date().toISOString().slice(0, 10)}, headed Chrome with the GPU, 1920 x 1080, ${cpus()[0]?.model ?? 'unknown machine'}.`;
  mkdirSync(join(REPORT, '..'), { recursive: true });
  writeFileSync(REPORT, `${[head, ...old.filter((p) => !p.startsWith(`## ${title}`)).map((p) => p.trimEnd()), [`## ${title}`, '', commit, '', ...lines].join('\n')].join('\n\n')}\n`);
}

interface Sample {
  frames: number;
  median: number;
  low1: number;
}
/** Every animation frame until `ms` have passed (null: until the winner is home), as app-perf.spec.ts counts them. */
const sample = (page: Page, ms: number | null): Promise<Sample & { medianMs: number; hidden: boolean }> =>
  page.evaluate(
    (until) =>
      new Promise((done) => {
        const d: number[] = [];
        let first = 0, last = 0, hidden = document.hidden;
        const tick = (t: number) => {
          if (last) d.push(t - last);
          first ||= t;
          last = t;
          hidden ||= document.hidden;
          if (until === null ? /^(Racing|FinalStretch|Finishing)$/.test(document.getElementById('app')!.dataset.flow!) : t - first < until) return void requestAnimationFrame(tick);
          d.sort((a, b) => a - b);
          const mid = d[d.length >> 1]!;
          done({ frames: d.length, medianMs: mid, median: 1000 / mid, low1: 1000 / d[Math.min(d.length - 1, Math.floor(d.length * 0.99))]!, hidden });
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

/** Bytes of scenery pictures held by the race (all but the runners' 8-frame strips), and every task of 50 ms or more. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __watch: { now: number; peak: number; long: { at: number; ms: number }[] } };
    w.__watch = { now: 0, peak: 0, long: [] };
    const make = window.createImageBitmap.bind(window) as (...a: unknown[]) => Promise<ImageBitmap>;
    window.createImageBitmap = (async (...a: unknown[]) => {
      const b = await make(...a);
      if (b.width === 8 * b.height) return b; // a strip: eight square cells
      const bytes = b.width * b.height * 4;
      const close = b.close.bind(b);
      let open = true;
      w.__watch.peak = Math.max(w.__watch.peak, (w.__watch.now += bytes));
      b.close = () => {
        if (open) w.__watch.now -= bytes;
        open = false;
        close();
      };
      return b;
    }) as typeof window.createImageBitmap;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => w.__watch.long.push({ at: e.startTime, ms: e.duration }))).observe({ type: 'longtask', buffered: true });
  });

/** Setup under `theme` with its strips loaded, Night race on where there is one, to the start line. */
async function toLine(page: Page, theme: ThemeId, query: string, clock: number): Promise<void> {
  await openApp(page, { today: DAY[theme], query });
  await expect(app(page)).toHaveAttribute('data-strips-ready', theme, { timeout: 60_000 });
  if (theme === 'newyear') await page.getByTestId('night-toggle').click();
  await toReady(page, names(200), clock);
}
async function toPodium(page: Page): Promise<void> {
  await startButton(page).click();
  await flowIs(page, 'Podium', 90_000);
}

test('speed: 200 runners, 60 s, every part and night on, then Podium and Results on each scene and the other two Podiums: median 55 fps, 1% low 45 fps, textures 64 MB, no block of 50 ms', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  await watch(page);
  const rows: ({ what: string } & Sample)[] = [];
  const measure = async (what: string, ms: number | null) => {
    const s = await sample(page, ms);
    expect(s.hidden, `${what}: the window was covered, so the figures say nothing`).toBe(false);
    rows.push({ what, ...s });
  };
  const screens = async (scene: string, stand: string) => {
    await expect(screen(page, 'podium').getByTestId('backdrop')).toHaveAttribute('data-scene', scene, { timeout: 10_000 });
    await expect(page.getByTestId('stand')).toHaveAttribute('data-stand', stand, { timeout: 10_000 });
    await measure(`Podium, ${scene} with ${stand}`, SCREEN_S * 1000);
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await expect(page.getByTestId('results-row')).toHaveCount(200);
    await measure(`Results, ${scene}, 200 rows`, SCREEN_S * 1000);
  };

  await toLine(page, 'newyear', `?seed=1&scene=${SCENES[0]}&stand=${STANDS[0]}`, HEADLESS ? 30 : 60);
  await startButton(page).click();
  await stateIs(page, 'RACING', 15_000);
  const go = await page.evaluate(() => performance.now());
  await measure('Race, 200 runners, seed 1, night', null);
  const { peak, long } = await page.evaluate((from) => {
    const s = (window as unknown as { __watch: { peak: number; long: { at: number; ms: number }[] } }).__watch;
    return { peak: s.peak, long: s.long.filter((e) => e.at >= from).map((e) => Math.round(e.ms)) };
  }, go);
  await flowIs(page, 'Podium', 30_000);
  await screens(SCENES[0], STANDS[0]);
  for (const i of [1, 2] as const) {
    await toLine(page, 'newyear', `?seed=1&scene=${SCENES[i]}&stand=${STANDS[i]}`, 30);
    await toPodium(page);
    await screens(SCENES[i], STANDS[i]);
  }
  for (const theme of ['normal', 'christmas'] as const) {
    await toLine(page, theme, '?seed=1', 30);
    await toPodium(page);
    await expect(page.getByTestId('stand')).toBeVisible();
    await measure(`Podium, ${theme}`, SCREEN_S * 1000);
  }
  const ok = rows.every((r) => r.median >= 55 && r.low1 >= 45) && peak <= 64e6 && long.length === 0;
  write('Frame rate, textures and blocking', [
    `**Result: ${ok ? 'passed' : 'missed'}.** Every part of the suite on, Night race on, the app page, sound on. Frames are the times between animation frames, from the start signal to the referee, and for ${SCREEN_S} s on each screen.`,
    '',
    '| What | Frames | Median fps (55 or more) | 1% low fps (45 or more) |',
    '|---|---|---|---|',
    ...rows.map((r) => `| ${r.what} | ${r.frames} | ${r.median.toFixed(1)} | ${r.low1.toFixed(1)} |`),
    '',
    `In the race: scenery pictures held at most ${(peak / 1e6).toFixed(1)} MB (64 or less, runners' strips not counted); ${long.length} tasks of 50 ms or more${long.length ? ` (${long.join(', ')} ms)` : ''} (none allowed; all work counts, not only decoding).`,
  ]);
  expect(peak, 'the race held scenery pictures').toBeGreaterThan(1e6);
  expect.soft(peak, 'bytes of scenery pictures').toBeLessThanOrEqual(64e6);
  expect.soft(long, 'tasks of 50 ms or more in the race').toEqual([]);
  for (const r of rows) {
    expect.soft(r.median, `${r.what}: median fps`).toBeGreaterThanOrEqual(55);
    expect.soft(r.low1, `${r.what}: 1% low fps`).toBeGreaterThanOrEqual(45);
  }
});

test('speed: the new parts together add at most 1.6 ms to the median frame (NFR-164)', async () => {
  test.setTimeout(10 * 60_000);
  // the display would hold every frame to one length, so this browser runs uncapped (A-793)
  const browser = await chromium.launch({ channel: 'chrome', headless: HEADLESS, args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, baseURL: test.info().project.use.baseURL });
  const race = async (extra: string) => {
    await page.goto(`arena.html?n=200&seed=1&clock=${HEADLESS ? 30 : 60}&lang=vi&theme=newyear&night=1${extra}`);
    await sceneryDrawn(page);
    await page.waitForFunction(() => window.__arenaTest!.race().state === 'RACING', null, { timeout: 60_000 });
    return page.evaluate(
      () =>
        new Promise<{ ms: number; parts: number }>((done) => {
          const d: number[] = [];
          let last = 0, parts = 0;
          const tick = (t: number) => {
            if (last) d.push(t - last);
            last = t;
            parts = Math.max(parts, (window.__arenaTest!.trace() as { suite: { props: unknown[] } }).suite.props.length);
            if (window.__arenaTest!.race().state === 'RACING') return void requestAnimationFrame(tick);
            d.sort((a, b) => a - b);
            done({ ms: d[d.length >> 1]!, parts });
          };
          requestAnimationFrame(tick);
        }),
    );
  };
  const on = await race('');
  const off = await race(`&off=${SUITE_KEYS.join(',')}`);
  await browser.close();
  const cost = on.ms - off.ms;
  write('Cost of the new parts together', [
    `**Result: ${cost <= 1.6 ? 'passed' : 'missed'}.** ${cost.toFixed(2)} ms added to the median frame (1.6 or less): ${on.ms.toFixed(2)} ms with the 16 parts and Night race on, ${off.ms.toFixed(2)} ms with them off. The race page, 200 runners, 60 s, seed 1, one race each, in a browser without a frame rate cap.`,
  ]);
  expect(on.parts, 'the parts were on in the first race').toBeGreaterThan(0);
  if (!HEADLESS) for (const ms of [on.ms, off.ms]) expect([60, 120].some((hz) => Math.abs((ms * hz) / 1000 - 1) < 0.05), `${ms.toFixed(2)} ms: the frame rate was held to the display's`).toBe(false);
  expect(cost, 'ms added to the median frame').toBeLessThanOrEqual(1.6);
});
