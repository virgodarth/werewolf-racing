// WI-20261223-02 the New Year theme. date (AC-FE-03, FR-211, FR-212, A-692): the browser's calendar day picks the
// default theme on load; the host can still pick any theme. still (AC-FE-09, NFR-108) and flash (AC-FE-10, NFR-109).
import { expect, test, type Page } from '@playwright/test';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buttonNamed, evidence, flowIs, LONG_NAME, names, openApp, raceToPodium, setLang, skipWhenOffered, toLineButton, toReady, toReveal } from './app-helpers';
import { waitFrames } from './helpers';
import { captureView, distinctColours, openScene, sha256 } from './scene-hash';
import { png, routeLayers, routeRoleIndex, sceneryDrawn, sourceText } from './layer-fixture';
import { execSync } from 'node:child_process';
import { figureBox, footY, overlapShare, setLoweredTrack } from '../src/arena/draw';

const themeSel = (page: import('@playwright/test').Page) => page.locator('#setup-theme');
const sceneTheme = (page: import('@playwright/test').Page) => page.getByTestId('arena-root');

test.describe('date', () => {
  for (const [day, want, label] of [
    ['2027-01-10', 'newyear', 'Chúc Mừng Năm Mới'],
    ['2027-02-21', 'normal', 'Thường'],
    ['2026-12-26', 'christmas', 'Giáng Sinh'],
    ['2026-12-27', 'newyear', 'Chúc Mừng Năm Mới'],
  ] as const) {
    test(`date: on ${day} a fresh load picks ${want} and the scenery draws it`, async ({ page }) => {
      await openApp(page, { today: day });
      await expect(themeSel(page)).toHaveValue(want);
      await expect(themeSel(page).locator('option:checked')).toHaveText(label);
      await expect(sceneTheme(page)).toHaveAttribute('data-scene-theme', want, { timeout: 30_000 });
      if (day === '2027-01-10') await evidence(page, 'setup-newyear-default-success-vi');
    });
  }

  test('date: openApp pins E2E_TODAY (default 2026-12-20, Christmas) before the page loads', async ({ page }) => {
    await openApp(page);
    const day = await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    expect(day).toBe(process.env.E2E_TODAY ?? '2026-12-20');
  });

  test('date: a load at 23:59:58 on 26 Dec keeps Christmas after the pinned clock passes midnight (Q-06, ruling V3-1)', async ({ page }) => {
    await openApp(page, { today: '2026-12-26T23:59:58' });
    await expect(themeSel(page)).toHaveValue('christmas');
    await expect.poll(() => page.evaluate(() => new Date().getDate()), { timeout: 10_000 }).toBe(27); // the pinned clock advances
    await expect(themeSel(page)).toHaveValue('christmas');
  });
});

// AC-FE-09 (NFR-108, FR-280): the harness under New Year with every switch on (force=1): two canvas hashes 1 s apart
// are equal in READY and in RACING with the camera held at the finish (a firework cell and the lion dance in view), with
// reduced motion set, and again with reduced motion off and the still toggle on (still=1). The race area above the
// bottom band is hashed in RACING: the band's progress marks move with the runners in every theme.
test.describe('still', () => {
  for (const [how, query, reduced] of [['reduced motion', '', true], ['the still toggle', '&still=1', false]] as const) {
    test(`still: under New Year with ${how}, READY and RACING with the camera held at the finish: equal 1 s apart`, async ({ page }) => {
      await routeLayers(page);
      await openScene(page, `&theme=newyear&force=1${query}`, reduced);
      await sceneryDrawn(page);
      const area = async (at: number | null) => {
        await captureView(page, at);
        const box = (await page.locator('#arena canvas').boundingBox())!;
        return page.screenshot({ clip: { ...box, height: (box.height * 656) / 720 } });
      };
      expect((await page.evaluate(() => window.__arenaTest!.race())).state).toBe('READY');
      const a = await area(0.99);
      await page.waitForTimeout(1000);
      const b = await area(null);
      expect(await distinctColours(page, a)).toBeGreaterThanOrEqual(8);
      expect(sha256(b), 'READY').toBe(sha256(a));
      await page.evaluate(() => window.__arenaTest!.start!());
      await expect.poll(async () => (await page.evaluate(() => window.__arenaTest!.race())).state).toBe('RACING');
      const c = await area(0.99);
      const market = await page.evaluate(() => (window.__arenaTest!.trace() as { market: { lion: { x: number } | null; still: boolean } }).market);
      expect(market.still).toBe(true);
      expect(market.lion!.x).toBeGreaterThan(-110); // the troupe stands in view, at finish - 520
      await page.waitForTimeout(1000);
      const d = await area(null);
      expect(sha256(d), 'RACING').toBe(sha256(c));
      const dir = process.env.EVIDENCE_DIR;
      if (dir) mkdirSync(dir, { recursive: true }), writeFileSync(join(dir, `arena-newyear-finish-still-${reduced ? 'reduced' : 'toggle'}.png`), c);
    });
  }
});

/** S1's mid layer answers 404 and no other setting is listed: after the 2 s retry the Normal scenery stands in (FR-267). */
async function routeFallback(page: Page): Promise<void> {
  await routeLayers(page);
  await page.route('**/art/themes/newyear/bg/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '["s1"]' })); // stand-ins and LAYER_DIR may list more
  await page.route('**/art/themes/newyear/bg/s1/mid.webp', (r) => r.fulfill({ status: 404, body: '' }));
}
type LayerTrace = { layers: Record<string, { state: string }>; confetti: boolean; market: { lion: { x: number } | null; burstFiredAtMs: number | null; still: boolean } };
const sceneTrace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as unknown as LayerTrace);
const onFallback = (page: Page) => expect.poll(async () => (await sceneTrace(page)).layers.s1?.state, { timeout: 15_000 }).toBe('normal');

// RV-fe-1-02 (AC-FE-09, AC-FE-47, FR-293): the still switch, with reduced motion off, also holds the finish confetti after
// the winner's crossing and the moving people, birds and leaves of the Normal-scenery fallback.
test.describe('still', () => {
  /** The race area from stage y 48 to `bottom`: 175 where no runner is, 118 (the arch board, above every head) at the finish. */
  const above = async (page: Page, at: number | null, bottom = 175) => {
    await captureView(page, at);
    const box = (await page.locator('#arena canvas').boundingBox())!;
    const k = box.height / 720;
    return page.screenshot({ clip: { x: box.x, y: box.y + 48 * k, width: box.width, height: (bottom - 48) * k } });
  };
  for (const [what, fallback] of [['on the image layers', false], ['on the Normal-scenery fallback', true]] as const) {
    test(`still: ${what} the switch holds the scenery in the race and after the winner's crossing: no confetti, equal 1 s apart; off, it moves`, async ({ page }) => {
      test.setTimeout(240_000);
      for (const still of [true, false]) {
        await (fallback ? routeFallback(page) : routeLayers(page));
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        // 12 runners on a 30 s clock: a real crossing decides it (snapshot winner method `finish`)
        await page.goto(`arena.html?n=12&seed=7&clock=30&lang=vi&hold=1&theme=newyear&force=1${still ? '&still=1' : ''}`);
        await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
        await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
        await (fallback ? onFallback(page) : sceneryDrawn(page));
        await page.evaluate(() => window.__arenaTest!.start!());
        await expect.poll(async () => (await page.evaluate(() => window.__arenaTest!.race())).state, { timeout: 15_000 }).toBe('RACING');
        const race = await above(page, 0.3); // the paddy and its egrets on the fallback; no runner is there yet
        await page.waitForTimeout(1000);
        const raceLater = await above(page, null);
        expect(sha256(raceLater) === sha256(race), `RACING, still ${still}`).toBe(still);
        await expect.poll(async () => (await sceneTrace(page)).market.burstFiredAtMs, { timeout: 60_000 }).not.toBeNull();
        await page.waitForTimeout(2_000); // the 1.5 s burst is over
        const crossed = await above(page, 0.99, 118);
        expect((await page.evaluate(() => window.__arenaTest!.race())).places[0]?.method, 'the winner crossed').toBe('finish');
        expect((await sceneTrace(page)).confetti, `confetti, still ${still}`).toBe(!still);
        await page.waitForTimeout(500);
        expect(sha256(await above(page, null, 118)) === sha256(crossed), `after the crossing, still ${still}`).toBe(still);
      }
    });
  }
});

// RV-fe-1-01 (AC-FE-42): with only S1 listed the scenery stays opaque through every setting change, reduced motion off.
// Under the still switch only the camera moves it, and the far sky hides the canvas, whose bare colour is #241B5E.
for (const clock of [30, 60]) test(`blend: at ${clock} s with only S1 listed no setting change lets the bare canvas through`, async ({ page }) => {
  test.setTimeout(120_000);
  await routeLayers(page);
  await page.route('**/art/themes/newyear/bg/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '["s1"]' }));
  await openScene(page, '&theme=newyear&still=1', false, clock);
  await sceneryDrawn(page);
  /** The mean blue less red over the sky band (stage y 52 to 90): negative in the sunset sky, +58 on the bare canvas. */
  const coldness = async (center: number) => {
    const shot = await captureView(page, center);
    return page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
      c.drawImage(img, 0, 0);
      const k = img.height / 720;
      const d = c.getImageData(0, Math.round(52 * k), img.width, Math.round(38 * k)).data;
      let s = 0;
      for (let i = 0; i < d.length; i += 4) s += d[i + 2]! - d[i]!;
      return s / (d.length / 4);
    }, shot.toString('base64'));
  };
  // the blends are 12% of the course wide at 60 s and 16% at 30 s (WI-20261223-03 FR-247)
  const plain = await coldness(0.02);
  expect(plain).toBeLessThan(0);
  for (const change of [0.2, 0.4, 0.6]) for (const d of [-0.075, -0.05, -0.018, 0, 0.018, 0.05, 0.075]) expect(Math.abs((await coldness(change + d)) - plain), `at ${change + d}`).toBeLessThan(15);
});

// The market over a whole race once the course's length follows the clock (WI-20261223-03): the scenery stays New Year's,
// the lion dance passes on the race clock, the finish show and the burst come at the end.
for (const clock of [30, 60]) test(`course: a ${clock} s race through the market, start to finish`, async ({ page }) => {
  test.setTimeout(180_000);
  await routeLayers(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`arena.html?n=200&seed=1&clock=${clock}&lang=vi&theme=newyear`);
  await sceneryDrawn(page);
  const dir = process.env.EVIDENCE_DIR;
  if (dir) mkdirSync(dir, { recursive: true });
  const run = page.evaluate(
    (ms) =>
      new Promise<{ e: number; at: number; lion: number | null; fw: number; burst: number | null; s1: string; k: number }[]>((done) => {
        const out: { e: number; at: number; lion: number | null; fw: number; burst: number | null; s1: string; k: number }[] = [];
        const tick = () => {
          const T = window.__arenaTest!;
          const r = T.race();
          const t = T.trace() as unknown as { view: { center: number }; k: number; at: number; layers: Record<string, { state: string }>; market: { lion: { x: number } | null; fireworks: number; burstFiredAtMs: number | null } };
          if (r.state === 'RACING') out.push({ e: ms - r.remainingMs, at: t.view.center, lion: t.market.lion?.x ?? null, fw: t.market.fireworks, burst: t.market.burstFiredAtMs, s1: t.layers.s1!.state, k: t.k });
          if (r.state === 'FINISHED' || r.state === 'WINNER_CELEBRATION') return done(out);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    clock * 1000,
  );
  if (dir) {
    for (const [name, at] of [['start', 0.02], ['change', 0.2], ['finish', 0.97]] as const) {
      await page.waitForFunction((c) => (window.__arenaTest!.trace() as { view: { center: number } }).view.center >= c, at, { timeout: 90_000, polling: 'raf' });
      await page.screenshot({ path: join(dir, `course-${clock}s-${name}.png`) });
    }
  }
  const f = await run;
  expect(f.length).toBeGreaterThan(500);
  expect(new Set(f.map((x) => x.s1))).toEqual(new Set(['approved']));
  expect(f.at(-1)!.k).toBe(180 / clock);
  // passes start at 8 + 40k s and last 10 s, inside the clock
  const lion = f.filter((x) => x.lion !== null).map((x) => x.e);
  const starts = clock === 60 ? [8_000, 48_000] : [8_000];
  const during = (from: number) => lion.filter((e) => e >= from - 100 && e <= from + 10_100);
  expect(lion.length, 'no frame outside the passes').toBe(starts.flatMap(during).length);
  for (const from of starts) {
    // each pass is seen from its start to its end, or to the race's end if that comes first (RV-cr-3-05)
    const seen = during(from);
    expect(seen.length, `the pass at ${from} ms`).toBeGreaterThan(100);
    expect(seen[0]!, `the pass at ${from} ms starts`).toBeLessThan(from + 500);
    expect(seen.at(-1)!, `the pass at ${from} ms ends`).toBeGreaterThan(Math.min(from + 9_500, f.at(-1)!.e - 500));
  }
  // WI-20261224-01 FR-312: fireworks from 5% of the course on (before it, only in the last setting), at most 4 at a time;
  // the finale (8 at most) and the burst's clock once the first runner is home
  expect(f.filter((x) => x.fw > 0).length).toBeGreaterThan(50);
  expect(f.filter((x) => x.fw > 0 && x.at < 0.05)).toEqual([]);
  expect(f.filter((x) => x.fw > 0 && x.at < 0.8).length).toBeGreaterThan(50);
  expect(Math.max(...f.filter((x) => x.burst === null).map((x) => x.fw))).toBeLessThanOrEqual(4);
  expect(Math.max(...f.map((x) => x.fw))).toBeLessThanOrEqual(8);
  expect(f.at(-1)!.burst, 'the finish burst fired').not.toBeNull();
});

// RV-fe-1-03 (AC-FE-42, FR-277, A-830): on the Normal-scenery fallback the lion dance is seen, in front of the landscape.
// Under the still switch the troupe stands at the finish - 520, so two runs differ only by it.
test('lion-fallback: with S1 failed the lion dance is drawn over the Normal scenery, and only there', async ({ page }) => {
  test.setTimeout(120_000);
  await routeFallback(page);
  const shots: Buffer[] = [];
  let lionX = 0;
  for (const off of ['', '&off=lionDance']) {
    await openScene(page, `&theme=newyear&still=1${off}`, false);
    await onFallback(page);
    await page.evaluate(() => window.__arenaTest!.start!());
    await expect.poll(async () => (await page.evaluate(() => window.__arenaTest!.race())).state, { timeout: 15_000 }).toBe('RACING');
    await captureView(page, 0.99);
    const { lion } = (await sceneTrace(page)).market;
    if (off) expect(lion).toBeNull();
    else lionX = lion!.x;
    const box = (await page.locator('#arena canvas').boundingBox())!;
    const k = box.width / 1280;
    // the troupe's own 40 px above its feet at y 205.3 (market.ts LION), at the lowered horizon
    const clip = (x: number) => ({ x: box.x + x * k, y: box.y + 166 * k, width: 76 * k, height: 38 * k });
    shots.push(await page.screenshot({ clip: clip(lionX + 2) }), await page.screenshot({ clip: clip(lionX + 200) }));
  }
  expect(lionX).toBeGreaterThan(0);
  expect(sha256(shots[0]!), 'the lion shows').not.toBe(sha256(shots[2]!));
  expect(sha256(shots[1]!), 'nothing else changed').toBe(sha256(shots[3]!));
});

// AC-FE-47 (WCAG 2.2.2, FR-293, design spec 2.1; rulings V2-N04, V3-4, V3-5): the still switch in the race top bar
// under New Year only.
test.describe('toggle', () => {
  const still = (page: Page) => page.getByTestId('still-toggle');
  test('toggle: under New Year a role=switch between the race actions and VI/EN, 44 x 44 or more, aria-checked, held for the session; absent under Normal', async ({ page }) => {
    test.setTimeout(120_000);
    await routeLayers(page);
    await openApp(page, { today: '2027-01-10', query: '?seed=8' });
    await toReady(page, names(3), 30);
    const sw = page.getByRole('switch', { name: 'Cảnh tĩnh' });
    await expect(sw).toBeVisible();
    await expect(sw).toHaveAttribute('aria-checked', 'false');
    const box = (await sw.boundingBox())!;
    const k = 720 / (await page.viewportSize())!.height; // stage px per CSS px of the fitted stage
    expect(Math.min(box.width, box.height) * k).toBeGreaterThanOrEqual(44 - 0.5);
    // DOM order in the top bar: the race actions (Stop race among them), the switch, then VI/EN
    const order = await page.locator('.ar-controls').evaluate((slot) => [...slot.querySelectorAll('.race-actions, [role=switch], button[lang]')].map((e) => (e.classList.contains('race-actions') ? 'actions' : e.getAttribute('role') === 'switch' ? 'switch' : e.textContent)));
    expect(order.slice(0, 3)).toEqual(['actions', 'switch', 'VI']);
    await sw.click();
    await expect(sw).toHaveAttribute('aria-checked', 'true');
    await evidence(page, 'arena-newyear-still-switch-on-vi');
    await setLang(page, 'en');
    await expect(page.getByRole('switch', { name: 'Still scenery' })).toBeVisible();
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, /Rules|Assembly/, 10_000);
    if ((await page.locator('#app').getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await toReady(page, names(3), 30);
    await expect(still(page)).toHaveAttribute('aria-checked', 'true'); // held for the session
    await page.reload();
    await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await toReady(page, names(3), 30);
    await expect(still(page)).toHaveAttribute('aria-checked', 'false'); // a reload resets it
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, /Rules|Assembly/, 10_000);
    if ((await page.locator('#app').getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await page.locator('#setup-theme').selectOption('normal');
    await toReady(page, names(3), 30);
    await expect(still(page)).toBeHidden();
  });

  test('toggle: under reduced motion it shows on and disabled, with the device note in both languages', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await routeLayers(page);
    await openApp(page, { today: '2027-01-10' });
    await toReady(page, names(3), 30);
    await expect(still(page)).toHaveAttribute('aria-checked', 'true');
    await expect(still(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(still(page)).toHaveAttribute('title', 'Thiết bị đang bật giảm chuyển động');
    await expect(still(page)).toHaveAccessibleDescription('Thiết bị đang bật giảm chuyển động');
    await still(page).dispatchEvent('click'); // aria-disabled: Playwright will not click it, a press does nothing
    await expect(still(page)).toHaveAttribute('aria-checked', 'true');
    await setLang(page, 'en');
    await expect(still(page)).toHaveAttribute('title', 'Reduced motion is on in your device settings');
  });
});

/**
 * NFR-109's flash scan, in the page. Each pixel keeps its last extreme; a transition is a change of 0.1 luminance (darker
 * side below 0.8), or of more than 20 on the saturated-red scale, from that extreme in the opposite direction, however many
 * frames it took, so a pulse that ramps counts like an abrupt one (RV-cr-1-12). Two transitions are a flash. A window (341 x
 * 256 px, every 32 px) has n flashes in a second when 25% of its pixels each had n in the last 60 frames. That does not ask
 * them to flash together, so it can only count too many.
 */
const FLASH_SCAN = `(() => {
  const W = 1280, H = 720, N = W * H, WW = 341, WH = 256, STEP = 32, AREA = 0.25 * WW * WH;
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const LUT = new Float32Array(256).map((_, i) => lin(i));
  const wins = [];
  for (let y = 0; y + WH <= H; y += STEP) for (let x = 0; x + WW <= W; x += STEP) wins.push([x, y]);
  let frames = 0;
  /** count[p]: pixel p's transitions in the last 60 frames. ok(p, darker): whether this change may count. */
  const track = (limit, ok) => {
    const lo = new Float32Array(N), hi = new Float32Array(N), dir = new Int8Array(N), count = new Uint8Array(N);
    const recent = [];
    const most = wins.map(() => 0);
    return {
      most,
      push(v) {
        const now = [];
        for (let p = 0; p < N; p++) {
          const x = v[p];
          if (frames === 0) { lo[p] = hi[p] = x; continue; }
          if (x < lo[p]) lo[p] = x;
          if (x > hi[p]) hi[p] = x;
          if (dir[p] !== 1 && x - lo[p] >= limit && ok(p, lo[p])) { dir[p] = 1; hi[p] = x; now.push(p); }
          else if (dir[p] !== -1 && hi[p] - x >= limit && ok(p, x)) { dir[p] = -1; lo[p] = x; now.push(p); }
        }
        for (const p of now) count[p]++;
        recent.push(now);
        if (recent.length > 60) for (const p of recent.shift()) count[p]--;
        // a window's flashes: the largest n for which enough pixels have 2n - 1 transitions or more
        for (let n = 1; n <= 30; n++) {
          const I = new Int32Array((W + 1) * (H + 1));
          let any = 0;
          for (let y = 0; y < H; y++) {
            let row = 0;
            for (let x = 0; x < W; x++) { if (count[y * W + x] >= 2 * n - 1) { row++; any++; } I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row; }
          }
          if (any < AREA) break;
          wins.forEach(([x, y], w) => {
            const s = I[(y + WH) * (W + 1) + x + WW] - I[y * (W + 1) + x + WW] - I[(y + WH) * (W + 1) + x] + I[y * (W + 1) + x];
            if (s >= AREA && n > most[w]) most[w] = n;
          });
        }
      },
    };
  };
  const general = track(0.1, (_p, darker) => darker < 0.8);
  /** A change counts as red while the pixel is, or was within the last second, a saturated red. */
  const redAt = new Int32Array(N).fill(-1000);
  const red = track(20.0001, (p) => frames - redAt[p] < 60);
  window.__flash = {
    async push(b64) {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const g = new OffscreenCanvas(W, H).getContext('2d');
      g.drawImage(bmp, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      const lum = new Float32Array(N), r = new Float32Array(N);
      for (let i = 0, p = 0; p < N; i += 4, p++) {
        lum[p] = 0.2126 * LUT[d[i]] + 0.7152 * LUT[d[i + 1]] + 0.0722 * LUT[d[i + 2]];
        const s = d[i] + d[i + 1] + d[i + 2];
        if (s > 0 && d[i] / s >= 0.8) redAt[p] = frames;
        r[p] = Math.max(0, (d[i] - d[i + 1] - d[i + 2]) * 320 / 255);
      }
      general.push(lum);
      red.push(r);
      frames++;
      bmp.close();
    },
    result: () => ({
      frames,
      windows: wins.length,
      over: wins.filter((_, w) => general.most[w] > 3 || red.most[w] > 3).length,
      max: { general: Math.max(...general.most), red: Math.max(...red.most) },
    }),
  };
})()`;

type FlashResult = { frames: number; windows: number; over: number; max: { general: number; red: number } };
// RV-cr-1-12: the scan's own check, on plain colour frames: pulses it must fail and changes it must let pass.
/** The opening of each perf report: what, target, result, and the commit with the state of the app and test files. */
const opening = (title: string, measured: string, target: string, result: string): string[] => {
  const git = (cmd: string) => execSync(`git ${cmd}`).toString().trim();
  const dirty = git('status --porcelain -- src public e2e index.html') !== '';
  return [
    `# ${title}`, '',
    `- **Measured:** ${measured}`,
    `- **Target:** ${target}`,
    `- **Result:** ${result}`,
    `- **Commit:** \`${git('rev-parse --short HEAD')}\`, ${dirty ? 'with uncommitted changes in the app or test files' : 'app and test files clean'}, ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];
};
/** "seed 1 passed, seed 2 missed", from each seed's verdict. */
const perSeed = (ok: Record<number, boolean>): string => Object.entries(ok).map(([seed, pass]) => `seed ${seed} ${pass ? 'passed' : '**missed**'}`).join(', ');

test('flash-scan: a pulse that ramps over 6 frames fails like an abrupt one; a slow pulse, a faint one and one fade pass', async ({ page }) => {
  test.setTimeout(300_000);
  /** 90 frames; `level(f)` 0 to 1 is the linear luminance (or the red share) of the whole 1280 x 720 frame. */
  const scan = async (level: (f: number) => number, colour: 'grey' | 'red' = 'grey'): Promise<FlashResult> => {
    await page.goto('about:blank');
    await page.evaluate(FLASH_SCAN);
    const levels = Array.from({ length: 90 }, (_, f) => level(f));
    return page.evaluate(
      async ([ls, c]) => {
        const flash = (window as unknown as { __flash: { push(b: string): Promise<void>; result(): FlashResult } }).__flash;
        const cv = new OffscreenCanvas(1280, 720);
        const g = cv.getContext('2d')!;
        for (const l of ls) {
          const v = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055));
          g.fillStyle = c === 'red' ? `rgb(${v},0,0)` : `rgb(${v},${v},${v})`;
          g.fillRect(0, 0, 1280, 720);
          const bytes = new Uint8Array(await (await cv.convertToBlob({ type: 'image/png' })).arrayBuffer());
          await flash.push(btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')));
        }
        return flash.result();
      },
      [levels, colour] as const,
    );
  };
  /** Up over `n` frames and down over `n`, to `top`: 60 / 2n pulses a second. */
  const ramp = (n: number, top: number) => (f: number) => top * (1 - Math.abs((f % (2 * n)) - n) / n);
  const abrupt = await scan((f) => (Math.floor(f / 6) % 2 ? 0.3 : 0));
  expect(abrupt.max.general, 'abrupt, 5 a second').toBeGreaterThan(3);
  const ramped = await scan(ramp(6, 0.3)); // 0.05 a frame: no two frames in a row differ by 0.1
  expect(ramped.max.general, 'ramped over 6 frames, 5 a second').toBeGreaterThan(3);
  expect(ramped.over).toBe(ramped.windows);
  expect((await scan(ramp(6, 0.5), 'red')).max.red, 'saturated red, ramped, 5 a second').toBeGreaterThan(3);
  expect((await scan(ramp(15, 0.3))).over, '2 a second').toBe(0);
  expect((await scan(ramp(6, 0.08))).max.general, 'under 0.1').toBe(0);
  expect((await scan((f) => 0.7 * (f / 90))).max.general, 'one fade up').toBeLessThanOrEqual(1);
});

// AC-FE-46 (NFR-139, A-695): the harness with every New Year switch on (force=1) at phasestep=1, reduced motion off,
// 1280 x 720; 3,600 frames at the finish at a phase stepped by 1000/60 ms, each screenshotted and scanned in the page by
// NFR-109's rule, on the placed art (LAYER_DIR when set).
test('flash: 3,600 stepped frames at the finish: no 341 x 256 window has more than 3 general or red flashes in any 1 s', async ({ page }) => {
  const FRAMES = Number(process.env.FLASH_FRAMES ?? 3600);
  test.setTimeout(FRAMES * 400 + 120_000);
  const source = await routeLayers(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=newyear&force=1&phasestep=1');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await sceneryDrawn(page);
  await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
  const lines: string[] = [];
  let over = 0;
  let burstFrames = 0;
  for (const [name, center] of [['the finish (S5)', 0.99]] as const) {
    await page.evaluate(FLASH_SCAN);
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), center);
    const box = (await page.locator('#arena canvas').boundingBox())!;
    for (let f = 0; f < FRAMES; f++) {
      await page.evaluate((ms) => window.__arenaTest!.setPhase!(ms), (f * 1000) / 60);
      await waitFrames(page, 2);
      const png = await page.screenshot({ clip: box });
      await page.evaluate((b64) => (window as unknown as { __flash: { push(b: string): Promise<void> } }).__flash.push(b64), png.toString('base64'));
      burstFrames += (await page.evaluate(() => (window.__arenaTest!.trace() as { market: { fireworks: number } }).market.fireworks)) > 0 ? 1 : 0;
    }
    expect(burstFrames, 'bursts were drawn in the scanned frames').toBeGreaterThan(0);
    const r = await page.evaluate(() => (window as unknown as { __flash: { result(): FlashResult } }).__flash.result());
    expect(r.frames).toBe(FRAMES);
    over += r.over;
    lines.push(`| ${name} | ${center} | ${r.frames} | ${r.windows} | ${r.max.general} | ${r.max.red} | ${r.over} |`);
  }
  const dir = join(process.cwd(), 'docs/delivery/WI-20261223-02/perf');
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'flash-v2.md'),
    [
      ...opening(
        'Flash scan, the finish fireworks (AC-FE-46, NFR-139)',
        `flashes on screen at the finish under New Year, over ${FRAMES} frames.`,
        'at most 3 general and 3 red flashes in any 1 s in any window, so 0 windows over 3; bursts must be drawn in the frames.',
        `${over === 0 ? 'passed' : '**missed**'}: ${over} windows over 3, bursts drawn in ${burstFrames} of ${FRAMES} frames. One seed (7), one view.`,
      ),
      `Harness \`arena.html?theme=newyear&force=1&phasestep=1\` (every New Year switch on, fireworks and dusk included), layers and sheets from ${sourceText(source)}, reduced motion off, 1280 x 720; ${FRAMES} frames per view at a phase stepped by 1000/60 ms (A-695), each screenshotted and scanned in the page. A window is 341 x 256 px, every 32 px. A transition is a luminance change of at least 0.1 from the pixel's last extreme, over any number of frames, with the darker side below 0.8 (or a saturated-red change over 20). A flash is a pair of opposing transitions. A window's flashes in a 60-frame span: as many as at least 25% of its pixels each had, together or not, so the count can only be too high. Written by \`e2e/theme-newyear.spec.ts\` (\`flash\`).`,
      '',
      '| View | Centre | Frames | Windows | Max general flashes in 1 s | Max red flashes in 1 s | Windows over 3 |',
      '|---|---|---|---|---|---|---|',
      ...lines,
      '',
      `windows over 3: ${over}`,
      '',
    ].join('\n'),
  );
  expect(over).toBe(0);
});

// AC-FE-56 (FR-300, Q-210, A-850, A-851): the pack's overlap at 10% progress, 1920 x 1080, the camera on the leader,
// 200 runners, 60 s, seeds 1 to 3, under Normal and New Year: the share of drawn runners whose body box overlaps another
// drawn runner's by more than 50%, from the harness trace (drawn lanes and x) and the feet the arena uses (draw.ts).
test('pack: the overlap share at 10% progress under Normal and New Year, into perf/pack-overlap.md', async ({ page }) => {
  test.setTimeout(6 * 120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  const rows: { theme: string; seed: number; drawn: number; share: number; spanPx: number; spread: number }[] = [];
  for (const theme of ['normal', 'newyear'] as const) {
    for (const seed of [1, 2, 3]) {
      await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&theme=${theme}`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      if (theme === 'newyear') await sceneryDrawn(page);
      await page.waitForFunction(() => Math.max(...window.__arenaTest!.race().positions) >= 0.1, null, { timeout: 60_000, polling: 'raf' });
      // ten consecutive frames from 10% on, averaged
      const samples: { drawn: number; share: number; spanPx: number; spread: number }[] = [];
      for (let i = 0; i < 10; i++) {
        await waitFrames(page, 1);
        const t = await page.evaluate(() => ({ shown: (window.__arenaTest!.trace() as { shown: { lane: number; x: number; scale: number; footY: number }[] }).shown, positions: window.__arenaTest!.race().positions }));
        // measured from the feet the arena drew; draw.ts's own rule for the theme must agree (RV-cr-1-16)
        const boxes = t.shown.map((s) => figureBox(s.x, s.footY, s.scale));
        setLoweredTrack(theme === 'newyear');
        const rule = t.shown.map((s) => footY(s.lane, 720, 200));
        setLoweredTrack(false);
        expect(t.shown.map((s) => s.footY), `${theme} seed ${seed}: the drawn feet`).toEqual(rule);
        expect(rule).not.toEqual(theme === 'newyear' ? t.shown.map((s) => footY(s.lane, 720, 200)) : []);
        const packed = boxes.filter((b, i) => boxes.some((o, j) => j !== i && overlapShare(b, o) > 0.5)).length;
        const xs = t.shown.map((s) => s.x);
        samples.push({ drawn: boxes.length, share: boxes.length ? packed / boxes.length : 0, spanPx: Math.max(...xs) - Math.min(...xs), spread: Math.max(...t.positions) - Math.min(...t.positions) });
      }
      const mean = (k: keyof (typeof samples)[number]) => samples.reduce((a, s) => a + s[k], 0) / samples.length;
      rows.push({ theme, seed, drawn: mean('drawn'), share: mean('share'), spanPx: mean('spanPx'), spread: mean('spread') });
    }
  }
  const share = (theme: string, seed: number) => rows.find((r) => r.theme === theme && r.seed === seed)!.share;
  const ratio = [1, 2, 3].map((s) => share('newyear', s) / share('normal', s));
  const dir = join(process.cwd(), 'docs/delivery/WI-20261223-02/perf');
  mkdirSync(dir, { recursive: true });
  // a recorded decision (Virgo's quote) is kept when the figures are written again
  const before = existsSync(join(dir, 'pack-overlap.md')) ? readFileSync(join(dir, 'pack-overlap.md'), 'utf8') : '';
  const decision = before.includes('**Decision') ? `\n${before.slice(before.indexOf('**Decision')).trimEnd()}\n` : '';
  const pct = ratio.map((x) => (x * 100).toFixed(1));
  const figures = `${pct[0]}, ${pct[1]} and ${pct[2]}%`;
  // Virgo, 2026-12-25: "Accept for 30 Dec" for 91.8, 91.9 and 99.6%, and results within 1 point of them; worse goes back to him
  const accepted = [92.8, 92.9, 100.6].every((most, i) => Number(pct[i]) <= most);
  writeFileSync(
    join(dir, 'pack-overlap.md'),
    [
      ...opening(
        'Pack overlap at 10% progress (AC-FE-56, FR-300, Q-210)',
        'how many runners cover each other near the start, under New Year as a share of Normal.',
        'at most 90% of Normal on each seed (Q-210).',
        `${perSeed(Object.fromEntries(ratio.map((x, i) => [i + 1, x <= 0.9])))}: ${figures}. ${ratio.every((x) => x <= 0.9) ? 'The target is met.' : `**The 90% target is missed.** ${accepted ? 'Virgo accepted this: no seed is more than 1 point worse than the figures he saw (see Decision below).' : '**More than 1 point worse than the figures Virgo accepted: take it back to him.**'}`}`,
      ),
      `Written by \`e2e/theme-newyear.spec.ts\` (\`pack\`): the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader (no find); 10 consecutive frames from the first frame with the leader at 10% or more, averaged. Share: drawn runners whose body box (draw.ts figureBox at the feet the arena drew, from its trace) overlaps another drawn runner's by more than 50% of the smaller box. Span: the drawn runners' x range in stage px; spread: the whole field's position range.`,
      '',
      '| Theme | Seed | Drawn | Overlap share | Span (stage px) | Field spread |',
      '|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.theme} | ${r.seed} | ${r.drawn.toFixed(1)} | ${(r.share * 100).toFixed(1)}% | ${r.spanPx.toFixed(0)} | ${r.spread.toFixed(3)} |`),
      '',
      'A miss goes to Virgo, and nothing else changes to meet the target (A-850).',
      decision,
    ].join('\n'),
  );
  for (const r of rows) expect(r.drawn, `${r.theme} seed ${r.seed} drew runners`).toBeGreaterThan(10);
});

// AC-FE-48 (T-FE-57, FR-300, design spec 2.1 A-786, ruling N-16): under New Year the lead-change banner ends at or above
// stage y 160 whether or not the FinalStretch panel shows; under Normal it stays where it was (top 56).
test.describe('banner-place', () => {
  /** The banner's box in stage px. */
  const bannerBox = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector('.ar-stage')!.getBoundingClientRect();
      const b = document.querySelector('.ar-banner')!.getBoundingClientRect();
      const k = 720 / stage.height;
      return { top: (b.top - stage.top) * k, bottom: (b.bottom - stage.top) * k };
    });
  for (const [theme, day] of [['newyear', '2027-01-10'], ['normal', '2027-02-21']] as const) {
    test(`banner-place: ${theme}: the lead-change banner's place, in a race and in the final stretch`, async ({ page }) => {
      test.setTimeout(90_000);
      await openApp(page, { today: day, query: '?seed=3' });
      await toReady(page, names(8), 30);
      await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
      await expect(page.locator('.ar-banner')).toBeVisible({ timeout: 20_000 });
      const racing = await bannerBox(page);
      if (theme === 'newyear') {
        expect(racing.bottom).toBeLessThanOrEqual(160.5);
        expect(racing.top).toBeGreaterThan(116); // under the compact panel's place
      } else expect(racing.top).toBeCloseTo(56, 0);
      // in the final stretch a banner shows only on a lead change, so its CSS place is read: the same height, its top
      await flowIs(page, 'FinalStretch', 40_000);
      const top = await page.locator('.ar-banner').evaluate((b) => parseFloat(getComputedStyle(b).top));
      if (theme === 'newyear') expect(top + (racing.bottom - racing.top)).toBeLessThanOrEqual(160.5);
      else expect(top).toBeCloseTo(188, 0);
    });
  }
});

// AC-FE-48, T-FE-28's panel part (FR-278, FR-281, FR-300, design spec 2.1 A-785, A-767): under New Year the FinalStretch
// panel is one row, label then clock, top 52 to 116 stage px, a 2 px gold border, two blossom corners; it animates in
// over 300 ms (at rest under the still switch); under Normal it is as shipped.
test.describe('race-ui', () => {
  const panel = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector('.ar-stage')!.getBoundingClientRect();
      const k = 720 / stage.height;
      const p = document.querySelector('.stretch-panel') as HTMLElement;
      const box = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { top: (r.top - stage.top) * k, bottom: (r.bottom - stage.top) * k, left: (r.left - stage.left) * k, right: (r.right - stage.left) * k };
      };
      const cs = getComputedStyle(p);
      return {
        box: box(p),
        label: box(p.querySelector('.stretch-label')!),
        clock: box(p.querySelector('.stretch-clock')!),
        labelText: (p.querySelector('.stretch-label') as HTMLElement).innerText,
        border: `${cs.borderTopWidth} ${cs.borderTopColor}`,
        animation: `${cs.animationName} ${cs.animationDuration}`,
        corners: [getComputedStyle(p, '::before').content, getComputedStyle(p, '::after').content],
      };
    });
  test('race-ui: New Year panel one row, 52 to 116, gold border, corners, animate-in 300 ms; at rest with the still switch; Normal as shipped', async ({ page }) => {
    test.setTimeout(150_000);
    await openApp(page, { today: '2027-01-10', query: '?seed=3' });
    await toReady(page, names(8), 30);
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'FinalStretch', 40_000);
    // measured at rest: the 300 ms animate-in scales the box while it runs
    await page.locator('.stretch-panel').evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    const p = await panel(page);
    expect(p.labelText).toBe('NƯỚC RÚT');
    expect(p.box.top).toBeCloseTo(52, 0);
    expect(p.box.bottom).toBeLessThanOrEqual(116.5);
    expect(p.label.right).toBeLessThanOrEqual(p.clock.left); // one row: label, then the clock
    expect(Math.abs((p.label.top + p.label.bottom) / 2 - (p.clock.top + p.clock.bottom) / 2)).toBeLessThan(6);
    expect(p.border).toBe('2px rgb(244, 169, 58)');
    expect(p.corners).toEqual(['""', '""']);
    expect(p.animation).toBe('orn-panel-in 0.3s');
    await evidence(page, 'arena-newyear-final-stretch-panel-vi');
    // the still switch holds the panel at rest (FR-280)
    await skipWhenOffered(page);
    await flowIs(page, /Verification|Podium/, 30_000);
    await flowIs(page, 'Podium', 30_000);
    await buttonNamed(page, 'race_again').click();
    await flowIs(page, 'Ready', 10_000);
    await page.getByTestId('still-toggle').click();
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'FinalStretch', 40_000);
    expect((await panel(page)).animation).toBe('none 0s');
  });

  test('race-ui: under Normal the panel is as shipped (stacked, no border, no animation)', async ({ page }) => {
    test.setTimeout(90_000);
    await openApp(page, { today: '2027-02-21', query: '?seed=3' });
    await toReady(page, names(8), 30);
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'FinalStretch', 40_000);
    const p = await panel(page);
    expect(p.label.bottom).toBeLessThanOrEqual(p.clock.top + 1); // stacked
    expect(p.border.startsWith('0px')).toBe(true);
    expect(p.animation).toBe('none 0s');
    expect(p.corners).toEqual(['none', 'none']);
  });

  // T-FE-28's overlay part (AC-FE-48, design spec 2.1 "Race UI", A-787): the banner and the Top 10 restyle
  const uiBoxes = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector('.ar-stage')!.getBoundingClientRect();
      const k = 720 / stage.height;
      const box = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { top: (r.top - stage.top) * k, bottom: (r.bottom - stage.top) * k, left: (r.left - stage.left) * k, right: (r.right - stage.left) * k };
      };
      const b = document.querySelector('.ar-banner') as HTMLElement;
      const t = document.querySelector('.ar-board') as HTMLElement;
      const cs = (e: Element, pseudo?: string) => getComputedStyle(e, pseudo);
      return {
        banner: { ...box(b), font: cs(b).fontSize, border: `${cs(b).borderTopWidth} ${cs(b).borderTopColor}`, lines: Math.round(b.clientHeight / parseFloat(cs(b).lineHeight || '20')), overflow: b.scrollWidth > b.clientWidth },
        board: { ...box(t), border: `${cs(t).borderTopWidth} ${cs(t).borderTopColor}`, padBottom: cs(t).paddingBottom, corners: [cs(t, '::before').content, cs(t, '::after').content] },
        text: { banner: b.textContent, rows: [...t.querySelectorAll('.ar-row')].map((r) => (r as HTMLElement).innerText) },
      };
    });
  for (const [theme, day] of [['newyear', '2027-01-10'], ['normal', '2027-02-21']] as const) {
    test(`race-ui: ${theme}: the lead-change banner and the Top 10 (gold border, blossom corners under New Year; as shipped under Normal)`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 1920, height: 1080 });
      await openApp(page, { today: day, query: '?seed=3' });
      await toReady(page, names(12), 30);
      await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
      await expect(page.locator('.ar-banner')).toBeVisible({ timeout: 20_000 });
      await page.locator('.ar-banner').evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
      const u = await uiBoxes(page);
      if (theme === 'newyear') {
        expect(u.banner.font).toBe('18px');
        expect(u.banner.border).toBe('2px rgb(244, 169, 58)');
        expect(u.banner.top).toBeCloseTo(122, 0);
        expect(u.banner.bottom).toBeLessThanOrEqual(160);
        expect(u.board.border).toBe('2px rgb(244, 169, 58)');
        expect(u.board.padBottom).toBe('26px');
        expect(u.board.corners).toEqual(['""', '""']);
        await evidence(page, 'arena-newyear-banner-top10-vi');
      } else {
        expect(u.banner.font).toBe('20px');
        expect(u.board.border.startsWith('0px')).toBe(true);
        expect(u.board.corners).toEqual(['none', 'none']);
      }
      // the Top 10 keeps today's place and width (x 1053 to 1269, from y 56)
      expect(u.board.left).toBeCloseTo(1053, 0);
      expect(u.board.right).toBeCloseTo(1269, 0);
      expect(u.board.top).toBeCloseTo(56, 0);
      expect(u.text.rows.length).toBeGreaterThan(0);
      if (theme !== 'newyear') return;
      // a 40-code-point name fits the banner on one line, ending above y 160, at 1920 x 1080 and 375 x 812, EN and VI
      for (const [w, h] of [[1920, 1080], [375, 812]] as const) {
        await page.setViewportSize({ width: w, height: h });
        for (const tail of [' vươn lên dẫn đầu', ' takes the lead']) {
          await page.locator('.ar-banner').evaluate((b, t) => ((b as HTMLElement).hidden = false, (b.textContent = t)), `${LONG_NAME}${tail}`);
          const f = (await uiBoxes(page)).banner;
          expect(f.overflow, `${w}: ${tail}`).toBe(false);
          expect(f.bottom, `${w}: ${tail}`).toBeLessThanOrEqual(160);
        }
      }
    });
  }
});

// AC-FE-60 (NFR-154, Q-211): a plain New Year race on the app page, no routing, 200 runners, seeds 1 to 3: at least 195
// distinct roles dealt (read from the Reveal cards), no role on more than 2 runners, and each role's own New Year run strip
// answered ok with no role falling back to its Normal strips (RV-cr-1-15).
test.describe('distinct', () => {
  for (const seed of [1, 2, 3]) {
    test(`distinct: seed ${seed}: 195 roles dealt, at most 2 runners per role, 195 distinct New Year run strips, none from Normal`, async ({ page }) => {
      test.setTimeout(120_000);
      const runs = new Set<string>();
      const normal = new Set<string>();
      page.on('response', (r) => {
        const m = /\/art\/(sprites|themes\/newyear)\/([A-Z0-9]+)\/run\.webp$/.exec(new URL(r.url()).pathname);
        if (m && r.ok()) (m[1] === 'sprites' ? normal : runs).add(m[2]!);
      });
      await openApp(page, { today: '2027-01-10', query: `?seed=${seed}` });
      await expect(page.locator('#setup-theme')).toHaveValue('newyear');
      await page.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(names(200).join('\n'));
      await buttonNamed(page, 'deal').click();
      await expect(page.locator('#app')).toHaveAttribute('data-state', 'READY', { timeout: 15_000 });
      const roles = await page.locator('[data-screen=reveal] .card .role-name').allTextContents();
      expect(roles).toHaveLength(200);
      const counts = new Map<string, number>();
      for (const r of roles) counts.set(r, (counts.get(r) ?? 0) + 1);
      expect(counts.size).toBeGreaterThanOrEqual(195);
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);
      await expect(page.locator('#app')).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 60_000 });
      // the dealt roles, by the names on their cards, each draw from their own New Year strip
      const roster = (JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')) as { roles: { id: string; name_vi: string }[] }).roles;
      const dealt = roster.filter((r) => counts.has(r.name_vi)).map((r) => r.id);
      expect(dealt).toHaveLength(counts.size);
      expect(dealt.filter((id) => !runs.has(id)), 'dealt roles without a New Year run strip').toEqual([]);
      expect([...normal], 'roles that fell back to Normal strips').toEqual([]);
      expect(runs.size).toBe(195);
    });
  }
});

// Ruling V3-2: the leader's and the followed runner's tags carry data-leader and data-followed, in every theme.
test('tag-attrs: exactly one tag carries data-leader and one data-followed in a race; plain tags carry neither', async ({ page }) => {
  await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await page.waitForFunction(() => Math.max(...window.__arenaTest!.race().positions) >= 0.05, null, { timeout: 60_000 });
  await expect(page.locator('[data-testid=name-tag][data-leader]:not([hidden])')).toHaveCount(1);
  await expect(page.locator('[data-testid=name-tag][data-followed]:not([hidden])')).toHaveCount(1);
  expect(await page.locator('[data-testid=name-tag].plain[data-leader], [data-testid=name-tag].plain[data-followed]').count()).toBe(0);
});

// AC-FE-12 (FR-267, FR-285, FR-286; T-FE-14): the background gate pack in git-ignored art/work/newyear-bg-gate/, from the
// staged layers and sheets (LAYER_DIR; stand-ins without it, named in the README): stills per setting at 1920 x 1080 with
// 200 runners, tags and the race UI, EN and VI, with and without reduced motion; a 10 s capture of each animation with only
// that part on (harness force=1&only=…) and of the finish fireworks, recorded as video by Playwright at its own frame rate.
test.describe('gate', () => {
  const GATE = join(process.cwd(), 'art/work/newyear-bg-gate');
  test('gate: stills per setting, EN and VI, with and without reduced motion', async ({ page }) => {
    test.setTimeout(10 * 60_000);
    mkdirSync(GATE, { recursive: true });
    const source = await routeLayers(page);
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const lang of ['en', 'vi'] as const) {
      for (const reduced of [false, true]) {
        await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
        await page.goto(`arena.html?n=200&seed=4&clock=60&lang=${lang}&theme=newyear&force=1`);
        await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
        for (const [name, at] of [['s1', 0.1], ['s2', 0.3], ['s3', 0.5], ['s4', 0.7], ['s5', 0.9], ['finish', 0.995]] as const) {
          await page.waitForFunction((p) => Math.max(...window.__arenaTest!.race().positions) >= p, at, { timeout: 90_000, polling: 'raf' });
          await waitFrames(page, 2);
          await page.screenshot({ path: join(GATE, `${name}-${lang}${reduced ? '-reduced' : ''}.png`) });
        }
      }
    }
    // the compact FinalStretch panel and the banner on the app page, EN and VI
    for (const [lang, query] of [['vi', '?seed=3'], ['en', '?seed=5']] as const) {
      await openApp(page, { today: '2027-01-10', query });
      if (lang === 'en') await toReady(page, names(2), 30), await setLang(page, 'en'), await page.getByRole('button', { name: 'New race' }).click(), await flowIs(page, /Rules|Assembly/, 10_000);
      if ((await page.locator('#app').getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
      await toReady(page, names(200), 30);
      await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
      await flowIs(page, 'FinalStretch', 40_000);
      await page.locator('.stretch-panel').evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
      await page.screenshot({ path: join(GATE, `final-stretch-panel-${lang}.png`) });
    }
    writeFileSync(join(GATE, 'README.md'), `# Background gate pack (AC-FE-12)\n\nWritten by e2e/theme-newyear.spec.ts (\`gate\`) at ${execSync('git rev-parse --short HEAD').toString().trim()}. Layers and sheets: ${sourceText(source)}. Stills: the harness, 200 runners, every switch on (force=1), taken as the leader reaches each setting; final-stretch-panel-*.png from the app page. capture-*/: 10 s of one part at a time (only=<part>), video by Playwright (about 25 fps), plus a still.\n`);
  });

  test('gate: capture-ui-in: the FinalStretch panel animating in on the app page (CSS, uiIn)', async ({ browser }) => {
    test.setTimeout(3 * 60_000);
    const dir = join(GATE, 'capture-ui-in');
    mkdirSync(dir, { recursive: true });
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir, size: { width: 1920, height: 1080 } } });
    const page = await context.newPage();
    await routeLayers(page);
    await openApp(page, { today: '2027-01-10', query: '?seed=3' });
    await toReady(page, names(8), 30);
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'FinalStretch', 40_000);
    await page.waitForTimeout(3_000);
    await page.screenshot({ path: join(dir, 'still.png') });
    const video = page.video()!;
    await context.close();
    await video.saveAs(join(dir, 'capture.webm'));
    await video.delete();
  });

  const CAPTURES: [string, string, number | 'race' | 'burst'][] = [
    ['crowd', 'crowd', 0.1],
    ['lanterns', 'lanterns', 0.1],
    ['petals', 'petals', 0.1],
    ['sparkles', 'sparkles', 0.1],
    ['branches', 'branches', 0.1],
    ['awnings', 'awnings', 0.1],
    ['sun-clouds', 'sunClouds', 0.1],
    ['lion-dance', 'lionDance', 'race'],
    ['finish-burst', 'finishBurst', 'burst'],
    ['fireworks', 'fireworks', 0.99],
  ];
  for (const [name, key, how] of CAPTURES) {
    test(`gate: capture-${name}: 10 s with only ${key} on`, async ({ browser }) => {
      test.setTimeout(3 * 60_000);
      const dir = join(GATE, `capture-${name}`);
      mkdirSync(dir, { recursive: true });
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir, size: { width: 1920, height: 1080 } } });
      const page = await context.newPage();
      await routeLayers(page);
      const clock = how === 'burst' ? 30 : 60;
      await page.goto(`arena.html?n=${how === 'burst' ? 8 : 40}&seed=7&clock=${clock}&lang=vi&theme=newyear&force=1&only=${key}${typeof how === 'number' ? '&hold=1' : ''}`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      if (typeof how === 'number') {
        await page.evaluate((c) => window.__arenaTest!.viewAt(c), how);
        await page.waitForTimeout(10_000);
      } else if (how === 'race') {
        await expect.poll(async () => (await page.evaluate(() => (window.__arenaTest!.trace() as { market: { lion: unknown } }).market.lion)) !== null, { timeout: 30_000 }).toBe(true);
        await page.waitForTimeout(10_000);
      } else {
        await expect.poll(async () => (await page.evaluate(() => (window.__arenaTest!.trace() as { market: { burstFiredAtMs: number | null } }).market.burstFiredAtMs)) !== null, { timeout: 60_000 }).toBe(true);
        await page.waitForTimeout(2_000);
      }
      await page.screenshot({ path: join(dir, 'still.png') });
      const video = page.video()!;
      await context.close();
      await video.saveAs(join(dir, 'capture.webm'));
      await video.delete();
    });
  }
});

// AC-FE-13 (FR-224, FR-193, A-639): on version 13's shape the New Year entry greets: banner chips on the arch chips' row,
// the finish chip directly below FINISH (y 86.7 to 104.7) on ny.chip; the setup greeting line in ny.ivory, right edge at
// x 1248; EN and VI; never a theme word (wording null).
type NyGreeting = { which: 'b25' | 'b75' | 'finish'; box: { x: number; y: number; width: number; height: number }; boardOnScreen: boolean; clearOfPanels: boolean; hidden: boolean };
const nyGreetings = (page: Page) => page.evaluate(() => (window.__arenaTest!.trace() as unknown as { greetings: NyGreeting[] }).greetings);

test.describe('greeting', () => {
  test('greeting: banner and finish chips read "Happy New Year" / "Chúc Mừng Năm Mới" on ny.chip; the finish chip below FINISH', async ({ page }) => {
    await routeLayers(page);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('arena.html?n=40&seed=7&clock=60&lang=en&hold=1&theme=newyear');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    await sceneryDrawn(page);
    const chips = page.getByTestId('greeting-chip');
    for (const v of [0.25, 0.75]) {
      await page.evaluate((c) => window.__arenaTest!.viewAt(c), v);
      await waitFrames(page, 3);
      await expect(chips.filter({ visible: true })).toHaveText(['Happy New Year']);
      const g = await nyGreetings(page);
      expect(g.map((x) => x.which)).toEqual([v === 0.25 ? 'b25' : 'b75']);
      expect(g[0]!.box.y).toBeCloseTo(75, 0); // ARCH_TOP 74.67, as version 13
    }
    await page.evaluate(() => window.__arenaTest!.viewAt(0.99));
    await waitFrames(page, 3);
    const fin = (await nyGreetings(page)).find((x) => x.which === 'finish')!;
    expect(fin.box.y).toBe(95); // 2 px below the FINISH chip at ARCH_TOP 74.67 (18 px tall)
    expect(fin.hidden).toBe(false);
    expect(fin.box.height).toBe(18);
    const plate = await chips.filter({ visible: true }).first().evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(plate).toBe('rgb(142, 31, 42)'); // ny.chip #8E1F2A
    await expect(page.getByTestId('arch-chip-finish')).toHaveText('FINISH');
    await page.evaluate(() => window.__arenaTest!.setLang('vi'));
    await waitFrames(page, 3);
    for (const t of await chips.filter({ visible: true }).allTextContents()) expect(t).toBe('Chúc Mừng Năm Mới');
  });

  test('greeting: Setup under New Year shows the greeting line in ny.ivory with its right edge at x 1248 (VI), and the Tết title', async ({ page }) => {
    await openApp(page, { today: '2027-01-10' });
    const line = page.locator('[data-screen=setup]').getByTestId('greeting-line');
    await expect(line).toHaveText('Chúc Mừng Năm Mới');
    const m = await line.evaluate((e) => {
      const el = e as HTMLElement;
      const p = el.offsetParent as HTMLElement;
      return { color: getComputedStyle(el).color, right: el.offsetLeft + el.offsetWidth, parent: p.offsetWidth };
    });
    expect(m.color).toBe('rgb(255, 242, 213)');
    expect(m.parent).toBe(1280);
    expect(m.right).toBe(1248);
    // VI/EN sits in the race screen's top bar only (A-382); the EN chip text is checked in the arena case above
    await expect(page.locator('[data-screen=setup]').getByRole('heading', { level: 1 })).toHaveText('Thiết lập cuộc đua ngày Tết'); // WI-20261224-01 FR-334
    await evidence(page, 'setup-newyear-greeting-vi');
  });
});

// AC-FE-13 (NFR-96, A-612): version 13's greeting trace under New Year, 3 seeds, 200 runners, 60 s, sampled every 100 ms
// of RACING in the harness: 0 samples with a chip shown over an obstacle, each chip shown in ≥ 90% of its clear samples.
test('visibility: New Year greeting chips never show over an obstacle and show in ≥ 90% of samples clear of panels', async ({ page }) => {
  test.setTimeout(1_200_000);
  const source = await routeLayers(page);
  await routeRoleIndex(page);
  const meets = (a: NyGreeting['box'], b: NyGreeting['box']) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  const rows: string[] = [];
  const ok: Record<number, boolean> = {};
  let overlapsTotal = 0;
  for (const seed of [1, 2, 3]) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto(`arena.html?hold=1&n=200&clock=60&lang=en&theme=newyear&seed=${seed}`);
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    await sceneryDrawn(page);
    await page.evaluate(() => window.__arenaTest!.start!());
    while ((await page.evaluate(() => window.__arenaTest!.race().state)) !== 'RACING') await page.clock.runFor(100);
    const clear: Record<string, number> = { b25: 0, b75: 0, finish: 0 };
    const shown: Record<string, number> = { b25: 0, b75: 0, finish: 0 };
    let samples = 0;
    let overShown = 0;
    for (;;) {
      await page.clock.runFor(100);
      if ((await page.evaluate(() => window.__arenaTest!.race().state)) !== 'RACING') break;
      samples++;
      const greetings = await nyGreetings(page);
      const dom = await page.evaluate(() => {
        const root = document.querySelector('.arena-overlay')!.getBoundingClientRect();
        const k = 1280 / root.width;
        return [...document.querySelectorAll<HTMLElement>('.ar-tag:not(.ar-tag-probe), .ar-marker, .ar-arch-chip:not([data-testid=greeting-chip]), [data-testid=leaderboard-list], [data-testid=lead-banner]')]
          .filter((e) => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden')
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.width > 0)
          .map((r) => ({ x: (r.left - root.left) * k, y: (r.top - root.top) * k, width: r.width * k, height: r.height * k }));
      });
      for (const g of greetings) {
        if (!g.hidden && dom.some((o) => meets(g.box, o))) overShown++;
        if (g.boardOnScreen && g.clearOfPanels) {
          clear[g.which]!++;
          if (!g.hidden) shown[g.which]!++;
        }
      }
    }
    expect(samples, `seed ${seed}: RACING sampled`).toBeGreaterThan(300);
    overlapsTotal += overShown;
    ok[seed] = overShown === 0 && ['b25', 'b75', 'finish'].every((w) => shown[w]! / clear[w]! >= 0.9);
    for (const w of ['b25', 'b75', 'finish']) {
      expect(clear[w], `seed ${seed} ${w}: samples with the chip's board clear`).toBeGreaterThan(0); // RV-cr-1-17: no chip is no pass
      const share = shown[w]! / clear[w]!;
      rows.push(`| ${seed} | ${w} | ${samples} | ${clear[w]} | ${shown[w]} | ${(share * 100).toFixed(1)}% | ${overShown} |`);
      expect.soft(share, `seed ${seed} ${w}: ${shown[w]} of ${clear[w]}`).toBeGreaterThanOrEqual(0.9);
    }
    expect.soft(overShown, `seed ${seed}: samples with a chip shown over a DOM obstacle`).toBe(0);
  }
  const out = join(process.cwd(), 'docs/delivery/WI-20261223-02/perf');
  mkdirSync(out, { recursive: true });
  writeFileSync(
    join(out, 'greeting-visibility.md'),
    `${opening(
      'Greeting visibility under New Year (WI-20261223-02 AC-FE-13, NFR-96)',
      'whether the three "Happy New Year" chips show whenever they have room and never cover anything.',
      'on each seed, every chip shown in at least 90% of its clear samples, and 0 samples with a chip over an obstacle.',
      `${perSeed(ok)}; ${overlapsTotal} samples with a chip over an obstacle.`,
    ).join('\n')}\nWritten by \`e2e/theme-newyear.spec.ts\` (\`visibility\`): harness \`arena.html?n=200&clock=60&lang=en&theme=newyear&seed=<1..3>\` (${sourceText(source)}) at 1920 x 1080, Playwright's paused clock stepped 100 ms per sample through RACING (A-612), version 13's greeting trace. "Clear" counts samples where the chip's board is fully on the stage and its box meets no HTML panel; "shown" counts those where the chip was shown. The last column counts samples with a shown chip over a tag, marker or arch chip, the ranked list or the lead banner, read from the DOM.\n\n| Seed | Chip | RACING samples | Clear | Shown | Shown / clear | Shown over an obstacle (seed) |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nEvery chip had clear samples in every seed (the case fails otherwise).\n`,
  );
});

// AC-FE-14 (FR-232, FR-284, rulings G-01 to G-04): the CR-02 notice after the role index fails its 2 s retry, Try again
// as one read per press, and the one-line scenery notice; names box 170 / 110 / 130 / 85; never under Normal.
const namesHeight = (page: Page) => page.getByTestId('setup-names').evaluate((e) => getComputedStyle(e).height);
const indexRoute = async (page: Page, answer: () => 'fail' | 'ok' | Promise<'fail' | 'ok'>) => {
  let reads = 0;
  await page.route('**/art/themes/newyear/index.json', async (r) => {
    reads++;
    return (await answer()) === 'ok' ? r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }) : r.fulfill({ status: 404, body: '' });
  });
  return () => reads;
};

test.describe('cr02', () => {
  test('cr02: the index fails twice: the notice under the Theme row; Try again is one read, busy then back; success clears it and focuses the select', async ({ page }) => {
    await routeLayers(page);
    let answer: 'fail' | 'ok' = 'fail';
    let gate: Promise<void> | null = null;
    const reads = await indexRoute(page, async () => (gate && (await gate), answer));
    await openApp(page, { today: '2027-01-10' });
    const notice = page.getByTestId('theme-notice');
    const retry = page.getByTestId('theme-notice-retry');
    await expect(notice).toBeVisible({ timeout: 15_000 });
    expect(reads()).toBe(2); // the first read and one after 2 s
    await expect(notice).toHaveAttribute('role', 'alert');
    await expect(notice).toContainText('Không tải được hình chủ đề: nhân vật hiện dáng thường.');
    await expect(retry).toHaveText('Thử lại');
    expect(await namesHeight(page)).toBe('110px');
    expect(await notice.evaluate((n) => n.previousElementSibling === null && n.parentElement!.previousElementSibling!.classList.contains('theme-row'))).toBe(true);
    await evidence(page, 'setup-newyear-cr02-error-vi');

    let release!: () => void;
    gate = new Promise<void>((r) => (release = r));
    await retry.click();
    await expect(retry).toHaveText('Đang thử lại…');
    await expect(retry).toHaveAttribute('aria-disabled', 'true');
    await retry.dispatchEvent('click'); // a press while busy makes no read
    release();
    gate = null;
    await expect(retry).toHaveText('Thử lại');
    await expect(retry).toHaveAttribute('aria-disabled', 'false');
    expect(reads()).toBe(3);

    answer = 'ok';
    await retry.focus();
    await retry.press('Enter');
    await expect(notice).toHaveCount(0);
    expect(reads()).toBe(4);
    await expect(page.locator('#setup-theme')).toBeFocused();
    expect(await namesHeight(page)).toBe('170px');
  });

  /** Setup with the CR-02 notice, Try again pressed and its read held until `release`; V001 is then listed. */
  const heldRetry = async (page: Page) => {
    await routeLayers(page);
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    let reads = 0;
    await page.route('**/art/themes/newyear/index.json', async (r) => {
      if (++reads <= 2) return r.fulfill({ status: 404, body: '' });
      await gate;
      return r.fulfill({ status: 200, contentType: 'application/json', body: '["V001"]' });
    });
    await page.route('**/art/themes/newyear/V001/*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(`public/art/sprites/V001/${new URL(r.request().url()).pathname.split('/').pop()}`) }));
    await openApp(page, { today: '2027-01-10', query: '?seed=3' });
    await page.getByTestId('theme-notice-retry').click();
    await expect(page.locator('#app')).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 60_000 }); // the normal strips
    const strips: string[] = [];
    page.on('request', (r) => /\/(idle|run|victory|defeat)\.webp$/.test(r.url()) && strips.push(new URL(r.url()).pathname));
    return {
      strips,
      reads: () => reads,
      /** Lets the read answer; 2 s later no preload has started: the strips in memory are kept. */
      async answerHeld(where: string) {
        strips.length = 0;
        const answered = page.waitForResponse('**/art/themes/newyear/index.json');
        release();
        await answered;
        await page.waitForTimeout(2_000);
        await expect(page.locator('#app'), where).toHaveAttribute('data-strips-ready', 'newyear');
        expect(strips, where).toEqual([]);
      },
      /** New race: Setup, with the theme's strips loading and no notice. */
      async newRace() {
        strips.length = 0;
        await buttonNamed(page, 'new_race').click();
        await flowIs(page, /Rules|Assembly/, 10_000);
        await expect.poll(() => strips.filter((u) => u.includes('/themes/newyear/V001/')).length, { timeout: 20_000 }).toBeGreaterThan(0);
        await expect(page.getByTestId('theme-notice')).toHaveCount(0);
        expect(reads).toBe(3);
      },
    };
  };

  test('cr02: a Try again that succeeds on Reveal keeps the strips of the dealt race; New race takes the theme art (RV-fe-2-01)', async ({ page }) => {
    test.setTimeout(120_000);
    const held = await heldRetry(page);
    await toReveal(page, names(8), 30);
    await held.answerHeld('on Reveal');
    await toLineButton(page).click();
    await flowIs(page, 'Ready', 10_000);
    await held.newRace();
  });

  test('cr02: a Try again that succeeds in the race leaves the strips alone, and so does Race again; New race takes the theme art (RV-fe-1-04, RV-fe-2-01)', async ({ page }) => {
    test.setTimeout(150_000);
    const held = await heldRetry(page);
    await toReady(page, names(8), 30);
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'Racing', 10_000);
    await held.answerHeld('in the race');
    await skipWhenOffered(page);
    await flowIs(page, 'Podium', 40_000);
    held.strips.length = 0; // the podium reads its own three
    await buttonNamed(page, 'race_again').click();
    await flowIs(page, 'Ready', 10_000);
    await page.waitForTimeout(2_000);
    await expect(page.locator('#app'), 'Race again').toHaveAttribute('data-strips-ready', 'newyear');
    expect(held.strips, 'Race again').toEqual([]);
    await held.newRace();
  });

  test('cr02: never under Normal; a pick of Normal clears the notice', async ({ page }) => {
    await routeLayers(page);
    await indexRoute(page, () => 'fail');
    await openApp(page, { today: '2027-01-10' });
    await expect(page.getByTestId('theme-notice')).toBeVisible({ timeout: 15_000 });
    await page.locator('#setup-theme').selectOption('normal');
    await expect(page.getByTestId('theme-notice')).toHaveCount(0);
    await page.waitForTimeout(3_000);
    await expect(page.getByTestId('theme-notice')).toHaveCount(0);
    await expect(page.getByTestId('scenery-notice')).toHaveCount(0);
    expect(await namesHeight(page)).toBe('170px');
  });
});

test.describe('scenery-notice', () => {
  test('scenery-notice: a layer that fails its retry shows the one-line notice under the Theme row (130 px names box; 85 with CR-02)', async ({ page }) => {
    await routeLayers(page);
    await page.route('**/art/themes/newyear/bg/s1/mid.webp', (r) => r.fulfill({ status: 404, body: '' }));
    let answer: 'fail' | 'ok' = 'ok';
    await indexRoute(page, () => answer);
    await openApp(page, { today: '2027-01-10' });
    const line = page.getByTestId('scenery-notice');
    await expect(line).toBeVisible({ timeout: 15_000 });
    await expect(line).toHaveAttribute('role', 'alert');
    await expect(line).toHaveText('Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay.');
    await expect(line.locator('button')).toHaveCount(0);
    expect(await namesHeight(page)).toBe('130px');
    expect((await line.boundingBox())!.height).toBeGreaterThan(0);
    await evidence(page, 'setup-newyear-scenery-notice-vi');

    answer = 'fail';
    await openApp(page, { today: '2027-01-10' });
    await expect(page.getByTestId('theme-notice')).toBeVisible({ timeout: 15_000 });
    await expect(line).toBeVisible({ timeout: 15_000 });
    expect(await page.locator('.theme-notices > *').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid))).toEqual(['theme-notice', 'scenery-notice']);
    expect(await namesHeight(page)).toBe('85px');
    // RV-ux-1-04: Deal and its 5 px focus ring end inside the form, with no scrolling
    const cut = await page.locator('.setup-form').evaluate((f) => f.getBoundingClientRect().bottom - f.querySelector('.deal-row .btn-primary')!.getBoundingClientRect().bottom);
    expect(cut, 'room under Deal').toBeGreaterThanOrEqual(5);
    await evidence(page, 'setup-newyear-both-notices-vi');
  });
});

// AC-FE-49 (T-FE-29, FR-286, A-783): the podium winner plays `celebrate` where it plays victory today, for a role listed in
// the theme folder's celebrate.json; the art is FE/art's, so the list and the strip are routed.
test.describe('celebrate', () => {
  const strip = png(1024, 128, (x) => [200, 30 * ((x / 128) | 0), 40, 255]);
  /** Routes the list and the strips; returns the celebrate requests. `hold` delays the strip. */
  const routeCelebrate = async (page: Page, list: unknown, o: { status?: number; hold?: Promise<void> } = {}) => {
    const asked: string[] = [];
    page.on('request', (r) => {
      if (/celebrate\.(json|webp)$/.test(r.url())) asked.push(r.url().split('/').slice(-2).join('/'));
    });
    await routeLayers(page);
    await page.route('**/art/themes/newyear/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.route('**/celebrate.json', (r) => (list === null ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(list) })));
    await page.route('**/celebrate.webp', async (r) => {
      await o.hold;
      return o.status ? r.fulfill({ status: o.status, body: '' }) : r.fulfill({ status: 200, contentType: 'image/png', body: strip });
    });
    return asked;
  };
  const roles = (JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')) as { roles: { id: string }[] }).roles.map((r) => r.id);
  const pose = (page: Page) => page.getByTestId('victory-pose');
  const toPodium = async (page: Page, today: string) => {
    await openApp(page, { today, query: '?seed=3' });
    await toReady(page, names(8), 30);
    await raceToPodium(page);
  };

  test('celebrate: a listed winner plays victory until its strip is ready, then celebrate from frame 0; at most 3 requests, and so do places 2 and 3', async ({ page }) => {
    let release!: () => void;
    const asked = await routeCelebrate(page, roles, { hold: new Promise<void>((r) => (release = r)) });
    await toPodium(page, '2027-01-10');
    await expect(pose(page)).toHaveAttribute('data-source', 'role');
    await expect(pose(page)).toHaveAttribute('data-clip', 'victory');
    release();
    await expect(pose(page)).toHaveAttribute('data-clip', 'celebrate');
    await expect(pose(page)).toHaveAttribute('data-frame', /[1-7]/); // it animates
    // the clip is named when its strip is ready and drawn on the next frame, so the pixel is polled
    await expect.poll(() => pose(page).evaluate((c) => [...(c as HTMLCanvasElement).getContext('2d')!.getImageData(128, 128, 1, 1).data].filter((_, i) => i !== 1))).toEqual([200, 40, 255]);
    // WI-20261224-01 FR-413: second and third celebrate on the stand too
    await expect.poll(() => page.locator('[data-screen=podium] canvas[data-clip]').evaluateAll((cs) => cs.map((c) => (c as HTMLElement).dataset.clip).sort())).toEqual(['celebrate', 'celebrate', 'celebrate']);
    expect(asked.filter((a) => a.endsWith('.webp')).length).toBeLessThanOrEqual(3);
    expect(asked.filter((a) => a.endsWith('.json'))).toHaveLength(1);
    await evidence(page, 'podium-newyear-celebrate-vi');
  });

  for (const [what, list, status] of [['the strip fails', roles, 404], ['the role is not listed', [], undefined], ['celebrate.json is missing', null, undefined]] as const) {
    test(`celebrate: ${what}: victory stays, no notice`, async ({ page }) => {
      const asked = await routeCelebrate(page, list, { status });
      await toPodium(page, '2027-01-10');
      await expect(pose(page)).toHaveAttribute('data-source', 'role');
      await page.waitForTimeout(1_000);
      await expect(pose(page)).toHaveAttribute('data-clip', 'victory');
      // one try for each of the three places; second and third then stand idle, or play victory when not listed
      expect(asked.filter((a) => a.endsWith('.webp')).length).toBe(status ? 3 : 0);
      for (const place of [2, 3]) await expect(page.getByTestId(`idle-pose-${place}`)).toHaveAttribute('data-clip', status ? 'idle' : 'victory');
      await expect(page.getByTestId('theme-notice')).toHaveCount(0);
    });
  }

  for (const [theme, today] of [['Normal', '2027-02-21'], ['Christmas', '2026-12-20']] as const) {
    test(`celebrate: under ${theme} the podium plays victory and nothing asks for celebrate`, async ({ page }) => {
      const asked = await routeCelebrate(page, roles);
      await toPodium(page, today);
      await expect(pose(page)).toHaveAttribute('data-source', 'role');
      await expect(pose(page)).toHaveAttribute('data-clip', 'victory');
      expect(asked).toEqual([]);
    });
  }
});

// AC-FE-15 (T-FE-15, NFR-100, NFR-101): under Normal and Christmas there is no still toggle and nothing asks for New
// Year's layers, sheets or lists. This alone is not AC-FE-15's merge check: the
// pictures are compared by theme-records, theme-landscape and theme-screens.spec.ts (records/budget-base.md).
for (const [theme, today] of [['normal', '2027-02-21'], ['christmas', '2026-12-20']] as const) {
  test(`unchanged: under ${theme} no still toggle and no bg/, anim/ or celebrate request from load to the race`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => asked.push(new URL(r.url()).pathname));
    await openApp(page, { today, query: '?seed=3' });
    await toReady(page, names(8), 30);
    await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', theme);
    await page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ }).click();
    await flowIs(page, 'Racing', 10_000);
    await expect(page.getByTestId('still-toggle')).toBeHidden();
    expect(asked.length).toBeGreaterThan(100);
    expect(asked.filter((u) => /\/(bg|anim)\/|celebrate|themes\/newyear/.test(u))).toEqual([]);
  });
}

// AC-FE-18 (T-FE-15, NFR-104, NFR-17, NFR-132): the New Year loads at 50 Mbps, on the placed art when this checkout has it
// (the art branches merged in), else on the stand-ins, whose routed answers skip the network throttle.
test.describe('loads', () => {
  const PLACED = existsSync('public/art/themes/newyear/bg/index.json') && existsSync('public/art/themes/newyear/index.json');
  const ready = async (page: Page) => {
    if (!PLACED) {
      await routeLayers(page);
      await page.route('**/art/themes/newyear/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    }
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: 50e6 / 8, uploadThroughput: 20e6 / 8 });
  };

  test('loads: a pick of New Year asks at most 780 strips plus 4 per fallback role and every bg/ and anim/ file within 10 s; a pick of Normal then asks only art/sprites', async ({ page }) => {
    test.setTimeout(120_000);
    await openApp(page, { today: '2027-02-21' });
    await expect(page.locator('#app')).toHaveAttribute('data-strips-ready', 'normal', { timeout: 60_000 });
    await ready(page);
    const strips: string[] = [];
    const scene = new Map<string, number | null>();
    let t0 = 0;
    page.on('request', (r) => {
      const u = new URL(r.url()).pathname;
      if (/\/(idle|run|victory|defeat)\.webp$/.test(u)) strips.push(u);
      else if (/newyear\/(bg|anim)\//.test(u)) scene.set(u.split('/newyear/')[1]!, null);
    });
    page.on('requestfinished', (r) => {
      const u = new URL(r.url()).pathname.split('/newyear/')[1];
      if (u && scene.has(u)) scene.set(u, Date.now() - t0);
    });
    t0 = Date.now();
    await page.locator('#setup-theme').selectOption('newyear');
    await expect(page.locator('#app')).toHaveAttribute('data-strips-ready', 'newyear', { timeout: 20_000 });
    const stripsMs = Date.now() - t0;
    await expect.poll(() => scene.size > 6 && [...scene.values()].every((v) => v !== null), { timeout: 10_000 }).toBe(true);
    const sceneMs = Math.max(...[...scene.values()].map((v) => v!));
    const fallback = new Set(strips.filter((u) => u.includes('/sprites/')).map((u) => u.split('/').at(-2))).size;
    console.log(`AC-FE-18 (${PLACED ? 'placed art' : 'stand-ins'}): ${strips.length} strip requests, ${fallback} roles on normal strips, strips ready ${stripsMs} ms, ${scene.size} bg/ and anim/ files in ${sceneMs} ms after the pick`);
    expect(strips.length).toBeLessThanOrEqual(780 + 4 * fallback);
    if (PLACED) {
      const root = 'public/art/themes/newyear';
      const settings = JSON.parse(readFileSync(`${root}/bg/index.json`, 'utf8')) as string[];
      const want = [
        ...settings.flatMap((s) => readdirSync(`${root}/bg/${s}`).filter((f) => f.endsWith('.webp') || f === 'anchors.json').map((f) => `bg/${s}/${f}`)),
        ...(Object.values(JSON.parse(readFileSync(`${root}/anim/parts.json`, 'utf8')) as Record<string, unknown>).flat() as string[]).map((f) => `anim/${f}`),
      ];
      expect([...scene.keys()]).toEqual(expect.arrayContaining(want));
      expect(fallback).toBe(0);
    }
    expect(sceneMs).toBeLessThanOrEqual(10_000);
    strips.length = 0;
    scene.clear();
    await page.locator('#setup-theme').selectOption('normal');
    await expect(page.locator('#app')).toHaveAttribute('data-strips-ready', 'normal', { timeout: 20_000 });
    expect(strips.length).toBe(780);
    expect(strips.every((u) => u.includes('/art/sprites/'))).toBe(true);
    expect([...scene.keys()]).toEqual([]);
  });

  test('loads: the animation sheets and the S1 and S2 layers are decoded within 10 s of the pick at 50 Mbps (harness trace)', async ({ page }) => {
    await ready(page);
    await page.addInitScript(() => {
      // the pick in the harness is the layer loader's first request
      const real = window.fetch;
      window.fetch = (...a) => {
        if (String(a[0]).includes('/bg/index.json')) (window as unknown as { pickAt: number }).pickAt ??= performance.now();
        return real(...a);
      };
    });
    await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=newyear');
    await page.waitForFunction(
      () => {
        const t = window.__arenaTest?.trace() as unknown as { layers?: Record<string, { decoded: boolean }> } | undefined;
        return !!t?.layers?.s1?.decoded && !!t.layers.s2?.decoded;
      },
      null,
      { timeout: 30_000 },
    );
    const ms = await page.evaluate(() => performance.now() - (window as unknown as { pickAt: number }).pickAt);
    console.log(`AC-FE-18 (${PLACED ? 'placed art' : 'stand-ins'}): S1, S2 decoded at most ${Math.round(ms)} ms after the pick`);
    expect(ms).toBeLessThanOrEqual(10_000);
  });
});

// AC-FE-57 (T-FE-51, FR-301, FR-52, NFR-151): the New Year tag rule sampled every frame from GO to 5 s after the leader
// passes 10%, 200 runners, the AC-FE-56 runs; the share of drawn runners with a visible tag at 10% beside Normal's.
type TraceTag = { lane: number; x: number; y: number; w: number; h: number; kind: string; hidden: boolean; nudge?: number };
test('tags: 0 overlapping visible tags, holds of 500 ms, key tags always shown, at least the share of tags of Normal, into perf/tag-rule.md', async ({ page }) => {
  test.setTimeout(6 * 120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await routeLayers(page);
  const share: Record<string, number> = {};
  const ok: Record<number, boolean> = {};
  const rows: string[] = [];
  for (const theme of ['normal', 'newyear'] as const) {
    for (const seed of [1, 2, 3]) {
      await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=vi&theme=${theme}`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      if (theme === 'newyear') await sceneryDrawn(page);
      const got = await page.evaluate(async () => {
        const T = window.__arenaTest!;
        const frames: { now: number; tags: TraceTag[] }[] = [];
        const at10: number[] = [];
        let since: number | null = null;
        for (;;) {
          const now = await new Promise<number>((r) => requestAnimationFrame(r));
          const race = T.race();
          if (race.state !== 'RACING') {
            if (frames.length) break;
            continue;
          }
          const t = T.trace() as unknown as { at: number; tags: TraceTag[]; shown: unknown[] };
          if (frames.at(-1)?.now === t.at) continue; // no new arena frame
          frames.push({ now: t.at, // the arena's own frame time, the clock the rule holds by
            tags: t.tags.map(({ lane, x, y, w, h, kind, hidden, nudge }) => ({ lane, x: Math.round(x), y: Math.round(y), w, h, kind, hidden, nudge })) });
          if (Math.max(...race.positions) >= 0.1) {
            since ??= now;
            if (at10.length < 10) at10.push(t.tags.filter((g) => !g.hidden).length / t.shown.length);
            if (now - since > 5_000) break;
          }
        }
        return { frames, share: at10.reduce((a, b) => a + b, 0) / at10.length };
      });
      share[`${theme}${seed}`] = got.share;
      if (theme === 'normal') continue;
      const hit = (a: TraceTag, b: TraceTag, dy = 0) => a.x < b.x + b.w && b.x < a.x + a.w && a.y + dy < b.y + b.h && b.y < a.y + dy + a.h;
      let overlaps = 0;
      let keyMissing = 0;
      let early = 0;
      let unclear = 0;
      let short = 0;
      let reshows = 0;
      let nudges = 0;
      const lanes = new Map<number, { hidden: boolean; dy: number; since: number; seen: number; clear: boolean[]; started: boolean }>();
      got.frames.forEach(({ now, tags }, i) => {
        const vis = tags.filter((t) => !t.hidden);
        vis.forEach((a, j) => vis.slice(j + 1).forEach((b) => {
          if (hit(a, b) && (a.kind === 'plain' || b.kind === 'plain')) overlaps++;
        }));
        if (tags.some((t) => t.kind !== 'plain' && t.hidden)) keyMissing++;
        tags.forEach((t, k) => {
          if (t.kind !== 'plain') return void lanes.delete(t.lane);
          const dy = t.nudge ?? 0;
          const was = lanes.get(t.lane);
          // clear at some allowed offset of the higher-ranked visible tags this frame
          const higher = tags.slice(0, k).filter((h) => !h.hidden);
          const clear = !t.hidden || Array.from({ length: 17 }, (_, d) => d - 8).some((d) => !higher.some((h) => hit(t, h, d)));
          const fresh = !was || was.seen !== i - 1;
          if (!fresh && was.hidden && !t.hidden) {
            reshows++;
            if (now - was.since < 500) early++;
            if (was.clear.slice(-20).some((c) => !c)) unclear++;
          }
          if (!fresh && !was.hidden && was.dy !== 0 && dy !== was.dy && !t.hidden && was.started && now - was.since < 500) short++;
          const same = !fresh && was.hidden === t.hidden && was.dy === dy;
          if (dy !== 0 && !same) nudges++;
          lanes.set(t.lane, { hidden: t.hidden, dy, since: same ? was.since : now, seen: i, started: same ? was.started : !fresh, // a nudge's start is known only if the lane was there the frame before
            clear: same && t.hidden ? [...was.clear.slice(-40), clear] : [clear] });
        });
      });
      rows.push(`| ${seed} | ${got.frames.length} | ${overlaps} | ${keyMissing} | ${nudges} | ${short} | ${reshows} | ${early} | ${unclear} | ${(share[`normal${seed}`]! * 100).toFixed(1)}% | ${(got.share * 100).toFixed(1)}% |`);
      ok[seed] = overlaps + keyMissing + short + early + unclear === 0 && got.share >= share[`normal${seed}`]!;
      expect(got.frames.length, `seed ${seed}: frames sampled`).toBeGreaterThan(100);
      expect.soft([overlaps, keyMissing, short, early, unclear], `seed ${seed}: overlaps, key tags hidden, short nudges, early re-shows, re-shows without a clear spot`).toEqual([0, 0, 0, 0, 0]);
      expect.soft(got.share, `seed ${seed}: share of drawn runners with a visible tag at 10%`).toBeGreaterThanOrEqual(share[`normal${seed}`]!);
    }
  }
  writeFileSync(
    join(process.cwd(), 'docs/delivery/WI-20261223-02/perf/tag-rule.md'),
    `${opening(
      'The New Year tag rule (AC-FE-57, FR-301)',
      'whether name tags stay readable in the packed start: no overlaps, no flicker, and no fewer names than under Normal.',
      'on each seed, 0 in the five columns Overlaps, Key tag hidden, Nudges under 500 ms, Re-shows under 500 ms and Re-shows without a clear spot, and a New Year tag share at least equal to Normal\'s. The counts of nudges and re-shows have no limit.',
      `${perSeed(ok)}.`,
    ).join('\n')}\nWritten by \`e2e/theme-newyear.spec.ts\` (\`tags\`): the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader, every animation frame from GO to 5 s after the leader passes 10%. Overlaps count pairs of visible tags with at least one plain tag, at the whole stage px the overlay draws. Tag share: drawn runners with a visible tag, 10 frames from 10% on, averaged.\n\n| Seed | Frames | Overlaps | Key tag hidden | Nudges | Nudges under 500 ms (not ended by a hide) | Re-shows | Re-shows under 500 ms | Re-shows without a clear spot | Tag share, Normal | Tag share, New Year |\n|---|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`,
  );
});
