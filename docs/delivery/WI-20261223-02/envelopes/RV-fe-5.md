## Stage return: WI-20261223-02/RV attempt 5

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T12:02:04Z

Approve with nits: no S1 or S2, one S3, one S4. Reviewed 3008717e..2f8edf03, read from the commits. Tests ran in a scratch worktree at 2f8edf03, now removed. No browser test was run.

| Finding | Result | Why |
|---|---|---|
| RV-fe-4-01 (S3) theme names outside themes.ts | Partly fixed | The notice text is in the New Year entry, word for word, and Setup reads it from the picked theme. All comments that spelled out New Year or Tết are reworded. Two leftovers under the literal ruling: RV-fe-5-02 |
| RV-fe-4-02 (S3) bursts hop under the still switch | Fixed | src/arena/arena.ts passes the bursts the layers' own scroll, which steps only under reduced motion. The only other user of that scroll, the clouds, ignores it under reduced motion, so nothing else changes. The new test fails when either half of the fix is undone |
| RV-fe-4-03 (S4) optional scroll | Fixed | src/arena/market.ts: scroll is required, and the every-clock test passes the course's own travel |
| OB-DC-1-01 cutStep rule | Works; one gap | The three careless records asked about all fail. A borrowed quote or an unrelated report passes: RV-fe-5-01 |

**The notice move has no side effect that I found.** Normal and Christmas have sceneryNotice null, load no layers and so never raise the notice; Setup then adds no line and leaves the form's height state empty. A pick clears the notice before the new theme can raise its own, and a language change redraws it. ?parts= copies keep it.

### Careless cut-step records, each run against the real test

| Record | Test |
|---|---|
| Step 4 with a report that exists (control) | passes, as it should |
| Step 4 with no row | fails |
| Step 4 naming a report that doesn't exist, or a path outside perf/ | fails |
| Step 6 approved with an empty quote, or with no quote cell | fails |
| Step 6 with words that are not in handoff.md | fails |
| Step 6 with a report instead of an approval | fails |
| Step 6 with step 5 skipped | fails, naming step 5 |
| Step 6 with "Approve all (Recommended)", Virgo's answer about the animations | **passes** |
| The same row naming the wrong switch (crowd) | **passes** |
| Step 6 approved, and a second row saying not approved | **passes**: the first row wins |
| Step 4 resting on perf/flash-v2.md, which has nothing to do with frame rate | **passes** |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-5-01 | S3-medium | src/styles/themes.test.ts (unbackedCuts, and the quote test above it) | [quality] 🟡 A cut step can be approved with words Virgo said about something else. The quote only has to appear in any background gate section, and "Approve all (Recommended)" already does, so a copied row passes with no answer about the cut. FR-283 wants his approval of that step. The Switch cell is never compared, a second row for the same step is ignored, and any file in perf/ counts as the report. cutStep ships at 0, so nothing is wrong today | For cut rows, look for the quote only in a handoff.md section whose heading names the step, for example "WI-20261223-02 background gate, cut step 6". Require exactly one row per step, with its switch equal to CUT_PART. For steps 4 and 5, accept only perf/frame-rate-*.md or perf/animation-cost.md. Add the borrowed quote as a failing case, and update the how-to in background-gate.md | AC-FE-20 |
| RV-fe-5-02 | S4-low | src/app/screens/dress.ts:14, src/arena/standin.ts:8 | [quality] 🟢 Left over under the literal reading of R-026: the comment "design token xmas.night" names Christmas, and the dev-only stand-in's file path holds "virgo-tet". The guard in seam.test.ts misses both, because it knows neither "xmas" nor "Tet" without its accent. The path is a real file name and can't be reworded | Reword the comment; add xmas and a whole-word tet to the guard, with the stand-in path in its allowed list | R-026 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-code @ 2f8edf03 | code | read from the commits |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| unit, changed parts | vitest run --maxWorkers=2 on styles, seam, shell, strings, options, market, layer-draw, scenery-draw, decor, journey-contrast and layers tests at 2f8edf03 | 0 | 211 passed in 11 files |
| typecheck | tsc --noEmit at 2f8edf03 | 0 | clean |
| frozen files | git diff --quiet 3008717e 2f8edf03 -- src/engine package.json pnpm-lock.yaml | 0 | unchanged |
| break-it: a careless cut-step record passes | themes.test.ts with 13 edited records and cutStep 4 or 6 | 0 | held: for the three cases asked: no quote, missing report, skipped lower step. Not held for a borrowed quote: RV-fe-5-01 |
| break-it: the hop test would pass without the fix | market.test.ts with the arena passing the raw travel, then with fireworks() stepping under still | 0 | held: it fails both times |
| break-it: the notice shows on Normal or Christmas, or shows the wrong theme's words | read setup.ts renderNotices, shell.ts applyTheme, themes.ts NONE | 0 | held: by reading, both entries are null and a pick clears the notice first |
| break-it: a theme with layers ships without a notice | themes.test.ts R-026 case | 0 | held: a theme has the text exactly when it has ornaments |
| break-it: clouds, crowd or bursts part from the sky under reduced motion now that the scroll is shared | read arena.ts drawSceneryAndLayers, market.ts sunClouds and marketFrame | 0 | held: by reading, the stepped value reaches only the bursts, which step with the far sky as before |
| break-it: a new comment naming a theme slips past the guard | seam.test.ts with one planted comment at a time | 0 | held: for Christmas and Tết; "xmas" and "Tet" slip past: RV-fe-5-02 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-20 | met | themes.test.ts at cutStep 0; RV-fe-5-01 matters once a step is applied |
| AC-FE-47 | met | market.test.ts; not seen on a page at this commit |

### Assumptions
- Coordinator's rulings applied: R-026 covers comments; "Normal" in comments and the fixture's "normal" key are allowed.
- Short design-token names such as ny.ivory in app.css are read as token names, not theme names.

### Open questions
- None

### Handoff notes for next lane
- If the frame-rate run leads to cutStep 4 or 5, the rule works as it stands. Fix RV-fe-5-01 before any step that needs Virgo's words.
- Still needs a run on a page: the scenery-notice case and the still case with the camera moving, at 2f8edf03 or later.
- The list under "Needs a run" in RV-fe-4.md still stands.
