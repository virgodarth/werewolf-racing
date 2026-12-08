// Test-only hooks (FAQ Q-20). No shipped file imports this module (AC-FE-12 d6).
import { newGameWithRules } from './game';
import type { DrawCounts, Game } from './types';

const probes = new WeakMap<Game, () => DrawCounts>();

export interface TestGameOptions {
  /** Base crossing time in seconds; must be finite and above 20, so the hook can only slow a race. */
  baseCrossSeconds?: number;
}

/** A normal game built through game.ts, optionally slowed, whose stream draw counts can be read. */
export function createTestGame(registry: unknown, options: TestGameOptions = {}): Game {
  const { baseCrossSeconds } = options;
  if (baseCrossSeconds !== undefined && !(Number.isFinite(baseCrossSeconds) && baseCrossSeconds > 20)) {
    throw new RangeError(`baseCrossSeconds must be finite and above 20, got ${baseCrossSeconds}`);
  }
  const { game, drawCounts } = newGameWithRules(registry, { baseCrossSeconds: baseCrossSeconds ?? 20 });
  probes.set(game, drawCounts);
  return game;
}

/** The uint32 draws each stream of the current race has made. Only for games createTestGame built. */
export function streamDrawCounts(game: Game): DrawCounts {
  const probe = probes.get(game);
  if (!probe) throw new Error('streamDrawCounts: not a game built by createTestGame');
  return probe();
}
