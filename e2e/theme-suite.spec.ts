// WI-20261223-01 the Christmas full suite in the arena: greeting chips (AC-FE-06), reduced motion (AC-FE-10), the arena
// half of the gate pack (AC-FE-21), greeting visibility in the harness (AC-FE-14 b, A-612) and the app-only panels
// (AC-FE-14 c). On-cases skip when their part ships switched off (Brief §5 task rules); off-cases use ?parts= (A-614).
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { themeById } from '../src/styles/themes';
import { names, openApp, startButton, toReady } from './app-helpers';
import { waitFrames } from './helpers';
import { captureView, distinctColours, openScene, sha256, VIEWS } from './scene-hash';

const PARTS = themeById('christmas')!.parts;
type Box = { x: number; y: number; width: number; height: number };
type Greeting = { which: 'b25' | 'b75' | 'finish'; box: Box; boardOnScreen: boolean; clearOfPanels: boolean; hidden: boolean };
type XTrace = { sleigh: Box | null; greetings: Greeting[] };
const xtrace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as XTrace);
const chips = (page: Page) => page.getByTestId('greeting-chip');
const meets = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The harness on the start line under a paused clock, so elapsed race time is stepped by the test. */
async function openHeld(page: Page, query: string, reduced = false): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`arena.html?hold=1&${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}

async function runToElapsed(page: Page, ms: number, clockSeconds: number): Promise<void> {
  if ((await page.evaluate(() => window.__arenaTest!.race().state)) === 'READY') await page.evaluate(() => window.__arenaTest!.start!());
  for (;;) {
    const r = await page.evaluate(() => window.__arenaTest!.race());
    if (!['RACING', 'READY', 'START_COUNTDOWN'].includes(r.state)) throw new Error(`left RACING at ${r.state}`);
    if (r.state === 'RACING' && clockSeconds * 1000 - r.remainingMs >= ms) break;
    await page.clock.runFor(100);
  }
  await page.clock.runFor(50);
}

test.describe('greeting (AC-FE-06)', () => {
  test.skip(!PARTS.greeting, 'shipped off');

  test('greeting: banner and finish chips read the greeting in the interface language; FINISH unchanged; off leaves none', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('arena.html?n=40&seed=7&clock=60&lang=en&hold=1&theme=christmas');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    for (const v of [0.25, 0.75]) {
      await page.evaluate((c) => window.__arenaTest!.viewAt(c), v);
      await waitFrames(page, 3);
      await expect(chips(page).filter({ visible: true })).toHaveText(['Merry Christmas']);
      const g = (await xtrace(page)).greetings;
      expect(g.map((x) => x.which)).toEqual([v === 0.25 ? 'b25' : 'b75']);
      expect(g[0]!.box.y).toBeCloseTo(75, 0); // the arch chips' row (ARCH_TOP 74.67)
    }
    await page.evaluate(() => window.__arenaTest!.viewAt(0.99));
    await waitFrames(page, 3);
    const fin = (await xtrace(page)).greetings.find((x) => x.which === 'finish')!;
    expect(fin.box.y).toBe(128); // design spec A-587: y 128 to 146, below FINISH, the lanterns and the wreath
    expect(fin.box.y + fin.box.height).toBe(146);
    await expect(page.getByTestId('arch-chip-finish')).toHaveText('FINISH');
    await page.evaluate(() => window.__arenaTest!.setLang('vi'));
    await waitFrames(page, 3);
    for (const t of await chips(page).filter({ visible: true }).allTextContents()) expect(t).toBe('Giáng Sinh an lành');
    await expect(page.getByTestId('arch-chip-finish')).toHaveText('ĐÍCH');

    await page.goto('arena.html?n=40&seed=7&clock=60&lang=en&hold=1&theme=christmas&parts=-greeting');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    for (const v of [0.25, 0.75, 0.99]) {
      await page.evaluate((c) => window.__arenaTest!.viewAt(c), v);
      await waitFrames(page, 3);
      await expect(chips(page)).toHaveCount(0);
    }
    expect((await xtrace(page)).greetings).toEqual([]);
    await expect(page.getByTestId('arch-chip-finish')).toHaveText('FINISH');
  });
});

// AC-FE-10 (NFR-93): every part on, reduced motion, in RACING with the camera held: two frames 1 s apart are equal.
test('reduced: Christmas with every part on holds still in RACING with the camera held (sleigh beside the moon)', async ({ page }) => {
  await openScene(page, '&theme=christmas');
  await page.evaluate(() => window.__arenaTest!.start!());
  await expect.poll(() => page.evaluate(() => window.__arenaTest!.race().state)).toBe('RACING');
  // the race area only (stage y 48 to 656): the progress bar below it follows the leader, as it must
  const area = async () => {
    const box = (await page.locator('#arena canvas').boundingBox())!;
    const k = box.height / 720;
    return page.screenshot({ clip: { x: box.x, y: box.y + 48 * k, width: box.width, height: 608 * k } });
  };
  await captureView(page, 0.3);
  const a = await area();
  if (PARTS.sleigh) expect((await xtrace(page)).sleigh).toEqual({ x: 8, y: 54, width: 188, height: 44 });
  await page.waitForTimeout(1000); // the measurement window of NFR-93
  const b = await area();
  expect(await distinctColours(page, a)).toBeGreaterThanOrEqual(8);
  expect(sha256(b)).toBe(sha256(a));
});

// AC-FE-21 arena half (FR-205): 1920x1080 screenshots in git-ignored art/work/suite-gate/, with and without reduced motion.
test('gate: S1 to S5, bridge, finish with tree and greeting, a banner, a sleigh mid-pass; the same under reduced motion', async ({ page }) => {
  test.setTimeout(300_000);
  const dir = join(process.cwd(), 'art/work/suite-gate');
  mkdirSync(dir, { recursive: true });
  for (const reduced of [false, true]) {
    const sfx = reduced ? '-reduced' : '';
    await openHeld(page, 'n=40&seed=7&clock=60&lang=vi&theme=christmas', reduced);
    for (const [name, c] of [...Object.entries(VIEWS), ['banner-25', 0.25] as const]) {
      await page.evaluate((v) => window.__arenaTest!.viewAt(v), c);
      await page.clock.runFor(100);
      await page.screenshot({ path: join(dir, `arena-${name}${sfx}.png`) });
    }
    await page.evaluate(() => window.__arenaTest!.viewAt(null));
    await runToElapsed(page, 8_000, 60); // a quarter into the first pass (6 to 14 s), clear of the lead banner; the still under reduced motion
    const s = (await xtrace(page)).sleigh;
    if (PARTS.sleigh) expect(s).not.toBeNull();
    await page.screenshot({ path: join(dir, `arena-sleigh${sfx}.png`) });
  }
  // for comparison at the gate: the same banner view with the four arena parts switched off (version 12's look)
  await openHeld(page, 'n=40&seed=7&clock=60&lang=vi&theme=christmas&parts=-sleigh,-eveSky,-greeting,-props');
  await page.evaluate(() => window.__arenaTest!.viewAt(0.25));
  await page.clock.runFor(100);
  await page.screenshot({ path: join(dir, 'arena-parts-off.png') });
});

// AC-FE-14 b (NFR-96, A-612): 3 seeds, 200 runners, 60 s, sampled every 100 ms of RACING in the harness.
test('visibility: greeting chips never show over an obstacle and show in ≥ 90% of samples clear of panels', async ({ page }) => {
  test.skip(!PARTS.greeting, 'shipped off');
  test.setTimeout(1_200_000);
  const rows: string[] = [];
  let overlapsTotal = 0;
  for (const seed of [1, 2, 3]) {
    await openHeld(page, `n=200&clock=60&lang=en&theme=christmas&seed=${seed}`);
    await page.evaluate(() => window.__arenaTest!.start!());
    while ((await page.evaluate(() => window.__arenaTest!.race().state)) !== 'RACING') await page.clock.runFor(100); // the countdown
    const clear: Record<string, number> = { b25: 0, b75: 0, finish: 0 };
    const shown: Record<string, number> = { b25: 0, b75: 0, finish: 0 };
    let samples = 0;
    let overShown = 0;
    for (;;) {
      await page.clock.runFor(100);
      if ((await page.evaluate(() => window.__arenaTest!.race().state)) !== 'RACING') break;
      samples++;
      const { greetings } = await xtrace(page);
      // the DOM side of (a), mapped onto the stage: tags, marker and arch chips, panels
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
    for (const w of ['b25', 'b75', 'finish']) {
      const share = clear[w]! ? shown[w]! / clear[w]! : 1;
      rows.push(`| ${seed} | ${w} | ${samples} | ${clear[w]} | ${shown[w]} | ${(share * 100).toFixed(1)}% | ${overShown} |`);
      expect.soft(share, `seed ${seed} ${w}: ${shown[w]} of ${clear[w]}`).toBeGreaterThanOrEqual(0.9);
    }
    expect.soft(overShown, `seed ${seed}: samples with a chip shown over a DOM obstacle`).toBe(0);
  }
  const out = join(process.cwd(), 'docs/delivery/WI-20261223-01/perf');
  mkdirSync(out, { recursive: true });
  writeFileSync(
    join(out, 'greeting-visibility.md'),
    `# Greeting visibility (WI-20261223-01 AC-FE-14 b, NFR-96)\n\nHarness \`arena.html?n=200&clock=60&lang=en&theme=christmas&seed=<1..3>\` at 1920 x 1080, Playwright's paused clock stepped 100 ms per sample through RACING (A-612). "Clear" counts samples where the chip's board is fully on the stage and its box meets no HTML panel; "shown" counts those where the chip was shown. The last column counts samples with a shown chip over a tag, marker or arch chip, the ranked list or the lead banner, read from the DOM independently of the overlay's own rule (runner figure boxes are covered by \`src/arena/overlay-greeting.test.ts\`).\n\n| Seed | Chip | RACING samples | Clear | Shown | Shown / clear | Shown over an obstacle (seed) |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nTotal samples with a chip shown over an obstacle: ${overlapsTotal}. A chip whose board was never clear in a seed counts as 100%.\n`,
  );
});

// AC-FE-14 c (RV-fe-1-02): on the app page, an app-only panel that reaches the chip rows hides the chip under it. The
// final-stretch panel (top 52, centred) spans the arch chips' row (y 75) and the finish greeting's (y 128 to 146); the
// winner card (bottom right, y about 540 to 650) never reaches them, so it cannot prove the rule. On a 30 s clock the
// panel shows from 13 s left, while the leader runs in on the finish arch, so the arch's greeting passes under it.
test('app-panels: on the app page a greeting chip under the final-stretch panel is hidden', async ({ page }) => {
  test.skip(!PARTS.greeting, 'shipped off');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openApp(page, '?seed=7');
  await toReady(page, names(12), 30);
  await startButton(page).click();
  await expect(page.locator('#app')).toHaveAttribute('data-flow', 'FinalStretch', { timeout: 60_000 });
  await expect(chips(page)).toHaveCount(3);
  let under = 0;
  const shownUnder: string[] = [];
  while ((await page.locator('#app').getAttribute('data-flow')) === 'FinalStretch') {
    // stage boxes from the overlay's own transform (a hidden chip has no layout box) and the panel's rect
    const s = await page.evaluate(() => {
      const root = document.querySelector('.arena-overlay')!.getBoundingClientRect();
      const k = 1280 / root.width;
      const p = document.querySelector<HTMLElement>('[data-testid=final-stretch]');
      if (!p || p.hidden || p.offsetParent === null) return null;
      const r = p.getBoundingClientRect();
      const panel = { x: (r.left - root.left) * k, y: (r.top - root.top) * k, width: r.width * k, height: r.height * k };
      const chips = [...document.querySelectorAll<HTMLElement>('[data-testid=greeting-chip]')].map((c) => {
        const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(c.style.transform);
        if (!m) return null;
        const probe = c.cloneNode(true) as HTMLElement; // measure the hidden chip's width as shown
        probe.hidden = false;
        probe.style.visibility = 'hidden';
        c.parentElement!.append(probe);
        const w = probe.offsetWidth;
        probe.remove();
        return { box: { x: Number(m[1]), y: Number(m[2]), width: w, height: 18 }, hidden: c.hidden, text: c.textContent };
      });
      return { panel, chips };
    });
    if (s) {
      for (const c of s.chips) {
        if (!c || !meets(c.box, s.panel)) continue;
        under++;
        if (!c.hidden) shownUnder.push(JSON.stringify(c));
      }
    }
    await page.waitForTimeout(50);
  }
  expect(under, 'a greeting chip box met the final-stretch panel during FinalStretch').toBeGreaterThan(0);
  expect(shownUnder, 'chips shown while their box met the panel').toEqual([]);
});
