// TC-11 lexer fixtures (AC-FE-12 e). ASSUMED API (test-support/lexer.ts, not in the frozen sketch):
//   findHits(source: string): string[]   // banned identifier tokens and non-relative import specifiers, in order
import { describe, expect, it } from 'vitest';
import { findHits } from './test-support/lexer';
describe('lexer fixtures', () => {
  it.each([
    ['const processed = isValidDate(renamed, filename); // no crypto, performance or Date here'],
    ['const q = `a ${"b}"} c`; const r = /\\/\\/ crypto [/]/;'],
  ])('no hit: %s', (src) => expect(findHits(src)).toEqual([]));
  it.each([
    ['const s = "http://x"; const t = Date.now();', ['Date']],
    ['const m = `step ${Date.now()}`;', ['Date']],
    ['/* performance */ const p = process.hrtime();', ['process', 'hrtime']],
    ['const n = Math.random();', ['random']],
    ['return /["\']/.test(s); const t = Date.now();', ['Date']],
    ['i++ / 2; const u = Date.now();', ['Date']],
    ['const { random } = Math;', ['random']],
  ])('hits: %s', (src, hits) => expect(findHits(src)).toEqual(hits));
  it('import { randomBytes } from node:crypto hits (count of hits is a Gap: G-04)', () => {
    const h = findHits("import { randomBytes } from 'node:crypto';"); expect(h.length).toBeGreaterThanOrEqual(1);
  });
  it.each(['crypto', 'node:crypto', 'perf_hooks', 'node:perf_hooks', 'timers', 'node:timers', 'timers/promises', 'lodash'])('non-relative import "%s" is a hit; "./x" and "../x" are not', (s) => {
    expect(findHits(`import a from '${s}';`).length).toBeGreaterThan(0);
    expect(findHits(`const a = require('${s}');`).length).toBeGreaterThan(0);
    expect(findHits(`const a = await import('${s}');`).length).toBeGreaterThan(0);
    expect(findHits(`import a from './x'; import b from '../y'; export * from './z';`)).toEqual([]);
  });
  it('regex after a keyword is skipped, division after ) is not', () => {
    expect(findHits('x = (a) / 2; y = Date;')).toEqual(['Date']);
    expect(findHits('if (a) { return /Date|crypto/.test(s); }')).toEqual([]);
  });
});
