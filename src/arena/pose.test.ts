import { describe, expect, it } from 'vitest';
import { ANIMS } from './assets';
import { pose, REST } from './pose';

const at = (anim: (typeof ANIMS)[number]) => Array.from({ length: 601 }, (_, i) => pose(anim, i / 600, false));
const top = (ps: { [k: string]: number }[], k: string) => Math.max(...ps.map((p) => p[k]!));
const low = (ps: { [k: string]: number }[], k: string) => Math.min(...ps.map((p) => p[k]!));

describe('pose (WI-20261225-03 AC-FE-01, FR-354)', () => {
  it('run: 9% off the ground, squash 6% on landing, stretch 4% at the top, lean 5 degrees forward', () => {
    const run = at('run').map((p) => ({ ...p }));
    expect(top(run, 'lift')).toBeCloseTo(0.09, 4);
    expect(top(run, 'squash')).toBeCloseTo(0.06, 4);
    expect(top(run, 'stretch')).toBeCloseTo(0.04, 4);
    expect([low(run, 'lean'), top(run, 'lean')]).toEqual([5, 5]);
    const highest = run.reduce((a, b) => (b.lift > a.lift ? b : a));
    expect(highest.stretch).toBeCloseTo(0.04, 4); // stretched at the top
    for (const p of run) if (p.squash > 0) expect(p.lift).toBe(0); // squashed only on the ground
  });

  it('idle: a breath of 2%, on the ground, upright', () => {
    const idle = at('idle').map((p) => ({ ...p }));
    expect(top(idle, 'stretch')).toBeCloseTo(0.02, 4);
    for (const p of idle) expect([p.lift, p.lean, p.squash]).toEqual([0, 0, 0]);
  });

  it('victory: jumps of 16%, tilting 4 degrees left, then right', () => {
    const v = at('victory').map((p) => ({ ...p }));
    expect(top(v, 'lift')).toBeCloseTo(0.16, 4);
    expect(low(v.slice(0, 300), 'lean')).toBeCloseTo(-4, 3);
    expect(top(v.slice(300), 'lean')).toBeCloseTo(4, 3);
  });

  it('defeat: sinks 8% and leans back 6 degrees, never coming back up', () => {
    expect(pose('defeat', 0, false)).toEqual(REST);
    expect(pose('defeat', 1, false)).toEqual({ lift: 0, lean: -6, stretch: 0, squash: 0.08 });
    const d = at('defeat');
    for (let i = 1; i < d.length; i++) expect(d[i]!.squash).toBeGreaterThanOrEqual(d[i - 1]!.squash);
  });

  it('phase 0 and 1 are the same for the looped states', () => {
    for (const a of ['run', 'idle', 'victory'] as const)
      for (const k of ['lift', 'lean', 'stretch', 'squash'] as const) expect(pose(a, 1, false)[k], `${a} ${k}`).toBeCloseTo(pose(a, 0, false)[k], 10);
  });

  it('no jump above 3% of the height between phases 1/60 apart, at any start, wrapping round the looped states', () => {
    // the head of a figure 1 tall, moved about its feet
    const head = (p: ReturnType<typeof pose>) => {
      const h = 1 + p.stretch - p.squash;
      const r = (p.lean * Math.PI) / 180;
      return [h * Math.sin(r), p.lift + h * Math.cos(r)] as const;
    };
    for (const a of ANIMS)
      for (let i = 0; i < 1200; i++) {
        const next = i / 1200 + 1 / 60;
        if (a === 'defeat' && next > 1) continue; // plays once
        const [x0, y0] = head(pose(a, i / 1200, false));
        const [x1, y1] = head(pose(a, next > 1 ? next - 1 : next, false));
        expect(Math.hypot(x1 - x0, y1 - y0), `${a} at ${i / 1200}`).toBeLessThanOrEqual(0.03);
      }
  });

  it('reduced motion is at rest in every state; the same input gives the same pose', () => {
    for (const a of ANIMS)
      for (const p of [0, 0.25, 0.5, 1]) {
        expect(pose(a, p, true)).toEqual(REST);
        expect(pose(a, p, false)).toEqual(pose(a, p, false));
      }
  });
});
