## Stage return: WI-20261211-01/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261211-01-v5 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-18T02:13Z

Consolidation of five read-only fe slice reviews of `feat/WI-20261211-01` at `af5e4e0` (trunk), diffed against `main`. The work holds on fairness: no slice found a path from role, name, lane, selection, wall time or `crossedAtMs` into the engine. Three S2 findings are open, and each was confirmed against the code at `af5e4e0`:
- the parallax layers jump at every `mod()` wrap;
- a stacked leader tag can sit under the ranked list;
- the lead-frame window drops a frame that straddles its end.

Totals: 0 S1, 3 S2, 4 S3, 19 S4. No two slices report the same defect, so nothing was merged. RV-FE-S5-06 (the key-tag overlap assertions are missing) and the test half of RV-FE-S2-01's fix touch the same file, `tags.test.ts`, but they are separate gaps.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE-S1-01 | S2-high | `src/arena/scenery-draw.ts:83-88, 132-140, 144-151, 153-157, 168-176, 197-205, 235-247, 257-262` | 🔴 **The parallax layers jump each time their shift wraps.** Each layer draws from `-P + mod(layer, P)` and indexes its pattern by the loop counter, not by the world cell. A period that is not a whole multiple of step × pattern length (S2 to S5), or JS `%` on a negative `k` (S1), changes the pattern at every wrap. Measured: a 1 px step across a wrap moves 7 to 104 rects per layer, and the same step away from a wrap moves 0. The S4 bamboo re-shuffles about 0.6 to 2 times a second, and the far skylines every 5 to 19 s. This breaks the design's layer speeds, which §8 makes binding for AC-FE-05 (a). Single-frame screenshot specs don't catch it. **Spot-check:** confirmed at `af5e4e0`. `drawS1` computes `k = floor((x - farShift)/(px*5))` and `(k*7) % 9`, and `drawS4` uses `mod(p.mid, 60)` with `px*3` steps. Severity kept. | Iterate over world cells, so `k` is the cell's world index (`for (k = floor((xa - p.far)/step) - 1; p.far + k*step < xb; k++)`). Use `mod()`, never `%`, on `k`. Apply this to every layer loop: far, strip, ripples, S1 houses and banyan, S2 waterwheel and palms, S3 tree, S4 culms, S5 poles. Add a unit test that the rects at travel t + 1 equal those at t shifted by −k, across a wrap, for each setting. | AC-FE-05 (a) |
| RV-FE-S2-01 | S2-high | `src/arena/tags.ts:162-167` (with `:156-160`) | 🔴 **A stacked leader tag can land under the ranked list.** The leader tag takes `x = followedTag.x` but keeps its own width. When the followed tag was moved left of the list, a wider leader tag reaches back into the opaque list, and its box is never checked against `covered()` again. Reproduced: with the list at x0 1000, followed w 60 and leader w 140, the leader box spans x 930.7 to 1076. A seeded fuzz of 2,000 dense frames put a key tag under the list in 23 of them. The tests miss it because every lane in them has the same size. The stacking logic predates this work item, but the role line widens the width spread that triggers it. **Spot-check:** confirmed at `af5e4e0`. The stack branch sets `x = followedTag.x` and rebuilds `box` with no `covered()` recheck, and `followedTag` stores no width. Severity kept. | Store `followedTag = { x, y, w }`. Right-align the leader: `x = clamp(followedTag.x + followedTag.w - w, area.x0, area.x1 - w)`, then rebuild `box`. If `covered(box)` is still true, set `x = under.x0 - GAP - w`. Add a `tags.test.ts` case with unequal widths (leader 140, followed 60, both next to the list) that asserts neither key tag hits the list and the two don't overlap. | AC-FE-08 (e), AC-FE-17 (e) |
| RV-FE-S5-01 | S2-high | `src/arena/perf.ts:191`; `src/arena/perf.test.ts:127` | 🔴 **The lead-frame window drops the hitch it exists to catch.** `frame()` counts a frame only when its end timestamp is at or before banner + 500 ms. A slow frame that starts inside the window and ends after it is dropped, and so is any freeze longer than 500 ms, which is the shape of the lag Virgo reported. Probes: `banner(100); frame(16,100); frame(600,700)` gives `worstMs` 16, and 16 ms frames to 580 then an 80 ms frame ending at 660 also gives 16. `measure-7a.mjs` prints `Lead frames: PASS` for both. The `≤ 500 + 16` sum assertion at `perf.test.ts:127` locks the end-time rule in. **Spot-check:** confirmed at `af5e4e0`. Line 191 reads `at >= w.atMs && at <= w.atMs + LEAD_WINDOW_MS`. Severity kept: the Task 7.a and 7.b "Lead frames PASS" cannot be trusted until this is fixed. | Count a frame whose interval overlaps the window: `at - ms <= w.atMs + LEAD_WINDOW_MS && at >= w.atMs`. Add unit cases for a 600 ms frame and an 80 ms frame straddling the end, both counted, and replace the `≤ 500 + 16` sum check. This is measuring code, so AC-FE-20 (c) does not bar the change. Re-run the 7.b lead-frames gate afterwards. | AC-FE-20 (a), (b2) |
| RV-FE-S1-02 | S3-medium | `src/arena/scenery-draw.ts:121, 125, 155-156, 183, 219, 225, 265` | 🟡 **A tall prop's overhang vanishes all at once.** Props are culled by their anchor x but draw well past it: the S5 lantern string to x + 80, the S2 fronds to x − 10.7, the S3 crown to x + 18.7. When the anchor leaves the column range, the whole prop disappears while its overhang is still on screen. The S5 lantern area changes by 341 px² in one 0.5 px step. The unclipped `fillRect` calls also paint the `from` setting's props past the blend front. | Cull by the prop's drawn extent (`x + right < xa \|\| x - left >= xb`). Draw rects through `rect(…, xa, xb)` so they clip at the front. Cull circles by `x ± r`. | AC-FE-05 (a) |
| RV-FE-S1-03 | S3-medium | `src/arena/scenery-draw.ts:480, 483-489` | 🟡 **The bridge, the arches and the confetti pop at the screen edges.** They draw only while `plan.landmarks` holds them, and `planJourney` (`journey.ts:51-58`) keeps a landmark only while its centre is inside the camera window. The bridge deck on screen drops from 385 px² to 0 as 50% crosses x = 0, and the finish board loses 536 px² as 100% crosses x = 1280. The ±160 px of confetti hangs off the same test. The design calls these landmarks world-anchored. | Gate the drawing on extent, for example `if (bx > -half - px && bx < W + half + px) drawBridge(g, bx)`, and likewise for the arches with `boardW / 2`. Keep `plan.landmarks` for the chips, the label and the trace. | AC-FE-05 (a), (b) |
| RV-FE-S5-02 | S3-medium | `src/arena/perf.test.ts:134-142`; `src/arena/perf.ts:175`; `docs/delivery/WI-20261211-01/spike/measure-7a.mjs:128-131` | 🟡 **Nothing tests that `__arenaPerf` publishes the recorder's lead windows.** The test checks only that the field name is last in `PERF_FIELDS`. With `leadWindows: []` hard-coded in `perfResult`, all 9 perf tests pass, and `e2e/lead-frames.spec.ts:22` asserts only `Array.isArray`. `measure-7a.mjs` would read the empty list as worst 0 and print `Lead frames: PASS` with no window measured. The current 7.b report is real: 12 to 56 banners per race. | Assert `perfResult(...).leadWindows` equals `r.leadWindows()` for a non-empty recorder. In `measure-7a.mjs` `leadOk`, require `Array.isArray(r.leadWindows) && r.leadWindows.length === r.leadBanners`. | AC-FE-20 (a), (b2) |
| RV-FE-S5-03 | S3-medium | `src/arena/journey-contrast.test.ts:3, 24-34, 66-75`; `src/styles/tokens.css:12`; `src/styles/arena.css:471` | 🟡 **The contrast test reads TypeScript twins, not the CSS the HTML tags use.** The tags, role lines and chips take their colours from `tokens.css` and from a literal `rgba(36, 27, 94, 0.92)` in `arena.css`. Setting `--color-muted-on-plate` to `#5a5488` (2.19:1) still passed all 585 unit tests, and no e2e spec reads the muted colour. | Add a parity test that reads `tokens.css?raw` and `arena.css?raw` and asserts the four tokens and the plate rgba equal `COLOR` and `SCENE`. Or have the e2e read `getComputedStyle` of a role line and its plate. | AC-FE-14 (a), AC-FE-17 (f) |
| RV-FE-S1-04 | S4-low | `src/arena/scenery-draw.ts:426-441` | 🟢 The dithered edge pops in when a blend starts. At w = 0 the front sits at x = W, so about a quarter of a 64 × 115 px patch appears in one frame at the right edge. The reverse happens at w = 1. | Start the front at `W + EDGE / 2` when w = 0, so the edge enters from off-screen. | AC-FE-05 (a) |
| RV-FE-S1-05 | S4-low | `src/arena/scenery-draw.ts:62-63, 82, 131, 167, 196, 233, 273, 287, 370, 439, 449, 453` | 🟢 Every frame re-parses hex strings and rebuilds tables in the hot path: about 500 `groundOf` and 270 `fenceOf` calls, `props.map(hex)`, and the `drawUpper` table. NFR-40 passes, so this is lost headroom, not a defect. | Precompute the numeric palettes at module load, and move the `drawUpper` table to module scope. | NFR-40 |
| RV-FE-S1-06 | S4-low | `src/arena/scenery-draw.ts:448, 452` | 🟢 The fence's world position repeats the inverse of `screenX` with literals (`0.4`, `x0 = 0`, `w = W`) instead of `FOLLOW_AT` and `AREA`. | Add `worldAt(x, view, AREA.x0, AREA.w)` to `camera.ts` and use it here. | AC-FE-05 (a) |
| RV-FE-S2-02 | S4-low | `src/arena/tags.ts:165` | 🟢 The stacked leader's `y = followedTag.y - h` is not clamped to `area.y0`. This is latent: row 0's baseline is 317 stage px, so it cannot happen today. | If `y < area.y0`, stack the leader below the followed tag instead. Do it in the same edit as RV-FE-S2-01. | AC-FE-08 (e) |
| RV-FE-S2-03 | S4-low | `src/arena/tags.ts:187` | 🟢 A stacked leader tag keeps `spot.pointer` from its first spot, so its `ptr-right` arrow points at empty space. This is cosmetic: AC-FE-08 (c) asks for a pointer only on the followed runner's tag. | Set the pointer to `null` on a stacked leader tag, or recompute it from the final box. | AC-FE-08 (c) |
| RV-FE-S3-01 | S4-low | `src/arena/journey.ts:26-27, :50, :60`; `src/arena/arena.ts:418` | 🟢 There are two label rules. The header uses `shownLabel`, which switches 0.5% past a boundary. `JourneyPlan.label` switches at the boundary, and only the trace and the tests read it. Nothing is wrong on screen today, but a later change could wire up the wrong one. | Remove `label` and `past` from `JourneyPlan`, or note on the field that the header ignores it. | AC-FE-07 (b) |
| RV-FE-S3-02 | S4-low | `src/arena/ambient.ts:9, :12, :39-40` | 🟢 The wolf's logic uses the private `CYCLE_MS`. The exported `WOLF_CYCLE_MS`, which the test asserts, drives nothing. | Use `WOLF_CYCLE_MS` in the logic, or set `const CYCLE_MS = WOLF_CYCLE_MS`. | AC-FE-06 (a) |
| RV-FE-S3-03 | S4-low | `src/arena/arena.ts:600, :633, :657-660` | 🟢 For up to 250 ms after a selection, `measure()` checks the camera's `followed` lane rather than the newly marked runner (`tagFollowed`). The hand-off frames are measured on the wrong runner. Only the harness metric is affected. | Pass `tagFollowed ?? followed` for the key-tag check and keep `followed` for the x share. Or note the choice in the 7.b report. | AC-FE-13 (b), (d) |
| RV-FE-S3-04 | S4-low | `src/arena/arena.ts:194-753` | 🟢 Pre-existing. `createArena` is one closure of about 560 lines, and this work item adds more to `frame()`. | The next time the frame loop changes, extract the per-frame planners as pure functions. No change is needed in this work item. | None |
| RV-FE-S4-01 | S4-low | `src/arena/follow-status.ts:30-33` | 🟢 The follow status breaks an exact crossing tie by lane, as AC-FE-12 (a) says. The engine breaks it with the random `tieBreak` stream. On an exact tie, the Podium's winner can read "Finished 2nd". Reproduced with a hand-built snapshot. How often exact ties happen was not measured. | When `snap.places` holds a `finish` entry for the lane, use its `place` as k. Add a tie case. Have SA align the AC wording. | AC-FE-12 (a) |
| RV-FE-S4-02 | S4-low | `src/app/seam.test.ts:133` | 🟢 The seam check skips any file containing `placeToggles(host`, so a screen calling `ctx.placeToggles(host)` would pass. | Match `/\bctx\.placeToggles\(/` and drop the exclusion. | AC-FE-19 (a) |
| RV-FE-S4-03 | S4-low | `src/app/screens/setup.ts:24`, `rules.ts:32`, `reveal.ts:33`, `podium.ts:49`, `results.ts:16`, `cancelled.ts:16` | 🟢 Six screens still build an empty `app-controls` div. | Remove them, or keep one that holds layout and add a one-line comment. | AC-FE-19 (a) |
| RV-FE-S4-04 | S4-low | `src/app/toggles.ts:1-2` | 🟢 The header comment still says the shell places the toggles in every screen's header. Only the arena's controls slot uses them now. | Update the comment (AC-FE-19, A-444). | AC-FE-19 |
| RV-FE-S4-05 | S4-low | `src/app/audio/inv1.test.ts:117` | 🟢 Pre-existing. INV-1's 90 s wall-clock bound failed at 103.4 s in a parallel run and passed alone at 80.3 s. It may count as S3 if it fails in CI (R-015). Owned by QA. | Run INV-1 in its own project or with `--no-file-parallelism`, or time each race instead of the whole suite. | R-015 |
| RV-FE-S4-06 | S4-low | `src/arena/arena.ts:358` | 🟢 **NEEDS-DECISION (SA or Virgo).** "Đếm lại" (`shell.ts:182-189`) goes from START_COUNTDOWN back to READY with the same seed and names. `newRace` treats that as a new race, so a runner selected on the start line loses its follow. AC-FE-11 (d) names only a new race, Race again and New race. Whether a restarted countdown counts as a new race is not stated anywhere. The condition predates this work item. | Once decided, either keep the follow when the seed is unchanged and `prevState` is START_COUNTDOWN, or state in the Brief that "Đếm lại" clears it. Add a test either way. | AC-FE-11 (d) |
| RV-FE-S5-04 | S4-low | `src/arena/journey-guard.test.ts:19-37` | 🟢 The guard scans the files AC-FE-03 (b) names but not their imports. `Math.random`/`Date.now` in `draw.ts` and a `seed` read in `camera.ts` passed. Engine imports are still caught by `boundary.test.ts` d4, so the gap is render-side entropy only (R-017). | Walk the import closure with `boundary.test.ts`'s `reachable` and apply the same ban to every `src/arena/*.ts` it reaches. | AC-FE-03 (b) |
| RV-FE-S5-05 | S4-low | `src/arena/draw.test.ts:170-173` | 🟢 A hard-coded `MARKERS_TOP = 148` passes all 17 draw tests. The AC requires a value derived from `TRACK_TOP`. | Assert the relation (source match, or the offset from an exported constant), not the value. | AC-FE-18 (c) |
| RV-FE-S5-06 | S4-low | `src/arena/tags.test.ts:236-238`, `:162-171` | 🟢 The key-tag tests never assert key-to-key overlap, and the crowded test checks only key-to-plain pairs. There are 0 overlaps today, but a regression that stacked the two key tags on each other would pass. | Add `expect(overlaps(k)).toBe(0)` and count every pair of shown tags. | AC-FE-13 (a), AC-FE-17 (e) |
| RV-FE-S5-07 | S4-low | `src/arena/draw.test.ts:163-170`; `src/arena/scenery-draw.ts:53` | 🟢 The test title claims "the fence 5 scenery px above it", but nothing asserts it, and `FENCE_TOP` is module-private. | Export `FENCE_TOP` and assert `TRACK_TOP - 5 * SCENERY_PX`, or drop the claim from the title. | AC-FE-18 (b) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/delivery/WI-20261211-01/review/slices/fe-s1.md` | slice review | scenery draw: 1 S2, 2 S3, 3 S4 |
| `docs/delivery/WI-20261211-01/review/slices/fe-s2.md` | slice review | overlay and tags: 1 S2, 2 S4 |
| `docs/delivery/WI-20261211-01/review/slices/fe-s3.md` | slice review | arena core: 4 S4 |
| `docs/delivery/WI-20261211-01/review/slices/fe-s4.md` | slice review | find, follow, bar, shell, engine: 6 S4 (1 NEEDS-DECISION) |
| `docs/delivery/WI-20261211-01/review/slices/fe-s5.md` | slice review | tests, guards, perf, draw: 1 S2, 2 S3, 4 S4 |
| `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s1-break/` | scratch harness | S1 break-it, with a fake `Graphics` that records fills |
| `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s2/breakit.ts` | scratch script | S2 break-it H1 to H5 |
| `/private/tmp/claude-502/s/159076886364/scratchpad/breakit-s3/` | scratch tests | S3 B1, B1b, B2 |
| `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s4-breakit-src/fe-s4.test.ts` | scratch tests | S4 H1 to H6 |
| `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s5` | scratch copy | S5 mutations, all restored |
| `af5e4e0` in `/private/tmp/claude-502/s/159076886364/scratchpad/wi11-int-wt` | code | reviewed commit; worktree not edited |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (from FE-8) | `python3 .../nextjs-principal-agent/scripts/audit_project.py <worktree>` | 0 | no findings (`floors.json` is 36 days old) |
| S2 spot-check | read `scenery-draw.ts:80-88, 130-157`, `tags.ts:145-190`, `perf.ts:186-192` at `af5e4e0` | 0 | all three S2s confirmed in code; no severity changed |
| S4 slice unit tests | `vitest run src/arena/{find,follow-status,progress,strings}.test.ts src/app src/engine/game.test.ts --exclude src/app/audio/inv1.test.ts` | 0 | 28 files, 286 tests passed |
| S4 INV-1 alone | `vitest run src/app/audio/inv1.test.ts` | 0 | 3 passed. It failed the 90 s bound in the parallel run (RV-FE-S4-05) |
| S4 typecheck | `tsc --noEmit -p .` | 0 | clean |
| S5 baseline | `vitest run src/arena/{journey-guard,tags,journey,journey-contrast,scenery,perf,draw,loop}.test.ts` | 0 | 85 passed |
| break-it: a parallax layer stays world-fixed across its `mod()` wrap (S1 H1) | `vitest run --root <scratch> src/break.test.ts -t "H1 "` | 1 | **broke**: RV-FE-S1-01 |
| break-it: a landmark does not vanish whole while half of it is on screen (S1 H2) | `vitest run --root <scratch> src/break.test.ts -t "H2 "` | 1 | **broke**: RV-FE-S1-03 |
| break-it: a tall prop's overhang moves continuously as its anchor crosses x = 0 (S1 H3) | `vitest run --root <scratch> src/break.test.ts -t "H3 "` | 1 | **broke**: RV-FE-S1-02 |
| break-it: a detail or confetti moves under reduced motion (S1 H4) | `vitest run --root <scratch> src/break.test.ts -t "H4 "` | 0 | held: frames are identical at `phaseMs` 0 and 3777 at 7 positions, with confetti both on and off |
| break-it: wall time reaches the plan, markers or arches (S1 H5) | `vitest run --root <scratch> src/break.test.ts -t "H5 "` | 0 | held: identical over 101 views at `phaseMs` 0 and 98765 |
| break-it: a prop, detail or confetti is drawn on the running surface (S1 H6) | `vitest run --root <scratch> src/break.test.ts -t "H6 "` | 0 | held: over 409 views, every fill on the track band is in the built palette |
| break-it: entropy, a seed, an engine command or an engine import in the scenery slice (S1) | `vitest run --root <scratch> src/arena/journey-guard.test.ts` | 0 | held: 8 passed; the engine import is type-only |
| break-it: a leader tag wider than the followed tag lands under the list after it stacks (S2 H1, H5) | `node breakit.ts <roster>` | 1 | **broke**: RV-FE-S2-01. The script's own exit was 0; its verdict was broke |
| break-it: the stacked leader tag leaves the race area at the top (S2 H2) | `node breakit.ts <roster>` | 0 | held in practice: unreachable with row 0 at 317 px. Latent, recorded as RV-FE-S2-02 |
| break-it: a runner flapping between ranks 10 and 11 changes its role line more than once in 2 s (S2 H3) | `node breakit.ts <roster>` | 0 | held: 0 violations in 10 s of 16 ms frames |
| break-it: the 22 cap miscounts, cuts English names, overruns, or lets "official" through (S2 H4) | `node breakit.ts <roster>` | 0 | held: 6 VI cut, 0 EN cut, 0 overruns, 0 "official" or "chính thức"; NFD input is counted after NFC |
| break-it: two visible tags overlap in a dense pack, or a key tag hides (S2 H5) | `node breakit.ts <roster>` | 0 | held: 0 overlaps and 0 hidden key tags in 2,000 frames. The list cover is RV-FE-S2-01 |
| break-it: after a language switch a role line keeps the old language or the old width (S2) | read `overlay.ts:465-471, 626-645, 659-668` | 0 | held: `setStrings` clears `tagWidth`, and the key includes `lang` |
| break-it: the header label flickers under ±0.3% jitter, or goes stale after a jump (S3 B1, B1b) | `vitest run --config scratchpad/breakit-s3/vitest.config.mjs` | 0 | held: 4 changes each way, every switch more than 0.5% past its boundary, and a jump correct in one frame |
| break-it: ambient details at extreme offsets show more than 2 anchors, or the wrong variant (S3 B2) | same command | 0 | held: at most 2 anchors per 1,280 px, and every anchor stays in its own cell |
| break-it: selection, Follow leader, `viewAt`, the label or confetti sends an engine command or reads time or randomness (S3) | `grep -n "Math.random\|Date.now\|crypto" src/arena/arena.ts src/arena/harness.ts; grep -n "game\." src/arena/loop.ts` | 0 | held: only `advance` and `snapshot` in `loop.ts:17-20` |
| break-it: the harness hooks can be reached in production (S3) | `sed -n 1,12p vite.config.ts; grep -rn "__arenaTest\|arenaViewAt\|arenaHoldFollow" src --include=*.ts` | 0 | held, harmless: they drive only the harness page's own game (pre-existing, A-114) |
| break-it: the lead-change guard misses the frame that pays for the banner, or windows double-count (S3) | read `arena.ts:568-591`, `harness.ts:261-274`, `perf.ts:186-196`, `board.ts:51-81` | 0 | held for the window's opening and overlap. Its closing edge is RV-FE-S5-01 |
| break-it: after a smaller race, the follow or `hold` points past `n` (S3) | read `arena.ts:358-374, 400-404`, `find.ts:18-57` | 0 | held: reset on a new race, with a fallback to the leader when the lane is `>= n` |
| break-it: writing into `snapshot().crossedAtMs` every frame changes places or the winner (S4 H1) | `vitest run src/__breakit__/fe-s4.test.ts -t H1` | 0 | held: a fresh array per call; 200 runners, seed 77, identical results |
| break-it: find misses an NFD or no-break-space "Người chạy 7" (S4 H2) | `… -t H2` | 0 | held |
| break-it: a fast reselection A, B, A drops the camera to null or the leader (S4 H4) | `… -t H4` | 0 | held |
| break-it: a followed lane left over from a bigger race draws a triangle off the bar (S4 H5) | `… -t H5` | 0 | held |
| break-it: the follow-status rank on an exact tie (S4 H3) | `… -t H3` | 1 | **broke**: RV-FE-S4-01 |
| break-it: the seam check skips a `ctx.placeToggles(host)` caller (S4 H6) | `… -t H6` | 1 | **broke**: RV-FE-S4-02 |
| break-it: `perfResult` stops publishing lead windows (S5) | `sed` on `perf.ts:175`, then `vitest run src/arena/perf.test.ts` | 1 | **broke**: 9 still passed. RV-FE-S5-02 |
| break-it: a lead-change hitch that ends after the 500 ms window (S5) | throwaway `zz-probe.test.ts` on `PerfRecorder` | 1 | **broke**: `worstMs` 16 in both cases. RV-FE-S5-01 |
| break-it: the role-line colour token drifts in CSS (S5) | `sed` on `tokens.css`, then `vitest run` | 1 | **broke**: 585 of 585 still passed. RV-FE-S5-03 |
| break-it: entropy in a helper the scenery imports (S5) | append to `draw.ts` and `camera.ts`, then `vitest run src/arena/journey-guard.test.ts` | 1 | **broke** (render-side only): 8 still passed. RV-FE-S5-04 |
| break-it: a helper imports the seed stream (S5) | append `import { STREAM_DEAL } from "../engine/rng"` to `draw.ts`, then `vitest run src/engine/boundary.test.ts src/arena/draw.test.ts` | 0 | held: boundary d4 fails as intended (command exit 1) |
| break-it: the guard misses one of the four named files (S5) | append entropy or a command to `overlay.ts`, `scenery-draw.ts`, `tags.ts` and `arena.ts`, then run the guard | 0 | held: 4 failed, one per file, as intended (command exit 1) |
| break-it: the row pitch drifts from 101 to 100 px (S5) | `sed` on `draw.ts`, then `vitest run src/arena/draw.test.ts` | 0 | held: 2 failed as intended (command exit 1) |
| break-it: the 10% chips move off their derived offset (S5) | `sed` on `scenery-draw.ts:25`, then `vitest run src/arena/draw.test.ts` | 0 | held for drift (command exit 1). A fixed `148` passes: RV-FE-S5-05 |
| break-it: the marks rule passes on any fill through its plate-edge term (S5) | `sed` on the mark colours, then `vitest run src/arena/journey-contrast.test.ts -t "marks ≥ 3:1"` | 0 | held: failed as intended (command exit 1) |
| probe: key-to-key and crowded overlaps in `layoutTags` (S5) | throwaway `zz-probe.test.ts` | 0 | 0 overlaps today; the assertion is missing (RV-FE-S5-06) |

In the break-it rows, exit 0 means the hypothesis held. Where the mutation's own command exited non-zero because a guard caught it, that is noted in the Result. Exit 1 means it broke, and the row names its finding. The break-it rows held 24 times and broke 10 times.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | S4: `crossedAtMs` is read-only (H1); `game.test.ts` 20-seed digest |
| AC-FE-02 | met | S5: `journey.test.ts`, `scenery.test.ts` (blend width, hysteresis, landmarks, fence at 1.0) |
| AC-FE-03 | met | S1 guard 8/8; S3 the harness logs only the arena's calls; S5 mutation covers all named files. Gap: helper imports are not scanned (RV-FE-S5-04). The (a) e2e four-way log was not re-run in RV |
| AC-FE-04 | met | S1: S2, S3, the blend, the bridge, the egret and the sampan are drawn; the chip is in `overlay.ts` |
| AC-FE-05 | not met | (a) the layers jump at a wrap (RV-FE-S1-01), and props and landmarks pop at the edges (RV-FE-S1-02, -03); (c) met (S1 H6); (e) met, 0 textures |
| AC-FE-06 | met | S1 H4 reduced motion; S3 the confetti gate needs `winner.method === 'finish'` |
| AC-FE-07 | met | S3 B1 label hysteresis; two label rules remain (RV-FE-S3-01) |
| AC-FE-08 | not met | (e) a stacked leader tag can sit under the list (RV-FE-S2-01); (a) to (d) and (f) met |
| AC-FE-09 | met | S4: `progress.ts`, combined crown, `barName` |
| AC-FE-10 | met | S4 H2: NFD and NBSP find; number first, at most 10 |
| AC-FE-11 | met, with an open decision | S4 H4, H5; (d) on "Đếm lại" is NEEDS-DECISION (RV-FE-S4-06) |
| AC-FE-12 | met | S4: every wording unit-tested; tie gap (RV-FE-S4-01) |
| AC-FE-13 | met | FE-8 evidence; the harness measures the hand-off on the camera's lane (RV-FE-S3-03); key-to-key assertion missing (RV-FE-S5-06) |
| AC-FE-14 | met, with a test gap | the arithmetic is right; the test does not read the CSS tokens (RV-FE-S5-03) |
| AC-FE-15 | not reviewed in RV | rests on FE-8: FAIR=100, NFR-40 PASS, NFR-48 NOT RUN |
| AC-FE-16 | met | S2 H4: cap 22, 6 VI and 0 EN cut, no "official"; language switch held |
| AC-FE-17 | not met | (e) the same list-cover defect as AC-FE-08 (e) (RV-FE-S2-01); (a) to (c) met; (d) 21 of 50 with 0 overlaps per FE-8 and S2 H5 |
| AC-FE-18 | met, with test gaps | geometry matches (S1, S5); `MARKERS_TOP` and `FENCE_TOP` relations are not asserted (RV-FE-S5-05, -07) |
| AC-FE-19 | met | S4: only `screens/arena.ts` places the toggles; the seam check is weaker than it reads (RV-FE-S4-02) |
| AC-FE-20 | not met | (a) a frame that straddles the window's end is dropped (RV-FE-S5-01); (b2) the gate can pass with nothing published (RV-FE-S5-02) |

### Assumptions
- No two slices reported the same defect. RV-FE-S5-06 (missing key-tag overlap assertions) and RV-FE-S2-01 (a key tag under the list) are distinct defects and stay separate.
- The S1-01 travel rates assume the camera crosses the course in 60 s, as the slice reviewer stated.
- The e2e suite and the frame-rate runs were not re-run in RV, as instructed. Every e2e-only AC part rests on the FE-8 envelope.
- Break-it rows held by a guard that failed as intended are recorded with exit 0, and the command's own exit is noted in the Result.

### Open questions
- RV-FE-S4-06 (NEEDS-DECISION, SA or Virgo): does "Đếm lại" (restart the countdown with the same seed and names) clear the followed runner, as the code does now, or keep it? AC-FE-11 (d) does not say.
- RV-FE-S4-01 (SA): should AC-FE-12 (a) break exact ties by the engine's place rather than by lane?

### Handoff notes for next lane
- FE: the fix list in severity order
  1. RV-FE-S1-01 (S2): world-indexed cells in every parallax loop, `mod()` on `k`, and a wrap-continuity unit test per setting.
  2. RV-FE-S2-01 (S2): right-align the stacked leader tag, recheck `covered()`, and add an unequal-width test. Fold in RV-FE-S2-02 and RV-FE-S2-03 in the same edit.
  3. RV-FE-S5-01 (S2): overlap rule in `PerfRecorder.frame`, straddle and freeze tests, then re-run the 7.b lead-frames gate.
  4. RV-FE-S1-02 (S3): cull and clip props by their drawn extent.
  5. RV-FE-S1-03 (S3): draw the landmarks and confetti by on-screen extent, not by `plan.landmarks`.
  6. RV-FE-S5-02 (S3): test the `leadWindows` publish, and make `measure-7a.mjs` require one window per banner.
  7. RV-FE-S5-03 (S3): add a CSS and TypeScript token parity test.
  8. S4, optional for this work item: RV-FE-S5-06, -04, -05, -07; RV-FE-S1-04, -05, -06; RV-FE-S3-01, -02, -03; RV-FE-S4-01 (after SA), -02, -03, -04; RV-FE-S4-06 after the decision. RV-FE-S3-04 needs no change now. RV-FE-S4-05 goes to QA.
- RV: re-review the three S2 fixes and the S3 fixes at the new head. Trunk rules apply.
