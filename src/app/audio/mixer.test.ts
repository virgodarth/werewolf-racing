// AC-FE-02: the mixer rules (FR-76, NFR-26, A-236) against the fake sink.
import { describe, expect, it } from 'vitest';
import type { CueId } from './cues';
import { createMixer, type Voice } from './mixer';
import { dB, FakeAudioContext, type FakeNode } from './test-support/fake-audio';

const LEN: Partial<Record<CueId, number>> = { C1: 0.1, C3: 1, C7: 1.5, C9: 1.2, C10: 0.4, C12: 4, C13: 1.2, C14: 2 };

function setup() {
  const ctx = new FakeAudioContext();
  const started: { cue: CueId; out: FakeNode; voice: Voice & { stops: number[] } }[] = [];
  const mixer = createMixer(ctx.asContext, (_c, cue, out) => {
    const voice = { duration: LEN[cue] ?? Infinity, stops: [] as number[], onended: null, stop: (t: number) => voice.stops.push(t) };
    started.push({ cue, out: out as unknown as FakeNode, voice });
    return voice;
  });
  /** The gain from a voice's own node to the destination at time t. */
  const level = (out: FakeNode, t: number): number => {
    if (out === ctx.destination) return 1;
    return out.gain.at(t) * Math.max(0, ...out.outputs.map((o) => level(o, t)));
  };
  return { ctx, mixer, started, level, playing: (cue: CueId) => started.filter((s) => s.cue === cue && s.voice.stops.length === 0) };
}

describe('mixer (AC-FE-02)', () => {
  it('(a) at most one music bed plus the crowd bed: C5 replaces C4, C11 replaces C5', () => {
    const { mixer, started } = setup();
    mixer.play('C4', 0);
    mixer.play('C6', 0);
    mixer.play('C5', 5);
    expect(mixer.bed).toBe('C5');
    expect(started.find((s) => s.cue === 'C4')!.voice.stops.length).toBe(1);
    mixer.play('C11', 9);
    expect(mixer.bed).toBe('C11');
    expect(started.find((s) => s.cue === 'C5')!.voice.stops.length).toBe(1);
    expect(started.find((s) => s.cue === 'C6')!.voice.stops).toEqual([]);
  });

  it('C5 swells the crowd by 3 dB', () => {
    const { mixer, started, level } = setup();
    mixer.play('C4', 0);
    mixer.play('C6', 0);
    const crowd = started.find((s) => s.cue === 'C6')!.out;
    const before = level(crowd, 1);
    mixer.play('C5', 2);
    expect(dB(level(crowd, 4) / before)).toBeCloseTo(3, 1);
  });

  it('RV1a-01: GO straight into FinalStretch (C3, C5, C6 at one time) keeps the +3 dB crowd swell', () => {
    const { mixer, started, level } = setup();
    mixer.play('C3', 1);
    mixer.play('C5', 1);
    mixer.play('C6', 1);
    const crowd = started.find((s) => s.cue === 'C6')!.out;
    const ref = setup();
    ref.mixer.play('C3', 1);
    ref.mixer.play('C4', 1);
    ref.mixer.play('C6', 1);
    const plain = ref.level(ref.started.find((s) => s.cue === 'C6')!.out, 3);
    expect(dB(level(crowd, 3) / plain)).toBeCloseTo(3, 1);
  });

  it('(b) at most 4 one-shot voices; a fifth stops the oldest', () => {
    const { mixer, started } = setup();
    for (let i = 0; i < 4; i++) mixer.play('C7', 0.01 * i, i + 1);
    expect(mixer.voices(0.05)).toBe(4);
    mixer.play('C14', 0.05);
    expect(mixer.voices(0.05)).toBe(4);
    expect(started[0]!.voice.stops.length).toBe(1);
    expect(started.slice(1).every((s) => s.voice.stops.length === 0)).toBe(true);
  });

  it('(c) beds duck by 6 dB within 50 ms while C3, C7, C9, C12 or C13 plays, and return after', () => {
    for (const cue of ['C3', 'C7', 'C9', 'C12'] as const) {
      const { mixer, started, level } = setup();
      mixer.play('C4', 0);
      const bed = started[0]!.out;
      mixer.play(cue, 1);
      const drop = dB(level(bed, 1.05) / level(bed, 0.99));
      expect(drop).toBeLessThanOrEqual(-5);
      expect(drop).toBeGreaterThanOrEqual(-7);
      expect(dB(level(bed, 1 + LEN[cue]! + 0.3) / level(bed, 0.99))).toBeGreaterThan(-0.5);
    }
  });

  it('RV1a-02 (c): overlapping duckers hold the duck until the later one ends, then the beds return', () => {
    const { mixer, started, level } = setup();
    mixer.play('C4', 0);
    const bed = started[0]!.out;
    mixer.play('C7', 1, 1); // ends 2.5
    mixer.play('C9', 2); // ends 3.2: the duck must not lift at 2.5
    const ref = level(bed, 0.99);
    for (const t of [2.7, 3.0]) {
      const d = dB(level(bed, t) / ref);
      expect(d, `at ${t}`).toBeGreaterThanOrEqual(-7);
      expect(d, `at ${t}`).toBeLessThanOrEqual(-5);
    }
    expect(dB(level(bed, 3.5) / ref)).toBeGreaterThan(-0.5);
  });

  it('a tick does not duck', () => {
    const { mixer, started, level } = setup();
    mixer.play('C4', 0);
    mixer.play('C1', 1, 3);
    expect(level(started[0]!.out, 1.05)).toBeCloseTo(level(started[0]!.out, 0.99), 3);
  });

  it('(d) a cut ramps beds and voices to −60 dB within 100 ms (C2) or 200 ms (C13, C15)', () => {
    for (const [ms, run] of [
      [100, (m: ReturnType<typeof createMixer>) => m.cut(0.1, 2)],
      [200, (m: ReturnType<typeof createMixer>) => m.cut(0.2, 2)],
      [200, (m: ReturnType<typeof createMixer>) => m.play('C13', 2)],
    ] as const) {
      const { mixer, started, level } = setup();
      mixer.play('C4', 0);
      mixer.play('C6', 0);
      mixer.play('C1', 1.95, 2);
      run(mixer);
      for (const s of started.filter((x) => x.cue !== 'C13')) {
        expect(dB(level(s.out, 2 + ms / 1000))).toBeLessThanOrEqual(-60);
        expect(s.voice.stops.at(-1)!).toBeLessThanOrEqual(2 + ms / 1000 + 0.001);
      }
      expect(mixer.bed).toBeNull();
    }
  });

  it('C13 plays its tone after cutting the beds', () => {
    const { mixer, started } = setup();
    mixer.play('C4', 0);
    mixer.play('C13', 2);
    expect(started.at(-1)!.cue).toBe('C13');
    expect(mixer.voices(2.01)).toBe(1);
  });

  it('stop ends a bed; stopping one that is not playing reports false', () => {
    const { mixer } = setup();
    mixer.play('C4', 0);
    expect(mixer.stop('C4', 1)).toBe(true);
    expect(mixer.stop('C4', 1)).toBe(false);
    expect(mixer.stop('C6', 1)).toBe(false);
    expect(mixer.bed).toBeNull();
  });

  it('mute ramps the master to −60 dB within 100 ms; unmute restores it and stops the one-shots', () => {
    const { ctx, mixer, started, level } = setup();
    mixer.play('C4', 0);
    mixer.play('C12', 1);
    mixer.setMuted(true, 1.5);
    expect(dB(level(started[0]!.out, 1.6))).toBeLessThanOrEqual(-60);
    mixer.setMuted(false, 3);
    expect(started[1]!.voice.stops).toEqual([3]);
    expect(dB(level(started[0]!.out, 3.1))).toBeGreaterThan(-1);
    expect(ctx.destination.outputs).toEqual([]);
  });
});
