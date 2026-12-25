## Stage return: WI-20261223-01/RV attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-24T02:07:53Z

Fix confirmation of RV-fe-1 at 43a265c on `feat/WI-20261223-01-int` (`review/fix1.diff`, 14 files; f07fc23 before it is README only). Tier: trunk. Four of my findings are closed: RV-fe-1-02, -03, -06 and -07. RV-fe-1-01 is not closed. The decor.ts comments were fixed, but the fix added a new fixture under `src/` with a `"christmas"` key, so AC-FE-02 (e)'s check still exits 1 at head. FE-1.a4 reports "the grep is empty". That is most likely because the fixture was still untracked when the grep ran, and `git grep` searches only tracked files. The fix introduced no other problem. RV-fe-1-04, -05 and -08 stay open as follow-ups by ruling.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S2-high | src/arena/v12-scenery.fixture.json:35 | 🔴 [spec] Still open, and moved to a new file. The decor.ts comments are fixed (decor.ts:104, :154). The new v12 fixture, though, is under `src/` and has the key `"christmas"`, and the AC's pathspec excludes only `*.test.ts`. So `git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts'` prints `src/arena/v12-scenery.fixture.json`, and AC-FE-02's `test -z` exits 1 at 43a265c (clean tree). The new seam guard (seam.test.ts:108) globs only `/src/**/*.ts`, so it passes while the AC check fails. | Either rename the key to one the grep can't match (e.g. `themed`) in the fixture and in decor.test.ts:269, 391, 441, 450 and 454, or move the fixture beside the item's other records (`docs/delivery/WI-20261223-01/`, imported the way themes.test.ts imports `suite-gate.md`). Re-run AC-FE-02's full command after committing: `git grep` does not see untracked files. | AC-FE-02, TC-11 |
| RV-fe-1-04 | S3-medium | e2e/theme-suite.spec.ts:156-165 | 🟡 [spec] Open, a follow-up by ruling. The ≥ 90% denominator still comes from the overlay's own `clearOfPanels`. | As in RV-fe-1 | AC-FE-14 b |
| RV-fe-1-05 | S4-low | src/arena/scenery-draw.ts:615 | 🟢 [quality] Open, a follow-up by ruling. The big tree still uses the arch's draw window. | As in RV-fe-1 | AC-FE-08 |
| RV-fe-1-08 | S4-low | src/arena/overlay.ts:835 | 🟢 [quality] Open, a follow-up by ruling. The panel list is still copied from `renderArches`. | As in RV-fe-1 | AC-FE-07 |
| RV-fe-2-01 | S4-low | e2e/app-helpers.ts:68 (pre-existing), e2e/theme-suite.spec.ts:190 | 🟢 [quality] The coordinator asked about the load failures. Per FE-1.a4, the 5 failures were theme-screens cases (`undress: under Normal`, `layout`), not theme-suite, and all failed the same way: "the race stayed in Racing past 60 s, with 0:17 still on the clock". The cause is `raceToPodium`'s 60 s wall-clock default for a 30 s race. That default is the same at 8f6256a, so it predates this item, and the new `app-panels` case has the same exposure (60 s to reach FinalStretch at :190, 120 s budget). I judge this a timing weakness that is not a defect and is not worth blocking on. Under contention (load average 16, two full suites in one worktree) the race runs slower than wall time and the wait runs out. It can only make a test fail falsely: no assertion passes because of it. | Optional: derive race waits from the race clock (for example 3 × clock + 30 s) in `raceToPodium` and `app-panels`, or run e2e suites one at a time on a machine (workers stay as configured). | AC-FE-14 c, AC-FE-16, AC-FE-20 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-01/review/fix1.diff | diff | the fix reviewed, read once |
| 43a265c | commit | fix head; worktree agent-a32dfa3368d3b683f, read only, tree clean after my runs |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/RV-fe-2.md | doc | this review |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py | copied from FE-1.a4 (run at 43a265c; no FE change after it) | 0 | 0 findings; floors.json 43 days old |
| affected unit tests | `pnpm exec vitest run src/arena/decor.test.ts src/app/seam.test.ts src/styles/themes.test.ts src/app/shell.test.ts src/arena/overlay-greeting.test.ts src/arena/scenery-draw.test.ts` at 43a265c | 0 | 6 files, 113 tests passed |
| typecheck | `pnpm typecheck` at 43a265c | 0 | clean (`Object.hasOwn`, `stringsFor` types) |
| AC-FE-02 (e) | `git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts'` at 43a265c, clean tree | 1 | prints src/arena/v12-scenery.fixture.json, so AC-FE-02 fails; RV-fe-1-01 stays open |
| fix-check RV-fe-1-02 | read theme-suite.spec.ts:180-227, overlay.ts:820-835 | 0 | closed: the case now asserts the premise (`under > 0`, a chip box from its transform meets the DOM rect of `final-stretch`) and the outcome (no such chip shown); the panel rect is read independently of the overlay |
| fix-check RV-fe-1-03 | `git archive 8f6256a src package.json tsconfig.json vite.config.ts` into the scratchpad with the worktree's node_modules; a throwaway vitest with the same recorder, key and FNV-1a over Normal and v12 Christmas forced on, 7 views | 0 | closed: 14 of 14 views equal the committed fixture, so it is a true 8f6256a record and not a copy of head. The "all on minus one" tests compare two different configurations and can disagree with the code |
| fix-check RV-fe-1-06, RV-fe-1-07 | read themes.ts:129-130, :152; themes.test.ts new cases | 0 | closed: `Object.hasOwn`, plus cases for `-toString`, `-__proto__`, `-constructor` and `-hasOwnProperty`; the comment now names the closed gate and the kill-switch rule |
| break-it: the overlay change that clears a chip not placed shows a chip at (0, 0), or writes to the DOM every frame under Normal | read overlay.ts:820-850 | 0 | held: an unplaced chip is hidden before its transform is cleared. A placed chip gets its transform in the same task before any paint. Under Normal the chips are detached and the `hidden && !transform` guard skips every write |
| break-it: the v12 fixture was recorded at head, so RV-fe-1-03's tests still cannot disagree with the code | recomputed from 8f6256a sources (fix-check row above) | 0 | held: an independent recomputation from 8f6256a matches all 14 hashes, and the test plants an extra call to show the hash catches it |
| break-it: `stringsFor` changes which screens get worded strings (the shell seam) | read shell.ts:57-62, :437-440, :460-467; shell.test.ts:367-382 | 0 | held: the same mapping as before (`worded` for setup, podium and results, `s` itself for the other 5), and both language paths now use it. The unit test covers all 8 screens in VI and EN |
| break-it: `Object.hasOwn` fails on an older browser at page load | read themes.ts:150-155 | 0 | held: the `hasOwn` filter runs only on `?parts=` entries that start with "-", so a normal load never calls it; typecheck is clean |

### Acceptance criteria status
None

### Assumptions
- I took the load-failure facts from FE-1.a4's Checks run rows (a claim, not re-run). The coordinator's note said theme-suite, but FE-1.a4 names theme-screens cases; I judged the latter.
- I did not re-run the e2e suites (app-panels, theme-screens). The coordinator reports they pass when run alone.
- The scratch copy for the provenance check is in /private/tmp/claude-502/s/131525403561/scratchpad/v12. Nothing was written to the repository or the worktree.

### Open questions
- None

### Handoff notes for next lane
- FE/arena: close RV-fe-1-01 by renaming the fixture key or moving the file, commit, then re-run AC-FE-02's full command on the committed tree. Everything else in this half is ready.
- Read these yourself: src/arena/overlay.ts:820-850 (the clearing of unplaced chips and the hide rule) and src/arena/decor.test.ts:265-310 and 440-470 (the v12 record and the per-part removal tests: they are now the proof for the kill switch).
