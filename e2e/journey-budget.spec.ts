// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image under public/ and at most 40 KB of gzipped JavaScript
// against the merge base's recorded figure (spike/merge-base-js-<ref>.json, written by measure-7a.mjs). Node-side: it reads
// the production build in dist/ that the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const SPIKE = join(ROOT, 'docs/delivery/WI-20261211-01/spike');
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

test('budget: no image added under public/, added gzipped JavaScript ≤ 40 KB against the merge base', () => {
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const added = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/').split('\n').filter(Boolean);
  expect(added.filter((f) => /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(f))).toEqual([]);
  const recorded = join(SPIKE, base === '267ef30' ? 'merge-base-js.json' : `merge-base-js-${base}.json`);
  expect(existsSync(recorded), `${recorded}: run measure-7a.mjs once to record the merge base`).toBe(true);
  const baseBytes = (JSON.parse(readFileSync(recorded, 'utf8')) as { gzipBytes: number }).gzipBytes;
  const assets = join(ROOT, 'dist/assets');
  const head = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
  console.log(`AC-FE-15 b: gzipped JS ${head} B at HEAD against ${baseBytes} B at ${base}: +${((head - baseBytes) / 1024).toFixed(1)} KB`);
  expect(head - baseBytes).toBeLessThanOrEqual(40 * 1024);
});
