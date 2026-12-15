## Stage return: WI-20261210-01/FE attempt 5

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-11T04:30:00Z

Returned early to protect context, as the prompt allows. Done in this attempt, in order:
- Row 37 is appended to handoff.md. Observer findings OB-1 to OB-4 are fixed in the same first commit.
- The start-line hold is built test-first. Pop-in is re-measured headed: `popInFrames` is 0 in the 60 s race and 0 in the 300 s race.
- T-FE-15's e2e is rewritten to the version 5 hooks (FE4-03) and passes.
- T-FE-17 (string table v3) is done.

Not done: T-FE-18 to T-FE-28 and AC-FE-27's full run. The plan for them is under Handoff notes.

The verdict is FAIL because the lane's scope is not finished. Virgo has nothing to decide.

Branch `feat/WI-20261210-01-fe`, worktree `.claude/worktrees/agent-afe963da704c2abd2`. Commits are local only, never pushed. The tree is clean.

| Commit | Content |
|---|---|
| `b9fbf87` | handoff row 37; OB-1 to OB-4 |
| `3bd7cde` | row 37 start-line hold; Task 6.a pop-in re-measure |
| `a1441ed` | T-FE-15 e2e (version 5 hooks); clock size and banner wrap fixes |
| `daa4671` (head) | T-FE-17 string table v3 |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE5-01 | S2-high | `src/app/**`, `e2e/app-*.spec.ts` | T-FE-18 to T-FE-28 are not built: shell, the Rules, Verification, Podium, Final results and Cancelled screens, Setup presets, start line and Đếm lại, race chrome, Finishing and Skip, cycles, the layout spec, language. AC-FE-27's full run has not been done. The work item cannot reach G2 | Next FE attempt from `daa4671`; plan under Handoff notes | AC-FE-18 to AC-FE-27 |
| FE5-02 | S3-medium | `e2e/app-*.spec.ts` | The app specs still expect v2 texts ("Dừng cuộc đua", "Đang đua", "Thứ hạng chung cuộc", free clock entry) and the Winner screen. They were not run in this attempt and will fail until T-FE-18 to T-FE-28 rewrite them, as Q-18 plans | Rewrite in T-FE-18 to T-FE-28 | AC-FE-27 e |
| FE5-03 | S4-low | `src/arena/arena.ts` (start-line hold) | The hold was measured only with the harness, which presses Start at once. The strips became resident inside the 3 s countdown. If a host pressed Start and the art took longer than the countdown, runners would show the placeholder from GO. That case is not measured | Measure on the app's start line in T-FE-20 (the start line waits on the host, so strips are normally resident long before Start) | AC-FE-15 e, launch check |
| FE5-04 | S4-low | `src/app/strings.ts` | Some v2 keys stay until their consumers go: `decided_finish`, `decided_timeout`, `final_note` (winner.ts, T-FE-18), `stopped` (setup notice, T-FE-25), and `clock_help` and `clock_error` (free clock entry, T-FE-19). AC-FE-25 (a) "removed keys gone" is met only for the arena keys | Delete each in the task that removes its consumer | AC-FE-25 a |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/discovery/werewolf-chase/handoff.md` | doc | Row 37 appended. The release line now reads "T-FE-15 onward may start (released by rows 29 to 32; rows 33 to 36 accepted by Virgo's go in row 37)." (OB-2) |
| `docs/delivery/WI-20261210-01/spike/task-6a-report.md` | doc | The current result and the closed gate moved to the top; attempt 2 is marked superseded (OB-1). The re-measure bullets now cite AC-FE-10 and AC-FE-26 b (OB-3). Two constant columns were dropped and their values stated once (OB-4). New section "Start-line hold (row 37)" |
| `docs/delivery/WI-20261210-01/spike/task-6a-mac-row37.json` | data | Raw rows of the two headed races |
| `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` | code | Optional follow-modes and seeds arguments |
| `src/arena/residency.ts`, `residency.test.ts`, `arena.ts` | code | `Residency.allReady`. On the start line and in the countdown no runner is drawn until every drawn, non-failed runner's strip for its current animation is resident. `trace().startLineHeld` |
| `src/arena/harness.ts` | code | `hold=1` test mode (stays in READY; `__arenaTest.start()`) for the start-line find |
| `src/styles/arena.css` | code | The top-bar clock is now 50.67 stage px, which is 76 px at 1080p; the digits measured 43.6 px before and now meet NFR-09's 48 px. Line-height 1.2, because the content box overflowed at 1. The lead banner wraps instead of ending in "…" (AC-FE-25 d) |
| `e2e/arena-overlay.spec.ts`, `arena-find.spec.ts`, `arena-language.spec.ts`, `arena-race-reset.spec.ts` (and v3 texts in `arena-finish`, `arena-cycles`, `qa-harness`) | code | Version 5 hooks. New tests: the banner and live region (AC-FE-12 d), Top 10 row animation on and off under reduced motion (AC-FE-12 c), the start-line find (A-201) |
| `src/arena/strings.ts`, `src/app/strings.ts`, `strings.test.ts` ×2, `src/arena/overlay.ts` | code | The v3 table, the nine A-158 strings, the new keys in both languages, the copy check. The find notice now reads `find_selected`; the seconds left are in `data-left` |
| `evidence/fe/arena-stage-success-vi.png`, `arena-stage-success-en.png`, `arena-stage-loading-vi.png`, `arena-stage-loading-en.png` | screenshot | Race screen at 1920x1080 (Racing and countdown), v2 texts: taken before T-FE-17 |
| `evidence/fe/arena-lead-banner-vi.png` | screenshot | The lead-change banner (Racing) |
| `evidence/fe/find-success-start-line.png`, `find-success-cut.png`, `find-success-many.png`, `find-error-not-found.png`, `find-empty.png`, `find-loading-disabled.png` | screenshot | Find states, including the start line |

Not screenshotted: the race screen with v3 texts (the evidence run came before T-FE-17), and the app screens, which are not built.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| row 37 hold (red) | pnpm exec vitest run src/arena/residency.test.ts | 1 | 1 failed (`allReady` missing) |
| row 37 hold | pnpm exec vitest run src/arena | 0 | 120 passed |
| typecheck | pnpm typecheck | 0 | at `3bd7cde` and `daa4671` |
| Task 6.a pop-in re-measure | caffeinate -dimsu node …/measure-6a.mjs <out> 4180 60,300 0 leader 1 (headed) | 0 | popInFrames 0 and 0; finishPlaceholderFrames 0; median 120.5 fps, 1% low 107.5 fps; peak 53.4 MB; `3bd7cde` |
| T-FE-01 to T-FE-14 | as FE-1 to FE-4 | 0 | engine untouched; `pnpm test` exit 0 at `daa4671` |
| T-FE-15 (first run) | pnpm exec vitest run src/arena && pnpm exec playwright test (overlay, find, language, race-reset, finish) | 1 | 25 passed, 1 failed: the banner-gap test measured from a late status poll. Fixed to measure in-page frames |
| T-FE-15 | pnpm exec playwright test e2e/arena-overlay.spec.ts -g "AC-FE-12" --repeat-each 2 | 0 | 4 passed; `a1441ed` |
| T-FE-16 | as FE-4 | 0 | `a32e836` |
| T-FE-17 (red) | pnpm exec vitest run src/app/strings.test.ts src/arena/strings.test.ts (old tables) | 1 | 4 failed |
| T-FE-17 | pnpm typecheck && pnpm exec vitest run src/app/strings.test.ts src/arena/strings.test.ts | 0 | 13 passed; `daa4671` |
| full unit suite | pnpm test | 0 | 43 files, 366 tests |
| arena e2e on v3 strings | pnpm exec playwright test e2e/arena-overlay.spec.ts e2e/arena-find.spec.ts e2e/arena-language.spec.ts e2e/arena-race-reset.spec.ts e2e/arena-finish.spec.ts e2e/arena-cycles.spec.ts | 0 | 29 passed; `daa4671` |
| dependency and public diff | git diff --exit-code main -- package.json pnpm-lock.yaml public | 0 | unchanged |
| audit | python3 …/audit_project.py <worktree> | 0 | no findings; floors.json is 30 days old (re-verify) |
| T-FE-18 to T-FE-28 | as in the Brief | not run | FE5-01 |
| `pnpm test:stat`, `pnpm e2e` (full) | - | not run | the engine is unchanged since FE-1's green `test:stat` |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 to AC-FE-07 | met | The engine is unchanged; `pnpm test` exit 0 at `daa4671` |
| AC-FE-08 | not rerun | FE-1's `pnpm test:stat` exit 0; engine unchanged since then |
| AC-FE-09 | met (as amended by rows 33 to 35) | `vitest run src/arena` exit 0 |
| AC-FE-10 | met (as amended by row 36) | `tags.test.ts` exit 0; the e2e checks tags at ≥ 12 px at 1080p and no rank number in a tag |
| AC-FE-11 | met | Unit tests exit 0. The start-line find e2e (A-201) passed in this attempt |
| AC-FE-12 | met | (c) and (d) e2e exit 0 (`a1441ed`, rerun on v3 texts at `daa4671`); (a), (b) and (e) as FE-2; (b) the start list is a `ul` with no ranks, checked in the overlay e2e |
| AC-FE-13 | met (as amended by row 34) | as FE-4; public diff exit 0 |
| AC-FE-14 | met | (a) to (c) as FE-4. (d) Virgo's go on the re-measure is quoted in handoff.md row 37 |
| AC-FE-15 | met | (e) `popInFrames` 0 in both headed races after the hold (row 37). (a), (c) and (d): `arena-finish.spec.ts` exit 0 at `daa4671`. (b) as amended by row 34 |
| AC-FE-16 | met | `loop.test.ts` exit 0 |
| AC-FE-17 | met | `flow.test.ts` exit 0 (FE-4); the shell does not use it yet (T-FE-18) |
| AC-FE-18 to AC-FE-24 | not met | not built (FE5-01) |
| AC-FE-25 | not met | (a) the v3 table, the nine strings and the typecheck guard: met. The removed keys `stopped`, `decided_timeout` and `final_note` are still present (FE5-04). (e) copy check met. (d) is met for the race screen only (overlay e2e 0 clipped, 0 "…"); the app screens are not built. (b) and (c) not checked |
| AC-FE-26 | not met | `race-layout.spec.ts` is not written |
| AC-FE-27 | not met | not run |

**Amended-AC table (carried forward):**

| Row | ACs | Change |
|---|---|---|
| 33 | AC-FE-09 b | the leader-followed runner stays 0.5x |
| 34 | AC-FE-09 a, c, d | 5 rows; everyone in view drawn |
| 34 | AC-FE-13 | more landscape |
| 34 | AC-FE-15 b | raised byte cap |
| 34 | AC-FE-26 b, A-200 | reported, not gated |
| 35 | AC-FE-09 a | lane-derived depth; paint by on-screen y |
| 35 | Task 6.a report | overlap spread reported |
| 36 | AC-FE-10 | up to 50 tags, ≥ 12 px, 0 collisions; the ranked list stays Top 10 |
| 37 | AC-FE-15 e, launch check | the start line holds until drawn runners' strips are resident; popInFrames = 0 including pre-GO; 0.5x runners use 512x64 strips (accepted) |

### Assumptions
- **The hold condition.** A runner waits for the strip of its current animation (idle on the start line), not for any strip of its role. Failed roles do not hold, because `popInFrames` excepts them already. Name tags and the list still show during the hold. Only the figures wait.
- **The clock.** The top-bar digits were 40 stage px (60 px at 1080p); design v3 asks for 76 px. They are now 50.67 stage px. The design's line height of 0.9 overflows Barlow Condensed's content box and fails AC-FE-25 d, so the line height is 1.2. The digits' ink stays inside the 48 px bar (checked in `arena-stage-success-*.png`). T-FE-21 owns the rest of the top bar.
- **The banner.** It no longer ends in "…". A long name wraps to a second line, as AC-FE-25 d asks.
- **Find notice.** Design v3 drops the v2 countdown text (`cut`). The notice reads `find_selected`, and the seconds left are kept in `data-left` for the tests.
- **The language e2e** reads its expected texts from `src/arena/strings.ts`, so it follows the table version.
- **Test order.** The T-FE-17 strings were written before their tests. The red run was made by checking out the old tables against the new tests (4 failed), then restoring the new ones.
- **References.** `security.md` as FE-4. The app has no server, Server Actions or Route Handlers, so authentication, authorization and Zod at endpoints are n/a. CodeGraph was unavailable; grep was used.

### Open questions
- None for Virgo.

### Handoff notes for next lane
**Resolved in this attempt:**
- OB-1 to OB-4 (observer on FE-4's documents).
- FE4-02: pop-in is 0, by the row 37 hold.
- FE4-03: the arena specs are on version 5 hooks.
- FE4-04: half-size strips accepted in row 37.

**QA hooks (added or changed):**

| Hook | Meaning |
|---|---|
| `lead-banner` | the lead-change banner, `hidden` when not shown (FE-4) |
| `lead-live` | polite live region with the banner text (FE-4) |
| `leaderboard-row` | `data-lane`; slides with a Web Animation in 250 ms, none under reduced motion |
| `leaderboard-list` | `UL` with no `leaderboard-rank` on the start line; `OL` with ranks from GO |
| `name-tag` | pool of 50; visible ones lack `hidden`; `data-lane`; classes `leader`, `followed`, `plain`, `small` |
| `cut-notice` | text "Người chơi đã chọn: {name}"; **new** `data-left`, the whole seconds left in the 3 s find follow |
| `__arenaTest.trace().startLineHeld` | **new**: true while the start line holds the figures for art |
| harness `hold=1`, `__arenaTest.start()` | **new**: stay in READY; start the race on demand |
| `data-state` | none added; `root.dataset.state` (engine state) is unchanged |

**Plan for the next FE attempt, from `daa4671`:**
1. **T-FE-18.**
   - Rewrite the shell: `ScreenName` gains `rules`, `verification`, `podium`, `results` and `cancelled`; Finishing is a flow state over `arena`. Drive the screen from `screenFor(state)` and `flowFor(snap, beats)` (`src/app/flow.ts` is ready).
   - Add five minimal screen modules.
   - Delete `screens/winner.ts`, `winner-text.ts`, `winner-text.test.ts` and `e2e/app-winner.spec.ts`, then the string keys `decided_finish`, `decided_timeout` and `final_note`.
   - Write `seam.test.ts` for AC-FE-27 b to d.
2. **T-FE-19 to T-FE-26** in Brief order.
   - Each rewrites its `e2e/app-*.spec.ts`; the v2 texts in those specs are listed in FE5-02.
   - T-FE-19 deletes `clock_help` and `clock_error`; T-FE-25 deletes `stopped`.
   - T-FE-20 measures the start-line hold on the app (FE5-03).
3. **T-FE-27:** `e2e/race-layout.spec.ts`, using the `__arenaPerf` keys.
4. **T-FE-28 and AC-FE-27:** `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm test:stat && pnpm build && pnpm e2e`, then `audit_project.py`. Retake the race-screen screenshots in both languages with v3 texts.
