import { describe, expect, it } from 'vitest';
import { findHits, scan } from './test-support/lexer';

describe('boundary lexer (AC-FE-12 e)', () => {
  it('AC-FE-12 e: no hit for look-alike names, comments, strings, templates and regex literals', () => {
    expect(findHits('const processed = isValidDate(renamed, filename); // no crypto, performance or Date here')).toEqual([]);
    expect(findHits('const q = `a ${"b}"} c`; const r = /\\/\\/ crypto [/]/;')).toEqual([]);
  });

  it('AC-FE-12 e: a hit after a string with //, inside ${…}, after a block comment, and for Math.random', () => {
    expect(findHits('const s = "http://x"; const t = Date.now();')).toEqual(['Date']);
    expect(findHits('const m = `step ${Date.now()}`;')).toEqual(['Date']);
    expect(findHits('/* performance */ const p = process.hrtime();')).toEqual(['process', 'hrtime']);
    expect(findHits('const n = Math.random();')).toEqual(['random']);
  });

  it('AC-FE-12 e: regex after return, division after ++, destructured random, a node: import', () => {
    expect(findHits(`return /["']/.test(s); const t = Date.now();`)).toEqual(['Date']);
    expect(findHits('i++ / 2; const u = Date.now();')).toEqual(['Date']);
    expect(findHits('const { random } = Math;')).toEqual(['random']);
    expect(findHits("import { randomBytes } from 'node:crypto';")).toEqual(['randomBytes', 'node:crypto']);
  });

  it('reads import sources from from-clauses, bare imports, import() and require()', () => {
    const src = [
      "import { a } from './a';",
      "export { b } from '../b';",
      "import './side';",
      "const c = await import('perf_hooks');",
      "const d = require('timers/promises');",
      'const e = (x) / y; const f = `t ${ {k: 1}.k } u`;',
    ].join('\n');
    expect(scan(src).importSources).toEqual(['./a', '../b', './side', 'perf_hooks', 'timers/promises']);
    expect(findHits(src)).toEqual(['perf_hooks', 'timers/promises']);
  });

  it('AC-FE-12 b, e (RV-03): an identifier escape in code is a hit; escapes in strings are not', () => {
    expect(findHits('const t = \\u0044ate.now();')).toEqual(['\\']);
    expect(findHits('const n = Math.\\u{72}andom();')).toEqual(['\\']);
    expect(findHits('const s = "\\u0044ate"; const r = /\\d/;')).toEqual([]);
  });

  it('treats a slash after ) ] an identifier or a number as division', () => {
    expect(findHits('const a = (b) / c / Date;')).toEqual(['Date']);
    expect(findHits('const a = x[1] / 2 / Date;')).toEqual(['Date']);
    expect(findHits('const a = 4 / 2 / Date;')).toEqual(['Date']);
  });
});
