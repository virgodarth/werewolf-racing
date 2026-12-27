# MA SÓI RACE

**Why:** The race needs one fair winner from up to 200 names, and a host needs a way to paste the names, deal the roles, run the race and go again without touching code.
**What:** This repository holds three parts:

- The race engine (WI-20261204-01).
- The arena that draws the race (WI-20261204-02). `arena.html` is its measuring harness.
- The app in Vietnamese and English that drives the engine (WI-20261204-03, rebuilt in WI-20261210-01) through the ten-step flow in "Race flow", from the Rules card to Final results, with Cancelled after a stop. It plays the host's picked music file with a mute button (see "Sound", WI-20261204-05, WI-20261221-01) and opens on the theme of the date: Christmas, New Year or Normal (see "Themes").

**Target:** `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm test:stat`, `pnpm build` and `pnpm e2e` exit 0 on a clean clone, and a push of `main` releases it (see "Release to the live site"). The phone is not yet measured (see "Measure on a phone").
**Not in scope:** The polish not yet built: further effects, and 360 px layouts (WI-20261204-05).

The engine turns 1 to 200 names, a role registry, a clock of 22 to 900 seconds and a seed into one winner, or into a stopped race with no winner. A role decides appearance only, never speed or odds. The 195-role roster "Ma Sói: The Grand Grimoire" is original and unofficial; the engine accepts any registry that passes validation.

## Setup

Requires Node `^22.12.0 || ^24.0.0 || >=26.0.0` and pnpm 12.10.0 (the `packageManager` field of `package.json`). `pnpm-lock.yaml` is the only lockfile.

```bash
pnpm install --frozen-lockfile
```

| Script | What it does |
|---|---|
| `pnpm typecheck` | Runs `tsc --noEmit` in strict mode |
| `pnpm test` | Runs the unit tests with Vitest |
| `pnpm test:stat` | Runs the statistical fairness checks (`vitest.stat.config.ts`) |
| `pnpm build` | Type-checks, then runs `vite build` (inputs: `index.html` and `arena.html`, relative `base`, output in `dist/`) |
| `pnpm e2e` | Builds, serves `dist/` on 127.0.0.1:4173 and runs the Playwright tests in the installed Chrome. A full run took about 27 minutes on the reference laptop (WI-20261204-03 FE run), 12 of them in the 20-cycle specs |

## Toolchain

| Tool | Version |
|---|---|
| typescript | 7.0.2 |
| vite | 8.4.1 |
| vitest | 5.1.2 |
| node (`engines`) | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 |
| phaser | 4.3.0 (arena renderer, `dependencies`) |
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
| `advance(nowMs)` | `FINISHED` when every runner has crossed or the clock reaches zero | Call every frame; simulates at most 300 steps per call. The first crossing emits `winner` and the race stays in `RACING`; `places` is emitted immediately before the `FINISHED` state event |
| `stopRace(nowMs)` | `SETUP` with a `stopped` event | Returns `[]` once a winner is recorded, including one recorded while it catches up to `nowMs` |
| `skipToResults(nowMs)` | `FINISHED` | Ends a race in `RACING` when at least min(3, runners) runners have crossed and not all have; returns `[]` otherwise (see "Race rules and timing") |
| `celebrationStarted()` | `WINNER_CELEBRATION` | |
| `restart(seed)` | `READY` | Same participants and roles, new seed |
| `newRace()` | `SETUP` | Keeps `lastSetup` |
| `snapshot()` | none | Read-only view: positions, `top10`, `remainingMs`, `winner`, `finishedCount`, `decidingPositions`, `places`, `rankings`, `lastRaceStopped` |

`validateRegistry(roles)` returns the registry errors (`RegistryError[]`, empty when valid) so the app can check the file at load.

```ts
import { createGame } from './src/engine';
import grimoire from './src/engine/__fixtures__/role-roster-195.json';

const game = createGame(grimoire.roles);

// One race: setup, reveal, start, then feed the clock until the race is FINISHED.
game.confirmSetup({ names: ['An', 'Binh', 'Chi'], clockSeconds: 60, seed: 12345 });
game.revealDone();
let now = 1000;
game.startRace(now);
while (game.snapshot().state !== 'FINISHED') {
  now += 16;
  game.advance(now);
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

The example runs as written in a Vitest test (checked 2026-12-11). The fixture is a test-only copy of the roster; the app loads the roster itself through `src/app/registry.ts`. `src/engine/testing.ts` is for tests only.

## Run locally

Requires the Setup prerequisites above. `pnpm e2e` also needs Google Chrome installed, because `playwright.config.ts` sets `channel: 'chrome'` and downloads no browser.

1. Install: `pnpm install --frozen-lockfile`.
2. Test: `pnpm test` for the unit tests, `pnpm e2e` for the Playwright tests (it builds and serves `dist/` itself on port 4173).
3. Develop: there is no `dev` script. Run `pnpm exec vite`, then open `http://localhost:5173/` for the app, or `http://localhost:5173/arena.html?n=200&seed=1&clock=60` for the arena harness.
4. Run the production build: `pnpm build`, then `pnpm exec vite preview --host`, and open `http://localhost:4173/` or `http://localhost:4173/arena.html?n=200&seed=1&clock=60`.
5. Open it on a phone: the `--host` flag in step 4 also serves the local network. Put the phone on the same Wi-Fi and open the Network address that `vite preview` prints, followed by `/arena.html?n=200&seed=1&clock=60`.

Without the query parameters, `arena.html` lists the allowed ranges and starts no race. Parameters are in the Harness table below.

## App

`index.html` and `src/main.ts` boot the app shell (`src/app/shell.ts`). The shell is plain TypeScript DOM and CSS tokens, with no framework ([ADR-004](docs/architecture/adr/ADR-004-host-screens-plain-dom-shell.md)). It fetches the roster `docs/discovery/werewolf-chase/role-roster-195.json`, checks it with `validateRegistry`, creates the game and the arena once, and shows Setup. After that the screen follows the engine state alone, and only the host's buttons send commands to the engine. The interface starts in Vietnamese; the VI and EN buttons switch it in place. Nothing is stored: a reload returns to an empty Setup.

| Screen | Engine states |
|---|---|
| Rules, Setup | `SETUP` |
| Reveal | `ROLE_SHUFFLING`, `CHARACTER_REVEAL` |
| Start line | `READY` |
| Countdown | `START_COUNTDOWN` |
| Racing, Finishing | `RACING`, `FINISHED` |
| Verification, Podium, Final results | `WINNER_CELEBRATION` |

The host's buttons and their effects are in "Race flow"; the rules the engine applies are in "Race rules and timing". Setup takes 1 to 200 names, one per line, and a clock preset (30, 60, 90, 120, 180 or 300 s, or **Marathon**, which is 600 s; default 60). Duplicate names, names over 40 characters and a bad clock are listed with their lines, and **Chia vai** / **Deal the roles** stays disabled until they are fixed.

Every role shows the labelled placeholder portrait until Virgo's card files arrive, so the "Hình tạm" (placeholder) badge shows on every Reveal. Fullscreen shows as unavailable where `document.fullscreenEnabled` is false. The sound button is described in "Sound".

### Debug seed

Add `?seed=` and a whole number from 0 to 4294967295 to the page address, for example `http://localhost:4173/?seed=12345`. The number seeds the first deal. Every later deal (Race again, or a new deal after New race or Stop race) uses `nextSeed` of the last seed. With the same names, clock and seed, the roles and the winner repeat. Without `?seed=`, each seed comes from `crypto.getRandomValues`. A value that is not digits, or is out of range, is ignored with one `console.warn`.

### Themes

Setup has a theme picker, "Chủ đề" (EN "Theme"), with "Thường" / "Normal", "Giáng Sinh" / "Christmas" and "Chúc Mừng Năm Mới" / "Happy New Year". Normal is the plain look: the sprites in `public/art/sprites/`, the scenery under "The race as a journey" and a plain [victory stand](#victory-stands) on the Podium. A theme changes appearance only, never places, times or the winner.

The date picks the theme that Setup opens on. `pickDefault` in `src/styles/themes.ts` reads each theme's `windows`, and the app reads the browser's local date once, at page load. A page left open over midnight keeps its theme.

| Local date | Opens on |
|---|---|
| 1 to 26 December | Christmas |
| 27 December to 20 February 2027 (Rằm tháng Giêng) | New Year |
| Any other day | Normal |

The end of the New Year window comes from the `SEASONS` rows in `themes.ts`. A season with no row ends on 1 January, so add the 2027-28 row before December 2027. The host picks another theme on Setup only. The pick holds for the session, "Race again" keeps it, and a reload returns to the date's theme. Nothing is stored or put in the address.

A role with no theme set, or with a strip that fails to load, races in its normal look, and the browser console says which.

> **Warning:** A push of `main` to GitHub releases to the live site, with every theme and change on `main`. See [Release to the live site](#release-to-the-live-site).

#### Christmas

| What changes under Christmas | Source |
|---|---|
| Runners wear an outfit (75 roles) or a Santa hat (120 roles), also in the find list and on the podium | `public/art/themes/christmas/` |
| Snowy settings under a night sky, stars, trees, string lights, a dressed finish arch and falling snow | code-drawn, no image files |
| Name tags and mark chips get a thin rim | `tagRim` |
| The 8 parts below | `parts` |

Christmas has 8 parts, each with its own switch, plus its [victory stand](#victory-stands). Normal has none of the 8 on ([ADR-012](docs/architecture/adr/ADR-012-christmas-parts-as-theme-switches-sleigh-on-race-clock.md)).

| Part | What it draws |
|---|---|
| `sleigh` | Santa in his sleigh with four reindeer, crossing the sky during the race. A pass lasts 8 s: the first starts at 6 s, then one every 24 s (every 12 s on a clock of 30 s or less). With "reduce motion" on, the sleigh stands still for the whole race |
| `eveSky` | A full moon, one bright star and lit windows in the buildings |
| `greeting` | "Merry Christmas" / "Giáng Sinh an lành" on track banners at 25% and 75% and at the finish arch, and under the title on Setup, Podium and Final results |
| `props` | Reindeer, snowmen and bell posts at the fence, presents and candy canes in the foreground, and a big tree by the finish arch |
| `setupDecor` | A small night village with a moon in the Setup header |
| `podiumDecor` | A night village at the bottom right of the podium |
| `resultsDecor` | A night village at the bottom right of Final results |
| `wording` | Christmas words on Setup, Podium and Final results. Setup title: "Christmas race setup" / "Thiết lập cuộc đua Giáng Sinh". Podium title: "Christmas podium" / "Bục trao giải Giáng Sinh". Buttons: "Deal the Christmas roles" / "Chia vai Giáng Sinh", "Race again for Christmas" / "Đua lại mừng Giáng Sinh", "New Christmas race" / "Cuộc đua Giáng Sinh mới" |

To switch one part off:

1. In the `CHRISTMAS` entry of `src/styles/themes.ts`, set its key in `parts` to `false`.
2. In [the suite gate record](docs/delivery/WI-20261223-01/suite-gate.md), change that part's status from `approved` to `not approved`. `themes.test.ts` (AC-FE-22) fails only when a part marked `not approved` is still on. It does not catch a part set to `false` while its row still says `approved`.
3. For `sleigh` or `wording`, update the tests that expect the part on:
   - `sleigh`: in `src/styles/themes.test.ts`, the test "AC-FE-02 (A-614): ?parts=-key switches listed parts off on a copy; it never switches one on". Change `expect(xmas.parts.sleigh).toBe(true)` to `toBe(false)`.
   - `wording`: in `src/app/shell.test.ts`, the tests "AC-FE-15: under a theme with wording on, exactly the 5 keys change, in the interface language; final and field labels stay" and "AC-FE-15: only setup, podium and results are dressed; the arena, Reveal and Cancelled keep Normal words". In their `describe` block, replace `const xmas = themeById('christmas')!;` with `const on = themeById('christmas')!;` and `const xmas = { ...on, parts: { ...on.parts, wording: true } };`.
4. Run `pnpm test` and `pnpm build`, then [release](#release-to-the-live-site).

To hide the whole look on the day of an event, pick Normal on Setup. To try a build with parts off and no edit, add `?parts=-sleigh,-props` to the address; it can only switch parts off.

With "reduce motion" on, the snow stands still; stars and lights never blink.

#### New Year

New Year is a Tết market race ([ADR-013](docs/architecture/adr/ADR-013-new-year-theme-date-windows-baked-extras-two-merges.md), [ADR-015](docs/architecture/adr/ADR-015-new-year-painted-layers-decoded-ahead-animations-as-pure-parts.md)).

| What changes under New Year | Source |
|---|---|
| Every role keeps its own body and clothes and adds Tết items. 15 leaders ride a lân or a kiệu, and 21 roles carry an aura | `public/art/themes/newyear/<id>/`, listed in `index.json` |
| A listed role plays a `celebrate` clip on the podium | `celebrate.json` and `<id>/celebrate.webp` |
| Painted market layers, a Tết track colour, five setting names and a lower horizon that gives the runners more track | `bg/`, `themes.ts`, `src/arena/layers.ts` |
| Moving decoration, lion dance, finish burst and fireworks | `anim/`, code-drawn parts in `src/arena/market.ts` |
| Night, sky passes, props, a finale, background scenes, glass panels and drawn stands | [The Tết suite](#the-tết-suite) |
| Gold ornaments on the race panel, banner and Top 10, and the greeting "Happy New Year" / "Chúc Mừng Năm Mới" | `ornament` and `greeting` in the theme entry |

**Only S1 (Chợ Tết) is painted.** S2 to S5 reuse its layers under their own names until their art is drawn, planned for February.

##### Layers and manifests

| File under `public/art/themes/newyear/` | What it does |
|---|---|
| `bg/index.json` | Lists the approved settings. It holds `["s1"]` |
| `bg/<setting>/` | `anchors.json` and the layer WebP files: `far-sky`, `far-roofs`, `mid`, `fence` and `near` for S1 and S5, and one `far` in place of the two far files for S2 to S4 |
| `anim/parts.json` | Names the animation sheets of each moving part |
| `index.json`, `celebrate.json` | Role ids with a theme set, and with a `celebrate` clip |

The loader (`src/arena/layers.ts`) fetches the listed files behind Setup and decodes them off the main thread. It keeps S1, the current setting and the next one decoded. A setting that is unlisted, fails or is not decoded in time shows the S1 layers. Without S1, the race shows the Normal scenery with the New Year track.

##### Animation switches and `cutStep`

The `parts` of the `NEW_YEAR` entry in `src/styles/themes.ts` hold one switch per animation.

| Switch | Draws | Ships |
|---|---|---|
| `crowd`, `lanterns`, `petals`, `sunClouds` | Cheering crowd, swaying lanterns, falling petals, sun and clouds | on |
| `lionDance` | A lion dance that passes behind the fence. The first pass starts at 8 s, then one every 40 s | on |
| `uiIn`, `finishBurst`, `fireworks` | Race panel and banner animate in; burst at the first finish; fireworks in the last setting | on |
| `sparkles`, `branches`, `awnings` | Sparkles, swaying branches, moving awnings | built, off |

[The background gate record](docs/delivery/WI-20261223-02/background-gate.md) holds the same states, and `themes.test.ts` fails when the two differ. To switch an animation on or off:

1. Set its key in `parts`.
2. Change its status in the gate record; an off part is `off`. `approved` needs Virgo's words, quoted in `handoff.md` under a heading that starts `### WI-20261223-02 background gate`.
3. Update the tests that expect the shipped state. Turning `sparkles` on fails `src/styles/themes.test.ts` (the `forcedOn` test) and `src/arena/layer-draw.test.ts`.
4. Run `pnpm test` and `pnpm build`, then [release](#release-to-the-live-site).

`cutStep` sheds drawing work when the frame rate is low. Each step includes the steps below it and acts only on parts that are on.

| Step | Effect |
|---|---|
| 1 to 3 | Sparkles off, branches upright, awnings still |
| 4, 5 | Sun and clouds still, half the petals |
| 6, 7 | Petals off, crowd still |
| 8 to 11 | Lion dance off, lanterns upright, fireworks off, no animate-in |

The value is `0`, and step 12 is not built. Write the same number in the gate record's "Cut step applied" line. A step needs a row in [the gate record](docs/delivery/WI-20261223-02/background-gate.md), which shows the row formats, only if the part it acts on is switched on. It needs exactly one row, naming the switch that step cuts. Step 4 or 5 needs a `report` row that names a frame-rate or cost report in that folder's `perf/`, or an `approved` row. Every other step needs an `approved` row with Virgo's words, quoted from a `handoff.md` section whose heading names that cut step. Then run `pnpm test` and [release](#release-to-the-live-site).

To try parts off without an edit, add `?parts=-crowd,-lionDance` to the address. On `arena.html`, `theme=newyear&force=1` switches every part on, and `still=1` and `phasestep=1` hold the scene for tests.

##### The Tết suite

WI-20261224-01 adds these to New Year. Each has its own switch in the `parts` of the `NEW_YEAR` entry.

| Switch | What it adds |
|---|---|
| `skyTint` | Dusk that comes in over the first 20% of the course |
| `nightRace` | The "Night race" / "Đua đêm" switch on Setup, which adds night after the dusk |
| `fireworksAll` | Fireworks from 5% of the course |
| `finale` | A 4 s finale from the first finisher. The race screen stays until it ends, unless the host presses **Xem kết quả** / **Skip to results** |
| `skyPass` | A dragon, paper lanterns and kites crossing the sky at set times of the race clock. On a 30 s clock the dragon flies from 0 to 8 s |
| `tetProps` | Cake stalls, flowers, a drum, câu đối, unlit firecracker strings and extra mai and đào trees along the track |
| `petalsMore` | More falling petals |
| `screenBackground` | A drawn scene behind Rules, Podium, Final results and Cancelled: `street`, `porch` or `river` |
| `sceneMotion` | The lanterns, petals, water and clouds of those scenes move |
| `screenFireworks` | Looping fireworks on the Podium, and on Final results except in the `porch` scene |
| `glassPanels` | See-through panels with white text over the scenes. Solid under reduced transparency, higher contrast, forced colours or without blend support |
| `victoryStand` | A drawn [victory stand](#victory-stands) in place of the three blocks |
| `setupDecor`, `podiumDecor`, `resultsDecor` | Tết décor on those three screens |
| `wording` | Five Tết labels: the Setup and Podium titles and the deal, race again and new race buttons |

`fireworksAll` and `nightRace` need `skyTint`. `glassPanels` and `sceneMotion` need `screenBackground`.

**Night race.** With the switch on, dusk turns to night and the track darkens: the change starts at 40% of the course (28% on a 30 s clock) and is full by 60%. With it off, the race stays at dusk. It is off at page load, holds for the session, is set on Setup only and is never stored.

**Random scene and stand.** The app picks a scene and a stand separately when it opens, then again for each "Race again" and "New race", never the same one twice in a row. All screens of one race show the same pair. The pick uses `crypto.getRandomValues`, not the race seed, and changes no result.

##### Switch a suite part off after release

1. In the `NEW_YEAR` entry of `src/styles/themes.ts`, set its key in `parts` to `false`.
2. In [the suite gate record](docs/delivery/WI-20261224-01/suite-gate.md), set that part's status to `not approved`. Once the record's status is `closed`, `themes.test.ts` fails when a part that is on has no approved row with Virgo's words.
3. Run `pnpm test`, and change each test that fails to expect the part off:

   | Switch | Unit tests that fail with it off |
   |---|---|
   | `fireworksAll` | `src/arena/scenery-draw.test.ts` |
   | `screenFireworks`, `glassPanels`, `sceneMotion` | `src/app/screens/backdrop.test.ts` |
   | `screenBackground`, `victoryStand` | `backdrop.test.ts` and `src/app/scene.test.ts` |
   | The other ten | none |

4. Run `pnpm build` and `pnpm e2e`, then [release](#release-to-the-live-site).

To remove one stand, delete its line from `stands` in the theme entry and set its row under "Victory stands" in the gate record to `not approved`. A theme with an empty list shows the three blocks. With one New Year stand removed, tests in `scene.test.ts` and `themes.test.ts` fail, so change them too.

##### Test addresses

Add these to the app's address. They store nothing.

| Parameter | Values | Effect |
|---|---|---|
| `scene` | `street`, `porch`, `river` | Holds that scene |
| `stand` | `lacquer`, `banhchung`, `dinh` (New Year), `porch` (Christmas), `plain` (Normal) | Holds that stand |
| `parts` | `-name,-name` | Switches the named parts off. It never switches one on |

For example, `http://localhost:5173/?scene=river&stand=dinh&parts=-sceneMotion`, then pick Happy New Year on Setup if the date opens another theme.

##### Still scenery switch

Under New Year, "Still scenery" / "Cảnh tĩnh" shows in the race's top bar and on the Rules, Podium, Final results and Cancelled screens that have something to hold still. While it is on, the decoration stands still and the race runs on. On the Podium it also stops the confetti and the runners' poses. It lasts for the session. With "reduce motion" on, it shows on and disabled.

##### Setup notices

Both notices appear under the theme row, and a new pick clears them. The app tries each file again after 2 s before it shows one.

| Notice | Cause | What the host can do |
|---|---|---|
| "Theme pictures could not load: runners show their normal look." (Christmas too) | The theme's `index.json` failed | Press "Try again" / "Thử lại" |
| "Some New Year scenery could not load: a simpler scene shows instead." | A file under `bg/` or `anim/` failed | Race anyway, or reload the page |

A missing or bad `celebrate.json` shows no notice: the podium plays `victory`. A suite picture that fails shows none either: the scene gives way to plain dark blue, the stand to the three blocks, and any other part is left out.

##### Add a setting

> **Warning:** Do not list a second painted setting in `bg/index.json` yet. The blend between two different sets of layers is not fixed, so fix it first. That fix is a code change.

1. Draw the setting's layers and `anchors.json`, as in [Theme sets](art/README.md#new-year-layers-and-animation-sheets).
2. Get Virgo's approval, including a letter-by-letter check of any painted text.
3. Put the files in `public/art/themes/newyear/bg/<setting>/` and add the setting to `bg/index.json`.
4. Set its row in the gate record to `approved`, with Virgo's words quoted in `handoff.md` under a heading that starts `### WI-20261223-02 background gate`.
5. Run `pnpm test` and `pnpm e2e`, then [release](#release-to-the-live-site).

##### Turn something off

| To remove | Do this |
|---|---|
| One role's New Year look | Delete its folder and remove its id from `index.json`. In `art/themes/newyear/gates.md`, move the id from "Approved ids" to "Dropped ids" in every row that lists it, `celebrate` rows included. Then regenerate `celebrate.json` and run the checks, as in [Theme sets](art/README.md#celebrate-and-celebratejson) |
| Every painted layer | Set `bg/index.json` to `[]` |
| New Year as the date default | Set `windows: []` on `NEW_YEAR` and update the tests, as in [Change the default](#change-the-default); the host can still pick it |

After any row, run `pnpm test` and `pnpm build`, then [release](#release-to-the-live-site).

On the day of an event, pick Normal on Setup: it needs no release. The New Year code also changes the sprite loader and the scenery drawing that Normal uses, so a defect that shows under Normal needs a revert and a new release.

#### Victory stands

The Podium shows a drawn stand under every theme: a plain one under Normal, a snowy log porch under Christmas and one of three under New Year. Places, names, roles and times are those of the blocks, and all three runners celebrate. Under Normal and Christmas second and third stop after 5 s; under New Year all three loop until "Still scenery" or "reduce motion" stops them. `victoryStand` is each theme's switch. Off, or with a picture that fails to load, the Podium shows the three blocks. The pictures are in `stands/` under the theme's folder (`public/art/sprites/stands/` for Normal); see [how they are drawn](art/README.md#tết-suite-pictures).

#### Add a theme

`src/styles/themes.ts` holds the list, and the picker is built from it ([ADR-011](docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md)).

1. Add a `Theme` entry to `THEMES` with every field of the `Theme` interface. A theme without image scenery sets `ornament`, `locNames`, `sceneryNotice` and `suite` to `null`, `cutStep`, `suiteCut` and `screenCut` to `0`, and `scenes` and `stands` to `[]`. Use no `#FFD23F`, which marks active and selected items.
2. Put the gated sets and their `index.json` in `public/art/themes/ID/`, as in ["Theme sets"](art/README.md#theme-sets). `index.json` must exist, even as `[]`: without it Setup shows a "could not load" notice.
3. Record the approvals. Every part, landscape switch and stand that is on needs one row in `art/themes/ID/parts-gate.md` (`| Part | Switch | Status | Quote |`, a stand as `ID/<stand>`), with status `approved` and Virgo's words, which must also stand between double quotes in `docs/discovery/werewolf-chase/handoff.md`.
4. Update the lists in `src/styles/themes.test.ts`, `src/app/options.test.ts` and `e2e/app-setup.spec.ts`.
5. Run `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e`.

The tests check every theme in the list. `src/styles/theme-rules.test.ts` names a colour too close to `#FFD23F`, a switch without the data it needs, a missing file and a part without approval. `src/arena/journey-contrast.test.ts` checks the name tags. `e2e/theme-every.spec.ts` runs a whole race, a switch to another theme, a fairness race and a Podium flash scan. The [new theme checklist](docs/new-theme-checklist.md) covers design, art and release.

The existing decorations are reused by switching them on and picking their colours. A new kind of decoration needs code.

#### Change the default

To open on Normal every day, set `windows: []` on `CHRISTMAS` and `NEW_YEAR`. Update the tests that expect a date's theme (`src/styles/themes.test.ts`, `src/app/options.test.ts`, `e2e/theme-newyear.spec.ts`), then run `pnpm test` and `pnpm e2e`, and [release](#release-to-the-live-site). The e2e helper `openApp` pins the date, so the specs do not depend on the day you run them.

## Sound

The only sound in the game is the `.mp3` file that the host picks in the "Race music" dropdown ("Nhạc cuộc đua" in Vietnamese). The app makes no other sound: no countdown ticks, horn, crowd, chimes or fanfare. Each event keeps its visible twin on screen (the digit, "Đang diễn ra", the winner card, "Đã về đích n / N"), so a muted room misses nothing. Sound never changes the race: the audio code in `src/app/audio/` reads the screen state and sends no command to the engine, so places, crossing times and the winner are the same with sound on, off, toggled, with any track and when a file fails to load ([ADR-010](docs/architecture/adr/ADR-010-race-sound-only-picked-mp3.md)).

### Race music

The dropdown lists one track for each `.mp3` in `public/music/`, in the order the build prints them: "North Pole GP" first, then the others by label. The first track is selected at every page load. With the folder as shipped it lists "North Pole GP", "Nastelbom Jingle Bells 647253", "Werewolf Howl" and "Werewolf Start". The tracks are Virgo's own files, which he made, commissioned or holds the licence for. Each label comes from its file name, so "Nastelbom Jingle Bells 647253" keeps the source's name from its file name.

- The default track's file is fetched once when the page opens, with a plain GET, and decoded in the browser after the first tap. A track you pick later is fetched when you pick it. The setup screen shows "Loading music…" meanwhile, and Start stays enabled.
- The music starts at GO and plays on through the final stretch, Verification, the podium and the results. It stops only on a confirmed stop, "Race again" or "New race", and fades out within 200 ms.
- If the file is not ready at GO, the race starts on time without it and the music joins when the file is ready.
- If the file fails to load or decode, or the browser has no `AudioContext`, the race runs in silence and the setup screen shows "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." ("Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại." in Vietnamese). Reload the page, or pick another track and then this one again, to retry.
- The pick lasts for the session. It holds for every race until you reload the page, which starts at the first track again. "Race again" keeps it. "New race" returns to setup, where the dropdown is open again. It is locked while a race runs, and a pick takes effect at the next GO.
- The cue log records the track ID on each music start.


### Adding race music

Every `.mp3` you copy into `public/music/` becomes a track in the dropdown. No code change is needed.

1. Copy the file into `public/music/`. Its name is its label: drop `.mp3`, turn each `-` and `_` into a space and capitalise each word, so `wolf-run.mp3` shows as "Wolf Run". A label over 40 characters shows its first 39 followed by "…".
2. Run `pnpm build`. The build prints one line per file track, `music: <label> · <file> · <bytes> B`. Check that each file you added appears with the size you expect.
3. Commit the file, then [release](#release-to-the-live-site).

Before you add a file, make sure you made it, commissioned it or hold its licence. Every `.mp3` in that folder ships in the public web game.

Rules the build applies:

- An empty folder stops the build: the game needs at least one `.mp3`.
- Only `.mp3` files directly in `public/music/` are listed, in any letter case. Other files, subfolders and names starting with `.` are ignored.
- A file over 4 MiB (4,194,304 bytes) stops the build, and the message names the file.
- Two files with the same ID, or with the same label ignoring case, stop the build, and the message names both. A file named like `north-pole-gp.mp3` with different letter case or spacing, such as `North Pole GP.mp3`, stops the build too.
- A name with accents ships under an ASCII name: `Sói Chạy Đêm.mp3` is fetched as `soi-chay-dem.mp3`, and its label keeps the accents. A name with no Latin letter or digit, such as `日本.mp3`, stops the build, so rename it.
- Every file track plays at one fixed gain of −8 dB. The race is the same with any track: places, crossing times and the winner do not change.

The track list is fixed when the app is built. A file you add or remove changes the dropdown only after the next build and deploy. If the dev server (`pnpm exec vite`) is running, restart it after adding a file. A page still open from the old deploy shows the failure message of "Sound" if its file is gone.

### First-tap unlock

Browsers block audio until the page gets a gesture. The app listens for the first pointer or key press, creates the audio context then and loads the audio code. If GO comes before that tap, the music starts after the tap, once the file is decoded. Sound is on at load and no screen shows a "locked" state.

A hidden tab suspends the sound. When you show the tab again, the music resumes if the race screens still call for it, and nothing is replayed or stopped.

### Mute

The speaker button in the top bar toggles between muted and unmuted, and the sound changes within 100 ms. It shows a speaker with waves when sound is on and a speaker with a cross when it is off, and sets `aria-pressed`. The state lives in memory only: a reload starts with sound on. There is no volume control. Muting does not stop the default file's download.

### The files ship as approved

The build holds only the audio files in `public/music/`, each one approved by Virgo under R-024 (see [Adding race music](#adding-race-music)). It holds no stock sounds and no sound made in code.

### Render the levels with `audio.html`

`audio.html` is a build input beside `arena.html`. It renders each file track alone through the real mixer at the fixed gain and prints peak and RMS levels in dBFS. Run `pnpm exec vite`, open `http://localhost:5173/audio.html`, and wait for the status "Rendered". The JSON on the page, also in `window.__audioLevels`, holds the levels. The limits are a master peak of at most -1 dBFS and no click at the loop seam. North Pole GP keeps a bed RMS between -24 and -18 dBFS, and the other files report theirs. `pnpm exec playwright test e2e/audio-levels.spec.ts` checks them.

### Check the frame rate with sound on

`PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts` runs three 200-runner races of 60 s at 1920x1080 with sound on, in headed Chrome with the GPU. It needs Google Chrome and is meant for the reference MacBook Pro M4 Pro; `pnpm e2e` skips it without `PERF=1`. It writes `docs/delivery/WI-20261204-05/spike/frame-rate-sound.md` with the median and 1% low frame rate and a line `NFR-01: PASS` or `FAIL`.

### Read the cue log

`window.__audioLog` lists every music start, cut and drop (cue C4, the only cue left), with the reason and times only, and `window.__audioState` holds the current state. Both are read-only, hold no names or roles, and exist in every build.

## Release to the live site

A push of `main` to GitHub releases to the live site, https://werewolf-racing.vercel.app. Vercel builds it: on 2026-12-25 GitHub showed a completed Vercel deployment for `main` commit `d994fbf3`, and the site answered from Vercel. No file in this repository configures that release. Before you push, run `pnpm test` and `pnpm build` on the commit you push.

## Deploy the production build to GitHub Pages

This is the older manual route. Whether it is still used is Virgo's to confirm.

The build uses a relative `base`, so `dist/` runs under the project path `/werewolf-racing/`. The procedure creates no workflow file, pushes only to `gh-pages` and never forces a push. These steps are Virgo's own: nothing in the repository pushes or deploys.

Preconditions:

- The GitHub repository `werewolf-racing` exists and `origin` points to it (`git remote -v`).
- Virgo has read `pnpm-lock.yaml` (follow-up FU-02 of the WI-20261204-03 Brief) before the first deployment.
- The working tree is the commit you mean to ship, and Node and pnpm 12.10.0 are installed.

First deployment:

```bash
pnpm install --frozen-lockfile && pnpm build
git worktree add --orphan -b gh-pages ../werewolf-racing-pages
rsync -a --delete --exclude .git dist/ ../werewolf-racing-pages/
cd ../werewolf-racing-pages
git add -A && git commit -m "Deploy build"
git push -u origin gh-pages
cd ../werewolf-racing && git worktree remove ../werewolf-racing-pages
```

Then, in the repository on GitHub, open Settings, Pages, set the source to "Deploy from a branch" and choose `gh-pages` with the `/ (root)` folder. The site is served at `https://<owner>.github.io/werewolf-racing/`, where `<owner>` is the account that owns the repository. `dist/.nojekyll` comes from `public/.nojekyll`, so Pages serves every file as built.

Later deployments reuse the branch:

```bash
pnpm install --frozen-lockfile && pnpm build
git worktree add ../werewolf-racing-pages gh-pages
rsync -a --delete --exclude .git dist/ ../werewolf-racing-pages/
cd ../werewolf-racing-pages
git add -A && git commit -m "Deploy build"
git push origin gh-pages
cd ../werewolf-racing && git worktree remove ../werewolf-racing-pages
```

If `git push` is rejected, run `git pull --rebase origin gh-pages` in the worktree and push again. Do not force the push.

Roll back by pushing the previous build as a new commit:

```bash
git worktree add ../werewolf-racing-pages gh-pages
cd ../werewolf-racing-pages
git revert --no-edit HEAD
git push origin gh-pages
cd ../werewolf-racing && git worktree remove ../werewolf-racing-pages
```

Pages takes a few minutes (an estimate) to serve the new commit. Before the first event, run one rehearsal race with real names on the event screen. The launch checks (host actions from paste to racing, Race again and Stop race timing, download size, `popInFrames`) are in "Risk and rollout" of the [WI-20261204-03 Brief](docs/delivery/WI-20261204-03/solution-brief.md).

## Arena

The arena draws a race for up to 200 runners: the leading pack as characters, every runner on a course strip, the clock, the top 10 and a find field. It reads the engine through `advance` and `snapshot` only: the engine stays the one place that decides the race. Design: [ADR-003](docs/architecture/adr/ADR-003-arena-renderer-strips-on-demand.md) (role strips become textures on demand, at most 48 resident).

### Harness

`arena.html` is the Task 3.a measuring harness. It stays deployed next to the app (Virgo, 2026-12-09), and the app shell does not use it. It builds a game from `docs/discovery/werewolf-chase/role-roster-195.json`, preloads the art, starts the race and records frame times. It reads its own query parameters, takes no data entry and sends nothing anywhere.

Start it as in "Run locally", with the query parameters below.

| Parameter | Values | Default | Effect |
|---|---|---|---|
| `n` | 1 to 200 | required | Number of runners, named `Người chạy 001` onward (five have 40-character names) |
| `seed` | 0 to 4294967295 | required | Engine seed |
| `clock` | 30, 60, 90, 120, 180, 300, 600 | required | Race clock in seconds (the presets) |
| `lang` | `vi`, `en` | `en` | Overlay language |
| `names` | `a\|b\|c` | none | Runner names; replaces `n` |
| `cycles` | 1 to 50 | none | Runs that many races on one arena; each stops 2 s after it reaches RACING |
| `freeze` | `1` | off | Hands the arena deep-frozen snapshots, so any write to one throws (a check that the arena never writes to engine data) |
| `device` | text | none | Label stored in the perf result |
| `theme` | a theme id | `normal` | Draws the race in that theme. For tests; the app has no such parameter |
| `force` | `1` | off | Switches every animation part of the theme on |
| `only`, `off` | part names, comma-separated | none | Keeps only the named parts on, or switches them off |
| `night` | `1` | off | Turns Night race on |
| `still`, `phasestep` | `1` | off | Holds the scenery still, or lets a test set its phase |

With a missing or out-of-range `n`, `seed` or `clock`, or a bad `lang`, the page prints the allowed ranges and starts nothing. At the end of a race, `window.__arenaPerf` holds `device`, `medianFps`, `low1Fps`, `longFrames`, `uploadLongFrames`, `peakTextureBytes`, `artBytes`, `popInFrames`, `finishPlaceholderFrames` and `heapBytes`, and the page shows them in the perf panel.

### Public API

Import only from `src/arena/index.ts`.

| Export | Use |
|---|---|
| `preloadArt(roleIds, onProgress?)` | Fetches each role's four strips, from the current theme, as bytes. Returns `Promise<{ loaded, failed }>` and never rejects. A failed role is drawn with a faction-tinted placeholder character |
| `setArtTheme(theme)` | Picks the theme whose strips load next and clears the loaded ones. Call `preloadArt` again after it |
| `handle.setTheme(theme)` | Draws the scenery in the theme from the next frame and drops the role textures |
| `spriteUrl(roleId, anim)` | URL of `<folder>/<id>/<anim>.webp`, where `<folder>` is the one the role's strips came from (`art/sprites` or `art/themes/<theme>`), with `anim` one of `idle`, `run`, `victory`, `defeat` |
| `createArena(parent, { game, roles, strings, lang, onEvents, onFinishShown })` | Mounts one arena per page and returns an `ArenaHandle`. Throws `ArenaError` with code `WEBGL_UNAVAILABLE` when WebGL cannot start |
| `handle.setStrings(strings, lang)` | Switches the overlay language |
| `handle.setNight(on)` | Turns Night race on or off. It draws only while the theme's `nightRace` is on |
| `handle.setActive(active)` | Pauses or resumes drawing. While inactive the arena still reads the snapshot and requests the strips it needs |
| `handle.controlsSlot` | Empty top-bar element for Stop race and the toggles |
| `handle.destroy()` | Removes the canvas, overlay, listeners and arena textures |
| `findRunners(query, participants, ranked?)` | Folds names and returns `{ kind: 'one', lane }`, `{ kind: 'many', lanes }` (at most 10) or `{ kind: 'none' }`. Pass `ranked` to order several matches by rank |
| `arenaStrings` | `{ vi, en }` string tables of the arena |

`onEvents` receives the non-empty result of each `advance` call. `onFinishShown` fires once per race, 1,500 ms after the state is first `FINISHED`, or when a finale that is still running ends.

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

> **Note:** Virgo named this Mac the reference laptop on 2026-12-09, so label its runs "Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro". No iPhone was available, so the phone is not measured. See the Device paragraph of `docs/delivery/WI-20261204-02/spike/task-3a-report.md`.

## Race rules and timing

The race keeps running after the first runner crosses the finish line. The clock is a countdown to T, the clock you chose, and pacing aims the first crossing at 90% of it.

- **Run-on.** The first crossing is the winner, and the race stays in `RACING`. Crossed runners keep moving, every later crossing is timed, and the engine enters `FINISHED` when every runner has crossed or the clock reaches zero, whichever comes first. A runner who has not crossed then is DNF ("Chưa về đích").
- **Three places.** Places 1 to 3 go to the first three crossings in time order. An exact tie on time breaks by a seeded draw. With one or two runners there are as many places as runners.
- **Random fill only at zero.** A place is picked at random only when the clock reaches zero before a crossing won it. With no crossing, place 1 is a uniform pick from all runners. Each place still open is a uniform pick from the runners not yet placed. The seed makes the picks repeatable. Role, name and lane never change anyone's chance.
- **Pacing to 90%.** One base speed, derived only from the clock and the runner count, scales every runner. The median first crossing lands at 90% of the clock. Setup shows the window as 85% to 95% of the clock in whole seconds: 51 to 57 s at the 60 s preset. The host has no control over pacing. The engine accepts any clock from 22 to 900 s; Setup offers the seven presets only: 30, 60, 90, 120, 180 and 300 s, and Marathon (600 s).
- **Same speed at every clock.** Runners cross the screen at the 180 s speed whichever preset is picked, so the course looks longer in a long race and shorter in a short one. Only the camera does this: the narrowest and widest share of the track in view scale by 180 divided by the clock, and at 300 and 600 s the fit to the top 10 scales too. The engine's own track has the same length at every clock. The match holds until the leader is at 85% of the course; the last 15% is not matched. The referee still after the race never uses narrower view limits than at 180 s, so a long clock does not push places 1 to 3 out of the picture. In a long race with few runners, some of the top 10 can be outside the view. Design: [ADR-014](docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md).
- **Skip to results.** Offered once the three places are decided by crossings and at least one runner is still running. The engine simulates to the press time, ends the race, marks the runners who have not crossed as DNF and changes no place or time. It draws no randomness.
- **Restart countdown.** Available during the 3-2-1 countdown only. It returns to the start line with the same names, roles and seed. After GO it is withdrawn.
- **Stop race.** Offered until a winner is recorded. After that the race cannot be stopped, and a stop confirmed in the frame of the first crossing is discarded.

The roster is original and unofficial. A role decides appearance only. The results are this app's record of one race.

## Race flow

Ten steps lead the host from the Rules card to Final results. Flow states sit over the engine states: `src/app/flow.ts` derives them and sends no command. Rules for Skip, Restart countdown and Stop race are in "Race rules and timing". The Christmas and New Year themes word some buttons on Setup, Podium and Final results differently; see "Themes".

1. **Rules**: three statements. **Tiếp tục** / **Continue** moves on. A load always shows it.
2. **Setup**: names and clock preset as under "App". **Chia vai** / **Deal the roles** moves on.
3. **Reveal**: the role cards flip, and the host can find a name. **Ra vạch xuất phát** / **To the start line** moves on.
4. **Start line**: ten names without ranks, and find works. **Bắt đầu đua** / **Start the race** begins the countdown. **Cuộc đua mới** / **New race** returns to the Rules card, or to Setup when the Rules card is switched off, with names and clock kept.
5. **Countdown**: 3-2-1, with **Đếm lại** / **Restart countdown** and **Dừng đua** / **Stop race**.
6. **Racing**: the camera follows the leader, or a found runner for 3 s. Name tags, the progress bar and the top 10 list are live. Lead changes are announced until a winner is recorded. The final stretch ("Nước rút") is a phase of this step: it starts once, when no winner is recorded and the time left is at most 10% of the clock plus 10 s, and it changes no movement. The camera tightens in the final stretch once the leader is at 85% of the course.
7. **Finishing**: the first crossing shows the winner card and "finished n / N", and **Xem kết quả** / **Skip to results** appears when allowed. When nobody crosses before zero there is no winner card or count.
8. **Verification** ("Trọng tài kiểm tra"): 2.5 s. For a finish, a still of the positions at the deciding step with the crossing time to 0.01 s. For a random pick, the statement that the place was picked at random with an equal chance.
9. **Podium**: places 1 to 3, on a [victory stand](#victory-stands). **Đua lại** / **Race again** keeps the runners and roles with a new seed and returns to the start line.
10. **Final results** ("Kết quả chung cuộc"): places 1 to 3, then other crossers by time, then DNF runners by distance. **Đua lại** and **Cuộc đua mới** work as on the Podium.

**Cancelled**: a confirmed stop with no winner shows "Đã dừng đua, không có người thắng" for 2 s, then the standings at the stop, marked "Không phải kết quả" (not a result). Its one action is **Cuộc đua mới**.

## Fairness and pacing runs

`pnpm test:stat` runs the statistical suites (the Task 6.b fairness and pacing run of WI-20261210-01) (`vitest.stat.config.ts`): one winner and the places per race, 8-runner fairness for places 1 to 3, the first-finish window per preset and the random-fill fairness. On the build run it took 374 s on a Mac with Apple silicon, files in parallel (`docs/delivery/WI-20261210-01/spike/task-6b-report.md`); expect several minutes. The calibration suite is skipped unless you ask for it.

Recalibrate the pacing table after any change to a movement constant in `src/engine/race.ts`, and never by hand:

```bash
CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts
```

The run of 2026-12-23 printed the seven-preset table in 874 s. Paste the printed `RATIOS` into `src/engine/pacing.ts` with its header (seeds, races per cell, date), then run `pnpm test:stat` again. Calibration seeds are 2,000,000,000 + i, and test seeds stay below 2,000,000,000.

## Measure the race screen

`arena.html` is also the harness for Task 6.a, the measurement of the race screen at 200 runners. Start it as in "Run locally" with the parameters of the Harness table. Two details matter here:

- `clock` takes a preset only: 30, 60, 90, 120, 180, 300 or 600.
- `find` (1 to 200) is a test mode: it follows the runner ranked at that number 2 s after GO for the whole race.

Example: `arena.html?n=200&seed=1&clock=60&find=5&lang=vi`. At the end of the race `window.__arenaPerf` holds the frame, texture, tag, overlap and pop-in counters. The build run drove 12 races of this kind with `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` and recorded them in `docs/delivery/WI-20261210-01/spike/task-6a-report.md`.

## The race as a journey

The track scenery tells the room where the race is. Five code-drawn settings follow the camera's course position, the eased centre of the view. Time never moves them, so a paused or slowed race keeps its scenery.

| Course position | Setting (VI / EN) |
|---|---|
| 0 to 20% | Quảng trường làng / Village square |
| 20 to 40% | Cánh đồng lúa / Rice fields |
| 40 to 60% | Bờ sông / Riverside |
| 60 to 80% | Rừng tre / Bamboo grove |
| 80 to 100% | Lễ hội đèn lồng / Lantern festival |

Each boundary blends over 4% of the track, and the header label "Vị trí: ..." (EN "Location: ...") changes 0.5% past a boundary in the direction of travel, so it does not flicker. Both figures are for the 180 s clock. At other clocks they scale by 180 divided by the clock, and the blend is at most 16%. `src/arena/journey.ts` holds the plan as a pure function of the camera view.

Marks:

- A start arch (XUẤT PHÁT / START) at 0%, a bridge at 50% ("Nửa đường" / "Halfway") and a finish arch (ĐÍCH / FINISH) at 100%.
- The leader's tag carries a crown, a number and the leader's percentage. A runner the host follows carries a triangle and a number. A runner who is both gets one combined tag.
- The runner number is the lane plus 1. It shows on those tags, on the bar labels, in the find rows and in the follow status, and nowhere else.
- Each full-size tag carries the role name as a second line, in the interface language (22 code points at most). On the dense frame of 200 runners at 30% the shipped layout shows 21 of 50 tags with no overlap.

Find by number: type 7 or "Runner 7" in the find field and runner 7 comes first, then name matches, at most 10. Digits alone read as a number, so "007" is runner 7.

Persistent follow: a runner you pick stays followed until you pick another or press "Theo dõi dẫn đầu" (EN "Follow leader"). A new race clears it, but "Đếm lại" (countdown restarted with the same seed) keeps the followed runner. The status line under the find field reads "Đang theo dõi {n}" for a picked runner, and "[triangle] {n}" while the leader is followed. When the followed runner crosses the line it shows the finishing place and the engine's time ("Về đích thứ {k} · {t} giây"), and the camera holds at the line. If the clock ran out, it shows the place and "Chọn ngẫu nhiên". The time comes from `snapshot().crossedAtMs`, a read-only copy of a value the engine already keeps, so it equals Final results.

Reduced motion: with the system setting "reduce motion" on, parallax and moving details stand still and there is no confetti. A change from one place to the next is a cut in one frame, not a sweep. The label still follows position.

Scenery never changes the race. It reads the camera view and wall-clock animation phase only, with four exceptions: the blends, the label switch and the snow drift scale with the race clock; the Christmas sleigh, the New Year lion dance, sky passes and night read the race clock (the sleigh, dance and passes also the elapsed race time); and the New Year finish burst and finale follow the finishers (see "Themes"). It never reads the seed, the runners' positions or the engine, and the arena still calls only `advance` and `snapshot`. A guard test (`src/arena/journey-guard.test.ts`) fails on `Math.random`, `crypto`, `Date.now` or an engine import in the scenery modules. Design: [ADR-007](docs/architecture/adr/ADR-007-journey-scenery-code-drawn-by-course-position.md). Under Normal and Christmas the scenery adds no image files. New Year draws its street, props and sky passes from image layers and sheets ([ADR-015](docs/architecture/adr/ADR-015-new-year-painted-layers-decoded-ahead-animations-as-pure-parts.md)). The roster and its roles stay as described under "Race rules and timing".

## Further reading

- [ADR-001: framework-free fixed-step race engine](docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md)
- [ADR-003: arena renderer, strips on demand](docs/architecture/adr/ADR-003-arena-renderer-strips-on-demand.md)
- [ADR-014: course length follows the clock](docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md)
- [context-scan.md](docs/discovery/werewolf-chase/context-scan.md): verified tool versions
- [Solution Brief](docs/delivery/WI-20261204-01/solution-brief.md): acceptance criteria and assumptions.
