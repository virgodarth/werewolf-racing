## Stage return: WI-20261204-02/RV attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-09T12:49Z

Tier: trunk. Re-review at 7520dc1. Its FE code is identical to 4984e77 (`git diff --quiet 4984e77 7520dc1 -- src e2e arena.html vite.config.ts package.json package-lock.json` exits 0). I read `review/round1-delta.diff` and `arena.ts` and `animation.ts` in full, and drove the new movement code through real races in a node simulation. Request changes: 1 S2 open, 1 S4 open.

The rank-order guarantee and fairness hold: 0 order violations in 176 simulated races, no randomness, deterministic output, and no role or name read. But the run-frame timing that Virgo asked to "follow speed" fails for lanes that come back into view: in about 97% of re-entries the legs run at the fastest rate for a runner at normal speed (RV-FE-23).

**My attempt-1 findings at 7520dc1:**
- **Fixed, with a test in the diff:**
  - RV-FE-01: microtask stop at `arena.ts:215`; `arena-race-reset.spec.ts` checks the loop is stopped and the GL draw count stays flat while inactive.
  - RV-FE-02: names in the board key and name plus role in the rail key, `overlay.ts:313-333`; e2e.
  - RV-FE-03: each cycle waits for RACING, then 2 s, and `racedCycles` = 20, per the ruling.
  - RV-FE-04: I re-ran my two mutants; the new tests kill both (2 and 1 failures).
  - RV-FE-05: `perfResult` is tested, and an e2e reads `__arenaPerf`.
  - RV-FE-06: switches and `cap` removed (grep finds nothing).
  - RV-FE-08: new-race signal also on a cleared winner or a new seed, `arena.ts:305-313`; e2e.
  - RV-FE-09, RV-FE-10 (guard, two in-frame checks, `Residency.closed`), RV-FE-12, RV-FE-13, RV-FE-14, RV-FE-15 (the `freeze=1` e2e), RV-FE-16, RV-FE-18, RV-FE-19, RV-FE-20 (rAF timestamp), RV-FE-21, RV-FE-22.
- **Fixed for the transient case:** RV-FE-11, retried with back-off from 1 s up to 30 s. Q-12's fully offline case is still unmet, as the lane says; that is a strategist item (see the handoff notes).
- **Moot by Virgo's ruling (camera A):** RV-FE-07.
- **Still open, in part:** RV-FE-17, S4. `onblur` and `onfocus` are restored on destroy. Phaser's private `document` visibilitychange listener stays.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-23 | S2-high | `src/arena/animation.ts:43`, `:57`, `:61-64`, `:19`; `src/arena/arena.ts:387-390` | 🔴 Natural movement (a), "the run frame time follows runner speed" (Virgo, 2026-12-09), is wrong for lanes that re-enter the drawn set. **Cause (1), stale state.** `Motion.lanes` keeps every lane it has ever drawn, and `firstSight` is `!m` (ever seen), not "drawn in the previous step". When a lane comes back into the drawn set, its speed is computed from a position seconds old over one frame's `dt`, and its x eases from that old x. The same happens to every drawn lane after `setActive(false)` and back, because the arena skips `draw` while inactive. **Measured** with the real engine, `planCamera` and `Motion` (200 runners, 8 seeds, the arena's draw cadence; numbers in Checks run). About 59 re-entries per ~20 s race; about 97% of them show the fastest legs (the 60 ms clamp), with speed estimates up to 189× base. Re-entries account for 6,511 of the 6,523 lane-frames at 60 ms at 60 Hz. With fresh state, no lane-frame at 60 Hz ever reaches 60 ms, so the sprinting legs are an artifact, not the race. The stale x sits up to 150 px from its target before the rank clamp, so the character slides in. After 3 s inactive, speed estimates on resume reach 50× base. **Cause (2), secondary.** `SPEED_SMOOTHING = 0.2` is per frame, not per unit of time. At a steady 120 Hz (clock offset 3.1 or 5.7 ms from the engine's steps, no dropped frames) the 0/1-step alternation of the 60 Hz engine leaves a ripple: with fresh state, 5.4% of lane-frames still touch the 60 ms clamp, against 0 at 60 Hz. The visible effect is small, since it hits runners already near the clamp; this Mac's display is 120 Hz. **Why S2:** the amended clause fails as written on the 60 Hz stale-state numbers alone. The lane's "AC-FE-12 a met" rests on `animation.test.ts` and on `e2e/arena-finish.spec.ts:50-51`, which asserts only the average ms per frame within 55 to 125. Neither steps a lane that leaves the drawn set and comes back | (a) In `Motion.step`, count steps and treat a lane not stepped in the previous call as first sight: x = target, pos = pos, speed = `BASE_SPEED`; the phase may be kept. (b) Make the smoothing time-based: `m.speed += (v - m.speed) * (1 - Math.exp(-dtMs / 200))`. (c) Call `motion.reset()` when the arena becomes active again (`setActive(true)` after `false`). **Verified:** a patched copy of `animation.ts` with (a) and (b), in the same simulation, gives 0 lane-frames at 60 ms at 60 Hz, at steady 120 Hz (offset clock) and at 120 Hz with cuts, with 0 order violations. (c) is verified by an emulation that clears the lane state on resume: 0 of 80,060 lane-frames at 60 ms, and a resume speed estimate of 1.0× base. **Proof to add:** unit tests for a lane absent from one step and then back (speed = base, x = target), a steady 120 Hz run at base speed whose frame time stays near 80 ms, and a resume after `setActive(false)`. **Reproduce:** step `Motion` with lane L drawn, then 60 steps without L while its position advances 0.05, then with L: L's speed estimate is about 13× base, so its legs step at the 60 ms clamp | AC-FE-12 a (as amended 2026-12-09); TC-13 |
| RV-FE-17 | S4-low | `src/arena/arena.ts:129-131`, `:401-402` | 🟢 Still open in part. Phaser's `VisibilityHandler` adds a `document` visibilitychange listener that `destroy()` cannot remove: Phaser keeps no handle to it. That is one bounded listener per page. `onblur` and `onfocus` are now restored | Record it as a Phaser limit in the README Arena section, or accept it with a reason at G3 | AC-FE-14 d |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/481336860969/scratchpad/rv-fe-2/sim/motion-sim.test.ts | test | Throwaway race simulation: the real engine, `planCamera` and `Motion` at 7520dc1. Not committed |
| /private/tmp/claude-502/s/481336860969/scratchpad/rv-fe-2/sim/fix/src/arena/animation.ts | test | Throwaway patched copy used to verify fix (a) and (b). Not committed |
| /private/tmp/claude-502/s/481336860969/scratchpad/rv-fe-2/mut/ | test | Throwaway RV-FE-04 mutant re-run. Not committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-7) | `python3 .../nextjs-principal-agent/scripts/audit_project.py <worktree>` at 4984e77 | 0 | 0 findings. 7520dc1's FE code is identical to 4984e77, so not re-run |
| npm audit, runtime deps | `npm audit --omit=dev` at 7520dc1 | 0 | found 0 vulnerabilities |
| trunk config unchanged | `git diff --stat 3da12d7 7520dc1 -- package.json package-lock.json vite.config.ts src/arena/index.ts src/engine index.html src/main.ts` | 0 | Empty: none changed since attempt 1 (lockfile already read in attempt 1) |
| AC-FE-06 c | `grep -rnE '\.(confirmSetup\|revealDone\|startRace\|stopRace\|celebrationStarted\|restart\|newRace)\(' src/arena --include='*.ts' --exclude='*.test.ts' --exclude='harness.ts'` | 0 | No match (grep exit 1, negated): only the harness issues other commands |
| mutants: residency test (RV-FE-04) | `npx vitest run` on a copy of 7520dc1's `residency.ts` and its test: baseline, no refresh loop, `let at = Infinity` | 0 | Baseline 15/15 pass; mutant 1: 2 fail; mutant 2: 1 fail. Both killed |
| motion simulation, current code | `npx vitest run motion-sim.test.ts`: 8 seeds per variant, 200 runners, real engine, `planCamera` and `Motion` at 7520dc1 | 0 | 0 order violations in every variant. Lane-frames at 60 ms: 60 Hz with every 7th frame at 1.9×, 6,523 of 92,780 (7.0%), 6,511 of them within 0.5 s of a re-entry; steady 60 Hz, offset 3.1 ms, 6,885 of 104,670 (6.6%), 6,875 after a re-entry; steady 120 Hz, offset 3.1 ms, 19,699 of 209,420 (9.4%). Re-entries about 59 per race; speed estimate on re-entry up to 189× base (382× at 120 Hz with cuts). After 3 s inactive (8 to 11 s), resume speed up to 50× base |
| motion simulation, fixes | the same races: (a) emulated by clearing lanes not drawn in the previous step; (a)+(b) on a patched copy of `animation.ts`; (c) emulated by clearing all lanes on resume | 0 | (a) alone: 0 of 92,780 at 60 Hz; 11,265 of 209,420 (5.4%) at steady 120 Hz with offsets 3.1 and 5.7 ms, the cause (2) ripple. (a)+(b): 0 of 209,420 at steady 120 Hz (offset 3.1 ms), 0 of 185,610 at 120 Hz with cuts, 0 of 92,780 at 60 Hz. (a)+(c): 0 of 80,060 with the inactive window, resume speed 1.0× base. 0 order violations everywhere |
| break-it: the eased x shows a runner ahead of one ranked above it (a pass, a tie, a cut, a re-entry, 120 Hz, missed vsyncs, a resume after inactive) | read `animation.ts:46-79`, `camera.ts:55-75`; the motion simulation, 176 races over all variants, current and patched code | 0 | held: `plan.drawn` is in rank order (ranked filter, ties by lane), and each output x is clamped to the previous output, so x never increases down the ranks. Simulation: 0 violations in every variant |
| break-it: the movement draws randomness, reads role, name or lane beyond the cosmetic phase, or feeds back into the race | `grep -rnE 'Math\.random\|crypto\|getRandomValues\|Date\.now' src/arena --include='*.ts' --exclude='*.test.ts'`; read `Motion` inputs; two identical simulation runs compared; AC-FE-06 c grep | 0 | held: no match. `Motion` reads lane (as a Map key and `laneOffset`), target x, scale, engine positions, `dt` and state-derived anim, and no role or name. Same inputs give byte-identical output. Its output reaches only sprite x, frame and bob, and the arena calls only `advance(performance.now())` and `snapshot()` |
| break-it: easing shows a misleading finish | read `arena.ts:339-343`, `animation.ts:20`, `:68` | 0 | held: the winner frame changes the camera target, so `cut` is true and every drawn lane snaps to its true x. In-race lag is one shared 90 ms time constant for all lanes, about 3 px at typical speed gaps |
| break-it: a tab switch or blur restarts Phaser's own loop after the microtask stop | read `phaser/src/core/Game.js:570-665`, `TimeStep.js:475-492`, `:781-819` | 0 | held: on hidden or visible, Phaser calls `loop.pause()`/`resume()`, which only shift times; on blur or focus it calls `blur()`/`focus()`. Only `wake()` restarts the raf, and nothing calls it |
| break-it: motion state leaks from one race into the next | read `arena.ts:305-313` | 0 | held: `motion.reset()` runs on every new-race signal: into SETUP or READY, a cleared winner, or a new seed. That covers stop-and-redeal and a same-tick restart and start |
| break-it: something still moves under prefers-reduced-motion | read `animation.ts:68`, `:71-76`, `arena.ts:234`, `:252` | 0 | held: x snaps to target, frame 0, bob 0; victory and defeat go through `frameAt(…, reduced)` → 0. The media query is read every frame |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `package.json` and the lockfile are unchanged since attempt 1; npm audit 0; audit 0 |
| AC-FE-02 | met | RV-FE-18 and RV-FE-19 are fixed, with tests |
| AC-FE-03 | met | c as in attempt 1; a, b and d are outside `fe.diff` |
| AC-FE-04 | met | Camera A as the spec states (Virgo, 2026-12-09). Test c is strengthened (RV-FE-16) |
| AC-FE-05 | met | Unchanged |
| AC-FE-06 | met | a: Phaser's loop is stopped in a microtask after READY, with an e2e check. d: proven by the `freeze=1` e2e. f: the FE1-01 exception, by ruling |
| AC-FE-07 | met | The b tests now kill both mutants (re-run here) |
| AC-FE-08 | met | b and c rebuild on a name or role change (RV-FE-02, e2e). RV-FE-14 is fixed |
| AC-FE-09 | met | `perfResult` is tested, and the e2e reads `__arenaPerf`. The interval comes from the rAF timestamp |
| AC-FE-10 | n/a | Doc, outside the code diff |
| AC-FE-11 | met | RV-FE-09, RV-FE-12 and RV-FE-13 are fixed, with tests |
| AC-FE-12 | not met | a, as amended by Virgo's ruling: the run frame time does not follow speed for re-entering lanes, after a resume, or at 120 Hz (RV-FE-23). Idle timing, the lane offset (no lockstep), the bob, b, d and e are met. c is unit-proved (FE5-02) |
| AC-FE-13 | met | Unchanged; `setStrings` path untouched |
| AC-FE-14 | met | a: no GL draws while inactive (e2e). b and c: 20 racing cycles, ratios per the ruling. d: a second destroy is harmless, and `onblur`/`onfocus` are restored. RV-FE-17 (S4) remains |

### Assumptions
- I took Virgo's decisions as the coordinator relayed them and as handoff.md records under "Overlap and natural movement: Virgo's decisions of 2026-12-09": camera A ships, AC-FE-12 a is amended, and there is no lockstep, an eased x and a bob. I took the ledger rulings as relayed: the switches removed, and AC-FE-14 c counted from RACING. I did not see his messages.
- The simulation models the arena's loop, not the browser. The "offset" 120 Hz clock starts 3.1 or 5.7 ms after `startRace`, so frames do not fall exactly on engine step boundaries. It uses the real engine, `planCamera` and `Motion` at 7520dc1, and mirrors `arena.ts`:
  - `dt` is the time since the last rAF;
  - `cut` is a change of camera target;
  - frames while inactive skip `Motion`;
  - frame clocks are synthetic: 60 Hz or 120 Hz, steady or with every 7th frame at 1.9×.
- This round I ran no e2e and no browser. The fixes proven only by e2e rest on the spec code in the diff and on the lane's recorded red/green runs: RV-FE-01, -02, -08, -10, -15 and -21.
- No sub-reviewers this round: the code delta is about 1,360 lines of `src/` and I read all of it.

### Open questions
- None

### Handoff notes for next lane
- Brief v3 must carry, beyond the attempt-1 list:
  - AC-FE-12 a as amended: run 60 to 120 ms by speed, a lane offset, an eased x that never reorders ranks, a stride bob.
  - AC-FE-14 c: stopped 2 s after RACING, cycle 20 vs 10.
  - AC-FE-04: camera A; B withdrawn.
  - Q-12: whether a fully offline start must still show the placeholder, which would need the four strips in the bundle.
- When RV-FE-23 is fixed, the e2e for AC-FE-12 a should assert per lane, not on the average. For example: no drawn lane at 60 ms in the first 0.5 s after it enters the drawn set.
- Read these yourself (trunk):
  - `src/arena/animation.ts:42-86`: `Motion`, the whole new movement model.
  - `src/arena/arena.ts:210-217`: the microtask stop of Phaser's loop.
  - `arena.ts:302-316`: the three new-race signals.
  - `package.json`, `package-lock.json`, `vite.config.ts` and `src/arena/index.ts` are unchanged since attempt 1.
