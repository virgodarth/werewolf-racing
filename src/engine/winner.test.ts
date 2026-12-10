import { describe, expect, it } from 'vitest';
import { createStream, STREAM_TIE_BREAK, STREAM_TIMEOUT } from './rng';
import { orderCrossings } from './places';
import { decideWinner, type Crossing } from './winner';

const T = 60;
function decide(winnerRecorded: boolean, crossings: Crossing[], stepEnd: number, seed = 1) {
  const tie = createStream(seed, STREAM_TIE_BREAK);
  const timeout = createStream(seed, STREAM_TIMEOUT);
  const d = decideWinner({ winnerRecorded, crossings, T, stepEnd, runners: 8 }, tie, timeout);
  return { d, tieDraws: tie.draws, timeoutDraws: timeout.draws };
}

describe('decideWinner (AC-FE-07, D20-1)', () => {
  it('AC-FE-07 a: row 1, a recorded winner means no action and no draw (TC-07)', () => {
    const r = decide(true, [{ lane: 2, t: 30 }], 30.01);
    expect(r.d).toEqual({ action: 'none' });
    expect(r.tieDraws + r.timeoutDraws).toBe(0);
    expect(decide(true, [], 61).d).toEqual({ action: 'none' });
  });

  it('AC-FE-07 a: row 2, the earliest crossing at or before T finishes', () => {
    const r = decide(false, [{ lane: 5, t: 20.5 }, { lane: 1, t: 20.6 }], 20.6);
    expect(r.d).toEqual({ action: 'finish', lane: 5, t: 20.5 });
    expect(r.tieDraws + r.timeoutDraws).toBe(0);
  });

  it('AC-FE-07 a: row 3, crossings only after T give a timeout pick over all runners (TC-07)', () => {
    const r = decide(false, [{ lane: 3, t: 60.01 }], 60.02);
    expect(r.d.action).toBe('timeout');
    expect(r.timeoutDraws).toBeGreaterThan(0);
    expect(r.tieDraws).toBe(0);
  });

  it('AC-FE-07 a: row 4, a step ending at T with no crossing gives a timeout pick (TC-07)', () => {
    const r = decide(false, [], 60);
    expect(r.d.action).toBe('timeout');
    if (r.d.action === 'timeout') {
      expect(r.d.lane).toBeGreaterThanOrEqual(0);
      expect(r.d.lane).toBeLessThan(8);
    }
  });

  it('AC-FE-07 a: row 5, no crossing before T means no action and no draw', () => {
    const r = decide(false, [], 59.99);
    expect(r.d).toEqual({ action: 'none' });
    expect(r.tieDraws + r.timeoutDraws).toBe(0);
  });

  it('AC-FE-07 b: a crossing at exactly T is a finish (TC-07)', () => {
    expect(decide(false, [{ lane: 4, t: 60 }], 60).d).toEqual({ action: 'finish', lane: 4, t: 60 });
  });

  it('AC-FE-07 c: an exact tie is broken by the tie-break stream', () => {
    const seen = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      const r = decide(false, [{ lane: 6, t: 30.5 }, { lane: 2, t: 30.5 }, { lane: 7, t: 31 }], 31, seed);
      expect(r.d.action).toBe('finish');
      if (r.d.action === 'finish') seen.add(r.d.lane);
      expect(r.tieDraws).toBeGreaterThan(0);
      expect(r.timeoutDraws).toBe(0);
    }
    expect([...seen].sort()).toEqual([2, 6]);
  });

  it('AC-FE-07 d: crossings at 10.205 s and 10.210 s in one step pick 10.205 s (TC-06)', () => {
    const r = decide(false, [{ lane: 3, t: 10.21 }, { lane: 7, t: 10.205 }], 10.2167);
    expect(r.d).toEqual({ action: 'finish', lane: 7, t: 10.205 });
  });

  it('AC-FE-02 b: the winner of a tied step is place 1 of orderCrossings for the same seed (D20-3)', () => {
    const crossings = [{ lane: 6, t: 30.5 }, { lane: 2, t: 30.5 }, { lane: 7, t: 31 }];
    for (let seed = 0; seed < 200; seed++) {
      const d = decide(false, crossings, 31, seed).d;
      const order = orderCrossings(crossings, 3, createStream(seed, STREAM_TIE_BREAK));
      expect(d.action === 'finish' && d.lane).toBe(order[0]!.lane);
    }
  });
});
