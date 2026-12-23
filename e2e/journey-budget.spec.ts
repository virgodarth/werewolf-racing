// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image. WI-20261222-01 AC-FE-12 (NFR-83, NFR-84, DRV-05):
// the gzipped JavaScript is at most 10,240 B over this item's merge base, recorded in the one
// docs/delivery/WI-20261222-01/merge-base-js-*.json (T-FE-01); an image added under public/ or src/ fails unless it lies
// under public/art/themes/<theme>/<id>/ (the gated theme sets). Node-side: it reads the production build in dist/ that
// the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const BASE_DIR = join(ROOT, 'docs/delivery/WI-20261222-01');
const ALLOWANCE = 10_240;
const IMAGE = /\.(png|webp|jpe?g|gif|svg|avif|bmp|ico)$/i;
const THEME_SET = /^public\/art\/themes\/[a-z0-9-]+\/[A-Z][0-9]{3}\/[^/]+$/;

/** Added image files outside a theme set, committed or not. */
const strayImages = (files: string[]) => files.filter((f) => IMAGE.test(f) && !THEME_SET.test(f));

test('budget: images: none added under public/ or src/ outside public/art/themes/<theme>/<id>/ (NFR-84)', () => {
  expect(strayImages(['public/art/themes/christmas/V001/run.webp', 'public/art/themes/christmas/index.json'])).toEqual([]);
  expect(strayImages(['public/art/snow.png', 'src/arena/tree.svg', 'public/art/themes/christmas/sky.webp'])).toHaveLength(3);
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const committed = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/', 'src/').split('\n');
  const untracked = git('ls-files', '--others', '--exclude-standard', '--', 'public/', 'src/').split('\n');
  expect(strayImages([...committed, ...untracked].filter(Boolean))).toEqual([]);
});

test('budget: gzipped JavaScript ≤ the recorded base + 10,240 B (NFR-83)', () => {
  const recorded = readdirSync(BASE_DIR).filter((f) => /^merge-base-js-.*\.json$/.test(f));
  expect(recorded, `${BASE_DIR}: exactly one recorded JS base`).toHaveLength(1);
  const { ref, gzipBytes: baseBytes } = JSON.parse(readFileSync(join(BASE_DIR, recorded[0]!), 'utf8')) as { ref: string; gzipBytes: number };
  const assets = join(ROOT, 'dist/assets');
  const head = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
  console.log(`AC-FE-12: gzipped JS ${head} B at HEAD against ${baseBytes} B at ${ref}: +${head - baseBytes} B of ${ALLOWANCE} B`);
  test.info().annotations.push({ type: 'gzip-js-bytes', description: String(head) });
  expect(head).toBeLessThanOrEqual(baseBytes + ALLOWANCE);
});
