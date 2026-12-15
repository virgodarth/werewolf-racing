// AC-FE-05 a, b, c (FR-74, FR-75, A-274): mute ramps the master; unmute restores the current beds, no missed one-shots.
import { describe, expect, it } from 'vitest';
import { createAudio } from './index';
import { dB, FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, gainToOut, sources, toGo, view } from './test-support/audio-env';

const SRC = import.meta.glob<string>('/src/app/audio/*.ts', { query: '?raw', import: 'default', eager: true });

describe('mute (AC-FE-05)', () => {
  it('(a) off ramps the master to −60 dB within 100 ms; on restores the beds and plays no missed one-shot', () => {
    const ctx = new FakeAudioContext();
    const audio = createAudio(ctx.asContext, false, { now: () => 0, doc: fakeDoc().doc, publish: false });
    for (const v of toGo) audio.update(v);
    const bed = sources(ctx).find((s) => s.loop)!;
    ctx.currentTime = 2;
    audio.setMuted(true);
    expect(dB(gainToOut(ctx, bed, 2.1))).toBeLessThanOrEqual(-60);
    audio.update(view({ flow: 'FinalStretch', finishedCount: 1 })); // logged as started and silent (Q-02)
    expect(audio.log.at(-1)).toMatchObject({ cue: 'C7', action: 'start' });
    ctx.currentTime = 2.5;
    audio.setMuted(false);
    const chime = sources(ctx).at(-1)!;
    expect(chime.stoppedAt).toBe(2.5); // never heard late
    const c5 = sources(ctx).filter((s) => s.loop).at(-1)!;
    expect(dB(gainToOut(ctx, c5, 2.6))).toBeGreaterThan(-1.5);
    expect(audio.state.muted).toBe(false);
  });

  it('(b) the pressed state lives in memory: a new instance (a reload) starts with sound on', () => {
    expect(createAudio(null, false, { now: () => 0, doc: null, publish: false }).state.muted).toBe(false);
    for (const src of Object.values(SRC)) expect(src).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
  });

  it('(c) reduced motion does not mute: the audio module never reads it', () => {
    for (const [p, src] of Object.entries(SRC)) if (!p.endsWith('.test.ts')) expect(src, p).not.toMatch(/reduced-motion|reducedMotion|matchMedia/);
  });
});
