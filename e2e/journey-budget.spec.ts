// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image under public/ and, for WI-20261218-01 (Brief v2 Q-103,
// orchestrator ruling), at most 64,213 B of gzipped JavaScript over 8c2f911's recorded figure (spike/merge-base-js-8c2f911.json).
// Node-side: it reads the production build in dist/ that the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const SPIKE = join(ROOT, 'docs/delivery/WI-20261211-01/spike');
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

test('budget: no image added under public/, added gzipped JavaScript ≤ 62.7 KB against 8c2f911', () => {
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const added = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/').split('\n').filter(Boolean);
  expect(added.filter((f) => /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(f))).toEqual([]);
  // SB-WI-20261218-01-v1 AC-FE-06 a (A-463): the JS base is the journey's recorded 8c2f911 figure, whatever the merge base.
  const recorded = join(SPIKE, 'merge-base-js-8c2f911.json');
  expect(existsSync(recorded), `${recorded}: the journey's recorded JS base`).toBe(true);
  const { ref, gzipBytes: baseBytes } = JSON.parse(readFileSync(recorded, 'utf8')) as { ref: string; gzipBytes: number };
  const assets = join(ROOT, 'dist/assets');
  const head = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
  console.log(`AC-FE-15 b: gzipped JS ${head} B at HEAD against ${baseBytes} B at ${ref}: +${((head - baseBytes) / 1024).toFixed(1)} KB`);
  // SB-WI-20261218-01-v2 Q-103: for this item the bound is the measured growth at 0b1bff7, 64,213 B (62.7 KB), not 40 KB.
  expect(head - baseBytes).toBeLessThanOrEqual(64_213);
});
