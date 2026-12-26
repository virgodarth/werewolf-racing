// WI-20261224-01 AC-FE-08, AC-FE-11: the backdrop's loop, stillness, fallback and late pictures, on a small stand-in for the page.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { suiteOn, themeById, withoutParts, type Theme } from '../../styles/themes';
import type { AppContext } from '../context';
import { strings } from '../strings';

const pictures = new Map<string, (ok: boolean) => void>();
vi.mock('../scene', async (load) => ({
  ...(await load<typeof import('../scene')>()),
  picture: (src: string) => new Promise((done) => pictures.set(src.split('/').pop()!, (ok) => done(ok ? { naturalHeight: src.includes('street') ? 720 : 360 } : null))),
}));
const { createBackdrop, LOOP, loopStage } = await import('./backdrop');

const tet = themeById('newyear')!;
let calls: string[] = [];
class Node_ {
  [k: string]: unknown;
  dataset: Record<string, string> = {};
  style = {};
  attrs = new Set<string>();
  width = 0;
  height = 0;
  clientWidth = 1280;
  clientHeight = 720;
  hidden = false;
  click = () => {};
  setAttribute = (k: string) => void this.attrs.add(k);
  removeAttribute = (k: string) => void this.attrs.delete(k);
  toggleAttribute = (k: string, on: boolean) => void (on ? this.attrs.add(k) : this.attrs.delete(k));
  addEventListener = (_: string, f: () => void) => void (this.click = f);
  append = () => {};
  prepend = () => {};
  remove = () => {};
  querySelector = () => null;
  getContext = () => {
    const g: Record<string, unknown> = { canvas: this };
    return new Proxy(g, {
      get: (o, k: string) => o[k] ?? ((...a: unknown[]) => void calls.push(`${k} ${a.map((x) => (typeof x === 'number' ? x.toFixed(2) : '#')).join()} ${o.globalAlpha} ${o.fillStyle}`)),
      set: (o, k: string, v) => ((o[k] = v), true),
    });
  };
}
let frames = new Map<number, (now: number) => void>();
let made: Node_[] = [];
let reduced = false;
const settle = () => new Promise((r) => setTimeout(r));
const step = (now: number) => {
  const run = [...frames.values()];
  frames = new Map();
  calls = [];
  run.forEach((f) => f(now));
  return calls.join('\n');
};

beforeEach(() => {
  pictures.clear();
  frames = new Map();
  made = [];
  reduced = false;
  let id = 0;
  vi.stubGlobal('document', { createElement: () => (made.push(new Node_()), made.at(-1)) });
  vi.stubGlobal('window', { matchMedia: () => new Node_() });
  vi.stubGlobal('requestAnimationFrame', (f: (now: number) => void) => (frames.set(++id, f), id));
  vi.stubGlobal('cancelAnimationFrame', (n: number) => frames.delete(n));
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(() => vi.unstubAllGlobals());

function open(kind: 'rules' | 'podium' | 'results' | 'cancelled', theme: Theme = tet, scene = 0) {
  const root = new Node_();
  const ctx = { theme, look: { scene: suiteOn(theme, 'screenBackground') ? theme.scenes[scene]! : null, stand: null }, still: false, strings: strings.vi, lang: 'vi', reducedMotion: () => reduced } as unknown as AppContext;
  const onStill = vi.fn();
  const b = createBackdrop(kind, root as unknown as HTMLElement, new Node_() as unknown as HTMLElement, ctx, onStill);
  const canvas = made.find((e) => e.dataset.testid === 'backdrop')!;
  return { root, ctx, b, onStill, canvas, still: made.find((e) => e.dataset.testid === 'still-toggle')! };
}
const arrive = async (ok = true) => {
  for (const f of pictures.values()) f(ok);
  await settle();
};

describe('the backdrop', () => {
  it('runs one loop: showing twice adds none, leaving stops it, coming back starts one from the beginning', async () => {
    const { b, root, canvas } = open('podium');
    b.show();
    expect(frames.size).toBe(0); // waits for the picture on today's dark blue
    expect(canvas.hidden).toBe(true);
    await arrive();
    expect([canvas.hidden, canvas.dataset.scene, root.attrs.has('data-scene-on'), root.attrs.has('data-glass')]).toEqual([false, 'street', true, true]);
    expect(frames.size).toBe(1);
    const first = step(1000);
    b.show();
    await arrive();
    expect(frames.size).toBe(1);
    b.hide();
    expect(frames.size).toBe(0);
    b.show();
    await arrive();
    expect(frames.size).toBe(1);
    expect(step(90_000)).toBe(first);
    expect(step(91_000)).not.toBe(first);
  });

  it('drops a picture that arrives after the screen was left or the theme changed', async () => {
    const { b, ctx, root, canvas } = open('rules');
    b.show();
    b.hide();
    await arrive();
    expect([frames.size, canvas.hidden]).toEqual([0, true]);
    b.show();
    Object.assign(ctx, { theme: themeById('normal')!, look: { scene: null, stand: null } });
    b.setTheme();
    await arrive();
    expect([frames.size, canvas.hidden, canvas.dataset.scene, root.attrs.size]).toEqual([0, true, undefined, 0]);
  });

  it('a failed scene leaves the dark blue: fireworks on Podium and Results, nothing on Rules and Cancelled', async () => {
    for (const [kind, loops] of [['podium', 1], ['results', 1], ['rules', 0], ['cancelled', 0]] as const) {
      frames.clear();
      const { b, root, canvas, still } = open(kind, tet, 1);
      made = [];
      b.show();
      await arrive(false);
      expect([kind, frames.size, canvas.hidden, root.attrs.has('data-scene-on'), still.hidden]).toEqual([kind, loops, !loops, false, !loops]);
      b.hide();
    }
  });

  it('stands still under Cảnh tĩnh and reduced motion, and moves again after', async () => {
    const { b, ctx, onStill, still } = open('results');
    b.show();
    await arrive();
    step(0);
    step(700);
    still.click();
    expect([ctx.still, b.still, onStill.mock.lastCall]).toEqual([true, true, [true]]);
    step(1400);
    expect(frames.size).toBe(0);
    still.click();
    expect([b.still, frames.size]).toEqual([false, 1]);
    b.hide();
    reduced = true;
    b.show();
    await arrive();
    expect(frames.size).toBe(0);
    still.click();
    expect(ctx.still).toBe(false); // the device decides
  });

  it('CR-02: a still switched on under New Year holds no other theme, which has no switch to undo it', () => {
    for (const [id, held] of [['newyear', true], ['normal', false], ['christmas', false]] as const) {
      const { b, ctx } = open('podium', themeById(id)!);
      ctx.still = true;
      expect([id, b.still]).toEqual([id, held]);
    }
  });

  it('with the movement off only the fireworks run; Rules then holds still and has no switch', async () => {
    const theme = withoutParts(tet, '?parts=-sceneMotion');
    const rules = open('rules', theme);
    rules.b.show();
    await arrive();
    expect([rules.canvas.hidden, frames.size, rules.still.hidden]).toEqual([false, 0, true]);
    made = [];
    const podium = open('podium', theme);
    podium.b.show();
    await arrive();
    expect([frames.size, podium.still.hidden]).toEqual([1, false]);
  });

  it('the switch shows on the podium for its stand alone, and nowhere outside the suite', () => {
    const only = withoutParts(tet, '?parts=-screenFireworks,-podiumDecor,-resultsDecor,-screenBackground');
    for (const [kind, theme, hidden] of [['podium', only, false], ['results', only, true], ['podium', themeById('christmas')!, true], ['podium', themeById('normal')!, true]] as const) {
      made = [];
      const { b, still, canvas } = open(kind, theme);
      b.show();
      expect([kind, theme.id, still.hidden, canvas.hidden]).toEqual([kind, theme.id, hidden, true]);
    }
  });

  it('every screen firework opens at its start in the loop and is out before the next one', () => {
    for (const list of tet.scenes.flatMap((s) => [s.podium, s.results, ...tet.stands.map((x) => x.bursts?.[s.id] ?? [])])) {
      for (const b of list) expect([loopStage(b, b.at + LOOP + 0.01)?.scale, loopStage(b, b.at + 2)]).toEqual([0.6, null]);
    }
  });

  it('petals and ripples lie scattered, never along a line, at any moment', async () => {
    // how well one straight line fits the places: 0 none, 1 all on it
    const fit = (at: number[][]) => {
      const mean = (k: number) => at.reduce((n, p) => n + p[k]!, 0) / at.length;
      const [mx, my] = [mean(0), mean(1)];
      const sum = (f: (x: number, y: number) => number) => at.reduce((n, [x, y]) => n + f(x! - mx, y! - my), 0);
      return sum((x, y) => x * y) ** 2 / (sum((x) => x * x) * sum((_, y) => y * y));
    };
    for (const [scene, part, n] of [[0, /^fillRect (\S+?),(\S+?),2\.00,2\.00 /, 26], [1, /^fillRect (\S+?),(\S+?),2\.00,2\.00 /, 34], [2, /^fillRect (\S+?),(\S+?),\d+\.00,1\.00 /, 40]] as const) {
      made = [];
      frames.clear();
      const { b } = open('rules', tet, scene);
      b.show();
      await arrive();
      step(0);
      for (let t = 0; t <= 120; t += 2) {
        const at = step(t * 1000).split('\n').flatMap((c) => c.match(part)?.slice(1, 3).map(Number) ?? []);
        const places = at.flatMap((x, i) => (i % 2 ? [] : [[x, at[i + 1]!]]));
        expect(places.length).toBeGreaterThanOrEqual(n);
        expect(fit(places), `scene ${scene} at ${t} s`).toBeLessThan(0.25);
      }
      b.hide();
    }
  });
});
