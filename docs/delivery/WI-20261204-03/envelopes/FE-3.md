## Stage return: WI-20261204-03/FE attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-10T02:45:17Z

Branch `feat/WI-20261204-03-fe` was fast-forwarded from `7ed5b11` to the integration head `4badb131ad0d570e8b54f6b0e21813ceb12408ef` with `git merge --ff-only feat/WI-20261204-03`. That brought in QA's `app-qa.spec.ts` update, the README and the design errata. No code changed in this attempt, nothing was committed and nothing was pushed. Every check below ran in this attempt, one after another, at `4badb13` with a clean tree.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE2-01 | S4-low | src/arena/strings.ts (WI-02's `course` string) | Reads "Course, 1 runners" with one runner. The arena fills it with its own `fill`, which has no plural form | follow-up list | AC-FE-09 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-03-fe` @ `4badb13` | code | Same as the integration head; no new commit |
| `evidence/fe/*.png` | screenshot | Rewritten by the full e2e run in this attempt (`EVIDENCE_DIR` set) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| rebase | git merge --ff-only feat/WI-20261204-03 | 0 | fast-forward 7ed5b11 → 4badb13 |
| T-FE-00 | pnpm install && test ! -e package-lock.json && pnpm install --frozen-lockfile && pnpm exec vitest run src/engine/qa/gap.test.ts && pnpm build | 0 | 28 gap tests passed, build OK |
| T-FE-01 | pnpm exec vitest run src/app/registry.test.ts | 0 | 7 passed |
| T-FE-02 | pnpm exec vitest run src/app/setup-parse.test.ts | 0 | 18 passed |
| T-FE-03 | pnpm exec vitest run src/app/seed.test.ts | 0 | 10 passed |
| T-FE-04 | pnpm typecheck | 0 | clean |
| T-FE-05 | pnpm exec vitest run src/app && pnpm build | 0 | 65 passed, build OK |
| T-FE-13 (run 1) | pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 1 | Environment: the unit stage passed (280), but `pnpm e2e` could not start because port 4173 was held by another worktree's preview server (`scratchpad/wi03-int-wt`). I did not stop it; I waited until the ports were free |
| T-FE-13 (run 2) | pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | 33 test files and 280 unit tests passed; 89 e2e passed in 28.8 min, 0 failed |
| T-FE-06 | pnpm exec playwright test e2e/app-setup.spec.ts (within the full pnpm e2e run, T-FE-13 run 2) | 0 | 18 passed, 0 failed |
| T-FE-07 | pnpm exec playwright test e2e/app-reveal.spec.ts (within the full pnpm e2e run) | 0 | 7 passed, 0 failed |
| T-FE-08 | pnpm exec vitest run src/app/countdown.test.ts && pnpm exec playwright test e2e/app-start.spec.ts (the vitest part standalone; the e2e part within the full run) | 0 | 9 unit tests passed; 3 e2e passed |
| T-FE-09 | pnpm exec playwright test e2e/app-stop.spec.ts (within the full pnpm e2e run) | 0 | 2 passed |
| T-FE-10 | pnpm exec vitest run src/app/winner-text.test.ts && pnpm exec playwright test e2e/app-winner.spec.ts (the vitest part standalone; the e2e part within the full run) | 0 | 3 unit tests passed; 4 e2e passed |
| T-FE-11 | pnpm exec playwright test e2e/app-cycles.spec.ts (within the full pnpm e2e run) | 0 | 2 passed. Race again reached READY in 46 to 84 ms; a stop reached Setup in 11 to 17 ms. Heap at cycle 20 was 1.005 (TC-13) and 1.007 (TC-20) times the heap at cycle 10 |
| T-FE-12 | pnpm exec playwright test e2e/app-language.spec.ts (within the full pnpm e2e run) | 0 | 2 passed |
| T-FE-13 | pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | Run 2 above. app-subpath passed 2/2; initial download 554,806 B. app-qa passed 14, the arena specs 26 and qa-harness 9 |
| audit | python3 .../nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a22a2e6b74ec2d99d | 0 | 0 blocking, 0 should-fix, 0 nits, 0 notes at 4badb13 (floors as of 2026-11-11) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | T-FE-01 row (registry.test.ts: 195 roles, 75/55/40/25, unavailable and invalid results). seam.test.ts within T-FE-05. TC-01 and TC-02 within T-FE-06 |
| AC-FE-02 | met | T-FE-02 row (setup-parse.test.ts). TC-03 to TC-05 and TC-19 within T-FE-06. TC-10 within T-FE-09. TC-06 within T-FE-08 |
| AC-FE-03 | met | TC-06 within T-FE-08. TC-07 and TC-21 within T-FE-07 |
| AC-FE-04 | met | TC-08 within T-FE-07, including the single 3 s timer and focus back on the field after a pick |
| AC-FE-05 | met | T-FE-08 row (countdown.test.ts, TC-06, TC-09, TC-22). shell.test.ts within T-FE-05 |
| AC-FE-06 | met | shell.test.ts within T-FE-05. TC-10 and TC-11 within T-FE-09. TC-20 within T-FE-11 (heap ratio 1.007) |
| AC-FE-07 | met | T-FE-10 row (winner-text.test.ts; TC-12 with the Race again description; the 40-code-point heading at both sizes; TC-14). TC-21 within T-FE-07. TC-22 within T-FE-08 |
| AC-FE-08 | met | T-FE-03 row (seed.test.ts). TC-13 within T-FE-11 (READY within 84 ms, heap ratio 1.005, New race from WINNER_CELEBRATION and from READY). TC-14 within T-FE-10 |
| AC-FE-09 | met | T-FE-04 row (typecheck). strings.test.ts within T-FE-05. TC-15 within T-FE-12. TC-04 and TC-23 within T-FE-06 |
| AC-FE-10 | met | shell.test.ts and seam.test.ts within T-FE-05 |
| AC-FE-11 | met | seam.test.ts within T-FE-05. TC-17 within T-FE-13. All five commands and the audit exit 0 (T-FE-13 run 2, audit row). The arena e2e specs passed 26/26 |
| AC-FE-12 | met | TC-18 within T-FE-13: dist/.nojekyll exists, the roster is its own file under dist/assets/, every request returns 200 under /werewolf-racing/, and the initial download is 554,806 B |
| AC-FE-13 | met | seam.test.ts within T-FE-05. TC-19 within T-FE-06 |
| AC-FE-14 | met | T-FE-00 row. The full run used the pnpm web-server commands |

### Assumptions
- The e2e parts of T-FE-06 to T-FE-12 are counted from the single full `pnpm e2e` run (T-FE-13 run 2), not from separate per-spec runs. The coordinator offered that option, and it avoids building and serving 8 more times. The vitest parts of T-FE-08 and T-FE-10 ran on their own.
- T-FE-13 run 1 failed only because another worktree's preview server held port 4173. I left that process alone, waited for the ports to free, and ran the whole command again (run 2).

### Open questions
- None.

### Handoff notes for next lane
- QA: the full suite now has 89 e2e tests and takes about 29 min.
- Follow-up list: FE2-01, plus the S4 review findings S1-03, S1-04, S2-02, S2-03, S3-03 and S4-02, unchanged from attempt 2.
- Review fixes: as reported in FE-2.md, Handoff notes; nothing changed in this attempt.
