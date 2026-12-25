// WI-20261223-02 T-FE-11 and T-FE-15 (AC-FE-01, AC-FE-15, NFR-100, NFR-101, NFR-136, A-863): the records New Year must
// leave unchanged, taken on main's latest merge (budget-base.md names it) in a scratch worktree with RECORDS_WRITE=1 (each record taken
// twice, written only when both takes agree), and compared at every later commit: the masked Normal setup hashes, the
// Normal and Christmas arena (7 views each) and the Christmas screen hashes, and the race UI (FinalStretch panel, lead-change banner, Top 10) under
// Normal and Christmas in VI and EN. This file must run unchanged on the record commit, so it uses only helpers that
// exist there.
import { expect, test } from '@playwright/test';
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sceneHashes } from './scene-hash';
import { raceUiHashes, screenHashes, SETUP_MASKS, STABLE_RASTER } from './screen-hash';

const DIR = join(process.cwd(), 'docs/delivery/WI-20261223-02/records');
const WRITE = !!process.env.RECORDS_WRITE;
const ref = () => execSync('git rev-parse --short HEAD').toString().trim();
type Takes = () => Promise<Record<string, string>>;

test.use({ launchOptions: { args: STABLE_RASTER } });

/** Writes `file` from two takes that agree, or compares one take with it. */
async function record(file: string, take: Takes, masks: readonly string[]): Promise<void> {
  const got = await take();
  if (WRITE) {
    expect(await take(), `${file}: two takes agree`).toEqual(got);
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, file), `${JSON.stringify({ ref: ref(), masks: masks.length ? `${masks.join(', ')}: hidden in the capture, its left, top and height hashed with it` : 'none', takes: 2, hashes: got }, null, 2)}\n`);
    return;
  }
  const want = JSON.parse(readFileSync(join(DIR, file), 'utf8')) as { hashes: Record<string, string> };
  expect(got).toEqual(want.hashes);
}

test('unchanged: Normal setup, empty and with 12 names, VI and EN (theme select masked)', async ({ page }) => {
  test.setTimeout(600_000);
  await record('normal-setup-hashes.json', async () => ({ ...(await screenHashes(page, 'vi', '?seed=7', 'normal', true, SETUP_MASKS)), ...(await screenHashes(page, 'en', '?seed=7', 'normal', true, SETUP_MASKS)) }), SETUP_MASKS);
});

// The arena at 60 s, where the course factor is 3 (WI-20261223-03), and Christmas at 180 s, where it is 1. Normal at 180 s is
// run-speed's own record, compared by theme-landscape.spec.ts.
for (const [theme, clock, file] of [['normal', 60, 'normal-arena-hashes.json'], ['christmas', 60, 'christmas-arena-hashes.json'], ['christmas', 180, 'christmas-arena-180-hashes.json']] as const) {
  test(`unchanged: ${theme} arena at ${clock} s, 7 views (harness, reduced motion)`, async ({ page }) => {
    test.setTimeout(600_000);
    await record(file, () => sceneHashes(page, `&theme=${theme}`, clock), []);
  });
}

test('unchanged: Christmas setup, podium and results, VI and EN (theme select masked)', async ({ page }) => {
  test.setTimeout(1_800_000);
  await record('christmas-screen-hashes.json', async () => ({ ...(await screenHashes(page, 'vi', '?seed=7', 'christmas', false, SETUP_MASKS)), ...(await screenHashes(page, 'en', '?seed=7', 'christmas', false, SETUP_MASKS)) }), SETUP_MASKS);
});

test('unchanged: race UI under Normal and Christmas, VI and EN (panel, banner, Top 10)', async ({ browser, baseURL }) => {
  test.setTimeout(1_200_000);
  await record(
    'race-ui-hashes.json',
    async () => {
      const out: Record<string, string> = {};
      for (const theme of ['normal', 'christmas']) {
        for (const lang of ['vi', 'en'] as const) {
          const ctx = await browser.newContext({ baseURL }); // a fresh clock per run
          for (const [k, v] of Object.entries(await raceUiHashes(await ctx.newPage(), theme, lang))) out[`${theme}-${k}`] = v;
          await ctx.close();
        }
      }
      return out;
    },
    [],
  );
});
