// AC-FE-07 a, c, TC-08, NFR-28 (INV-1): sound never changes the race. 100 seeds, 200 runners at the 30 s preset, driven
// through createShell at fixed nowMs steps; onSync is the page's syncPage calling the real audio module on a fake sink.
// WI-20261221-01 AC-FE-12 c (NFR-63): every run plays track seed mod TRACKS.length; 10 seeds also run with it failing.
import { describe, expect, it, vi } from 'vitest';
import roster from '../../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role, type Snapshot } from '../../engine';
import { countdownDigit } from '../countdown';
import { cueView } from './cues';
import { createAudio } from './index';
import { FakeAudioContext } from './test-support/fake-audio';
import { TRACKS } from './tunes';

vi.mock('../../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell, syncPage, screenFor } = await import('../shell');

const ROLES = (roster as { roles: Role[] }).roles;
const NAMES = Array.from({ length: 200 }, (_, i) => `Người ${i + 1}`);
const STEP = 1000 / 60;
type Mode = 'on' | 'off' | 'toggled' | 'throwing' | 'file-failing';

const screen = { show() {}, update() {}, hide() {}, setLang() {} };
const SCREENS = Object.fromEntries(['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled'].map((n) => [n, screen])) as Record<ReturnType<typeof screenFor>, typeof screen>;

/** FNV-1a over the bits of every position, step by step. */
function hasher() {
  const f = new Float64Array(1);
  const u = new Uint32Array(f.buffer);
  let h = 0x811c9dc5;
  return {
    add(xs: readonly number[]) {
      for (const x of xs) {
        f[0] = x;
        h = Math.imul(h ^ u[0]!, 0x01000193);
        h = Math.imul(h ^ u[1]!, 0x01000193);
      }
    },
    get: () => h >>> 0,
  };
}

/** WI-20261216-01 AC-FE-06 a, A-410, NFR-63: the track a seed plays, `seed mod TRACKS.length`; failing in 'file-failing'. */
const trackFor = (seed: number) => TRACKS[seed % TRACKS.length]!;

/** Seeded toggle times (mulberry32), so a toggled run is repeatable; the audio module itself draws nothing (A-246). */
function noise(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

async function race(seed: number, mode: Mode) {
  const game = createGame(ROLES);
  const fake = new FakeAudioContext();
  fake.sampleRate = 8000; // the decoded samples never reach the race; a low rate keeps the suite inside the 90 s bound
  const load = mode === 'file-failing' ? () => Promise.reject(new Error('aborted')) : () => Promise.resolve(new ArrayBuffer(8));
  const audio = createAudio(fake.asContext, mode === 'off', { now: () => t, doc: null, publish: false, load });
  audio.setTune(trackFor(seed));
  await new Promise((r) => setTimeout(r, 0)); // the fake fetch and decode settle before Start, as the default at load does
  const flip = noise(seed ^ 0x5eed); // seeded toggle times (AC-FE-07 a)
  let t = 0;
  let on = mode !== 'off';
  const page = { flow: null } as { flow: Parameters<typeof syncPage>[2]['flow'] };
  const root = { dataset: {} as DOMStringMap };
  const play = (snap: Snapshot, flow: Parameters<typeof syncPage>[1]) => {
    if (mode === 'throwing') throw new Error('audio failed');
    audio.setTune(trackFor(seed)); // before each update, as startApp calls it
    audio.update(cueView(snap, flow, flow === 'Countdown' ? countdownDigit(0, t) : null, null));
  };
  const shell = createShell({ game, screens: SCREENS, arena: null, onEvent: () => {}, now: () => t, onSync: (s, f) => syncPage(s, f, page, root, play) });
  shell.command((g) => g.confirmSetup({ names: NAMES, clockSeconds: 30, seed }));
  shell.command((g) => g.revealDone());
  shell.beats.atStartLine = true;
  shell.sync();
  shell.command((g) => g.startRace(0));
  const h = hasher();
  while (t < 40_000) {
    t += STEP;
    shell.apply(game.advance(t));
    shell.tick();
    if (mode === 'toggled' && flip() > 0.97) audio.setMuted(!(on = !on));
    const s = game.snapshot();
    h.add(s.positions);
    if (s.state === 'FINISHED') break;
  }
  const s = game.snapshot();
  return {
    state: s.state,
    places: s.places,
    crossings: s.rankings?.map((r) => [r.lane, r.crossedAtMs]),
    dnf: s.rankings?.filter((r) => r.dnf).map((r) => r.lane),
    hash: h.get(),
    cues: audio.log.filter((e) => e.action === 'start').length,
    c4: audio.log.filter((e) => e.cue === 'C4').map((e) => [e.action, e.reason, e.tune ?? null]),
  };
}

describe('INV-1 (AC-FE-07 a, TC-08)', () => {
  it('AC-FE-12 (c): 100 seeds × sound on, off, toggled and a throwing audio module with track seed mod TRACKS.length, plus 10 seeds with the file failing: identical races, within 90 s', { timeout: 150_000 }, async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const t0 = performance.now();
    let races = 0;
    const played = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      const modes: Mode[] = ['on', 'off', 'toggled', 'throwing', ...(seed <= 10 ? (['file-failing'] as const) : [])];
      const runs = [];
      for (const m of modes) runs.push(await race(seed * 7919, m));
      races += runs.length;
      const [first, ...others] = runs;
      expect(first!.state).toBe('FINISHED');
      for (const r of others) expect({ ...r, cues: 0, c4: [] }, `seed ${seed * 7919}`).toEqual({ ...first, cues: 0, c4: [] });
      // the audio module really ran: one C4 start at GO, the picked track, and nothing ends it (FR-147)
      expect(first!.c4, `seed ${seed * 7919}`).toEqual([['start', null, trackFor(seed * 7919)]]);
      for (const [, , t] of first!.c4) played.add(String(t));
      if (seed <= 10) expect(runs[4]!.c4, 'the failing file leaves the race silent (FR-151)').toEqual([['drop', 'not-ready', null]]);
    }
    expect([...played].sort()).toEqual([...TRACKS].sort()); // every track really played as C4
    const s = (performance.now() - t0) / 1000;
    console.log(`INV-1: ${races} races in ${s.toFixed(1)} s`);
    expect(s, 'the INV-1 suite bound (ruling on A-312)').toBeLessThanOrEqual(90);
    vi.restoreAllMocks();
  });

  it('(d) cue-log entries carry only the fields of Brief §6', async () => {
    const r = createAudio(new FakeAudioContext().asContext, false, { now: () => 0, doc: null, publish: false, load: () => Promise.resolve(new ArrayBuffer(8)) });
    const snap = { remainingMs: 30_000, finishedCount: 0, participants: [] } as unknown as Snapshot;
    r.update(cueView(snap, 'Countdown', 1, null));
    r.update(cueView(snap, 'Racing', null, null)); // GO before the file: a drop
    r.setTune(TRACKS[0]!);
    await new Promise((res) => setTimeout(res, 0)); // decoded in Racing: a late start
    r.update(cueView(snap, 'Cancelled', null, 'stop')); // a cut
    expect(r.log.map((e) => e.action)).toEqual(['drop', 'start', 'cut']);
    // WI-20261216-01 A-412: a C4 start entry also carries the track ID as `tune`; WI-20261221-01: no fallback_from
    const c4 = (e: (typeof r.log)[number]) => e.cue === 'C4' && e.action === 'start';
    for (const e of r.log) expect(Object.keys(e).sort()).toEqual(['action', 'cue', 'event_at', 'offset_ms', 'ramp_end_at', 'reason', 'seq', 'start_at', ...(c4(e) ? ['tune'] : [])].sort());
  });
});
