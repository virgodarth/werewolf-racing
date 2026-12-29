## Stage return: WI-20261223-02/FE attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-25T10:40:00Z

FE/code on `feat/WI-20261223-02-code`, head **e4f53b4f**. The three commits after 3008717e fix RV-fe-4-01 to 03 and **have not been run at all**: no test, typecheck, build or browser, because the Mac slot is still taken. Every result below is from 3008717e or earlier. `main` at d994fbf3 (run speed) is merged at 85bdcb38. The browser checks after the merge were stopped on 25 Dec at 17:03, on the coordinator's order, to free the Mac for run-speed's gate run. **The merged branch has not been compared with the new records yet**, so the proof that Normal and Christmas are unchanged is still open.

**The d994fbf3 merge**
- Conflicts, both sides kept: imports only in `arena.ts`, `scenery-draw.ts` and `scenery-draw.test.ts`; run-speed's seven presets inside this item's pinned date in `options.test.ts`; this item's base file and rules in `journey-budget.spec.ts`; this item's `app-perf.spec.ts` with run-speed's report label added.
- After the merge the product code changed in two places: the layers' blends and the dusk tint take the course factor (85bdcb38), and the finish fireworks follow the camera's travel (793985e0). Before 793985e0 the zoom at 85% moved every burst sideways.
- Records and budget base re-taken at d994fbf3 (286a44b8); `records/budget-base.md` explains each difference from 4ed2742.
- New cases (3008717e): `blend` and `course` at 30 and 60 s. 15 s is not a preset and the harness refuses it, so it was neither played nor unit-tested.
- Virgo's "Approve the street" is in background-gate.md (623d165d).

**RV-fe-4 fixes, not run yet**
- RV-fe-4-01 (984f59f4): the scenery notice's words are in the New Year entry, unchanged; 15 comments no longer name the theme; seam.test.ts greps src/ for every theme name.
- RV-fe-4-03 (00d1994c): the fireworks' `scroll` argument is required, and the every-clock case passes the real travel.
- RV-fe-4-02 (e4f53b4f): the bursts take the layers' own scroll, so the still switch no longer makes them hop.

**Not run at 3008717e:** theme-records, theme-landscape, theme-screens, theme-suite, and every New Year case except `blend` and `course`. The flash, pack, tags and visibility figures below are from before the course factor and must be taken again.

Since 0c119fef the product code has one change: three lines in `src/app/shell.ts` at ecd90591 (when a successful Try again is applied). The runs below at ba1e047b, ce196d41 and 9c2e04c6 had the same product code apart from those lines. The notice and retry cases ran again at ecd90591. After b007d712 the product changed in two places: the street's band in `src/arena/layer-draw.ts` and three rules in `src/styles/app.css`. The scene, switch, notice, race UI and Normal and Christmas cases ran again at b58a8491.

The verdict is NEEDS-DECISION because AC-FE-01, 15, 19, 21, 46, 51 and 57 still need runs: the browser checks after the merge wait for run-speed's slot to end, the headed frame-rate and cost runs on this build wait for the coordinator's go, and the whole e2e suite has not been run in one piece at this head.

**Done since da8cae15**
- T-FE-11 records at 4ed2742; T-FE-12 and T-FE-13; T-FE-28's banner and Top 10; T-FE-29; T-FE-51; T-FE-15; T-FE-16's gate record.
- RV-fe-1 01 to 07 (f289bf3b to fc83bb78). Run against the drawing code from before the fixes, the new blend, still-on-fallback and lion-fallback cases fail; with the fixes they pass.
- RV-cr-1 11 to 19 (c532dc5c to 0c119fef): the specs test the placed art and fail when New Year's scenery was not drawn.
- RV-fe-2-01 (ecd90591): a Try again that succeeds after the deal is held until New race. At addb110a it was applied on Reveal and at Race again; both new cases failed there and pass now.
- RV-ux-1-01 (5598aaea): the street is drawn at the size it was painted. Its band was 144 px for 164 px of art, so trees, lanterns and stalls missed their sprites and bare canvas showed through the fence. A new test measures the shipped files; it failed at b007d712 on `mid` only.
- RV-ux-1-02 (b58a8491): the still switch is filled with signal when on, 10.4:1 against the bar (it was 1.34:1).
- RV-ux-1-04 (b58a8491): with both notices, Deal and its focus ring end inside the form. New Year only.
- app-perf.spec.ts carries run-speed's on-screen proof (5b69481f), for the harness runs too.

**The 40 overnight failures (8db0d0eb):** all 40 have now passed.
- 38 passed on their first re-run. Two of them (`theme-records` Christmas screens and `theme-screens` Normal) had timed out overnight and also needed the select fix in the next line.
- `theme-records` Normal setup was a test fault: the mask grew with the theme select. Fixed at 612b2a6a; a pixel diff showed only the select had changed.
- One `celebrate` case failed once more: it read the canvas before the clip's first frame was drawn. Fixed at 169c891a; 2 of 2 since.

**Closed since the last envelope**
- FE-code-5-05: the Top 10 stays as built (it ends near stage y 331); the spec's number is corrected in the as-built section.
- FE-code-5-06: sparkles, branches and awnings stay off for M1 (Virgo's "Seven (Recommended)").
- FE-code-5-07: pnpm 12.10.0 on main (6f16184b) is merged, and the audit exits 0.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-code-5-01 | S3-medium | budget | JS is 9,300 of 10,240 B over the d994fbf3 base (488,095 B gzipped); 940 B are left | Watch it; nothing to trim now | AC-FE-17 |
| FE-code-5-02 | S3-medium | layer-draw.ts | A blend between two different layer sets draws them at 1 - w and w, so up to 25% of the bare canvas shows halfway. It can't happen while only S1 ships | Fix before S2 to S5 are placed (M2) | AC-FE-42 |
| FE-code-5-03 | S3-medium | perf/frame-rate-m1.md, animation-cost.md | Both were measured on d4918c21, which held the RV-fe-1-01 blend fault, and without the on-screen proof | Headed repeat on the final build | AC-FE-19, AC-FE-51 |
| FE-code-5-04 | S4-low | e2e/app-perf.spec.ts | Cost figures of 0 are not a cap: headless, the raw median was 1.10 ms with every switch on and off (44,059 and 45,755 frames in a race). The interval holds the page's own work; graphics work shows only once it holds frames back | The report now records raw frame times and fails when they sit at 60 or 120 Hz. That last edit (addb110a) is typechecked, not run | AC-FE-51 |
| FE-code-3-05 | S3-medium | NFR-132 | The one 71 ms long task (7d41d33) was not seen again: 0 in the headed run at d4918c21 (3 seeds, 60 s) and 0 headless at this code | Headed repeat; 600 s after version 15 | AC-FE-51 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-02-code` @ e4f53b4f | code, tests, records | not pushed |
| docs/delivery/WI-20261223-02/records/ | records | 6 files and budget-base.md, taken at d994fbf3 |
| docs/delivery/WI-20261223-02/review/scene-fix-1-mid-race-before.png, -2-mid-race-after.png, -3-final-stretch-after.png | screenshots | main checkout, uncommitted; the real app at 1920 x 1080, seed 1, 200 runners; 1 and 2 are the same race moment |
| docs/delivery/WI-20261223-02/background-gate.md | record | Virgo's quotes from handoff.md |
| docs/delivery/WI-20261223-02/perf/flash-v2.md, pack-overlap.md, tag-rule.md, greeting-visibility.md | records | on the placed art, headless at ce196d41 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| after the merge: unit, audit, frozen files | whole vitest suite, audit_project.py, `git diff --exit-code d994fbf3 -- src/engine package.json pnpm-lock.yaml` at 3008717e | 0 | 766 passed; no findings; unchanged |
| after the merge: budgets, blend, course | journey-budget and theme-newyear `-g "blend:\|course:\|gzipped\|budget: images"` at 3008717e | 0 | 7 passed; JS +9,300 B, CSS +779 B over d994fbf3 |
| after the merge: wider run, stopped | app-setup, budget, fairness, scenery, TC-Q02, same-speed and the theme specs at 3008717e | 1 | 68 of 87 passed, 1 cut off by the stop (same-speed `overlap`, a report), 18 not run |
| records at d994fbf3 | theme-records, written twice, then compared, in a scratch worktree | 0 | 6 passed each time |
| run-speed's stale record, at d994fbf3 itself | theme-landscape "normal: the 7 views" | 1 | fails there too, because its 60 s record is the old one; the 180 s record passes |
| install, typecheck, build | `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm build` at b007d712 | 0 | clean; JS +9,276 B, CSS +750 B |
| unit, whole | `pnpm exec vitest run --maxWorkers=2` at ba1e047b, addb110a, ecd90591 and b007d712 | 0 | 747 passed each time |
| audit_project.py | `python3 audit_project.py <worktree>` at b007d712 | 0 | no findings |
| RV-ux-1, red | layer-draw.test.ts and journey-contrast.test.ts at b007d712 | 1 | `mid`: 164 px art in a 144 px band, tile 2,397.7 for anchors on 2,730.67; the switch 1.34:1 |
| RV-ux-1, unit | whole suite, typecheck, build with the fixes | 0 | 750 passed; JS +9,273 B, CSS +779 B |
| RV-ux-1, scene | `-g "blend:\|still:\|toggle:\|greeting:\|visibility:\|flash:\|lion-fallback\|race-ui\|scenery-notice\|cr02: the index\|unchanged\|gzipped"` at b58a8491 | 1 | 20 passed; 2 still cases passed every check, then failed to save a picture to a folder I had deleted. Both pass on the re-run |
| RV-ux-1, Normal and Christmas | theme-records, theme-landscape, theme-screens at b58a8491 | 0 | 37 passed, every hash equal |
| frozen files | `git diff --exit-code 6f16184b -- src/engine package.json pnpm-lock.yaml` | 0 | unchanged |
| RV-fe-2-01, red | the two new cr02 cases at addb110a | 1 | both failed: 780 strips fetched again on Reveal, and again at Race again |
| RV-fe-2-01, green | `-g "cr02\|scenery-notice"` and the gzip budgets at ecd90591 | 0 | 7 passed (cr02 4, scenery-notice 1, budgets 2) |
| changed New Year cases | `playwright test theme-newyear.spec.ts -g "still:\|blend:\|lion-fallback\|cr02\|race-ui: newyear\|flash-scan\|greeting:\|scenery-notice:"` at ba1e047b, blend at ce196d41 | 0 | 14 passed (the 40-code-point name at 375 x 812 among them) |
| red check | blend, lion-fallback, still on the fallback, with layer-draw, arena and market from 53b1e032 | 1 | 3 failed, as they should |
| records on the placed art | `-g "flash:\|tags:\|pack:\|visibility:"` at ce196d41 | 0 | 4 passed |
| AC-FE-15 merge check | art diff empty; `-g unchanged` (2); theme-records, theme-landscape, theme-screens (37) at 9c2e04c6 | 0 | 39 passed |
| overnight re-runs | the other failed specs by file:line at 9c2e04c6 | 1 | 56 passed, 1 failed (celebrate, a race in the test) |
| celebrate, fixed | `theme-newyear.spec.ts:1057 --repeat-each=2` | 0 | 2 passed |
| rest of New Year, fairness, budgets | theme-newyear (date, toggle, banner, race-ui, distinct, loads, celebrate), journey-fairness, journey-budget, audio-budget at 9c2e04c6 | 0 | 33 passed |
| app-perf smoke, headless (not evidence) | TC-17 at 30 s; decode 60 s; memory; cost, 1 seed, 1 rep; 9c2e04c6 to 50f38187 | 0 | pass; the first harness try found the proof helper reading the page too early, fixed at 50f38187 |

All e2e runs were headless with one worker. The whole suite last ran in one piece at 8db0d0eb: 289 passed, 40 failed (above), 5 skipped.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | not met | Records re-taken at d994fbf3; the merged branch has not been compared with them yet |
| AC-FE-02 | met | themes.test.ts at b007d712 |
| AC-FE-03 | met | Unit tests, and the date cases at 9c2e04c6 |
| AC-FE-09 | met | Still cases at ba1e047b on the placed art, now also after a finish and on the fallback |
| AC-FE-11 | met | Headed at 7d41d33 (pilot) |
| AC-FE-12 | met | Pack built at c6131dc and approved by Virgo; its stills, ui-in and sparkles cases pass at 9c2e04c6 |
| AC-FE-13 | met | greeting at ba1e047b, visibility at ce196d41; theme-suite's 6 at 6eda487a, its app-panels case again at 9c2e04c6 |
| AC-FE-14 | met | Unit tests, and cr02 (4) and scenery-notice at ecd90591 |
| AC-FE-15 | not met | Met at b58a8491, before the merge; the merge check must run again at this head |
| AC-FE-16 | met | journey-fairness seeds 1 to 3 and seam.test.ts at 3008717e; engine equal to d994fbf3 |
| AC-FE-17 | met | JS +9,300, CSS +779 at 3008717e against d994fbf3 |
| AC-FE-18 | met | On the placed art at 9c2e04c6: 780 strips, 0 fallback roles, 21 files in 0.24 s, S1 and S2 decoded in 3.7 s |
| AC-FE-19 | not met | Passed at d4918c21 (120.5 fps median, 1% low 106 to 108), but on the faulty blends and without the proof: headed repeat needed |
| AC-FE-20 | met | themes.test.ts at b007d712 |
| AC-FE-21 | not met | Frozen files, typecheck, unit and build pass; the whole suite in one piece at this head and the `E2E_TODAY=2027-01-10` run are not done. By the coordinator's order they run once, after the kit redraws are placed |
| AC-FE-40 | met | Unit tests at b007d712 |
| AC-FE-41 | met | layers.test.ts at b007d712, late files included |
| AC-FE-42 | met | layer-draw.test.ts at every preset, blend at 30 and 60 s at 3008717e; see FE-code-5-02 for M2 |
| AC-FE-43 | met | market.test.ts at b007d712 |
| AC-FE-44 | met | market.test.ts at b007d712 |
| AC-FE-45 | met | market.test.ts at b007d712 |
| AC-FE-46 | not met | market.test.ts passes at 3008717e; the flash scan (0 windows over 3 at b58a8491) must run again, since the bursts are placed differently now |
| AC-FE-47 | met | toggle cases and the switch's contrast at b58a8491 |
| AC-FE-48 | met | race-ui and banner-place at ba1e047b and 9c2e04c6; see FE-code-5-05 |
| AC-FE-49 | met | assets.test.ts; celebrate (6) at 9c2e04c6, one with its fixed test |
| AC-FE-50 | met | journey-contrast.test.ts at b007d712, now reading the drawn firework colours |
| AC-FE-51 | not met | Headed at d4918c21: 0 long tasks, 9.9 MB of 64 MB. The cost run needs the headed repeat with raw frame times |
| AC-FE-56 | not met | 81.3, 85.9 and 91.7% of Normal at ce196d41; seed 3 misses 90%. Virgo accepted: "Accept the measured result (Recommended)". Those figures are from before the course factor; measure again and show him any change |
| AC-FE-57 | not met | overlay-tags.test.ts passes; the tags run at ce196d41 passed, but the view is wider at short clocks now, so it must run again |
| AC-FE-58 | met | standin.test.ts at b007d712; seen on the dev server at 25313fa, not again since |
| AC-FE-59 | met | dist-plate.test.ts at b007d712 after the build |
| AC-FE-60 | met | distinct at 9c2e04c6: every dealt role on its own New Year strip, none from Normal |
| AC-FE-32, 34, 36 to 39, 52 to 55, 61 | n/a | FE/art |

### Assumptions
- "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px. With the place alone, seed 3's tag share fell 0.1 point under Normal's.
- A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had. This is true from ecd90591. The last envelope said it of addb110a, where it was not.
- The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FR-301's "within its row band" is read as the 8 px limit; there is no separate band check.

### Open questions
None. The still switch covers the race arena only, and sparkles, branches and awnings stay off for M1 (both settled).

### Handoff notes for next lane
- On the coordinator's go, headed on the final build: TC-17 with PERF_THEME=newyear, decode and memory (PERF_DECODE_CLOCKS=60 keeps races to 60 s), then cost.
- For AC-FE-21, after the kit redraws are placed: `pnpm install --frozen-lockfile`, then the whole suite with `caffeinate -i`, then the app specs at E2E_TODAY=2027-01-10.
- First, for RV-fe-4: typecheck and build; seam.test.ts from e4f53b4f against 3008717e's src (red) and at e4f53b4f (green); market.test.ts from e4f53b4f against 00d1994c's market.ts and arena.ts (red) and at e4f53b4f (green); themes, layer-draw, strings and the whole unit suite; the JS budget; the `scenery-notice` and `still:` browser cases.
- When the slot ends, one worker, at the then head: theme-records, theme-landscape, theme-screens, theme-suite and same-speed `overlap`; then theme-newyear `-g "still:|lion-fallback|toggle:|pack:|banner-place|race-ui|distinct|tag-attrs|greeting:|visibility:|cr02|scenery-notice|celebrate:|unchanged|loads:|tags:|flash:|date:"`. If df024454 is on main by then, merge it first and run them once.
- Until df024454 is merged, two tests are expected to fail only because of run-speed's old records: theme-landscape "normal: the 7 views" (seen at d994fbf3) and theme-screens "normal: setup, podium and results" (setup keys; not run yet).
- df024454: `git merge-tree` finds no conflict with e4f53b4f. It changes `arena.ts` and `camera.ts`, so T-FE-11's records and the budget base are due again after it. Its new Normal 60 s record equals ours in all 7 views.
