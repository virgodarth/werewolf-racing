// AC-FE-10, TC-10 (FR-129 to FR-134, BR-23, Q-84): the file track in the audio module, on the fake sink with an
// injected loader: one fetch per pick, status, the race's track fixed at its first C4, fallback, release, mute and C5.
import { describe, expect, it, vi } from 'vitest';
import { createAudio, type AudioEnv } from './index';
import { renderTrack } from './synth';
import { dB, FakeAudioContext, type FakeNode } from './test-support/fake-audio';
import { fakeDoc, gainToOut, sources, toGo, view } from './test-support/audio-env';
import { FILES, isFileTrack, TRACKS } from './tunes';

/** RV-fe-1-03: the first folder file (North Pole GP while present); with no file in the folder these cases are skipped. */
const NPG = TRACKS.find(isFileTrack)!;
/** A loader whose answers the test settles by hand. */
function loader() {
  const calls: { resolve: (b: ArrayBuffer) => void; reject: (e: unknown) => void }[] = [];
  const load = vi.fn((_track: string) => new Promise<ArrayBuffer>((resolve, reject) => calls.push({ resolve, reject })));
  return { load, ok: (i = calls.length - 1) => calls[i]!.resolve(new ArrayBuffer(8)), fail: (i = calls.length - 1) => calls[i]!.reject(new Error('aborted')) };
}
const settle = () => new Promise((r) => setTimeout(r, 0));
function setup(ctx: FakeAudioContext | null = new FakeAudioContext()) {
  const l = loader();
  const d = fakeDoc();
  const statuses: [string, string][] = [];
  const env: AudioEnv = { now: () => 0, doc: d.doc, publish: false, load: l.load };
  const audio = createAudio(ctx?.asContext ?? null, false, env);
  audio.onTrackStatus = (t, s) => statuses.push([t, s]);
  return { ctx, audio, l, d, statuses };
}
const c4 = (ctx: FakeAudioContext) => sources(ctx).filter((s) => s.loop)[0]!; // C6, also looped, starts after it
const lastC4 = (ctx: FakeAudioContext, from: number) => sources(ctx).filter((s) => s.loop).slice(from)[0]!;
const data = (n: FakeNode) => (n.buffer as { getChannelData(c: number): Float32Array }).getChannelData(0);
const same = (a: Float32Array, b: Float32Array) => a.length === b.length && a.every((v, i) => v === b[i]);
const c4Starts = (audio: ReturnType<typeof setup>['audio']) => audio.log.filter((e) => e.cue === 'C4' && e.action === 'start');
/** A finished race, then the next countdown into GO (C3 resets the race's track). */
const nextRace = (audio: ReturnType<typeof setup>['audio']) => {
  audio.update(view({ flow: 'Finishing', finishedCount: 8 }));
  audio.update(view({ flow: 'Results', finishedCount: 8 }));
  for (const v of toGo) audio.update(v);
};

describe.skipIf(!NPG)('file track (AC-FE-10)', () => {
  it('(a) setTune(north-pole-gp) fetches once per pick and decodes; no other track fetches', async () => {
    const { ctx, audio, l } = setup();
    for (const t of ['merry-christmas', 'race-beat', 'mountain-king'] as const) audio.setTune(t);
    expect(l.load).not.toHaveBeenCalled();
    audio.setTune(NPG);
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(1);
    expect(l.load.mock.calls[0]![0]).toBe(NPG);
    l.ok();
    await settle();
    expect(ctx!.decoded).toBe(1);
    expect(audio.trackStatus(NPG)).toBe('ready');
  });

  it('(b) trackStatus: loading, then ready or failed, with onTrackStatus on each change; synthesised tracks are ready', async () => {
    const { audio, l, statuses } = setup();
    expect(audio.trackStatus('race-beat')).toBe('ready');
    expect(audio.trackStatus('jingle-bells')).toBe('ready');
    audio.setTune(NPG);
    expect(audio.trackStatus(NPG)).toBe('loading');
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('ready');
    audio.setTune('race-beat');
    audio.setTune(NPG);
    l.fail();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('failed');
    expect(statuses).toEqual([[NPG, 'loading'], [NPG, 'ready'], [NPG, 'loading'], [NPG, 'failed']]);
  });

  it('(b) the decode waits for a context: a pick before the unlock fetches at once and decodes at attach', async () => {
    const { audio, l } = setup(null);
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(1);
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('loading');
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    await settle();
    expect(ctx.decoded).toBe(1);
    expect(audio.trackStatus(NPG)).toBe('ready');
  });

  it('(c) not ready at the first C4: race-beat plays the whole race with fallback_from, even once the file is ready and after a hidden tab', async () => {
    const { ctx, audio, l, d } = setup();
    audio.setTune(NPG);
    for (const v of toGo) audio.update(v);
    expect(same(data(c4(ctx!)), renderTrack('race-beat', 48_000))).toBe(true);
    expect(c4Starts(audio)).toEqual([expect.objectContaining({ tune: 'race-beat', fallback_from: NPG })]);
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('ready');
    // the tab hides and shows in the same race: race-beat keeps playing, and nothing switches to the file
    const playing = c4(ctx!);
    d.set('hidden');
    d.set('visible');
    audio.update(view());
    expect(playing.stoppedAt).toBeNull();
    expect(audio.state.bed).toBe('C4');
    expect(sources(ctx!).filter((s) => (s.buffer as AudioBuffer | null)?.numberOfChannels === 2)).toEqual([]);
    for (const e of c4Starts(audio)) expect(e).toMatchObject({ tune: 'race-beat', fallback_from: NPG });
  });

  it('(c) ready at the first C4: the race plays the decoded file at its fixed gain, looped, and logs its ID without fallback_from', async () => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    l.ok();
    await settle();
    for (const v of toGo) audio.update(v);
    const src = c4(ctx!);
    const buf = src.buffer as AudioBuffer;
    expect(buf.numberOfChannels).toBe(2);
    expect(src.loop).toBe(true);
    expect([src.loopStart, src.loopEnd]).toEqual([FILES[NPG]!.loopStart, FILES[NPG]!.loopEnd]);
    expect(buf.getChannelData(0)[48_000]).toBeCloseTo(0.5 * 10 ** (FILES[NPG]!.gainDb / 20), 6); // the stored gain
    expect(buf.getChannelData(1)[0]).toBe(0); // the 10 ms fades at both ends
    expect(buf.getChannelData(1).at(-1)).toBe(0);
    const [entry] = c4Starts(audio);
    expect(entry).toMatchObject({ tune: NPG });
    expect(entry).not.toHaveProperty('fallback_from');
  });

  it('(c) a race that fell back plays the file in the next race once it is ready', async () => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    for (const v of toGo) audio.update(v);
    l.ok();
    await settle();
    const before = sources(ctx!).filter((s) => s.loop).length;
    nextRace(audio);
    expect((lastC4(ctx!, before).buffer as AudioBuffer).numberOfChannels).toBe(2);
    expect(c4Starts(audio).map((e) => [e.tune, e.fallback_from])).toEqual([['race-beat', NPG], [NPG, undefined]]);
  });

  it('(d) after a failed fetch, another track then north-pole-gp fetches again; the same ID alone does not', async () => {
    const { audio, l } = setup();
    audio.setTune(NPG);
    l.fail();
    await settle();
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(1);
    audio.setTune('jingle-bells');
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(2);
  });

  it('Q-09 (RV-fe-1-02): picking the file track drops a synthesised tune\'s samples', () => {
    const { audio } = setup();
    audio.setTune('jingle-bells');
    const held = renderTrack('jingle-bells', 48_000);
    expect(renderTrack('jingle-bells', 48_000)).toBe(held);
    audio.setTune(NPG);
    expect(renderTrack('jingle-bells', 48_000)).not.toBe(held); // rendered afresh: the old samples were dropped
  });

  it('(e) picking another track releases the decoded file; picking it again fetches again', async () => {
    const { audio, l } = setup();
    audio.setTune(NPG);
    l.ok();
    await settle();
    audio.setTune('race-beat');
    expect(audio.trackStatus(NPG)).not.toBe('ready');
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(2);
  });

  it('(e) a fetch still running is reused when the file track is picked again, and its result is discarded if not', async () => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    audio.setTune('deck-the-halls');
    audio.setTune(NPG); // still running: no second fetch
    expect(l.load).toHaveBeenCalledTimes(1);
    audio.setTune('race-beat');
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).not.toBe('ready'); // fetched for a track no longer picked: discarded
    expect(ctx!.decoded).toBe(0); // RV-fe-2-03: and never decoded
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(2);
  });

  it('(f) mute ramps the file bed to −60 dB and keeps it running; C5 replaces it at the final stretch', async () => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    l.ok();
    await settle();
    for (const v of toGo) audio.update(v);
    const bed = c4(ctx!);
    ctx!.currentTime = 2;
    audio.setMuted(true);
    expect(dB(gainToOut(ctx!, bed, 2.1))).toBeLessThanOrEqual(-60);
    expect(bed.stoppedAt).toBeNull();
    ctx!.currentTime = 2.5;
    audio.setMuted(false);
    expect(dB(gainToOut(ctx!, bed, 2.6))).toBeGreaterThan(-1.5);
    audio.update(view({ flow: 'FinalStretch' }));
    expect(audio.state.bed).toBe('C5');
    expect(bed.stoppedAt).not.toBeNull();
  });

  it('(f) hidden through GO with the file ready: the return in Racing starts the file afresh', async () => {
    const { ctx, audio, l, d } = setup();
    audio.setTune(NPG);
    l.ok();
    await settle();
    for (const v of toGo.slice(0, 4)) audio.update(v);
    d.set('hidden');
    audio.update(toGo[4]!);
    d.set('visible');
    audio.update(view());
    expect(audio.state.bed).toBe('C4');
    expect((c4(ctx!).buffer as AudioBuffer).numberOfChannels).toBe(2);
    expect(c4Starts(audio)).toEqual([expect.objectContaining({ tune: NPG })]);
  });

  it('a throwing onTrackStatus is logged, never thrown', async () => {
    const { audio, l } = setup();
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    audio.onTrackStatus = () => {
      throw new Error('screen gone');
    };
    expect(() => audio.setTune(NPG)).not.toThrow();
    l.ok();
    await settle();
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });
});
