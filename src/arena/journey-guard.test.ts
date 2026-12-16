// AC-FE-03 b and d (R-001, R-003, R-004, BR-15): scenery, ambient, tags and the overlay cannot reach the race. Read with
// the engine boundary test's lexer, so comments and strings never count and a renamed identifier still does.
import { describe, expect, it } from 'vitest';
import { scan } from '../engine/test-support/lexer';

const SOURCES = import.meta.glob<string>('/src/arena/*.ts', { query: '?raw', import: 'default', eager: true });
const src = (f: string) => {
  const s = SOURCES[`/src/arena/${f}`];
  if (s === undefined) throw new Error(`missing /src/arena/${f}`);
  return s;
};

const ENTROPY = ['random', 'crypto', 'getRandomValues', 'randomUUID', 'Date'];
const COMMANDS = ['advance', 'snapshot', 'startRace', 'restart', 'stopRace', 'skipToResults'];
const engineImports = (f: string) => scan(src(f)).importSources.filter((s) => /(^|\/)engine(\/|$)/.test(s));
const hits = (f: string, banned: string[]) => scan(src(f)).identifiers.filter((id) => banned.includes(id));

describe('scenery never changes the race: source guard (AC-FE-03 b, d)', () => {
  it.each(['journey.ts', 'ambient.ts', 'scenery.ts', 'scenery-draw.ts', 'tags.ts'])(
    '%s: no Math.random, crypto, Date.now, seed, engine command or engine import',
    (f) => {
      expect(hits(f, [...ENTROPY, 'seed', ...COMMANDS])).toEqual([]);
      expect(engineImports(f)).toEqual([]);
    },
  );

  it('overlay.ts: no entropy, seed or engine command; engine types from src/engine/index.ts only', () => {
    expect(hits('overlay.ts', [...ENTROPY, 'seed', ...COMMANDS])).toEqual([]);
    expect(engineImports('overlay.ts').every((s) => s === '../engine' || s === '../engine/index')).toBe(true);
    expect(src('overlay.ts')).toMatch(/import type \{[^}]*\} from '\.\.\/engine';/);
    expect(src('overlay.ts')).not.toMatch(/^import \{[^}]*\} from '\.\.\/engine/m);
  });

  it('arena.ts: no Math.random, crypto or Date.now; engine imports through src/engine/index.ts only', () => {
    expect(hits('arena.ts', ENTROPY)).toEqual([]);
    expect(engineImports('arena.ts').every((s) => s === '../engine' || s === '../engine/index')).toBe(true);
  });

  it('the guard itself sees a hit (it is not vacuous)', () => {
    expect(scan('const x = Math.random(); g.advance(1); // seed').identifiers.filter((id) => [...ENTROPY, ...COMMANDS, 'seed'].includes(id))).toEqual(['random', 'advance']);
  });
});
