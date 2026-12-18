## Stage return: WI-20261211-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v7 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-18T06:06:40Z

Re-review of fix loop 2: `git diff af5e4e0..2026a55` on `feat/WI-20261211-01-fe` (worktree `.claude/worktrees/agent-a922d75051f177b48`). The code was judged, not FE-11's account.
- All three S2 findings of RV-fe-1 are fixed and verified. No S1 or S2 is open.
- There are three new findings: one S3 (🟡 Should-fix) and two S4 (🟢 Nit).
- Verdict: Approve with nits, which maps to PASS.
- The status of each RV-fe-1 item and of decisions 36 to 39 is under Handoff notes.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE2-01 | S3-medium | `src/arena/overlay.ts:419-432` with `src/arena/arena.ts:407, :582` | 🟡 **Introduced by decision 39's implementation: in follow-leader mode, the polite follow status now speaks every raw lead change.** `marked` is the leader every frame when nothing is selected, so `followParts(...).head` changes with each lead change. That rewrites the `aria-live="polite"` status ("Dẫn đầu: {n}"; e2e `journey-follow.spec.ts:240` asserts that text). Before this round the leader-mode text was '' while running. The change bypasses `LeadAnnouncer`'s throttle (`board.ts:58`): Task 7.b had 33 to 113 lead changes per race against 12 to 56 banners. A screen-reader user hears each throttled `leadLive` banner plus an extra announcement for every lead change. There is also no `aria-atomic`, so the outcome is read without its head. This is not a Must breach: no principle covers live regions. The code meets decision 39 and AC-FE-12 (d) as written; the fix keeps both. | Keep the visible "[triangle] {n}" but keep it out of the live region while the leader runs. Either put `aria-hidden="true"` on `followStatusSr` and `followStatusText` when `st.leader && parts.out === null`, or set `aria-live="off"` in that state. `leadLive` already announces the lead, throttled. Set `aria-atomic="true"` on `.ar-follow-status`, and write only the spans whose text changed. Add a unit test: 3 lead changes in leader mode cause no live-region text change. | AC-FE-12 d, AC-FE-11 a, decision 39 |
| RV-FE2-02 | S4-low | `src/arena/follow-status.ts:31-38` | 🟢 **The tie ruling can show two runners in one place at the edge of `places`.** Take an exact tie between lanes 2 and 5 for place 3 (P = 3), where the engine's `tieBreak` gives the place to lane 5. Lane 5 shows "3rd" from `places`. Lane 2 has no entry, so it falls back to lane order: k = 1 + 2 + 0 = 3, and it also shows "Finished 3rd". The engine's `rankings` (`leaderboard.ts:21-28`), which Final results uses, puts lane 2 4th. Separately, the lane-order k shown before FINISHED can flip once at FINISHED, which the ruling allows. This is rare: `crossedAtMs` comes from interpolated fractional steps (`race.ts:82`, `clock.ts:26`, no rounding), so an exact float tie is uncommon. | At FINISHED and after, take k from `snap.rankings` (index + 1 for a crossed lane). That is the engine's own order: places, then time, then lane. Keep the `places`/lane fallback for before FINISHED. Add a test case: a two-runner tie split across place P. | AC-FE-12 a, e |
| RV-FE2-03 | S4-low | `src/arena/strings.ts:32, :86`; `src/arena/overlay.ts:401-406` | 🟢 `find_off` says find works "only while the race is running", but find is also allowed on the start line (`findAllowed = state === 'READY' \|\| state === 'RACING'`, `arena.ts:401`). The description is attached to the find input during the countdown and after FINISHED, so it states the wrong rule there. It is correct for the Follow leader button, which works while racing only. | Use separate wording per control. For find: "Tìm dùng được ở vạch xuất phát và khi đang đua" / "Find works on the start line and while racing". | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261211-01-fe @ 2026a55 | code | Reviewed `git diff af5e4e0..2026a55 -- src e2e vite.config.ts` and `measure-7a.mjs` |
| /private/tmp/claude-502/s/159076886364/scratchpad/fuzz/tags-fuzz.test.ts | throwaway test | Seeded tag-layout fuzz, outside the repo, not committed; `old-fuzz.test.ts` beside it runs af5e4e0's `tags.ts` |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| typecheck | `pnpm typecheck` (worktree) | 0 | Clean |
| targeted unit | `pnpm exec vitest run` on scenery-draw, tags, perf, follow-status, find, journey-contrast, journey-guard, progress, draw, ambient, journey and seam tests | 0 | 12 files, 141 passed |
| break-it: fairness. A render-side fix (scenery hashing, raceChange, follow status) draws entropy or touches the engine | `git diff af5e4e0..2026a55 -- src` grepped for Math.random, Date.now, performance.now, crypto, .advance(, .seed and tieBreak; read the journey-guard import walk | 0 | held: the only hit is `snap.seed`, read in `raceChange` for an equality test and never passed to the engine. Scenery hashes world cells, the guard covers the import closure (it reaches draw.ts and camera.ts), and winner selection is untouched (R-001, R-003, R-004). |
| break-it: tie ruling. An exact tie inside places 1..P, or with no places yet, shows a place the engine did not give | Traced `follow-status.ts:31-38` against `places.ts:17-29` and `leaderboard.ts:21-28` | 0 | held: a tied lane in `places` shows its engine place, and with no places it shows time then lane. The tie across place P is RV-FE2-02. |
| break-it: lead-frame window. The overlap rule loses or double-counts frames when two banners fall in one tick or within 500 ms | Read `perf.ts:184-206` and `harness.ts:271-276` | 0 | held: frames go to the newest window, which runs to its banner + 500 ms, so no frame after any banner is lost. An empty earlier window reports worst 0 (`Math.max(0, ...)`). `leadOk` also requires the window count to equal the banner count. |
| break-it: parallax wrap. Large unwrapped offsets or negative k break `cells()` | Read `scenery-draw.ts:111-116` and `scenery.ts:80-82`; read the wrap test (`scenery-draw.test.ts:44-63`, 1,500 px for 19 colours, both directions) | 0 | held: the offsets are unwrapped stage px, k starts at `floor((xa - right - off)/step)`, and patterns use `mod()`, so there is no wrap left to jump. |
| break-it: tag stacking. A wider stacked leader still lands under the list, overlaps the followed tag, or leaves the area | Seeded fuzz, 3,000 dense frames with widths 40 to 160 px: `pnpm exec vitest run --root <scratch>/fuzz`, run against 2026a55 and af5e4e0's `tags.ts` | 0 | held: key tag under the list 0 (158 on af5e4e0), key-to-key overlap 0, outside the area 0. |
| break-it: SR announcement on pick. Selecting a runner is spoken twice or not at all | Read `overlay.ts:332-338, 419-432` and e2e `journey-follow.spec.ts:74` | 0 | held: `say(null)` empties the find line, and the follow status (always in the tree, clipped by `.empty`) speaks "Đang theo dõi {n}" once. A language switch clears `shown.cut` (`overlay.ts:490`), so the hidden prefix follows the language. |
| break-it: decision 37. Another START_COUNTDOWN to READY path with the same seed keeps a stale follow | grep of the shell.ts and game.ts transitions | 0 | held: only `restartStep` (`shell.ts:182-189`) does this, in one synchronous `run`. Stop goes to CANCELLED, and Race again draws a new seed. |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-05 | met | Wrap, overhang and landmark continuity fixed; scenery-draw.test asserts each |
| AC-FE-06 | met | Decision 36 implemented; reduced-cut test (`scenery-draw.test.ts:131-143`) |
| AC-FE-08 | met | Stacking fixed; fuzz shows 0 key tags under the list |
| AC-FE-11 | met | Decision 37 implemented; the pick announcement holds |
| AC-FE-12 | met | Decisions 38 and 39 implemented; RV-FE2-01 (S3) and RV-FE2-02 (S4) noted |
| AC-FE-14 | met | The contrast test reads tokens.css and arena.css |
| AC-FE-20 | met | Window fixed; the 33.2 ms miss was accepted by Virgo (decision 40) |

### Assumptions
- `audit_project.py`: FE-11's Checks run lists no run of it, so there is no exit code to copy. It was not re-run in this read-only re-review.
- Playwright was not run, as instructed. The e2e results are FE-11's claims; only the e2e diff was read.
- The engine's places hold P = min(3, runners) (`types.ts:68`), so RV-FE2-02 needs an exact tie across place 3.
- `scenery-draw.ts:200-360` (the S5, S2 and S3 layers) was checked through the wrap and overhang tests, which cover their colours, not line by line.

### Open questions
- None

### Handoff notes for next lane
- RV-FE2-01 (S3) is worth fixing before the merge: it changes what a screen-reader user hears in every race in the default follow-leader mode.
- RV-FE-S4-05 (the INV-1 wall-clock bound) stays with QA. Decision 37 has unit and source tests only; no e2e drives "Đếm lại" in the arena.
- Status of the RV-fe-1 fix list (26 items; the "was" level is from RV-fe-1):

| ID | Was | Status | Evidence in af5e4e0..2026a55 |
|---|---|---|---|
| RV-FE-S1-01 | was S2 | Fixed | `scenery-draw.ts:111-116` `cells()` indexes each layer by world cell; wrap test `scenery-draw.test.ts:44-63` |
| RV-FE-S2-01 | was S2 | Fixed | `tags.ts:164-177` right-aligns the stacked leader and re-checks `covered()`; fuzz 158 to 0 |
| RV-FE-S5-01 | was S2 | Fixed | `perf.ts:194` overlap rule; the `≤ 500 + 16` assertion is removed; `perf.test.ts:143-157` covers both probes |
| RV-FE-S1-02 | was S3 | Fixed | Extent culling in `cells()`, clipping in `rect()`/`disc()`; area-continuity and blend-edge tests (`scenery-draw.test.ts:68-92`) |
| RV-FE-S1-03 | was S3 | Fixed | Bridge and arches drawn by extent (`scenery-draw.ts:532-541`); edge test `:94-115` |
| RV-FE-S5-02 | was S3 | Fixed | `perf.test.ts:159-177`; `harness.ts:274` opens one window per banner; `measure-7a.mjs:132` requires the window count to equal the banners |
| RV-FE-S5-03 | was S3 | Fixed | `vite.config.ts` `test.css.include`; `journey-contrast.test.ts:7-8, :86-95`; token `--color-plate-92` |
| RV-FE-S1-04 | was S4 | Fixed | Front off-screen at w = 0 and 1 (`scenery-draw.ts:494`); test `:122-125` |
| RV-FE-S1-05 | was S4 | Fixed | `PAL`, `SHIRTS`, `CONFETTI` parsed once |
| RV-FE-S1-06 | was S4 | Fixed | `camera.ts` `worldAt` |
| RV-FE-S2-02 | was S4 | Fixed | `tags.ts:168`; test |
| RV-FE-S2-03 | was S4 | Fixed | `tags.ts:176`; test |
| RV-FE-S3-01 | was S4 | Fixed | `journey.ts:26-29` comment; journey.test guard |
| RV-FE-S3-02 | was S4 | Fixed | `ambient.ts:14` |
| RV-FE-S3-03 | was S4 | Fixed | `arena.ts:603, :638` take `marked` |
| RV-FE-S3-04 | was S4 | Skipped with reason | Pre-existing; a refactor outside this round. Accepted |
| RV-FE-S4-01 | was S4 | Fixed per the ruling | `follow-status.ts:31-38`; the gap at the edge of P is RV-FE2-02 |
| RV-FE-S4-02 | was S4 | Fixed | `seam.test.ts:133` |
| RV-FE-S4-03 | was S4 | Skipped with reason | Removing the divs moves the header titles, with no visual re-check. Accepted |
| RV-FE-S4-04 | was S4 | Fixed | `toggles.ts:1-2` |
| RV-FE-S4-05 | was S4 | Skipped with reason | Owned by QA (R-015); stays open there |
| RV-FE-S4-06 | was S4 | Fixed (decision 37) | `find.ts:10-14`, `arena.ts:357-365`; find.test |
| RV-FE-S5-04 | was S4 | Fixed | `journey-guard.test.ts:39-52` import walk |
| RV-FE-S5-05 | was S4 | Fixed | `draw.test.ts:177` |
| RV-FE-S5-06 | was S4 | Fixed | `tags.test.ts:168-173, :280` |
| RV-FE-S5-07 | was S4 | Fixed | `draw.test.ts:172` |

- Brief v7 decisions:

| Decision | AC | Status | Evidence |
|---|---|---|---|
| 36 | AC-FE-06 c | Implemented | `scenery-draw.ts:484` snaps w to 0 or 1 under reduced motion. The sky, far, strip, props, dither and details all use that w; the label rule is untouched; test `:131-143`. |
| 37 | AC-FE-11 d | Implemented | 'restart' only for START_COUNTDOWN to READY with the same seed. Find and follow are kept; tags, motion, animation and camera reset. |
| 38 | AC-FE-12 | Implemented | Status 13.33 stage px (20 px at 1080p), outcome in the signal colour (`.ar-follow-out`), sub-line and count 9.33 px (14 px at 1080p), role line unchanged; the e2e fit spec asserts ≥ 20 px. |
| 39 | AC-FE-12 | Implemented | Head `String(lane + 1)` with the triangle, then " · outcome". The live-region side effect is RV-FE2-01. |
| 40 | AC-FE-20 | No code, as ruled | Not re-opened. |
