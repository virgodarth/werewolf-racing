// Cue recipes (A-230, ADR-006, A-314). Provenance: every recipe here is original to this project, written as plain
// additive and noise synthesis from sines, harmonics and a fixed noise generator; no sample, file or third-party sound
// is copied or traced. Samples are computed once per sample rate and played from buffers, so a render is repeatable.
// The race-music tunes (ADR-008, delta §3.1) take only each public-domain melody line from tunes.ts; the kick, bass,
// hats, tempo and timbre under it are written new here in the C4 style, and no arrangement is copied (A-408).
import type { CueId } from './cues';
import type { Voice } from './mixer';
import { TUNES, type FileTrack, type SynthTrackId, type Tune } from './tunes';

/** A-246: the fixed noise generator (mulberry32 on a constant seed); the module draws no randomness of its own. */
export function noise(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

const TAU = Math.PI * 2;
const dbToGain = (db: number) => 10 ** (db / 20);

function fill(rate: number, seconds: number, f: (t: number) => number): Float32Array {
  const out = new Float32Array(Math.round(rate * seconds));
  for (let i = 0; i < out.length; i++) out[i] = f(i / rate);
  return out;
}
const rms = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const peak = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
/** Beds are levelled by RMS (NFR-26: −24 to −18 dBFS), one-shots by peak, so four at once stay under −1 dBFS. */
const toRms = (x: Float32Array, db: number) => scale(x, dbToGain(db) / (rms(x) || 1));
const toPeak = (x: Float32Array, db: number) => scale(x, dbToGain(db) / (peak(x) || 1));
function scale(x: Float32Array, k: number): Float32Array {
  for (let i = 0; i < x.length; i++) x[i]! *= k;
  return x;
}
const env = (t: number, attack: number, decay: number) => Math.min(1, t / attack) * Math.exp(-t / decay);
/** A one-pole low-pass over a noise source. */
function filteredNoise(seed: number, cutoff: (t: number) => number, rate: number) {
  const n = noise(seed);
  let y = 0;
  return (t: number) => {
    const a = 1 - Math.exp((-TAU * cutoff(t)) / rate);
    y += a * (n() - y);
    return y;
  };
}
const harm = (f: number, t: number, partials: number[]) => partials.reduce((s, g, k) => s + g * Math.sin(TAU * f * (k + 1) * t), 0);

const ONE_SHOT_PEAK = -14.5;
const BED_RMS = -21;
const CROWD_RMS = -23;

/** The recipe for a cue and note at a sample rate; `loop` for the running beds. */
function recipe(cue: CueId, note: number, rate: number): { data: Float32Array; loop: boolean } {
  switch (cue) {
    case 'C1': {
      const f = note === 1 ? 1568 : 1046; // the last tick is higher
      return { data: toPeak(fill(rate, 0.12, (t) => Math.sin(TAU * f * t) * env(t, 0.002, 0.025)), ONE_SHOT_PEAK), loop: false };
    }
    case 'C3':
      return { data: toPeak(fill(rate, 1, (t) => (harm(233, t, [1, 0.6, 0.4, 0.25, 0.15]) + harm(349, t, [0.8, 0.4, 0.2])) * Math.min(1, t / 0.03) * Math.min(1, (1 - t) / 0.2)), ONE_SHOT_PEAK), loop: false };
    case 'C4':
    case 'C5': {
      const bpm = cue === 'C4' ? 120 : 150;
      const beat = 60 / bpm;
      const len = beat * 8;
      const hat = filteredNoise(cue === 'C4' ? 11 : 12, () => 6000, rate);
      const bass = cue === 'C4' ? [55, 55, 65.4, 49] : [65.4, 73.4, 82.4, 73.4];
      const data = fill(rate, len, (t) => {
        const b = t % beat;
        const bar = Math.floor(t / (beat * 2)) % 4;
        const kick = Math.sin(TAU * (50 + 60 * Math.exp(-b / 0.03)) * b) * Math.exp(-b / 0.12);
        const off = (t + beat / 2) % beat;
        const hats = hat(t) * Math.exp(-off / 0.03) * (cue === 'C5' ? 0.6 : 0.4);
        const bs = Math.sin(TAU * bass[bar]! * t) * 0.5 * (1 - Math.exp(-b / 0.01));
        return kick + hats + bs;
      });
      return { data: toRms(data, BED_RMS), loop: true };
    }
    case 'C6': {
      const n = filteredNoise(6, () => 900, rate);
      return { data: toRms(fill(rate, 4, (t) => n(t) * (0.8 + 0.2 * Math.sin((TAU * t) / 4))), CROWD_RMS), loop: true };
    }
    case 'C7': {
      if (note === 1) {
        const cheer = filteredNoise(7, () => 1400, rate);
        return { data: toPeak(fill(rate, 1.6, (t) => harm(880, t, [1, 0, 0.5, 0, 0.3]) * env(t, 0.003, 0.5) + cheer(t) * env(t, 0.15, 0.6) * 1.5), ONE_SHOT_PEAK), loop: false };
      }
      const f = note === 2 ? 660 : 523;
      return { data: toPeak(fill(rate, 0.9, (t) => harm(f, t, [1, 0, 0.4]) * env(t, 0.003, 0.25)), ONE_SHOT_PEAK), loop: false };
    }
    case 'C9':
      return { data: toPeak(fill(rate, 1.1, (t) => harm(110, t, [1, 0, 0.33, 0, 0.2, 0, 0.14]) * Math.min(1, t / 0.01) * Math.min(1, (1.1 - t) / 0.05)), ONE_SHOT_PEAK), loop: false };
    case 'C10': {
      const n = filteredNoise(10, (t) => 300 + 5000 * (t / 0.45), rate);
      return { data: toPeak(fill(rate, 0.45, (t) => n(t) * Math.sin((Math.PI * t) / 0.45)), ONE_SHOT_PEAK), loop: false };
    }
    case 'C11': {
      const n = filteredNoise(11, () => 2500, rate);
      return { data: toRms(fill(rate, 2.5, (t) => n(t) * (0.5 + 0.5 * Math.exp(-(t % 0.05) / 0.012)) * (0.4 + 0.6 * (t / 2.5))), BED_RMS), loop: false };
    }
    case 'C12': {
      const notes = [523, 659, 784, 1046];
      return {
        data: toPeak(
          fill(rate, 4, (t) => {
            const k = Math.min(3, Math.floor(t / 0.3));
            const start = k * 0.3;
            const lt = t - start;
            const held = k === 3 ? Math.min(1, (4 - t) / 1) : Math.exp(-lt / 0.4);
            return harm(notes[k]!, t, [1, 0.5, 0.3, 0.2]) * Math.min(1, lt / 0.02) * held;
          }),
          ONE_SHOT_PEAK,
        ),
        loop: false,
      };
    }
    case 'C13': {
      let phase = 0;
      return { data: toPeak(fill(rate, 1.2, (t) => ((phase += (TAU * (300 - 180 * (t / 1.2))) / rate), Math.sin(phase) * Math.min(1, t / 0.02) * Math.min(1, (1.2 - t) / 0.3))), ONE_SHOT_PEAK), loop: false };
    }
    case 'C14':
      return { data: toPeak(fill(rate, 2, (t) => (Math.sin(TAU * 262 * t) + Math.sin(TAU * 330 * t) + Math.sin(TAU * 392 * t)) * env(t, 0.08, 0.8)), ONE_SHOT_PEAK), loop: false };
    case 'C2':
    case 'C15':
      return { data: new Float32Array(1), loop: false }; // cuts: no sound of their own
  }
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A tune as C4 (A-408): its melody over a kick, hats and a bass in the C4 style, one buffer of whole bars. */
function tuneRecipe(tune: Tune, rate: number): Float32Array {
  const beat = 60 / tune.bpm;
  const sixteenth = beat / 4;
  const total = tune.notes.reduce((s, x, i) => (i % 2 ? s + x : s), 0);
  const hat = filteredNoise(13, () => 6000, rate);
  const out = fill(rate, total * sixteenth, (t) => {
    const b = t % beat;
    const kick = Math.sin(TAU * (50 + 60 * Math.exp(-b / 0.03)) * b) * Math.exp(-b / 0.12);
    const hats = hat(t) * Math.exp(-((t + beat / 2) % beat) / 0.03) * 0.3;
    const root = tune.bass[Math.floor(t / (beat * tune.beatsPerBar))] ?? 0;
    const bs = Math.sin(TAU * hz(root) * t) * 0.45 * (1 - Math.exp(-b / 0.01)) * Math.min(1, (beat - b) / 0.01);
    return kick + hats + bs;
  });
  // The melody, note by note; each note shaped to silence at its end so the loop seam meets NFR-50.
  let at = 0;
  for (let i = 0; i < tune.notes.length; i += 2) {
    const [pitch, len] = [tune.notes[i]!, tune.notes[i + 1]!];
    const s0 = Math.round(at * sixteenth * rate);
    at += len;
    const s1 = Math.round(at * sixteenth * rate);
    if (!pitch) continue;
    const f = hz(pitch);
    const d = (s1 - s0) / rate;
    for (let j = 0; j < s1 - s0; j++) {
      const lt = j / rate;
      out[s0 + j]! += 0.5 * harm(f, lt, [1, 0.45, 0.2, 0.1]) * Math.min(1, lt / 0.005) * Math.min(1, (d - lt) / 0.03) * (0.6 + 0.4 * Math.exp(-lt / 0.25));
    }
  }
  return toRms(out, BED_RMS);
}

const cache = new Map<string, { data: Float32Array; loop: boolean }>();
function samples(cue: CueId, note: number, rate: number, track: SynthTrackId = 'race-beat') {
  if (cue === 'C4' && track !== 'race-beat') {
    const key = `C4:${track}:${rate}`;
    let r = cache.get(key);
    if (!r) {
      dropTunes(); // Q-09: race-beat and the current track only
      cache.set(key, (r = { data: tuneRecipe(TUNES[track], rate), loop: true }));
    }
    return r;
  }
  const key = `${cue}:${note}:${rate}`;
  let r = cache.get(key);
  if (!r) cache.set(key, (r = recipe(cue, note, rate)));
  return r;
}

/** Q-09: forgets every synthesised tune's samples (race-beat's C4 is keyed `C4:0:<rate>` and stays). */
export function dropTunes(): void {
  for (const k of cache.keys()) if (/^C4:[a-z]/.test(k)) cache.delete(k);
}

/** The C4 samples for a track, rendered once and cached (FR-123: when the track is picked or the context unlocks). */
export const renderTrack = (track: SynthTrackId, rate: number) => samples('C4', 0, rate, track).data;

/** Every recipe the cue map can start, computed ahead so the first GO does not pay for it. */
export const SOUNDING: readonly [CueId, number][] = [['C1', 3], ['C1', 1], ['C3', 0], ['C4', 0], ['C5', 0], ['C6', 0], ['C7', 1], ['C7', 2], ['C7', 3], ['C9', 0], ['C10', 0], ['C11', 0], ['C12', 0], ['C13', 0], ['C14', 0]];
export const prewarm = (rate: number) => SOUNDING.forEach(([c, n]) => samples(c, n, rate));

/** The VoiceFactory the mixer plays: one buffer source per cue into the mixer's voice gain; `track` picks C4's recipe. */
export const synthVoice = (ctx: BaseAudioContext, cue: CueId, out: AudioNode, at: number, note = 0, track: SynthTrackId = 'race-beat'): Voice => {
  const { data, loop } = samples(cue, note === 1 || note === 2 || note === 3 ? note : 0, ctx.sampleRate, track);
  const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
  buf.getChannelData(0).set(data);
  return bufferVoice(ctx, buf, loop, out, at);
};

/** C4 from a decoded file track (R-024): the prepared buffer itself, never copied, looped between its loop points. */
export const fileVoice = (ctx: BaseAudioContext, buf: AudioBuffer, f: FileTrack, out: AudioNode, at: number): Voice => bufferVoice(ctx, buf, true, out, at, f);

/** Applies a file track's fixed gain and a 10 ms fade at both ends, once, to a freshly decoded buffer (AC-FE-11). */
export function prepareFile(buf: AudioBuffer, f: FileTrack): AudioBuffer {
  const k = dbToGain(f.gainDb);
  const fade = Math.round(buf.sampleRate * 0.01);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const x = buf.getChannelData(c);
    for (let i = 0; i < x.length; i++) x[i]! *= k * Math.min(1, i / fade, (x.length - 1 - i) / fade);
  }
  return buf;
}

function bufferVoice(ctx: BaseAudioContext, buf: AudioBuffer, loop: boolean, out: AudioNode, at: number, points?: FileTrack): Voice {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = loop;
  if (points) [src.loopStart, src.loopEnd] = [points.loopStart, points.loopEnd];
  src.connect(out);
  src.start(at);
  const voice: Voice = {
    duration: loop ? Infinity : buf.length / buf.sampleRate,
    stop: (t) => {
      try {
        src.stop(t);
      } catch {
        // already stopped
      }
    },
    onended: null,
  };
  src.onended = () => {
    src.disconnect();
    voice.onended?.();
  };
  return voice;
}
