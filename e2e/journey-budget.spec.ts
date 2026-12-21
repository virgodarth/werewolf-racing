// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image under public/ and, for WI-20261221-01 AC-FE-12 a
// (NFR-65, A-507), the gzipped JavaScript is no larger than at WI-20261220-01's merge, plus 100 B for each .mp3 in
// dist/music/ over three. The base is the one docs/delivery/WI-20261221-01/merge-base-js-*.json (T-FE-01).
// Node-side: it reads the production build in dist/ that the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const BASE_DIR = join(ROOT, 'docs/delivery/WI-20261221-01');

test('budget: no image added under public/, gzipped JavaScript ≤ the recorded base + 100 B per file over three (NFR-65)', () => {
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const added = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/').split('\n').filter(Boolean);
  expect(added.filter((f) => /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(f))).toEqual([]);
  const recorded = readdirSync(BASE_DIR).filter((f) => /^merge-base-js-.*\.json$/.test(f));
  expect(recorded, `${BASE_DIR}: exactly one recorded JS base`).toHaveLength(1);
  const { ref, gzipBytes: baseBytes } = JSON.parse(readFileSync(join(BASE_DIR, recorded[0]!), 'utf8')) as { ref: string; gzipBytes: number };
  const assets = join(ROOT, 'dist/assets');
  const head = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
  const n = readdirSync(join(ROOT, 'dist/music')).filter((f) => /\.mp3$/i.test(f)).length;
  const bound = baseBytes + 100 * Math.max(0, n - 3);
  console.log(`AC-FE-12 a: gzipped JS ${head} B at HEAD against ${baseBytes} B at ${ref}: ${head - baseBytes} B, bound ${bound} B with ${n} music files`);
  test.info().annotations.push({ type: 'gzip-js-bytes', description: String(head) });
  expect(head).toBeLessThanOrEqual(bound);
});
