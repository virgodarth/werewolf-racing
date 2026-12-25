## Stage return: WI-20261223-01/FE attempt 3 (FE/arena: T-FE-16 on the integration branch, and fix round 2 of FE-A-01)

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (used as the TypeScript lane, A-46; the project is Vite + Phaser) · **Date:** 2026-12-24T01:00:00Z

Every T-FE-16 check passes on `feat/WI-20261223-01-int` at 630e340. AC-FE-23 is met on the orchestrator's full re-run of its command on 630e340 (exit 0, 273 passed, 1 skipped). The log is `/private/tmp/claude-502/s/131525403561/scratchpad/ac-fe-23-630e340.log`. Per the ruling in the run ledger, the TC-23 failure in the earlier run is recorded as a flake (FE-A-02). No code changed since attempt 2.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-A-01 | S3-medium | Closed in fix round 2. `e2e/screen-hash.ts`, `e2e/theme-screens.spec.ts`, `normal-screen-hashes.json` | Round 2 per the ruling. Before every Normal capture the active element is blurred and every textarea is scrolled to the top. `--hide-scrollbars` joins the raster flags, now shared as `STABLE_RASTER` from screen-hash.ts, so the baseline and the head launch and capture alike. The 8 hashes were re-recorded from a scratch worktree of 8f6256a. Byte-exact, no pixel tolerance | done in 630e340 | AC-FE-11 screen half |
| FE-A-02 | S4-low | `e2e/app-setup.spec.ts:213`, TC-23 | In the full run the test read the leaderboard text before the list rendered: it got "", the list then read "An" (a timing race in the test). Alone: 5/5 pass. The previous full run on 8249090 passed it. This work item does not change the leaderboard or this spec | flake, passed on the full re-run | AC-FE-23 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-01-int` @ 630e340 | code | 7e88d01 merge of screens; 8249090 suite-gate closed; 4f0ec5c merge of 17782b4; 630e340 FE-A-01 round 2 |
| docs/delivery/WI-20261223-01/suite-gate.md | doc | Status: closed. All 8 parts approved. Arena rows quote the arena half; the 4 screen rows quote "Setup décor,Podium + results décor,Greeting line,Christmas button words" from the handoff.md entry "WI-20261223-01 suite gate, screen half". Every switch stays on |
| docs/delivery/WI-20261223-01/normal-screen-hashes.json | doc | Re-recorded from 8f6256a with STABLE_RASTER and the settled capture |
| art/work/suite-gate/*.png (31, git-ignored) | screenshot | Gate pack on the int head: 19 arena shots and 12 screen shots |
| evidence/fe/arena-christmas-*.png | screenshot | Unchanged from attempt 1 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (CR-024) | `python3 "<skills>/nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f` at 630e340 | 0 | 0 findings (0 blocking, 0 should-fix, 0 nits, 0 notes). Static scan only; floors.json is 43 days old; the project has no Next.js, so most rules do not apply |
| test (red) T-FE-02 (attempt 1) | not run | n/a | The test was written after the theme data; no red run was recorded |
| test (red) T-FE-03 (attempt 1) | not run | n/a | The sleigh code was written before its tests; no red run was recorded |
| test (red) T-FE-04 (attempt 1) | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-05` | 1 | 2 failed before the moon, star and windows existed |
| test (red) T-FE-05 (attempt 1) | `pnpm exec vitest run src/arena/overlay-greeting.test.ts`; `pnpm exec vitest run src/arena/scenery-draw.test.ts -t AC-FE-06` | 1, 1 | 6 failed (no `greetingHidden` export); 2 failed (no banners) |
| test (red) T-FE-06 (attempt 1) | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-08` | 1 | 3 failed before the props existed |
| test (red) FE-A-01 round 2 (attempt 2) | `playwright theme-screens.spec.ts -g normal --repeat-each=5` (int 4f0ec5c, before the fix) | 1 | 4/5; run 2 got setup-12-vi cae6c30b… against the recorded 9b4d7397… (the failure the fix answers) |
| Merge of screens (c8e09a3) | `git merge --no-ff feat/WI-20261223-01-screens` | 0 | Clean, 7e88d01. The `src/app/strings.ts` import move is kept |
| Merge of the FE-A-01 fix (17782b4) | `git merge --no-ff feat/WI-20261223-01-screens` | 0 | Clean, 4f0ec5c |
| Arena Normal hashes, 5 in a row (int 4f0ec5c) | `playwright theme-landscape.spec.ts -g normal --repeat-each=5` | 0 | 5/5. No flags added: it did not flake |
| Screen Normal hashes, 5 in a row (int 4f0ec5c, before round 2) | `playwright theme-screens.spec.ts -g normal --repeat-each=5` | 1 | 4/5. Run 2 got setup-12-vi cae6c30b… against the recorded 9b4d7397… |
| Record from 8f6256a (round 2) | scratch worktree of 8f6256a + `e2e/base-screens.spec.ts` (scratch, uncommitted: STABLE_RASTER + `screenHashes`) with `SCREEN_HASH_RECORD=1` | 0 | 8 hashes written |
| Screen Normal hashes, 10 in a row on 8f6256a | the same scratch spec `--repeat-each=10` | 0 | 10/10 |
| Screen Normal hashes, 10 in a row on the int head | `playwright theme-screens.spec.ts -g "normal: setup" --repeat-each=10` | 0 | 10/10 |
| AC-FE-11 | `playwright theme-landscape -g normal` and `theme-screens -g normal`, in the full run at 630e340 | 0 | both passed (plus the 5/5 and 10/10 above) |
| AC-FE-12 | `git diff --exit-code $B -- src/engine`; decor.ts grep; `vitest seam.test.ts`; `playwright journey-fairness.spec.ts` | 0 | Engine unchanged; journey-fairness passed on 8249090 and in the full run at 630e340 |
| AC-FE-13 | `playwright journey-budget audio-budget`; `! git grep data:image/ -- src` | 0 | JS 478,472 B (+4,536 of 10,240); CSS 8,360 B (+92 of 4,096); no image added |
| AC-FE-21 | `playwright theme-suite theme-screens -g gate && ls art/work/suite-gate/*.png \| wc -l` | 0 | 8 passed; 31 PNGs (at least 30) |
| AC-FE-22 | `vitest themes.test.ts -t AC-FE-22` | 0 | 3 passed, the "no pending row" case included |
| AC-FE-23 package and engine | `git diff --exit-code $B -- src/engine && test -z "$(git diff $B -- package.json \| grep '^[+-] ' \| grep -v axe-core)"` | 0 | Only `@axe-core/playwright` added |
| AC-FE-23 suite | `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` (630e340) | 1 | Install, typecheck, unit tests (658/658) and build passed. e2e: 272 passed, 1 skipped, 1 failed (TC-23, FE-A-02) |
| TC-23 re-run | `playwright app-setup.spec.ts -g TC-23 --repeat-each=5` | 0 | 5/5 |
| AC-FE-23 full re-run (orchestrator, 630e340) | AC-FE-23's full command; log `/private/tmp/claude-502/s/131525403561/scratchpad/ac-fe-23-630e340.log` | 0 | src/engine unchanged, package.json differs only by axe, frozen install, typecheck, 658/658 unit tests, build; e2e 273 passed, 1 skipped (PERF); TC-23 passed |
| Earlier full run (8249090, same src as the head) | `pnpm exec playwright test --trace=off` | 0 | 273 passed, 1 skipped |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | attempt 1 (0c1e77d). The screen record was re-recorded from 8f6256a in round 2 |
| AC-FE-02 | met | attempt 1; AC-FE-02 tests pass in the int unit run |
| AC-FE-03 | met | attempt 1; int unit run 658/658 |
| AC-FE-04 | met | as AC-FE-03 |
| AC-FE-05 | met | as AC-FE-03 |
| AC-FE-06 | met | theme-suite greeting passed in the int full run |
| AC-FE-07 | met | int unit run |
| AC-FE-08 | met | int unit run |
| AC-FE-09 | met | int unit run |
| AC-FE-10 | met | theme-suite and theme-landscape reduced passed in the int full run |
| AC-FE-11 | met | Arena 5/5 and screens 10/10 on the int head, 10/10 on 8f6256a, both passed in the full run |
| AC-FE-12 | met | Engine unchanged, seam test passed, journey-fairness passed on the int branch |
| AC-FE-13 | met | budget specs exit 0 on the int head |
| AC-FE-14 | met | attempt 1 (perf reports); visibility and app-panels passed in the int full run |
| AC-FE-15 | met | theme-screens wording passed in the int full run (FE/screens' AC, re-run here) |
| AC-FE-16 | met | theme-screens greeting and undress passed in the int full run (FE/screens) |
| AC-FE-17 | met | setup-decor passed in the int full run (FE/screens) |
| AC-FE-18 | met | podium-decor passed in the int full run (FE/screens) |
| AC-FE-19 | met | results-decor passed in the int full run (FE/screens) |
| AC-FE-20 | met | layout, contrast and still passed in the int full run (FE/screens) |
| AC-FE-21 | met | gate command exit 0; 31 PNGs |
| AC-FE-22 | met | exit 0; record closed, all 8 approved, quotes verbatim in handoff.md |
| AC-FE-23 | met | The orchestrator's full re-run of AC-FE-23's command on 630e340 exited 0: 273 e2e passed, 1 skipped (log above). The earlier exit 1 was the TC-23 flake (FE-A-02) |

### Assumptions
- The 8f6256a record came from a scratch worktree (removed afterwards) that ran an uncommitted copy of the `normal` case: the same `STABLE_RASTER` and the same `screenHashes` from screen-hash.ts. At 8f6256a, theme-screens.spec.ts cannot load, because it reads theme fields that did not exist yet.
- Settling the capture state blurs the focused control. The podium's focused "Final results" button is therefore captured unfocused on both sides.
- Each screen record row quotes the whole answer, because handoff.md quotes Virgo's 4 ticks as one string.
- FE-A-02 is read as a load flake, not a regression: this work item does not change the leaderboard or that spec, and another agent's Playwright suite ran on this Mac during the run.
- Attempt 3 is written to FE-1.a3.md; FE-1.md (attempt 1) and FE-1.a2.md (attempt 2) stay as they were.
- The e2e runs rewrite `docs/delivery/WI-20261223-01/perf/greeting-visibility.md`. That change sits uncommitted in the worktree and was left as it is (no code change in attempt 3). The committed report at 630e340 is the one attempt 1 measured.

### Open questions
- None

### Handoff notes for next lane
- `feat/WI-20261223-01-int` @ 630e340 is ready for review and merge (two reviewers, per Virgo). The merge-commit JS and CSS figures (launch check L2) are the orchestrator's: about 478,472 B JS and 8,360 B CSS at this head.
- Nothing has been pushed. Lane commits are local only (R-021).
