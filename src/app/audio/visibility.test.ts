// AC-FE-04 a, b, c (FR-73, A-237, A-306): hidden tab suspends and drops; visible resumes the current beds only.
import { describe, expect, it, vi } from 'vitest';
import roster from '../../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role } from '../../engine';
import { countdownDigit } from '../countdown';
import { cueView } from './cues';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, toGo, view } from './test-support/audio-env';
import { TRACKS } from './tunes';

vi.mock('../../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell } = await import('../shell');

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

describe('RV-B-01: a real hidden tab, whose catch-up spans several frames (MAX_STEPS_PER_CALL = 300, 5 s each)', () => {
  /** Seed 4602, 8 runners at 30 s, driven through createShell; no frames at all while hidden, as in a real tab. */
  function hiddenRace(hideAt: number, showAt: number) {
    const game = createGame((roster as { roles: Role[] }).roles);
    const d = fakeDoc();
    let t = 0;
    const audio = createAudio(new FakeAudioContext().asContext, false, { now: () => t, doc: d.doc, publish: false });
    const screen = { show() {}, update() {}, hide() {}, setLang() {} };
    const screens = Object.fromEntries(['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled'].map((n) => [n, screen])) as never;
    const shell = createShell({ game, screens, arena: null, onEvent: () => {}, now: () => t, onSync: (s, f) => audio.update(cueView(s, f, f === 'Countdown' ? countdownDigit(0, t) : null, null)) });
    shell.command((g) => g.confirmSetup({ names: Array.from({ length: 8 }, (_, i) => `Người chạy ${i + 1}`), clockSeconds: 30, seed: 4602 }));
    shell.command((g) => g.revealDone());
    shell.beats.atStartLine = true;
    shell.sync();
    shell.command((g) => g.startRace(0));
    const frame = () => {
      shell.apply(game.advance(t));
      shell.tick();
    };
    while (t < hideAt) {
      t += 1000 / 60;
      frame();
    }
    d.set('hidden');
    t = showAt; // no rAF while hidden
    d.set('visible');
    const from = audio.log.length;
    for (let i = 0; i < 120; i++) {
      frame();
      t += 1000 / 60;
    }
    return { after: audio.log.slice(from), game };
  }

  it('hidden from race time 20 s to 30 s: no chime and no time-up buzzer play on return, however many frames the catch-up takes', () => {
    const { after, game } = hiddenRace(3000 + 20_000, 3000 + 30_000);
    expect(game.snapshot().finishedCount).toBeGreaterThanOrEqual(3); // the places were decided during the catch-up
    expect(after.filter((e) => e.action === 'start' && (e.cue === 'C7' || e.cue === 'C9'))).toEqual([]);
    expect(after.filter((e) => e.cue === 'C7').map((e) => e.reason)).toEqual(['catch-up', 'catch-up', 'catch-up']);
  });
});

describe('RV-B-03: host cues are never catch-up; they answer a press made after the tab came back', () => {
  function shown(start: ReturnType<typeof view>) {
    const d = fakeDoc();
    let t = 0;
    const audio = createAudio(new FakeAudioContext().asContext, false, { now: () => t, doc: d.doc, publish: false });
    audio.update(start);
    d.set('hidden');
    t = 60_000; // a minute away: a 1.2 s catch-up window
    d.set('visible');
    return { audio, at: (ms: number) => (t = ms) };
  }
  const startsOf = (a: ReturnType<typeof createAudio>) => a.log.filter((e) => e.action === 'start').map((e) => e.cue);

  it('hidden on the Podium: Final results pressed after return plays C14', () => {
    const { audio } = shown(view({ flow: 'Podium' }));
    audio.update(view({ flow: 'Results' }));
    expect(startsOf(audio)).toEqual(['C14']);
  });

  it('Skip pressed inside the catch-up window plays C10; a confirmed stop plays C13', () => {
    const a = shown(view({ flow: 'Finishing', finishedCount: 3 }));
    a.at(60_100);
    a.audio.update(view({ flow: 'Finishing', finishedCount: 3, command: 'skip' }));
    expect(startsOf(a.audio)).toEqual(['C10']);
    const b = shown(view({ flow: 'Racing' }));
    b.audio.update(view({ flow: 'Cancelled', runners: 0, remainingMs: 0, command: 'stop' }));
    expect(startsOf(b.audio)).toEqual(['C13']);
  });

  it('a chime inside the window is still dropped', () => {
    const { audio, at } = shown(view({ flow: 'FinalStretch' }));
    audio.update(view({ flow: 'FinalStretch' }));
    at(60_050);
    audio.update(view({ flow: 'Finishing', finishedCount: 1 }));
    expect(audio.log.find((e) => e.cue === 'C7')).toMatchObject({ action: 'drop', reason: 'catch-up' });
  });
});

describe('RV-B-04: the catch-up window only covers what the engine had to catch up', () => {
  const startsOf = (a: ReturnType<typeof createAudio>) => a.log.filter((e) => e.action === 'start').map((e) => e.cue);
  function hiddenFor(start: ReturnType<typeof view>, hiddenMs: number, initiallyHidden = false) {
    const d = fakeDoc();
    let t = 1000;
    if (initiallyHidden) d.doc.visibilityState = 'hidden';
    const audio = createAudio(new FakeAudioContext().asContext, false, { now: () => t, doc: d.doc, publish: false, load: () => Promise.resolve(new ArrayBuffer(8)) });
    audio.setTune(TRACKS[0]!); // WI-20261221-01: C4 plays only a decoded file
    if (!initiallyHidden) {
      audio.update(start);
      d.set('hidden');
    }
    t += hiddenMs;
    d.set('visible');
    const back = t;
    return { audio, at: (ms: number) => (t = back + ms) };
  }

  it('repro A: hidden 5 min on the Podium, then Race again at +1.5 s and Start: the countdown and GO play', async () => {
    const { audio, at } = hiddenFor(view({ flow: 'Podium', remainingMs: 4000, finishedCount: 8 }), 300_000);
    await new Promise((r) => setTimeout(r, 0));
    at(1500);
    audio.update(view({ flow: 'Ready', command: 'raceAgain', remainingMs: 30_000 }));
    for (const [ms, v] of [
      [1600, view({ flow: 'Countdown', digit: 3, remainingMs: 30_000 })],
      [2600, view({ flow: 'Countdown', digit: 2, remainingMs: 30_000 })],
      [3600, view({ flow: 'Countdown', digit: 1, remainingMs: 30_000 })],
      [4600, view({ flow: 'Racing', remainingMs: 30_000 })],
    ] as const) {
      at(ms);
      audio.update(v);
    }
    expect(audio.log.filter((e) => e.action === 'drop')).toEqual([]);
    expect(startsOf(audio)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6']);
  });

  it('repro B: hidden 5 min with 40 s left, the race ends while hidden; Verification starts C11 and the Podium plays C12', () => {
    const { audio, at } = hiddenFor(view({ flow: 'Racing', remainingMs: 40_000 }), 300_000);
    at(0);
    audio.update(view({ flow: 'Finishing', remainingMs: 0, finishedCount: 3 })); // the catch-up: places and time-up, silent
    at(16);
    audio.update(view({ flow: 'Finishing', remainingMs: 0, finishedCount: 7 }));
    at(1600);
    audio.update(view({ flow: 'Verification', remainingMs: 0, finishedCount: 7 }));
    expect(audio.state.bed).toBe('C11');
    at(4200);
    audio.update(view({ flow: 'Podium', remainingMs: 0, finishedCount: 7 }));
    expect(startsOf(audio)).toEqual(['C11', 'C12']);
    expect(audio.log.filter((e) => e.reason === 'catch-up').map((e) => e.cue)).toEqual(['C7', 'C7', 'C7', 'C9']);
  });

  it('a page first loaded in a background tab: the first race after it comes to the front plays its countdown', () => {
    const { audio, at } = hiddenFor(view(), 600_000, true);
    at(0);
    audio.update(view({ flow: 'Rules', remainingMs: 0, runners: 0 }));
    at(2000);
    audio.update(view({ flow: 'Ready', remainingMs: 30_000 }));
    at(2100);
    audio.update(view({ flow: 'Countdown', digit: 3, remainingMs: 30_000 }));
    expect(startsOf(audio)).toEqual(['C1']);
  });
});
