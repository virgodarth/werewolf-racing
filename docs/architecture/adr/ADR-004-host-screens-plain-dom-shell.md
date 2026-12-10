# ADR-004: Host screens as a plain-DOM shell driven by the engine snapshot

**Status:** proposed
**Date:** 2026-12-09
**Decision-makers:** Virgo (at G0; the C-01 amendment is his alone) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-03 lanes
**Work item:** WI-20261204-03 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 and ADR-003 do) · **Readiness:** RR-WI-20261204-03-r1 (READY-WITH-ASSUMPTIONS)

> In the context of the host flow (Setup, Reveal, the start countdown, Stop race and Winner) around the merged engine and arena, facing an accepted constraint (C-01) that names React and Tailwind while every merged screen part is plain DOM and CSS and the engine's own test forbids new runtime dependencies, we decided for a framework-free TypeScript shell that derives the screen from `game.snapshot().state` (OPT-1), and neglected React with Tailwind (OPT-2), a small view library (OPT-3) and deferring (OPT-0), to achieve zero new dependencies, one owner of the arena and of engine time, and no lost winner, accepting that C-01 must be amended by Virgo and that string updates and teardown are written by hand.

## Context and problem statement

WI-03 turns the stub `src/main.ts` into the app: load and check the 195-role roster, Setup with live validation, the Reveal, the 3-2-1 countdown over the arena, the guarded Stop race, Winner, Race again and New race, and a VI/EN toggle on every screen. The engine (`src/engine`, WI-01) and the arena (`src/arena`, WI-02) are merged and frozen behind their index files. The open question is what the screens are built with, and where the seam guards (lost `onEvents`, one arena per page, `performance.now()`) live.

## Decision drivers

- DRV-01: paste to race in at most 4 host actions with at most 10 s of screen waiting (NFR-07)
- DRV-02: Race again reaches READY in ≤ 1 s and a confirmed stop reaches SETUP in ≤ 1 s; heap after cycle 20 within 10% of cycle 10 (NFR-08, NFR-16, WI-02 ruling on AC-FE-14 c)
- DRV-03: a language switch updates every string within 200 ms, and 0 strings clip in either language at 1280x720 and 1920x1080 (FR-45, NFR-14)
- DRV-04: no winner is lost and no time or seed enters the engine except `performance.now()` and the seed rule (FR-33, A-69, BR-08, NFR-03)
- DRV-05: interactive Setup within 5 s on 50 Mbps with an initial download ≤ 15 MB (NFR-11)
- DRV-06: cost of change: runtime dependencies added and files under `src/arena/` or `src/engine/` changed (A-104, TC-Q01)

## Considered options

- OPT-0 Defer: no app; the deployed harness `arena.html` is the only page that runs a race
- OPT-1 Plain-DOM shell: TypeScript modules that build each screen with DOM calls and style it with the existing tokens, like `src/arena/overlay.ts`
- OPT-2 React with Tailwind, as C-01 and the Epic-2 scope name them
- OPT-3 A small view library (Preact or lit-html, selection pending) with the existing CSS

## Decision outcome

Chosen option: "OPT-1 Plain-DOM shell", because it adds no runtime dependency (DRV-06), keeps one obvious owner of the arena's lifecycle and of engine time (DRV-04), matches how the arena overlay, the tokens and the fonts are already built, and leaves the engine test TC-Q01 untouched. It scores 3.85 against 3.70 (OPT-3) and 3.60 (OPT-2); the lead rests on C-01's weight, see "Sensitivity".

How it works:

1. `src/main.ts` boots: fetch the roster (A-124), `validateRegistry`, `createGame(roles)`, `createArena` once (A-127, A-130), `preloadArt(allIds)`, then show Setup.
2. One function, `sync()`, reads `game.snapshot()` and shows the screen for its state: SETUP → Setup; ROLE_SHUFFLING, CHARACTER_REVEAL, READY → Reveal; START_COUNTDOWN, RACING, FINISHED → Arena; WINNER_CELEBRATION → Winner. It runs after every command, after `onEvents` and after `onFinishShown`, inside a try/catch (A-126).
3. Every command's `nowMs` is `performance.now()`; seeds come from `crypto.getRandomValues` or the debug rule (A-129). The engine stays free of clock and randomness (ADR-001).
4. Each screen module exposes `show(snapshot)`, `setStrings(lang)` and `hide()`. A language switch calls `setStrings` on the visible screen, the toggles and `arena.setStrings`; strings come from one typed VI/EN table that imports `arenaStrings`, so a missing key fails `tsc` and the build (FR-46).
5. The countdown overlay and the Stop race dialog are shell elements: the overlay is layered over the arena container, the Stop button and toggles are mounted in `controlsSlot`.

**Figure: the shell owns every command except the arena's per-frame advance, and derives the screen from the snapshot**

```mermaid
flowchart LR
    subgraph APP["WI-03: src/main.ts and src/app/**"]
        BOOT["boot: roster fetch, validateRegistry, createGame, createArena once, preloadArt"]
        SYNC["sync(): snapshot().state to screen, try/catch"]
        SCR["Setup, Reveal, countdown overlay, Stop dialog, Winner, toggles"]
        SEED["seed.ts: crypto or ?seed= and nextSeed"]
    end
    EN["src/engine (WI-01)"]
    AR["src/arena (WI-02)"]
    SCR -->|"confirmSetup, revealDone, startRace(performance.now()), stopRace(performance.now()), celebrationStarted, restart, newRace"| EN
    SEED --> SCR
    EN -->|"returned events"| SYNC
    AR -->|"onEvents, onFinishShown"| SYNC
    SYNC --> SCR
    AR -->|"advance(performance.now()), snapshot() per frame"| EN
    BOOT --> AR
    BOOT --> EN
```

### Consequences

- Good, because no package is added: no new direct supply-chain surface before the first deployment (FU-02), and TC-Q01 stays as FE1-01 left it. (The lockfile moves from npm to pnpm by Virgo's separate answer of 2026-12-09, with the same pins.)
- Good, because there is no framework lifecycle that can mount the arena twice (React's development double mount would create and destroy a WebGL stage); the shell is the one call site.
- Good, because the screen always catches up with the engine: after a lost or thrown event, the next `sync()` comes with `onFinishShown` about 1.5 s after the winner (WI-02 A-115), or with the host's next command, and shows the state the snapshot holds.
- Bad, because C-01 was an accepted constraint; Virgo amended it on 2026-12-09 ("Plain DOM", A-123).
- Bad, because string updates, focus restoration and listener teardown are hand-written; a missed listener shows up as heap growth, which DRV-02's 20-cycle check catches.
- Neutral, because the arena's index gains one export line, `placeholderUrl` and `foldName`, both already written (A-133): the only line WI-03 changes under `src/arena/`.

### Confirmation

- A Vitest source test proves: exactly one `createArena(` call site outside `src/arena/`; no `Date.now` under `src/app/`; no `innerHTML` that takes participant data; `package.json` dependencies unchanged (TC-Q01 still passes).
- Unit tests prove `sync()` picks the screen from the state alone, and that a handler which throws still leaves the screen matching the snapshot.
- Playwright proves DRV-01 to DRV-03 on the production build, and the 20-cycle heap checks for Race again and Stop race (DRV-02).

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing is built and nothing new is deployed.
- Bad, because a host cannot paste names, deal or see a winner screen: Epic-2 and Story 4.1 are Must items, and launch row L1 of WI-01, WI-02 and WI-04 would rest on the harness alone.

### OPT-1 Plain-DOM shell

- Good, because it has no dependency, follows `overlay.ts`, and reuses `tokens.css`, `fonts.css`, `findRunners`, `arenaStrings` and `spriteUrl`.
- Good, because `sync()` from the snapshot makes the `onEvents` guard and the stop-versus-finish race (A-77) one rule.
- Bad, because it amends C-01, and every re-render path is code someone writes and reviews.

### OPT-2 React with Tailwind

- Good, because it honours C-01 as written, and declarative re-rendering makes the language switch and the 200-card Reveal less code.
- Bad, because it adds at least React, ReactDOM, the Vite React plugin, Tailwind and its Vite plugin (`<VERSION — verify>` for each), needs a second exception to TC-Q01 and a fresh lockfile read before the first deployment.
- Bad, because Tailwind would sit beside the merged `tokens.css` as a second styling system, and React's development double mount must be fenced off from `createArena`.

### OPT-3 A small view library

- Good, because it gives declarative re-rendering for one small runtime dependency.
- Bad, because it still amends C-01 (it is neither React nor Tailwind), still needs a TC-Q01 exception and a technology pick with no incumbent, which would go to technical-researcher-agent.

## Evaluation

This section is the analysis record for WI-20261204-03 (AR-WI-20261204-03), kept here as ADR-003 does for WI-02.

**Context scan (2026-12-09, main at d6ebf32).** TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, Playwright 1.65.2 (`package.json`). Runtime dependencies: `phaser` 4.2.1 and two `@fontsource` packages, fixed by TC-Q01 in `src/engine/qa/gap.test.ts`. No React, no Tailwind, no UI framework anywhere in `src/`. `vite.config.ts`: `base: './'`, inputs `index.html` and `arena.html`. `src/main.ts` is a two-line stub. The engine exports `createGame`, `validateRegistry` and the types; the arena exports `createArena`, `preloadArt`, `spriteUrl`, `findRunners`, `arenaStrings`. No git remote. An untracked `pnpm-lock.yaml` sits beside the tracked `package-lock.json`.

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | NFR-07, A-21 | host pastes 200 names | Setup, Reveal, countdown | production build, Chrome, 1920x1080 | deal, reveal, start | ≤ 4 host actions; reveal plus countdown ≤ 10 s |
| DRV-02 | NFR-08, NFR-16 | Race again, or Stop race confirmed, 20 times | shell and arena | same | READY or SETUP shown | ≤ 1 s each; heap after cycle 20 within 10% of cycle 10 |
| DRV-03 | FR-45, NFR-14 | language toggle on any screen | every string | 1280x720 and 1920x1080 | strings in the other language | ≤ 200 ms; 0 clipped strings with V060 and a 40-code-point name |
| DRV-04 | FR-33, A-69, BR-08, NFR-03, RV1-01 | `onEvents` throws, or a stop races a finish | shell | any race | the winner still reaches Winner; time and seeds only from the stated sources | 0 lost winners in the tests; 0 `Date.now` under `src/app/` |
| DRV-05 | NFR-11 | first load | `index.html` bundle | 50 Mbps | Setup usable | ≤ 5 s; initial download ≤ 15 MB |
| DRV-06 | A-104, TC-Q01 | WI-03's diff | `package.json`, `src/arena/`, `src/engine/` | after the merge | changes only what WI-03 owns | 0 new runtime dependencies; 1 line under `src/arena/`; 0 under `src/engine/` |

**Matrix.** Weights were set before scoring. Cost of change weighs most because the lockfile is unread before the first deployment (FU-02) and TC-Q01 encodes the dependency set; seam correctness next because a lost winner is the one failure the room would see.

| Criterion | Weight | OPT-0 Defer | OPT-1 Plain DOM | OPT-2 React + Tailwind | OPT-3 Small view library |
|---|---|---|---|---|---|
| DRV-06 cost of change | 0.25 | 5: nothing changes | 4: no dependency; one export line in `src/arena/index.ts`; more hand-written DOM code | 2: five packages, a TC-Q01 exception, a second styling system beside `tokens.css` | 3: one package and a TC-Q01 exception |
| DRV-04 seam correctness | 0.20 | 1: no host flow, so no winner screen at all | 5: one call site, `sync()` from the snapshot, no framework lifecycle | 3: the same `sync()` is possible, but the development double mount must be fenced from `createArena` | 4: the same rule; mount lifecycle simpler than React's |
| DRV-03 bilingual fit | 0.15 | 1: only the harness strings | 4: a typed table plus `setStrings` per screen; every update path is hand-written | 5: re-render on a language change | 5: as OPT-2 |
| DRV-02 turnaround and heap | 0.15 | 1: nothing to cycle | 4: no virtual DOM; teardown by hand, checked by the 20-cycle test | 4: framework teardown; the arena reused either way | 4: as OPT-2 |
| DRV-01 and DRV-05 flow and load | 0.10 | 5: nothing added to load | 5: nothing added to the bundle | 4: a framework runtime added (tens of KB gzipped, judgment, unmeasured) | 5: a few KB added (judgment) |
| Fit with accepted constraint C-01 | 0.15 | 3: builds nothing that contradicts it | 1: amends C-01 | 5: C-01 as written | 2: amends C-01 |
| **Weighted total** | **1.00** | 2.70 | 3.85 | 3.60 | 3.70 |

**Sensitivity.** The top three are within 0.25. OPT-1's lead comes from cost of change and seam correctness; it loses its lead if C-01 is treated as binding: at a C-01 weight of about 0.20 (the extra 0.05 taken proportionally from the others) OPT-2 overtakes, and if Virgo rules C-01 a veto, OPT-2 is the only valid option. That is why A-123 is a blocking question, not an assumption the Brief can carry alone.

**Recommendation.** OPT-1. We accept amending C-01 and writing string updates and teardown by hand, because the merged arena already set the house pattern without React or Tailwind, no dependency enters an unread lockfile before the first deployment, and the shell becomes the single, testable owner of the arena, engine time and the winner hand-off.

**Routing.** None for OPT-1. OPT-3's library pick would go to technical-researcher-agent; OPT-2's versions to nextjs-principal-agent's live pins.

## More information

- **Revisit when:** Virgo keeps C-01 as written (OPT-2, Brief v2 with the dependency task and a TC-Q01 exception); the shell's hand-written screens pass 1,500 changed lines in review, or the 20-cycle heap check fails twice for listener leaks (reconsider OPT-3).
- Brief: `docs/delivery/WI-20261204-03/solution-brief.md` (SB-WI-20261204-03-v1). Readiness: `docs/delivery/WI-20261204-03/readiness-review-r1.md`.
- Related: ADR-001 (the engine reads no clock or randomness of its own), ADR-003 (the arena and its seam, A-104, A-105).
