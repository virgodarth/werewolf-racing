// TC-06, TC-07 (AC-FE-07). ASSUMED signature (winner.ts is not in the frozen API sketch):
//   decideWinner({ recorded: boolean, crossings: {lane:number; t:number}[], T: number, stepEnd: number, runners: number,
//                  tieStream, timeoutStream }) -> { action: 'none' | 'finish' | 'timeout'; lane?: number }
// t, T, stepEnd are in seconds of race time. Adjust to the real signature in Part 2; do not weaken the expectations.
import { describe, expect, it } from 'vitest';
import { decideWinner } from './winner';
import { createStream } from './rng';
const base = (o: any = {}) => ({ recorded: false, crossings: [], T: 60, stepEnd: 10.2167, runners: 8, tieStream: createStream(1, 3), timeoutStream: createStream(1, 4), ...o });
describe('decideWinner (D20-1)', () => {
  it('TC-06 earliest crossing in one step wins (10.205 before 10.210)', () => {
    expect(decideWinner(base({ crossings: [{ lane: 3, t: 10.21 }, { lane: 7, t: 10.205 }] }))).toMatchObject({ action: 'finish', lane: 7 });
  });
  it('TC-07 row 1: winner already recorded -> none', () => expect(decideWinner(base({ recorded: true, crossings: [{ lane: 1, t: 5 }] })).action).toBe('none'));
  it('TC-07 row 2 boundary: crossing exactly at T is a finish', () => expect(decideWinner(base({ crossings: [{ lane: 2, t: 60 }], stepEnd: 60 }))).toMatchObject({ action: 'finish', lane: 2 }));
  it('TC-07 row 3: crossings only after T -> timeout pick over all runners', () => {
    const r: any = decideWinner(base({ crossings: [{ lane: 2, t: 60.001 }], stepEnd: 60.01 }));
    expect(r.action).toBe('timeout'); expect(r.lane).toBeGreaterThanOrEqual(0); expect(r.lane).toBeLessThan(8);
  });
  it('TC-07 row 4: no crossing, step ends at T -> timeout pick', () => expect(decideWinner(base({ stepEnd: 60 })).action).toBe('timeout'));
  it('TC-07 row 5: no crossing, step ends before T -> none', () => expect(decideWinner(base({ stepEnd: 59.9 })).action).toBe('none'));
  it('TC-Q16 exact tie: result is one of the tied lanes only, deterministic per tie stream', () => {
    const run = () => (decideWinner(base({ crossings: [{ lane: 1, t: 9 }, { lane: 4, t: 9 }, { lane: 6, t: 9.5 }] })) as any).lane;
    expect([1, 4]).toContain(run()); expect(run()).toBe(run());
  });
  it('TC-Q16b a tie loser is not "none": only one winner per call', () => {
    const r: any = decideWinner(base({ crossings: [{ lane: 1, t: 9 }, { lane: 4, t: 9 }] })); expect(r.lane).toBeDefined();
  });
});
