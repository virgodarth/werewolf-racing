// The mixer (FR-76, NFR-26, A-236): one music bed plus the crowd, at most 4 one-shots, ducking and cuts. Every call
// takes an explicit context time, so the same code drives the live context, the fake sink and the offline render.
import type { CueId } from './cues';

/** A started recipe: `duration` in seconds (Infinity for a bed); `stop(at)` ends its sources at context time `at`. */
export interface Voice {
  readonly duration: number;
  stop(at: number): void;
  onended: (() => void) | null;
}
export type VoiceFactory = (ctx: BaseAudioContext, cue: CueId, out: AudioNode, at: number, note?: number) => Voice;

export interface Mixer {
  play(cue: CueId, at: number, note?: number): void;
  /** Ends a bed or the voices of a cue; false when nothing of it was playing. */
  stop(cue: CueId, at: number): boolean;
  /** Every bed and voice to −60 dB within `seconds`, then stopped. */
  cut(seconds: number, at: number): void;
  setMuted(on: boolean, at: number): void;
  voices(at: number): number;
  readonly bed: CueId | null;
  readonly crowd: boolean;
}

/** C13 cuts the beds in 180 ms, inside NFR-27's 200 ms from the event's frame. */
export const C13_CUT_S = 0.18;
const DUCK = 10 ** (-6 / 20);
const SWELL = 10 ** (3 / 20);
const MAX_VOICES = 4;
const MUSIC: ReadonlySet<CueId> = new Set(['C4', 'C5', 'C11']);
const DUCKERS: ReadonlySet<CueId> = new Set(['C3', 'C7', 'C9', 'C12', 'C13']);
/** τ so that a setTarget ramp from unity is below −60 dB after `seconds` (e^−7.5 < 0.001). */
const tauFor = (seconds: number) => seconds / 7.5;

interface Playing {
  cue: CueId;
  voice: Voice;
  gain: GainNode;
  end: number;
}

export function createMixer(ctx: BaseAudioContext, make: VoiceFactory): Mixer {
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const beds = ctx.createGain(); // the duck target
  beds.connect(master);
  const crowdBus = ctx.createGain();
  crowdBus.connect(beds);
  const shots = ctx.createGain();
  shots.connect(master);

  let music: Playing | null = null;
  let crowd: Playing | null = null;
  let voices: Playing[] = [];
  let duckUntil = -Infinity;

  const start = (cue: CueId, bus: AudioNode, at: number, note?: number): Playing => {
    const gain = ctx.createGain();
    gain.connect(bus);
    const voice = make(ctx, cue, gain, at, note);
    const p: Playing = { cue, voice, gain, end: at + voice.duration };
    voice.onended = () => gain.disconnect();
    return p;
  };
  const end = (p: Playing, at: number, seconds = 0.05) => {
    p.gain.gain.setTargetAtTime(0, at, tauFor(seconds));
    p.voice.stop(at + seconds);
    p.end = Math.min(p.end, at + seconds);
  };
  const live = (at: number) => (voices = voices.filter((v) => v.end > at));

  const duck = (at: number, until: number) => {
    const g = beds.gain;
    g.cancelScheduledValues(at); // drops a pending return; a duck already under way keeps its earlier start
    if (at >= duckUntil) g.setTargetAtTime(DUCK, at, 0.01); // 5τ = 50 ms: within 0.1 dB of −6 dB
    duckUntil = Math.max(duckUntil, until);
    g.setTargetAtTime(1, duckUntil, 0.05);
  };
  const unduck = (at: number) => {
    beds.gain.cancelScheduledValues(at);
    beds.gain.setTargetAtTime(1, at, 0.01);
    duckUntil = at;
  };

  const cut = (seconds: number, at: number) => {
    for (const p of [music, crowd, ...live(at)]) if (p) end(p, at, seconds);
    music = crowd = null;
    voices = [];
    crowdBus.gain.setValueAtTime(1, at + seconds);
  };

  return {
    play(cue, at, note) {
      if (MUSIC.has(cue)) {
        if (music) end(music, at);
        music = start(cue, beds, at, note);
        if (cue === 'C5') crowdBus.gain.setTargetAtTime(SWELL, at, 0.3);
        return;
      }
      if (cue === 'C6') {
        if (crowd) end(crowd, at);
        crowdBus.gain.setValueAtTime(music?.cue === 'C5' ? SWELL : 1, at); // RV1a-01: a crowd starting under C5 keeps the swell
        crowd = start(cue, crowdBus, at, note);
        return;
      }
      if (cue === 'C13') cut(C13_CUT_S, at); // every bed cut within 200 ms, then the stopped tone
      live(at);
      if (voices.length >= MAX_VOICES) end(voices.shift()!, at, 0.02);
      const p = start(cue, shots, at, note);
      voices.push(p);
      if (DUCKERS.has(cue)) duck(at, p.end);
    },
    stop(cue, at) {
      if (music?.cue === cue) {
        end(music, at);
        music = null;
        return true;
      }
      if (crowd?.cue === cue) {
        end(crowd, at);
        crowd = null;
        return true;
      }
      const hit = live(at).filter((v) => v.cue === cue);
      for (const v of hit) end(v, at);
      voices = voices.filter((v) => !hit.includes(v));
      return hit.length > 0;
    },
    cut,
    setMuted(on, at) {
      master.gain.cancelScheduledValues(at);
      if (on) {
        master.gain.setTargetAtTime(0, at, tauFor(0.1));
        return;
      }
      for (const v of live(at)) v.voice.stop(at); // a one-shot from while muted is never heard late (Q-02)
      voices = [];
      unduck(at);
      master.gain.setTargetAtTime(1, at, 0.01);
    },
    voices: (at) => live(at).length,
    get bed() {
      return music?.cue ?? null;
    },
    get crowd() {
      return crowd !== null;
    },
  };
}
