# RR-WI-20261204-03-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261204-03-r1
**Work item:** WI-20261204-03 (Epic-2 Screens and host flow: Stories 2.1 to 2.5, plus Story 4.1, load the 195-role roster)
**Round:** 1
**Date:** 2026-12-09
**Documents reviewed:** `docs/discovery/werewolf-chase/discovery-package.md` version 4 (accepted at P2 2026-12-08); `handoff.md`, every section to "Overlap and natural movement" (2026-12-09); `design/design-spec.md` version 2 with the two errata of 2026-12-09 (approved at P3 2026-12-07), its string-table keys, tokens, accessibility and DA-01 to DA-20; `design/design-review.md` (findings index only); ADR-003 in full (ADR-001 and ADR-002 through their titles and the WI-02 Brief's summary of them); `docs/delivery/WI-20261204-02/solution-brief.md` v2 sections 1 to 3, 7, 8, 10 and section 13 "As built" (rulings and the first lane assumptions), `delivery-report.md` sections 4, 7 and 9, `launch.md`; on main (d6ebf32): `src/arena/index.ts`, `arena.ts`, `loop.ts`, `strings.ts`, `assets.ts`, `harness.ts`, `src/engine/index.ts`, `types.ts`, `game.ts`, `stop.test.ts`, `src/engine/qa/gap.test.ts`, `src/main.ts`, `index.html`, `package.json`, `vite.config.ts`, `playwright.config.ts`, `.gitignore`; `git remote -v` (empty)

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The host-flow requirements are clear, testable and already state-modelled; the engine and arena they sit on are merged. One blocking challenge needs Virgo: accepted constraint C-01 names React and Tailwind for the screens, and nothing in the merged code uses either (CH-01). CH-01 is carried by A-123, which Virgo accepted on 2026-12-09 ("Plain DOM"); A-124 to A-136 were accepted the same day (handoff.md).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | C-01, Epic-2 scope ("Screens A, B, D in React + Tailwind") | conflict | The accepted stack constraint says React and Tailwind, but the merged arena overlay, the tokens and every style are plain TypeScript DOM and CSS. Adding React means new runtime dependencies, which the engine test TC-Q01 forbids outside the three FE1-01 allows, and a second styling system next to `tokens.css` | discovery-package.md D1 C-01 and Epic-2 Scope; `src/arena/overlay.ts` (plain DOM); `src/styles/tokens.css`; `src/engine/qa/gap.test.ts` TC-Q01 (exact dependency set); handoff.md FE1-01 | (a) Amend C-01 to "TypeScript, Vite, Phaser 4.2.1, plain DOM and CSS tokens" and build the screens the way the overlay is built (ADR-004 OPT-1). (b) Keep C-01: React and Tailwind are added, with a second TC-Q01 exception and a fresh lockfile read (ADR-004 OPT-2, a Brief v2) | Virgo (A-123, accepted 2026-12-09) | accepted-risk | yes |
| CH-02 | handoff.md row WI-20261204-03 ("Stories 2.1 to 2.3, plus Story 4.1") | consistency | The handoff row predates version 3: Epic-2 now also holds Story 2.4 (Stop race control) and Story 2.5 (language toggle), and D18 gives both to WI-03. Building only 2.1 to 2.3 leaves Virgo's decisions 1 and 6 unbuilt | discovery-package.md D18 "Work item split"; Epic-2 Stories 2.4, 2.5; handoff.md 2026-12-07 decisions 1 and 6 | WI-03 builds Stories 2.1 to 2.5 and 4.1 (A-134) | Virgo (A-134, accepted 2026-12-09) | accepted-risk | no |
| CH-03 | FR-44, FR-30, Story 4.1 | completeness | FR-44 speaks of a registry file that "cannot be fetched", so the app loads it at run time; the only roster file lives under `docs/discovery/`, and the harness bundles it at build time. Nothing names the path the app fetches, how a copy would stay in step, or what GitHub Pages returns for a missing file (an HTML 404 page) | FR-44; `src/arena/harness.ts` line 6 (build-time import); `src/arena/assets.ts` `fetchStrip` comment (HTML answered with status 200 by `vite preview`) | The app imports the roster file with Vite's `?url` suffix, so the one file under `docs/discovery/` is emitted as a hashed asset under `BASE_URL` and fetched at load; a non-OK status, a non-JSON content type or a parse failure is FR-44's "unavailable" (A-124) | Virgo (A-124, accepted 2026-12-09) | accepted-risk | no |
| CH-04 | FR-36, FR-37, Story 4.3 | value | No card file has arrived, so every role shows the placeholder portrait and FR-37's "placeholder art" badge will show on every Reveal of every race until files arrive. A badge that is always on tells the room nothing | handoff.md 2026-12-07 decision 10 and "Still open: when the card files arrive"; `public/art/` holds no portraits | Keep FR-37 as written; WI-03 owns an empty portrait map that Story 4.3 fills (A-125). Alternative: badge only for placeholder runners until the first card file arrives (a requirement change for Virgo) | Virgo (A-125, accepted 2026-12-09) | accepted-risk | no |
| CH-05 | ArenaOptions.onEvents, FR-18, FR-21 | edge-case | If WI-03's `onEvents` throws, the events of that `advance` call are gone: the engine has moved to FINISHED and the next `advance` returns nothing, so the host flow never hears of the winner | delivery-report.md WI-02 §4 RV1-01; `src/arena/loop.ts` `tick()` | The shell owns the guard: its handler catches and logs, and every screen change is derived from `game.snapshot().state`, never from an event alone. `onFinishShown` is already snapshot-driven in `arena.ts`, so the celebration is reached even after a lost event. No change under `src/arena/` (A-126) | Virgo (A-126, accepted 2026-12-09) | accepted-risk | no |
| CH-06 | A-105 "one arena per page" | edge-case | Nothing enforces one arena per page; a second `createArena` starts a second frame loop on the same `Game` | delivery-report.md WI-02 §4 RV1-03 | The shell is the only caller of `createArena`, creates it once at load and throws on a second call; a source test counts the call sites (A-127) | Virgo (A-127, accepted 2026-12-09) | accepted-risk | no |
| CH-07 | FR-13, design spec "3 Arena" (3-2-1 overlay, 160 px digits), RV-UX-03 | completeness | The countdown overlay was moved to WI-03 by Virgo, but `snapshot().remainingMs` holds the full race clock during START_COUNTDOWN, so the digits cannot come from the engine, and `controlsSlot` is the arena's only mount point | handoff.md "Wave 3 review" (RV-UX-03 → WI-03); `src/engine/game.ts` `snapshot()`; `src/arena/arena.ts` `ArenaHandle` | The shell keeps the `performance.now()` value it passed to `startRace` and draws 3, 2, 1 from it in its own element layered over the arena container, outside `src/arena/` (A-128) | Virgo (A-128, accepted 2026-12-09) | accepted-risk | no |
| CH-08 | Engine `startRace(nowMs)`, `stopRace(nowMs)` | conflict | The arena calls `advance(performance.now())`; the engine silently ignores an `advance` whose `nowMs` is below the last one. If WI-03 passes `Date.now()` the race sits in START_COUNTDOWN with no error | delivery-report.md WI-02 §4 RV1-02; `src/arena/loop.ts` | Every `nowMs` the shell passes is `performance.now()`; a source test fails on `Date.now` under `src/app/` | Brief AC-FE-10 (no assumption needed) | answered | no |
| CH-09 | FR-41, A-77 | edge-case | `stopRace(nowMs)` catches the simulation up first and can itself return a `winner` event. A shell that only listens to `onEvents` would show Setup after a race that was in fact won | `src/engine/stop.test.ts` "AC-FE-16 b"; handoff.md A-77 confirmed 2026-12-07 | The shell treats every command's returned events the same way it treats `onEvents`, then reads the snapshot (A-126) | Virgo (A-126, accepted 2026-12-09) | accepted-risk | no |
| CH-10 | FR-33, A-69 | clarity | A-69 says "a fixed 32-bit mix of the previous race seed" without the function, and FR-33 does not say how a debug seed is supplied. Two builders would make two different sessions from one debug seed | A-69; FR-33 | `nextSeed(s)` is murmur3's 32-bit finaliser applied to `s + 0x9E3779B9`, all unsigned; a debug seed comes from the page address as `?seed=<0 to 4294967295>` and seeds the first deal; every later seed (Race again, or a new deal after New race or Stop race) is `nextSeed` of the last seed used; without it each seed is drawn with `crypto.getRandomValues` (A-129) | Virgo (A-129, accepted 2026-12-09) | accepted-risk | no |
| CH-11 | ArenaError `WEBGL_UNAVAILABLE`, FR-43 | completeness | Nothing says when the arena is created or what Setup does when WebGL cannot start; finding out at Start the race would strand a room after the reveal | `src/arena/arena.ts` `createArena` throws `ArenaError`; WI-02 Brief §7 ("WI-03 shows its message") | The shell creates the arena at load, after the roster passes; on `WEBGL_UNAVAILABLE` Setup shows a blocking panel like FR-43's and keeps Deal the roles disabled (A-130) | Virgo (A-130, accepted 2026-12-09) | accepted-risk | no |
| CH-12 | design spec "360 px" lines for Setup, Reveal, Winner | consistency | The spec gives 360 px layouts for every screen, while Epic-5 owns mobile and the arena's 360 px reflow was moved to WI-05 (A-112) | design-spec.md "1 Setup", "2 Reveal", "4 Winner"; WI-02 Brief A-112 | WI-03 builds the 1280 x 720 layouts scaled as DA-01; the 360 px rules of all screens go to WI-05 with the arena's (A-131) | Virgo (A-131, accepted 2026-12-09) | accepted-risk | no |
| CH-13 | FR-28 (fullscreen and mute toggles) | feasibility | iPhone Safari offers no element fullscreen, and there is no sound until WI-05, so two of the three toggles cannot do what their names say on every device | FR-28; Epic-2 scope "no audio files yet"; iPhone Safari does not offer element fullscreen (judgment; no iPhone is available to check, handoff.md 2026-12-09) | Fullscreen shows as unavailable (`aria-disabled`, with the reason) where `document.fullscreenEnabled` is false; mute keeps its pressed state in memory and silences WI-05's cues when they arrive (A-132) | Virgo (A-132, accepted 2026-12-09) | accepted-risk | no |
| CH-14 | FR-22, FR-31 (victory pose on Winner) | completeness | Winner draws the victory animation at 2.0x outside the Phaser stage. A role whose strips failed needs the tinted placeholder, and `placeholderUrl` is not exported from `src/arena/index.ts`; WI-03 may not edit `src/arena/` silently (A-104) | `src/arena/assets.ts` `placeholderUrl`; `src/arena/index.ts`; WI-02 Brief §3 seam table | One line added to `src/arena/index.ts` exports `placeholderUrl`, and `foldName` for the Reveal's A-66 sort, both recorded in the API sketch; Winner draws strip frames on a 2D canvas, the placeholder tinted with the role colour (A-133) | Virgo (A-133, accepted 2026-12-09) | accepted-risk | no |
| CH-15 | Launch L1 of WI-01, WI-02, WI-04; FU-02 | completeness | Three launch rows wait on the first GitHub Pages deployment, and no repository or remote exists yet. An untracked `pnpm-lock.yaml` sits next to `package-lock.json` | `git remote -v` (empty); WI-02 `launch.md` L1, L7, L8; WI-02 Brief §10 (gh-pages branch, no workflow file); `git status` | The deployment stays Virgo's own step, after he creates the repository and reads `package-lock.json`; the DC lane writes the exact procedure (build, `public/.nojekyll`, `dist/` committed to `gh-pages` through a `git worktree`, a normal push, never a force push) | Virgo (Brief §12 question 5: repository `werewolf-racing`, pnpm as the package manager, 2026-12-09) | answered | no |
| CH-16 | `arena.html` in the deployed build | value | The harness ships test hooks (`window.__arenaTest`) to the public site | WI-02 delivery report RV1-06; `vite.config.ts` second input | Virgo decided at the Task 3.a gate: "Keep it deployed", so L1 can close from the harness. It holds no data entry and sends nothing; it stays | Virgo (gate decision 5, 2026-12-09) | answered | no |
| CH-18 | design spec DA-19 ("Start the race waits only for the art of the first 10 characters") | feasibility | The arena exposes no signal that a strip is ready, so the shell cannot hold Start for art without a WI-02 API change; the arena already draws the faction placeholder until a strip is ready (counted as pop-in) | `src/arena/index.ts` (no readiness export); WI-02 Brief §3 item 3; handoff.md Task 3.a decision 1 (pop-in re-checked once WI-03 gives the READY frame) | Start is not held back; the launch check re-measures pop-in from READY through the countdown (A-135). Alternative: a readiness call added to the arena (a WI-02 Brief version) | Virgo (A-135, accepted 2026-12-09) | accepted-risk | no |
| CH-19 | NFR-08, NFR-16 ("heap … within 10% of heap after the first") | nfr | Virgo moved the arena's heap check to cycle 20 against cycle 10 because the texture cache fills in the first cycles; measuring the host flow against cycle 1 would flake for the same reason | handoff.md "FE5-01 AC-FE-14 c heap check" (2026-12-09); WI-02 delivery report QA-11 | Measure NFR-08 and NFR-16 as cycle 20 against cycle 10 (A-136) | Virgo (A-136, accepted 2026-12-09) | accepted-risk | no |
| CH-17 | FR-03, FR-06, FR-47 (participant names) | security-compliance | Participant names are people's names typed by the host. Inserting them as HTML would let a pasted line run script on the shared screen; putting them in the address or storage would keep them past the session (A-11) | A-11; FR-42 | Names are set only through `textContent`, never `innerHTML`; nothing is written to the address, `localStorage` or a server. A source test checks both | Brief AC-FE-13 (no assumption needed) | answered | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Story 2.1 (FR-01 to FR-08, FR-38, FR-42, FR-43) | clean | CH-11 | clean | clean | clean | clean | clean | clean | clean (NFR-07, NFR-11 measurable) | CH-17 |
| Story 2.2 (FR-12, FR-26, FR-35, FR-36, FR-37, FR-47, FR-48) | clean | clean | clean | clean | clean | CH-04 | clean | clean | clean (NFR-14) | clean |
| Story 2.3 (FR-21 to FR-24, FR-33) | CH-10 | CH-14 | clean | clean | clean | clean | clean | clean | CH-19 | clean |
| Story 2.4 (FR-39 to FR-41, NFR-16) | clean | clean | CH-02 | CH-08 | clean | clean | clean | CH-09 | CH-19 | clean |
| Story 2.5 (FR-28, FR-45, FR-46, NFR-14) | clean | clean | CH-02, CH-12 | clean | CH-13 | clean | clean | clean | clean | clean |
| Story 4.1 (FR-30, FR-43, FR-44) | clean | CH-03 | clean | clean | clean | clean | clean | clean | clean | clean |
| Epic-2 scope, C-01 | clean | clean | clean | CH-01 | clean | clean | CH-01 | clean | clean | clean |
| Seam with WI-02 (A-104, A-105), FR-13, DA-19 | clean | CH-07 | clean | clean | CH-18 | clean | clean | CH-05, CH-06 | clean | clean |
| Launch and deployment | clean | CH-15 | clean | clean | clean | CH-16 | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | CH-01 carried by A-123, accepted by Virgo 2026-12-09; every other challenge is non-blocking |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | FR-01 to FR-50 are EARS; Stories 2.1 to 2.5 and 4.1 have Given/When/Then |
| DoR-03 | Measurable NFRs | met | NFR-07, NFR-08, NFR-11, NFR-14, NFR-16, NFR-17 carry numbers |
| DoR-04 | Glossary, one meaning per term | met | "race clock" vs "start countdown" settled by A-06 |
| DoR-05 | No conflict with ADRs or invariants | met with assumptions | C-01 conflict carried by A-123; ADR-001 (engine draws no time or randomness) kept by CH-08 and A-129 |
| DoR-06 | Data known at field level | met | `Role` and `Snapshot` in `src/engine/types.ts`; nothing persisted (A-11) |
| DoR-07 | Dependencies and owners named | met | engine (WI-01, merged), arena (WI-02, merged), art (WI-04, merged), deployment (Virgo) |
| DoR-08 | Out of scope listed | met | sound, pace-to-clock, full confetti, 360 px layouts, card portraits, rank chip (Brief §2) |
| DoR-09 | Blocking challenges closed | met with assumptions | CH-01 accepted-risk by A-123, accepted by Virgo 2026-12-09 |

## 5. Requirement rewrites

**C-01.** Current: "stack: TypeScript, React, Vite, Phaser 4.2.1, Tailwind CSS." Proposed (A-123): "stack: TypeScript, Vite and Phaser 4.2.1; screens and overlays in plain DOM with the CSS tokens of `src/styles/tokens.css`; no UI framework."

**Epic-2 scope.** Current: "Screens A, B, D in React + Tailwind". Proposed: "Screens Setup, Reveal and Winner, the start countdown overlay and the Stop race dialog, in plain DOM and CSS".

**A-69** (the seed rule), made exact (A-129):

```gherkin
Scenario: A debug seed reproduces a whole session
  Given the page is opened with "?seed=12345"
  And the host deals 20 names and runs a race, then chooses Race again twice
  When the same page is opened again with "?seed=12345" and the same names and actions
  Then the deal, both Race again seeds and all three winners are the same
  And the second race's seed is nextSeed(12345) and the third's is nextSeed(nextSeed(12345))
```

**FR-44** (where the file is), proposed addition: "The registry file is `role-roster-195.json`, served with the build under the page's base path; a response that is not OK, not JSON by content type, or not parseable is 'cannot be fetched'."

```gherkin
Scenario: The host serves an HTML page where the roster should be
  Given the roster request answers with status 200 and content type text/html
  When the app loads
  Then Setup says role data is unavailable
  And Deal the roles stays disabled
```

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-123 | C-01 is amended: the screens are plain TypeScript DOM and CSS tokens, like the arena overlay; React and Tailwind are not added (carries CH-01, ADR-004) | Virgo, 2026-12-09 |
| A-124 | The roster file stays at `docs/discovery/werewolf-chase/role-roster-195.json`, is emitted by Vite as a hashed asset through a `?url` import and fetched at load (CH-03) | Virgo, 2026-12-09 |
| A-125 | WI-03 owns the portrait half of the asset manifest as an empty map that Story 4.3 fills; until then every role shows the FR-36 placeholder portrait, so FR-37's badge shows on every Reveal (CH-04) | Virgo, 2026-12-09 |
| A-126 | The shell catches and logs any error in its event handling, and derives every screen from `game.snapshot().state` after every command's returned events, after `onEvents` and after `onFinishShown` (CH-05, CH-09) | Virgo, 2026-12-09 |
| A-127 | The shell is the only caller of `createArena`, creates the arena once at load and throws on a second call; no file under `src/arena/` changes for it (CH-06) | Virgo, 2026-12-09 |
| A-128 | The 3-2-1 overlay is the shell's own element over the arena container, timed from the `performance.now()` value passed to `startRace` (CH-07) | Virgo, 2026-12-09 |
| A-129 | `nextSeed(s)` = murmur3 fmix32 of `(s + 0x9E3779B9) >>> 0`; the debug seed is `?seed=` in the page address and seeds the first deal, and every later seed is `nextSeed` of the last seed used; otherwise `crypto.getRandomValues` per race (CH-10) | Virgo, 2026-12-09 |
| A-130 | The arena is created at load once the roster passes; `WEBGL_UNAVAILABLE` gives a blocking Setup panel and keeps Deal the roles disabled (CH-11) | Virgo, 2026-12-09 |
| A-131 | The 360 px layouts of Setup, Reveal and Winner go to WI-05 with the arena's (A-112) (CH-12) | Virgo, 2026-12-09 |
| A-132 | Fullscreen shows as unavailable where `document.fullscreenEnabled` is false; mute keeps its state in memory and plays nothing until WI-05 (CH-13) | Virgo, 2026-12-09 |
| A-133 | `src/arena/index.ts` gains one export line, `placeholderUrl` and `foldName` (already written, not exported); Winner draws the victory strip on a 2D canvas at 256 px, the placeholder tinted with the role colour (CH-14) | Virgo, 2026-12-09 |
| A-134 | WI-03 builds Stories 2.1 to 2.5 and 4.1, as D18 assigns (CH-02) | Virgo, 2026-12-09 |
| A-135 | Start the race is not held back for art; DA-19 is superseded, and the arena's placeholder covers strips not yet ready (CH-18) | Virgo, 2026-12-09 |
| A-136 | NFR-08 and NFR-16 are measured as heap after cycle 20 within 10% of cycle 10 (CH-19) | Virgo, 2026-12-09 |

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to the options analysis, kept in ADR-004 as WI-02 kept its own in ADR-003. Before G0 Virgo answers CH-01 (A-123); the other assumptions are confirmed by accepting the Brief.
