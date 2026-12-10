## Stage return: WI-20261204-03/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-10T02:30:00Z

### Findings
None open.

Resolved since attempt 1: QA-F04 (the heading-case warning) was accepted by Virgo on 2026-12-10 as a checker false positive (ledger DC1-01); QA-F01 (README now has the App and Deploy sections, pnpm only) and QA-F02 (design-spec errata present, added lines only). QA-F03 (capped find count) stays as built, on the follow-up list; TC-Q09 no longer asserts the count text. No open S1 or S2.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| Head 4badb131ad0d570e8b54f6b0e21813ceb12408ef | ref | Full suite ran at 131c17f (FE G3 fixes 7ed5b11 plus merged docs lane). After it only e2e/app-qa.spec.ts changed (RV-QA-11, RV-QA-12) and I reran those two cases on 4badb13 |
| /private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt/run-report/run-report.md | report | 89 passed, 0 failed, 0 flaky; untracked, not committed |
| /private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt/test-results/junit.xml | JUnit | |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Full suite at 131c17f, nothing else running | run_suite.py . --base-url http://127.0.0.1:4173/ --rerun-failed 1 | 0 | 89 passed, 0 failed, 0 flaky. Load average was 11 to 19 during the run; no timeout seen |
| rerun at 4badb13 | pnpm exec playwright test e2e/app-qa.spec.ts (HEAD 4badb13, e2e/ tree clean, run alone) | 0 | 14 passed, 0 failed in 1.6 m |
| README npm check | grep -nE '\bnpm (ci\|run\|test)\b\|\bnpx\b' README.md | 1 | no match: clean |
| TC-Q20 README lint | doc_audit.py --max-warnings 1 README.md | 0 | 0 errors, 1 warning, quoted: `README.md:120: warning: [heading-case] ... 'Deploy to GitHub Pages'`, the accepted false positive; 12 info |
| design-spec | git diff main -- .../design-spec.md | 0 | 0 removed lines; the erratum lines for DA-19, portraits, overlay, two keys, find list, DA-05 and 360 px present; doc_audit not rerun on it (no new warning check run) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | e2e/app-setup.spec.ts, 'TC-01: the roster loads at start and Setup is usable', full run at 131c17f |
| TC-02 | met | e2e/app-setup.spec.ts, the 'TC-02: ... shows role data is unavailable' cases and 'TC-02: a role with faction "village" stops the game with REGISTRY_FACTION_INVALID and its id', full run at 131c17f |
| TC-03 | met | e2e/app-setup.spec.ts, describe 'TC-03: Setup blocks an invalid list or clock' (201 names, duplicates, 41 code points, four clocks), full run at 131c17f |
| TC-04 | met | e2e/app-setup.spec.ts, 'TC-04: the credit names the roster as original and unofficial; no visible string calls a role official', full run at 131c17f |
| TC-05 | met | e2e/app-setup.spec.ts, 'TC-05: a reload forgets the session', full run at 131c17f |
| TC-06 | met | e2e/app-start.spec.ts, 'TC-06: paste to race in three host actions', full run at 131c17f |
| TC-07 | met | e2e/app-reveal.spec.ts, 'TC-07 a: the Reveal of 200 runners at 1920x1080' and 'TC-07 b: the reshuffle line shows only when the runners outnumber the roles', full run at 131c17f |
| TC-08 | met | e2e/app-reveal.spec.ts, describe 'TC-08: Find a name on the Reveal' (thu ha, Linh, Quang, typing case), full run at 131c17f |
| TC-09 | met | e2e/app-start.spec.ts, 'TC-09: the countdown counts 3, 2, 1 from the press, and a double press starts one countdown', full run at 131c17f |
| TC-10 | met | e2e/app-stop.spec.ts, 'TC-10: stop a race with no winner', full run at 131c17f |
| TC-11 | met | e2e/app-stop.spec.ts, 'TC-11: a finish beats an open stop dialog', full run at 131c17f |
| TC-12 | met | e2e/app-winner.spec.ts, 'TC-12: the winner screen after a finish, in English then Vietnamese', full run at 131c17f |
| TC-13 | met | e2e/app-cycles.spec.ts, 'TC-13: twenty Race again rounds, then New race from the celebration and from READY', full run at 131c17f; heap ratio 1.011 in attempt 1 |
| TC-14 | met | e2e/app-winner.spec.ts, 'TC-14: a debug seed replays the session across page loads', full run at 131c17f |
| TC-15 | met | e2e/app-language.spec.ts, 'TC-15: switch the language on every screen at 1280x720' and at 1920x1080, full run at 131c17f |
| TC-16 | met | src/app/shell.test.ts, pnpm exec vitest run exit 0 in attempt 1 at a1ca8c5 (a unit case, not a browser spec) |
| TC-17 | met | e2e/app-subpath.spec.ts, 'TC-17: no WebGL blocks the game with a panel on Setup', full run at 131c17f |
| TC-18 | met | e2e/app-subpath.spec.ts, 'TC-18: the build works from a project path', full run at 131c17f |
| TC-19 | met | e2e/app-setup.spec.ts, 'TC-19: a name that looks like markup stays text, and no name leaves the page', full run at 131c17f |
| TC-20 | met | e2e/app-cycles.spec.ts, 'TC-20: twenty stops in a row', full run at 131c17f; heap ratio 1.006 in attempt 1 |
| TC-21 | met | e2e/app-reveal.spec.ts, 'TC-21: character art is slow, then missing', full run at 131c17f |
| TC-22 | met | e2e/app-start.spec.ts, 'TC-22: reduced motion', full run at 131c17f |
| TC-23 | met | e2e/app-setup.spec.ts, 'TC-23: no fullscreen in this browser; the sound toggle only flips its state', full run at 131c17f |
| TC-24 | met | pnpm install --frozen-lockfile exit 0, git diff --exit-code pnpm-lock.yaml 0, no package-lock.json, packageManager pnpm@12.6.0, gap.test.ts 0, pnpm build 0, attempt 1 at a1ca8c5 |
| TC-Q01 | met | e2e/app-setup.spec.ts, 'an empty list says so; activating the disabled button announces the reason and does nothing', full run at 131c17f |
| TC-Q02 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q02b: clock bounds, leading zeros count as digits (G-08)', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q03 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q03: blanks, trim, NFC and case folding decide duplicates; An and Ân differ', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q04 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q04: 40 and 41 code points (emoji count once); 200 and 201 names', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q05 | met | e2e/app-setup.spec.ts, 'a 41-code-point name on line 4 is marked too long; more than 5 issues collapse', full run at 131c17f |
| TC-Q06 | met | e2e/app-stop.spec.ts, 'TC-10: stop a race with no winner' (notice shows, Dismiss hides it), full run at 131c17f |
| TC-Q07 | met | e2e/app-reveal.spec.ts, 'TC-07 b: the reshuffle line shows only when the runners outnumber the roles', full run at 131c17f |
| TC-Q08 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q08: Reveal sorts by the fold (đ read as d) and band counts sum to the runners', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q09 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q09: 30 matches list at most 10', rerun at 4badb13 (exit 0, 14 passed) |
| TC-Q10 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q10: the keyboard alone goes from paste to RACING', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q11 | met | e2e/app-stop.spec.ts, 'TC-10: stop a race with no winner' (no Stop race on the Reveal), full run at 131c17f |
| TC-Q12 | met | e2e/app-stop.spec.ts, 'TC-10: stop a race with no winner' (Escape, focus return, focus trap), full run at 131c17f |
| TC-Q13 | met | src/app/winner-text.test.ts, pnpm exec vitest run exit 0 in attempt 1 (a unit case) |
| TC-Q14 | met | grep for ability, Date.now, innerHTML and storage under src/app clean; src/app/seam.test.ts exit 0 in attempt 1 |
| TC-Q15 | met | pnpm typecheck exit 1 with TS2741 naming the deleted EN key race_again, file restored, attempt 1 |
| TC-Q16 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q16: a bad ?seed= is ignored with one warning; 0 and 4294967295 are used (same seed twice gives the same deal)', rerun at 4badb13 (exit 0, 14 passed) |
| TC-Q17 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q17: a 500 and a network failure both show role data unavailable', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q18 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q18: a reload returns to Vietnamese (G-05)', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q19 | met | grep createArena( finds one site src/app/shell.ts:185; git diff --exit-code main -- src/engine 0; package.json diff is the packageManager line only, attempt 1 |
| TC-Q20 | met | npm grep exit 1 (no match); TC-Q20 README lint doc_audit.py --max-warnings 1 README.md exit 0 with its one warning on 'Deploy to GitHub Pages' (agreed proof, DC1-01) |
| TC-Q21 | met | e2e/app-setup.spec.ts, 'TC-19: a name that looks like markup stays text, and no name leaves the page', full run at 131c17f |
| TC-Q22 | met | git diff main -- docs/discovery/werewolf-chase/design/design-spec.md shows 0 removed lines and every named erratum, this attempt |
| TC-Q23 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q23: the stage letterboxes at 1024x768 and 1920x1080 with no scrollbars', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q24 | n/a | manual: hidden tab during the countdown, not executed |
| TC-Q25 | met | e2e/app-setup.spec.ts, 'TC-23: no fullscreen in this browser; the sound toggle only flips its state', full run at 131c17f |
| TC-Q26 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q26 / TC-Q27: sound keeps its state; toggles sit top right on every screen, Stop race before them', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q27 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q26 / TC-Q27: sound keeps its state; toggles sit top right on every screen, Stop race before them', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q28 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q28: 200 ranked rows, the list scrolls, row 200 is out of view', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q29 | n/a | manual: V060 cannot be forced to win in the browser (G-10), not executed |
| TC-Q30 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q30: V065 reads "Blacksmith Apprentice" in English, role names carry their language', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |
| TC-Q31 | met | playwright.config.ts has pnpm build and pnpm exec vite preview and no npm or npx command, attempt 1 |
| TC-Q32 | met | 89 e2e passed at 131c17f including the arena specs; pnpm typecheck, pnpm test and pnpm build exit 0 in attempt 1 |
| TC-Q33 | met | e2e/app-qa.spec.ts, 'WI-03 TC-Q33: a whole session logs no error, sends no non-GET and no off-origin request', rerun at 4badb13 (exit 0, 14 passed) (exit 0, 14 passed) |

### Assumptions
- audit_project.py left out, as ruled.
- Unit and script checks from attempt 1 were not repeated: FE's G3 changes since then touched strings and focus, covered by the suite; if the gate wants them again it should say so.
- RV-QA-13 to 16 (S4) go to the follow-up list, untouched.

### Open questions
- None. Manual cases TC-Q24 and TC-Q29 stay unexecuted (n/a above).

### Handoff notes for next lane
- RV-QA-11: TC-Q09 asserts only that the list shows at most 10 options.
- RV-QA-12: TC-Q16 replays seeds 0 and 4294967295 and compares the dealt `.bands` text between two loads.
- Nothing outside e2e/app-qa.spec.ts changed; nothing was pushed. run-report/ and test-results/ are untracked.
