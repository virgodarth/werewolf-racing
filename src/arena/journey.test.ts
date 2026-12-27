import { describe, expect, it } from 'vitest';
import arenaSource from './arena.ts?raw';
import { BLEND, blendWidth, BOUNDARIES, HYSTERESIS, planJourney, settingAt, shownLabel, type JourneyPlan, type Setting } from './journey';

/** Deterministic sampler (an LCG), so the 1,000 views are the same every run. */
function views(n: number): { center: number; span: number }[] {
  let x = 12345;
  const next = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 2 ** 32);
  return Array.from({ length: n }, () => ({ center: next() * 1.02, span: 0.05 + next() * 0.1 }));
}

describe('journey plan (AC-FE-02, FR-90 to FR-92, NFR-43)', () => {
  it('AC-FE-02 a: five settings by course position, one pair and w = 0 away from a boundary', () => {
    expect([0.1, 0.3, 0.5, 0.7, 0.9].map((c) => planJourney({ center: c, span: 0.1 }, false).from)).toEqual([0, 1, 2, 3, 4]);
    const p = planJourney({ center: 0.3, span: 0.1 }, false);
    expect([p.from, p.to, p.w, p.label]).toEqual([1, 1, 0, 1]);
    expect(settingAt(1.05)).toBe(4);
    expect(settingAt(-0.01)).toBe(0);
  });

  it('AC-FE-02 a, b: each blend is a smoothstep over 4% centred on 20%, 40%, 60% and 80% (± 0.5%)', () => {
    expect(BOUNDARIES).toEqual([0.2, 0.4, 0.6, 0.8]);
    for (const [i, b] of BOUNDARIES.entries()) {
      const at = (c: number) => planJourney({ center: c, span: 0.1 }, false);
      const mid = at(b);
      expect([mid.from, mid.to]).toEqual([i, i + 1]);
      expect(mid.w).toBeCloseTo(0.5, 9);
      expect(mid.label).toBe(i); // exactly on the boundary the label is still the earlier setting
      // the span where 0 < w < 1, found on a 0.01% grid
      const inside: number[] = [];
      for (let c = b - 0.04; c <= b + 0.04; c += 0.0001) if (at(c).w > 0 && at(c).w < 1) inside.push(c);
      const span = (inside[inside.length - 1] as number) - (inside[0] as number);
      expect(Math.abs(span - BLEND)).toBeLessThanOrEqual(0.005);
      expect(at(b - 0.021).w).toBe(0);
      expect(at(b - 0.021).from).toBe(i);
      expect(at(b + 0.021).from).toBe(i + 1);
    }
  });

  it('AC-FE-02 b: over 1,000 sampled views equal inputs give equal plans (0 differences)', () => {
    let diffs = 0;
    for (const v of views(1000)) {
      for (const reduced of [false, true]) {
        const a: JourneyPlan = planJourney({ ...v }, reduced);
        const b: JourneyPlan = planJourney({ ...v }, reduced);
        if (JSON.stringify(a) !== JSON.stringify(b)) diffs++;
      }
    }
    expect(diffs).toBe(0);
  });

  it('AC-FE-02 c: moving centre from 41% back to 38% passes back through the S2-to-S3 blend', () => {
    const ws: number[] = [];
    for (let c = 0.41; c >= 0.38 - 1e-9; c -= 0.001) {
      const p = planJourney({ center: c, span: 0.1 }, false);
      expect([p.from, p.to]).toEqual(p.w > 0 ? [1, 2] : [1, 1]);
      ws.push(p.w);
    }
    for (let k = 1; k < ws.length; k++) expect(ws[k] as number).toBeLessThanOrEqual(ws[k - 1] as number);
    expect(ws[0]).toBeGreaterThan(0.7);
    expect(ws[ws.length - 1]).toBe(0);
  });

  it('AC-FE-02 a: blends and the label follow position under reduced motion too', () => {
    const a = planJourney({ center: 0.405, span: 0.1 }, true);
    const b = planJourney({ center: 0.405, span: 0.1 }, false);
    expect([a.from, a.to, a.w, a.label]).toEqual([b.from, b.to, b.w, b.label]);
    expect(a.still).toBe(true);
    expect(b.still).toBe(false);
  });

  it('AC-FE-02 a: landmarks in the camera window (0%, 50%, 100%)', () => {
    expect(planJourney({ center: 0, span: 0.05 }, false).landmarks).toEqual(['start']);
    expect(planJourney({ center: 0.5, span: 0.1 }, false).landmarks).toEqual(['bridge']);
    expect(planJourney({ center: 1, span: 0.05 }, false).landmarks).toEqual(['finish']);
    expect(planJourney({ center: 0.3, span: 0.1 }, false).landmarks).toEqual([]);
    // the window runs from 40% of the span behind the centre to 60% ahead
    expect(planJourney({ center: 0.45, span: 0.1 }, false).landmarks).toEqual(['bridge']);
    expect(planJourney({ center: 0.53, span: 0.1 }, false).landmarks).toEqual(['bridge']);
    expect(planJourney({ center: 0.3, span: 0.15 }, false).landmarks).toEqual([]);
    // WI-20261227-01 AC-FE-01: with the leader at 65%, 65% behind and 35% ahead
    expect(planJourney({ center: 0.45, span: 0.1, at: 0.65 }, false).landmarks).toEqual([]);
    expect(planJourney({ center: 0.56, span: 0.1, at: 0.65 }, false).landmarks).toEqual(['bridge']);
  });

  it('AC-FE-02 d: the shown label changes only past a boundary by more than 0.5% in the direction of travel', () => {
    expect(HYSTERESIS).toBe(0.005);
    expect(shownLabel(1, 0.4, 1)).toBe(1); // at exactly 40% it still reads S2
    expect(shownLabel(1, 0.404, 1)).toBe(1);
    expect(shownLabel(1, 0.4051, 1)).toBe(2);
    expect(shownLabel(2, 0.399, -1)).toBe(2);
    expect(shownLabel(2, 0.3949, -1)).toBe(1);
    // against the direction of travel nothing changes
    expect(shownLabel(1, 0.45, -1)).toBe(1);
    expect(shownLabel(2, 0.3, 1)).toBe(2);
    // a jump (a cut, a new race) settles on the setting it lands in
    expect(shownLabel(0, 0.7, 1)).toBe(3);
    expect(shownLabel(4, 0, -1)).toBe(0);
    // a slow walk forward switches once per boundary, in order
    let label: Setting = 0;
    const seen: Setting[] = [label];
    for (let c = 0; c <= 1; c += 0.0005) {
      const next = shownLabel(label, c, 1);
      if (next !== label) seen.push(next);
      label = next;
    }
    expect(seen).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('one label rule on screen (RV-FE-S3-01)', () => {
  it('AC-FE-05: arena.ts passes k to shownLabel', () => {
    expect(arenaSource).toMatch(/shownLabel\(label, view\.center, Math\.sign\(view\.center - labelCenter\), k\)/);
    expect(arenaSource).toMatch(/k = snap\.clockSeconds \? courseK\(snap\.clockSeconds\) : 1;/);
  });

  it('RV-fe-1-03, RV-cr-1-03: k is read again at every new race, and the follow camera, the referee still and the ease get it', () => {
    const block = /if \(change !== 'none'\) \{([\s\S]*?)\n    \}\n/.exec(arenaSource)![1]!;
    expect(block).toMatch(/\n      k = snap\.clockSeconds \? /); // at the block's own level, not inside `if (change === 'new')`
    expect(arenaSource.match(/\bviewTarget\(\{/g)).toHaveLength(2);
    expect(arenaSource).toMatch(/const frameK = still === null \? k : Math\.max\(k, 1\);/); // the race, then the referee still
    expect(arenaSource.match(/\bviewTarget\(\{[^\n]*\}, frameK\)/g)).toHaveLength(2);
    expect(arenaSource).toMatch(/camera\.step\(target, followed, dt, reduced, k\)/);
  });

  it('the header label comes from shownLabel; arena.ts never reads the plan\'s boundary label', () => {
    expect(arenaSource).toMatch(/shownLabel\(/);
    expect(arenaSource).not.toMatch(/(plan|journey)\??\.label\b/);
  });
});

/** The merge base's planJourney and shownLabel (8f6256a), verbatim but for names: at k = 1 the new code must equal them. */
function mergeBasePlan(view: { center: number; span: number }, reduced: boolean): JourneyPlan {
  const c = view.center;
  let from = settingAt(c);
  let to = from;
  let w = 0;
  let past = false;
  const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  for (const [i, b] of [0.2, 0.4, 0.6, 0.8].entries()) {
    if (Math.abs(c - b) < 0.04 / 2) {
      from = i as Setting;
      to = (i + 1) as Setting;
      w = sm((c - (b - 0.04 / 2)) / 0.04);
      past = c > b;
    }
  }
  const lo = c - view.span * 0.4;
  const hi = c + view.span * 0.6;
  const marks: ['start' | 'bridge' | 'finish', number][] = [['start', 0], ['bridge', 0.5], ['finish', 1]];
  return { from, to, w, landmarks: marks.filter(([, at]) => at >= lo && at <= hi).map(([m]) => m), label: past ? to : from, still: reduced };
}
function mergeBaseLabel(prev: Setting, center: number, direction: number): Setting {
  if (direction > 0) {
    const ahead = [0.2, 0.4, 0.6, 0.8].filter((b) => center > b + 0.005).length as Setting;
    return ahead > prev ? ahead : prev;
  }
  if (direction < 0) {
    const behind = [0.2, 0.4, 0.6, 0.8].filter((b) => center >= b - 0.005).length as Setting;
    return behind < prev ? behind : prev;
  }
  return prev;
}

describe('WI-20261223-03 journey at every clock (AC-FE-04, FR-246, FR-247, FR-249)', () => {
  it('AC-FE-04: blend and label switch scale with k', () => {
    // blend width min(BLEND × k, 0.16): 30 s capped, 60 s 12%, 180 s 4%, 600 s 1.2%
    expect([6, 3, 1, 0.3].map(blendWidth).map((x) => +x.toFixed(9))).toEqual([0.16, 0.12, 0.04, 0.012]);
    for (const k of [6, 3, 1, 0.3]) {
      const width = blendWidth(k);
      for (const [i, b] of BOUNDARIES.entries()) {
        const at = (c: number) => planJourney({ center: c, span: 0.15 * k }, false, k);
        expect(at(b).w).toBeCloseTo(0.5, 9);
        expect([at(b).from, at(b).to, at(b).label]).toEqual([i, i + 1, i]);
        // just inside the blend's ends it blends, just outside it does not
        expect(at(b - width / 2 + 1e-4).w).toBeGreaterThan(0);
        expect(at(b + width / 2 - 1e-4).w).toBeLessThan(1);
        expect(at(b - width / 2 - 1e-4).w).toBe(0);
        expect(at(b - width / 2 - 1e-4).from).toBe(i);
        expect(at(b + width / 2 + 1e-4).from).toBe(i + 1);
        // the label switch: HYSTERESIS × k past the boundary in the direction of travel
        const h = HYSTERESIS * k;
        expect(shownLabel(i as Setting, b + h * 0.98, 1, k)).toBe(i);
        expect(shownLabel(i as Setting, b + h * 1.02, 1, k)).toBe(i + 1);
        expect(shownLabel((i + 1) as Setting, b - h * 0.98, -1, k)).toBe(i + 1);
        expect(shownLabel((i + 1) as Setting, b - h * 1.02, -1, k)).toBe(i);
      }
      // settings, the bridge and the finish keep their track shares at every k
      expect([0.1, 0.3, 0.5, 0.7, 0.9].map((c) => settingAt(c))).toEqual([0, 1, 2, 3, 4]);
      expect(planJourney({ center: 0.5, span: 0.15 * k }, false, k).landmarks).toContain('bridge');
      expect(planJourney({ center: 1, span: 0.15 * k }, false, k).landmarks).toContain('finish');
      expect(planJourney({ center: 0.3, span: 0.05 * k }, false, k).landmarks).toEqual([]);
    }
  });

  it('AC-FE-04: at k = 1, with and without the argument, plans and labels equal the merge base over 1,000 views', () => {
    let prev: Setting = 0;
    let last = 0;
    for (const v of views(1000)) {
      for (const reduced of [false, true]) {
        expect(planJourney({ ...v }, reduced, 1)).toEqual(mergeBasePlan(v, reduced));
        expect(planJourney({ ...v }, reduced)).toEqual(mergeBasePlan(v, reduced));
      }
      const dir = Math.sign(v.center - last);
      expect(shownLabel(prev, v.center, dir, 1)).toBe(mergeBaseLabel(prev, v.center, dir));
      expect(shownLabel(prev, v.center, dir)).toBe(mergeBaseLabel(prev, v.center, dir));
      prev = mergeBaseLabel(prev, v.center, dir);
      last = v.center;
    }
  });
});
