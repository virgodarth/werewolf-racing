// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image under public/ and, for WI-20261220-01 AC-FE-06 a
// (NFR-62, Q-102 (b)), at most 1,024 B of gzipped JavaScript over e629d2a's recorded 475,554 B with the three music files,
// plus 100 B for each further .mp3 in dist/music/ (docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json).
// Node-side: it reads the production build in dist/ that the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

test('budget: no image added under public/, added gzipped JavaScript ≤ 1,024 B + 100 B per file over three against e629d2a', () => {
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const added = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/').split('\n').filter(Boolean);
  expect(added.filter((f) => /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(f))).toEqual([]);
  const recorded = join(ROOT, 'docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json');
  expect(existsSync(recorded), `${recorded}: the JS base Virgo set under Q-102 (b)`).toBe(true);
  const { ref, gzipBytes: baseBytes } = JSON.parse(readFileSync(recorded, 'utf8')) as { ref: string; gzipBytes: number };
  const assets = join(ROOT, 'dist/assets');
  const head = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
  const n = readdirSync(join(ROOT, 'dist/music')).filter((f) => /\.mp3$/i.test(f)).length;
  const bound = 1_024 + 100 * Math.max(0, n - 3);
  console.log(`AC-FE-06 a: gzipped JS ${head} B at HEAD against ${baseBytes} B at ${ref}: +${head - baseBytes} B, bound ${bound} B with ${n} music files`);
  test.info().annotations.push({ type: 'added-gzip-js-bytes', description: String(head - baseBytes) });
  expect(head - baseBytes).toBeLessThanOrEqual(bound);
});
