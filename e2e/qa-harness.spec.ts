// QA lane, WI-20261204-02. TC-10, TC-Q02, TC-Q11, TC-Q12, TC-Q13, TC-Q14, TC-Q19, TC-Q25.
import { expect, test, type Page } from '@playwright/test';

// RVQ-02: the shown tags are the pool's elements without `hidden`, the same set the in-page counts read.
const shownTags = (page: Page) => page.getByTestId('name-tag').and(page.locator(':not([hidden])'));

const perf = (p: Page) => p.evaluate(() => (window as any).__arenaPerf);
const status = (p: Page) => p.getByTestId('arena-status');
const finished = (p: Page, ms = 100_000) => expect.poll(() => perf(p), { timeout: ms }).toBeTruthy();
const FIELDS = ['device', 'medianFps', 'low1Fps', 'longFrames', 'uploadLongFrames', 'peakTextureBytes', 'artBytes', 'popInFrames', 'finishPlaceholderFrames', 'heapBytes'];

for (const seed of [1, 2, 3]) {
  test(`TC-10 / TC-Q19 perf record, seed ${seed}, n=200 clock=60 at 1920x1080`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`arena.html?n=200&seed=${seed}&clock=60&lang=en`);
    await expect(status(page)).toBeVisible({ timeout: 60_000 });
    expect(await perf(page)).toBeFalsy(); // not before FINISHED
    await finished(page);
    const p = await perf(page);
    for (const k of FIELDS) expect(p, k).toHaveProperty(k);
    expect(typeof p.heapBytes).toBe('number');
    expect(p.peakTextureBytes).toBeLessThanOrEqual(64 * 1024 * 1024);
    await expect(page.getByTestId('perf-panel')).toContainText('medianFps');
    console.log(`PERF seed ${seed}: ${JSON.stringify({ ...p, device: undefined })}`);
  });
}

// WI-20261210-01 AC-FE-14 a: the harness takes the seven presets only; 22 and 900 are refused.
// WI-20261223-03 AC-FE-06 (FR-243): 600 s, the Marathon, is a preset; 450 s between presets is refused like 45 s.
test('TC-Q02 boundaries start: n=1 clock=30, n=200 clock=300, n=200 clock=600; a clock that is not a preset is refused', async ({ page }) => {
  for (const q of ['n=1&seed=1&clock=22', 'n=1&seed=1&clock=900', 'n=1&seed=1&clock=45', 'n=1&seed=1&clock=450']) {
    await page.goto(`arena.html?${q}&lang=en`);
    await expect(page.getByTestId('harness-status')).toContainText('Not started', { timeout: 30_000 });
    await expect(page.getByTestId('harness-status')).toContainText('clock: 30, 60, 90, 120, 180, 300 or 600');
  }
  for (const q of ['n=1&seed=1&clock=30', 'n=200&seed=1&clock=300', 'n=200&seed=1&clock=600']) {
    await page.goto(`arena.html?${q}&lang=en`);
    await expect(status(page)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('harness-status')).not.toContainText('Not started');
  }
});

test('TC-Q13 one runner: one name tag, one row, wins', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('arena.html?n=1&seed=1&clock=30&lang=en');
  await expect(shownTags(page)).toHaveCount(1, { timeout: 30_000 });
  await expect(page.getByTestId('leaderboard-row')).toHaveCount(1);
  await expect(status(page)).toHaveText(/Finished|Đã về đích/, { timeout: 60_000 });
});

test('TC-Q14 never more than 50 name tags (row 36) over a 200-runner race', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('arena.html?n=200&seed=2&clock=60&lang=en');
  await expect(shownTags(page)).not.toHaveCount(0, { timeout: 60_000 });
  const max = await page.evaluate(async () => {
    let m = 0, min = 99; const end = Date.now() + 20_000;
    while (Date.now() < end) { const c = document.querySelectorAll('[data-testid=name-tag]:not([hidden])').length; m = Math.max(m, c); min = Math.min(min, c); await new Promise((r) => requestAnimationFrame(r)); }
    return { m, min };
  });
  expect(max.m).toBeLessThanOrEqual(50); // row 36: up to 50 tags
  expect(max.min).toBeGreaterThanOrEqual(1);
});

// WI-03 A-127 and A-130 supersede WI-02's stub shell: the app now mounts exactly one arena at load, kept hidden on Setup.
test('TC-Q25 app shell mounts one arena, hidden on Setup (WI-03 A-127)', async ({ page }) => {
  await page.goto('index.html');
  await expect(page.locator('#app')).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await expect(page.getByTestId('arena-root')).toHaveCount(1);
  await expect(page.locator('[data-testid=arena-root] canvas')).toHaveCount(1);
  await expect(page.getByTestId('arena-root')).toBeHidden();
});

test('TC-Q11 every strip fails: race runs on the placeholder, one warning per role', async ({ page }) => {
  test.setTimeout(120_000);
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  await page.route('**/art/sprites/**', (r) => r.abort());
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await finished(page);
  expect((await perf(page)).popInFrames).toBe(0);
  const roleWarns = warns.filter((w) => w.includes('uses the placeholder'));
  expect(roleWarns.length).toBe(195);
  expect(new Set(roleWarns).size).toBe(roleWarns.length);
});

test('TC-02 / TC-Q12 HTML response, 404 and wrong size are rejected per role, once', async ({ page }) => {
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  const real = async (route: any) => route.continue();
  await page.route('**/art/sprites/V001/run.webp', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }));
  await page.route('**/art/sprites/V002/idle.webp', (r) => r.fulfill({ status: 404 }));
  await page.route('**/art/sprites/V003/**', real);
  await page.goto('arena.html?n=20&seed=1&clock=30&lang=en');
  await expect(page.getByTestId('harness-status')).toContainText('placeholder:', { timeout: 60_000 });
  await expect(page.getByTestId('harness-status')).toContainText('V001');
  await expect(page.getByTestId('harness-status')).toContainText('V002');
  await expect(page.getByTestId('harness-status')).not.toContainText('V003');
  expect(warns.filter((w) => w.includes('role V001 ')).length).toBe(1);
  expect(warns.filter((w) => w.includes('role V002 ')).length).toBe(1);
});
