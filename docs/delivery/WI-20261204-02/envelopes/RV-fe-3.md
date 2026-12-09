## Stage return: WI-20261204-02/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-09T13:13Z

Tier: trunk. Re-review of the RV-FE-23 fix at 9a09e9a (G3 fix loop 2 of 2). I read all of `review/round2-delta.diff`. e1507c1 changed no code, and `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/engine/**`, `index.html`, `src/main.ts` and `arena.html` are unchanged since 7520dc1. Approve with nits: 0 S1/S2, 2 S4 open.

**RV-FE-23 is closed.** I re-ran my race simulation against 9a09e9a: the real engine, `planCamera` and `Motion`, 200 runners, 8 seeds per variant. Across the 56 races of the 7 variants that match the arena:
- No drawn running lane reached the 60 ms clamp, at 60 Hz or 120 Hz, with or without cuts or a pause.
- 0 order violations.
- Every one of 4,172 re-entries was placed at its target x (or at the clamp to the runner ranked above), at base speed.

All three parts of the fix matter. With the arena's resume reset left out of the emulation, the pause case falls back to 1,513 lane-frames at 60 ms. Nothing else in the delta regressed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-24 | S4-low | `src/arena/arena.ts:389`; `src/arena/animation.test.ts` (resume test) | 🟢 Fix (c), the reset on `setActive(true)` after `false`, has no test of its own. The unit test calls `m.reset()` itself, and no e2e pauses the arena mid-race. Removing the line would pass every test; the simulation shows it would bring back 1,513 lane-frames at 60 ms after a 3 s pause | Add an e2e: in RACING, `setActive(false)` for 1 s, then `setActive(true)`; then over the next 1 s assert `min(trace().shown.filter(s => s.anim === 'run').map(s => s.runMs)) > 60` | AC-FE-12; AC-FE-14 |
| RV-FE-17 | S4-low | `src/arena/arena.ts:129-131`, `:401-402` | 🟢 Unchanged from attempt 2. Phaser's private `document` visibilitychange listener cannot be removed on destroy; `onblur` and `onfocus` are restored | Record it as a Phaser limit in the README Arena section, or accept it with a reason at G3 | AC-FE-14 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/481336860969/scratchpad/rv-fe-3/motion-sim.test.ts | test | Throwaway race simulation against 9a09e9a. Not committed |
| /private/tmp/claude-502/s/481336860969/scratchpad/rv-fe-3/mut/ | test | Throwaway mutation copy of `animation.ts` and its tests. Not committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-9) | `python3 .../nextjs-principal-agent/scripts/audit_project.py <worktree>` at 9a09e9a | 0 | 0 findings |
| trunk config unchanged | `git diff --stat 7520dc1 9a09e9a -- package.json package-lock.json vite.config.ts src/arena/index.ts src/engine index.html src/main.ts arena.html` | 0 | Empty. The lockfile is as read in attempt 1; `npm audit --omit=dev` found 0 vulnerabilities on it (attempt 2) |
| seam grep (AC-FE-06 c) | `grep -rnE '\.(confirmSetup\|revealDone\|startRace\|stopRace\|celebrationStarted\|restart\|newRace)\(' src/arena --include='*.ts' --exclude='*.test.ts' --exclude='harness.ts'` | 0 | No match (grep exit 1, negated) |
| motion simulation at 9a09e9a | `npx vitest run motion-sim.test.ts`: 7 arena-equivalent variants × 8 seeds, 200 runners | 0 | Lane-frames at 60 ms: 0 of 92,780 (60 Hz, every 7th frame 1.9×); 0 of 104,670 (steady 60 Hz, offset 3.1 ms); 0 of 209,420 (steady 120 Hz, offsets 3.1 and 5.7 ms); 0 of 185,610 (120 Hz with find cuts); 0 of 80,060 and 0 of 180,620 (3 s pause at 60 and 120 Hz, with the arena's resume reset). Fastest legs 62.3 ms. The 120 ms clamp is hit only in the first 0.6 s of RACING (legs ramping up from rest), never later |
| fix (c) is needed | the same simulation, pause variant without the resume reset | 0 | 1,513 of 80,060 lane-frames at 60 ms, and a speed estimate of 16.6× base on resume: the arena line at `arena.ts:389` is what closes it |
| mutants: RV-FE-23 tests | `npx vitest run` on a copy of `animation.ts` and `animation.test.ts` at 9a09e9a: baseline; `firstSight = !m`; per-frame smoothing 0.2 | 0 | Baseline 16/16 pass. `firstSight = !m`: 2 fail (both re-entry tests). Per-frame 0.2: 1 fails (the 120 Hz test, max 90.0000000001 against < 90, a thin margin) |
| break-it: the eased x shows a runner ahead of one ranked above it after the fix (re-entry placement, cuts, pause, 60 and 120 Hz) | the motion simulation, 56 races; read `animation.ts:59-83` | 0 | held: 0 order violations. All 4,172 re-entries were placed at `min(target, x of the runner above)`, never slid in. The clamp at `:79` is unchanged |
| break-it: the fix brings in randomness, or makes motion depend on role, name or lane beyond the phase | `grep -rnE 'Math\.random\|crypto\|getRandomValues\|Date\.now' src/arena --include='*.ts' --exclude='*.test.ts'`; two identical simulation runs compared | 0 | held: no match. Two runs of the same race gave byte-identical output. The new inputs are a step counter and a per-lane `seen` count; the kept phase still comes from `laneOffset(lane)` only |
| break-it: a pause or a fresh lane still shows a speed spike | the motion simulation, pause and re-entry variants; read `arena.ts:387-390` | 0 | held: the re-entry speed is exactly base (1.00×), and the speed after a resume is at most 1.02× base. `setActive(true)` resets only when coming back from `false`, so a repeated `true` changes nothing |
| break-it: the new per-lane e2e check is flaky at the 60 ms clamp | `e2e/arena-finish.spec.ts:58-73` against the simulation's fastest legs | 0 | held: the fastest simulated legs were 62.3 ms, above the `> 60` threshold. The check measures the clamp itself, so it fails only if a lane is clamped |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `package.json` and the lockfile unchanged since attempt 1; npm audit 0; audit 0 at 9a09e9a |
| AC-FE-02 | met | Unchanged since attempt 2 |
| AC-FE-03 | met | Unchanged; a, b and d outside the code diff |
| AC-FE-04 | met | Camera A as the spec states (Virgo's ruling); unchanged since attempt 2 |
| AC-FE-05 | met | Unchanged |
| AC-FE-06 | met | Seam grep clean; one loop (attempt 2); the `freeze=1` e2e covers d |
| AC-FE-07 | met | Unchanged since attempt 2 (mutants killed) |
| AC-FE-08 | met | Unchanged since attempt 2 |
| AC-FE-09 | met | Unchanged since attempt 2 |
| AC-FE-10 | n/a | Doc, outside the code diff |
| AC-FE-11 | met | Unchanged since attempt 2 |
| AC-FE-12 | met | a, as amended: run frame time follows speed per lane at 60 and 120 Hz, on re-entry and after a pause (simulation; unit tests; per-lane e2e). b, d and e unchanged; c unit-proved (FE5-02) |
| AC-FE-13 | met | Unchanged |
| AC-FE-14 | met | Unchanged since attempt 2; RV-FE-17 and RV-FE-24 are S4 |

### Assumptions
- The simulation models the arena's loop, not the browser:
  - It uses the real engine, `planCamera` and `Motion` at 9a09e9a.
  - It mirrors `arena.ts`: `dt` is the time since the last rAF, `cut` is a change of camera target, frames while inactive skip `Motion`, and `motion.reset()` runs on the first active frame after a pause, as `setActive(true)` does.
  - Its frame clocks are synthetic.
- I ran no e2e and no browser this round. The per-lane e2e and the lane's runs are recorded in FE-9.

### Open questions
- None

### Handoff notes for next lane
- Brief v3 must carry the items from attempts 1 and 2:
  - AC-FE-12 a as amended;
  - AC-FE-14 c, from RACING, cycle 20 vs 10;
  - AC-FE-06 f's `gap.test.ts` exception;
  - `findRunners(…, ranked?)`;
  - camera A with B withdrawn;
  - Q-12's offline placeholder.
- The 120 Hz unit test catches per-frame smoothing only by about 1e-12 ms (90.0000000001 against < 90). A margin such as `< 88` would make it robust.
- Read these yourself (trunk): `src/arena/animation.ts:44-101` (`Motion` with the fix) and `src/arena/arena.ts:389` (the resume reset). The other trunk files are unchanged since attempt 2.
