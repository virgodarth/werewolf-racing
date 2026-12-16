// AC-FE-01: the cue map C1 to C15 over two views (delta §2.1, A-235, A-307, A-362, A-363, A-367, A-368).
import { describe, expect, it } from 'vitest';
import type { Snapshot } from '../../engine';
import { cueActions, cueView, type CueView } from './cues';

const v = (p: Partial<CueView> = {}): CueView => ({ flow: 'Racing', digit: null, finishedCount: 0, remainingMs: 20_000, runners: 8, command: null, ...p });
const starts = (prev: CueView, next: CueView) => cueActions(prev, next).filter((a) => a.action === 'start').map((a) => a.cue);
const BEDS_STOP = [
  { cue: 'C4', action: 'stop', offsetMs: 0 },
  { cue: 'C5', action: 'stop', offsetMs: 0 },
  { cue: 'C6', action: 'stop', offsetMs: 0 },
];

describe('cueView', () => {
  it('reads flow, digit, finishedCount, remainingMs, runner count and the hint; never names or roles', () => {
    const snap = { state: 'RACING', remainingMs: 1234, finishedCount: 2, participants: [{ lane: 0, name: 'An', roleId: 'V001' }, { lane: 1, name: 'Bình', roleId: 'V002' }] } as unknown as Snapshot;
    const view = cueView(snap, 'FinalStretch', null, 'skip');
    expect(view).toEqual({ flow: 'FinalStretch', digit: null, finishedCount: 2, remainingMs: 1234, runners: 2, command: 'skip' });
    expect(JSON.stringify(view)).not.toMatch(/An|Bình|V00/);
  });
});

describe('cueActions (AC-FE-01 a)', () => {
  it('C1: a tick for each countdown digit 3, 2, 1, the last one marked', () => {
    const a = v({ flow: 'Ready' });
    const b = v({ flow: 'Countdown', digit: 3 });
    const c = v({ flow: 'Countdown', digit: 2 });
    const d = v({ flow: 'Countdown', digit: 1 });
    expect(cueActions(a, b)).toEqual([{ cue: 'C1', action: 'start', offsetMs: 0, note: 3 }]);
    expect(cueActions(b, b)).toEqual([]);
    expect(cueActions(b, c)).toEqual([{ cue: 'C1', action: 'start', offsetMs: 0, note: 2 }]);
    expect(cueActions(c, d)).toEqual([{ cue: 'C1', action: 'start', offsetMs: 0, note: 1 }]);
  });

  it('C3, C4, C6 at GO; C5 instead of C4 when GO lands in FinalStretch', () => {
    expect(starts(v({ flow: 'Countdown', digit: 1 }), v({ flow: 'Racing' }))).toEqual(['C3', 'C4', 'C6']);
    expect(starts(v({ flow: 'Countdown', digit: 1 }), v({ flow: 'FinalStretch' }))).toEqual(['C3', 'C5', 'C6']);
  });

  it('C5 when FinalStretch is entered (d: it replaces C4, which nothing restarts)', () => {
    expect(cueActions(v(), v({ flow: 'FinalStretch' }))).toEqual([{ cue: 'C5', action: 'start', offsetMs: 0 }]);
    expect(starts(v({ flow: 'FinalStretch' }), v({ flow: 'Finishing', finishedCount: 0 }))).toEqual([]);
    for (const [p, n] of [['Racing', 'Racing'], ['FinalStretch', 'Finishing'], ['Finishing', 'Finishing']] as const) {
      expect(starts(v({ flow: p }), v({ flow: n }))).not.toContain('C4');
    }
  });

  it('C7 (b): one chime per rise of finishedCount through 1 to P, 150 ms apart within one sync', () => {
    expect(cueActions(v({ flow: 'FinalStretch' }), v({ flow: 'Finishing', finishedCount: 1 }))).toEqual([{ cue: 'C7', action: 'start', offsetMs: 0, note: 1 }]);
    expect(cueActions(v({ finishedCount: 0 }), v({ flow: 'Finishing', finishedCount: 3 }))).toEqual([
      { cue: 'C7', action: 'start', offsetMs: 0, note: 1 },
      { cue: 'C7', action: 'start', offsetMs: 150, note: 2 },
      { cue: 'C7', action: 'start', offsetMs: 300, note: 3 },
    ]);
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 1 }), v({ flow: 'Finishing', finishedCount: 2 }))).toEqual([{ cue: 'C7', action: 'start', offsetMs: 0, note: 2 }]);
  });

  it('C8: no cue for crossings 4 to N or a lead change; P = min(3, runners)', () => {
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 3 }), v({ flow: 'Finishing', finishedCount: 4 }))).toEqual([]);
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 2 }), v({ flow: 'Finishing', finishedCount: 6 }))).toEqual([{ cue: 'C7', action: 'start', offsetMs: 0, note: 3 }]);
    expect(starts(v({ runners: 2, flow: 'Finishing', finishedCount: 1 }), v({ runners: 2, flow: 'Finishing', finishedCount: 2 }))).toEqual(['C7']);
    expect(cueActions(v({ remainingMs: 9000 }), v({ remainingMs: 8000 }))).toEqual([]); // a lead change shows in nothing the view holds
  });

  it('every runner stopped: the beds stop', () => {
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 7 }), v({ flow: 'Finishing', finishedCount: 8 }))).toEqual(BEDS_STOP);
  });

  it('C9 (c): once, at the view where the clock reaches 0 with runners still running, with or without places left open', () => {
    const before = v({ flow: 'FinalStretch', remainingMs: 10, finishedCount: 1 });
    const at = v({ flow: 'Finishing', remainingMs: 0, finishedCount: 1 });
    expect(cueActions(before, at)).toEqual([{ cue: 'C9', action: 'start', offsetMs: 0 }, ...BEDS_STOP]);
    expect(cueActions(at, at)).toEqual([]); // never twice
    expect(starts(v({ flow: 'Finishing', remainingMs: 5, finishedCount: 3 }), v({ flow: 'Finishing', remainingMs: 0, finishedCount: 3 }))).toEqual(['C9']);
    expect(starts(v({ flow: 'Racing', remainingMs: 5 }), v({ flow: 'Finishing', remainingMs: 0 }))).toEqual(['C9']);
  });

  it('C9 never after Skip or a stop, and a random place gets no chime', () => {
    expect(starts(v({ flow: 'Finishing', remainingMs: 5, finishedCount: 3 }), v({ flow: 'Finishing', remainingMs: 0, finishedCount: 3, command: 'skip' }))).toEqual(['C10']);
    expect(starts(v({ remainingMs: 5000 }), v({ flow: 'Cancelled', remainingMs: 0, runners: 0, command: 'stop' }))).toEqual(['C13']);
    // A timeout pick fills places without a crossing: finishedCount does not rise, so no C7.
    expect(starts(v({ remainingMs: 5, finishedCount: 0 }), v({ flow: 'Finishing', remainingMs: 0, finishedCount: 0 }))).toEqual(['C9']);
  });

  it('C2 (e): needs the restartCountdown hint and Countdown → Ready; the next countdown ticks from 3', () => {
    const at2 = v({ flow: 'Countdown', digit: 2 });
    expect(cueActions(at2, v({ flow: 'Ready', command: 'restartCountdown' }))).toEqual([{ cue: 'C2', action: 'cut', offsetMs: 0 }]);
    expect(cueActions(at2, v({ flow: 'Ready' }))).toEqual([]);
    expect(cueActions(v({ flow: 'Ready' }), v({ flow: 'Countdown', digit: 3 }))).toEqual([{ cue: 'C1', action: 'start', offsetMs: 0, note: 3 }]);
  });

  it('C10 (e): needs the skip hint; the beds stop', () => {
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 3 }), v({ flow: 'Finishing', finishedCount: 3, command: 'skip' }))).toEqual([{ cue: 'C10', action: 'start', offsetMs: 0 }, ...BEDS_STOP]);
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 3 }), v({ flow: 'Finishing', finishedCount: 3 }))).toEqual([]);
  });

  it('C11 at Verification (the crowd ends), C12 at Podium (C11 ends), C14 at Final results', () => {
    expect(cueActions(v({ flow: 'Finishing', finishedCount: 3 }), v({ flow: 'Verification', finishedCount: 3 }))).toEqual([
      { cue: 'C6', action: 'stop', offsetMs: 0 },
      { cue: 'C11', action: 'start', offsetMs: 0 },
    ]);
    expect(cueActions(v({ flow: 'Verification' }), v({ flow: 'Podium' }))).toEqual([
      { cue: 'C11', action: 'stop', offsetMs: 0 },
      { cue: 'C12', action: 'start', offsetMs: 0 },
    ]);
    expect(cueActions(v({ flow: 'Podium' }), v({ flow: 'Results' }))).toEqual([{ cue: 'C14', action: 'start', offsetMs: 0 }]);
    expect(cueActions(v({ flow: 'Results' }), v({ flow: 'Results' }))).toEqual([]);
  });

  it('C13 (e): needs the stop hint and a change to Cancelled; once', () => {
    expect(cueActions(v(), v({ flow: 'Cancelled', runners: 0, remainingMs: 0, command: 'stop' }))).toEqual([{ cue: 'C13', action: 'start', offsetMs: 0 }]);
    expect(cueActions(v({ flow: 'Countdown', digit: 2 }), v({ flow: 'Cancelled', runners: 0, remainingMs: 0, command: 'stop' }))).toEqual([{ cue: 'C13', action: 'start', offsetMs: 0 }]);
    expect(cueActions(v(), v({ flow: 'Cancelled', runners: 0, remainingMs: 0 }))).toEqual([]);
    expect(cueActions(v({ flow: 'Cancelled' }), v({ flow: 'Cancelled', command: 'stop' }))).toEqual([]);
  });

  it('C15 (e): Podium, Results or Cancelled → Ready, Rules or Assembly with raceAgain or newRace', () => {
    for (const from of ['Podium', 'Results', 'Cancelled'] as const) {
      for (const [to, cmd] of [['Ready', 'raceAgain'], ['Rules', 'newRace'], ['Assembly', 'newRace']] as const) {
        expect(cueActions(v({ flow: from }), v({ flow: to, command: cmd }))).toEqual([{ cue: 'C15', action: 'cut', offsetMs: 0 }]);
      }
      expect(cueActions(v({ flow: from }), v({ flow: 'Assembly' }))).toEqual([]);
    }
  });

  it('no cue for Rules, Assembly, Ready or the open stop dialog', () => {
    const quiet: [CueView, CueView][] = [
      [v({ flow: 'Rules' }), v({ flow: 'Assembly' })],
      [v({ flow: 'Assembly' }), v({ flow: 'Assembly' })],
      [v({ flow: 'Assembly' }), v({ flow: 'Ready' })],
      [v({ flow: 'Ready' }), v({ flow: 'Ready' })],
      [v({ flow: 'Racing', remainingMs: 9000 }), v({ flow: 'Racing', remainingMs: 8984 })], // the stop dialog open changes no view field
    ];
    for (const [p, n] of quiet) expect(cueActions(p, n)).toEqual([]);
  });
});
