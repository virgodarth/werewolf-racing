// WI-20261224-01 T-FE-01 (AC-FE-01, NFR-160, NFR-161; before it WI-20261223-02 T-FE-11): how the three themes look at
// this item's merge base (budget-base.md names the commit). Recorded there with RECORDS_WRITE=1, each picture taken
// twice and written only when both takes agree, and compared at every later commit. Normal and Christmas are opened as
// shipped, and only their Podium with `victoryStand` off; New Year has all 16 new parts off. This file must run unchanged
// on the record commit, where `?parts=` ignores the names it does not know yet.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../src/styles/themes';
import { sceneryDrawn } from './layer-fixture';
import { sceneHashes } from './scene-hash';
import { raceUiHashes, screenHashes, SETUP_MASKS, STABLE_RASTER } from './screen-hash';

const DIR = join(process.cwd(), 'docs/delivery/WI-20261224-01/records');
const WRITE = !!process.env.RECORDS_WRITE;
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
type Takes = () => Promise<Record<string, string>>;

/** FR-346's 16 switches. Four were in the theme entries before this item: setupDecor, podiumDecor, resultsDecor, wording. */
const NEW_PARTS = ['skyTint', 'nightRace', 'fireworksAll', 'finale', 'screenFireworks', 'skyPass', 'tetProps', 'petalsMore', 'setupDecor', 'podiumDecor', 'resultsDecor', 'wording', 'screenBackground', 'victoryStand', 'glassPanels', 'sceneMotion'];
const NY_OFF = `parts=${NEW_PARTS.map((k) => `-${k}`).join(',')}`;
const STAND_OFF = 'parts=-victoryStand';

test.use({ launchOptions: { args: STABLE_RASTER } });

/** Writes `file` from two takes that agree, or compares one take with it. */
async function record(file: string, take: Takes, masks: readonly string[] = []): Promise<void> {
  const got = await take();
  if (WRITE) {
    expect(await take(), `${file}: two takes agree`).toEqual(got);
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, file), `${JSON.stringify({ ref: git('rev-parse', '--short', 'HEAD'), masks: masks.length ? `${masks.join(', ')}: hidden in the setup captures, its left, top and height hashed with them` : 'none', takes: 2, hashes: got }, null, 2)}\n`);
    return;
  }
  const want = JSON.parse(readFileSync(join(DIR, file), 'utf8')) as { hashes: Record<string, string> };
  expect(got).toEqual(want.hashes);
}

test('unchanged: the switch names are the theme entries’ own, so "off" is not a name that is ignored', () => {
  const parts = Object.fromEntries(THEMES.map((t) => [t.id, t.parts]));
  // the record commit has none of the 12 new names; from the first one on, every entry must have all 16
  if (!NEW_PARTS.some((k) => !['setupDecor', 'podiumDecor', 'resultsDecor', 'wording'].includes(k) && Object.hasOwn(parts.newyear!, k))) return;
  for (const [id, p] of Object.entries(parts)) expect(NEW_PARTS.filter((k) => !Object.hasOwn(p, k)), `${id}: names it lacks`).toEqual([]);
});

test('unchanged: no picture file that shipped at the record commit is changed or removed', () => {
  const ref = /\*\*Commit:\*\* `([0-9a-f]+)`/.exec(readFileSync(join(DIR, 'budget-base.md'), 'utf8'))![1]!;
  // against the working tree; `a`: everything but added files. Normal's and Christmas's folders whole, records included
  const touched = (...paths: string[]) => git('diff', '--name-only', '--no-renames', '--diff-filter=a', ref, '--', ...paths);
  expect(touched('public/art/sprites', 'public/art/themes/christmas')).toBe('');
  expect(touched('public/art/*.webp', 'public/art/*.png')).toBe(''); // git's * also matches a slash
});

for (const lang of ['vi', 'en'] as const) {
  // 60 s: the course factor is 3 (WI-20261223-03); 180 s: 1, the closest view
  for (const theme of ['normal', 'christmas', 'newyear'] as const) {
    test(`unchanged: ${theme} arena, 7 views at 60 and 180 s, ${lang} (harness, reduced motion)`, async ({ page }) => {
      test.setTimeout(600_000);
      const ny = theme === 'newyear';
      const query = `&theme=${theme}${ny ? `&${NY_OFF}` : ''}`;
      await record(`${theme}-arena-${lang}.json`, async () => {
        const out: Record<string, string> = {};
        for (const clock of [60, 180]) for (const [k, v] of Object.entries(await sceneHashes(page, query, clock, lang, ny ? sceneryDrawn : undefined))) out[`${k}-${clock}`] = v;
        return out;
      });
    });

    test(`unchanged: ${theme} setup, podium and results, ${lang} (theme select masked)`, async ({ page }) => {
      test.setTimeout(1_200_000);
      const shots = (query: string) => screenHashes(page, lang, query, theme, false, SETUP_MASKS);
      await record(`${theme}-screens-${lang}.json`, async () => {
        if (theme === 'newyear') return shots(`?seed=7&${NY_OFF}`);
        const podium = `podium-${lang}`;
        const { [podium]: _ownStand, ...rest } = await shots('?seed=7'); // as shipped: its Podium is the one screen that may change
        return { ...rest, [podium]: (await shots(`?seed=7&${STAND_OFF}`))[podium]! };
      }, SETUP_MASKS);
    });

    test(`unchanged: ${theme} race panels, race page, reveal, cancelled and rules, ${lang}`, async ({ browser, baseURL }) => {
      test.setTimeout(600_000);
      await record(`${theme}-race-ui-${lang}.json`, async () => {
        const ctx = await browser.newContext({ baseURL }); // a fresh clock per take
        const out = await raceUiHashes(await ctx.newPage(), theme, lang, theme === 'newyear' ? `?seed=7&${NY_OFF}` : '?seed=7');
        await ctx.close();
        return out;
      });
    });
  }
}
