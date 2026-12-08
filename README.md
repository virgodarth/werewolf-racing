# MA SÓI RACE

**Why:** The race needs one fair winner from up to 200 names, and a rule-checked engine can supply it before any screen exists.
**What:** This repository holds the race engine (WI-20261204-01): pure TypeScript with a fixed 60 Hz step, seeded randomness and a role registry check. No screens exist yet.
**Target:** `npm ci`, `npm run typecheck`, `npm test`, `npm run test:stat` and `npm run build` exit 0 on a clean clone.
**Not in scope:** The arena (WI-20261204-02), the screens and registry loader (WI-20261204-03), roster art (WI-20261204-04) and polish (WI-20261204-05).

The engine turns 1 to 200 names, a role registry, a clock of 22 to 900 seconds and a seed into one winner, or into a stopped race with no winner. A role decides appearance only, never speed or odds. The 195-role roster "Ma Sói: The Grand Grimoire" is original and unofficial; the engine accepts any registry that passes validation.

## Setup

Requires Node `^22.12.0 || ^24.0.0 || >=26.0.0` and npm.

```bash
npm ci
```

| Script | What it does |
|---|---|
| `npm run typecheck` | Runs `tsc --noEmit` in strict mode |
| `npm test` | Runs the unit tests with Vitest |
| `npm run test:stat` | Runs the statistical fairness checks (`vitest.stat.config.ts`) |
| `npm run build` | Type-checks, then runs `vite build` |

## Toolchain

| Tool | Version |
|---|---|
| typescript | 7.0.2 |
| vite | 8.4.1 |
| vitest | 5.1.2 |
| node (`engines`) | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 |
| phaser | 4.2.1 (chosen for WI-20261204-02 on 2026-12-07, per `handoff.md`; not installed in this work item) |

Versions come from `package.json` and `docs/discovery/werewolf-chase/context-scan.md` (Task 1.a). There are no runtime dependencies.

The design record is [ADR-001](docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md).

## Engine API

Import only from `src/engine/index.ts`. It exports `createGame`, `validateRegistry` and the types. Callers pass time (`performance.now()` values) and the seed (an unsigned 32-bit integer); the engine reads no clock and draws no randomness of its own.

`createGame(registry)` takes the parsed `roles` array of the registry file and returns a `Game` in `SETUP`. Every command returns the `GameEvent[]` it caused. An empty array means the command was ignored in the current state.

| Command | Moves the state to | Notes |
|---|---|---|
| `confirmSetup({ names, clockSeconds, seed })` | `ROLE_SHUFFLING`, then `CHARACTER_REVEAL` | Rejects with a `setupRejected` event listing error codes |
| `revealDone()` | `READY` | Call when the reveal has been shown |
| `startRace(nowMs)` | `START_COUNTDOWN`, then `RACING` 3,000 ms later | |
| `advance(nowMs)` | `FINISHED` after a `winner` event | Call every frame; simulates at most 300 steps per call |
| `stopRace(nowMs)` | `SETUP` with a `stopped` event | Discarded if a winner is recorded up to `nowMs` |
| `celebrationStarted()` | `WINNER_CELEBRATION` | |
| `restart(seed)` | `READY` | Same participants and roles, new seed |
| `newRace()` | `SETUP` | Keeps `lastSetup` |
| `snapshot()` | none | Read-only view: positions, `top10`, `remainingMs`, `winner`, `rankings`, `lastRaceStopped` |

`validateRegistry(roles)` returns the registry errors (`RegistryError[]`, empty when valid) so the app can check the file at load.

```ts
import { createGame } from './src/engine';
import grimoire from './src/engine/__fixtures__/role-roster-195.json';

const game = createGame(grimoire.roles);

// One race: setup, reveal, start, then feed the clock until a winner is reported.
game.confirmSetup({ names: ['An', 'Binh', 'Chi'], clockSeconds: 60, seed: 12345 });
game.revealDone();
let now = 1000;
game.startRace(now);
let winner;
while (!winner) {
  now += 16;
  winner = game.advance(now).find((e) => e.type === 'winner');
}
game.celebrationStarted();

// One stop: new race, start it, then stop before any runner can finish.
game.newRace();
game.confirmSetup({ names: ['An', 'Binh', 'Chi'], clockSeconds: 60, seed: 67890 });
game.revealDone();
now += 1000;
game.startRace(now);
game.stopRace(now + 5000); // returns a `stopped` event
console.log(game.snapshot().state, game.snapshot().lastRaceStopped); // SETUP true
```

The example runs as written in a Vitest test (checked 2026-12-08). The fixture is a test-only copy of the roster; the app's loader belongs to WI-20261204-03. `src/engine/testing.ts` is for tests only.

## Further reading

- [ADR-001: framework-free fixed-step race engine](docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md)
- [context-scan.md](docs/discovery/werewolf-chase/context-scan.md): verified tool versions
- [Solution Brief](docs/delivery/WI-20261204-01/solution-brief.md): acceptance criteria and assumptions. This README meets AC-DC-01.
