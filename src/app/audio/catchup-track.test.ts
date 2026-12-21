// AC-FE-03 e and AC-FE-10 f (RV-fe-1-01): the hidden tab's catch-up acts on a picked track as WI-05's visibility.test.ts
// checks it on C4. Each case runs with a tune and with the decoded file track.
import { describe, expect, it, vi } from 'vitest';
import roster from '../../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role } from '../../engine';
import { countdownDigit } from '../countdown';
import { cueView } from './cues';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, sources, toGo, view } from './test-support/audio-env';
import { isFileTrack, TRACKS, type TrackId } from './tunes';

vi.mock('../../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell } = await import('../shell');

/** An audio module with `track` picked and, for the file track, its fake fetch and decode settled. */
async function picked(track: TrackId, now: () => number = () => 0, initiallyHidden = false) {
  const ctx = new FakeAudioContext();
  const d = fakeDoc();
  if (initiallyHidden) d.doc.visibilityState = 'hidden';
  const audio = createAudio(ctx.asContext, false, { now, doc: d.doc, publish: false, load: () => Promise.resolve(new ArrayBuffer(8)) });
  audio.setTune(track);
  await new Promise((r) => setTimeout(r, 0));
  expect(audio.trackStatus(track)).toBe('ready');
  return { ctx, d, audio };
}
const startsOf = (a: ReturnType<typeof createAudio>) => a.log.filter((e) => e.action === 'start').map((e) => e.cue);
const c4Tunes = (a: ReturnType<typeof createAudio>) => a.log.filter((e) => e.cue === 'C4' && e.action === 'start').map((e) => [e.tune, e.fallback_from]);
/** Whether the looped source is the track's: the file track's decoded buffer is stereo, a synthesised C4 is mono. */
const isFile = (ctx: FakeAudioContext, i: number) => (sources(ctx).filter((s) => s.loop)[i]!.buffer as AudioBuffer).numberOfChannels === 2;

/** RV-fe-1-03: the first folder file (North Pole GP while present); left out when the folder has none. */
const FILE = TRACKS.find(isFileTrack);

describe.each([['jingle-bells'], ...(FILE ? [[FILE]] : [])])('catch-up with %s picked', (track) => {
  it('visibility (b, c): FinalStretch while hidden; the first view back plays only C5, the chimes are dropped', async () => {
    const { ctx, d, audio } = await picked(track);
    for (const v of toGo) audio.update(v);
    expect(isFile(ctx, 0)).toBe(track === FILE);
    d.set('hidden');
    audio.update(view({ flow: 'FinalStretch' }));
    d.set('visible');
    const before = audio.log.length;
    audio.update(view({ flow: 'Finishing', finishedCount: 3 }));
    const after = audio.log.slice(before);
    expect(after.filter((e) => e.action === 'start').map((e) => e.cue)).toEqual(['C5']);
    expect(after.filter((e) => e.action === 'drop').map((e) => [e.cue, e.reason])).toEqual([['C7', 'catch-up'], ['C7', 'catch-up'], ['C7', 'catch-up']]);
    expect(audio.state.bed).toBe('C5');
    expect(c4Tunes(audio)).toEqual([[track, undefined]]);
  });

  it('a catch-up in Racing restarts C4 with the race track when no bed plays (hidden through GO)', async () => {
    const { ctx, d, audio } = await picked(track);
    for (const v of toGo.slice(0, 4)) audio.update(v);
    d.set('hidden');
    audio.update(toGo[4]!);
    d.set('visible');
    audio.update(view({ flow: 'Racing', finishedCount: 0 }));
    expect(audio.state.bed).toBe('C4');
    expect(isFile(ctx, 0)).toBe(track === FILE);
    expect(c4Tunes(audio)).toEqual([[track, undefined]]);
    expect(audio.log.filter((e) => e.cue === 'C3').map((e) => e.reason)).toEqual(['hidden']);
  });

  it('RV-B-01: hidden from race time 20 s to 30 s through createShell, seed 4602: no chime or buzzer on return', async () => {
    let t = 0;
    const { d, audio } = await picked(track, () => t);
    const game = createGame((roster as { roles: Role[] }).roles);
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
    while (t < 23_000) {
      t += 1000 / 60;
      frame();
    }
    d.set('hidden');
    t = 33_000;
    d.set('visible');
    const from = audio.log.length;
    for (let i = 0; i < 120; i++) {
      frame();
      t += 1000 / 60;
    }
    const after = audio.log.slice(from);
    expect(game.snapshot().finishedCount).toBeGreaterThanOrEqual(3);
    expect(after.filter((e) => e.action === 'start' && (e.cue === 'C7' || e.cue === 'C9'))).toEqual([]);
    expect(after.filter((e) => e.cue === 'C7').map((e) => e.reason)).toEqual(['catch-up', 'catch-up', 'catch-up']);
    expect(c4Tunes(audio)).toEqual([[track, undefined]]);
  });

  it('RV-B-04 repro A: hidden 5 min on the Podium, then Race again: countdown, GO and C4 with the track', async () => {
    let t = 1000;
    const { d, audio } = await picked(track, () => t);
    audio.update(view({ flow: 'Podium', remainingMs: 4000, finishedCount: 8 }));
    d.set('hidden');
    t += 300_000;
    d.set('visible');
    const back = t;
    for (const [ms, v] of [
      [1500, view({ flow: 'Ready', command: 'raceAgain', remainingMs: 30_000 })],
      [1600, view({ flow: 'Countdown', digit: 3, remainingMs: 30_000 })],
      [2600, view({ flow: 'Countdown', digit: 2, remainingMs: 30_000 })],
      [3600, view({ flow: 'Countdown', digit: 1, remainingMs: 30_000 })],
      [4600, view({ flow: 'Racing', remainingMs: 30_000 })],
    ] as const) {
      t = back + ms;
      audio.update(v);
    }
    expect(audio.log.filter((e) => e.action === 'drop')).toEqual([]);
    expect(startsOf(audio)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6']);
    expect(c4Tunes(audio)).toEqual([[track, undefined]]);
  });

  it('a page first loaded in a background tab: the first race after it comes to the front plays C4 with the track', async () => {
    let t = 1000;
    const { audio, d } = await picked(track, () => t, true);
    t += 600_000;
    d.set('visible');
    t += 2000;
    audio.update(view({ flow: 'Ready', remainingMs: 30_000 }));
    for (const v of toGo.slice(1)) {
      t += 1000;
      audio.update(v);
    }
    expect(startsOf(audio)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6']);
    expect(c4Tunes(audio)).toEqual([[track, undefined]]);
  });
});
