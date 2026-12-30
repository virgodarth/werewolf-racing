// AC-FE-15 b (NFR-42, A-349, A-388; DRV-03): the journey adds no image. WI-20261224-01 AC-FE-15 (NFR-168, D-1): the
// gzipped JavaScript is at most 15,360 B and the gzipped CSS at most 4,096 B over records/budget-base.md's commit (it
// replaces WI-20261223-02's base and 10,240 B). An image added under public/ or src/ since the merge base fails unless it
// is that item's Tết art (New Year's bg/, anim/, props/, ui/ and stands/) or the one stand of Normal or Christmas (Q-15),
// or in a new theme's own folders (WI-20261227-02),
// and so does a data:image/ URL in src/ and any plate or mockup file. Node-side: it reads the production build in dist/
// that the e2e web server just built.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd(); // playwright runs from the repository root
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const BASE = join(ROOT, 'docs/delivery/WI-20261224-01/records/budget-base.md');
const ALLOWANCE = { js: 15_360, css: 4_096 } as const;
const IMAGE = /\.(png|webp|jpe?g|gif|svg|avif|bmp|ico)$/i;

/** WI-20261224-01's own art, by the design spec's file list; no role folder: this item draws no character. */
const SUITE_ART = /^public\/art\/(themes\/newyear\/(bg|anim|props|ui|stands)\/.+|sprites\/stands\/plain\.webp|themes\/christmas\/stands\/porch\.webp)$/;

/** WI-20261227-02 AC-FE-07: where a theme after Normal, Christmas and New Year may add pictures. No .png: the game loads none. */
const NEW_THEME_ART = /^public\/art\/themes\/(?!(?:christmas|newyear)\/)[a-z0-9-]+\/(?:([VWIN]\d{3})\/(?:[a-z]+\.webp|\1\.rig\.svg)|(?:bg|anim|props|ui|stands)\/.+\.webp)$/;

const strayImages = (files: string[]) => files.filter((f) => IMAGE.test(f) && !SUITE_ART.test(f) && !NEW_THEME_ART.test(f));

test('budget: images: none added under public/ or src/ since the merge base, and no data:image/ in src/ (NFR-91)', () => {
  expect(strayImages(['public/art/themes/christmas/index.json', 'src/arena/decor.ts'])).toEqual([]);
  expect(strayImages(['public/art/snow.png', 'src/arena/tree.svg', 'public/art/themes/christmas/V001/run.webp', 'public/art/themes/newyear/board.png', 'public/art/themes/newyear/V001/run.webp', 'public/art/sprites/stands/other.webp'])).toHaveLength(6);
  const suite = ['bg/screens/street-wide', 'anim/dragon', 'props/stalls', 'ui/setup', 'stands/dinh'].map((f) => `public/art/themes/newyear/${f}.webp`);
  expect(strayImages([...suite, 'public/art/sprites/stands/plain.webp', 'public/art/themes/christmas/stands/porch.webp'])).toEqual([]);
  const added = (id: string, files: string[]) => files.map((f) => `public/art/themes/${id}/${f}`);
  const allowed = ['V001/run.webp', 'N195/celebrate.webp', 'V001/V001.rig.svg', 'bg/s1/mid.webp', 'bg/screens/street-wide.webp', 'anim/sun.webp', 'props/drum.webp', 'ui/setup.webp', 'stands/boat.webp'];
  expect(strayImages(added('mid-autumn', allowed))).toEqual([]);
  const refused = [...added('mid-autumn', ['V001/run.png', 'V001/W076.rig.svg', 'V001/V001.svg', 'V001/old/run.webp', 'X001/run.webp', 'board.webp', 'bg/s1/mid.png', 'ui/icon.svg', 'stands/boat.jpg', 'photos/a.webp']), ...added('christmas', ['V001/run.webp', 'bg/s1/mid.webp', 'ui/setup.webp']), ...added('newyear', ['V001/run.webp', 'V001/V001.rig.svg']), 'public/art/sprites/V001/run.webp', 'src/themes/mid-autumn/V001/run.webp'];
  expect(strayImages(refused)).toEqual(refused);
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
  test(`budget: gzipped ${kind.toUpperCase()} ≤ the recorded base + ${ALLOWANCE[kind]} B (NFR-168)`, () => {
    const base = readFileSync(BASE, 'utf8');
    const ref = /\*\*Commit:\*\* `([0-9a-f]+)`/.exec(base)![1]!;
    const baseBytes = Number(new RegExp(`^\\| ${kind.toUpperCase()} \\| ([\\d,]+) \\|`, 'm').exec(base)![1]!.replaceAll(',', ''));
    expect(baseBytes).toBeGreaterThan(1_000);
    const assets = join(ROOT, process.env.BUDGET_DIST ?? 'dist', 'assets'); // BUDGET_DIST: a run built to its own outDir
    const head = readdirSync(assets)
      .filter((f) => f.endsWith(`.${kind}`))
      .reduce((a, f) => a + gzipSync(readFileSync(join(assets, f))).length, 0);
    console.log(`AC-FE-15: gzipped ${kind} ${head} B at HEAD against ${baseBytes} B at ${ref}: +${head - baseBytes} B of ${ALLOWANCE[kind]} B`);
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
