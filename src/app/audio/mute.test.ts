// AC-FE-05 b, c (FR-74, FR-75, A-274): the mute state lives in memory and ignores reduced motion.
import { describe, expect, it } from 'vitest';
import { createAudio } from './index';

const SRC = import.meta.glob<string>('/src/app/audio/*.ts', { query: '?raw', import: 'default', eager: true });

describe('mute (AC-FE-05)', () => {
  // (a), the ramp to silence and back while the music plays, is music.test.ts AC-FE-09 (a) (WI-20261221-01).

  it('(b) the pressed state lives in memory: a new instance (a reload) starts with sound on', () => {
    expect(createAudio(null, false, { now: () => 0, doc: null, publish: false }).state.muted).toBe(false);
    for (const src of Object.values(SRC)) expect(src).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
  });

  it('(c) reduced motion does not mute: the audio module never reads it', () => {
    for (const [p, src] of Object.entries(SRC)) if (!p.endsWith('.test.ts')) expect(src, p).not.toMatch(/reduced-motion|reducedMotion|matchMedia/);
  });
});
