// TC-11 boundary half (AC-FE-12 a-d). ASSUMED test-support/lexer.ts also exports findImports(source): string[] (all import specifiers)
// findHits (see lexer.test.ts) and identifiers(source): string[] (all code identifier tokens). Test files and src/engine/test-support/ are not "shipped".
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as index from './index';
import * as game from './game';
import { createGame } from './index';
import { findHits, findImports, identifiers } from './test-support/lexer';

const SRC = new URL('..', import.meta.url).pathname; // src/
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const rel = (p: string) => relative(SRC, p);
const isTest = (r: string) => /\.test\.ts$/.test(r) || r.startsWith('engine/test-support/') || r.startsWith('engine/__fixtures__/');
const shipped = walk(SRC).filter((p) => p.endsWith('.ts') && !isTest(rel(p))).map((p) => ({ r: rel(p), text: readFileSync(p, 'utf8') }));
const engine = shipped.filter((f) => f.r.startsWith('engine/'));
const get = (name: string) => engine.find((f) => f.r === `engine/${name}`)!;

describe('boundaries', () => {
  it('TC-11 (a) only game.ts imports roles.ts; race, winner, clock import no role code', () => {
    for (const f of engine) if (f.r !== 'engine/game.ts') expect(findImports(f.text).filter((s) => /(^|\/)roles(\.ts|\.js)?$/.test(s)), f.r).toEqual([]);
    for (const n of ['race.ts', 'winner.ts', 'clock.ts']) expect(findImports(get(n).text).filter((s) => /role/i.test(s)), n).toEqual([]);
  });
  it('TC-11 (b) no banned time/entropy token and no non-relative import in shipped engine files', () => {
    for (const f of engine) expect(findHits(f.text), f.r).toEqual([]);
  });
  it('TC-11 (c) no identifier `name` in race.ts, winner.ts, clock.ts', () => {
    for (const n of ['race.ts', 'winner.ts', 'clock.ts']) expect(identifiers(get(n).text), n).not.toContain('name'); // ASSUMED export identifiers(source): string[]
  });
  it('TC-11 (d1,d2,d3) exports and createGame arity', () => {
    expect(Object.keys(index).sort()).toEqual(['createGame', 'validateRegistry']);
    expect(Object.keys(game).sort()).toEqual(['createGame', 'newGameWithRules', 'validateRegistry']);
    expect(createGame.length).toBe(1);
  });
  it('TC-11 (d4) shipped files outside engine import only engine/index', () => {
    for (const f of shipped.filter((x) => !x.r.startsWith('engine/'))) for (const s of findImports(f.text).filter((s) => /engine/.test(s))) expect(s, f.r).toMatch(/engine\/index(\.ts|\.js)?$|engine\/?$/);
  });
  it('TC-11 (d5) newGameWithRules appears only in game.ts, testing.ts and tests', () => {
    const files = walk(SRC).filter((p) => p.endsWith('.ts')).filter((p) => readFileSync(p, 'utf8').includes('newGameWithRules')).map(rel);
    for (const r of files) expect(r === 'engine/game.ts' || r === 'engine/testing.ts' || isTest(r), r).toBe(true);
  });
  it('TC-11 (d6) no shipped file imports testing.ts', () => {
    for (const f of shipped) expect(findImports(f.text).filter((s) => /(^|\/)testing(\.ts|\.js)?$/.test(s)), f.r).toEqual([]);
  });
});
