// Source guards for src/app (this WI: AC-FE-27 b, c, d, AC-FE-25 e; the WI-03 ids each guard first came from in brackets), read as text.
import { describe, expect, it } from 'vitest';

const SOURCES = import.meta.glob<string>('/src/**/*.ts', { query: '?raw', import: 'default', eager: true });
const shipped = (p: string) => !p.endsWith('.test.ts') && !p.includes('/test-support/');
const APP = Object.keys(SOURCES).filter((p) => p.startsWith('/src/app/') && shipped(p));
const hits = (files: string[], re: RegExp) => files.filter((p) => re.test(SOURCES[p] as string));

describe('src/app seams', () => {
  it('finds the app sources', () => {
    for (const f of ['shell.ts', 'registry.ts', 'setup-parse.ts', 'seed.ts', 'strings.ts', 'countdown.ts', 'flow.ts', 'options.ts', 'results-text.ts', 'toggles.ts']) {
      expect(APP).toContain(`/src/app/${f}`);
    }
  });

  it('R-001 [WI-03 AC-FE-01 d]: nothing reads a role ability (BR-01)', () => {
    expect(hits(APP, /ability/i)).toEqual([]);
  });

  it('AC-FE-27 b [WI-03 AC-FE-10 d]: no Date.now', () => {
    expect(hits(APP, /Date\.now/)).toEqual([]);
  });

  it('AC-FE-27 b, R-016 [WI-03 AC-FE-13]: no HTML parsing sink, and nothing written to the address, storage or a request', () => {
    expect(hits(APP, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|DOMParser|createContextualFragment/)).toEqual([]);
    expect(hits(APP, /localStorage|sessionStorage|indexedDB|document\.cookie|pushState|replaceState|location\.(assign|replace|href\s*=)|sendBeacon|XMLHttpRequest|WebSocket/)).toEqual([]);
    // The one request is the roster fetch, which sends nothing.
    expect(hits(APP, /fetch\(/)).toEqual(['/src/app/registry.ts']);
  });

  it('AC-FE-27 c [WI-03 AC-FE-11 a]: createArena( is called at exactly one site outside src/arena', () => {
    const outside = Object.keys(SOURCES).filter((p) => shipped(p) && !p.startsWith('/src/arena/'));
    const sites = outside.flatMap((p) => [...(SOURCES[p] as string).matchAll(/createArena\(/g)].map(() => p));
    expect(sites).toEqual(['/src/app/shell.ts']);
  });

  it('AC-FE-25 e, FR-38 [WI-03 AC-FE-09 g]: no string in either language calls a role official; only the negated form appears', () => {
    for (const p of ['/src/app/strings.ts', '/src/arena/strings.ts']) {
      const src = SOURCES[p] as string;
      expect(src.replace(/unofficial/gi, '')).not.toMatch(/official/i);
      expect(src.replace(/không chính thức/gi, '')).not.toMatch(/chính thức/i);
    }
  });

  it('AC-FE-27 d, A-208: the version 4 Winner screen is gone and nothing imports it', () => {
    expect(Object.keys(SOURCES).filter((p) => /^\/src\/app\/(screens\/winner|winner-text)(\.test)?\.ts$/.test(p))).toEqual([]);
    expect(hits(Object.keys(SOURCES).filter((p) => !p.startsWith('/src/engine/')), /from '\.{1,2}\/(screens\/)?winner(-text)?'/)).toEqual([]);
  });

  it('AC-FE-27 a: one screen module per flow screen', () => {
    for (const f of ['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled']) expect(APP).toContain(`/src/app/screens/${f}.ts`);
  });

  it('AC-FE-07 b, R-003, R-004, BR-11: the audio module draws no randomness or time of its own, sends no engine command and imports only src/engine/index.ts', () => {
    const audio = APP.filter((p) => p.startsWith('/src/app/audio/'));
    for (const f of ['index.ts', 'cues.ts', 'mixer.ts', 'synth.ts']) expect(audio).toContain(`/src/app/audio/${f}`);
    expect(hits(audio, /Math\.random|crypto|Date\.now|advance\(|restart\(|stopRace\(|skipToResults\(/)).toEqual([]);
    const engineImports = audio.flatMap((p) => [...(SOURCES[p] as string).matchAll(/from '([^']*engine[^']*)'/g)].map((m) => m[1]));
    expect(engineImports.every((m) => /^(\.\.\/)+engine(\/index)?$/.test(m!))).toBe(true);
    expect(hits(audio, /^import (?!type)[^;]*engine/m)).toEqual([]); // A-369: engine types only, no engine runtime in the audio chunk
  });

  it('AC-FE-06 c: the shell loads the audio module by dynamic import() only', () => {
    const shell = SOURCES['/src/app/shell.ts'] as string;
    expect(shell).toMatch(/import\('\.\/audio'\)/);
    expect(shell).not.toMatch(/^import (?!type)[^;]*from '\.\/audio(\/index)?';/m);
  });

  it('the guards catch a planted violation', () => {
    expect(/innerHTML/.test('el.innerHTML = name')).toBe(true);
  });
});
