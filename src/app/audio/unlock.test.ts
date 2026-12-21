// AC-FE-03 a, b (FR-72, A-231, A-300): the context hand-over, dropped cues before it, and the shell's unlock listener.
// The browser part (c) is e2e/audio-unlock.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, sources, toGo } from './test-support/audio-env';
import { TRACKS } from './tunes';

vi.mock('../../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { listenForUnlock } = await import('../shell');

const env = () => ({ now: () => 1000, doc: fakeDoc().doc, publish: false as const, load: () => Promise.resolve(new ArrayBuffer(8)) });

describe('createAudio unlock (AC-FE-03)', () => {
  it('(b) before a context is attached every cue is dropped as locked, never queued', () => {
    const audio = createAudio(null, false, env());
    for (const v of toGo) audio.update(v);
    expect(audio.log.filter((e) => e.action === 'start')).toEqual([]);
    expect(audio.log.filter((e) => e.action === 'drop').map((e) => [e.cue, e.reason])).toEqual([
      ['C1', 'locked'],
      ['C1', 'locked'],
      ['C1', 'locked'],
      ['C3', 'locked'],
      ['C4', 'locked'],
      ['C6', 'locked'],
    ]);
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    expect(sources(ctx)).toEqual([]); // nothing replayed on attach
  });

  it('(a) the gesture came first: the context is handed over at creation and cues play', async () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env());
    audio.setTune(TRACKS[0]!); // WI-20261221-01: C4 plays only a decoded file
    await new Promise((r) => setTimeout(r, 0));
    for (const v of toGo) audio.update(v);
    expect(audio.log.filter((e) => e.action === 'start').map((e) => e.cue)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6']);
    expect(sources(ctx).length).toBe(6);
  });

  it('(a) the chunk came first: attach(ctx) makes cues play from the next view; a second attach is ignored', () => {
    const audio = createAudio(null, false, env());
    audio.update(toGo[0]!);
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    audio.attach(new FakeAudioContext().asContext);
    audio.update(toGo[1]!);
    expect(audio.log.at(-1)).toMatchObject({ cue: 'C1', action: 'start' });
    expect(sources(ctx).length).toBe(1);
  });

  it('(a) a mute pressed before the chunk loaded arrives as `muted`; the master starts at −60 dB', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, true, env());
    expect(audio.state.muted).toBe(true);
    const master = ctx.nodes.find((n) => n.kind === 'gain' && n.outputs.includes(ctx.destination))!;
    expect(master.gain.at(0.1)).toBeLessThanOrEqual(0.001);
  });

  it('A-315: a context that throws leaves the instance silent and nothing throws out', () => {
    const ctx = new FakeAudioContext();
    ctx.createGain = () => {
      throw new Error('no audio');
    };
    const audio = createAudio(ctx.asContext, false, env());
    expect(() => toGo.forEach((v) => audio.update(v))).not.toThrow();
    expect(audio.log.filter((e) => e.action === 'start')).toEqual([]);
  });
});

describe('listenForUnlock (AC-FE-03 a, Q-12, Q-21)', () => {
  function doc() {
    const on = new Map<string, { f: () => void; o: unknown }>();
    return {
      on,
      addEventListener: (t: string, f: () => void, o: unknown) => on.set(t, { f, o }),
      removeEventListener: (t: string) => on.delete(t),
      fire: (t: string) => on.get(t)?.f(),
    };
  }

  it('listens to pointerdown, touchend and keydown in the capture phase, passive; the first gesture creates one context and hands it over', async () => {
    const d = doc();
    const made: FakeAudioContext[] = [];
    const handed: unknown[] = [];
    const u = listenForUnlock(d as never, () => {
      const c = new FakeAudioContext();
      c.state = 'suspended';
      made.push(c);
      return c.asContext;
    }, (c) => handed.push(c));
    expect([...d.on.keys()]).toEqual(['pointerdown', 'touchend', 'keydown']);
    for (const { o } of d.on.values()) expect(o).toEqual({ capture: true, passive: true });
    expect(u.ctx).toBeNull();
    d.fire('keydown');
    d.fire('pointerdown');
    expect(made.length).toBe(1);
    expect(handed).toEqual([made[0]]);
    expect(made[0]!.calls).toContain('resume');
    await Promise.resolve();
    await Promise.resolve();
    expect(d.on.size).toBe(0); // removed once running
  });

  it('Q-12: a context that cannot be created attaches nothing and throws nothing', () => {
    const d = doc();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const handed: unknown[] = [];
    const u = listenForUnlock(d as never, () => {
      throw new Error('no AudioContext');
    }, (c) => handed.push(c));
    expect(() => d.fire('pointerdown')).not.toThrow();
    expect([u.ctx, handed.length]).toEqual([null, 0]);
  });
});
