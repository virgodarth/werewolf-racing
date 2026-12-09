# Delivery report: WI-20261204-02

**Run:** RUN-WI-20261204-02-20261209T0502
**Work item:** WI-20261204-02
**State:** merge approved, not launched (1 of 15 launch checks closed; open: L1, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12, L13, L14, L15)
**Risk tier:** trunk · **Flag:** none
**Generated:** 2026-12-09T14:39Z
**Not applicable lanes:** DB, WF, BE, MO

## Summary

- **What shipped:** the WI-02 arena (Phaser 4.2.1 stage drawing up to 10 characters around the leader with camera A, speed-matched legs, per-lane phase, eased x and a stride bob; HTML overlay with clock, caption rail, leaderboard, find and Follow leader; on-demand sprite strips capped at 48), the `arena.html` harness, README "Run locally" and "Arena", and the design-spec errata.
- **Verdict:** merged to `main` at 71b0400 (fast-forward of head 9a09e9a plus the paperwork commit) on 2026-12-09. **Not launched.**
- **Approval:** G4 approved by Virgo in the build session on 2026-12-09 ("Merge, I read them"); the reading list was given at head 9a09e9a. It covers `package-lock.json`, the G4 half of FU-02; launch row L7 still asks for the read before the first deployment.
- **Measured against the targets** (FE lane, at 4984e77, before the RV-FE-23 animation-timing fix, which was not re-measured; this MacBook Pro M4 Pro in Chrome, 1920x1080, 200 runners, seeds 1 to 3):

| Check | Target | Measured |
|---|---|---|
| DRV-01 median / 1% low | ≥ 55 / ≥ 45 fps | 120.5 / 106.4 to 107.5 fps |
| DRV-03 peak textures | ≤ 64 MB | 27.3 MB |
| DRV-04 initial download | ≤ 15 MB | 1.79 MB |
| DRV-04 art fetched | ≤ 15 MB | 1.04 MB by resource timing (ruling: L6 uses this; QA's 6.39 MB counts every file under `dist/art`, including PNG fallbacks the arena never requests) |
| AC-FE-14 c heap, cycle 20 vs 10 | within 10% | 0.975 to 1.003 across FE and QA runs |

- **Not proven:** DRV-01 ran on an M4 Pro, which Virgo named the reference laptop (changing A-120); the Brief's mid-range integrated-graphics laptop was never measured, so the pass proves less. DRV-02 and DRV-03 on a phone (no iPhone available). Firefox, Safari, hidden-tab and visual checks (TC-Q22 to Q24, manual, not run). No axe scan (ruled out).
- **Reviewed heads:** RV-fe attempt 3 at 9a09e9a; RV-ux and RV-qa attempt 2 at 7520dc1 (code identical to 9a09e9a except the RV-FE-23 fix in `animation.ts`, `arena.ts` and tests); RV-cr attempt 1 at 3da12d7. QA attempt 3 and DC attempt 6 at 9a09e9a.
- **TC-17** is met by ruling (ledger timestamp 08:42Z precedes T-FE-10's first commit), not by its literal commit-order clause.
- **Pending on Virgo:** close launch rows L1 and L3 to L15 in `launch.md`, including creating the GitHub repository, pushing, building and publishing `gh-pages`, and turning on Pages (Brief section 10); the follow-ups in section 7.
- **IDs:** G0 to G5 are delivery gates and L-rows launch checks (`launch.md`); TC-nn and TC-Q are QA cases (`qa/test-cases.md`); RV-FE, RV-UX, QA-nn, RV1-nn, F-nn and FE5-nn are reviewer and lane findings (`envelopes/`); A-nn, DRV-nn, DA-nn and FU-nn are in the Brief and handoff.md. Lane timing in section 1 covers attempt 1 of each lane only.

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 9) |
| G3 | PASS | RV[nextjs-reviewer-agent]: PASS (attempt 3); RV[ui-ux-designer-agent]: PASS (attempt 2); RV[engineering:code-review]: PASS (attempt 1); RV[playwright-qa-agent]: PASS (attempt 2) |
| G4 | PASS | QA: PASS (attempt 3); DC: PASS (attempt 6) |
| G5 | PENDING | 1 of 15 launch checks closed; open: L1, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12, L13, L14, L15 |

**Attempts per lane:** DC=6, FE=9, OB=1, QA=3, RV[engineering:code-review]=1, RV[nextjs-reviewer-agent]=3, RV[playwright-qa-agent]=2, RV[ui-ux-designer-agent]=2

### Lane timing

**Wall clock, first lane start to last lane return:** 270 min. **Sum of lane times:** 328 min. **Slowest lane:** QA attempt 1 (247 min). **First-attempt passes:** 0/4 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 06:36Z | 07:14Z | 38 | — |
| RV-qa | 1 | sonnet | medium | 10:34Z | 10:36Z | 2 | — |
| DC | 1 | sonnet | medium | 10:34Z | 10:36Z | 2 | — |
| RV-cr | 1 | sonnet | medium | 10:34Z | 10:37Z | 3 | — |
| RV-ux | 1 | sonnet | high | 10:34Z | 10:38Z | 4 | — |
| QA | 1 | sonnet | medium | 06:36Z | 10:43Z | 247 | — |
| RV-fe | 1 | opus | xhigh | 10:34Z | 11:06Z | 32 | — |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | The proof chain exits 0. Pins are exact. `pnpm-lock.yaml` is untracked. TC-Q01 carries the FE1-01 exception |
| AC-FE-02 | FE | met | assets.test.ts, 9 tests, exit 0, now including `failedRoles` and a throwing `onProgress` |
| AC-FE-03 | FE | met | Unchanged since 8dfab9d: self-test, `--fallback` and `--totals` exit 0 (TC-03, QA run) |
| AC-FE-04 | FE | met | camera.test.ts, 9 tests: camera A with the spec's numbers. c now proves the 9 highest-ranked lanes are kept and that an undrawn target is drawn at 1.0x |
| AC-FE-05 | FE | met | strip.test.ts exits 0. The pin label sits on its own row, clear of the start and finish labels (RV-UX-06) |
| AC-FE-06 | FE | met | One loop: `phaser.loop.running` is false and the canvas renders only from the arena's frame (arena-race-reset RV-FE-01). loop.test.ts exits 0. A full race with a find on deep-frozen snapshots raises no error (d, RV-FE-15). The grep finds nothing. The amended diff exits 0 |
| AC-FE-07 | FE | met | residency.test.ts, 15 tests: the mutants are killed, and a destroy with creates in flight is quiet |
| AC-FE-08 | FE | met | arena-overlay.spec.ts at 2 sizes and 2 languages, now with the mm:ss clock and test-ID locators |
| AC-FE-09 | FE | met | perf.test.ts covers `perfResult`. The e2e checks `__arenaPerf` is absent before FINISHED, has the ten fields in order and numeric `heapBytes`, and that the page shows the same values (RV-FE-05). The build checks exit 0 |
| AC-FE-10 | FE | met | The report has the re-measured laptop rows and the iPhone NOT MEASURED. Gate decisions are on the first screen. The AC-FE-10 check exits 0 |
| AC-FE-11 | FE | met | find.test.ts (11) and arena-find.spec.ts (7): rank order by `data-rank`, the 3 s cut timed in the page, the new cut holding the old target until it starts, Escape ignored while disabled, a named listbox, and the live region in the tree before text |
| AC-FE-12 | FE | met | animation.test.ts (16) and arena-finish.spec.ts (2). a, as amended: idle 150 ms; run 60 to 120 ms by each runner's speed, also for lanes that re-enter view and after a resume (RV-FE-23), at 60 Hz and 120 Hz, with no lane at the 60 ms clamp; no lockstep; eased x in rank order; a stride bob. b, d and e are met. c is unit-proved (FE5-02) |
| AC-FE-13 | FE | met | arena-language.spec.ts exits 0 |
| AC-FE-14 | FE | met | arena-cycles.spec.ts. a: no GL draws while inactive. b: 20 races (`racedCycles` = 20) on one arena, one canvas and a pool of 10 sprites. c: heap within 10% of cycle 10 (0.992, 0.992, 0.978). d: destroy cleans up, a second destroy raises no error, and `onblur`/`onfocus` are restored |
| AC-DC-01 | FE | met | `grep -q '^## Arena$' README.md` exits 0 at e1507c1. doc_audit.py README.md exits 0. README edits are this lane's by the ledger ruling |
| AC-DC-02 | FE | met | `grep -c 'Erratum (2026-12' docs/discovery/werewolf-chase/design/design-spec.md` prints 2 at e1507c1. The design spec is unchanged by this lane |
| AC-DC-01 | DC | met | grep exit 0, doc_audit exit 0 at 9a09e9a |
| AC-DC-02 | DC | met | grep prints 2; warning set identical, compare exit 0 |

**Reviewer coverage:** RV-fe attempt 3 found AC-FE-01 to 09 and 11 to 14 met (AC-FE-10 n/a). RV-ux attempt 2: AC-FE-08, 11, 12, 13 met. RV-qa attempt 2: AC-FE-08, 11 to 14 met (e2e half). RV-cr attempt 1: AC-FE-06 and 14 met by reading, at 3da12d7. Per-reviewer rows are in the envelopes.

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | npm ci, typecheck, npm test (215), pin check, lockfile check exit 0; build run by the e2e webServer |
| TC-02 | QA | met | qa-harness spec; assets.test.ts |
| TC-03 | QA | met | check_sprites runs exit 0 at e1507c1; no change to tools or art since |
| TC-04 | QA | met | camera.test.ts; Q14 plates <= 10 in the full run |
| TC-05 | QA | met | camera.test.ts; Q13 and Q14 |
| TC-06 | QA | met | strip.test.ts |
| TC-07 | QA | met | vitest loop and boundary in npm test; grep exit 0; diff with the FE1-01 exception exit 0 |
| TC-08 | QA | met | residency.test.ts; arena-cycles spec |
| TC-09 | QA | met | arena-overlay spec in the 35 passed |
| TC-10 | QA | met | all ten perf fields at 3 seeds; "Apple M4 Pro, not reference" row |
| TC-11 | QA | met | arena-find specs in the full run |
| TC-12 | QA | met | arena-find specs |
| TC-13 | QA | met | arena-finish spec after the RV-FE-23 fix; timeout-pick unit-proven only (FE5-02, Virgo) |
| TC-14 | QA | met | arena-language spec |
| TC-15 | QA | met | reduced-motion spec in arena-finish |
| TC-16 | QA | met | arena-cycles: cycle 20 vs 10 within 10%, 2 s from RACING |
| TC-17 | QA | met | handoff.md has the "Task 3.a gate" headings (count 4); order clause per ledger ruling 08:42Z, before 4fbcb3c |
| TC-18 | QA | met | README Arena section; 2 errata; doc_audit README exit 0; AC-DC-02 comparison exit 0 |
| TC-Q01 | QA | met | harness range spec |
| TC-Q02 | QA | met | qa-harness |
| TC-Q03 | QA | met | dist checks exit 0 |
| TC-Q04 | QA | met | clock and status specs |
| TC-Q05 | QA | met | overlay spec |
| TC-Q06 | QA | met | arena-find |
| TC-Q07 | QA | met | arena-find |
| TC-Q08 | QA | met | arena-find |
| TC-Q09 | QA | met | arena-find |
| TC-Q10 | QA | met | arena-find |
| TC-Q11 | QA | met | qa-harness |
| TC-Q12 | QA | met | qa-harness |
| TC-Q13 | QA | met | qa-harness |
| TC-Q14 | QA | met | qa-harness |
| TC-Q15 | QA | met | animation.test.ts (215 tests pass, incl. the new RV-FE-23 cases) |
| TC-Q16 | QA | met | arena-finish spec |
| TC-Q17 | QA | met | arena-cycles setActive |
| TC-Q18 | QA | met | arena-cycles destroy |
| TC-Q19 | QA | met | qa-harness |
| TC-Q20 | QA | met | initial 1,786,832 B; art 6,388,246 B, both under 15 MB |
| TC-Q21 | QA | n/a | axe not added (ruling F-04) |
| TC-Q22 | QA | n/a | manual visual check not performed |
| TC-Q23 | QA | n/a | Firefox, Safari, iPhone not performed; no iPhone |
| TC-Q24 | QA | n/a | manual hidden-tab check not performed |
| TC-Q25 | QA | met | qa-harness |

## 4. Findings in the latest envelopes (open, deferred or accepted)

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| RV-UX-04 (part) | S3-medium | FE | Unchanged from FE-7: the named listbox opens above the field over caption plate 2, because the stage has no room below the field | accepted by ruling (2026-12-09): no room below the field; design reviewer agreed (RV-ux-2) |
| RV1-01 | S3-medium | RV[engineering:code-review] | `onEvents` and `onFinishShown` are WI-03 callbacks and run unguarded. If `onEvents` throws, it throws after `game.advance` has already consumed the transition. `tick()` never assigns `this.last`, the rest of the frame (draw, residency, overlay) is skipped, and the event list is lost for good: the next frame sees a stale RACING, `advance` returns [] because the engine is FINISHED, and WI-03 never gets the `winner` event. A throw in `onFinishShown` skips the frame the same way. | deferred to WI-03 Brief (seam: guard the callbacks WI-03 registers) |
| RV1-02 | S3-medium | RV[engineering:code-review] | The engine accepts any `nowMs >= 0` but ignores `advance` with `nowMs < lastNowMs`, silently (`game.ts:92-95`). The arena calls `advance(performance.now())`, so WI-03 must pass `performance.now()` to `startRace` and `stopRace`. If it passes `Date.now()`, the race sits in START_COUNTDOWN forever with no error. The public surface and `ArenaOptions` say nothing about this. | deferred to WI-03 Brief (seam: WI-03 drives startRace/stopRace with performance.now()) |
| RV1-03 | S3-medium | RV[engineering:code-review] | "One per page" (A-105, Brief section 7) is not enforced. A second `createArena` (double mount, or a missed `destroy` on a route change) starts a second rAF loop and a second Phaser game on the same `Game`. The first keeps ticking, calling `advance` and `onEvents`, and nothing reclaims it. A handle used after `destroy()` is also unguarded: `setStrings` goes to a destroyed overlay. | deferred to WI-03 Brief (seam: one arena per page) |
| RV1-04 | S4-low | RV[engineering:code-review] | `webglAvailable()` creates a WebGL context and never releases it (`WEBGL_lose_context`). Browsers cap live contexts at about 16. | backlog (S4) |
| RV1-05 | S4-low | RV[engineering:code-review] | `destroy()` does not stop a texture creation that is still in flight. When `decode()` resolves, `game.textures` is already torn down and `create` throws. Residency catches that and adds a "texture failed" warn for each pending key. That is noise only, not a leak. | backlog (S4) |
| RV1-06 | S4-low | RV[engineering:code-review] | `setGateFilter` and `setGateCamera` are module-level mutable state that affects every arena. They are exported from `arena.ts` (not `index.ts`) and ship in the production bundle, and `arena.html` plus the harness are deployed with the build. Brief AC-FE-09 asks for the harness build, so this is accepted. Pre-existing in the design, not a defect. | fixed in fix round 1: setGateFilter/setGateCamera removed (ruling, 2026-12-09); RV-cr reviewed the older head |
| RV-FE-24 | S4-low | RV[nextjs-reviewer-agent] | Fix (c), the reset on `setActive(true)` after `false`, has no test of its own. The unit test calls `m.reset()` itself, and no e2e pauses the arena mid-race. Removing the line would pass every test; the simulation shows it would bring back 1,513 lane-frames at 60 ms after a 3 s pause | backlog (S4) |
| RV-FE-17 | S4-low | RV[nextjs-reviewer-agent] | Unchanged from attempt 2. Phaser's private `document` visibilitychange listener cannot be removed on destroy; `onblur` and `onfocus` are restored | backlog (S4): Phaser limitation |
| QA-10 | S4-low | RV[playwright-qa-agent] | Still open. The contrast check still skips non-opaque backgrounds and text alpha, and no comment states the limit. | backlog (S4) |
| QA-11 | S4-low | RV[playwright-qa-agent] | Still open. Heap check is one sample of cycle 20 against cycle 10. Recent ratios 0.978 to 1.003, so 10% headroom holds. | backlog (S4); recent ratios 0.975 to 1.003 |
| QA-13 | S4-low | RV[playwright-qa-agent] | New note. The reduced-motion cut is proved by "x moves under 20 px over 2 frames", a loose bound. It would still catch a pan across the stage (hundreds of px). | backlog (S4) |
| RV-UX-07 | S4-low | RV[ui-ux-designer-agent] | Owner FE. The font re-fit hook is probably a no-op. `document.fonts.ready` is already resolved when the overlay is built (no face is loading until text is laid out), so the callback clears the board key before the first fit, and the fit that follows can still run on fallback metrics. The risk is small: the arena is hidden until WI-03 shows it, `fitListName` retries while the width is 0, and Setup will already have loaded the faces. I did not reproduce it | backlog (S4) |
| RV-UX-12 | S4-low | RV[ui-ux-designer-agent] | Owner Virgo, no fix needed. In the first seconds the ten drawn runners stand on one spot (x within a few px), so the characters hide each other and only the rail identifies them; the pack opens up as positions diverge. Recorded as a known trade-off of camera A | accepted: Virgo chose camera A with free overlap (2026-12-09) |
| RV-UX-11 | S4-low | RV[ui-ux-designer-agent] | Owner WI-05. Unchanged from attempt 1: the stage scales to the window, so browser zoom does not enlarge text (1.4.4), and there is no 320 px reflow (1.4.10); deferred by Brief A-112 | deferred to WI-05 (A-112) |
| F-07 | S4-low | QA | `doc_audit.py` on design-spec.md exits 1 on 4 warnings (curly quotes lines 151, 174, 235; future tense 245; 0 errors), none on the erratum lines 114 and 127, all present at 3da12d7. Ruling on AC-DC-02: stays S4 | accepted by ruling on AC-DC-02 (pre-existing warnings) |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo, 2026-12-09, build session: "Merge, I read them" (trunk files read, including package-lock.json) |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- FU-03 waived for this build: lane skill pins run marked "verify" / why: Virgo chose 'Run marked' on 2026-12-09 (handoff.md) / cost if wrong: a lane may cite a stale version floor; AC-FE-01 reads versions live
- QA G-01: FE adopts the provisional selector contract in qa/test-cases.md, or replaces it and says so in its envelope / why: the Brief names no test IDs; one contract lets QA's specs run / cost if wrong: renaming selectors in specs
- QA G-03/G-04/G-05/G-07: the harness page (arena.html) accepts names= and lang= query parameters (default lang en), shows an on-page event log of onFinishShown and onEvents, exposes resident texture count and frame stats on the page, and shows WEBGL_UNAVAILABLE as text / why: test hooks on the harness page only; no change to the src/arena API sketch / cost if wrong: a few lines of harness code
- QA G-08: TC-10 passes when the perf fields are reported; whether the fps targets are met is Virgo's call at the Task 3.a gate / why: the gate, not QA, judges DRV-01 and DRV-02 / cost if wrong: none at gate time
- QA G-11: AC-FE-12 c is tested as order only (cut starts before the victory animation), no time bound / why: the AC states order and no bound / cost if wrong: a slow cut passes QA
- FE1-01: exception to AC-FE-06 f, TC-Q01 in src/engine/qa/gap.test.ts allows exactly phaser and the two @fontsource packages as runtime dependencies / why: Virgo's decision 'Widen the engine test', 2026-12-09 (handoff.md) / cost if wrong: engine test edit; revert one line
- Reference laptop is this MacBook Pro M4 Pro; A-120 changed for this run / why: Virgo's choice 'This MacBook Pro M4 Pro', 2026-12-09, after being told of A-120 (handoff.md) / cost if wrong: DRV-01 proven on a faster machine than the Brief's mid-range laptop
- No reference iPhone: DRV-02 and the phone bar of gate decision 1 recorded NOT PROVEN / why: Virgo's answer 'No iPhone available', 2026-12-09 (handoff.md) / cost if wrong: phone frame rate and pop-in unknown until a phone is measured
- Task 3.a gate decided by Virgo: go on OPT-1 (phone NOT PROVEN), nearest filtering, FE proposes camera numbers in T-FE-14, arena.html stays deployed / why: Virgo's answers, 2026-12-09 (handoff.md, 'Task 3.a gate: Virgo's decisions') / cost if wrong: phone performance unproven at launch
- FE may add test-results/ to .gitignore (one line outside its file list) / why: Playwright output was showing as untracked files / cost if wrong: revert one line
- (Superseded by the camera A ruling below.) Camera option B (76 px minimum gap) ships as default / why: Virgo's pick, 2026-12-09 (handoff.md) / cost if wrong: revert to A
- AC-FE-14 c reworded: cycle 20 vs cycle 10 within 10% / why: Virgo's pick, 2026-12-09; cycle-1 baseline flaky as the cache fills / cost if wrong: a slow leak between cycles 1 and 10 goes unseen
- API sketch: findRunners gains optional third argument ranked / why: Virgo accepted, 2026-12-09 / cost if wrong: WI-03 depends on the extra argument
- T-FE-06 proving command carries the FE1-01 exception: its git diff excludes src/engine/qa/gap.test.ts / why: direct consequence of Virgo's FE1-01 decision 'Widen the engine test'; diff with the exclusion exits 0 at 3da12d7 (orchestrator re-ran it) / cost if wrong: none beyond FE1-01
- Reviewers added: engineering:code-review (RV-cr) and playwright-qa-agent (RV-qa); Reviewers line of the ledger edited (no script command exists) / why: Virgo chose 'Add both', 2026-12-09 / cost if wrong: two more review lanes
- Trunk review over 500 lines runs as slices: slice reviewers feed one RV-fe and one RV-ux envelope / why: Virgo chose 'Split into slices', 2026-12-09; splitting the built work item is impractical / cost if wrong: more tokens
- AC-DC-02's doc_audit proof reads 'no new warnings against the unedited spec': the unedited design-spec.md already exits 1 on 4 warnings, and the AC forbids touching those lines / why: the AC's two clauses cannot both hold; the 'no other line changes' clause is the substantive one / cost if wrong: 4 pre-existing doc warnings stay in design-spec.md
- README gains a 'Run locally' section (Virgo's request 'how to run on local, add into readme', relayed by the MaSoi Racing session); the dev server is documented as 'npx vite', no dev script added / why: package.json is a trunk file Virgo reads; documenting the command needs no code change / cost if wrong: one extra word to type; a dev script can be added later
- AC-FE-14 c 'stopped 2 s after it starts' means 2 s after the state reaches RACING / why: a race that never leaves the countdown proves nothing about racing reuse (RV-FE-03) / cost if wrong: cycles take 3 s longer
- Remove the gate-only switches from the shipped harness: camera options A, C, D, setGateCamera, setGateFilter, cam= and filter= / why: Virgo picked B and nearest; leftover switches are unrequested work under R-009 (RV-fe S3) / cost if wrong: the comparison can't be re-shown without git history
- e2e/** findings from RV-qa go to the FE lane, which owns e2e/** in the Brief; FE merges QA's branch first / why: one owner per file / cost if wrong: none
- RV-UX-02 rank chip over heads (DA-05) is not built in WI-02 / why: Virgo chose 'Keep rail only' on 2026-12-09 / cost if wrong: chip waits for a later item
- TC-07 / QA F-02: AC-FE-06 f check carries the FE1-01 exception, as T-FE-06 / why: same ruling as T-FE-06 / cost if wrong: none
- QA F-04: @axe-core/playwright not added; no AC requires an axe scan, contrast is covered by FE's overlay spec / why: build only what was asked / cost if wrong: no automated axe scan
- Brief text drift (AC-FE-14 c, findRunners ranked, AC-FE-06 f exception, 76 px gap) is carried into section 13 As built by the report, not a new Brief version / why: all are Virgo's recorded decisions; report writes As built / cost if wrong: none
- 3-2-1 countdown overlay (RV-UX-03) assigned to WI-03 / why: Virgo's answer 'WI-03', 2026-12-09 / cost if wrong: none for WI-02
- Camera A (spec as written) replaces B; the gate-switch removal now keeps A only / why: Virgo chose 'Free overlap (camera A)', 2026-12-09 / cost if wrong: characters overlap; start shows all 10 on one spot
- AC-FE-12 a amended: run frame time scales with runner speed around the 80 ms base (clamped, e.g. 60 to 120 ms); idle stays 150 ms / why: Virgo chose 'Legs don't match speed', 2026-12-09 / cost if wrong: a timing test to rewrite
- Run-cycle phase offset per drawn character, derived from lane index (no randomness drawn); smoothed screen x that never reorders ranks; small stride bob; no speed variation / why: Virgo's 'natural movement' choices, 2026-12-09; positions must stay truthful to the engine (fairness) / cost if wrong: more frame-loop code
- RV-UX-04 remainder: the find listbox opens above the field, over caption plate 2 / why: below the field there are 94 px and ten options need about 300 px; moving the field is a layout change no AC asks for / cost if wrong: plate 2 is covered while the list is open
- From fix round 1 on, README.md edits go to the FE lane (its branch holds the merged docs); DC re-checks / why: one writer per file per stage; FE already maintains the harness table / cost if wrong: none
- No further design-spec errata in WI-02 (listbox above the field, rank chip and 3-2-1 overlay out of WI-02); they go to the report's follow-ups for the WI-03 design pass / why: AC-DC-02 forbids other spec changes; WI-03 reworks these screens / cost if wrong: the spec stays out of date on three points until WI-03
- TC-17 commit-order clause is met by the ledger: the gate-decision ruling row is 2026-12-09T08:42Z (15:42 +07:00), before the first T-FE-10 commit 4fbcb3c at 16:06 +07:00; handoff.md was committed later by Virgo's leave / why: the clause checks the decision preceded the build; the ledger timestamp proves it / cost if wrong: none

**Assumptions the lanes made:**

- DC-1: Docs live in the feat checkout, since README and the spec are repository files; nothing was committed.
- DC-1: The harness defaults (`lang` en, `cam` B) are read from `harness.ts` and `camera.ts`. The 15 MB, 64 MB and fps targets come from the Brief's launch checks.
- DC-1: Phone steps use `vite preview --host 0.0.0.0` and `ipconfig getifaddr en0`; I did not run them on a phone (none available per the Task 3.a report).
- DC-1: The README Brief link line now says it meets AC-DC-01 of both WIs. Steering R-002: the README keeps "original and unofficial".
- DC-2: Run locally: the dev server was not run; ports are Vite's defaults and no `dev` script was added (ruling). The harness shows only the allowed ranges without `n`, `seed` and `clock`, so the section gives them.
- DC-4: The spec is unchanged between 3da12d7 and 7520dc1 apart from my two errata.
- FE-1: **Base branch.** `feat/WI-20261204-02` did not exist, so `feat/WI-20261204-02-fe` was cut from `main` (1781fe7), which holds WI-01 and WI-04. The WI-02 Brief, design and QA files are not on `main`; they were read from the shared checkout.
- FE-1: **Mock.** There is no HTTP API or Server Action. The "typed mock" is a fake `Game` in `loop.test.ts`, with fake `fetch`, decoder and texture manager in the other tests. Nothing calls a backend.
- FE-1: **Server Actions.** The auth, IDOR and Zod rules do not apply: no Server Action, Route Handler or Next.js exists here. The project is Vite with TypeScript and Phaser. The nextjs-principal-agent Next and React floors do not apply; `audit_project.py` reports clean.
- FE-1: **Textures (Q-08).** `preloadArt` keeps each strip's bytes and closes the decoded bitmap after the size check. Keeping 780 decoded strips would need about 400 MB. Textures are made on demand: object URL, then `img.decode()`, then `textures.addSpriteSheet`. That decode is the real "not ready" window the residency counts.
- FE-1: **Frame loop.** The arena runs its own `requestAnimationFrame`. It calls `phaser.loop.stop()` after READY and `game.step(now, dt)` while active, so `snapshot()` still runs once a frame while inactive (AC-FE-14 a). The loop advances from the previous frame's state, so a race started between frames advances from the next frame.
- FE-1: **Harness hooks beyond the API sketch.** `arena.ts` exports `arenaStats` and `setGateFilter`, and `assets.ts` exports `failedRoles`. `index.ts` does not export them; only `harness.ts` uses them. The `ArenaHandle` type is unchanged. `ArenaError` is exported from `index.ts` as a type only, because AC-FE-06 e lists the runtime exports.
- FE-1: **Orchestrator rulings applied.**
- FE-1: The harness accepts `names=` ('|'-separated, in lane order) and `lang=` (default `en`).
- FE-1: The page shows the event log (`data-testid=event-log`), the resident strip count and frame stats (`perf-panel`), and `WEBGL_UNAVAILABLE` as text.
- FE-1: `window.__arenaTest` holds only `log`, `stats()` and `setLang()`.
- FE-1: **Selectors.** The QA provisional contract is adopted where it applies. These test IDs exist now: `arena-overlay`, `arena-status`, `controls-slot`, `caption-plate`, `leaderboard-row`, `perf-panel`, `event-log`, `harness-status`. These wait on T-FE-10: `find-input`, `find-result`, `find-live`, `follow-leader`, `strip-pin`.
- FE-1: **Clock.** The clock shows whole seconds left, rounded up, as m:ss. The shown value changes within one frame of the engine's second boundary.
- FE-1: **Line heights.** The clock and rank numerals use line height 1.2 (the spec allows 1.0 to 1.2), so the glyphs do not overflow their box.
- FE-1: **Caption plates.** No role line (A-53). Plate rank chips stand in for the rank chips above each head (DA-05), which are not built; no AC names them.
- FE-1: **Harness names.** Lanes 1, 4, 6, 9 and 150 hold 40-code-point Vietnamese names; lane 2 holds V060's role name. The other lanes are `Người chạy NNN` (Q-11).
- FE-1: **Commit order.** `overlay.ts`, `strings.ts` and the styles landed in T-FE-06 because `arena.ts` imports them; T-FE-07 added their tests. The T-FE-07 e2e run used the harness files from the working tree, which were committed in T-FE-08 right after.
- FE-1: **References read.** No reference beyond those named. The design spec was read at `docs/delivery/WI-20261204-02/design/design-spec.md`, sections Arena layout, Camera rules, Art cell, String table, Tokens and Accessibility.
- FE-1: **Local files.** `.venv-art` is an untracked symlink to the shared checkout's venv. `test-results/` (Playwright output) is untracked. Neither is staged.
- FE-5: `findRunners(query, participants, ranked?)`: rank order needs positions, which `participants` does not carry, so I added an optional third argument. A two-argument call returns matches in lane order.
- FE-5: A single match while typing cuts once. Typing on to the same single runner does not restart the cut; a different runner does.
- FE-5: The camera does not pan; every move is a cut. Under reduced motion, moves are therefore already cuts. The 400 ms ease-out pan in the design's motion token is not built, and no AC names it.
- FE-5: For a timeout pick, characters keep the run animation until the cut starts (at most 250 ms), then victory and defeat play.
- FE-5: The new harness hooks are harness-only, not exported from `index.ts`: `arenaTrace`, `setGateCamera`, `cycles=` and `cam=`.
- FE-5: In cycles, each READY is spent inactive for 300 ms, standing in for WI-03's Reveal screen.
- FE-5: Selectors: the QA contract is now complete. These IDs exist: `arena-overlay`, `arena-status`, `controls-slot`, `caption-plate`, `leaderboard-row`, `find-input`, `find-result`, `find-live`, `follow-leader`, `strip-pin`, `perf-panel`, `event-log`, `harness-status`.
- FE-6: `findRunners(query, participants, ranked?)`: rank order needs positions, which `participants` does not carry, so I added an optional third argument. A two-argument call returns matches in lane order. Virgo accepted this change to the API sketch on 2026-12-09.
- FE-7: **The new-race reset** fires on any of three signals: a change into SETUP or READY, a cleared winner, or a new seed. That covers restart and startRace in one task (RV-FE-08), which needs no READY frame.
- FE-7: **Phaser's loop** is stopped in a microtask after READY, because Phaser starts the loop right after emitting READY (`Game.texturesReady`).
- FE-7: **The placeholder set** is retried with a delay that doubles from 1 s, up to 30 s. A fully offline load (Q-12) still cannot be met.
- FE-7: **The faction name** is visually hidden text inside the symbol chip, for screen readers. The `title` attribute is dropped.
- FE-7: **Speed** is taken per lane from frame-to-frame position deltas, smoothed (factor 0.2 a frame), because the snapshot carries positions and no speeds. 80 ms corresponds to the engine's base speed of one track length per 20 s (A-36).
- FE-7: **API sketch change** (accepted by Virgo on 2026-12-09): `findRunners(query, participants, ranked?)`.
- QA-1: Ran the suite from the repo root (run_suite.py needs the project dir, not `e2e`) with --skip-preflight, because the Playwright config starts its own preview server on 4173.
- QA-1: "Met via FE spec" rows rest on FE's specs having passed in the full run, mapped by test name; I did not re-read each FE assertion.
- QA-1: My drafted Part 1 specs were replaced by the non-clashing e2e/qa-harness.spec.ts, adapted to FE's harness (default lang en, harness-status).
- QA-1: Reference docs opened: none beyond the prompt's.
- QA-2: Ran the whole suite once, as asked, in addition to the failed cases; this covers every case touching camera, animation, find and cycles. "Met via spec" rows rest on specs passing in that run, mapped by name.
- QA-2: The new `arena-race-reset.spec.ts` ran as part of the suite; no test case maps to it.
- QA-2: TC-17 order is taken from the coordinator's ledger ruling (timestamp 08:42Z), which I did not open; git history alone shows the handoff commit after T-FE-10.
- QA-2: Perf and manual rows as before: phone not measured, TC-Q21 to Q24 not executed.
- QA-3: The first full run at 9a09e9a (qa-run3) was voided: 20 tests failed with net::ERR_CONNECTION_REFUSED on 127.0.0.1:4173, the preview server went away mid-run (environment). I re-ran the whole suite once more from a clean state (qa-run3b): 35 passed, 0 failed, 0 flaky. The verdict rests on qa-run3b.
- QA-3: TC-03 was not re-run at this head: tools/ and public/art are unchanged since e1507c1, where it exited 0.
- QA-3: "Met via spec" rows rest on specs passing in the full run, mapped by name.
- QA-3: TC-17 order comes from the coordinator's ledger ruling, which I did not open.
- RV-cr-1: The 21 Playwright and 199 unit tests passed as the FE-6 envelope says; I did not re-run them.
- RV-fe-1: I took handoff.md's "Task 3.a gate: Virgo's decisions of 2026-12-09" and "Virgo's decisions of 2026-12-09 on FE attempt 5" as the record of his rulings: camera B, the `findRunners` third argument, the FE5-01 rewording and FE1-01. I did not see his messages.
- RV-fe-1: Break-it hypotheses, written before re-reading slice 1. H1 to H3 came from the slice reports (slice 1's first finding and first question, slice 4's first finding); I re-traced each. I added H4, H5 and the held rows myself:
- RV-fe-1: H1: Phaser's loop is not really stopped. It broke: RV-FE-01, confirmed by a run.
- RV-fe-1: H2: a stop-and-fix in the countdown leaves stale overlay text. It broke: RV-FE-02, by trace.
- RV-fe-1: H3: WI-03 skips the READY frame. It broke: RV-FE-08, by trace.
- RV-fe-1: H4: the lockfile brings unread or vulnerable packages. It held.
- RV-fe-1: H5: host text reaches the DOM as markup. It held.
- RV-fe-1: The review worktree has no `node_modules`. Phaser source and the probe build come from `wi02-qa-wt`, whose `src/`, `vite.config.ts`, `arena.html` and `package.json` are identical to 3da12d7.
- RV-fe-1: The prompt limited my context. To mark overlaps, I listed the finding IDs and locations in the RV-ux envelope, outside that context; the same command also printed the RV-cr and RV-qa verdicts and some of their AC rows. RV-FE-13 and RV-FE-14 are RV-UX-04 and RV-UX-05. No finding rests on those envelopes.
- RV-fe-1: Five sub-reviewers, one per slice, read the code first. I re-checked every finding kept here against the code. Dropped:
- RV-fe-1: The `atStart` branch, because it has no consequence.
- RV-fe-1: Run strips unwanted during a timeout-pick wait, because the path is unreachable at clock ≥ 22 s (FE5-02).
- RV-fe-1: Pending last-wanted drift, because it is bounded by decode time.
- RV-fe-1: Overlay DOM churn, because the measured frame rate has headroom.
- RV-fe-1: The unused `leader` key, because AC-FE-08 c does not name it.
- RV-fe-1: The vacuous e2e `created.arenas`, because it is e2e scope (RV-qa).
- RV-fe-1: Minor harness message gaps.
- RV-fe-2: I took Virgo's decisions as the coordinator relayed them and as handoff.md records under "Overlap and natural movement: Virgo's decisions of 2026-12-09": camera A ships, AC-FE-12 a is amended, and there is no lockstep, an eased x and a bob. I took the ledger rulings as relayed: the switches removed, and AC-FE-14 c counted from RACING. I did not see his messages.
- RV-fe-2: The simulation models the arena's loop, not the browser. The "offset" 120 Hz clock starts 3.1 or 5.7 ms after `startRace`, so frames do not fall exactly on engine step boundaries. It uses the real engine, `planCamera` and `Motion` at 7520dc1, and mirrors `arena.ts`:
- RV-fe-2: `dt` is the time since the last rAF;
- RV-fe-2: `cut` is a change of camera target;
- RV-fe-2: frames while inactive skip `Motion`;
- RV-fe-2: frame clocks are synthetic: 60 Hz or 120 Hz, steady or with every 7th frame at 1.9×.
- RV-fe-2: This round I ran no e2e and no browser. The fixes proven only by e2e rest on the spec code in the diff and on the lane's recorded red/green runs: RV-FE-01, -02, -08, -10, -15 and -21.
- RV-fe-2: No sub-reviewers this round: the code delta is about 1,360 lines of `src/` and I read all of it.
- RV-fe-3: The simulation models the arena's loop, not the browser:
- RV-fe-3: It uses the real engine, `planCamera` and `Motion` at 9a09e9a.
- RV-fe-3: It mirrors `arena.ts`: `dt` is the time since the last rAF, `cut` is a change of camera target, frames while inactive skip `Motion`, and `motion.reset()` runs on the first active frame after a pause, as `setActive(true)` does.
- RV-fe-3: Its frame clocks are synthetic.
- RV-fe-3: I ran no e2e and no browser this round. The per-lane e2e and the lane's runs are recorded in FE-9.
- RV-qa-1: The amended AC-FE-14 c (cycle 20 vs cycle 10) is accepted by Virgo per handoff.md and the FE envelope; I did not re-read handoff.md.
- RV-qa-1: Vitest files (find.test.ts, animation.test.ts) cover the unit halves of AC-FE-11 and AC-FE-12 as the Brief says; not reviewed here.
- RV-qa-1: CodeGraph impact was unavailable (qa.impact.md lists only the changed files).
- RV-qa-2: The suite passes as the FE lane reports; I did not run it. Head 7520dc1 is a merge of 4984e77, which FE-7 describes.
- RV-ux-1: A live region that is `display:none` while empty is not reliably announced when it is filled (RV-UX-01); I did not test it with VoiceOver or NVDA.
- RV-ux-1: The lane's screenshots show the committed build at 3da12d7; I did not diff them against the code.
- RV-ux-2: `document.fonts.ready` resolves before first layout when no face is loading (RV-UX-07); I did not trace it in a browser.
- RV-ux-2: The retaken screenshots show the committed build at 7520dc1; I did not diff them against the code.


## 7. Follow-ups

| Item | Type | Where it goes |
|---|---|---|
| 3-2-1 countdown overlay (RV-UX-03) | feature | WI-20261204-03 Brief (Virgo, 2026-12-09) |
| Rank chip over heads (DA-05, RV-UX-02) | feature | dropped from WI-02 by Virgo ("rail only"); candidate for WI-03 or WI-05 |
| Design-spec errata: find list above the field, rank chip and countdown out of WI-02 | debt (docs) | WI-03 design pass |
| Brief text drift: AC-FE-12 a (speed-matched legs), AC-FE-14 c (cycle 20 vs 10, 2 s after RACING), AC-FE-06 f exception, `findRunners` third argument, camera A | debt (docs) | recorded in section 13 As built; next Brief version if one is written |
| WI-04 checker `--totals` hard limit from 124.8 MB to 15 MB (Brief section 12 item 12, A-121) | debt | WI-04 backlog |
| Phone measurement (DRV-02, DRV-03 on an iPhone) | risk | launch rows L4, L5; NOT PROVEN until a phone is measured |
| RV-FE-17: Phaser's document visibility listener survives destroy | debt (S4) | backlog |
| RV-FE-24: the resume reset on setActive(true) has no test of its own | debt (S4) | backlog |
| RV-UX-07: leaderboard refit after webfonts load may not fire | debt (S4) | backlog |
| RV-UX-11: browser zoom and 320 px reflow | debt (S4) | WI-05 (A-112) |
| RV-UX-12: with camera A the ten characters stack at the start | note | Virgo's trade-off; revisit camera B if it reads badly |
| RV-cr S3s: unguarded `onEvents`/`onFinishShown`, `performance.now()` contract for WI-03, one arena per page not enforced | debt (S3) | WI-03 Brief (seam) |
| Timeout pick unreachable at clocks of 22 s or more (FE5-02) | note | AC-FE-12 c proven by unit test only |
| QA F-07 and QA-10, QA-11, QA-13 | debt (S4) | backlog |
| FU-03 lane skill pins waived for this build | debt | backlog (FU-03) |

## 8. Read by a person before the merge

- `package-lock.json` (+84 −0)
- `package.json` (+8 −1)
- `src/arena/arena.ts` (+415 −0)
- `src/arena/index.ts` (+9 −0)
- `vite.config.ts` (+6 −0)

**Recorded at G4:** Virgo

## 9. Launch

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open |  |  |
| L2 | A person has read the trunk files (package.json, package-lock.json, vite.config.ts, src/arena/index.ts, src/arena/arena.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | median ≥ 55 fps and 1% low ≥ 45 fps on the reference desktop, 200 runners, 60 s race (DRV-01) | open |  |  |
| L4 | median ≥ 30 fps on the reference phone (DRV-02) | open |  |  |
| L5 | peak texture bytes ≤ 64 MB on the reference phone (DRV-03) | open |  |  |
| L6 | initial download ≤ 15 MB and art ≤ 15 MB (DRV-04) | open |  |  |
| L7 | `package-lock.json` read by Virgo before the first deployment (FU-02) | open |  |  |
| L8 | if gate decision 5 keeps the harness deployed: one role checked in the deployed harness, which closes WI-04 launch row L1, and the engine running there, which closes WI-01 L1. If it does not: this row is `n/a` here, and L1 of WI-01, WI-04 and this WI closes when WI-03's deployed app runs a race with one role checked | open |  |  |
| L9 | Exposure step `harness on this Mac`: errors and alerts watched before the next step | open |  |  |
| L10 | Exposure step `harness on the reference phone over the local network`: errors and alerts watched before the next step | open |  |  |
| L11 | Exposure step `Task 3.a gate`: errors and alerts watched before the next step | open |  |  |
| L12 | Exposure step `full arena in the harness`: errors and alerts watched before the next step | open |  |  |
| L13 | Exposure step `deployed harness on GitHub Pages, only if gate decision 5 keeps it in the deployed build`: errors and alerts watched before the next step | open |  |  |
| L14 | Exposure step `mounted by WI-03 in the deployed app`: errors and alerts watched before the next step | open |  |  |
| L15 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open |  |  |
