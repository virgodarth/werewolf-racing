// The mixer (FR-147, FR-148, FR-153): one music bed, its cut and the mute, nothing else (no crowd, one-shots or duck).
// Every call takes an explicit context time, so the same code drives the live context, the fake sink and the offline render.

/** A started buffer: `duration` in seconds (Infinity for a loop); `stop(at)` ends it at context time `at`. */
export interface Voice {
  readonly duration: number;
  stop(at: number): void;
  onended: (() => void) | null;
}
export type VoiceFactory = (ctx: BaseAudioContext, out: AudioNode, at: number) => Voice;

export interface Mixer {
  /** Starts the music bed, replacing one already playing. */
  play(at: number): void;
  /** The bed to −60 dB within `seconds`, then stopped. */
  cut(seconds: number, at: number): void;
  setMuted(on: boolean, at: number): void;
  readonly bed: 'C4' | null;
}

/** τ so that a setTarget ramp from unity is below −60 dB after `seconds` (e^−7.5 < 0.001). */
const tauFor = (seconds: number) => seconds / 7.5;

export function createMixer(ctx: BaseAudioContext, make: VoiceFactory): Mixer {
  const master = ctx.createGain();
  master.connect(ctx.destination);
  let music: { voice: Voice; gain: GainNode } | null = null;

  const cut = (seconds: number, at: number) => {
    if (!music) return;
    music.gain.gain.setTargetAtTime(0, at, tauFor(seconds));
    music.voice.stop(at + seconds);
    music = null;
  };

  return {
    play(at) {
      cut(0.05, at);
      const gain = ctx.createGain();
      gain.connect(master);
      const voice = make(ctx, gain, at);
      voice.onended = () => gain.disconnect();
      music = { voice, gain };
    },
    cut,
    setMuted(on, at) {
      master.gain.cancelScheduledValues(at);
      master.gain.setTargetAtTime(on ? 0 : 1, at, on ? tauFor(0.1) : 0.01);
    },
    get bed() {
      return music ? 'C4' : null;
    },
  };
}
