import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Game, GameEvent, GameState, Snapshot } from '../engine';
import { FrameLoop } from './loop';
import indexSource from './index.ts?raw';
import arenaSource from './arena.ts?raw';

/** Fake Game: records every call; its state follows a script, one entry per snapshot() call. */
function fakeGame(states: GameState[], eventsAt: Record<number, GameEvent[]> = {}) {
  const calls: string[] = [];
  const nows: number[] = [];
  let snaps = 0;
  let advances = 0;
  const fail = (name: string) => () => {
    calls.push(name);
    return [];
  };
  const game: Game = {
    confirmSetup: fail('confirmSetup'),
    revealDone: fail('revealDone'),
    startRace: fail('startRace'),
    stopRace: fail('stopRace'),
    skipToResults: fail('skipToResults'),
    celebrationStarted: fail('celebrationStarted'),
    restart: fail('restart'),
    newRace: fail('newRace'),
    advance: (now: number) => {
      calls.push('advance');
      nows.push(now);
      return eventsAt[advances++] ?? [];
    },
    snapshot: () => {
      calls.push('snapshot');
      const state = states[Math.min(snaps++, states.length - 1)] as GameState;
      return Object.freeze({ state }) as unknown as Snapshot;
    },
  };
  return { game, calls, nows };
}

describe('frame loop (AC-FE-06 a, b, d)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a: in START_COUNTDOWN and RACING, advance(performance.now()) then snapshot() once per frame', () => {
    let t = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => (t += 16));
    const { game, calls, nows } = fakeGame(['START_COUNTDOWN', 'RACING', 'RACING', 'RACING', 'RACING', 'FINISHED']);
    const loop = new FrameLoop(game, () => {});
    loop.tick(); // first frame: no previous snapshot, so only snapshot()
    calls.length = 0;
    for (let i = 0; i < 5; i++) loop.tick();
    expect(calls).toEqual(Array(5).fill(['advance', 'snapshot']).flat());
    expect(nows).toEqual([1016, 1032, 1048, 1064, 1080]);
  });

  it('a: forwards every non-empty event list to onEvents, and only those', () => {
    const won: GameEvent[] = [{ type: 'winner', lane: 3, method: 'finish', atMs: 20000 }, { type: 'state', state: 'FINISHED' }];
    const { game } = fakeGame(['RACING', 'RACING', 'RACING', 'FINISHED'], { 1: won });
    const onEvents = vi.fn();
    const loop = new FrameLoop(game, onEvents);
    for (let i = 0; i < 4; i++) loop.tick();
    expect(onEvents.mock.calls).toEqual([[won]]);
  });

  it('b: in any other state only snapshot()', () => {
    for (const st of ['SETUP', 'ROLE_SHUFFLING', 'CHARACTER_REVEAL', 'READY', 'FINISHED', 'WINNER_CELEBRATION'] as const) {
      const { game, calls } = fakeGame([st]);
      const loop = new FrameLoop(game, () => {});
      for (let i = 0; i < 3; i++) loop.tick();
      expect(calls).toEqual(['snapshot', 'snapshot', 'snapshot']);
    }
  });

  it('d: returns the frozen snapshot untouched', () => {
    const { game } = fakeGame(['RACING']);
    const s = new FrameLoop(game, () => {}).tick();
    expect(Object.isFrozen(s)).toBe(true);
  });
});

describe('index surface (AC-FE-06 e)', () => {
  it('exports at runtime only createArena, preloadArt, spriteUrl, arenaStrings, findRunners, and placeholderUrl and foldName (WI-03 A-133)', () => {
    // Read as text: importing index.ts would load Phaser, which needs a browser.
    const runtime = [...indexSource.matchAll(/\bexport \{([^}]*)\}/g)].flatMap((m) => m[1]!.split(',').map((x) => x.trim()));
    expect(runtime).toContain('foldName'); // a second export on one line is read too (RV-FE-S1-01)
    // WI-20261211-01 AC-FE-12 e (A-382): timeText, one function for Final results and the follow status
    // WI-20261222-01 FR-173, FR-175: the shell switches the art theme (setArtTheme) and drops an old pick's load (artGeneration)
    // WI-20261223-02 FR-269: the shell starts the theme's image layers loading at each pick (layers)
    // WI-20261225-03 AC-FE-02: the podium draws and moves a still (isStill, STILL, pose)
    expect(runtime.every((n) => ['createArena', 'preloadArt', 'spriteUrl', 'arenaStrings', 'findRunners', 'placeholderUrl', 'foldName', 'timeText', 'setArtTheme', 'artGeneration', 'layers', 'onIndexState', 'retryArtTheme', 'celebrateListed', 'celebrateUrl', 'isStill', 'STILL', 'pose'].includes(n))).toBe(true);
    expect(indexSource).not.toMatch(/^export (const|function|class|default|\*)/m);
  });
});

describe('arena seam (AC-FE-16, R-004, A-213)', () => {
  it('b: ArenaHandle gains setFlow and showStill as handle methods, not index exports', () => {
    const handleType = arenaSource.slice(arenaSource.indexOf('export interface ArenaHandle'), arenaSource.indexOf('export class ArenaError'));
    expect(handleType).toMatch(/setFlow\(flow: ArenaFlow\): void;/);
    expect(handleType).toMatch(/showStill\(positions: readonly number\[\] \| null\): void;/);
    expect(indexSource).not.toMatch(/setFlow|showStill/);
  });

  it('a, c: arena code sends no engine command but advance (through loop.ts) and reads snapshot only', () => {
    const code = arenaSource.replace(/\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/\.(confirmSetup|revealDone|startRace|stopRace|skipToResults|celebrationStarted|restart|newRace|advance)\(/);
  });
});
