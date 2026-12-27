import { describe, expect, it } from 'vitest';
import { courseK, screenX, type View } from './camera';
import { drawnPos, PackSpread, spreads } from './spread';
import arenaSource from './arena.ts?raw';
import spreadSource from './spread.ts?raw';

const DT = 1000 / 60;
const K = courseK(60);
const SPAN = 0.15;
/** 101 runners evenly from the leader back to `gap` behind it, as a share of the course. */
const pack = (leader: number, gap: number) => Array.from({ length: 101 }, (_, i) => leader - (gap * i) / 100);
const frame = (leader: number, gap: number, over: Partial<Parameters<PackSpread['step']>[0]> = {}) => ({ positions: pack(leader, gap), leader, span: SPAN, k: K, dt: DT, follows: true, cut: false, ...over });
/** The runner with 5% of the field behind it. */
const back = (p: readonly number[]) => [...p].sort((a, b) => a - b)[Math.floor(p.length * 0.05)]!;
/** A pack 0.02 long led at the speed of a 60 s race, from `from` of the course until `to`, one frame at a time. */
function run(spread: PackSpread, from: number, to: number, each: (r: { at: number; widen: number }, leader: number) => void, over: Partial<Parameters<PackSpread['step']>[0]> = {}): void {
  for (let l = from; l < to; l += DT / 60_000) each(spread.step(frame(l, 0.02, over)), l);
}

describe('which races spread (WI-20261227-01 AC-FE-04, FR-422, A-971)', () => {
  it('50 or more names and a clock of 180 s or less', () => {
    expect([49, 50, 200].map((n) => spreads(n, 180))).toEqual([false, true, true]);
    expect([30, 180, 181, 300, 600].map((c) => spreads(200, c))).toEqual([true, true, false, false, false]);
    expect(spreads(200, null)).toBe(false);
  });

  it('arena.ts spreads neither the Verification still nor a view placed by viewAt, and starts every race afresh', () => {
    expect(arenaSource).toMatch(/const spreading = still === null && viewAt === null && spreads\(n, snap\.clockSeconds\);/);
    const block = /if \(change !== 'none'\) \{([\s\S]*?)\n    \}\n/.exec(arenaSource)![1]!;
    expect(block).toContain('spread.reset();');
  });

  it('unwidened, every runner is drawn at exactly its position', () => {
    for (const p of [0, 0.1, 0.3, 1 / 3, 0.7, 1.05]) expect(drawnPos(p, 0.77, 1)).toBe(p);
  });
});

describe('the spread pack (WI-20261227-01 AC-FE-02)', () => {
  it('FR-417: the leader stands at 65% from the start line to 85% of the course', () => {
    const s = new PackSpread();
    expect(s.step(frame(0, 0)).at).toBeCloseTo(0.65, 12);
    run(s, 0, 0.85, (r) => expect(r.at).toBeCloseTo(0.65, 12));
  });

  it('FR-418: the factor settles on 1.5 × 180 ÷ clock', () => {
    const s = new PackSpread();
    let widen = 1;
    run(s, 0, 0.6, (r) => (widen = r.widen));
    expect(widen).toBeCloseTo(1.5 * K, 3);
  });

  it('FR-418: a long pack is widened only until its back stands at 2% of the width', () => {
    const s = new PackSpread();
    let r = { at: 0, widen: 0 };
    for (let l = 0.2; l < 0.7; l += DT / 60_000) r = s.step(frame(l, 0.06));
    const view: View = { center: 0.7, span: SPAN, at: r.at };
    const tail = back(pack(0.7, 0.06));
    expect(screenX(drawnPos(tail, 0.7, r.widen), view, 0, 1)).toBeCloseTo(0.02, 4);
  });

  it('FR-418: never narrower than it is, also when the back of the pack is off the screen', () => {
    const s = new PackSpread();
    for (let l = 0.3; l < 0.6; l += DT / 60_000) expect(s.step(frame(l, 0.2)).widen).toBe(1);
  });

  it('FR-419: the back of the pack falls back at no more than half the speed of the ground, and not at all while the leader stands', () => {
    const s = new PackSpread();
    let prev = Infinity;
    run(s, 0.1, 0.3, (r) => {
      const drawn = 0.02 * 0.95 * r.widen;
      expect(drawn - prev).toBeLessThanOrEqual(0.5 * (DT / 60_000) + 1e-12);
      prev = drawn;
    });
    const stands = new PackSpread();
    stands.step(frame(0.1, 0.02));
    const before = stands.step(frame(0.1, 0.02)).widen;
    for (let i = 0; i < 60; i++) expect(stands.step(frame(0.1, 0.02)).widen).toBeCloseTo(before, 12);
  });

  it('FR-420: both ease back from 85% and are exactly today\'s view from 97%', () => {
    const s = new PackSpread();
    let last = { at: 0.65, widen: Infinity };
    run(s, 0.4, 0.97, (r, l) => {
      if (l > 0.85) {
        expect(r.at).toBeLessThanOrEqual(last.at);
        expect(last.at - r.at).toBeLessThan(0.002); // no step
        expect(r.widen).toBeLessThanOrEqual(last.widen + 1e-9);
      }
      last = r;
    });
    for (const l of [0.97, 0.99, 1]) expect(s.step(frame(l, 0.02))).toEqual({ at: 0.4, widen: 1 });
  });

  it('FR-421: following a found runner is today\'s view within 400 ms, and stays so', () => {
    const s = new PackSpread();
    run(s, 0.1, 0.4, () => {});
    let r = { at: 0, widen: 0 };
    for (let t = 0; t < 400 - 1e-6; t += DT) r = s.step(frame(0.4, 0.02, { follows: false }));
    expect(r).toEqual({ at: 0.4, widen: 1 });
    run(s, 0.4, 0.5, (x) => expect(x).toEqual({ at: 0.4, widen: 1 }), { follows: false });
    // back to the leader: 65% within 400 ms, and the gaps grow again from their true size by FR-419
    const first = s.step(frame(0.5, 0.02));
    expect(first.widen).toBeLessThan(1.01);
    for (let t = DT; t < 400 - 1e-6; t += DT) r = s.step(frame(0.5, 0.02));
    expect(r.at).toBeCloseTo(0.65, 12);
    expect(r.widen).toBeLessThan(1.01); // the leader stood still, so nothing could fall back
  });

  it('FR-421: under reduced motion the switch takes one frame', () => {
    const s = new PackSpread();
    run(s, 0.1, 0.4, () => {}, { cut: true });
    expect(s.step(frame(0.4, 0.02, { follows: false, cut: true }))).toEqual({ at: 0.4, widen: 1 });
    expect(s.step(frame(0.4, 0.02, { cut: true })).at).toBeCloseTo(0.65, 12);
  });

  it('steady input gives steady output: nothing alternates from frame to frame', () => {
    const s = new PackSpread();
    run(s, 0, 0.5, () => {});
    let last = s.step(frame(0.5, 0.02));
    run(s, 0.5, 0.8, (r) => {
      expect(r.at).toBe(last.at);
      expect(Math.abs(r.widen - last.widen)).toBeLessThan(1e-3);
      last = r;
    });
  });

  it('the order on screen is the order in the race while the lead changes hands', () => {
    const s = new PackSpread();
    run(s, 0.1, 0.4, () => {});
    const positions = pack(0.4, 0.02);
    for (let i = 0; i < 30; i++) {
      positions[5]! += 0.0005; // passes the leader
      const leader = Math.max(...positions);
      const { widen } = s.step(frame(leader, 0.02, { positions }));
      const lanes = positions.map((_, l) => l).sort((a, b) => positions[a]! - positions[b]!);
      const drawn = lanes.map((l) => drawnPos(positions[l]!, leader, widen));
      expect(drawn).toEqual([...drawn].sort((a, b) => a - b));
    }
  });

  it('a new race starts afresh', () => {
    const used = new PackSpread();
    run(used, 0.1, 0.5, () => {});
    used.step(frame(0.5, 0.02, { follows: false }));
    used.reset();
    expect(used.step(frame(0, 0))).toEqual(new PackSpread().step(frame(0, 0)));
  });

  it('AC-FE-06, R-001: it reads no role, name or lane, no time and no randomness', () => {
    const code = spreadSource.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/role|name|lane|Date|performance|random/i);
  });
});
