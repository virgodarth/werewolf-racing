// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image. WI-20261223-01 AC-FE-13 (NFR-90, NFR-91, DRV-05):
// the gzipped JavaScript is at most 10,240 B and the gzipped CSS at most 4,096 B over this item's merge base, recorded in
// docs/delivery/WI-20261223-01/merge-base-{js,css}-*.json (T-FE-01); every new part is code-drawn, so any image file added
// under public/ or src/ since the merge base fails, and so does a data:image/ URL in src/. Node-side: it reads the
// production build in dist/ that the e2e web server just built.
// WI-20261223-03 AC-FE-09 (NFR-123, DRV-05): the bases are now this item's, in docs/delivery/WI-20261223-03/
// merge-base-{js,css}-*.json, re-taken at the merge base 0bb89f6; the same allowances.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const BASE_DIR = join(ROOT, 'docs/delivery/WI-20261223-03');
const ALLOWANCE = { js: 10_240, css: 4_096 } as const;
const IMAGE = /\.(png|webp|jpe?g|gif|svg|avif|bmp|ico)$/i;

const strayImages = (files: string[]) => files.filter((f) => IMAGE.test(f));

test('budget: images: none added under public/ or src/ since the merge base, and no data:image/ in src/ (NFR-91)', () => {
  expect(strayImages(['public/art/themes/christmas/index.json', 'src/arena/decor.ts'])).toEqual([]);
  expect(strayImages(['public/art/snow.png', 'src/arena/tree.svg', 'public/art/themes/christmas/V001/run.webp'])).toHaveLength(3);
  const base = git('merge-base', 'HEAD', 'main').slice(0, 7);
  const committed = git('diff', '--name-only', '--diff-filter=A', base, '--', 'public/', 'src/').split('\n');
  const untracked = git('ls-files', '--others', '--exclude-standard', '--', 'public/', 'src/').split('\n');
  expect(strayImages([...committed, ...untracked].filter(Boolean))).toEqual([]);
  let dataUrls = '';
  try {
    dataUrls = git('grep', '-n', 'data:image/', '--', 'src');
  } catch {
    // git grep exits 1 when nothing matches
  }
  expect(dataUrls).toBe('');
});

for (const kind of ['js', 'css'] as const) {
  test(`budget: gzipped ${kind.toUpperCase()} ≤ the recorded base + ${ALLOWANCE[kind]} B (NFR-90)`, () => {
    const recorded = readdirSync(BASE_DIR).filter((f) => new RegExp(`^merge-base-${kind}-.*\\.json$`).test(f));
    expect(recorded, `${BASE_DIR}: exactly one recorded ${kind} base`).toHaveLength(1);
    const { ref, gzipBytes: baseBytes } = JSON.parse(readFileSync(join(BASE_DIR, recorded[0]!), 'utf8')) as { ref: string; gzipBytes: number };
    const assets = join(ROOT, process.env.BUDGET_DIST ?? 'dist', 'assets'); // BUDGET_DIST: a run built to its own outDir
    const head = readdirSync(assets)
      .filter((f) => f.endsWith(`.${kind}`))
      .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
    console.log(`AC-FE-13: gzipped ${kind} ${head} B at HEAD against ${baseBytes} B at ${ref}: +${head - baseBytes} B of ${ALLOWANCE[kind]} B`);
    test.info().annotations.push({ type: `gzip-${kind}-bytes`, description: String(head) });
    expect(head).toBeLessThanOrEqual(baseBytes + ALLOWANCE[kind]);
  });
}
