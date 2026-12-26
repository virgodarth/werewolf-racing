import { describe, expect, it } from 'vitest';
import { ANIM_MS, AnimClock, animFor, BASE_SPEED, BOB_PX, FINISH_SHOWN_MS, FinishDirector, frameAt, laneOffset, Motion, RUN_MS_MAX, RUN_MS_MIN, runFrameMs, type AnimContext } from './animation';

const ctx = (crossed: number[], finishWinner: number | null, picked: number[] = []): AnimContext => ({
  crossed: (l) => crossed.includes(l),
  finishWinner,
  picked: new Set(picked),
});

describe('animations by state (AC-FE-12 a, b, e)', () => {
  it('a: idle at 150 ms a frame in START_COUNTDOWN, run at 80 ms in RACING', () => {
    expect(ANIM_MS).toEqual({ idle: 150, run: 80, victory: 120, defeat: 120 });
    expect(animFor('READY', 3, ctx([], null))).toBe('idle');
    expect(animFor('START_COUNTDOWN', 3, ctx([], null))).toBe('idle');
    expect(animFor('RACING', 3, ctx([], null))).toBe('run');
    expect([0, 149, 150, 1199, 1200].map((t) => frameAt('idle', t, 0, false))).toEqual([0, 0, 1, 7, 0]);
    expect([0, 79, 80, 639, 640].map((t) => frameAt('run', t, 0, false))).toEqual([0, 0, 1, 7, 0]);
  });

  it('AC-FE-15 a: victory for the winner from its crossing, idle for later finishers; at FINISHED idle for picks, defeat for the rest', () => {
    expect(animFor('RACING', 4, ctx([4], 4))).toBe('victory');
    expect(animFor('RACING', 6, ctx([4, 6], 4))).toBe('idle');
    expect(animFor('RACING', 5, ctx([4], 4))).toBe('run');
    expect(animFor('FINISHED', 4, ctx([4], 4))).toBe('victory');
    expect(animFor('FINISHED', 5, ctx([4], 4, [5]))).toBe('idle');
    expect(animFor('FINISHED', 7, ctx([4], 4, [5]))).toBe('defeat');
    expect(animFor('WINNER_CELEBRATION', 7, ctx([4], 4))).toBe('defeat');
    // nobody crossed: the picked runners idle, everybody else defeat (A-203)
    expect(animFor('FINISHED', 2, ctx([], null, [2, 3, 4]))).toBe('idle');
    expect(animFor('FINISHED', 9, ctx([], null, [2, 3, 4]))).toBe('defeat');
    const clock = new AnimClock();
    expect(clock.since(4, 'run', 100)).toBe(100);
    expect(clock.since(4, 'run', 200)).toBe(100);
    expect(clock.since(4, 'victory', 300)).toBe(300);
    // From the celebration start at t = 1000.
    expect([1000, 1119, 1120, 1959, 1960].map((t) => frameAt('victory', t, 1000, false))).toEqual([0, 0, 1, 7, 0]);
    expect([1000, 1120, 1959, 1960, 9000].map((t) => frameAt('defeat', t, 1000, false))).toEqual([0, 1, 7, 7, 7]);
  });

  it('e: under reduced motion every character holds frame 0', () => {
    for (const a of ['idle', 'run', 'victory', 'defeat'] as const) expect(frameAt(a, 5000, 1000, true)).toBe(0);
  });
});

describe('natural movement (Virgo, 2026-12-09: AC-FE-12 a as amended)', () => {
  const run = () => 'run' as const;
  /** Steps a Motion for `frames` frames of `dt` ms; each lane moves at its own speed in track per second. */
  function simulate(speeds: number[], frames: number, dt = 16, opts: { reduced?: boolean; anim?: () => 'run' | 'idle' } = {}) {
    const m = new Motion();
    const pos = speeds.map(() => 0.3);
    let out: ReturnType<Motion['step']> = [];
    for (let f = 0; f < frames; f++) {
      speeds.forEach((v, l) => (pos[l]! += (v * dt) / 1000));
      const drawn = speeds.map((_, lane) => ({ lane, x: 500 + pos[lane]! * 1000, scale: 1 }));
      drawn.sort((a, b) => b.x - a.x);
      out = m.step(dt, drawn, pos, { anim: opts.anim ?? run, cut: false, reduced: !!opts.reduced });
    }
    return { m, out };
  }

  it('WI-20261225-03 FR-361: on the slanted road a runner keeps its own x ahead of the one ranked above; on the level track it is held', () => {
    const drawn = [{ lane: 0, x: 100, scale: 0.5 }, { lane: 1, x: 140, scale: 0.5 }];
    const opts = { anim: () => 'run' as const, cut: true, reduced: false };
    expect(new Motion().step(16, drawn, [0.5, 0.49], opts).map((o) => o.x)).toEqual([100, 100]);
    expect(new Motion().step(16, drawn, [0.5, 0.49], { ...opts, slanted: true }).map((o) => o.x)).toEqual([100, 140]);
  });

  it('WI-20261225-03 FR-354: a still\'s phase runs from 0 to 1 a cycle, 640 ms at base speed, each lane from its own start', () => {
    const m = new Motion();
    const lanes = Array.from({ length: 200 }, (_, lane) => ({ lane, x: 0, scale: 0.5 }));
    const opts = { anim: () => 'run' as const, cut: true, reduced: false };
    const at = (t: number) => lanes.map(() => (t / 1000) * BASE_SPEED);
    const first = m.step(0, lanes, at(0), opts).map((o) => o.phase);
    expect(new Set(first.map((p) => p.toFixed(4))).size).toBe(200);
    for (let t = 16; t <= 640; t += 16) m.step(16, lanes, at(t), opts);
    const after = m.step(0, lanes, at(640), opts).map((o) => o.phase);
    for (const [i, p] of after.entries()) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
      const d = Math.abs(p - first[i]!);
      expect(Math.min(d, 1 - d)).toBeLessThan(0.01);
    }
  });

  it('a: the run frame time scales with speed around 80 ms, clamped to 60 to 120 ms; idle stays at 150 ms', () => {
    expect(runFrameMs(BASE_SPEED)).toBeCloseTo(80, 6);
    expect(runFrameMs(BASE_SPEED * 1.25)).toBeCloseTo(64, 6);
    expect(runFrameMs(BASE_SPEED * 2)).toBe(RUN_MS_MIN);
    expect(runFrameMs(BASE_SPEED * 0.5)).toBe(RUN_MS_MAX);
    expect(runFrameMs(0)).toBe(RUN_MS_MAX);
    expect([RUN_MS_MIN, RUN_MS_MAX]).toEqual([60, 120]);
    // Over the same 2 s, a fast runner's legs make more steps than a slow runner's.
    const m = new Motion();
    const steps = [0, 0];
    const pos = [0.3, 0.3];
    let prev = [-1, -1];
    for (let f = 0; f < 125; f++) {
      pos[0]! += (BASE_SPEED * 1.25 * 16) / 1000;
      pos[1]! += (BASE_SPEED * 0.8 * 16) / 1000;
      const drawn = [0, 1].map((lane) => ({ lane, x: 100 + lane, scale: 1 }));
      const out = m.step(16, drawn, pos, { anim: run, cut: false, reduced: false });
      out.forEach((o) => {
        if (prev[o.lane] !== -1 && o.frame !== prev[o.lane]) steps[o.lane]!++;
        prev[o.lane] = o.frame;
      });
    }
    expect(steps[0]!).toBeGreaterThan(steps[1]! * 1.3);
  });

  it('b: no lockstep: each lane starts at its own frame, from lane index alone, the same on every run', () => {
    const a = simulate([BASE_SPEED, BASE_SPEED, BASE_SPEED, BASE_SPEED], 1).out;
    const b = simulate([BASE_SPEED, BASE_SPEED, BASE_SPEED, BASE_SPEED], 1).out;
    expect(a).toEqual(b);
    const byLane = new Map(a.map((o) => [o.lane, o.frame]));
    expect(new Set([0, 1, 2, 3].map((l) => byLane.get(l))).size).toBe(4);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(laneOffset)).toEqual([0, 3, 6, 1, 4, 7, 2, 5]);
  });

  it('c: screen x eases toward its target instead of jumping; a cut and reduced motion snap', () => {
    const m = new Motion();
    const pos = [0.3];
    const at = (x: number, cut = false, reduced = false) =>
      m.step(16, [{ lane: 0, x, scale: 1 }], pos, { anim: run, cut, reduced })[0]!.x;
    expect(at(100)).toBe(100); // first sight: placed, not eased
    const eased = at(200);
    expect(eased).toBeGreaterThan(100);
    expect(eased).toBeLessThan(200);
    let x = eased;
    for (let i = 0; i < 40; i++) x = at(200);
    expect(x).toBeCloseTo(200, 0);
    expect(at(400, true)).toBe(400);
    expect(at(600, false, true)).toBe(600);
  });

  it('c: a smoothed x never puts a runner ahead of one ranked above it', () => {
    const m = new Motion();
    const pos = [0.3, 0.3];
    m.step(16, [{ lane: 0, x: 100, scale: 1 }, { lane: 1, x: 90, scale: 0.75 }], pos, { anim: run, cut: false, reduced: false });
    // Lane 0 jumps far ahead and lane 1 to just behind it: eased, lane 1 alone would pass lane 0's eased x.
    const out = m.step(16, [{ lane: 0, x: 400, scale: 1 }, { lane: 1, x: 399, scale: 0.75 }], pos, { anim: run, cut: false, reduced: false });
    expect(out[0]!.x).toBeGreaterThanOrEqual(out[1]!.x);
  });

  it('RV-FE-S2-01: drawn lanes fed in rank order keep their camera x, whoever is followed', () => {
    const m = new Motion();
    // leader 900, then 800, 700, 600, and a found runner ranked 5th at 512 (the reviewer's probe, now in rank order)
    const xs = [900, 800, 700, 600, 512];
    const out = m.step(16, xs.map((x, lane) => ({ lane, x, scale: 0.5 })), [0.9, 0.8, 0.7, 0.6, 0.5], { anim: run, cut: true, reduced: false });
    expect(out.map((o) => o.x)).toEqual(xs);
  });

  it('d: a small bob in step with the stride while running; none when idle or under reduced motion; frame 0 then holds', () => {
    const { out } = simulate([BASE_SPEED, BASE_SPEED * 1.2], 30);
    expect(out.some((o) => o.bob > 0)).toBe(true);
    for (const o of out) expect(o.bob).toBeLessThanOrEqual(BOB_PX);
    const idle = simulate([BASE_SPEED], 30, 16, { anim: () => 'idle' }).out;
    expect(idle[0]!.bob).toBe(0);
    const reduced = simulate([BASE_SPEED, BASE_SPEED], 30, 16, { reduced: true }).out;
    for (const o of reduced) expect([o.bob, o.frame]).toEqual([0, 0]);
  });
});

describe('RV-FE-23: run frame time on re-entry, resume and 120 Hz', () => {
  const run = () => 'run' as const;
  /** Engine-like positions: whole 1/60 s steps at `speed`, starting `offsetMs` after the frame clock. */
  const enginePos = (speed: number, tMs: number, offsetMs: number) => (speed * Math.floor(((tMs + offsetMs) * 60) / 1000)) / 60;

  for (const hz of [60, 120]) {
    const dt = 1000 / hz;

    it(`${hz} Hz: a lane that leaves the drawn set and comes back starts at base speed and at its true x; legs never hit 60 ms`, () => {
      const m = new Motion();
      const msOf: number[] = [];
      let t = 0;
      const step = (lanes: number[]) => {
        t += dt;
        const pos = [0, 1].map(() => enginePos(BASE_SPEED, t, 3.1));
        const drawn = lanes.map((lane) => ({ lane, x: 300 + pos[lane]! * 1000 - lane, scale: 1 }));
        const out = m.step(dt, drawn, pos, { anim: run, cut: false, reduced: false });
        for (let i = 1; i < out.length; i++) expect(out[i]!.x).toBeLessThanOrEqual(out[i - 1]!.x); // rank order holds
        return { out, drawn };
      };
      for (let f = 0; f < hz / 2; f++) step([0, 1]);
      for (let f = 0; f < hz; f++) step([0]); // lane 1 out of view for 1 s while it keeps running
      for (let f = 0; f < hz; f++) {
        const { out, drawn } = step([0, 1]);
        if (f === 0) expect(out[1]!.x).toBe(Math.min(drawn[1]!.x, out[0]!.x)); // placed, not slid in from an old x
        msOf.push(m.runFrameMsOf(1));
      }
      expect(Math.min(...msOf)).toBeGreaterThan(RUN_MS_MIN);
      expect(msOf.at(-1)!).toBeGreaterThan(70);
      expect(msOf.at(-1)!).toBeLessThan(90);
    });

    it(`${hz} Hz: after a pause (setActive false, then true) the arena's reset gives base speed, not a jump`, () => {
      const m = new Motion();
      let t = 0;
      const step = () => {
        t += dt;
        const pos = [enginePos(BASE_SPEED, t, 5.7)];
        return m.step(dt, [{ lane: 0, x: 300 + pos[0]! * 1000, scale: 1 }], pos, { anim: run, cut: false, reduced: false });
      };
      for (let f = 0; f < hz; f++) step();
      t += 3000; // 3 s inactive: the arena reads the engine but does not step Motion
      m.reset(); // what the arena does on setActive(true) after false
      const ms: number[] = [];
      for (let f = 0; f < hz / 2; f++) {
        step();
        ms.push(m.runFrameMsOf(0));
      }
      expect(Math.min(...ms)).toBeGreaterThan(RUN_MS_MIN);
    });
  }

  it('120 Hz at base speed: the smoothing is per unit of time, so the 0/1-step ripple stays near 80 ms', () => {
    const m = new Motion();
    const ms: number[] = [];
    for (let f = 1; f <= 600; f++) {
      const pos = [enginePos(BASE_SPEED, f * (1000 / 120), 3.1)];
      m.step(1000 / 120, [{ lane: 0, x: pos[0]! * 1000, scale: 1 }], pos, { anim: run, cut: false, reduced: false });
      if (f > 120) ms.push(m.runFrameMsOf(0));
    }
    expect(Math.min(...ms)).toBeGreaterThan(70);
    expect(Math.max(...ms)).toBeLessThan(90);
  });
});

describe('finish moment (AC-FE-12 b, c, d)', () => {
  const ready = () => true;
  it('AC-FE-15 c: onFinishShown exactly once per race, 1,500 ms after the first FINISHED frame, however FINISHED came', () => {
    expect(FINISH_SHOWN_MS).toBe(1500);
    const f = new FinishDirector();
    expect(f.frame('RACING', 900)).toEqual({ finishedAt: null, finishShown: false }); // the winner alone starts nothing
    expect(f.frame('FINISHED', 1000)).toEqual({ finishedAt: 1000, finishShown: false });
    expect(f.frame('FINISHED', 2499).finishShown).toBe(false);
    expect(f.frame('FINISHED', 2500).finishShown).toBe(true);
    expect(f.frame('WINNER_CELEBRATION', 2516).finishShown).toBe(false);
    expect(f.frame('WINNER_CELEBRATION', 9000).finishShown).toBe(false);
    // the next race resets it
    f.frame('READY', 10000);
    f.frame('FINISHED', 20000);
    expect(f.frame('FINISHED', 21500).finishShown).toBe(true);
  });
});
