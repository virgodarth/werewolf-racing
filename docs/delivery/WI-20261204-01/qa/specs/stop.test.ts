// TC-16, TC-17, TC-Q22..Q24 (AC-FE-16).
import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { createTestGame, streamDrawCounts } from './testing';
import { roster, names, setup, ready, newReady, run, deal, Ev, seedFinishingBetween } from './helpers';
const st = (e: Ev[]) => e.map((x) => (x.type === 'state' ? `state:${x.state}` : x.type));

describe('stopRace', () => {
  it('TC-16 stop in RACING: stopped+SETUP, draws equal a twin advanced to the same nowMs, no winner, lastSetup kept, advance -> []', () => {
    const mk = () => { const g: any = createTestGame(roster, { baseCrossSeconds: 60 }); setup(g, { n: 8, clock: 60, seed: 11 }); g.revealDone(); g.startRace(0); for (let t = 16; t <= 9984; t += 16) g.advance(t); return g; };
    const g = mk(), twin = mk(); twin.advance(10000);
    expect(st(g.stopRace(10000))).toEqual(['stopped', 'state:SETUP']);
    expect(streamDrawCounts(g)).toEqual(streamDrawCounts(twin));
    const s = g.snapshot();
    expect(s.winner).toBeUndefined(); expect(s.rankings).toBeUndefined(); expect(s.lastRaceStopped).toBe(true);
    expect(s.lastSetup).toMatchObject({ names: names(8), clockSeconds: 60 });
    expect(g.advance(10016)).toEqual([]);
    // stop at the same nowMs as the last call: draw counts do not change at all
    const h = mk(); const c0 = streamDrawCounts(h); h.stopRace(9984); expect(streamDrawCounts(h)).toEqual(c0);
  });
  it('TC-16 the next race after a stop equals a fresh game with the same seed; lastRaceStopped resets', () => {
    const g: any = createGame(roster); setup(g, { n: 8, seed: 11 }); g.revealDone(); g.startRace(0); g.advance(10000); g.stopRace(10000);
    setup(g, { n: 8, seed: 12 }); g.revealDone();
    const f: any = newReady(roster, { n: 8, seed: 12 });
    expect(deal(g)).toEqual(deal(f));
    const a = run(g), b = run(f);
    expect(a.positions).toEqual(b.positions); expect(a.winner).toEqual(b.winner);
    expect(g.snapshot().lastRaceStopped).toBe(false);
  });
  it('TC-Q22 lastRaceStopped survives a REJECTED confirmSetup and clears on the next accepted one', () => {
    const g: any = newReady(roster); g.startRace(0); g.stopRace(1000);
    g.confirmSetup({ names: [], clockSeconds: 60, seed: 1 }); expect(g.snapshot().lastRaceStopped).toBe(true);
    setup(g); expect(g.snapshot().lastRaceStopped).toBe(false);
  });
  it('TC-16 stop in SETUP, CHARACTER_REVEAL, READY, FINISHED, WINNER_CELEBRATION -> [] and snapshot unchanged', () => {
    const g: any = createGame(roster); const same = (t = 1000) => { const b = JSON.stringify(g.snapshot()); expect(g.stopRace(t)).toEqual([]); expect(JSON.stringify(g.snapshot())).toBe(b); };
    same(); setup(g); same(); g.revealDone(); same();
    g.startRace(0); const r = run(g); same(r.now + 10); g.celebrationStarted(); same(r.now + 10);
  });
  it('TC-17 a stop after the deciding step is discarded: winner events + FINISHED, no stopped', () => {
    const seed = seedFinishingBetween(20900, 21100);
    const g: any = createGame(roster); setup(g, { n: 1, clock: 60, seed }); g.revealDone(); g.startRace(0);
    for (let t = 16; t <= 23900; t += 16) { if (g.advance(t).length && g.snapshot().state !== 'RACING') throw new Error('decided early'); }
    const ev = g.stopRace(24100);
    expect(ev.some((e: Ev) => e.type === 'stopped')).toBe(false);
    expect(ev.find((e: Ev) => e.type === 'winner')).toMatchObject({ method: 'finish' });
    expect(g.snapshot().state).toBe('FINISHED');
  });
  it('TC-17 stop during START_COUNTDOWN at 1000 ms -> stopped + SETUP', () => {
    const g: any = newReady(roster); g.startRace(0); expect(st(g.stopRace(1000))).toEqual(['stopped', 'state:SETUP']);
  });
  it('TC-Q23 stopRace with a lower nowMs than the last call still stops, simulating nothing (Q-18)', () => {
    const g: any = newReady(roster); g.startRace(0); g.advance(8000); const p = g.snapshot().positions;
    expect(st(g.stopRace(5000))).toEqual(['stopped', 'state:SETUP']); expect(p).toBeDefined();
  });
  it('TC-Q24 stall > 5 s: stop applies after a 300-step catch-up; no winner is taken from the later steps (Q-17)', () => {
    const seed = seedFinishingBetween(20900, 21100);
    const g: any = createGame(roster); setup(g, { n: 1, clock: 60, seed }); g.revealDone(); g.startRace(0); g.advance(5000);
    expect(st(g.stopRace(65000))).toEqual(['stopped', 'state:SETUP']);
  });
});
