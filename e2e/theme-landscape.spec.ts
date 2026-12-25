// WI-20261222-01 landscape by theme. normal (AC-FE-04 b, A-559): under Normal the 7 views hash as at the merge base.
// SCENE_HASH_RECORD=1 writes the record instead (T-FE-01, run once on the merge base's build).
import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { waitFrames } from './helpers';
import { captureView, distinctColours, openScene, sceneHashes, sha256, VIEWS } from './scene-hash';

const RECORD = join(process.cwd(), 'docs/delivery/WI-20261222-01/normal-scene-hashes.json');
const RECORD_180 = join(process.cwd(), 'docs/delivery/WI-20261223-03/scene-hashes-180.json');

// WI-20261223-03 Q-171: at 60 s the view is 3× wider by design (k = 3); T-FE-11 re-records and drops the tag.
test('normal: the 7 views under Normal hash as at the merge base (reduced motion, 1920x1080) @q171', async ({ page }) => {
  const got = await sceneHashes(page);
  if (process.env.SCENE_HASH_RECORD) {
    writeFileSync(RECORD, `${JSON.stringify(got, null, 2)}\n`);
    return;
  }
  const want = JSON.parse(readFileSync(RECORD, 'utf8'));
  expect(got).toEqual(want);
  expect(await sceneHashes(page, '&theme=normal'), 'theme=normal picked explicitly').toEqual(want);
});

// WI-20261223-03 AC-FE-01, AC-FE-08 (NFR-121, DRV-03): at the 180 s preset (k = 1) the 7 views under Normal hash as at
// this item's merge base, each view taken twice and equal. SCENE_HASH_180_RECORD=1 writes the record (T-FE-01).
test('180: the 7 views at the 180 s preset hash as at the merge base, taken twice (reduced motion, Normal)', async ({ page }) => {
  const got = await sceneHashes(page, '', 180);
  expect(await sceneHashes(page, '', 180), 'a second capture of the 7 views').toEqual(got);
  if (process.env.SCENE_HASH_180_RECORD) {
    writeFileSync(RECORD_180, `${JSON.stringify(got, null, 2)}\n`);
    return;
  }
  expect(got).toEqual(JSON.parse(readFileSync(RECORD_180, 'utf8')));
});

// AC-FE-14 (FR-187, Q-131): the landscape gate pack, 14 screenshots at 1920x1080 in git-ignored art/work/landscape-gate/:
// S1 to S5, the bridge and the finish under Christmas, then the same 7 under reduced motion. Tags keep their overlay.
test('gate: the landscape gate pack, 7 views under Christmas with and without reduced motion', async ({ page }) => {
  test.setTimeout(120_000);
  const dir = join(process.cwd(), 'art/work/landscape-gate');
  mkdirSync(dir, { recursive: true });
  for (const reduced of [false, true]) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=christmas');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    for (const [name, c] of Object.entries(VIEWS)) {
      await page.evaluate((v) => window.__arenaTest!.viewAt(v), c);
      await waitFrames(page, 3);
      await page.screenshot({ path: join(dir, `christmas-${name}${reduced ? '-reduced' : ''}.png`) });
    }
  }
});

// AC-FE-10 (NFR-86): under Christmas with reduced motion, in READY on the start line, two frames 1 s apart are equal.
test('reduced: under Christmas and reduced motion, the canvas holds still on the start line (no flake, star or light moves)', async ({ page }) => {
  await openScene(page, '&theme=christmas');
  expect((await page.evaluate(() => window.__arenaTest!.race())).state).toBe('READY');
  const a = await captureView(page, null);
  await page.waitForTimeout(1000);
  const b = await captureView(page, null);
  expect(await distinctColours(page, a)).toBeGreaterThanOrEqual(8);
  expect(sha256(b)).toBe(sha256(a));
  // and without reduced motion the snow does fall
  await openScene(page, '&theme=christmas', false);
  const c = await captureView(page, null);
  await page.waitForTimeout(1000);
  expect(sha256(await captureView(page, null))).not.toBe(sha256(c));
});
