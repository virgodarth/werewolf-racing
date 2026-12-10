import { describe, expect, it } from 'vitest';
import * as gameModule from './game';
import * as indexModule from './index';
import { findHits, scan } from './test-support/lexer';

// Every .ts file under src/, as text, keyed by its path from the project root ('/src/engine/game.ts').
const SOURCES = import.meta.glob<string>('/src/**/*.ts', { query: '?raw', import: 'default', eager: true });

const isTestFile = (path: string) => path.endsWith('.test.ts') || path.startsWith('/src/engine/test-support/');
const SHIPPED = Object.keys(SOURCES).filter((p) => !isTestFile(p)).sort();
const SHIPPED_ENGINE = SHIPPED.filter((p) => p.startsWith('/src/engine/'));
const src = (path: string) => SOURCES[path] as string;

/** Resolves a relative specifier to a source path, or returns it unchanged when it is not relative. */
function resolve(from: string, spec: string): string {
  if (!spec.startsWith('./') && !spec.startsWith('../')) return spec;
  const base = new URL(spec, `file://${from}`).pathname;
  for (const candidate of [base, `${base}.ts`, `${base}/index.ts`]) if (candidate in SOURCES) return candidate;
  return base;
}
const importsOf = (path: string) => scan(src(path)).importSources.map((s) => resolve(path, s));

function reachable(from: string): Set<string> {
  const seen = new Set<string>();
  const todo = [from];
  while (todo.length > 0) {
    const p = todo.pop() as string;
    if (seen.has(p)) continue;
    seen.add(p);
    if (p in SOURCES) todo.push(...importsOf(p));
  }
  return seen;
}

describe('engine boundaries (AC-FE-12, TC-11)', () => {
  it('finds the engine sources', () => {
    for (const f of ['game.ts', 'race.ts', 'winner.ts', 'clock.ts', 'rng.ts', 'roles.ts', 'leaderboard.ts', 'types.ts', 'index.ts', 'pacing.ts', 'places.ts']) {
      expect(SHIPPED_ENGINE).toContain(`/src/engine/${f}`);
    }
    expect(SHIPPED).toContain('/src/main.ts');
    expect(SHIPPED).not.toContain('/src/engine/test-support/lexer.ts');
  });

  it('AC-FE-12 a, AC-FE-07 a: only game.ts imports roles.ts; race, winner, clock, pacing and places reach no role code', () => {
    const importers = SHIPPED.filter((p) => importsOf(p).includes('/src/engine/roles.ts'));
    expect(importers).toEqual(['/src/engine/game.ts']);
    for (const f of ['race.ts', 'winner.ts', 'clock.ts', 'pacing.ts', 'places.ts']) {
      const reach = reachable(`/src/engine/${f}`);
      expect(reach.has('/src/engine/roles.ts')).toBe(false);
      expect(reach.has('/src/engine/game.ts')).toBe(false);
    }
  });

  it('AC-FE-12 b: no time or entropy source and no non-relative import in shipped engine code', () => {
    const hits = SHIPPED_ENGINE.map((p) => [p, findHits(src(p))] as const).filter(([, h]) => h.length > 0);
    expect(hits).toEqual([]);
  });

  it('AC-FE-12 c, AC-FE-02 f: no identifier `name` in race.ts, winner.ts, clock.ts, pacing.ts or places.ts', () => {
    for (const f of ['race.ts', 'winner.ts', 'clock.ts', 'pacing.ts', 'places.ts']) {
      expect(scan(src(`/src/engine/${f}`)).identifiers).not.toContain('name');
    }
  });

  it('AC-FE-12 d1: index.ts exports exactly createGame and validateRegistry at runtime', () => {
    expect(Object.keys(indexModule).sort()).toEqual(['createGame', 'validateRegistry']);
  });

  it('AC-FE-12 d2: game.ts exports exactly createGame, validateRegistry and newGameWithRules at runtime', () => {
    expect(Object.keys(gameModule).sort()).toEqual(['createGame', 'newGameWithRules', 'validateRegistry']);
  });

  it('AC-FE-12 d3: createGame declares exactly one parameter', () => {
    expect(indexModule.createGame.length).toBe(1);
  });

  it('AC-FE-12 d4: shipped files outside src/engine import no engine path but index.ts', () => {
    for (const p of SHIPPED.filter((f) => !f.startsWith('/src/engine/'))) {
      const engineImports = importsOf(p).filter((i) => i.startsWith('/src/engine/'));
      expect(engineImports.every((i) => i === '/src/engine/index.ts')).toBe(true);
    }
  });

  it('AC-FE-12 d5: newGameWithRules is named only in game.ts, testing.ts and test files', () => {
    const naming = SHIPPED.filter((p) => scan(src(p)).identifiers.includes('newGameWithRules'));
    expect(naming.every((p) => p === '/src/engine/game.ts' || p === '/src/engine/testing.ts')).toBe(true);
    expect(naming).toContain('/src/engine/game.ts');
  });

  it('AC-FE-12 d6: no shipped file imports testing.ts', () => {
    expect(SHIPPED.filter((p) => importsOf(p).includes('/src/engine/testing.ts'))).toEqual([]);
  });

  it('AC-FE-12 d (RV-01): a real game exposes no path to other rules or to draw counts', () => {
    const game = indexModule.createGame([]);
    const METHODS = ['advance', 'celebrationStarted', 'confirmSetup', 'newRace', 'restart', 'revealDone', 'skipToResults', 'snapshot', 'startRace', 'stopRace'];
    expect(Object.getPrototypeOf(game)).toBe(Object.prototype);
    expect(game.constructor).toBe(Object);
    expect(Reflect.ownKeys(game).map(String).sort()).toEqual(METHODS);
    // Walk every value reachable through properties and prototypes, functions included.
    const seen = new Set<unknown>();
    const todo: unknown[] = [game];
    while (todo.length > 0) {
      const v = todo.pop();
      if ((typeof v !== 'object' && typeof v !== 'function') || v === null || seen.has(v)) continue;
      seen.add(v);
      if (v === Object || v === Function || v === Object.prototype || v === Function.prototype) continue;
      for (const key of Reflect.ownKeys(v)) {
        expect(key).not.toBe('drawCounts');
        const d = Reflect.getOwnPropertyDescriptor(v, key);
        if (d && 'value' in d) todo.push(d.value);
      }
      todo.push(Object.getPrototypeOf(v));
    }
    // Every reachable function is a plain method, not a class that builds games.
    for (const v of seen) {
      if (typeof v === 'function' && v !== Object && v !== Function) {
        expect(() => Reflect.construct(v as new () => unknown, [[], { baseCrossSeconds: 5 }])).toThrow(TypeError);
      }
    }
  });

  it('the boundary checks catch a planted violation', () => {
    expect(findHits("import { now } from './clock'; const t = performance.now();")).toEqual(['performance']);
    expect(scan("import { dealRoles } from './roles';").importSources.map((s) => resolve('/src/engine/race.ts', s))).toEqual([
      '/src/engine/roles.ts',
    ]);
  });
});
