// WI-20261224-01 TC-03 (NFR-165, NFR-139): nothing in the Tết suite flashes. Every frame at 60 a second is read, on
// stepped time, at 1280 x 720. Its cases run side by side: `--workers=4` on one server, or `--shard=1/2` and `2/2` on two.
//
// A moving race is counted against the same race with the 16 parts off. The scan counts a pixel each time a stripe or a
// leg passes over it, so today's race is over the limit in many windows already, under Normal too (its first 10 s at e941b53a,
// seed 1: 296 of 450 windows under New Year, 142 under Normal). There the suite must add no window. Wherever today's race is
// quiet the limit is absolute: the sky, the whole course with the camera held, and every screen.
import { expect, test, type Page } from '@playwright/test';
import { SUITE_KEYS } from '../src/styles/themes';
import { buttonNamed, continueRules, flowIs, names, screen, toReady } from './app-helpers';
import { flashScanner, type FlashResult, type FlashScanner } from './flash-scan';
import { decodePng, FRAME, go, openRace, openTheme, PAIRS, raceTo, release, SCENES, STANDS, stopRace, type RaceTrace, type ThemeId } from './tet-helpers';

test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 20_000 });

const report = (what: string, r: FlashResult) => test.info().annotations.push({ type: 'flashes', description: `${what}: ${r.frames} frames, at most ${r.max.general} general and ${r.max.red} red in 1 s, ${r.over} of ${r.windows} windows over 3` });
const quiet = (what: string, r: FlashResult) => {
  report(what, r);
  expect(r.over, `${what}: windows with more than 3 flashes in 1 s (at most ${r.max.general} general, ${r.max.red} red)`).toBe(0);
};

interface RaceScan {
  whole: FlashResult;
  /** The sky band alone (stage y 48 to 106): fireworks, passes and tints; everything under it blacked out. */
  sky: FlashResult;
  /** What the suite drew in the frames read, so that a scan of an empty sky cannot pass. */
  seen: { bursts: number; night: number; dusk: number; finale: number; passes: string[]; pieces: number };
}
/**
 * Steps the race page a frame at a time and scans its canvas, which holds all but the tags and panels: until the race
 * leaves the arena, or for `frames`. `views`: the camera is held at each course share in turn, for `each` frames. `on`: the
 * last scan of this page goes on, so what happened between the two calls counts.
 */
async function scanRace(page: Page, o: { frames?: number; views?: number[]; each?: number; on?: boolean } = {}): Promise<RaceScan> {
  if (!o.on) await page.evaluate(`window.__scans = ((make) => ({ whole: make(), sky: make() }))(${flashScanner.toString()})`);
  return page.evaluate(
    async ({ frames, views, each, FRAME }) => {
      const T = window.__arenaTest!;
      const { whole, sky } = (window as unknown as { __scans: Record<'whole' | 'sky', FlashScanner> }).__scans;
      const canvas = document.querySelector('#arena canvas') as HTMLCanvasElement;
      const g = new OffscreenCanvas(1280, 720).getContext('2d', { willReadFrequently: true })!;
      const top = new Uint8ClampedArray(1280 * 720 * 4);
      const seen = { bursts: 0, night: 0, dusk: 0, finale: 0, passes: new Set<string>(), pieces: 0 };
      for (let f = 0; f < (frames ?? 6_000) && T.race().state !== 'WINNER_CELEBRATION'; f++) {
        if (views && f % each === 0) T.viewAt(views[Math.floor(f / each) % views.length]!);
        window.__steps.step(FRAME);
        g.drawImage(canvas, 0, 0, 1280, 720); // in the task that drew it, so the frame is still in the buffer
        const d = g.getImageData(0, 0, 1280, 720).data;
        whole.push(d);
        top.set(d.subarray(0, 106 * 1280 * 4));
        sky.push(top);
        const s = (T.trace() as RaceTrace).suite;
        seen.bursts = Math.max(seen.bursts, s.bursts);
        seen.night = Math.max(seen.night, s.night);
        seen.dusk = Math.max(seen.dusk, s.dusk);
        if (s.finaleMs !== null) seen.finale++;
        if (s.pass) seen.passes.add(s.pass.kind);
        if (f % 4 === 0) await window.__steps.turn();
      }
      return { whole: whole.result(), sky: sky.result(), seen: { ...seen, passes: [...seen.passes] } };
    },
    { ...o, each: o.each ?? 1, FRAME },
  );
}
const OFF = `&off=${SUITE_KEYS.join(',')}`;
/** Windows over the limit with the suite that are not over it without. */
const added = (on: FlashResult, off: FlashResult) => on.most.filter((m, w) => m > 3 && off.most[w]! <= 3).length;

for (const [seed, night] of [[1, 0], [2, 1], [3, 1]] as const)
  test(`race: seed ${seed}, 30 s, 200 runners, ${night ? 'to full night' : 'at dusk'}, through the finale to the referee: no flash in the sky, none added below it`, async ({ page }) => {
    test.setTimeout(300_000);
    const run = async (extra: string) => {
      await openRace(page, `&n=200&seed=${seed}&clock=30&night=${night}${extra}`);
      await go(page);
      return scanRace(page);
    };
    const on = await run('');
    expect(on.seen.bursts, 'fireworks were in the frames').toBeGreaterThan(0);
    expect(on.seen.passes, 'the dragon was in the frames').toEqual(['dragon']);
    expect(on.seen.finale, 'the 4 s finale was in the frames').toBeGreaterThan(200);
    expect(on.seen.dusk, 'dusk was in the frames').toBeGreaterThan(0.2);
    if (night) expect(on.seen.night, 'full night was in the frames').toBe(1);
    quiet('the sky', on.sky);
    const off = await run(OFF);
    report('the whole race with the suite', on.whole);
    report('the whole race without it', off.whole);
    expect(added(on.whole, off.whole), 'windows over the limit only with the suite').toBe(0);
  });

for (const night of [0, 1])
  test(`course: 60 s along the course with the camera held at 10 places, ${night ? 'Night race on' : 'at dusk'}: no flash anywhere`, async ({ page }) => {
    test.setTimeout(300_000);
    await openRace(page, `&n=1&seed=1&clock=60&night=${night}`); // one runner: the show does not depend on the field
    await go(page);
    const r = await scanRace(page, { views: [0.03, 0.13, 0.23, 0.33, 0.43, 0.53, 0.63, 0.75, 0.87, 0.97], each: 360 });
    expect(r.seen.bursts, 'fireworks were in the frames').toBeGreaterThan(0);
    expect(r.seen.passes, 'the dragon was in the frames').toEqual(['dragon']);
    if (night) expect(r.seen.night, 'full night was in the frames').toBe(1);
    quiet('the course', r.whole);
  });

test('passes: the paper lanterns and the kites cross for 10 s each: no flash anywhere', async ({ page }) => {
  test.setTimeout(300_000);
  // the 120 s clock is the first with all three kinds, at 18, 38 and 58 s (§4d); stepped time gets there in seconds
  await openRace(page, '&n=1&seed=1&clock=120&night=1');
  await go(page);
  await page.evaluate(() => window.__arenaTest!.viewAt(0.5));
  for (const [at, kind] of [[38, 'skyLanterns'], [58, 'kites']] as const) {
    await page.evaluate((ms) => window.__steps.until(() => 120_000 - window.__arenaTest!.race().remainingMs >= ms, 50, 120_000), at * 1000);
    const r = await scanRace(page, { frames: 600 });
    expect(r.seen.passes, 'the pass in the frames').toEqual([kind]);
    quiet(kind, r.whole);
  }
});

test('reduced motion: a runner at the back is found and left: no flash in the sky, none added below it', async ({ page }) => {
  test.setTimeout(300_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const run = async (extra: string) => {
    await openRace(page, `&n=200&seed=1&clock=30&night=1${extra}`);
    await go(page);
    await page.evaluate(() => window.__steps.until(() => (window.__arenaTest!.trace() as RaceTrace).leaderPos >= 0.62, 50, 40_000));
    const back = await page.evaluate(() => {
      const p = window.__arenaTest!.race().positions;
      return p.indexOf(Math.min(...p)) + 1;
    });
    const { seen } = await scanRace(page, { frames: 60 });
    await page.getByTestId('find-input').fill(String(back));
    await page.getByTestId('find-input').press('Enter');
    await scanRace(page, { frames: 120, on: true });
    const away = (await page.evaluate(() => window.__arenaTest!.trace() as RaceTrace)).view.center;
    await page.getByTestId('follow-leader').click();
    const r = await scanRace(page, { frames: 120, on: true });
    const again = (await page.evaluate(() => window.__arenaTest!.trace() as RaceTrace)).view.center;
    expect(again - away, 'the camera went to the runner at the back and returned').toBeGreaterThan(0.02);
    return { ...r, seen };
  };
  const on = await run('');
  expect(on.seen.bursts, 'open, still fireworks were in the frames').toBeGreaterThan(0);
  expect(on.whole.frames).toBe(300);
  quiet('the sky', on.sky);
  const off = await run(OFF);
  expect(added(on.whole, off.whole), 'windows over the limit only with the suite').toBe(0);
});

/** Scans `ms` of a screen as the browser puts it together: scene, fireworks, stand, confetti, runners, glass and text. */
async function scanScreen(page: Page, ms: number): Promise<FlashResult> {
  const cdp = await page.context().newCDPSession(page);
  const scan = flashScanner();
  const capture = () => cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  let next = capture();
  for (let left = Math.round(ms / FRAME); left > 0; left--) {
    const { data } = await next;
    await cdp.send('Runtime.evaluate', { expression: `__steps.step(${FRAME}), __steps.turn()`, awaitPromise: true });
    next = capture(); // the browser draws the next frame while this one is read
    scan.push(decodePng(Buffer.from(data, 'base64')).rgba);
  }
  await next;
  await cdp.detach();
  return scan.result();
}
/** The podium's first frame, right after the referee's screen, with the time held. */
async function podium(page: Page, theme: ThemeId, query: string): Promise<void> {
  await openTheme(page, theme, query);
  await toReady(page, names(12), 30);
  await raceTo(page, 'Podium');
}

for (const { scene, stand } of PAIRS)
  test(`podium: ${scene} with ${stand}, 10 s from its first frame, confetti and fireworks: no flash`, async ({ page }) => {
    test.setTimeout(300_000);
    await podium(page, 'newyear', `?seed=7&scene=${scene}&stand=${stand}`);
    const r = await scanScreen(page, 10_000);
    await expect(screen(page, 'podium').getByTestId('backdrop'), 'the scene was in the frames').toHaveAttribute('data-scene', scene, { timeout: 1_000 });
    await expect(page.getByTestId('stand'), 'the stand was in the frames').toHaveAttribute('data-stand', stand, { timeout: 1_000 });
    quiet(`${scene} with ${stand}`, r);
  });

for (const [theme, stand] of [['normal', 'plain'], ['christmas', 'porch']] as const)
  test(`podium: ${theme}, 10 s from its first frame, confetti and three celebrations: no flash`, async ({ page }) => {
    test.setTimeout(300_000);
    await podium(page, theme, '?seed=7');
    const r = await scanScreen(page, 10_000);
    await expect(page.getByTestId('stand'), 'the stand was in the frames').toHaveAttribute('data-stand', stand, { timeout: 1_000 });
    quiet(theme, r);
  });

for (const [i, scene] of SCENES.entries())
  test(`screens: ${scene}: 10 s each of Results, Rules and Cancelled: no flash`, async ({ page }) => {
    test.setTimeout(300_000);
    await podium(page, 'newyear', `?seed=7&scene=${scene}&stand=${STANDS[i]}`);
    const scanned = async (kind: 'results' | 'rules' | 'cancelled') => {
      const r = await scanScreen(page, 10_000);
      await expect(screen(page, kind).getByTestId('backdrop'), `${kind}: the scene was in the frames`).toHaveAttribute('data-scene', scene, { timeout: 1_000 });
      quiet(`${kind}, ${scene}`, r);
    };
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await scanned('results');
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, 'Rules');
    await scanned('rules');
    await continueRules(page);
    await release(page);
    await toReady(page, names(12), 30);
    await raceTo(page, 'Racing', 3_000);
    await stopRace(page);
    await scanned('cancelled'); // the 2 s notice, then the standings
  });
