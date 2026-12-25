import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { ANCHOR_COUNTS, baseCrossSeconds, PRESET_SECONDS, RATIOS } from './pacing';
import pacingSource from './pacing.ts?raw';
import { createRace, stepRace } from './race';
import { createStream, STREAM_MOVEMENT } from './rng';
import { createTestGame } from './testing';
import { makeNames, ROSTER, toReady } from './test-support/harness';
import { scan } from './test-support/lexer';
import type { Game } from './types';

const ratio = (pi: number, ai: number) => (RATIOS[pi] as readonly number[])[ai] as number;

/** Positions after `steps` steps of a bare race with a fixed base, on the seed's movement stream. */
function bare(seed: number, runners: number, base: number, steps: number): number[] {
  const race = createRace(runners);
  const movement = createStream(seed, STREAM_MOVEMENT);
  for (let i = 0; i < steps; i++) stepRace(race, { baseCrossSeconds: base }, movement);
  return Array.from(race.positions);
}

/** Positions of a game after `steps` steps, one step per call. */
function gamePositions(game: Game, steps: number): number[] {
  game.startRace(0);
  for (let k = 1; k <= steps; k++) game.advance(3000 + Math.ceil((k * 1000) / 60));
  return game.snapshot().positions;
}

describe('pacing (AC-FE-03, FR-34, A-194)', () => {
  it('the table covers the seven presets and the A-194 anchor counts', () => {
    expect(PRESET_SECONDS).toEqual([30, 60, 90, 120, 180, 300, 600]);
    expect(ANCHOR_COUNTS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 50, 75, 100, 150, 200]);
    expect(RATIOS).toHaveLength(7);
    for (const row of RATIOS) expect(row).toHaveLength(18);
  });

  it('AC-FE-03 a, b: createGame races every runner on baseCrossSeconds(clock, count), whatever the seed, names or roles', () => {
    for (const [clock, n, seed] of [[60, 8, 4], [60, 8, 1234], [90, 37, 9], [30, 1, 2]] as const) {
      const game = createGame(ROSTER);
      toReady(game, { names: makeNames(n, `Tên ${seed}`), clockSeconds: clock, seed });
      expect(gamePositions(game, 200)).toEqual(bare(seed, n, baseCrossSeconds(clock, n), 200));
    }
  });

  it('AC-FE-03 a: restart applies pacing again for the same clock and count', () => {
    const game = createGame(ROSTER);
    toReady(game, { names: makeNames(3), clockSeconds: 30, seed: 1 });
    game.startRace(0);
    while (game.snapshot().state !== 'FINISHED') game.advance(1_000_000);
    game.celebrationStarted();
    game.restart(77);
    expect(gamePositions(game, 60)).toEqual(bare(77, 3, baseCrossSeconds(30, 3), 60));
  });

  it('AC-FE-03 c: at anchors and presets the value is the table ratio times the clock', () => {
    PRESET_SECONDS.forEach((c, pi) => ANCHOR_COUNTS.forEach((n, ai) => expect(baseCrossSeconds(c, n)).toBeCloseTo(ratio(pi, ai) * c, 9)));
  });

  it('AC-FE-03 c: linear in the count between anchors; a non-anchor count lies between its neighbours', () => {
    const a = baseCrossSeconds(90, 30);
    const b = baseCrossSeconds(90, 50);
    expect(baseCrossSeconds(90, 37)).toBeCloseTo(a + ((b - a) * 7) / 20, 9);
    expect(baseCrossSeconds(90, 37)).toBeGreaterThanOrEqual(Math.min(a, b));
    expect(baseCrossSeconds(90, 37)).toBeLessThanOrEqual(Math.max(a, b));
  });

  it('AC-FE-03 c: the ratio base / clock is linear in clock seconds between presets', () => {
    const r60 = baseCrossSeconds(60, 8) / 60;
    const r90 = baseCrossSeconds(90, 8) / 90;
    expect(baseCrossSeconds(70, 8) / 70).toBeCloseTo(r60 + ((r90 - r60) * 10) / 30, 9);
  });

  it('AC-FE-03 c: outside 30 to 600 s the 30 s or the 600 s ratio applies', () => {
    for (const n of [1, 8, 37, 200]) {
      expect(baseCrossSeconds(22, n) / 22).toBeCloseTo(baseCrossSeconds(30, n) / 30, 9);
      expect(baseCrossSeconds(900, n) / 900).toBeCloseTo(baseCrossSeconds(600, n) / 600, 9);
    }
  });

  it('AC-FE-03 d: pacing.ts has no identifier Math and calls no function but its own helpers', () => {
    const { identifiers } = scan(pacingSource);
    expect(identifiers).not.toContain('Math');
    const code = pacingSource.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const own = new Set([...code.matchAll(/function\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
    const called = [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]).filter((f) => f !== 'function' && !own.has(f));
    expect(called.filter((f) => !['if', 'for', 'while', 'return', 'readonly'].includes(f as string))).toEqual([]);
    expect(scan(pacingSource).importSources).toEqual([]);
  });

  it('AC-FE-03 e: the table header names the calibration command, seed range, races per cell and date', () => {
    expect(pacingSource).toContain('CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts');
    expect(pacingSource).toContain('2,000,000,000 + i');
    expect(pacingSource).toMatch(/races per cell: [\d,]+/);
    expect(pacingSource).toMatch(/calibrated: \d{4}-\d{2}-\d{2}/);
  });

  it('AC-FE-03 f: only testing.ts replaces pacing, with a fixed base', () => {
    const game = createTestGame(ROSTER, { baseCrossSeconds: 45 });
    toReady(game, { names: makeNames(8), clockSeconds: 60, seed: 5 });
    expect(gamePositions(game, 120)).toEqual(bare(5, 8, 45, 120));
    const paced = createTestGame(ROSTER);
    toReady(paced, { names: makeNames(8), clockSeconds: 60, seed: 5 });
    expect(gamePositions(paced, 120)).toEqual(bare(5, 8, baseCrossSeconds(60, 8), 120));
    expect(createGame.length).toBe(1);
  });
});
