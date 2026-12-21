// NFR-67 render part, A-301: renders each file track of public/music/ alone, at its stored gain with prepareFile's
// 10 ms end fades, through the real mixer and file voice in an OfflineAudioContext, and publishes peak, RMS and the loop
// seam as window.__audioLevels. Not part of the app (its own build input). WI-20261221-01: no synthesised cue, busiest
// mix or duck is left to render.
import { fileVoice, prepareFile } from './file-voice';
import { createMixer } from './mixer';
import { loadFile } from './loader';
import { FILES, TRACKS, type FileTrack } from './tunes';

const RATE = 48_000;
const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const rms = (x: Float32Array, from = 0, to = x.length) => {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i]! * x[i]!;
  return Math.sqrt(s / Math.max(1, to - from));
};
const peak = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

/** The prepared file played as C4 through the mixer from time 0, for `seconds`. */
async function render(seconds: number, track: AudioBuffer, f: FileTrack): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.round(RATE * seconds), RATE);
  createMixer(ctx, (c, out, at) => fileVoice(c, track, f, out, at)).play(0);
  return (await ctx.startRendering()).getChannelData(0);
}

async function run() {
  const files: Record<string, object> = {};
  for (const id of TRACKS) files[id] = await fileTrack(id); // one at a time: one decoded file held, as in the app (A-454)
  const levels = { files };
  (window as unknown as { __audioLevels: unknown }).__audioLevels = levels;
  document.querySelector('[data-testid=audio-levels]')!.textContent = JSON.stringify(levels, null, 2);
  document.querySelector('[data-testid=audio-status]')!.textContent = 'Rendered';
}

/**
 * A file track, fetched through the app's own loader. `raw` measures the decoded file as it is (mono sum, as this mono
 * render downmixes it); the bed renders it prepared (stored gain, 10 ms end fades) as C4, one loop and one second more.
 */
async function fileTrack(id: string) {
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
  const x = await render(n / RATE + 1, prepared, f);
  let maxStep = 0;
  for (let i = 1; i < n; i++) maxStep = Math.max(maxStep, Math.abs(x[i]! - x[i - 1]!));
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
    masterPeakDb: db(peak(x)),
    seamStep: Math.abs(x[n]! - x[n - 1]!),
    maxStep,
  };
}

void run().catch((e: unknown) => {
  document.querySelector('[data-testid=audio-status]')!.textContent = `Render failed: ${String(e)}`;
});
