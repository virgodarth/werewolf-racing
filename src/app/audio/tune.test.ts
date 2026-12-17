// AC-FE-03 (FR-123, FR-125, FR-127, A-412, A-413): Audio.setTune, the track C4 plays, `tune` on C4 start entries, and
// mute and the hidden tab acting on a picked track as WI-05's mute.test.ts and visibility.test.ts check them on C4.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dB, FakeAudioContext, type FakeNode } from './test-support/fake-audio';
import { fakeDoc, gainToOut, sources, toGo, view } from './test-support/audio-env';

const renders: string[] = [];
vi.mock('./synth', async (load) => {
  const real = await load<typeof import('./synth')>();
  return { ...real, renderTrack: (track: Parameters<typeof real.renderTrack>[0], rate: number) => (renders.push(track), real.renderTrack(track, rate)) };
});
const { createAudio } = await import('./index');
const { renderTrack } = await vi.importActual<typeof import('./synth')>('./synth');

const env = (doc: ReturnType<typeof fakeDoc>['doc'] | null = null) => ({ now: () => 0, doc, publish: false });
const data = (n: FakeNode) => (n.buffer as { getChannelData(c: number): Float32Array }).getChannelData(0);
/** Sample-for-sample equality as a boolean, so a failure prints no million-sample diff. */
const same = (a: Float32Array, b: Float32Array) => a.length === b.length && a.every((v, i) => v === b[i]);
/** C4: the first looped source of the race (C6, also looped, starts after it). */
const bed = (ctx: FakeAudioContext) => sources(ctx).filter((s) => s.loop)[0]!;

beforeEach(() => void (renders.length = 0));

describe('Audio.setTune (AC-FE-03)', () => {
  it('(a) starts at race-beat; the same ID does nothing; a new ID renders once a context exists; attach renders the current track', () => {
    const audio = createAudio(null, false, env());
    audio.setTune('race-beat');
    audio.setTune('jingle-bells'); // no context yet: nothing rendered
    expect(renders).toEqual([]);
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    expect(renders).toEqual(['jingle-bells']);
    audio.setTune('jingle-bells');
    expect(renders).toEqual(['jingle-bells']);
    audio.setTune('mountain-king');
    expect(renders).toEqual(['jingle-bells', 'mountain-king']);
  });

  it('(a) the module plays race-beat until a track is set', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env());
    for (const v of toGo) audio.update(v);
    expect(same(data(bed(ctx)), renderTrack('race-beat', 48_000))).toBe(true);
    expect(audio.log.find((e) => e.cue === 'C4')).toMatchObject({ action: 'start', tune: 'race-beat' });
  });

  it('(b, c) a C4 after setTune(jingle-bells) plays its buffer and logs its ID; no other entry carries tune', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env());
    audio.setTune('jingle-bells');
    for (const v of toGo) audio.update(v);
    audio.update(view({ flow: 'FinalStretch' }));
    expect(same(data(sources(ctx).filter((s) => s.loop)[0]!), renderTrack('jingle-bells', 48_000))).toBe(true);
    const c4 = audio.log.filter((e) => 'tune' in e);
    expect(c4).toEqual([expect.objectContaining({ cue: 'C4', action: 'start', tune: 'jingle-bells' })]);
    expect(audio.log.some((e) => e.cue === 'C5' && e.action === 'start')).toBe(true);
  });

  it('(d) setTune while C4 plays does not change the playing buffer', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env());
    audio.setTune('deck-the-halls');
    for (const v of toGo) audio.update(v);
    const playing = bed(ctx);
    const before = data(playing);
    const nodes = sources(ctx).length;
    audio.setTune('william-tell');
    audio.update(view());
    expect(sources(ctx)).toHaveLength(nodes); // RV-fe-1-04: no voice started by the change
    expect(data(playing)).toBe(before);
    expect(same(before, renderTrack('deck-the-halls', 48_000))).toBe(true);
    expect(playing.stoppedAt).toBeNull();
    expect(audio.state.bed).toBe('C4');
  });

  it('(e) mute: off ramps the tune to −60 dB within 100 ms and it keeps running; on brings it back (as mute.test.ts a)', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, env(fakeDoc().doc));
    audio.setTune('merry-christmas');
    for (const v of toGo) audio.update(v);
    const tune = bed(ctx);
    ctx.currentTime = 2;
    audio.setMuted(true);
    expect(dB(gainToOut(ctx, tune, 2.1))).toBeLessThanOrEqual(-60);
    expect(tune.stoppedAt).toBeNull();
    ctx.currentTime = 2.5;
    audio.setMuted(false);
    expect(dB(gainToOut(ctx, tune, 2.6))).toBeGreaterThan(-1.5);
  });

  it('(e) hidden tab: suspends and resumes; a race that ended while hidden resumes no bed (as visibility.test.ts)', () => {
    const ctx = new FakeAudioContext();
    const d = fakeDoc();
    const audio = createAudio(ctx.asContext, false, env(d.doc));
    audio.setTune('william-tell');
    for (const v of toGo) audio.update(v);
    audio.update(view({ flow: 'Finishing', finishedCount: 0, remainingMs: 0 })); // the beds end (C9)
    d.set('hidden');
    expect(ctx.calls).toEqual(['suspend']);
    d.set('visible');
    expect(ctx.calls).toEqual(['suspend', 'resume']);
    expect(audio.state.bed).toBeNull(); // an ended race resumes no bed
  });

  it('(e) hidden tab: hidden through GO, the return in Racing starts C4 afresh with the race track and logs its ID', () => {
    const ctx = new FakeAudioContext();
    const d = fakeDoc();
    const audio = createAudio(ctx.asContext, false, env(d.doc));
    audio.setTune('mountain-king');
    for (const v of toGo.slice(0, 4)) audio.update(v);
    d.set('hidden');
    audio.update(toGo[4]!); // GO while hidden: dropped
    expect(audio.log.filter((e) => e.cue === 'C4').map((e) => [e.action, e.reason])).toEqual([['drop', 'hidden']]);
    d.set('visible');
    audio.update(view());
    expect(audio.state.bed).toBe('C4');
    expect(same(data(bed(ctx)), renderTrack('mountain-king', 48_000))).toBe(true);
    expect(audio.log.filter((e) => e.cue === 'C4' && e.action === 'start')).toEqual([expect.objectContaining({ tune: 'mountain-king', reason: null })]);
    expect(audio.log.filter((e) => 'tune' in e && !(e.cue === 'C4' && e.action === 'start'))).toEqual([]);
  });
});
