// AC-FE-10, TC-10 (FR-129 to FR-134, BR-23, Q-84): the file track in the audio module, on the fake sink with an
// injected loader: one fetch per pick, status, the race's track fixed at its first C4, fallback, release, mute and C5.
import { describe, expect, it, vi } from 'vitest';
import { createAudio, type AudioEnv } from './index';
import { dB, FakeAudioContext, type FakeNode } from './test-support/fake-audio';
import type { CueView } from './cues';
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
const c4Log = (audio: ReturnType<typeof setup>['audio']) => audio.log.filter((e) => e.cue === 'C4').map((e) => [e.action, e.reason, e.tune]);
/** The sources playing a decoded file (the fake decodes to stereo; nothing else is stereo). */
const fileSources = (ctx: FakeAudioContext) => sources(ctx).filter((s) => (s.buffer as AudioBuffer | null)?.numberOfChannels === 2);
/** The views from GO to Results, all eight runners crossing in Finishing. */
const PAST_GO = [view(), view({ flow: 'FinalStretch' }), view({ flow: 'Finishing', finishedCount: 8 }), view({ flow: 'Verification', finishedCount: 8 }), view({ flow: 'Podium', finishedCount: 8 }), view({ flow: 'Results', finishedCount: 8 })];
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

describe('WI-20261221-01 AC-FE-05: late start (FR-150, Q-112)', () => {
  it('AC-FE-05 (a): GO with the file undecoded logs a C4 drop, not-ready; with no context, locked; nothing plays', () => {
    const { ctx, audio } = setup();
    audio.setTune(NPG);
    for (const v of toGo) audio.update(v);
    expect(c4Log(audio)).toEqual([['drop', 'not-ready', undefined]]);
    expect(fileSources(ctx!)).toEqual([]);
    const locked = setup(null);
    locked.audio.setTune(NPG);
    for (const v of toGo) locked.audio.update(v);
    expect(c4Log(locked.audio)).toEqual([['drop', 'locked', undefined]]);
  });

  it.each(PAST_GO.map((v, i) => [v.flow, i] as const))('AC-FE-05 (b): decoded during %s, the picked file starts late, from its start', async (_flow, i) => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    for (const v of [...toGo, ...PAST_GO.slice(1, i + 1)]) audio.update(v);
    l.ok();
    await settle();
    expect(c4Log(audio).at(-1)).toEqual(['start', 'late', NPG]);
    const src = fileSources(ctx!);
    expect(src).toHaveLength(1);
    expect(src[0]!.startedAt).toBe(ctx!.currentTime); // from its start, now
  });

  it('AC-FE-05 (b): the unlock after GO decodes and starts the music late', async () => {
    const { audio, l } = setup(null);
    audio.setTune(NPG);
    l.ok();
    await settle();
    for (const v of toGo) audio.update(v);
    audio.attach(new FakeAudioContext().asContext);
    await settle();
    expect(c4Log(audio)).toEqual([['drop', 'locked', undefined], ['start', 'late', NPG]]);
  });

  const cutters: [string, CueView[]][] = [
    ['a confirmed stop', [view({ flow: 'Cancelled', command: 'stop' })]],
    ['Race again', [view({ flow: 'Results', finishedCount: 8 }), view({ flow: 'Ready', command: 'raceAgain' })]],
    ['New race', [view({ flow: 'Results', finishedCount: 8 }), view({ flow: 'Rules', command: 'newRace' })]],
  ];
  it.each(cutters)('AC-FE-05 (c): decoded after %s, nothing starts', async (_name, views) => {
    const { ctx, audio, l } = setup();
    audio.setTune(NPG);
    for (const v of [...toGo, ...views]) audio.update(v);
    l.ok();
    await settle();
    expect(c4Starts(audio)).toEqual([]);
    expect(fileSources(ctx!)).toEqual([]);
  });

  it('AC-FE-05 (d): decoded while hidden, nothing starts until the tab returns; then it starts late', async () => {
    const { audio, l, d } = setup();
    audio.setTune(NPG);
    for (const v of toGo) audio.update(v);
    d.set('hidden');
    l.ok();
    await settle();
    expect(c4Starts(audio)).toEqual([]);
    d.set('visible');
    audio.update(view());
    expect(c4Log(audio).at(-1)).toEqual(['start', 'late', NPG]);
  });
});

describe('WI-20261221-01 AC-FE-06: a failed file (FR-151)', () => {
  it('AC-FE-06 (a), (c): a failed fetch or decode leaves the race silent: a not-ready drop, no C4 start, no fallback field', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const how of ['fetch', 'decode'] as const) {
      const { ctx, audio, l } = setup();
      if (how === 'decode') ctx!.decodeAudioData = () => Promise.reject(new Error('not audio'));
      audio.setTune(NPG);
      if (how === 'fetch') l.fail();
      else l.ok();
      await settle();
      expect(audio.trackStatus(NPG), how).toBe('failed');
      for (const v of [...toGo, ...PAST_GO.slice(1)]) audio.update(v);
      expect(c4Starts(audio), how).toEqual([]);
      expect(c4Log(audio), how).toEqual([['drop', 'not-ready', undefined]]);
      expect(JSON.stringify(audio.log), how).not.toMatch(/fallback_from|race-beat/);
      expect(fileSources(ctx!), how).toEqual([]);
    }
    err.mockRestore();
  });

  // RV-fe-1-03 (A-482): needs a second track; a one-file folder retries by reload only (FR-151)
  it.skipIf(!TRACKS[1])('AC-FE-06 (b): the failed track picked again after another fetches once more', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { audio, l } = setup();
    audio.setTune(NPG);
    l.fail();
    await settle();
    audio.setTune(OTHER);
    audio.setTune(NPG);
    expect(l.load.mock.calls.map(([t]) => t)).toEqual([NPG, OTHER, NPG]);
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
    expect(entry).toMatchObject({ tune: NPG, reason: null });
    expect(entry).not.toHaveProperty('fallback_from');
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

  it('(f) mute ramps the file bed to −60 dB and keeps it running; it plays on through the final stretch (FR-147)', async () => {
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
    expect(audio.state.bed).toBe('C4');
    expect(bed.stoppedAt).toBeNull();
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
