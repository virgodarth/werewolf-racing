import { describe, expect, it } from 'vitest';
import { ANIM_MS, animFor, FINISH_SHOWN_MS, FinishDirector, frameAt } from './animation';

describe('animations by state (AC-FE-12 a, b, e)', () => {
  it('a: idle at 150 ms a frame in START_COUNTDOWN, run at 80 ms in RACING', () => {
    expect(ANIM_MS).toEqual({ idle: 150, run: 80, victory: 120, defeat: 120 });
    expect(animFor('START_COUNTDOWN', 3, null)).toBe('idle');
    expect(animFor('RACING', 3, null)).toBe('run');
    expect([0, 149, 150, 1199, 1200].map((t) => frameAt('idle', t, 0, false))).toEqual([0, 0, 1, 7, 0]);
    expect([0, 79, 80, 639, 640].map((t) => frameAt('run', t, 0, false))).toEqual([0, 0, 1, 7, 0]);
  });

  it('b: once celebrating, victory loops for the winner and defeat plays once, holding its last frame', () => {
    expect(animFor('FINISHED', 4, 4)).toBe('victory');
    expect(animFor('FINISHED', 5, 4)).toBe('defeat');
    expect(animFor('WINNER_CELEBRATION', 5, 4)).toBe('defeat');
    // From the celebration start at t = 1000.
    expect([1000, 1119, 1120, 1959, 1960].map((t) => frameAt('victory', t, 1000, false))).toEqual([0, 0, 1, 7, 0]);
    expect([1000, 1120, 1959, 1960, 9000].map((t) => frameAt('defeat', t, 1000, false))).toEqual([0, 1, 7, 7, 7]);
  });

  it('e: under reduced motion every character holds frame 0', () => {
    for (const a of ['idle', 'run', 'victory', 'defeat'] as const) expect(frameAt(a, 5000, 1000, true)).toBe(0);
  });
});

describe('finish moment (AC-FE-12 b, c, d)', () => {
  const ready = () => true;
  const notReady = () => false;
  const finish = { lane: 2, method: 'finish' as const, atMs: 19000 };
  const timeout = { lane: 7, method: 'timeout' as const, atMs: 22000 };

  it('a finish: camera on the winner and the celebration from the winner frame', () => {
    const f = new FinishDirector();
    expect(f.frame(undefined, 900, ready)).toEqual({ target: null, celebrateFrom: null, finishShown: false });
    expect(f.frame(finish, 1000, ready)).toEqual({ target: 2, celebrateFrom: 1000, finishShown: false });
  });

  it('c: a timeout pick cuts to the picked runner first; the celebration starts with the cut, not before', () => {
    const f = new FinishDirector();
    const first = f.frame(timeout, 1000, notReady);
    expect(first).toEqual({ target: null, celebrateFrom: null, finishShown: false }); // waiting for the texture
    const cut = f.frame(timeout, 1250, notReady); // 250 ms later the cut starts anyway (AC-FE-07 e)
    expect(cut).toEqual({ target: 7, celebrateFrom: 1250, finishShown: false });
    const g = new FinishDirector();
    expect(g.frame(timeout, 1000, ready)).toEqual({ target: 7, celebrateFrom: 1000, finishShown: false });
  });

  it('d: onFinishShown exactly once per race, 1,500 ms after the winner event', () => {
    expect(FINISH_SHOWN_MS).toBe(1500);
    const f = new FinishDirector();
    f.frame(finish, 1000, ready);
    expect(f.frame(finish, 2499, ready).finishShown).toBe(false);
    expect(f.frame(finish, 2500, ready).finishShown).toBe(true);
    expect(f.frame(finish, 2516, ready).finishShown).toBe(false);
    expect(f.frame(finish, 9000, ready).finishShown).toBe(false);
    // The next race: no winner resets it.
    f.frame(undefined, 10000, ready);
    f.frame(finish, 20000, ready);
    expect(f.frame(finish, 21500, ready).finishShown).toBe(true);
  });
});
