// WI-20261222-01 landscape by theme. normal (AC-FE-04 b, A-559): under Normal the 7 views hash as at the merge base.
// SCENE_HASH_RECORD=1 writes the record instead (T-FE-01, run once on the merge base's build).
import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sceneHashes } from './scene-hash';

const RECORD = join(process.cwd(), 'docs/delivery/WI-20261222-01/normal-scene-hashes.json');

test('normal: the 7 views under Normal hash as at the merge base (reduced motion, 1920x1080)', async ({ page }) => {
  const got = await sceneHashes(page);
  if (process.env.SCENE_HASH_RECORD) {
    writeFileSync(RECORD, `${JSON.stringify(got, null, 2)}\n`);
    return;
  }
  const want = JSON.parse(readFileSync(RECORD, 'utf8'));
  expect(got).toEqual(want);
  expect(await sceneHashes(page, '&theme=normal'), 'theme=normal picked explicitly').toEqual(want);
});
