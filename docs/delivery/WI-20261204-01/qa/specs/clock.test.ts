// TC-08, TC-09, TC-Q17..Q20 (AC-FE-08).
import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { createTestGame } from './testing';
import { roster, setup, Ev, seedFinishingBetween } from './helpers';
const win = (evs: Ev[]) => evs.find((e) => e.type === 'winner');
const slow = (n: number, clock: number, seed = 1) => { const g: any = createTestGame(roster, { baseCrossSeconds: 60 }); setup(g, { n, clock, seed }); g.revealDone(); return g; };

describe('timeout reporting (TC-08)', () => {
  it('200 runners, 22 s, base 60: remainingMs, no winner before wall T, reported by first call at/after 25000 ms', () => {
    const g = slow(200, 22); g.startRace(0);
    let reported: { at: number; ev: Ev } | undefined;
    for (let t = 130; t <= 30000 && !reported; t += 500) {
      const ev = g.advance(t);
      if (t === 3130) expect(ev.some((e: Ev) => e.state === 'RACING')).toBe(true);
      if (t === 10130) expect(g.snapshot().remainingMs).toBe(14870);
      const w = win(ev); if (w) reported = { at: t, ev: w };
    }
    expect(reported!.at).toBe(25130); // the call at 24630 reported nothing
    expect(reported!.ev).toMatchObject({ method: 'timeout', atMs: 22000 });
    expect(g.snapshot().remainingMs).toBe(0);
  });
  it('same race with calls every 16 ms: reporting call is within 33.4 ms after 25000', () => {
    const g = slow(200, 22); g.startRace(0); let at = -1;
    for (let t = 16; t < 30000; t += 16) if (win(g.advance(t))) { at = t; break; }
    expect(at).toBeGreaterThanOrEqual(25000); expect(at - 25000).toBeLessThanOrEqual(33.4);
  });
  it('TC-Q17 simulated expiry falls on step 60 x clock: atMs of a timeout is exactly clock*1000 for several clocks', () => {
    for (const clock of [22, 23, 37]) { const g = slow(8, clock); g.startRace(0); let w: any; for (let t = 16; !w; t += 16) w = win(g.advance(t)); expect(w.atMs).toBe(clock * 1000); }
  });
});

describe('catch-up and stalls (TC-09, AC-FE-08 e)', () => {
  it('TC-09 hidden-tab: a runner crossing at ~21 s wins by finish; no timeout; later call reports it', () => {
    const seed = seedFinishingBetween(20900, 21100);
    const g: any = createGame(roster); setup(g, { n: 1, clock: 60, seed }); g.revealDone(); g.startRace(0);
    g.advance(5000); // race time 2 s
    const evs: Ev[][] = []; let before = g.snapshot().positions[0];
    for (let i = 0; i < 5; i++) { evs.push(g.advance(65000)); const p = g.snapshot().positions[0]; expect(p - before).toBeLessThanOrEqual(5 / 20 * 1.25 + 1e-9); before = p; } // <= 300 steps per call
    const w = evs.flat().find((e) => e.type === 'winner')!;
    expect(w).toMatchObject({ method: 'finish' });
    expect(Math.abs(w.atMs - 21000)).toBeLessThanOrEqual(100);
    expect(evs[0].some((e) => e.type === 'winner')).toBe(false); // first call (5 s of 18.9 s needed) cannot decide
  });
  it('TC-Q18 a stall > 5 s is caught up over several calls; a pre-T crossing still beats the timeout pick', () => {
    const g: any = createGame(roster); setup(g, { n: 1, clock: 22, seed: seedFinishingBetween(18000, 21500) }); g.revealDone(); g.startRace(0);
    const all: Ev[] = []; for (let i = 0; i < 20; i++) all.push(...g.advance(3000 + 22000 + 100));
    expect(win(all)).toMatchObject({ method: 'finish' });
  });
});

describe('remainingMs (AC-FE-08 f)', () => {
  it('TC-Q19 RACING: max(0, clock*1000 - (last nowMs - race time 0)) after every call, backlog or not', () => {
    const g: any = createGame(roster); setup(g, { n: 8, clock: 60, seed: 3 }); g.revealDone(); g.startRace(1000);
    for (const t of [4000, 4016, 9000, 30000]) { g.advance(t); if (g.snapshot().winner) break; expect(g.snapshot().remainingMs).toBe(Math.max(0, 60000 - (t - 4000))); }
  });
  it('TC-Q20 after a finish remainingMs = clock*1000 - atMs; after a timeout 0', () => {
    const g: any = createGame(roster); setup(g, { n: 1, clock: 60, seed: 2 }); g.revealDone(); g.startRace(0);
    let w: any; for (let t = 16; !w; t += 16) w = win(g.advance(t));
    expect(g.snapshot().remainingMs).toBeCloseTo(60000 - w.atMs, 6);
  });
  it('TC-Q21 race time 0 is startRace + 3000 even when the first frame is late', () => {
    const g = slow(8, 22); g.startRace(1000); g.advance(9000); // first frame 5 s late
    expect(g.snapshot().remainingMs).toBe(22000 - (9000 - 4000));
  });
});
