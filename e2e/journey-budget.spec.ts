// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image. WI-20261223-01 AC-FE-13 (NFR-90, NFR-91, DRV-05):
// the gzipped JavaScript is at most 10,240 B and the gzipped CSS at most 4,096 B over the item's base. WI-20261223-02
// AC-FE-17 (NFR-105, NFR-133, FR-265): that base is records/budget-base.md's (T-FE-11: main after WI-20261223-03, which replaces that item's own base); an image added
// under public/ or src/ since the merge base fails unless it is New Year art (its role folders, bg/ and anim/), and so does
// a data:image/ URL in src/ and any plate or mockup file. Node-side: it reads the production build in dist/ that the e2e
// web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const BASE = join(ROOT, 'docs/delivery/WI-20261223-02/records/budget-base.md');
const ALLOWANCE = { js: 10_240, css: 4_096 } as const;
const IMAGE = /\.(png|webp|jpe?g|gif|svg|avif|bmp|ico)$/i;

/** WI-20261223-02's own art: `<role id>/`, `bg/` and `anim/` under its theme folder. */
const NY_ART = /^public\/art\/themes\/newyear\/([VWIN]\d{3}|bg|anim)\//;

const strayImages = (files: string[]) => files.filter((f) => IMAGE.test(f) && !NY_ART.test(f));

test('budget: images: none added under public/ or src/ since the merge base, and no data:image/ in src/ (NFR-91)', () => {
  expect(strayImages(['public/art/themes/christmas/index.json', 'src/arena/decor.ts'])).toEqual([]);
  expect(strayImages(['public/art/snow.png', 'src/arena/tree.svg', 'public/art/themes/christmas/V001/run.webp', 'public/art/themes/newyear/board.png'])).toHaveLength(4);
  expect(strayImages(['public/art/themes/newyear/V001/run.webp', 'public/art/themes/newyear/bg/s1/mid.webp', 'public/art/themes/newyear/anim/lion.webp'])).toEqual([]);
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
  test(`budget: gzipped ${kind.toUpperCase()} ≤ the recorded base + ${ALLOWANCE[kind]} B (NFR-90, NFR-105)`, () => {
    const base = readFileSync(BASE, 'utf8');
    const ref = /\*\*Commit:\*\* `([0-9a-f]+)`/.exec(base)![1]!;
    const baseBytes = Number(new RegExp(`^\\| ${kind.toUpperCase()} \\| ([\\d,]+) \\|`, 'm').exec(base)![1]!.replaceAll(',', ''));
    expect(baseBytes).toBeGreaterThan(1_000);
    const assets = join(ROOT, process.env.BUDGET_DIST ?? 'dist', 'assets'); // BUDGET_DIST: a run built to its own outDir
    const head = readdirSync(assets)
      .filter((f) => f.endsWith(`.${kind}`))
      .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
    console.log(`AC-FE-17: gzipped ${kind} ${head} B at HEAD against ${baseBytes} B at ${ref}: +${head - baseBytes} B of ${ALLOWANCE[kind]} B`);
    test.info().annotations.push({ type: `gzip-${kind}-bytes`, description: String(head) });
    expect(head).toBeLessThanOrEqual(baseBytes + ALLOWANCE[kind]);
  });
}

test('budget: plate: no plate or mockup file under public/, src/ or dist/ (WI-20261223-02 AC-FE-17, FR-265)', () => {
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [d.name]));
  const files = ['public', 'src', process.env.BUDGET_DIST ?? 'dist'].flatMap((d) => walk(join(ROOT, d)));
  expect(files.length).toBeGreaterThan(100);
  expect(files.filter((f) => /virgo-tet/i.test(f))).toEqual([]);
});
