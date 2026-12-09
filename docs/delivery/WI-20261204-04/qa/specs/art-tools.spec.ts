// DRAFT for Part 2. CLI-only: Playwright Test is the runner, no page is opened.
// Assumes QA helper e2e/fixtures/make_fixture.py: `make_fixture.py <kind> <outdir>`
// builds a valid base set (kind "valid") or the base set with ONE defect (other kinds).
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PY = '.venv-art/bin/python';
const CHK = ['tools/art/check_sprites.py'];
const PACK = ['tools/art/pack_strips.py'];
const run = (args: string[]) => {
  const r = spawnSync(PY, args, { encoding: 'utf8' });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
};
const fixture = (kind: string) => {
  const dir = mkdtempSync(join(tmpdir(), `qa-${kind}-`));
  const r = run(['e2e/fixtures/make_fixture.py', kind, dir]);
  expect(r.code, r.out).toBe(0);
  return dir;
};
const failsWith = (kind: string, clause: string) => {
  const r = run([...CHK, fixture(kind)]);
  expect(r.code, r.out).toBe(1);
  expect(r.out).toMatch(new RegExp(`V001\\s+\\(?${clause}\\)?`));
};

test('TC-01 valid set passes; 6-frame idle fails (b)', () => {
  const ok = run([...CHK, fixture('valid')]);
  expect(ok.code, ok.out).toBe(0);
  failsWith('idle-6-cells', 'b');
});
test('TC-02 run of 7 cells fails (b)', () => failsWith('run-896', 'b'));
test.describe('TC-03 baseline (c)', () => {
  for (const k of ['pixel-row-121', 'pixel-row-5', 'idle-no-row-119']) test(k, () => failsWith(k, 'c'));
});
test('TC-04 stray alpha: checker fails (d), packer cleans', () => {
  failsWith('alpha-2-251-rgb', 'd');
  const out = mkdtempSync(join(tmpdir(), 'qa-pack-'));
  const p = run([...PACK, '--frames', fixture('stray-frames'), '--anim', 'run', '--out', out]);
  expect(p.code, p.out).toBe(0);
  const c = run([...CHK, out, '--ids', 'V001']);
  expect(c.out).not.toMatch(/V001\s+\(?d\)?/);
});
test.describe('TC-05 consistency', () => {
  const rows: [string, string][] = [['run-identical-cells', 'g'], ['run-cell5-eq-cell1', 'g'], ['idle-cell-15pct-tall', 'f'], ['centroid-90', 'e']];
  for (const [k, c] of rows) test(k, () => failsWith(k, c));
});
test('TC-06 heavy set warns, exit 0', () => {
  const r = run([...CHK, fixture('webp-700kb')]);
  expect(r.code, r.out).toBe(0);
  expect(r.out).toMatch(/V001.*\(?h\)?/s);
});
test.describe('TC-07 provenance (i)', () => {
  for (const k of ['no-provenance', 'code-no-disclosure', 'run-sha-mismatch']) test(k, () => failsWith(k, 'i'));
});
test('TC-08 forbidden words (j)', () => {
  const d = fixture('banned-words');
  const r = run([...CHK, '--concepts-only', '--ids', 'V001,W076', '--concepts', join(d, 'visual-concepts.json')]);
  expect(r.code, r.out).toBe(1);
  expect(r.out).toMatch(/V001.*j/s); expect(r.out).toMatch(/W076.*j/s);
});
test('TC-02/Q09 wrong geometry (b)', () => { for (const k of ['h127', 'h129', 'w1032', 'h256']) failsWith(k, 'b'); });
test('TC-Q11 alpha boundaries (d)', () => {
  for (const k of ['alpha-1', 'alpha-3', 'alpha-249', 'alpha-254', 'rgb-under-0']) failsWith(k, 'd');
  for (const k of ['alpha-4', 'alpha-248']) expect(run([...CHK, fixture(k)]).code).toBe(0);
});
test('TC-Q12 centroid boundary (e)', () => {
  for (const k of ['centroid-52', 'centroid-76']) expect(run([...CHK, fixture(k)]).code).toBe(0);
  for (const k of ['centroid-51', 'centroid-77']) failsWith(k, 'e');
});
test('TC-Q21 usage errors exit 2, no traceback', () => {
  for (const a of [[], ['--nope'], ['x', '--batch', 'abc'], ['x', '--report']]) {
    const r = run([...CHK, ...a]);
    expect(r.code, r.out).toBe(2);
    expect(r.out).not.toMatch(/Traceback/);
  }
});
test('TC-Q22 --report exits 0 and has a row per role folder', () => {
  const d = fixture('mixed-pass-fail');
  const rep = join(d, 'r.md');
  const r = run([...CHK, d, '--report', rep]);
  expect(r.code, r.out).toBe(0);
  expect(readFileSync(rep, 'utf8').match(/^\| [VWIN]\d{3} /gm)?.length).toBe(2);
});
test('TC-Q23 self-tests exit 0', () => {
  for (const s of ['check_sprites.py', 'pack_strips.py']) {
    const r = run([`tools/art/${s}`, '--self-test']);
    expect(r.code, r.out).toBe(0);
  }
});
test('TC-Q35 packer refuses frame counts other than 8', () => {
  for (const n of [0, 1, 7, 9]) {
    const out = mkdtempSync(join(tmpdir(), 'qa-pack-'));
    const r = run([...PACK, '--frames', fixture(`frames-${n}`), '--anim', 'run', '--out', out]);
    expect(r.code, r.out).toBe(1);
  }
});
test('TC-Q30..Q33 portraits', () => {
  for (const k of ['portraits-absent', 'portraits-empty', 'portraits-valid']) expect(run([...CHK, '--portraits', fixture(k)]).code).toBe(0);
  for (const k of ['p255', 'p257', 'p-pixel-diff', 'p-webp-only', 'p-bad-name']) expect(run([...CHK, '--portraits', fixture(k)]).code).toBe(1);
});
test('TC-10 gates (l)', () => {
  for (const k of ['gate-2-missing', 'gate-quote-not-in-handoff', 'gate-date-not-later', 'role-in-no-batch']) {
    const r = run([...CHK, `${fixture(k)}/public/art/sprites`, '--gates']);
    expect(r.code, r.out).toBe(1); expect(r.out).toMatch(/\(?l\)?/);
  }
});
test('TC-13 lookalike warns, public guard fails', () => {
  const d = fixture('lookalike-shift2');
  const r = run([...CHK, d]);
  expect(r.out).toMatch(/\(?k\)?.*werewolf/is);
  expect(r.out).toMatch(/112 example frames/);
  expect(run([...CHK, `${fixture('lookalike-in-public')}/public/art/sprites`, '--public-guard']).code).toBe(1);
});
test('TC-Q01 README has 7 headings', () => {
  const t = readFileSync('art/README.md', 'utf8');
  const n = (t.match(/^## (Route|Disclosure|Make or re-make a role|Frame table|Byte budget|Checker rules|Rights rules)$/gm) ?? []).length;
  expect(n).toBe(7);
});
test('TC-Q02 requirements pins', () => {
  const t = readFileSync('tools/art/requirements.txt', 'utf8');
  expect((t.match(/^(numpy|Pillow)==/gm) ?? []).length).toBe(2);
});
test('TC-Q04 ignore rules', () => {
  const ig = (...p: string[]) => spawnSync('git', ['check-ignore', '-q', ...p]).status;
  expect(ig('.venv-art', 'art/work', 'art/pilot')).toBe(0);
  expect(ig('art/concepts', 'art/batches', 'public/art')).toBe(1);
});
