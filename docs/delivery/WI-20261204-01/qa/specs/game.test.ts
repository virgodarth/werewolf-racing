// TC-05, TC-12 (restart/newRace), TC-Q09..Q13, TC-Q16 (AC-FE-05 i-l, AC-FE-06, AC-FE-14).
import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { roster, names, setup, ready, newReady, run, Ev } from './helpers';
const state = (evs: Ev[]) => evs.filter((e) => e.type === 'state').map((e) => e.state);

describe('state flow D19 (AC-FE-06a)', () => {
  it('TC-Q09 SETUP -> ROLE_SHUFFLING -> CHARACTER_REVEAL -> READY -> START_COUNTDOWN -> RACING -> FINISHED -> WINNER_CELEBRATION', () => {
    const g: any = createGame(roster);
    expect(g.snapshot().state).toBe('SETUP');
    expect(state(setup(g))).toEqual(['ROLE_SHUFFLING', 'CHARACTER_REVEAL']);
    expect(state(g.revealDone())).toEqual(['READY']);
    expect(state(g.startRace(1000))).toEqual(['START_COUNTDOWN']);
    expect(g.advance(3999)).toEqual([]); // countdown ends at 1000 + 3000
    expect(state(g.advance(4000))).toEqual(['RACING']);
    const r = run(g, { start: 1000 });
    expect(state(r.events).slice(-1)).toEqual(['FINISHED']);
    expect(r.events.findIndex((e) => e.type === 'winner')).toBeLessThan(r.events.findIndex((e) => e.state === 'FINISHED'));
    expect(state(g.celebrationStarted())).toEqual(['WINNER_CELEBRATION']);
  });
});

describe('TC-05 commands in the wrong state are ignored (BR-07, AC-FE-06 b-d)', () => {
  it('READY: stopRace, revealDone, restart, celebrationStarted return [] and leave the snapshot unchanged', () => {
    const g = newReady(roster); const before = JSON.stringify(g.snapshot());
    expect(g.stopRace(500)).toEqual([]); expect(g.revealDone()).toEqual([]);
    expect(g.restart(5)).toEqual([]); expect(g.celebrationStarted()).toEqual([]);
    expect(JSON.stringify(g.snapshot())).toBe(before);
  });
  it('TC-05/TC-Q11 startRace(NaN | -1 | Infinity) -> [] and still READY', () => {
    const g = newReady(roster);
    for (const t of [NaN, -1, Infinity]) { expect(g.startRace(t)).toEqual([]); expect(g.snapshot().state).toBe('READY'); }
  });
  it('TC-05 second startRace starts no second countdown (INV-3)', () => {
    const g = newReady(roster);
    expect(state(g.startRace(1000))).toEqual(['START_COUNTDOWN']);
    expect(g.startRace(1200)).toEqual([]);
    expect(g.revealDone()).toEqual([]); expect(g.restart(1)).toEqual([]); expect(g.celebrationStarted()).toEqual([]);
    expect(g.advance(3999)).toEqual([]); expect(state(g.advance(4000))).toEqual(['RACING']); // still start 1000, not 1200
  });
  it('TC-Q11 advance/stopRace with NaN, negative or lower nowMs change nothing', () => {
    const g = newReady(roster); g.startRace(0); g.advance(5000);
    const before = JSON.stringify(g.snapshot());
    for (const t of [NaN, -5, Infinity, 4000]) { expect(g.advance(t)).toEqual([]); expect(JSON.stringify(g.snapshot())).toBe(before); }
    expect(g.stopRace(NaN)).toEqual([]); expect(g.stopRace(-1)).toEqual([]);
    expect(g.snapshot().state).toBe('RACING');
  });
  it('TC-Q12 advance before startRace and in SETUP/READY returns []', () => {
    const g: any = createGame(roster); expect(g.advance(100)).toEqual([]);
    ready(g); expect(g.advance(100)).toEqual([]);
  });
  it('TC-Q13 every command is [] in SETUP except confirmSetup', () => {
    const g: any = createGame(roster);
    for (const e of [g.revealDone(), g.startRace(0), g.stopRace(0), g.celebrationStarted(), g.restart(1), g.newRace()]) expect(e).toEqual([]);
  });
});

describe('restart and newRace (AC-FE-14, TC-12)', () => {
  const finished = () => { const g = newReady(roster, { n: 8, nm: names(8, 'Ten') }); run(g); g.celebrationStarted(); return g; };
  it('restart(seed) from WINNER_CELEBRATION -> READY, same participants and roles, positions 0, new seed', () => {
    const g: any = finished(); const s0 = g.snapshot();
    expect(state(g.restart(7))).toEqual(['READY']);
    const s = g.snapshot();
    expect(s.participants).toEqual(s0.participants); expect(s.positions.every((p: number) => p === 0)).toBe(true); expect(s.seed).toBe(7);
  });
  it('TC-Q14 restart with an invalid seed -> setupRejected SEED_INVALID and stays in WINNER_CELEBRATION', () => {
    const g: any = finished();
    for (const s of [-1, 1.5, 2 ** 32, NaN, undefined]) { const ev = g.restart(s); expect(ev[0].type).toBe('setupRejected'); expect(ev[0].errors[0].code).toBe('SEED_INVALID'); }
    expect(g.snapshot().state).toBe('WINNER_CELEBRATION');
  });
  it('newRace from WINNER_CELEBRATION and from READY -> SETUP with lastSetup', () => {
    const a: any = finished(); expect(state(a.newRace())).toEqual(['SETUP']);
    expect(a.snapshot().lastSetup).toMatchObject({ names: names(8, 'Ten'), clockSeconds: 60 });
    const b: any = newReady(roster, { n: 3, clock: 30 }); b.newRace();
    expect(b.snapshot().lastSetup).toMatchObject({ names: names(3), clockSeconds: 30 });
  });
  it('TC-Q15 newRace outside READY / WINNER_CELEBRATION returns []', () => {
    const g: any = createGame(roster); expect(g.newRace()).toEqual([]);
    setup(g); expect(g.newRace()).toEqual([]); g.revealDone(); g.startRace(0); expect(g.newRace()).toEqual([]);
  });
});
