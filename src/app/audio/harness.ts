// AC-FE-06 a, NFR-26, A-301: renders each cue and the busiest permitted mix through the real mixer and recipes in an
// OfflineAudioContext, and publishes peak and RMS as window.__audioLevels. Not part of the app (its own build input).
import type { CueId } from './cues';
import { createMixer } from './mixer';
import { synthVoice } from './synth';

const RATE = 48_000;
const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const rms = (x: Float32Array, from = 0, to = x.length) => {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i]! * x[i]!;
  return Math.sqrt(s / Math.max(1, to - from));
};
const peak = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

async function render(seconds: number, plays: [CueId, number, number?][]): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.round(RATE * seconds), RATE);
  const mixer = createMixer(ctx, synthVoice);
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
  const levels = { cues, masterPeakDb: db(peak(busiest)), duckDb, duckWindow: '1.05 s to 1.5 s, the duck starts at 1.0 s' };
  (window as unknown as { __audioLevels: unknown }).__audioLevels = levels;
  document.querySelector('[data-testid=audio-levels]')!.textContent = JSON.stringify(levels, null, 2);
  document.querySelector('[data-testid=audio-status]')!.textContent = 'Rendered';
}

void run().catch((e: unknown) => {
  document.querySelector('[data-testid=audio-status]')!.textContent = `Render failed: ${String(e)}`;
});
