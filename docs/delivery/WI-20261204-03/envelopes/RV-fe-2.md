## Stage return: WI-20261204-03/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-10T01:42:52Z

Tier: trunk. Fix confirmation for RV-fe attempt 1. I checked each kept S3 against `git diff a1ca8c5 7ed5b11`; the head is now 131c17f, and its commits after 7ed5b11 touch only README.md and design-spec.md. All six S3 findings are closed. The six S4 findings stay open as follow-ups. The fix diff introduces no new S1, S2 or S3 problem. Beyond my findings it also brings EN plurals in `fill`, focus rings on the toggles and the rankings, and 44 px VI/EN buttons, all from other reviewers' findings (RV-UX). I checked them for regressions only.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-S1-01 | S3-medium | src/arena/loop.test.ts:81 | 🟡 Closed at 7ed5b11. The guard now uses `/\bexport \{([^}]*)\}/g` and asserts `expect(runtime).toContain('foldName')`, so a second export on one line is read and an empty match fails | None (verified) | AC-FE-11 |
| RV-FE-S2-01 | S3-medium | src/app/toggles.ts:17-21, src/app/strings.ts | 🟡 Closed at 7ed5b11. The `aria-label` bind and the `lang_vi`/`lang_en` keys are removed, so the buttons are named by their visible "VI"/"EN" and the group keeps its `lang_group` label. No reference to either key is left in src or e2e (grep), and `tsc --noEmit` exits 0 | None (verified) | AC-FE-09 |
| RV-FE-S3-01 | S3-medium | src/app/screens/reveal.ts:67-72, 176-177 | 🟡 Closed at 7ed5b11. There is one `highlightTimer`: `highlight()` clears it before it re-arms, and `clearTimers()` clears it too. Highlights no longer join `timers`, so that array stops growing per keystroke. A new TC-08 case types "thu h" at 400 ms intervals and asserts the highlight lasts more than 2.5 s after the last key | None (verified) | AC-FE-04, TC-08 |
| RV-FE-S3-02 | S3-medium | src/app/screens/reveal.ts:188 | 🟡 Closed at 7ed5b11. `pick()` calls `findInput.focus()`, and TC-08 asserts the searchbox is focused after a pick | None (verified) | AC-FE-04, TC-08 |
| RV-FE-S4-01 | S3-medium | src/app/screens/winner.ts:74-78 | 🟡 Closed at 7ed5b11. Race again gets `aria-describedby="winner-name winner-role winner-method"`, and the three elements get those ids. TC-12 asserts `toHaveAccessibleDescription(/^<name> .+ First over the line after \d+\.\d s$/)` | None (verified) | AC-FE-07, TC-12 |
| RV-FE-01 | S3-medium | src/app/screens/stop-dialog.ts | 🟡 Closed at 7ed5b11. `isOpen` and `setLang` are removed from the interface and from the object `createStopDialog` returns, along with the now-unused type import | None (verified) | R-009 |
| RV-FE-S1-03 | S4-low | src/app/shell.ts:132, 142, 95-101 | 🟢 Open as a follow-up. A rejected `confirmSetup` or `restart` still advances `seedSequence`, so a `?seed=` replay shifts by one | Commit the seed only on accepted events (check `g.snapshot().state` first, or use a peek/commit pair), and add a shell.test case | AC-FE-08 |
| RV-FE-S1-04 | S4-low | src/app/shell.ts:198-205 | 🟢 Open as a follow-up. A non-WebGL error thrown during boot is re-thrown inside `.then`, which leaves Setup on "loading" forever | Log it, set a blocking status, and fall through to `screens.setup.update(BOOT)` | AC-FE-11 |
| RV-FE-S2-02 | S4-low | src/app/screens/setup.ts:167-177 | 🟢 Open as a follow-up. A line that is both a duplicate and too long shows one chip tag | Use `Map<number, Set<tag>>` and append one tag per entry | AC-FE-02 |
| RV-FE-S2-03 | S4-low | src/app/setup-parse.ts:34 | 🟢 Open as a follow-up. The duplicate key uses `toLowerCase()`, which is not full case folding (ß/SS), and it keeps zero-width characters | Accept and note it, or widen the key and add test rows | AC-FE-02 |
| RV-FE-S3-03 | S4-low | src/app/screens/reveal.ts (runFind, `find_none`) | 🟢 Open as a follow-up. The not-found message repeats the query untrimmed | `say('find_none', { q: q.trim() })` | AC-FE-04 |
| RV-FE-S4-02 | S4-low | src/app/screens/winner.ts (fitName) | 🟢 Open as a follow-up. The name is fitted before the Vietnamese 800 font subset may have loaded | Refit after `document.fonts.load(...)` resolves | AC-FE-07 |

Closed in attempt 1 by ruling: RV-FE-S1-02 (the loop.test.ts edit is accepted) and RV-FE-S4-03 (the `decided_finish` wording).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-03-20261209T1613/RV-fe-1.md | review | Attempt 1. The ledger rejected it under CR-022 because its AC rows were not machine-readable |
| feat/WI-20261204-03 @ 7ed5b11 (head 131c17f) | code | FE G3 fixes, verified here |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| fix diff | `git diff a1ca8c5 7ed5b11 -- src e2e/app-reveal.spec.ts e2e/app-winner.spec.ts` | 0 | all six S3 fixes are present as described in Findings |
| changes after the fixes | `git diff --stat 7ed5b11 131c17f` | 0 | only README.md and design-spec.md; no code |
| unit tests | `pnpm exec vitest run src/app src/arena/loop.test.ts` | 0 | 9 files, 70 tests passed, including the new strings.test.ts and the stricter loop.test.ts guard |
| typecheck (removed string keys and dialog members) | `pnpm exec tsc --noEmit -p .` | 0 | no errors |
| stale references | `! grep -rn -e lang_vi -e lang_en -e isOpen src e2e` | 0 | no matches |
| audit | copied from the FE-1 envelope | 0 | not re-run: the fix diff adds no dependency and does not touch the files the audit scores (package.json and the lockfile are unchanged) |
| break-it: across 20 Race again and Stop cycles, a document `keydown` listener, a rAF loop or a reveal timer survives its screen and piles up | read stop-dialog.ts:33-58 (one `close()` path removes the listener, and `open()` re-adds the same function reference, which the browser de-duplicates), arena.ts:61-65 (`hide` stops the countdown rAF and closes the dialog), countdown.ts:26-48, reveal.ts:66-70,244-249, winner.ts:117-150,190-195 (`token++`, `cancelAnimationFrame`), dom.ts:33-58 (static `Texts` are bound once at construction; per-round `dyn` is replaced), toggles.ts:53 (one `fullscreenchange` listener at creation); e2e/app-cycles.spec.ts TC-13 and TC-20 assert heap at cycle 20 within 10% of cycle 10 | 0 | held: every per-round listener, rAF and timer has a matching teardown on `hide`, and nothing is added per cycle at the document level. Only reveal's `timers` grows per Find keystroke within one round, and it is cleared on hide (folded into RV-FE-S3-01) |
| break-it: Race again starts the arena countdown from the previous race's `ctx.startedAt` | read shell.ts:134-140 (`startedAt` is set inside the command, before `apply` runs `sync`) and arena.ts:48-57 (the countdown starts only in `show` and only in START_COUNTDOWN). The only way into START_COUNTDOWN is `startRace` | 0 | held: `startedAt` is always the current race's `t` when the arena screen shows |
| break-it: a throw while the shell refreshes art progress (`shell.sync()` at shell.ts:212, outside `apply`'s try) stops the art preload, so the Reveal progress line stays stuck | read shell.ts:209-224 and src/arena/assets.ts:50-80 (`onProgress` in its own try/catch); assets.test.ts:84 "RV-FE-18: a throwing onProgress does not reject preloadArt or stop the other roles" | 0 | held: `preloadArt` isolates `onProgress`. In the final `.then`, `ctx.art` is set before `refresh()`, so a throw leaves only an unhandled rejection and `running: false` |
| break-it: a language switch while the Stop dialog is open, or during the reveal flip, leaves stale strings or changes state | read shell.ts:147-155, arena.ts:28-29,66-68 (the dialog shares the arena screen's `Texts`), reveal.ts:250-255, toggles.ts:56-60 | 0 | held: the dialog strings update through the shared `Texts`, the flip's `done` timer is untouched, no command runs, and the toggles are not moved, so focus stays on the toggle (AC-FE-09 b) |
| break-it: confirming Stop leaves focus on a hidden element, or skips the Setup prefill and notice | read stop-dialog.ts:27 → shell.ts:141,169 → sync → arena.ts:61-65 (`close(false)`, no focus return to the hidden Stop race) → setup.ts:221-231 (prefill from `lastSetup`, focus on Deal or Names) | 0 | held: focus lands on Setup, and the notice resets through `noticeDismissed = false` on `stopped` |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | registry.ts and registry.test.ts (the real roster: 195 roles split 75/55/40/25, plus the unavailable and invalid cases); seam.test finds no `ability` |
| AC-FE-02 | met | setup-parse.ts, setup-parse.test.ts and setup.ts; TC-03 to TC-06 and TC-10 |
| AC-FE-03 | met | reveal.ts build, flip and renderHead; TC-06, TC-07 and TC-21 |
| AC-FE-04 | met | single highlight timer and refocus after a pick (7ed5b11); TC-08 now times the highlight from the last keystroke |
| AC-FE-05 | met | shell.ts startRace with `performance.now()`; countdown.ts and countdown.test.ts; shell.test setActive sequence; TC-06, TC-09 and TC-22 |
| AC-FE-06 | met | arena.ts, stop-dialog.ts and shell.ts stopRace/onEvent; TC-10, TC-11 and TC-20 (heap ratio from the FE envelope); teardown break-it row held |
| AC-FE-07 | met | winner.ts with the `aria-describedby` fix, winner-text.ts and winner-text.test.ts; TC-12 with the accessible-description assertion, TC-21 and TC-22 |
| AC-FE-08 | met | shell.ts raceAgain/newRace and seedSequence; seed.test.ts and shell.test; TC-13 and TC-14 |
| AC-FE-09 | met | toggles.ts (buttons named by their visible text, 44 px), strings.ts with `en: AppStrings` and a typecheck exit of 0; seam.test; TC-15 and TC-23 |
| AC-FE-10 | met | shell.ts sync/apply/command; shell.test.ts and seam.test (`Date.now`) |
| AC-FE-11 | met | one `createArena(` site behind the `started` guard; the engine is unchanged; package.json changes only `packageManager`; the export guard is fixed (S1-01); T-FE-13 run 3 |
| AC-FE-12 | met | `public/.nojekyll`, `base: './'`; TC-18 per the FE envelope (554,741 B initial download) |
| AC-FE-13 | met | dom.ts writes through `textContent` and attributes only; seam.test sink and storage guards; TC-19 |
| AC-FE-14 | met | `pnpm-lock.yaml` added, `package-lock.json` deleted, `packageManager: pnpm@12.6.0` the only package.json change; TC-24 |

### Assumptions
- The e2e results for the new and changed cases (TC-08, TC-12) were not run by me. QA is running e2e in this worktree, and the orchestrator said not to start servers. I read the assertions only.
- FE1-02 (the TC-Q25 rewrite in e2e/qa-harness.spec.ts) is outside fe.diff and was not reviewed here; it belongs to QA or an orchestrator ruling.
- The severity scale is the skill's own mapping, because solution-brief-contract.md section 7 was outside my allowed context.

### Open questions
- None

### Handoff notes for next lane
- Six S4 follow-ups stay open: S1-03, S1-04, S2-02, S2-03, S3-03 and S4-02. None blocks the merge.
- Read these yourself before merging: src/app/shell.ts (boot, the engine seam, the one arena, the seeds) and src/arena/index.ts with loop.test.ts (the public-surface guard).
