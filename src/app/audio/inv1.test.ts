// AC-FE-07 a, c, TC-08, NFR-28 (INV-1): sound never changes the race. 100 seeds, 200 runners at the 30 s preset, driven
// through createShell at fixed nowMs steps; onSync is the page's syncPage calling the real audio module on a fake sink.
import { describe, expect, it, vi } from 'vitest';
import roster from '../../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role, type Snapshot } from '../../engine';
import { countdownDigit } from '../countdown';
import { cueView } from './cues';
import { createAudio } from './index';
import { noise } from './synth';
import { FakeAudioContext } from './test-support/fake-audio';
import { TRACKS } from './tunes';

vi.mock('../../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell, syncPage, screenFor } = await import('../shell');

const ROLES = (roster as { roles: Role[] }).roles;
const NAMES = Array.from({ length: 200 }, (_, i) => `Người ${i + 1}`);
const STEP = 1000 / 60;
type Mode = 'on' | 'off' | 'toggled' | 'throwing' | 'tune';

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

function race(seed: number, mode: Mode) {
  const game = createGame(ROLES);
  const fake = new FakeAudioContext();
  // The track's samples never reach the race; a low rate keeps the 500 races inside A-312's 60 s (render cost only).
  if (mode === 'tune') fake.sampleRate = 8000;
  const audio = createAudio(fake.asContext, mode === 'off', { now: () => t, doc: null, publish: false });
  const flip = noise(seed ^ 0x5eed); // seeded toggle times (AC-FE-07 a)
  let t = 0;
  let on = mode !== 'off';
  const page = { flow: null } as { flow: Parameters<typeof syncPage>[2]['flow'] };
  const root = { dataset: {} as DOMStringMap };
  const play = (snap: Snapshot, flow: Parameters<typeof syncPage>[1]) => {
    if (mode === 'throwing') throw new Error('audio failed');
    if (mode === 'tune') audio.setTune(TRACKS[seed % 6]!); // WI-20261216-01 AC-FE-06 a, A-410: track seed mod 6, as startApp calls it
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
  };
}

describe('INV-1 (AC-FE-07 a, TC-08)', () => {
  it('100 seeds × sound on, off, toggled and a throwing audio module: identical places, crossings, DNF lists and position hashes', { timeout: 120_000 }, () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const t0 = performance.now();
    let cued = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const [on, ...rest] = (['on', 'off', 'toggled', 'throwing', 'tune'] as const).map((m) => race(seed * 7919, m));
      expect(on!.state).toBe('FINISHED');
      cued += on!.cues;
      for (const r of rest) expect({ ...r, cues: 0 }, `seed ${seed * 7919}`).toEqual({ ...on, cues: 0 });
      expect(rest.at(-1)!.cues, 'the tune run really cued').toBeGreaterThan(6);
    }
    expect(cued).toBeGreaterThan(100 * 6); // the audio module really ran: ticks, GO and beds in every race
    console.log(`INV-1: 500 races in ${((performance.now() - t0) / 1000).toFixed(1)} s`); // A-312: over 60 s needs a new Brief version
    vi.restoreAllMocks();
  });

  it('(c) crowd noise comes from the fixed generator: the same sequence every time', () => {
    const a = noise(6);
    const b = noise(6);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(Array.from({ length: 1000 }, () => b())).toEqual(xs);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...xs)).toBeLessThan(1);
  });

  it('(d) cue-log entries carry only the fields of Brief §6', () => {
    const r = createAudio(new FakeAudioContext().asContext, false, { now: () => 0, doc: null, publish: false });
    r.update(cueView({ remainingMs: 0, finishedCount: 0, participants: [] } as unknown as Snapshot, 'Ready', null, null));
    r.update(cueView({ remainingMs: 0, finishedCount: 0, participants: [] } as unknown as Snapshot, 'Countdown', 3, null));
    expect(r.log.length).toBe(1);
    // WI-20261216-01 A-412: a C4 start entry also carries the track ID as `tune`, and v2's `fallback_from` when it fell back
    const c4 = (e: (typeof r.log)[number]) => e.cue === 'C4' && e.action === 'start';
    for (const e of r.log) expect(Object.keys(e).sort()).toEqual(['action', 'cue', 'event_at', 'offset_ms', 'ramp_end_at', 'reason', 'seq', 'start_at', ...(c4(e) ? ['tune'] : []), ...(c4(e) && e.fallback_from ? ['fallback_from'] : [])].sort());
  });
});
