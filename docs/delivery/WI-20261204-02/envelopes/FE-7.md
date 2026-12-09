## Stage return: WI-20261204-02/FE attempt 7

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-09T12:40Z

Fix round 1 (G3 loop 1 of 2), on branch `feat/WI-20261204-02-fe`, head 4984e77.

**Merges.** QA (ed17efb) and DC (3546a18) are merged at 4f3fb2a. I edited the DC docs only to keep them true: README's harness table loses `filter` and `cam`, gains `freeze`, and `cycles` now says "2 s after it reaches RACING".

**Rulings applied:**
- **Gate switches.** `setGateFilter`, `setGateCamera`, `cam=`, `filter=` and camera options A to D are all gone. Virgo's addendum then withdrew camera B: camera A ships, the spec as written, with no minimum gap. Nearest filtering is the only filtering.
- **AC-FE-14 c.** Each cycle stops 2 s after the state reaches RACING.
- **e2e/** is mine, and every RV-qa finding is fixed there.
- **Not built, per ruling:** the rank chip over heads (RV-UX-02) and the 3-2-1 overlay (RV-UX-03).
- **No new dependency:** `@axe-core/playwright` is not added.

**Natural movement**, per Virgo's addendum ("Overlap and natural movement"):
- (a) The run frame time follows each runner's own speed, about 80 ms at base speed and clamped to 60 to 120 ms. Idle stays at 150 ms. AC-FE-12 a's tests are updated.
- (b) Each lane's cycle starts at frame (lane × 3) mod 8, so characters are not in lockstep. This uses no randomness.
- (c) Screen x eases toward its target, and is clamped so no runner shows ahead of the one ranked above it. A camera cut and reduced motion both snap.
- (d) A stride bob of up to 3 px at 1.0x, only while running and never under reduced motion.

The motion uses only the engine's positions and wall-clock frame times, so it adds no speed or position the engine did not give.

**Re-measurements**, done on what ships (one loop, camera A, natural movement):
- Task 3.a laptop rows, seeds 1 to 3: median 120.5 fps. The 1% low is 106.4, 107.5 and 106.4, against 92.6 to 95.2 before. Peak textures 27.3 MB, art 1.04 MB, popInFrames 2, 3 and 3, uploadLongFrames 0.
- Heap, cycle 20 against cycle 10, all 20 cycles racing: 0.992, 0.992 and 0.978 over three runs, and 1.001 in the full e2e run.
- The report puts the new rows beside the old ones, with one line on why they changed: the double render (RV-FE-01).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-04 (part) | S3-medium | `src/styles/arena.css` `.ar-find-list` | Disputed in part. The listbox now has an accessible name and `aria-autocomplete="list"`. It still opens above the field and covers caption plate 2. It cannot open under the field, as the spec says: the field ends at stage y 626, and the 1280x720 stage has only 94 px below it, which hold the course strip, the start and finish labels and the live line. Ten options need about 300 px | A design decision: accept the list opening above the field, or move the find field up in the band. The design reviewer and Virgo decide | AC-FE-11 c |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-02-fe` @ 4984e77 | code | Fix round: 4f3fb2a (merges), 5eb763c (fixes), 644824d (re-measure), 1ca20af (camera A and natural movement), 7d4fad4 and 4984e77 (report numbers) |
| `src/arena/{arena,overlay,camera,find,residency,assets,animation,perf,harness}.ts`, `src/styles/arena.css`, `arena.html` | code | Fixes for RV-FE-01 to -22, the RV-UX findings and the natural movement |
| `src/arena/*.test.ts` | test | 210 unit tests, including the RV-FE-04 mutant killers, RV-FE-09, -10, -16, -18, -19, perfResult, and the motion tests (a) to (d) |
| `e2e/arena-race-reset.spec.ts`, `e2e/helpers.ts` | test | New: RV-FE-01 (no Phaser loop; no GL draws while inactive), RV-FE-02 and RV-FE-08 (new-race reset). Helpers wait on frames instead of sleeping |
| `e2e/arena-{overlay,find,finish,language,cycles}.spec.ts`, `playwright.config.ts` | test | Test IDs instead of classes, no fixed sleeps, timing and rank-order checks, traces, JUnit, `forbidOnly` |
| `README.md` | doc | Harness table updated (DC's section) |
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md`, `spike/measure.mjs`, `spike/shots/task-3a-mac-round1.json` | doc | Re-measured rows, heap ratios, camera A shipped, B withdrawn; `camera.mjs` removed |
| `evidence/fe/*.png` | screenshot | Retaken on camera A with the natural movement: 15 shots from the full e2e run, the rest from the evidence script on the same build. They cover arena stage, top bar, caption rail, leaderboard and strip (loading, success racing, success finish, one runner, error placeholder, error WebGL), find (loading/disabled, empty, error not found, success cut, success many), language, and harness (loading, empty out of range, success perf) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| test (red) RV-FE-04 | residency.test.ts against the two mutants (refresh loop removed; `let at = Infinity`) | 1, 1 | both mutants killed; 0 on the real code |
| test (red) RV-FE-10 | npx vitest run src/arena/residency.test.ts (clear() with a create in flight) | 1 | red seen |
| test (red) RV-FE-09 | npx vitest run src/arena/find.test.ts | 1 | red seen |
| test (red) RV-FE-05 | npx vitest run src/arena/perf.test.ts (perfResult) | 1 | red seen |
| test (red) RV-FE-18 | npx vitest run src/arena/assets.test.ts | 1 | red seen. RV-FE-19's test passed at once: the code was right and only the test was missing |
| test (red) RV-UX-08 | npx vitest run src/arena/strings.test.ts (mm:ss) | 1 | red seen |
| test (red) RV-FE-01, -02, -08 | npx playwright test e2e/arena-race-reset.spec.ts | 1 | 3 of 3 failed before the fix: `phaserLoopRunning` was true, the board kept the old names, the pin stayed |
| test (red) RV-FE-03 | npx playwright test e2e/arena-cycles.spec.ts -g "20 races", on the old cycle timing | 1 | `racedCycles` was 0 against 20 expected |
| test (red) natural movement (a) to (d) | npx vitest run src/arena/animation.test.ts | 1 | red seen; 11 passing after |
| T-FE-01 | node -e "...pin check..." && test -z "$(git ls-files pnpm-lock.yaml)" && npm ci && npm run build | 0 | at 4984e77. The `git ls-files` part ran separately and printed nothing |
| T-FE-02 | npx vitest run src/arena/assets.test.ts src/arena/residency.test.ts | 0 | 4984e77 |
| T-FE-03 | .venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && npx vitest run src/arena/placeholder.test.ts | 0 | 4984e77 (`.venv-art` is the worktree's link to the shared checkout's venv) |
| T-FE-04 | npx vitest run src/arena/camera.test.ts | 0 | 4984e77 |
| T-FE-05 | npx vitest run src/arena/strip.test.ts | 0 | 4984e77 |
| T-FE-06 | npx vitest run src/arena/loop.test.ts && git diff --quiet "$(git merge-base HEAD main)" -- index.html src/main.ts src/engine ':!src/engine/qa/gap.test.ts' | 0 | 4984e77. Amended command per the ledger ruling; the grep for other Game commands finds nothing (exit 1 = no match) |
| T-FE-07 | npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts | 0 | 4984e77 |
| T-FE-08 | npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src\|href)="/' dist/index.html dist/arena.html | 0 | 4984e77 |
| T-FE-09 | test -s docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "not reference" docs/delivery/WI-20261204-02/spike/task-3a-report.md | 0 | 4984e77; the AC-FE-10 check with the handoff grep also exits 0 |
| T-FE-10 | npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts | 0 | 4984e77 |
| T-FE-11 | npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts | 0 | 4984e77 |
| T-FE-12 | npx playwright test e2e/arena-language.spec.ts | 0 | 4984e77 |
| T-FE-13 | npx playwright test e2e/arena-cycles.spec.ts | 0 | 4984e77 |
| T-FE-14 | npm test && npm run e2e | 0 | 210 unit tests and 35 Playwright tests passed, on the code of 4984e77 |
| AC-FE-14 c, three runs | npx playwright test e2e/arena-cycles.spec.ts -g "20 races" --repeat-each=3 | 0 | ratios of cycle 20 to cycle 10: 0.992, 0.992, 0.978 |
| Proof chain | npm ci && npm run typecheck && npm test && npm run build && npm run e2e | 0 | 0, 0, 0 (210), 0, then 0 (35 passed, 8.4 min). The e2e run was repeated detached after the first chain's shell was killed (exit 144) partway through e2e, with 26 tests passed and none failed by then |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 0 findings; `floors.json` is 28 days old |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | The proof chain exits 0. Pins are exact. `pnpm-lock.yaml` is untracked. TC-Q01 carries the FE1-01 exception |
| AC-FE-02 | met | assets.test.ts, 9 tests, exit 0, now including `failedRoles` and a throwing `onProgress` |
| AC-FE-03 | met | Unchanged since 8dfab9d: self-test, `--fallback` and `--totals` exit 0 (TC-03, QA run) |
| AC-FE-04 | met | camera.test.ts, 9 tests: camera A with the spec's numbers. c now proves the 9 highest-ranked lanes are kept and that an undrawn target is drawn at 1.0x |
| AC-FE-05 | met | strip.test.ts exits 0. The pin label sits on its own row, clear of the start and finish labels (RV-UX-06) |
| AC-FE-06 | met | One loop: `phaser.loop.running` is false and the canvas renders only from the arena's frame (arena-race-reset RV-FE-01). loop.test.ts exits 0. A full race with a find on deep-frozen snapshots raises no error (d, RV-FE-15). The grep finds nothing. The amended diff exits 0 |
| AC-FE-07 | met | residency.test.ts, 15 tests: the mutants are killed, and a destroy with creates in flight is quiet |
| AC-FE-08 | met | arena-overlay.spec.ts at 2 sizes and 2 languages, now with the mm:ss clock and test-ID locators |
| AC-FE-09 | met | perf.test.ts covers `perfResult`. The e2e checks `__arenaPerf` is absent before FINISHED, has the ten fields in order and numeric `heapBytes`, and that the page shows the same values (RV-FE-05). The build checks exit 0 |
| AC-FE-10 | met | The report has the re-measured laptop rows and the iPhone NOT MEASURED. Gate decisions are on the first screen. The AC-FE-10 check exits 0 |
| AC-FE-11 | met | find.test.ts (11) and arena-find.spec.ts (7): rank order by `data-rank`, the 3 s cut timed in the page, the new cut holding the old target until it starts, Escape ignored while disabled, a named listbox, and the live region in the tree before text |
| AC-FE-12 | met | animation.test.ts (11) and arena-finish.spec.ts (2). a is as amended: idle 150 ms; run 60 to 120 ms by speed, timed in the page; no lockstep; a stride bob. b, d and e are met, and e includes no bob and a one-frame cut. c is unit-proved (FE5-02) |
| AC-FE-13 | met | arena-language.spec.ts exits 0 |
| AC-FE-14 | met | arena-cycles.spec.ts. a: no GL draws while inactive. b: 20 races (`racedCycles` = 20) on one arena, one canvas and a pool of 10 sprites. c: heap within 10% of cycle 10 (0.992, 0.992, 0.978). d: destroy cleans up, a second destroy raises no error, and `onblur`/`onfocus` are restored |
| AC-DC-01 | met | `grep -q '^## Arena$' README.md` exits 0 after the merge. The harness table is kept true. doc_audit.py is the DC lane's and was not run here |
| AC-DC-02 | met | `grep -c 'Erratum (2026-12' docs/discovery/werewolf-chase/design/design-spec.md` prints 2. doc_audit.py was not run here |

### Assumptions
- **The new-race reset** fires on any of three signals: a change into SETUP or READY, a cleared winner, or a new seed. That covers restart and startRace in one task (RV-FE-08), which needs no READY frame.
- **Phaser's loop** is stopped in a microtask after READY, because Phaser starts the loop right after emitting READY (`Game.texturesReady`).
- **The placeholder set** is retried with a delay that doubles from 1 s, up to 30 s. A fully offline load (Q-12) still cannot be met.
- **The faction name** is visually hidden text inside the symbol chip, for screen readers. The `title` attribute is dropped.
- **Speed** is taken per lane from frame-to-frame position deltas, smoothed (factor 0.2 a frame), because the snapshot carries positions and no speeds. 80 ms corresponds to the engine's base speed of one track length per 20 s (A-36).
- **API sketch change** (accepted by Virgo on 2026-12-09): `findRunners(query, participants, ranked?)`.

### Open questions
- RV-UX-04 (part), the listbox position: see Findings.

### Handoff notes for next lane
- **Closed in this round:**
  - Every RV-FE row except as noted below.
  - RV-UX-01, -05, -06, -07, -08 and -10. RV-UX-04, except the list's position (open, see Findings). RV-UX-09: the region names and the status role; see the follow-ups for the rest.
  - QA-01 to QA-09.
- **Dropped by ruling:**
  - RV-FE-07: there is no gap any more (camera A).
  - RV-UX-02 and RV-UX-03.
  - RV-FE-06 is closed by removing the switches.
- FE1-01 (S2) closed in attempt 3, 0c590f4, by Virgo's ruling.
- **S4 follow-ups, not fixed:**
  - RV-FE-17 (part): `onblur` and `onfocus` are restored on destroy, but Phaser's `document` visibilitychange listener has no handle to remove it by.
  - RV-UX-09 (part): no stated reason why find is disabled in the countdown.
  - RV-UX-11: zoom and reflow, deferred to WI-05 (A-112).
  - QA-10: the contrast check does not read text alpha; it matches the spec's rule as stated.
  - QA-11: the heap check takes one sample per run.
  - QA-12: no `specs/*.md` test plans.
- **For the strategist:** the Brief's AC-FE-14 c text still says "first cycle". Virgo's rulings changed it to cycle 20 against cycle 10, with the cycle stopped 2 s after RACING (QA-07). AC-FE-12 a also needs the amended run timing (60 to 120 ms by speed).
- **FE5-02:** the timeout pick stays unreachable at clock ≥ 22 s, so AC-FE-12 c is unit-proved only.
- **Report history:** the camera option screenshots in `spike/shots/camera-*.png` were taken at 4dbd8a4, before the switches were removed; the report says so.
- **Trunk paths for a person to read:** `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/arena/arena.ts`.
