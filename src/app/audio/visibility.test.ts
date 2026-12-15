// AC-FE-04 a, b, c (FR-73, A-237, A-306): hidden tab suspends and drops; visible resumes the current beds only.
import { describe, expect, it } from 'vitest';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, toGo, view } from './test-support/audio-env';

function racing() {
  const ctx = new FakeAudioContext();
  const d = fakeDoc();
  const audio = createAudio(ctx.asContext, false, { now: () => 0, doc: d.doc, publish: false });
  for (const v of toGo) audio.update(v);
  return { ctx, d, audio };
}

describe('hidden tab (AC-FE-04)', () => {
  it('(a) hidden suspends the context at once and no cue starts', () => {
    const { ctx, d, audio } = racing();
    d.set('hidden');
    expect(ctx.calls).toEqual(['suspend']);
    const before = audio.log.length;
    audio.update(view({ flow: 'FinalStretch' }));
    expect(audio.log.slice(before).map((e) => [e.cue, e.action, e.reason])).toEqual([['C5', 'drop', 'hidden']]);
  });

  it('(b, c) visible resumes; the first view plays no one-shot and only the current state beds run', () => {
    const { ctx, d, audio } = racing();
    d.set('hidden');
    audio.update(view({ flow: 'FinalStretch' }));
    d.set('visible');
    expect(ctx.calls).toEqual(['suspend', 'resume']);
    const before = audio.log.length;
    audio.update(view({ flow: 'Finishing', finishedCount: 3 })); // the catch-up: winner and places
    const after = audio.log.slice(before);
    expect(after.filter((e) => e.action === 'start').map((e) => e.cue)).toEqual(['C5']); // the FinalStretch bed for the current state
    expect(after.filter((e) => e.action === 'drop').map((e) => [e.cue, e.reason])).toEqual([
      ['C7', 'catch-up'],
      ['C7', 'catch-up'],
      ['C7', 'catch-up'],
    ]);
    expect(audio.state.bed).toBe('C5');
    audio.update(view({ flow: 'Finishing', finishedCount: 4 }));
    expect(audio.log.length).toBe(before + after.length); // later views are normal again
  });

  it('a race that ended while hidden resumes no bed', () => {
    const { d, audio } = racing();
    d.set('hidden');
    d.set('visible');
    audio.update(view({ flow: 'Finishing', remainingMs: 0, finishedCount: 2 }));
    expect(audio.state.bed).toBeNull();
    expect(audio.log.find((e) => e.cue === 'C9')).toMatchObject({ action: 'drop', reason: 'catch-up' });
  });
});
