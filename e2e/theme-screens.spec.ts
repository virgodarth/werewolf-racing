// WI-20261223-01 screens by theme. normal (AC-FE-11 screen half, NFR-87, A-611): under Normal the 8 screen views hash
// as at the merge base. SCREEN_HASH_RECORD=1 writes the record instead (T-FE-01, run on the merge base's build).
import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MASKS, screenHashes } from './screen-hash';

const RECORD = join(process.cwd(), 'docs/delivery/WI-20261223-01/normal-screen-hashes.json');

test('normal: setup, podium and results under Normal hash as at the merge base, VI and EN (reduced motion, 1920x1080)', async ({ page }) => {
  test.setTimeout(900_000);
  const got = { ...(await screenHashes(page, 'vi')), ...(await screenHashes(page, 'en')) };
  if (process.env.SCREEN_HASH_RECORD) {
    // A-611: a second full run must agree before anything is recorded
    const again = { ...(await screenHashes(page, 'vi')), ...(await screenHashes(page, 'en')) };
    expect(again, 'two captures of the record agree').toEqual(got);
    writeFileSync(RECORD, `${JSON.stringify({ ...got, masks: MASKS.join(', ') || 'none' }, null, 2)}\n`);
    return;
  }
  const { masks: _masks, ...want } = JSON.parse(readFileSync(RECORD, 'utf8')) as Record<string, string>;
  expect(got).toEqual(want);
});
