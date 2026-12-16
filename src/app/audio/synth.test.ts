// AC-FE-02 a, b, c, f (FR-123, FR-124, NFR-50, A-402): the C4 recipe by track, on the fake sink (no sound rendered).
import { describe, expect, it } from 'vitest';
import { renderTrack, synthVoice } from './synth';
import { FakeAudioContext } from './test-support/fake-audio';
import { SYNTH_TRACKS, TUNES, type SynthTrackId } from './tunes';

const RATE = 48_000;
/** FNV-1a over the float bits. */
function hash(d: Float32Array) {
  let h = 0x811c9dc5;
  for (const x of new Uint32Array(d.buffer, d.byteOffset, d.length)) h = Math.imul(h ^ x, 0x01000193);
  return (h >>> 0).toString(16);
}
const started = (track: SynthTrackId) => {
  const ctx = new FakeAudioContext();
  synthVoice(ctx.asContext, 'C4', ctx.createGain() as unknown as AudioNode, 0, 0, track);
  const src = ctx.nodes.find((n) => n.kind === 'bufferSource')!;
  return { src, data: (src.buffer as { getChannelData(c: number): Float32Array }).getChannelData(0) };
};

describe('C4 by track (AC-FE-02)', () => {
  it('(a) race-beat renders WI-05 C4 at 267ef30 sample for sample (192,000 samples, FNV-1a fe0b5255 at 48 kHz)', () => {
    const { data } = started('race-beat');
    expect(data.length).toBe(192_000);
    expect(hash(data)).toBe('fe0b5255');
    const ctx = new FakeAudioContext(); // the default track is race-beat
    synthVoice(ctx.asContext, 'C4', ctx.createGain() as unknown as AudioNode, 0);
    expect(hash((ctx.nodes.find((n) => n.kind === 'bufferSource')!.buffer as { getChannelData(c: number): Float32Array }).getChannelData(0))).toBe('fe0b5255');
  });

  it.each(SYNTH_TRACKS.slice(1))('(b, c) %s: one buffer of whole bars, started with loop = true', (id) => {
    const t = TUNES[id as keyof typeof TUNES];
    const sixteenths = t.notes.filter((_, i) => i % 2 === 1).reduce((s, x) => s + x, 0);
    const t0 = performance.now();
    const { src, data } = started(id);
    console.log(`render ${id}: ${(performance.now() - t0).toFixed(0)} ms, ${data.length} samples`); // Q-09: reported, not gated
    expect(data.length).toBe(((sixteenths / 4) * 60 * RATE) / t.bpm);
    expect(src.loop).toBe(true);
  });

  it('(c) race-beat is looped too', () => expect(started('race-beat').src.loop).toBe(true));

  it.each(SYNTH_TRACKS)('(f) %s: the step from the last sample to the first is no larger than the largest step inside', (id) => {
    const d = renderTrack(id, RATE);
    let max = 0;
    for (let i = 1; i < d.length; i++) max = Math.max(max, Math.abs(d[i]! - d[i - 1]!));
    expect(Math.abs(d[0]! - d[d.length - 1]!)).toBeLessThanOrEqual(max);
  });

  it('a different track renders a different buffer; the cache keeps race-beat and the current track only (Q-09)', () => {
    const a = renderTrack('jingle-bells', RATE);
    expect(renderTrack('jingle-bells', RATE)).toBe(a);
    renderTrack('mountain-king', RATE);
    expect(renderTrack('jingle-bells', RATE)).not.toBe(a); // dropped, rendered again
    expect(renderTrack('race-beat', RATE)).toBe(renderTrack('race-beat', RATE));
  });
});
