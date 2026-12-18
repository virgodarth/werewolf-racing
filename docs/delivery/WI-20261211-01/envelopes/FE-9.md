## Stage return: WI-20261211-01/FE attempt 9

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261211-01-v6 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-18

**Why NEEDS-DECISION:** the code fixes are complete. The e2e step has not run because the orchestrator held it ("Not yet": QA's full suite holds port 4173). Three things wait on the go:
- the cap-22 dense-frame re-render (RV-UX-Sb-02);
- the Task 7.b re-measure with the fixed lead-frame check (`measure-7a.mjs --full`, `task-7b-report.md`);
- the e2e specs these fixes touch.

So the ACs that rest on e2e (AC-FE-11, AC-FE-12, AC-FE-17 d, AC-FE-20 b2) are not yet shown on this head. Until the 7.b re-run, the old "Lead frames: PASS" cannot be trusted (RV-FE-S5-01).

Branch `feat/WI-20261211-01-fe` (worktree `.claude/worktrees/agent-a922d75051f177b48`), head `bdb979a`: 7 local commits on `af5e4e0`, nothing pushed.

Risk tier: trunk. Read these yourself:
- `src/arena/scenery-draw.ts`, the world-cell layers, the blend columns and `disc`;
- `src/arena/tags.ts`, the stack branch;
- `src/arena/overlay.ts`, the follow status and find a11y;
- `src/arena/arena.ts`, `raceChange` and `measure`;
- `src/arena/perf.ts`, `src/arena/follow-status.ts`, `src/arena/progress.ts`;
- `vite.config.ts`: `test.css.include` for `src/styles`, so the contrast test reads the real CSS.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-S1-01 | S2-high | scenery-draw.ts | Fixed: every layer iterates world cells (`cells()`, with `mod()` on k). Test: wrap continuity per layer in scenery-draw.test.ts (it fails on af5e4e0) | 19c5c1c, 74972f3 | AC-FE-05 a |
| RV-FE-S2-01 | S2-high | tags.ts | Fixed: a stacked leader right-aligns with the followed tag and is checked against the list again. Test: unequal widths 140/60, which fails on af5e4e0 | 3f2ef68 | AC-FE-08 e |
| RV-FE-S5-01 | S2-high | perf.ts | Fixed: a frame whose interval overlaps the window counts in it. Test: a straddling frame and a 600 ms freeze (fails without the fix). The old `≤ 500 + 16` sum check is gone | a45caf8 | AC-FE-20 a |
| RV-UX-Sc-01 | S2-high | overlay.ts `pick` | Fixed: a pick clears the find line, and the follow status (still in the tree) speaks "Đang theo dõi {n}" once. e2e journey-follow (a) asserts an empty find-live; not run yet | 0ca932f | AC-FE-11 a |
| RV-FE-S1-02 | S3-medium | scenery-draw.ts | Fixed: props are culled by their drawn extent and clipped at [xa, xb); round crowns clip as row slices. Tests: area continuity, and a blend that never paints past the edge | 19c5c1c, 74972f3 | AC-FE-05 a |
| RV-FE-S1-03 | S3-medium | scenery-draw.ts | Fixed: the bridge, arches and confetti draw by their extent; `plan.landmarks` still drives the chips. Test: edge continuity | 19c5c1c | AC-FE-05 b |
| RV-FE-S5-02 | S3-medium | perf.test.ts, harness.ts, measure-7a.mjs | Fixed: published windows equal the recorder's (test); one window per banner; `leadOk` requires `leadWindows.length === leadBanners` | a45caf8 | AC-FE-20 a |
| RV-FE-S5-03 | S3-medium | journey-contrast.test.ts | Fixed: the test reads tokens.css and arena.css. The 92% plate is now the token `--color-plate-92`. Mutation `#5a5488` fails | 0ca932f | AC-FE-14 a |
| RV-UX-Sa-01 | S3-medium | scenery-draw.ts | Fixed: the edge dithers far silhouettes and props by 2-scenery-px column, and the strip by 2×2 block. Test: interleave | 19c5c1c | AC-FE-05 a |
| RV-UX-Sa-02 | S3-medium | scenery-draw.ts | Fixed with RV-FE-S1-01 | 19c5c1c | AC-FE-05 a |
| RV-UX-Sa-03 | S3-medium | scenery-draw.ts drawS5 | Fixed: a continuous crowd strip along the fence (shirt colour by world-cell hash). Design departure for DC | 19c5c1c | AC-FE-05 |
| RV-UX-Sa-04 | S3-medium | scenery-draw.ts drawArch | Partly fixed: a plate outline on the board and the finish lanterns. The board was not moved, because chips hang from its y, and poles near it were not suppressed, because that would pop | 19c5c1c | AC-FE-05 b |
| RV-UX-Sa-05 | S3-medium | scenery-draw.ts drawBridge | Partly fixed: a 3-scenery-px deck and a rail post every 3 px. Tree and sampan are not suppressed near the bridge, because a cut-out zone would pop as layers slide; the bridge draws in front | 19c5c1c | AC-FE-04 a |
| RV-UX-Sa-06 | S3-medium | scenery-draw.ts | Fixed: palm frond fan, waterwheel spokes, karst towers 10 px at the base, a string between lantern poles. No S3 reeds | 19c5c1c | AC-FE-05 |
| RV-UX-Sa-07 | S3-medium | scenery-draw.ts | Fixed per decision 36: under reduced motion, a cut at w = 0.5 for sky, far, strip and props. Test: no frame shows both settings | 19c5c1c | AC-FE-06 c |
| RV-UX-Sb-01 | S3-medium | tags.ts `place` | Fixed: the behind-figure x is clamped to area.x1. Test at the right edge | 3f2ef68 | AC-FE-08 e |
| RV-UX-Sb-02 | S3-medium | dense-frame render | Open: the re-render at cap 22 waits for the e2e go | after go | AC-FE-17 d |
| RV-UX-Sb-03 | S3-medium | arena.css pointer | Fixed: a 1 stage px plate edge on four sides (1.5 px at 1080p), asserted in journey-contrast | 0ca932f | AC-FE-08 c |
| RV-UX-Sb-04 | S3-medium | arena.css role line | No change, per decision 38: the role line stays 12 px | none | AC-FE-17 |
| RV-UX-Sc-02 | S3-medium | overlay.ts | Fixed: the status is never `hidden`. An empty one is clipped (`.empty`) and stays in the tree. e2e race-reset asserts no `hidden` attribute | 0ca932f | AC-FE-12 d |
| RV-UX-Sc-03 | S3-medium | arena.css, overlay.ts | Fixed: the find line sits right above the field at 18 px (1080p), with the list above it | 0ca932f | AC-FE-10 c |
| RV-UX-Sc-04 | S3-medium | progress.ts | Fixed: the leader label stops 4 px before the flag. Test at 100% | bdb979a | AC-FE-09 c |
| RV-UX-Sc-05 | S3-medium | progress.ts | Fixed: the leader label starts 12 px after the count. Test at 0% | bdb979a | AC-FE-09 c |
| RV-UX-Sc-06 / Sb-05 | S3-medium | arena.css | Fixed per decision 38: status 20 px with the outcome in signal; sub-line and count 14 px; status 12 px (1080p) clear of the bottom edge, find row lifted 7 px. Fit spec asserts ≥ 20 px | 0ca932f | AC-FE-12 |
| RV-UX-Sc-07 | S3-medium | overlay.ts | Fixed: focusout from the find box closes the list | 0ca932f | AC-FE-10 |
| RV-FE-S1-04 | S4-low | scenery-draw.ts | Fixed: the front enters and leaves off-screen. Test | 19c5c1c | AC-FE-05 a |
| RV-FE-S1-05 | S4-low | scenery-draw.ts | Fixed: palettes parsed once, draw table hoisted | 19c5c1c | - |
| RV-FE-S1-06 | S4-low | camera.ts, scenery-draw.ts | Fixed: `worldAt` | 19c5c1c | - |
| RV-FE-S2-02 | S4-low | tags.ts | Fixed: stacks below the followed tag at the top. Test | 3f2ef68 | - |
| RV-FE-S2-03 | S4-low | tags.ts | Fixed: a stacked leader has no pointer. Test | 3f2ef68 | AC-FE-08 c |
| RV-FE-S3-01 | S4-low | journey.ts | Fixed: `label` documented as trace-only; journey.test guards that arena.ts never reads it | e81fd8a | - |
| RV-FE-S3-02 | S4-low | ambient.ts | Fixed: `CYCLE_MS = WOLF_CYCLE_MS` | 19c5c1c | - |
| RV-FE-S3-03 | S4-low | arena.ts measure | Fixed: the key-tag check uses the marked runner | e81fd8a | - |
| RV-FE-S3-04 | S4-low | arena.ts | Skipped: pre-existing; splitting the 560-line closure is a refactor outside this fix round | - | - |
| RV-FE-S4-01 | S4-low | follow-status.ts | Fixed per the orchestrator ruling: on an exact tie, the place comes from `snapshot.places`, then lane. Test | 0ca932f | AC-FE-12 a |
| RV-FE-S4-02 | S4-low | seam.test.ts | Fixed: the redundant skip is removed | e81fd8a | - |
| RV-FE-S4-03 | S4-low | 6 screens | Skipped: the empty `app-controls` divs hold flex slots in the headers; removing them moves titles, with no visual re-check this round | - | - |
| RV-FE-S4-04 | S4-low | toggles.ts | Fixed: header comment | e81fd8a | - |
| RV-FE-S4-05 | S4-low | inv1.test.ts | Skipped: owned by QA (R-015). It passed in every `pnpm test` this round | - | - |
| RV-FE-S4-06 | S4-low | arena.ts, find.ts | Fixed per decision 37: `raceChange` keeps the follow on "Đếm lại". Unit and source tests | e81fd8a | AC-FE-11 d |
| RV-FE-S5-04 | S4-low | journey-guard.test.ts | Fixed: walks the import closure (draw.ts, camera.ts). Mutation fails | e81fd8a | AC-FE-03 b |
| RV-FE-S5-05 | S4-low | draw.test.ts | Fixed: a source assertion that MARKERS_TOP derives from TRACK_TOP | 19c5c1c | AC-FE-18 c |
| RV-FE-S5-06 | S4-low | tags.test.ts | Fixed: key-to-key and all-pairs overlap asserted | 3f2ef68 | AC-FE-13 a |
| RV-FE-S5-07 | S4-low | draw.test.ts | Fixed: FENCE_TOP exported and asserted | 19c5c1c | AC-FE-18 b |
| RV-UX-Sa-08 | S4-low | scenery-draw.ts | Fixed: culms 12 px apart, nodes every 20 px | 19c5c1c | - |
| RV-UX-Sa-09 | S4-low | ambient.ts | Fixed: 300 ms fade, 9×8. Test | 19c5c1c | AC-FE-06 a |
| RV-UX-Sa-10 | S4-low | scenery-draw.ts | Partly fixed: 2 px wide, no white. The first-second burst was skipped: no finish-time input | 19c5c1c | - |
| RV-UX-Sa-11 | S4-low | scenery-draw.ts | Fixed: the egret wing ramps; banyan aerial roots | 19c5c1c | - |
| RV-UX-Sa-12 | S4-low | scene.ts | Doc note: the palettes live in `scene.ts`, and the CSS chips' twins are tested against it (S5-03). No code change | - | - |
| RV-UX-Sb-06 | S4-low | overlay.ts | Fixed per decision 39: "[triangle] {n}" while the leader runs. Test (`followParts`) | 0ca932f | AC-FE-12 |
| RV-UX-Sb-07 | S4-low | tags.ts | Fixed: header | 3f2ef68 | - |
| RV-UX-Sc-08 | S4-low | overlay.ts | Fixed: the first Escape closes the list | 0ca932f | - |
| RV-UX-Sc-09 | S4-low | overlay.ts | Fixed: camera window and pin label are aria-hidden | 0ca932f | AC-FE-09 d |
| RV-UX-Sc-10 | S4-low | overlay.ts | Fixed: `role=status` only; a hidden "Dẫn đầu:" prefix | 0ca932f | - |
| RV-UX-Sc-11 | S4-low | overlay.ts | Fixed: `aria-describedby` points to `find_off` | 0ca932f | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261211-01-fe @ bdb979a | code | a45caf8, 3f2ef68, 19c5c1c, 74972f3, 0ca932f, e81fd8a, bdb979a |
| src/arena/scenery-draw.test.ts | code | new: wrap, overhang, landmark, blend and reduced-cut tests |
| e2e/journey-follow, arena-race-reset, arena-language, journey-chrome specs | code | updated for Sc-01, Sc-02 and decisions 38 and 39; not run yet |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | up to date |
| typecheck | pnpm typecheck | 0 | clean |
| unit | pnpm test | 0 | 63 files, 609 passed |
| build | pnpm build | 0 | built |
| red first | vitest on af5e4e0's code for scenery-draw, tags, perf, journey-contrast and journey-guard | 1 | each new test fails without its fix |
| e2e | (held by the orchestrator) | - | not run |

### Handoff notes
- Design departures for DC to note in the spec:
  - wolf 9×8 with a 300 ms fade;
  - no white confetti, 2 scenery px wide;
  - S5 crowd strip;
  - Sa-04 done by outline only; the new lantern string sits at the board's y;
  - find row lifted 7 px;
  - find line above the field.
- `vite.config.ts` changed (test-only `css.include`). package.json is untouched.
- `trace.confetti` still keys on the arch centre being in view, while confetti now draws by extent (±170 px). This affects the trace only.
- The S5 crowd and the blend columns add fill calls; NFR-40 must be re-measured in 7.b.
