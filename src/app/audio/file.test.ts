// AC-FE-10, TC-10 (FR-129 to FR-134, BR-23, Q-84): the file track in the audio module, on the fake sink with an
// injected loader: one fetch per pick, status, the race's track fixed at its first C4, fallback, release, mute and C5.
import { describe, expect, it, vi } from 'vitest';
import { createAudio, type AudioEnv } from './index';
import { dB, FakeAudioContext, type FakeNode } from './test-support/fake-audio';
import { fakeDoc, gainToOut, sources, toGo, view } from './test-support/audio-env';
import { FILES, isFileTrack, TRACKS } from './tunes';

/** RV-fe-1-03: the first folder file (North Pole GP while present); with no file in the folder these cases are skipped. */
const NPG = TRACKS.find(isFileTrack)!;
/** Another folder file, the pick that replaces NPG (the synthesised tracks are gone). */
const OTHER = TRACKS[1]!;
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
const c4Starts = (audio: ReturnType<typeof setup>['audio']) => audio.log.filter((e) => e.cue === 'C4' && e.action === 'start');
/** A finished race, then the next countdown into GO (C3 resets the race's track). */
const nextRace = (audio: ReturnType<typeof setup>['audio']) => {
  audio.update(view({ flow: 'Finishing', finishedCount: 8 }));
  audio.update(view({ flow: 'Results', finishedCount: 8 }));
  for (const v of toGo) audio.update(v);
};

describe('WI-20261221-01 AC-FE-04: the default fetched at load (FR-149, NFR-66, A-508)', () => {
  it('AC-FE-04 (a): the first setTune(TRACKS[0]) loads once before any unlock: loading, fetched when the bytes arrive, ready after attach', async () => {
    const { audio, l, statuses } = setup(null);
    expect(l.load).not.toHaveBeenCalled();
    audio.setTune(TRACKS[0]!); // the shell's first call, once the module has loaded
    audio.setTune(TRACKS[0]!);
    expect(l.load.mock.calls).toEqual([[TRACKS[0]]]);
    expect(audio.trackStatus(TRACKS[0]!)).toBe('loading');
    l.ok();
    await settle();
    expect(audio.trackStatus(TRACKS[0]!)).toBe('fetched');
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    await settle();
    expect(ctx.decoded).toBe(1);
    expect(audio.trackStatus(TRACKS[0]!)).toBe('ready');
    expect(statuses).toEqual([[TRACKS[0], 'loading'], [TRACKS[0], 'fetched'], [TRACKS[0], 'ready']]);
  });

  it('AC-FE-04 (b): a pick after the unlock goes from loading straight to ready; a pick before it behaves as the default', async () => {
    const after = setup();
    after.audio.setTune(TRACKS.at(-1)!);
    after.l.ok();
    await settle();
    expect(after.statuses).toEqual([[TRACKS.at(-1), 'loading'], [TRACKS.at(-1), 'ready']]);
    const before = setup(null);
    before.audio.setTune(TRACKS.at(-1)!);
    before.l.ok();
    await settle();
    before.audio.attach(new FakeAudioContext().asContext);
    await settle();
    expect(before.statuses).toEqual([[TRACKS.at(-1), 'loading'], [TRACKS.at(-1), 'fetched'], [TRACKS.at(-1), 'ready']]);
  });

  it('AC-FE-04: a failed fetch before the unlock is failed, never fetched', async () => {
    const { audio, l, statuses } = setup(null);
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    audio.setTune(TRACKS[0]!);
    l.fail();
    await settle();
    expect(statuses).toEqual([[TRACKS[0], 'loading'], [TRACKS[0], 'failed']]);
    err.mockRestore();
  });
});

describe.skipIf(!NPG || !TRACKS[1])('file track (AC-FE-10)', () => {
  it('(a) setTune(north-pole-gp) fetches once per pick and decodes; no other track fetches', async () => {
    const { ctx, audio, l } = setup();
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

  it('(b) trackStatus: loading, then ready or failed, with onTrackStatus on each change', async () => {
    const { audio, l, statuses } = setup();
    audio.setTune(NPG);
    expect(audio.trackStatus(NPG)).toBe('loading');
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('ready');
    audio.setTune(OTHER);
    audio.setTune(NPG);
    l.fail();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('failed');
    expect(statuses.filter(([t]) => t === NPG)).toEqual([[NPG, 'loading'], [NPG, 'ready'], [NPG, 'loading'], [NPG, 'failed']]);
  });

  it('(b) the decode waits for a context: a pick before the unlock fetches at once and decodes at attach', async () => {
    const { audio, l } = setup(null);
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(1);
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('fetched');
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    await settle();
    expect(ctx.decoded).toBe(1);
    expect(audio.trackStatus(NPG)).toBe('ready');
  });

  it('(c) not ready at the first C4: the internal C4 plays the whole race with fallback_from, even once the file is ready and after a hidden tab', async () => {
    const { ctx, audio, l, d } = setup();
    audio.setTune(NPG);
    for (const v of toGo) audio.update(v);
    expect((c4(ctx!).buffer as AudioBuffer).numberOfChannels).toBe(1);
    expect(c4Starts(audio)).toEqual([expect.objectContaining({ fallback_from: NPG })]);
    l.ok();
    await settle();
    expect(audio.trackStatus(NPG)).toBe('ready');
    // the tab hides and shows in the same race: the internal C4 keeps playing, and nothing switches to the file
    const playing = c4(ctx!);
    d.set('hidden');
    d.set('visible');
    audio.update(view());
    expect(playing.stoppedAt).toBeNull();
    expect(audio.state.bed).toBe('C4');
    expect(sources(ctx!).filter((s) => (s.buffer as AudioBuffer | null)?.numberOfChannels === 2)).toEqual([]);
    for (const e of c4Starts(audio)) expect(e).toMatchObject({ fallback_from: NPG });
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
    expect(c4Starts(audio).map((e) => [e.tune, e.fallback_from])).toEqual([[undefined, NPG], [NPG, undefined]]);
  });

  it('(d) after a failed fetch, another track then north-pole-gp fetches again; the same ID alone does not', async () => {
    const { audio, l } = setup();
    audio.setTune(NPG);
    l.fail();
    await settle();
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(1);
    audio.setTune(OTHER);
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(3);
  });

  it('(e) picking another track releases the decoded file; picking it again fetches again', async () => {
    const { audio, l } = setup();
    audio.setTune(NPG);
    l.ok();
    await settle();
    audio.setTune(OTHER);
    expect(audio.trackStatus(NPG)).not.toBe('ready');
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(3);
  });

  it('(e) Q-02: a fetch still running for a track no longer picked is discarded, never decoded; the new pick fetches', async () => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    audio.setTune(OTHER);
    expect(l.load).toHaveBeenCalledTimes(2);
    l.ok(0);
    await settle();
    expect(audio.trackStatus(NPG)).not.toBe('ready'); // fetched for a track no longer picked: discarded
    expect(ctx!.decoded).toBe(0); // RV-fe-2-03: and never decoded
    audio.setTune(NPG);
    expect(l.load).toHaveBeenCalledTimes(3);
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
