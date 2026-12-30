// WI-20261227-02 AC-FE-07: what every theme in the list must do in the browser, so a new one is tested by being listed: a whole
// race with 200 names, leaving nothing behind when another theme is picked, a fairness race, a Podium without flashes. Races
// are 30 s on stepped time (stepped.ts). The three themes' own drawings have their own specs.
import { expect, test, type Page } from '@playwright/test';
import { strings } from '../src/app/strings';
import { normalTheme, suiteOn, themeById, THEMES, type Theme, type WordKey } from '../src/styles/themes';
import { app, buttonNamed, continueRules, evidence, flowIs, names, openApp, screen, toReady } from './app-helpers';
import { installSteps } from './stepped';
import { changed, go, hold, openRace, pass, quiet, raceTo, release, scanScreen, settled, shot, watchErrors } from './tet-helpers';

test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 20_000 });
test.setTimeout(180_000);

const NORMAL = normalTheme();
const STILL = 'still-toggle';
const DECOR = { setup: 'setupDecor', podium: 'podiumDecor', results: 'resultsDecor' } as const;
const TITLE = { setup: 'setup_title', podium: 'podium' } as const satisfies Record<string, WordKey>;

/**
 * Errors, and files of the art folders that did not come. A missing one is no error to the page: `vite preview` answers it with
 * its HTML page and status 200, and the game draws Normal instead and warns.
 */
function watchArt(page: Page): string[] {
  const errors = watchErrors(page);
  page.on('response', (r) => {
    const html = r.url().includes('/art/') && (r.headers()['content-type'] ?? '').startsWith('text/html');
    if (html || r.status() >= 400) errors.push(`${html ? 'missing' : r.status()}: ${new URL(r.url()).pathname}`);
  });
  page.on('console', (m) => m.type() === 'warning' && /^arena: .*(failed|placeholder)/.test(m.text()) && errors.push(m.text()));
  return errors;
}

async function pick(page: Page, t: Theme): Promise<void> {
  await page.locator('#setup-theme').selectOption(t.id);
  await expect(app(page)).toHaveAttribute('data-strips-ready', t.id, { timeout: 60_000 });
}
/** The app on Setup under `t`, with its first scene and stand. */
async function openUnder(page: Page, t: Theme): Promise<void> {
  await installSteps(page);
  await openApp(page, `?seed=7&scene=${t.scenes[0]?.id}&stand=${t.stands[0]?.id}`);
  await pick(page, t);
}

/** A screen wears `t` and nothing else: its words, its greeting, its décor, its switches. */
async function wears(page: Page, kind: 'setup' | 'podium' | 'results', t: Theme): Promise<void> {
  const root = screen(page, kind);
  const words = { ...strings.vi, ...(t.parts.wording ? t.wording?.vi : null) };
  if (kind !== 'results') await expect(root.getByRole('heading', { level: 1 }), `${kind}: title`).toHaveText(words[TITLE[kind]]);
  await expect(root.getByRole('button', { name: words[kind === 'setup' ? 'deal' : 'new_race'], exact: true }), `${kind}: button`).toBeVisible();
  await expect(root.getByTestId('greeting-line'), `${kind}: greeting`).toHaveText(t.parts.greeting && t.greeting ? [t.greeting.vi] : []);
  await expect(root.getByTestId('screen-decor'), `${kind}: décor`).toHaveCount(t.parts[DECOR[kind]] && (t.decorColors || t.suite) ? 1 : 0);
  await expect(page.locator('[data-scene]'), `${kind}: scene`).toHaveCount(kind !== 'setup' && suiteOn(t, 'screenBackground') && t.scenes.length ? 1 : 0);
  await expect(app(page)).toHaveJSProperty('dataset.ornament', t.ornament ? '' : undefined);
  if (kind === 'setup') await expect(page.getByTestId('night-toggle'), 'Đua đêm').toBeVisible({ visible: suiteOn(t, 'nightRace') });
  if (!t.suite) await expect(root.getByTestId(STILL).filter({ visible: true }), `${kind}: Cảnh tĩnh`).toHaveCount(0);
}

for (const t of THEMES) {
  const next = t === NORMAL ? themeById('christmas')! : NORMAL;
  test(`every: ${t.id}: a whole race with 200 names, then ${next.id} with nothing of it left behind`, async ({ page }) => {
    const errors = watchArt(page);
    await openUnder(page, t);
    await wears(page, 'setup', t);
    await toReady(page, names(200), 30);
    await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', t.id);
    await raceTo(page, 'Podium');
    await settled(page, 'podium', { stand: t.parts.victoryStand ? (t.stands[0]?.id ?? null) : null });
    await wears(page, 'podium', t);
    await evidence(page, `podium-${t.id}`);
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await expect(page.getByTestId('results-row')).toHaveCount(200);
    await wears(page, 'results', t);
    await release(page);

    // on the start line again, the switches of this theme on: Cảnh tĩnh and Đua đêm
    const again = async () => {
      await buttonNamed(page, 'new_race').filter({ visible: true }).click();
      await flowIs(page, 'Rules');
      await continueRules(page);
    };
    await again();
    if (suiteOn(t, 'nightRace')) await page.getByTestId('night-toggle').click();
    await toReady(page, names(3), 30);
    const still = page.getByTestId(STILL).filter({ visible: true });
    if (t.ornament) await still.click();
    else await expect(still).toHaveCount(0);
    await again();

    await pick(page, next);
    await wears(page, 'setup', next);
    await toReady(page, names(3), 30);
    const arena = page.getByTestId('arena-root');
    await expect(arena).toHaveAttribute('data-scene-theme', next.id);
    await expect(arena).not.toHaveAttribute('data-ui-ornament');
    await expect(arena).not.toHaveAttribute('data-night');
    await expect(still).toHaveCount(0);
    // the camera stands still here, so only the scenery can change the land above the track (Normal has its villagers there)
    await hold(page);
    await pass(page, 500);
    const before = await shot(page);
    await pass(page, 1_000);
    expect(changed(before, await shot(page), { x: 0, y: 48, width: 1280, height: 200 }), 'the scenery at the start line moves').toBeGreaterThan(0);
    await release(page);
    await raceTo(page, 'Podium');
    await settled(page, 'podium', { scene: null, stand: next.stands[0]?.id ?? null });
    await wears(page, 'podium', next);
    await evidence(page, `podium-${next.id}-after-${t.id}`);
    await release(page);
    expect(await page.evaluate(() => document.querySelector('.confetti')!.getAnimations({ subtree: true }).length), 'the confetti falls').toBeGreaterThan(0);
    const seen = new Set<string | null>();
    await expect.poll(async () => seen.add(await page.getByTestId('victory-pose').getAttribute('data-frame')).size, { message: 'the winner moves', intervals: [70] }).toBeGreaterThan(3);
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await wears(page, 'results', next);
    expect(errors).toEqual([]);
  });

  test(`every: ${t.id}: 10 s of the Podium from its first frame, confetti and all: no flash`, async ({ page }) => {
    const errors = watchArt(page);
    await openUnder(page, t);
    await toReady(page, names(12), 30);
    await raceTo(page, 'Podium');
    const r = await scanScreen(page, 10_000);
    expect(r.frames).toBe(600);
    if (t.parts.victoryStand && t.stands[0]) await expect(page.getByTestId('stand'), 'the stand was in the frames').toHaveAttribute('data-stand', t.stands[0].id, { timeout: 1_000 });
    quiet(t.id, r);
    expect(errors).toEqual([]);
  });
}

test('every: the watch sees a strip and a screen picture that are missing, and a strip of the wrong size', async ({ page }) => {
  const html = (url: string) => page.route(url, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }));
  await html('**/newyear/V001/run.webp');
  await html('**/newyear/ui/setup.webp');
  await page.route('**/newyear/V002/run.webp', (r) => r.fulfill({ path: 'public/art/themes/newyear/ui/setup.webp' }));
  const errors = watchArt(page);
  await openUnder(page, themeById('newyear')!);
  expect([...new Set(errors)].sort()).toEqual([
    'arena: role V001 theme newyear uses normal (failed)',
    'arena: role V002 theme newyear uses normal (failed)',
    'missing: /art/themes/newyear/V001/run.webp',
    'missing: /art/themes/newyear/ui/setup.webp',
  ]);
});

test('every: a 200-runner race under each theme, at night where it has one, is the Normal race: engine calls, answers and places', async ({ page }) => {
  const race = async (t: Theme, extra = '') => {
    await openRace(page, `&n=200&seed=4&clock=30&freeze=1&log=1&night=1${extra}`, t.id);
    await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', t.id);
    // the start line waits for the art, so how many frames it drew differs from load to load: count from the start
    const read = () => page.evaluate(() => window.__arenaTest!.log());
    const { calls, hashes } = await read();
    await go(page);
    await page.evaluate(() => window.__steps.until(() => !!window.__arenaPerf, 50, 40_000)); // set at FINISHED
    const log = await read();
    return { calls: log.calls.slice(calls.length), hashes: log.hashes.slice(hashes.length), places: await page.evaluate(() => window.__arenaTest!.race().places) };
  };
  const bare = await race(NORMAL, '&scenery=0');
  expect(bare.calls.filter((c) => c.startsWith('advance')).length).toBeGreaterThan(300);
  expect(bare.places.length).toBeGreaterThan(0);
  for (const t of THEMES) {
    const got = await race(t);
    expect(got.calls, `${t.id}: what the arena asks of the engine`).toEqual(bare.calls);
    expect(got.hashes, `${t.id}: what the engine answers`).toEqual(bare.hashes);
    expect(got.places, `${t.id}: places`).toEqual(bare.places);
  }
});
