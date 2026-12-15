import { describe, expect, it } from 'vitest';
import { createRace, stepRace, type RaceRules } from './race';
import { createStream, STREAM_MOVEMENT, type Stream } from './rng';

const RULES: RaceRules = { baseCrossSeconds: 20 };
const BASE = 1 / (20 * 60);

/** A movement stream that always returns the same raw value. */
function constant(u: number): Stream {
  const s: Stream = {
    draws: 0,
    nextU32() {
      s.draws++;
      return u;
    },
  };
  return s;
}

describe('race movement (A-36)', () => {
  it('starts at 0, draws one initial speed per runner in lane order at step 1', () => {
    const race = createRace(5);
    expect([...race.positions]).toEqual([0, 0, 0, 0, 0]);
    const s = createStream(9, STREAM_MOVEMENT);
    stepRace(race, RULES, s);
    expect(s.draws).toBe(5);
    expect(race.step).toBe(1);
    for (let i = 0; i < 5; i++) {
      const p = race.positions[i] as number;
      expect(p).toBeGreaterThanOrEqual(0.6 * BASE);
      expect(p).toBeLessThan(1.4 * BASE);
      expect(race.speeds[i]).toBe(p); // first target equals initial speed: no change at step 1
    }
  });

  it('redraws targets every 30 steps, at steps 31, 61, ...', () => {
    const race = createRace(3);
    const s = createStream(9, STREAM_MOVEMENT);
    for (let k = 1; k <= 30; k++) stepRace(race, RULES, s);
    expect(s.draws).toBe(3);
    stepRace(race, RULES, s);
    expect(s.draws).toBe(6);
    for (let k = 32; k <= 61; k++) stepRace(race, RULES, s);
    expect(s.draws).toBe(9);
  });

  it('moves speed toward the target by at most 0.02 x base per step, within 0.4 to 1.6 x base', () => {
    const race = createRace(1);
    const s = createStream(3, STREAM_MOVEMENT);
    let prev = 0;
    for (let k = 1; k <= 600; k++) {
      stepRace(race, RULES, s);
      const v = race.speeds[0] as number;
      if (k > 1) expect(Math.abs(v - prev)).toBeLessThanOrEqual(0.02 * BASE + 1e-15);
      expect(v).toBeGreaterThanOrEqual(0.4 * BASE - 1e-15); // one runner: no catch-up; 0.4 to 1.6 in the final stretch
      expect(v).toBeLessThanOrEqual(1.6 * BASE + 1e-15);
      prev = v;
    }
  });

  it('reads the base crossing time from the rules object', () => {
    // raw 2^31 gives speed exactly base: the runner crosses at exactly 60 x baseCrossSeconds steps
    for (const baseCrossSeconds of [20, 60]) {
      const race = createRace(1);
      const s = constant(2 ** 31);
      let crossed: readonly number[] = [];
      while (crossed.length === 0) crossed = stepRace(race, { baseCrossSeconds }, s);
      expect(crossed).toEqual([0]);
      // float sums of 1/(60 x baseCrossSeconds) may land a hair short of 1.0, so allow the next step
      expect(Math.abs((race.crossedAt[0] as number) - baseCrossSeconds * 60)).toBeLessThan(1e-6);
    }
  });

  it('interpolates the crossing time inside the step, in step units', () => {
    const race = createRace(1);
    const s = constant(2 ** 31); // speed = base
    race.positions[0] = 1 - 0.25 * BASE; // a quarter of a step from the line
    race.step = 100;
    race.speeds[0] = BASE;
    race.targets[0] = BASE;
    expect(stepRace(race, RULES, s)).toEqual([0]);
    expect(race.crossedAt[0]).toBeCloseTo(100.25, 9);
  });

  it('is deterministic for a seed', () => {
    const run = () => {
      const race = createRace(8);
      const s = createStream(77, STREAM_MOVEMENT);
      for (let k = 0; k < 500; k++) stepRace(race, RULES, s);
      return [...race.positions];
    };
    expect(run()).toEqual(run());
  });
});
