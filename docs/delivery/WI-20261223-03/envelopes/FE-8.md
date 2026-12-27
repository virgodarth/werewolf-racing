## Stage return: WI-20261223-03/FE attempt 8

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-25T12:00:44Z

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| fix/WI-20261223-03-marathon-polish @ df024454 | branch | One commit on origin/main d994fbf3. Not pushed. The coordinator wrote it, not the FE agent of attempts 1 to 6 |
| src/arena/camera.ts, src/arena/arena.ts | code | Zoom settles without a one-frame jump at 300 s and 600 s; the referee still is never narrower than at 180 s |
| e2e/qa-wi03-app.spec.ts, e2e/qa-wi03-harness.spec.ts | test | New QA specs |
| normal-scene-hashes.json (7 views at 60 s), normal-screen-hashes.json (4 Setup entries) | record | Re-taken once |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| full browser suite | `pnpm e2e --workers=1 --trace=off --grep-invert "seeded (leader\|found\|search\|follow\|.*) seed [0-9]+: no tag overlap"` | 0 | df024454, 2026-12-25 17:05 to 18:59. 303 passed, 8 skipped, 0 failed; no other lane's run or build, no sleep |
| audit | `python3 <nextjs-principal-agent>/scripts/audit_project.py <worktree>` | 0 | df024454: 0 blocking, 0 should-fix; not a Next.js app (A-46) |
| test (red) | `pnpm exec playwright test e2e/qa-wi03-harness.spec.ts -g TC-Q09` with the still's change taken out | 1 | The 600 s still case failed at a span of 0.045; it passes with the change |
| typecheck | `pnpm typecheck` | 0 | df024454 |
| unit tests | `pnpm test` | 0 | 680 passed |
| speed table | `pnpm exec vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts` | 0 | 21 cells, 0.997 to 1.031 |
| engine diff | `git diff 6f16184b -- src/engine` (AC-FE-02 and AC-FE-14 filters) | 0 | The three expected files, 3 changed code lines |
| frame rate | `PERF=1 PERF_CLOCK=30` and `600`, app-perf.spec.ts | 0 | 5b69481f: 30 s x3 and 600 s x1; median 120.5 fps, 1% low 96.2 to 97.1 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | FE-6.md; records unchanged since, except AC-FE-14's re-record |
| AC-FE-02 | met | Engine diff check above; statistic runs at wave 1 |
| AC-FE-03 | met | Unit tests above |
| AC-FE-04 | met | Unit tests above |
| AC-FE-05 | met | same-speed.spec.ts tighten passed in the full run; the still follows Virgo's ruling 'Yes, widen it' |
| AC-FE-06 | met | qa-wi03-app.spec.ts and app-setup specs passed in the full run |
| AC-FE-07 | met | Speed table above |
| AC-FE-08 | met | journey-fairness.spec.ts and the full run |
| AC-FE-09 | met | journey-budget.spec.ts passed in the full run |
| AC-FE-10 | met | 12 tags cases passed in the full run; overlap last ran at ae3d4bb8 |
| AC-FE-11 | met | Frame rate above, on 5b69481f; one 600 s race instead of three by Virgo's ruling |
| AC-FE-12 | met | Last ran at ef579f32: 1.010 and 1.001 of the 180 s speed |
| AC-FE-13 | met | look-gate.md, approved by Virgo on 2026-12-25 |
| AC-FE-14 | met | rerecord.md, no @q171 tag, engine diff and full run above |

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- Not run on df024454: the six seeded 180 s tag races, overlap, harness-rate and look-gate cases, app-perf, and TC-Q10 (never run). All are over Virgo's 60 s limit or opt-in.
- The 60 s frame rate with sound on an event machine or phone is unmeasured.
