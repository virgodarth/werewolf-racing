// AC-FE-03 a, b (FR-72, A-231, A-300): the context hand-over and dropped cues before it. The listener is in shell.test-style
// coverage below; the browser part (c) is e2e/audio-unlock.spec.ts.
import { describe, expect, it } from 'vitest';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, sources, toGo } from './test-support/audio-env';

const env = () => ({ now: () => 1000, doc: fakeDoc().doc, publish: false as const });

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

  it('(a) the gesture came first: the context is handed over at creation and cues play', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env());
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
