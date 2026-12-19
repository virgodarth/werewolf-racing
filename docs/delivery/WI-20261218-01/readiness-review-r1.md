# RR-WI-20261218-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261218-01-r1
**Work item:** WI-20261218-01
**Type:** debt
**Round:** 1
**Date:** 2026-12-18
**Request:** Virgo, 2026-12-18: "upgrade to Phaser 4.3 after the journey merges". The journey, WI-20261211-01, merged to `main` at `3b4f32c` on 2026-12-18.
**Documents reviewed:**
- The request above. There is no BA document, so this is the compressed stage 3 for an owner-raised debt item: every lens is applied to the problem statement, and no more than 3 questions go to Virgo.
- Phaser 4.3.0 changelog (`changelog/v4/4.3/CHANGELOG-v4.3.0.md`, read 2026-12-18; its TypeScript list was read only as a summary), `npm view phaser@4.3.0 exports`, and the project's Phaser skills pinned to 4.3.0 (`.claude/skills/game-setup-and-config`, `graphics-and-shapes`, `v4-new-features`).
- Code on `main` at `3b4f32c`: `package.json`, `pnpm-lock.yaml`, `src/arena/arena.ts`, `src/arena/scenery-draw.ts`, `src/arena/camera.ts`, `src/app/audio/index.ts`, `node_modules/phaser` 4.2.1 (`src/core/Game.js`, `TimeStep.js`, `VisibilityHandler.js`).
- Tests and tools: `e2e/journey-budget.spec.ts`, `e2e/journey-scenery.spec.ts`, `e2e/arena-cycles.spec.ts`, `e2e/arena-race-reset.spec.ts`, `e2e/app-reveal.spec.ts`, `docs/delivery/WI-20261211-01/spike/measure-7a.mjs` and its Task 7.b report.
- `docs/steering/constraints.md` (R-001 to R-024), the journey Brief v7 (decision 40, A-381, A-446).

**Run mode:** a shape-only subagent run. Virgo is reachable only through the parent session, so every challenge closes on an assumption or a decision he confirms at G0. Nothing was installed or run: Phaser 4.3.0 is not in `node_modules`, so every 4.3 behaviour below rests on the changelog and the skills.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

The request is clear and small: one dependency, one file that imports it at runtime (`src/arena/arena.ts`). Three gaps would let the build pass a gate that proves nothing, or fail one for a reason unrelated to the upgrade:

- `pnpm e2e` cannot pass on a branch cut from `3b4f32c` as the suite stands (CH-01).
- "Not worse" has no numbers, and the only frame figures on record carry noise at the size of the bound (CH-02).
- The 4.3 default changes how the arena's ellipses, circles and one stroked rectangle are drawn (CH-03).

Each is closed by an assumption or a decision awaiting Virgo at G0 (A-460 to A-467, Q-90, Q-91).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | "measure the bundle against the journey's 40 KB budget" | consistency | `journey-budget.spec.ts` takes its base from `git merge-base HEAD main` and needs `merge-base-js-<ref>.json` in WI-20261211-01's spike folder. On a branch cut from `3b4f32c` the merge base is `3b4f32c` and only the `8c2f911` file exists, so the spec fails on the missing file. If someone created the file, the bump would get a fresh 40 KB over `3b4f32c` instead of the journey's 40 KB over `8c2f911`. The same holds on `main` today: by reading, not run, `pnpm e2e` on `3b4f32c` already fails this spec | `e2e/journey-budget.spec.ts:15-20`; `ls docs/delivery/WI-20261211-01/spike/` (only `merge-base-js-8c2f911.json` and `merge-base-js.json`); `git merge-base HEAD main` = `3b4f32c` | The spec reads the recorded `8c2f911` figure (411,341 B) whatever the merge base, so the journey's budget becomes a fixed line: ≤ 40 KB of added gzipped JS over `8c2f911`, now holding the journey and the bump together. The measurement also reports the bump's own growth over `3b4f32c`. A miss is NEEDS-DECISION. The figures: about +8.1 KB at `bdb979a`, plus about 29 KB from 4.3's World3D (changelog), gives about 37 KB, close to the line | A-463 (awaiting Virgo, part of Q-91) | accepted-risk | yes |
| CH-02 | "not worse" (implied by a debt bump) | nfr | Without numbers, any measured frame rate passes or fails by opinion. The bar on record is Task 7.b at `bdb979a`. Of its 378 lead windows (the 500 ms after each lead-change banner), 377 have a worst frame ≤ 16.4 ms, and one frame took 33.2 ms against a < 33 ms proposal. One frame is noise, so an absolute lead-frame bound would pass or fail the upgrade on chance. That run was also on a loaded development Mac (decision 40 text) | `docs/delivery/WI-20261211-01/spike/task-7b-report.md:53` and its race table; journey Brief v7 decision 40, A-381, A-446 | Compare against a baseline measured on `3b4f32c` on the same Mac in the same sitting (A-464), with the bounds of A-460 to A-462. A miss goes to Virgo as NEEDS-DECISION with the trace, never a code change made to pass (as AC-FE-20 c of the journey) (A-466) | A-460 to A-462, A-464, A-466 (awaiting Virgo, Q-91) | accepted-risk | yes |
| CH-03 | the upgrade itself | conflict | 4.3 draws Graphics circles, ellipses and stroked rectangles as signed distance fields by default. The arena uses exactly those calls: the runner shadow at up to 200 per frame (`arena.ts:523`), the followed runner's three-ellipse ring (`:526-528`), the scenery circles: tree crowns, the waterwheel and bushes (`scenery-draw.ts:95`, `:540`) and the progress-bar window's 1.5 px `strokeRect` (`arena.ts:676`). A dependency bump would then change the look of a pixel-art race (`pixelArt: true`, A-107) without anyone deciding it, at an unmeasured frame cost | changelog "Important"; `.claude/skills/graphics-and-shapes/SKILL.md:74-80`; `arena.ts:217` | Virgo picks at G0 (Q-90): (a) keep the 4.3 default, judged on before and after screenshots and the A-460 to A-462 gate, with (b) as the agreed fallback; or (b) `render: { sdfShapes: false }` plus `miterLimit: 1` on the progress-bar Graphics, because 4.3's miter joins are a separate change that `sdfShapes` does not cover and would still reach the 1.5 px `strokeRect`. Recommended: (b) (A-465) | Q-90, A-465 (awaiting Virgo) | accepted-risk | yes |
| CH-04 | `arena.ts:207-209`, `:733-734` (RV-FE-17) | edge-case | 4.3 removes `Phaser.Core.VisibilityHandler`. Each Game now adds `visibilitychange`, `blur` and `focus` listeners and removes them on destroy, so it no longer assigns `window.onblur` or `onfocus`. The arena's save-and-restore becomes dead code. Worse, it puts back a handler saved at mount over one the host set during the race. The guard `arena-cycles.spec.ts:68` checks only that both are `null` after destroy, which 4.3 passes whether the restore exists or not | changelog "Minor"; `node_modules/phaser/src/core/VisibilityHandler.js:77-82` (4.2.1) | Before deleting, grep the installed 4.3.0 bundle for assignments to `window.onblur` and `window.onfocus` (0 expected). Then delete the 5 lines and sharpen the guard: a host handler set before mount, and another set mid-race, are still in place after destroy and after a remount (AC-FE-04) | lane | answered | no |
| CH-05 | the arena's own frame loop | edge-case | The arena stops Phaser's loop at READY and steps it from its own rAF (`arena.ts:327-332`, `:604-607`). In 4.2.1, a tab hide and show only calls `loop.pause()` and `loop.resume()`, and neither restarts rAF (`TimeStep.js:475-492`). 4.3 rewires those listeners. No test hides and shows the tab: `arena-race-reset.spec.ts:45` checks `phaserLoopRunning === false` once, with the tab visible. A dispatched `visibilitychange` could also pass without Phaser ever receiving it | `arena-race-reset.spec.ts:41-50`; `Game.js` `onHidden`, `onVisible` (4.2.1) | Add the hide-and-show check on 4.2.1 before the bump, so a fault that already exists is not blamed on 4.3. Phaser's `HIDDEN`, `VISIBLE`, `BLUR` and `FOCUS` events, counted in the arena trace, prove the events reached Phaser. After each step: Phaser's loop not running, our ticks advancing, 0 extra GL draws while inactive (AC-FE-02) | lane | answered | no |
| CH-06 | the frame measurement | feasibility | `measure-7a.mjs` writes `task-7b-report.md`, `task-7b-mac.json` and the screenshots next to itself, in WI-20261211-01's spike folder. Those files are the evidence behind decision 40, so running the script as it stands overwrites them. It also exits 0 whatever it finds, and its built-in lead gate (worst < 33 ms) is not this item's rule | `measure-7a.mjs:16`, `:116`, `:173-176` | A copy under `docs/delivery/WI-20261218-01/spike/`, with a `--label`, labelled outputs, the JS lines of A-463, and a `--compare` step that prints a greppable `NOT-WORSE: PASS` or `FAIL` line (AC-FE-01, AC-FE-07) | lane | answered | no |

Lenses applied and found clean:

- **clarity:** "upgrade to Phaser 4.3" names one package and one version line. `4.3.0` is npm `latest` (published 2026-12-10), and no 4.3.x patch exists.
- **completeness:** the three 4.3 changes the request had in view touch none of our code:
  - Camera follow lerp: the arena uses no Phaser camera. `grep -rn "startFollow\|setLerp\|cameras\." src` finds nothing; the follow camera is `src/arena/camera.ts`.
  - Touch audio unlock: Phaser runs with `audio: { noAudio: true }` (`arena.ts:220`), and all sound is our own Web Audio code with its own unlock (`src/app/audio/index.ts`, ADR-006).
  - `AUTO`'s Canvas fallback: the arena asks for `Phaser.WEBGL` (`arena.ts:213`), which still throws when WebGL is missing (changelog), and `arena.ts:224-227` turns that into `ArenaError('WEBGL_UNAVAILABLE')`.
- **value:** Virgo asked for it. The project's Phaser skills are pinned to 4.3.0, so agents already read 4.3 APIs (for example `sdfShapes`) that 4.2.1 lacks.
- **simpler-alternative:** OPT-0, staying on 4.2.1, is scored in the Brief §3. It loses only on the request and on currency.
- **security-compliance:** no new permission, network call or data path. Phaser stays MIT with one dependency, `eventemitter3`. The version is exact-pinned with no caret, and the lockfile carries the integrity hash (R-015).
- **conflict with rules:** R-001, R-003 and R-004 hold, because `src/engine` and `src/app` are untouched. R-011's texture budget is kept as a bound (A-460). R-015 is followed: pnpm, one lockfile, and `pnpm typecheck`, `pnpm test`, `pnpm build` clean.
- **pixel checks:**
  - `journey-scenery.spec.ts:92` builds a colour allow-list check (±10 per channel) over the strip y 263 to 563 of the 1280×720 stage, at n=1 with the runner off view (`:139-145`). By reading, no SDF call draws inside that strip. The discs sit above `TRACK_TOP` (about 261), the bushes span about y 637 to 664 (`BAND_Y` 656 minus 2 px, radius 13.3), and the progress bar is at `BAR_Y` 684. So an SDF edge cannot fail it.
  - `app-reveal.spec.ts:151` reads a 2D `canvas.victory` that is not Phaser's.
  - No spec uses `toHaveScreenshot`.

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Upgrade `phaser` to 4.3 | clean | clean | CH-01 | CH-03 | CH-06 | clean | OPT-0 in Brief §3 | CH-04, CH-05 | CH-02 | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | one request, restated as AC-FE-01 to AC-FE-08 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | Brief §9, TC-01 to TC-09 |
| DoR-03 | Measurable NFRs | met | A-460 to A-463, confirmed by Virgo 2026-12-18 (Q-91) |
| DoR-04 | Glossary, one meaning per term | met | "baseline", "after run", "same sitting" (A-464), "SDF" (Brief §1) |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-001 and ADR-003 keep their choices; R-001 to R-024 hold |
| DoR-06 | Data known at field level | met | no data; two trace fields for tests (Brief §7) |
| DoR-07 | Dependencies and owners named | met | journey merged at `3b4f32c`; the reference Mac (A-381) |
| DoR-08 | Out of scope listed | met | Brief §1 "Not in scope" |
| DoR-09 | Blocking challenges closed | met | CH-01 to CH-03 by A-460 to A-466 and Q-90, confirmed by Virgo at G0 on 2026-12-18 |

## 5. Assumptions

| ID | Assumption | Status |
|---|---|---|
| A-460 | NFR-40 still holds in every race of the after run: median ≥ 108 fps, 1% low ≥ 86 fps, peak texture ≤ 62 MB | confirmed by Virgo, 2026-12-18 |
| A-461 | Per setting (clock × follow mode), the after run's lowest median is no more than 1 fps below the baseline's, and its lowest 1% low no more than 3 fps below | confirmed by Virgo, 2026-12-18 |
| A-462 | Lead frames, across all lead windows of the run: at most 1 window in total whose worst frame is ≥ 33 ms, as decision 40 accepted (Brief Q-91 offers baseline + 1, never more than 2, as the looser alternative); no run of 3 or more frames over 33 ms; every frame < 50 ms | confirmed by Virgo, 2026-12-18 |
| A-463 | JS: `journey-budget.spec.ts` reads the recorded `8c2f911` figure whatever the merge base; added gzipped JS ≤ 40 KB over 411,341 B; growth over `3b4f32c` is reported, not bounded | confirmed by Virgo, 2026-12-18 |
| A-464 | Same sitting: the reference MacBook Pro M4 Pro (A-381), the same Chrome version, no reboot or OS or Chrome update between the two runs, under `caffeinate -dimsu`, nothing else running | confirmed by Virgo, 2026-12-18 |
| A-465 | SDF shapes and joins: `render: { sdfShapes: false }` and `miterLimit: 1` on the `bar` Graphics (Q-90 option b) | confirmed by Virgo, 2026-12-18 |
| A-466 | A miss of A-460 to A-463 is NEEDS-DECISION to Virgo with the trace; no code is changed to pass | confirmed by Virgo, 2026-12-18 |
| A-467 | The hide-and-show check overrides `document.hidden` and `visibilityState` and dispatches `visibilitychange`, plus `blur` and `focus` on `window`; the arena trace counts Phaser's `HIDDEN`, `VISIBLE`, `BLUR` and `FOCUS` events to prove they arrived | lane detail; not a question for Virgo |

## 6. Next step

Hand off to SB-WI-20261218-01-v1. The options and their scores are in the Brief's §3, with no separate analysis record or ADR: the upgrade stays inside ADR-001's and ADR-003's choice of Phaser 4.
