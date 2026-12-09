# MA SÓI RACE

**Why:** The race needs one fair winner from up to 200 names, and a rule-checked engine plus an arena that draws the race can supply it before the app screens exist.
**What:** This repository holds the race engine (WI-20261204-01): pure TypeScript with a fixed 60 Hz step, seeded randomness and a role registry check. It also holds the arena (WI-20261204-02), reachable only through the harness page `arena.html`. The Setup, Reveal and Winner screens do not exist yet.
**Target:** `npm ci`, `npm run typecheck`, `npm test`, `npm run test:stat`, `npm run build` and `npm run e2e` exit 0 on a clean clone. The arena's frame-rate, texture-memory and download targets are listed under "Measure on a phone"; the phone is not yet measured.
**Not in scope:** The screens and registry loader (WI-20261204-03), roster art (WI-20261204-04) and polish (WI-20261204-05).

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
| `npm run build` | Type-checks, then runs `vite build` (inputs: `index.html` and `arena.html`, relative `base`) |
| `npm run e2e` | Builds, serves `dist/` on 127.0.0.1:4173 and runs the Playwright tests in the installed Chrome |

## Toolchain

| Tool | Version |
|---|---|
| typescript | 7.0.2 |
| vite | 8.4.1 |
| vitest | 5.1.2 |
| node (`engines`) | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 |
| phaser | 4.2.1 (arena renderer, `dependencies`) |
| @playwright/test | 1.65.2 (`devDependencies`) |

Versions come from `package.json` and `docs/discovery/werewolf-chase/context-scan.md` (Task 1.a). Runtime dependencies are `phaser`, `@fontsource/barlow-condensed` and `@fontsource/be-vietnam-pro`, all pinned exactly. The engine imports none of them.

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

## Run locally

Requires the Setup prerequisites above. `npm run e2e` also needs Google Chrome installed, because `playwright.config.ts` sets `channel: 'chrome'` and downloads no browser.

1. Install: `npm ci`.
2. Test: `npm test` for the unit tests, `npm run e2e` for the Playwright tests (it builds and serves `dist/` itself on port 4173).
3. Develop: there is no `dev` script. Run `npx vite`, then open `http://localhost:5173/arena.html?n=200&seed=1&clock=60`.
4. Run the production build: `npm run build`, then `npx vite preview --host`, and open `http://localhost:4173/arena.html?n=200&seed=1&clock=60`.
5. Open it on a phone: the `--host` flag in step 4 also serves the local network. Put the phone on the same Wi-Fi and open the Network address that `vite preview` prints, followed by `/arena.html?n=200&seed=1&clock=60`.

Without the query parameters, `arena.html` lists the allowed ranges and starts no race. Parameters are in the Harness table below.

## Arena

The arena draws a race for up to 200 runners: the leading pack as characters, every runner on a course strip, the clock, the top 10 and a find field. It reads the engine through `advance` and `snapshot` only: the engine stays the one place that decides the race. Design: [ADR-003](docs/architecture/adr/ADR-003-arena-renderer-strips-on-demand.md) (role strips become textures on demand, at most 48 resident).

### Harness

`arena.html` stands in for the app shell until WI-20261204-03 mounts the arena. It builds a game from `docs/discovery/werewolf-chase/role-roster-195.json`, preloads the art, starts the race and records frame times. It reads its own query parameters, takes no data entry and sends nothing anywhere.

Start it as in "Run locally", with the query parameters below.

| Parameter | Values | Default | Effect |
|---|---|---|---|
| `n` | 1 to 200 | required | Number of runners, named `Người chạy 001` onward (five have 40-character names) |
| `seed` | 0 to 4294967295 | required | Engine seed |
| `clock` | 22 to 900 | required | Race clock in seconds |
| `lang` | `vi`, `en` | `en` | Overlay language |
| `names` | `a\|b\|c` | none | Runner names; replaces `n` |
| `filter` | `linear` | nearest | Texture filter: `linear` instead of the default nearest, to compare how the pixel art looks |
| `cycles` | 1 to 50 | none | Runs that many races on one arena; each stops 2 s after it starts |
| `cam` | `A`, `B`, `C`, `D` | `B` | Camera option from `CAMERA_OPTIONS` in `src/arena/camera.ts`. A: the design spec's camera. B: A plus a 76 px minimum gap between characters (the default). C: 5% span. D: 4% span, other characters at 0.6x |
| `device` | text | none | Label stored in the perf result |

With a missing or out-of-range `n`, `seed` or `clock`, or a bad `lang`, the page prints the allowed ranges and starts nothing. At the end of a race, `window.__arenaPerf` holds `device`, `medianFps`, `low1Fps`, `longFrames`, `uploadLongFrames`, `peakTextureBytes`, `artBytes`, `popInFrames`, `finishPlaceholderFrames` and `heapBytes`, and the page shows them in the perf panel.

### Public API

Import only from `src/arena/index.ts`.

| Export | Use |
|---|---|
| `preloadArt(roleIds, onProgress?)` | Fetches each role's four strips as bytes. Returns `Promise<{ loaded, failed }>` and never rejects. A failed role is drawn with a faction-tinted placeholder character |
| `spriteUrl(roleId, anim)` | URL of `art/sprites/<id>/<anim>.webp`, with `anim` one of `idle`, `run`, `victory`, `defeat` |
| `createArena(parent, { game, roles, strings, lang, onEvents, onFinishShown })` | Mounts one arena per page and returns an `ArenaHandle`. Throws `ArenaError` with code `WEBGL_UNAVAILABLE` when WebGL cannot start |
| `handle.setStrings(strings, lang)` | Switches the overlay language |
| `handle.setActive(active)` | Pauses or resumes drawing. While inactive the arena still reads the snapshot and requests the strips it needs |
| `handle.controlsSlot` | Empty top-bar element for Stop race and the toggles |
| `handle.destroy()` | Removes the canvas, overlay, listeners and arena textures |
| `findRunners(query, participants, ranked?)` | Folds names and returns `{ kind: 'one', lane }`, `{ kind: 'many', lanes }` (at most 10) or `{ kind: 'none' }`. Pass `ranked` to order several matches by rank |
| `arenaStrings` | `{ vi, en }` string tables of the arena |

`onEvents` receives the non-empty result of each `advance` call. `onFinishShown` fires once per race, 1,500 ms after the `winner` event.

### Seam with WI-20261204-03

WI-03 imports from `src/arena/index.ts` and edits nothing under `src/arena/`, `src/styles/tokens.css` or `src/styles/fonts.css`.

| Owner | Item |
|---|---|
| WI-03 | `index.html` and `src/main.ts` (the app shell); registry loading; the portrait half of the asset manifest; Stop race and the toggles, mounted in `controlsSlot` |
| WI-03 | Every engine command except `advance` and `snapshot`: `confirmSetup`, `revealDone`, `startRace`, `stopRace`, `celebrationStarted`, `restart`, `newRace` |
| WI-02 | The frame loop: it calls `game.advance(performance.now())` while the state is `START_COUNTDOWN` or `RACING`, then `game.snapshot()` once per frame |
| WI-02 | `preloadArt`, `spriteUrl`, the placeholder set, `findRunners`, the arena strings, the design tokens and fonts |

WI-03 calls `preloadArt` at page load and `createArena` once.

### Measure on a phone

1. Serve the build and open the arena on the phone as in "Run locally" steps 4 and 5, adding `&device=PHONE_MODEL` to the URL.
2. Rotate the phone to landscape; the stage is 1280 x 720.
3. Read the perf panel when the race ends. Safari on iOS has no `performance.memory`, so `heapBytes` is empty there.
4. Compare with the launch checks: median at least 30 fps on the phone (55 fps and 1% low 45 fps on the reference desktop), peak texture bytes at most 64 MB, art at most 15 MB.

> **Note:** Label numbers from this Mac "Apple M4 Pro, not reference". As of the report of 2026-12-09 the reference phone is not measured; see `docs/delivery/WI-20261204-02/spike/task-3a-report.md`.

## Further reading

- [ADR-001: framework-free fixed-step race engine](docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md)
- [ADR-003: arena renderer, strips on demand](docs/architecture/adr/ADR-003-arena-renderer-strips-on-demand.md)
- [context-scan.md](docs/discovery/werewolf-chase/context-scan.md): verified tool versions
- [Solution Brief](docs/delivery/WI-20261204-01/solution-brief.md): acceptance criteria and assumptions. This README meets AC-DC-01 of WI-20261204-01 and AC-DC-01 of WI-20261204-02.
