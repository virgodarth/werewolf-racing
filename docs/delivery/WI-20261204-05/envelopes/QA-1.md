## Stage return: WI-20261204-05/QA attempt 1

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261204-05-v3 · **Skill:** playwright-qa-agent · **Date:** 2026-12-16T03:30:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-E1 | S2-high | this Mac | Environment: swap about 5 of 6 GB used, load average 25 to 30. A single-file vitest run took 59 min wall for 67 s CPU (1% CPU). The full `pnpm test` timed out 3 tests, then 7 on rerun, in different files each time (race-on, restart-replay, skip, gap, mute, visibility, inv1). Five of those files pass in 1 s when run alone. Not classed as product defects. | Free memory or run on an idle machine, then rerun | AC-FE-07, AC-FE-19 |
| QA-E2 | S3-medium | src/app/audio/inv1.test.ts | Suspected product/test defect: INV-1 (100 seeds x 4 variants, 200 runners) fails by its 120 s timeout in all three runs (full, grouped, alone). Unproven whether it fits 120 s on an idle machine; needs a rerun there. If it does not, A-312's "runs in pnpm test" does not hold: FE lane. | Rerun on idle machine; raise the timeout or cut work per seed | AC-FE-07, TC-08 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA bb8e001a906e3e1f96aa26113073caaacf680673 | ref | checkout /private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat, tree clean |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/test-cases.md | doc | 11 Brief cases + TC-Q01..Q28, gaps |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/specs/ | code | Part 1 drafts; not moved. FE's own e2e/audio-*.spec.ts and app-perf.spec.ts exist on the branch (identifiers are FE's) and were not run |
| /private/tmp/claude-502/s/648344628981/scratchpad/vt.json | report | full vitest JSON run (7 timeouts) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | ok |
| lockfile | git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | unchanged |
| typecheck | pnpm typecheck | not captured (my pipe hid it); tsc printed no errors | rerun needed |
| unit | pnpm test | non-zero | 3 failed / 450 passed; rerun 7 failed / 446 passed; all TestTimeoutError |
| unit, isolated | vitest run race-on skip gap mute visibility | 0 | 48/48 pass, 1 s |
| unit | vitest run inv1.test.ts | non-zero | timed out at 120 s (2 of 3 tests pass) |
| build | pnpm build | 0 (build printed "built in 676ms") | audio chunks audio-*.js 0.81 + 1.33 KB, synth 2.15 KB gzip, about 4.3 KB total |
| e2e, perf, README, manual cases | not run | - | time-box and machine state |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | not met (not run) | no e2e run; seed 4602 not exercised |
| TC-02 | not met (not run) | no e2e run |
| TC-03 | not met (not run) | no e2e run |
| TC-04 | not met (not run) | no e2e run |
| TC-05 | not met (not run) | audio mixer.test.ts passed only in the grouped run, no e2e/levels run |
| TC-06 | not met (not run) | visibility.test.ts (a) passed in isolation; e2e not run |
| TC-07 | not met (not run) | mute.test.ts (a) passed in isolation; e2e not run |
| TC-08 | not met | inv1.test.ts timed out at 120 s (QA-E1/E2) |
| TC-09 | not met (not run) | only a build output size hint, about 4.3 KB gzip; spec not run |
| TC-10 | not met (not run) | no e2e run |
| TC-17 | not met (not run) | PERF run and e2e not run; typecheck and lockfile parts only |
| TC-Q01..Q28 | not met (not run) | none executed |

### Assumptions
- I did not move my Part 1 drafts into e2e: FE's specs with FE's identifiers already exist on the branch.
- No commit made: no spec changed.
- Timeouts that pass in isolation are classed as environment, per the coordinator's note.

### Open questions
- Can the Mac be freed (close IDEs and other apps) and the QA part rerun on it? Verdict NEEDS-DECISION on whether to rerun here or elsewhere.

### Handoff notes for next lane
- Rerun order on an idle machine: pnpm typecheck, pnpm test (watch inv1), pnpm e2e once, PERF=1 app-perf, README commands, manual cases (TC-Q05, Q10 touch, Q14, Q25, Q26).
