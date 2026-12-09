## Stage return: WI-20261204-02/FE attempt 9

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-09T14:30Z

G3 fix loop 2 of 2, on branch `feat/WI-20261204-02-fe` at head 9a09e9a. The branch was already at e1507c1, so the merge of `feat/WI-20261204-02` was a no-op. One finding is fixed: RV-FE-23 (S2), the run frame time for lanes that re-enter view or resume. RV-FE-17 (S4) stays open as a follow-up.

**RV-FE-23 fix, as the reviewer verified it:**
- **(a) Re-entry.** `Motion.step` now counts its steps. A lane that was not drawn in the previous step comes back with fresh state: its x goes straight to the target, its position is current and its speed is reset to base. The phase is kept, so there is still no lockstep.
- **(b) Smoothing.** Speed smoothing is now time-based, `1 - exp(-dt / 200 ms)`, so 60 Hz and 120 Hz read the same speed.
- **(c) Resume.** The arena calls `motion.reset()` when `setActive(true)` follows `setActive(false)`.

**Tests:**
- **Unit, written first (`animation.test.ts`).** These failed before the fix (3 red) and pass after:
  - At 60 Hz and at 120 Hz, a lane leaves the drawn set for 1 s and comes back. On return its x is its target (no slide-in), its legs never hit the 60 ms clamp, its frame time settles near 80 ms at base speed, and rank order holds on every frame.
  - At 60 Hz and at 120 Hz, a 3 s pause followed by the arena's reset gives no clamp hit.
  - At a steady 120 Hz at base speed, the frame time stays between 70 and 90 ms.
- **e2e, as the reviewer asked.** It checks per lane, not the average. The trace now carries each drawn lane's run frame time, and `arena-finish.spec.ts` asserts that no running lane is at 60 ms over 3 s of race frames. Engine speeds of 0.75x to 1.25x base give 64 to 107 ms.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-17 | S4-low | `src/arena/arena.ts` (`createArena`, `destroy`) | Still open in part. Phaser's `VisibilityHandler` adds a `document` visibilitychange listener that `destroy()` cannot remove, because Phaser keeps no handle to it: one bounded listener per page. `onblur` and `onfocus` are restored | Follow-up, as the coordinator allowed: record it as a Phaser limit in the README Arena section, or accept it at G3 | AC-FE-14 d |
| RV-UX-04 (part) | S3-medium | `src/styles/arena.css` `.ar-find-list` | Unchanged from FE-7: the named listbox opens above the field over caption plate 2, because the stage has no room below the field | A design decision | AC-FE-11 c |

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
| test (red) RV-FE-23 | npx vitest run src/arena/animation.test.ts, before the fix | 1 | 3 failed: re-entry at 60 Hz, re-entry at 120 Hz, the 120 Hz ripple. The two resume tests passed: they test `reset()`, which already existed; the arena's call to it on resume is fix (c) |
| T-FE-01 | node -e "const p=require('./package.json');const all={...p.dependencies,...p.devDependencies};if(p.dependencies.phaser!=='4.2.1'\|\|Object.values(all).some(v=>/^[~^]/.test(v)))process.exit(1)" && test -z "$(git ls-files pnpm-lock.yaml)" && npm ci && npm run build | 0 | 9a09e9a (the script ran the pnpm check inline) |
| T-FE-02 | npx vitest run src/arena/assets.test.ts src/arena/residency.test.ts | 0 | 9a09e9a |
| T-FE-03 | .venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && npx vitest run src/arena/placeholder.test.ts | 0 | 9a09e9a (`.venv-art` is the worktree's link to the shared venv) |
| T-FE-04 | npx vitest run src/arena/camera.test.ts | 0 | 9a09e9a |
| T-FE-05 | npx vitest run src/arena/strip.test.ts | 0 | 9a09e9a |
| T-FE-07 | npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts | 0 | 9a09e9a |
| T-FE-08 | npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src\|href)="/' dist/index.html dist/arena.html | 0 | 9a09e9a |
| T-FE-09 | test -s docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "not reference" docs/delivery/WI-20261204-02/spike/task-3a-report.md | 0 | 9a09e9a |
| T-FE-06 | npx vitest run src/arena/loop.test.ts && git diff --quiet "$(git merge-base HEAD main)" -- index.html src/main.ts src/engine ':!src/engine/qa/gap.test.ts' | 0 | 9a09e9a. `arena.ts` touched (resume reset, trace field). The grep for other Game commands finds nothing |
| T-FE-10 | npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts | 0 | 9a09e9a |
| T-FE-11 | npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts | 0 | 9a09e9a: 16 unit tests; 2 e2e tests, including the per-lane 60 ms check |
| T-FE-12 | npx playwright test e2e/arena-language.spec.ts | 0 | 9a09e9a |
| T-FE-13 | npx playwright test e2e/arena-cycles.spec.ts | 0 | 9a09e9a: setActive, 20 racing cycles, destroy |
| T-FE-14 | npm test && npm run e2e | 0 | 9a09e9a: 215 unit tests, 35 Playwright tests passed |
| Proof chain | npm ci && npm run typecheck && npm test && npm run build && npm run e2e | 0 | 9a09e9a: npm ci 0, typecheck 0, test 0, build 0, e2e 0 |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 9a09e9a: 0 findings |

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
| AC-FE-12 | met | animation.test.ts (16) and arena-finish.spec.ts (2). a, as amended: idle 150 ms; run 60 to 120 ms by each runner's speed, also for lanes that re-enter view and after a resume (RV-FE-23), at 60 Hz and 120 Hz, with no lane at the 60 ms clamp; no lockstep; eased x in rank order; a stride bob. b, d and e are met. c is unit-proved (FE5-02) |
| AC-FE-13 | met | arena-language.spec.ts exits 0 |
| AC-FE-14 | met | arena-cycles.spec.ts. a: no GL draws while inactive. b: 20 races (`racedCycles` = 20) on one arena, one canvas and a pool of 10 sprites. c: heap within 10% of cycle 10 (0.992, 0.992, 0.978). d: destroy cleans up, a second destroy raises no error, and `onblur`/`onfocus` are restored |
| AC-DC-01 | met | `grep -q '^## Arena$' README.md` exits 0 at e1507c1. doc_audit.py README.md exits 0. README edits are this lane's by the ledger ruling |
| AC-DC-02 | met | `grep -c 'Erratum (2026-12' docs/discovery/werewolf-chase/design/design-spec.md` prints 2 at e1507c1. The design spec is unchanged by this lane |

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
- **Closed in attempt 8:** OB-01 to OB-05, the observer's docs findings.
- **Closed in attempt 9:** RV-FE-23.
- **Trunk paths for a person to read:** `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/arena/arena.ts`.
