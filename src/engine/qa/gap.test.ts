// QA cases the engine's own suites do not cover (WI-20261204-01 QA-1: TC-Q02, Q05, Q06, Q08, Q10, Q12 to Q15, Q17, Q20, Q22, Q25 to Q27, Q30).
import { describe, expect, it } from 'vitest';
import { createGame, validateRegistry } from '../index';
import { createTestGame } from '../testing';
import { createStream, nextInt } from '../rng';
import { ROSTER, fixtureRegistry, makeNames, toReady, runToFinish, runToWinner } from '../test-support/harness';
import type { GameEvent, Game } from '../types';

const PKG = import.meta.glob<string>('/package.json', { query: '?raw', import: 'default', eager: true });
const setup = (n = 8, clockSeconds = 60, seed = 1) => ({ names: makeNames(n), clockSeconds, seed });
const ready = (reg: unknown = ROSTER, n = 8, clock = 60, seed = 1): Game => { const g = createGame(reg); toReady(g, setup(n, clock, seed)); return g; };
const codes = (ev: GameEvent[]) => ev.flatMap((e) => (e.type === 'setupRejected' ? e.errors.map((x) => x.code) : []));

describe('QA gap cases', () => {
  it('TC-Q01 package.json pins, no runtime deps, engines, four scripts (AC-FE-01)', () => {
    const p = JSON.parse(PKG['/package.json']!);
    expect(p.devDependencies).toMatchObject({ typescript: '7.0.2', vite: '8.4.1', vitest: '5.1.2' });
    // FE1-01, Virgo 2026-12-09: WI-02's arena adds exactly these runtime dependencies (AC-FE-01 a).
    expect(p.dependencies ?? {}).toEqual({ phaser: '4.2.1', '@fontsource/barlow-condensed': '5.3.1', '@fontsource/be-vietnam-pro': '5.3.1' });
    expect(p.engines.node).toBe('^22.12.0 || ^24.0.0 || >=26.0.0');
    for (const s of ['typecheck', 'test', 'test:stat', 'build']) expect(p.scripts[s]).toBeTruthy();
  });
  it('TC-Q02 nextInt bounds: n=1 gives 0, n=2^32 in range, ~25% rejection at n=3*2^30+1, rejected draws count (AC-FE-02 b-c)', () => {
    const s = createStream(9, 1);
    for (let i = 0; i < 50; i++) expect(nextInt(s, 1)).toBe(0);
    for (let i = 0; i < 50; i++) expect(nextInt(s, 2 ** 32)).toBeLessThan(2 ** 32);
    const t = createStream(11, 4), n = 3 * 2 ** 30 + 1;
    for (let i = 0; i < 20000; i++) expect(nextInt(t, n)).toBeLessThan(n);
    expect(t.draws / 20000).toBeGreaterThan(1.2); expect(t.draws / 20000).toBeLessThan(1.5);
  });
  it('TC-Q05 non-object entries and a numeric id fail by index (A-76)', () => {
    const r: unknown[] = fixtureRegistry(8); r[2] = 'oops'; r[3] = { ...(r[3] as object), id: 42 };
    const e = validateRegistry(r).find((x) => x.code === 'REGISTRY_MISSING_ID');
    expect(e?.ids).toEqual(expect.arrayContaining(['#2', '#3']));
  });
  it.each([['60'], [NaN], [undefined], [-22], [Infinity]])('TC-Q06 clock %s is rejected', (c) => {
    const g = createGame(ROSTER); expect(codes(g.confirmSetup({ ...setup(), clockSeconds: c as number }))).toContain('CLOCK_OUT_OF_RANGE'); expect(g.snapshot().state).toBe('SETUP');
  });
  it.each([['1'], [NaN], [-1], [1.5], [2 ** 32], [undefined]])('TC-Q06 seed %s is rejected', (s) => {
    const g = createGame(ROSTER); expect(codes(g.confirmSetup({ ...setup(), seed: s as number }))).toContain('SEED_INVALID'); expect(g.snapshot().state).toBe('SETUP');
  });
  it('TC-Q08 confirmSetup outside SETUP returns []', () => { const g = ready(); expect(g.confirmSetup(setup())).toEqual([]); expect(g.snapshot().state).toBe('READY'); });
  it.each([[null], [undefined], [7], ['roles'], [{}]])('TC-Q10 validateRegistry(%s) gives REGISTRY_NOT_A_LIST and does not throw', (v) => {
    expect(validateRegistry(v).map((x) => x.code)).toEqual(['REGISTRY_NOT_A_LIST']);
    expect(() => createGame(v)).not.toThrow();
  });
  it('TC-Q12/Q13 in SETUP every command but confirmSetup returns []; advance in READY returns []', () => {
    const g = createGame(ROSTER);
    for (const e of [g.revealDone(), g.startRace(0), g.stopRace(0), g.celebrationStarted(), g.restart(1), g.newRace(), g.advance(100)]) expect(e).toEqual([]);
    const r = ready(); expect(r.advance(100)).toEqual([]);
  });
  it('TC-Q14 restart with an invalid seed gives SEED_INVALID and stays in WINNER_CELEBRATION', () => {
    const g = ready(); runToFinish(g, { gapMs: 16 }); g.celebrationStarted();
    for (const s of [-1, 1.5, 2 ** 32, NaN, undefined]) expect(codes(g.restart(s as number))).toEqual(['SEED_INVALID']);
    expect(g.snapshot().state).toBe('WINNER_CELEBRATION');
  });
  it('TC-Q15 newRace is [] in SETUP, CHARACTER_REVEAL, START_COUNTDOWN, RACING', () => {
    const g = createGame(ROSTER); expect(g.newRace()).toEqual([]);
    g.confirmSetup(setup()); expect(g.newRace()).toEqual([]); g.revealDone(); g.startRace(0); expect(g.newRace()).toEqual([]); g.advance(4000); expect(g.newRace()).toEqual([]);
  });
  it('TC-Q17 a timeout winner has atMs exactly clock x 1000 for clocks 22, 23, 37', () => {
    for (const c of [22, 23, 37]) { const g = createTestGame(ROSTER, { baseCrossSeconds: 60 }); toReady(g, setup(8, c)); expect(runToWinner(g, { gapMs: 16 }).winners).toEqual([expect.objectContaining({ method: 'timeout', atMs: c * 1000 })]); }
  });
  // WI-20261210-01 AC-FE-01 f: at FINISHED remainingMs is the clock minus the end step's time, within one step of a 1-runner atMs.
  it('TC-Q20 after a finish remainingMs = clock x 1000 - end time; after a timeout 0', () => {
    const g = ready(ROSTER, 1, 60, 2); const w = runToWinner(g, { gapMs: 16 }).winners[0]!;
    expect(g.snapshot().remainingMs).toBeLessThanOrEqual(60000 - w.atMs);
    expect(g.snapshot().remainingMs).toBeGreaterThan(60000 - w.atMs - 1000 / 60);
    const t = createTestGame(ROSTER, { baseCrossSeconds: 60 }); toReady(t, setup(8, 22)); runToWinner(t, { gapMs: 16 }); expect(t.snapshot().remainingMs).toBe(0);
  });
  it('TC-Q22 lastRaceStopped survives a rejected confirmSetup and clears on an accepted one', () => {
    const g = ready(); g.startRace(0); g.stopRace(1000);
    g.confirmSetup({ ...setup(), names: [] }); expect(g.snapshot().lastRaceStopped).toBe(true);
    g.confirmSetup(setup()); expect(g.snapshot().lastRaceStopped).toBe(false);
  });
  it('TC-Q25 renaming and recoloring every role changes no step and no winner', () => {
    const alt = (ROSTER as Record<string, string>[]).map((r) => ({ ...r, name_en: `X ${r.id}`, name_vi: `Y ${r.id}`, color: '#000000' }));
    for (let seed = 0; seed < 25; seed++) {
      const a = ready(ROSTER, 8, 60, seed), b = ready(alt, 8, 60, seed); a.startRace(0); b.startRace(0);
      for (let t = 3016; t < 30000 && !a.snapshot().winner; t += 16) { a.advance(t); b.advance(t); expect(b.snapshot().positions).toEqual(a.snapshot().positions); }
      expect(b.snapshot().winner).toEqual(a.snapshot().winner);
    }
  });
  it('TC-Q26 top10 holds all runners below 10; TC-Q27 a finish winner has no timeout method', () => {
    const g = ready(ROSTER, 3); g.startRace(0); g.advance(8000); expect(g.snapshot().top10).toHaveLength(3);
    const f = ready(ROSTER, 8, 60, 6); runToFinish(f, { gapMs: 16 }); f.celebrationStarted();
    expect(f.snapshot().rankings![0]!.method).toBe('finish');
  });
});
