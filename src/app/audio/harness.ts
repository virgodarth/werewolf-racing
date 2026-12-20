// AC-FE-06 a, NFR-26, A-301: renders each cue and the busiest permitted mix through the real mixer and recipes in an
// OfflineAudioContext, and publishes peak and RMS as window.__audioLevels. Not part of the app (its own build input).
// WI-20261216-01 AC-FE-02 d, e, f (NFR-50): each of the six tracks as C4, its repeat, levels, duck and loop seam.
// WI-20261220-01 AC-FE-08 (NFR-64): every file track of public/music/, each at its stored gain.
import type { CueId } from './cues';
import { createMixer } from './mixer';
import { loadFile } from './loader';
import { fileVoice, prepareFile, renderTrack, synthVoice } from './synth';
import { FILES, isFileTrack, SYNTH_TRACKS, TRACKS, type FileTrack, type SynthTrackId } from './tunes';

const RATE = 48_000;
const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const rms = (x: Float32Array, from = 0, to = x.length) => {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i]! * x[i]!;
  return Math.sqrt(s / Math.max(1, to - from));
};
const peak = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

/** `track` is a synthesised track, or a prepared file buffer played as C4 with its file track's loop points `f` (WI-20261216-01 v2). */
async function render(seconds: number, plays: [CueId, number, number?][], track: SynthTrackId | AudioBuffer = 'race-beat', f?: FileTrack): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.round(RATE * seconds), RATE);
  const mixer = createMixer(ctx, (c, cue, out, at, note) =>
    typeof track !== 'string' && cue === 'C4' ? fileVoice(c, track, f!, out, at) : synthVoice(c, cue, out, at, note, typeof track === 'string' ? track : 'race-beat'),
  );
  for (const [cue, at, note] of plays) mixer.play(cue, at, note);
  return (await ctx.startRendering()).getChannelData(0);
}

const BEDS: [CueId, number][] = [['C4', 4], ['C5', 4], ['C6', 4], ['C11', 2.5]];
const SHOTS: [CueId, number, number?][] = [['C1', 0.12, 3], ['C1', 0.12, 1], ['C3', 1], ['C7', 1.6, 1], ['C7', 0.9, 2], ['C7', 0.9, 3], ['C9', 1.1], ['C10', 0.45], ['C12', 4], ['C13', 1.2], ['C14', 2]];

async function run() {
  const cues: Record<string, { kind: 'bed' | 'one-shot'; rmsDb: number; peakDb: number }> = {};
  for (const [cue, s] of BEDS) {
    const x = await render(s, [[cue, 0]]);
    cues[cue] = { kind: 'bed', rmsDb: db(rms(x)), peakDb: db(peak(x)) };
  }
  for (const [cue, s, note] of SHOTS) {
    const x = await render(s, [[cue, 0, note]]);
    cues[note ? `${cue}.${note}` : cue] = { kind: 'one-shot', rmsDb: db(rms(x)), peakDb: db(peak(x)) };
  }
  // The busiest permitted mix (FR-76): one music bed, the swollen crowd and 4 one-shots at once.
  const busiest = await render(3, [['C4', 0], ['C6', 0], ['C5', 0.5], ['C3', 1], ['C7', 1, 1], ['C7', 1.15, 2], ['C7', 1.3, 3]]);
  // Ducking: the mix is linear, so (bed + C7) − (C7 alone) is the ducked bed; compare it with the bed alone.
  const [both, shot, bed] = await Promise.all([render(2.5, [['C4', 0], ['C7', 1, 1]]), render(2.5, [['C7', 1, 1]]), render(2.5, [['C4', 0]])]);
  const ducked = both.map((v, i) => v - shot[i]!);
  const at = (s: number) => Math.round(s * RATE);
  const duckDb = db(rms(ducked, at(1.05), at(1.5)) / rms(bed, at(1.05), at(1.5)));
  const levels = { cues, masterPeakDb: db(peak(busiest)), duckDb, duckWindow: '1.05 s to 1.5 s, the duck starts at 1.0 s', tracks: await tracks(at), files: await fileTracks(at) };
  (window as unknown as { __audioLevels: unknown }).__audioLevels = levels;
  document.querySelector('[data-testid=audio-levels]')!.textContent = JSON.stringify(levels, null, 2);
  document.querySelector('[data-testid=audio-status]')!.textContent = 'Rendered';
}

/** Per track: C4 alone for 2.5 buffers (the second pass must equal the first), the busiest mix with the track still
 * playing under the crowd and 4 one-shots, the duck, and the seam step against the largest step inside one buffer. */
async function tracks(at: (s: number) => number) {
  const out: Record<string, object> = {};
  for (const track of SYNTH_TRACKS) {
    const n = renderTrack(track, RATE).length; // the buffer the C4 voice loops
    const x = await render((2.5 * n) / RATE, [['C4', 0]], track);
    let repeatDiffs = 0;
    for (let i = 0; i < n; i++) if (x[i] !== x[i + n]) repeatDiffs++;
    let maxStep = 0;
    for (let i = 1; i < n; i++) maxStep = Math.max(maxStep, Math.abs(x[i]! - x[i - 1]!));
    const busiest = await render(3, [['C4', 0], ['C6', 0], ['C3', 1], ['C7', 1, 1], ['C7', 1.15, 2], ['C7', 1.3, 3]], track);
    const [both, shot, bed] = await Promise.all([render(2.5, [['C4', 0], ['C7', 1, 1]], track), render(2.5, [['C7', 1, 1]], track), render(2.5, [['C4', 0]], track)]);
    const ducked = both.map((v, i) => v - shot[i]!);
    out[track] = {
      samples: n,
      rmsDb: db(rms(x, 0, n)),
      peakDb: db(peak(x.subarray(0, n))),
      masterPeakDb: db(peak(busiest)),
      duckDb: db(rms(ducked, at(1.05), at(1.5)) / rms(bed, at(1.05), at(1.5))),
      repeatDiffs,
      seamStep: Math.abs(x[n - 1]! - x[0]!),
      maxStep,
    };
  }
  return out;
}

/** WI-20261220-01 AC-FE-08: every file track in list order, one at a time (one decoded file held, as in the app). */
async function fileTracks(at: (s: number) => number) {
  const out: Record<string, object> = {};
  for (const id of TRACKS.filter(isFileTrack)) out[id] = await fileTrack(at, id);
  return out;
}

/**
 * T-FE-09, AC-FE-11: a file track, fetched through the app's own loader. `raw` measures the decoded file as it is
 * (mono sum, as this mono render downmixes it); `bed` renders it prepared (stored gain, 10 ms end fades) as C4.
 */
async function fileTrack(at: (s: number) => number, id: string) {
  const f = FILES[id]!;
  const bytes = await loadFile(id);
  const probe = new OfflineAudioContext(1, 1, RATE);
  const raw = await probe.decodeAudioData(bytes.slice(0));
  const mono = new Float32Array(raw.length);
  for (let c = 0; c < raw.numberOfChannels; c++) raw.getChannelData(c).forEach((v, i) => (mono[i]! += v / raw.numberOfChannels));
  let peakAll = 0;
  for (let c = 0; c < raw.numberOfChannels; c++) peakAll = Math.max(peakAll, peak(raw.getChannelData(c)));
  const floor = 10 ** (-60 / 20);
  const first = mono.findIndex((v) => Math.abs(v) > floor);
  let last = mono.length - 1;
  while (last > 0 && Math.abs(mono[last]!) <= floor) last--;
  const rawRmsDb = db(rms(mono));
  const prepared = prepareFile(await probe.decodeAudioData(bytes.slice(0)), f);
  const n = prepared.length;
  const x = await render(n / RATE + 1, [['C4', 0]], prepared, f);
  let maxStep = 0;
  for (let i = 1; i < n; i++) maxStep = Math.max(maxStep, Math.abs(x[i]! - x[i - 1]!));
  const busiest = await render(3, [['C4', 0], ['C6', 0], ['C3', 1], ['C7', 1, 1], ['C7', 1.15, 2], ['C7', 1.3, 3]], prepared, f);
  const [both, shot, bed] = await Promise.all([render(2.5, [['C4', 0], ['C7', 1, 1]], prepared, f), render(2.5, [['C7', 1, 1]]), render(2.5, [['C4', 0]], prepared, f)]);
  const ducked = both.map((v, i) => v - shot[i]!);
  return {
    raw: {
      bytes: bytes.byteLength,
      seconds: raw.duration,
      channels: raw.numberOfChannels,
      decodedRate: raw.sampleRate,
      rmsDb: rawRmsDb,
      peakDb: db(peakAll),
      firstAboveMinus60s: first / RATE,
      lastAboveMinus60s: last / RATE,
      edges: [mono[0], mono[mono.length - 1]],
      gainForMinus21Db: -21 - rawRmsDb,
    },
    gainDb: f.gainDb,
    samples: n,
    rmsDb: db(rms(x, 0, n)),
    masterPeakDb: db(peak(busiest)),
    duckDb: db(rms(ducked, at(1.05), at(1.5)) / rms(bed, at(1.05), at(1.5))),
    seamStep: Math.abs(x[n]! - x[n - 1]!),
    maxStep,
  };
}

void run().catch((e: unknown) => {
  document.querySelector('[data-testid=audio-status]')!.textContent = `Render failed: ${String(e)}`;
});
