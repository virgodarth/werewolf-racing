## Stage return: WI-20261223-01/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-24T04:09:14Z

Fix confirmation of RV-fe-2 at 4c2f8f9 on `feat/WI-20261223-01-int` (`git diff 43a265c..4c2f8f9`: 6 files, +20 −14). Tier: trunk. On IDs: the AC-FE-02 (e) fixture key is my **RV-fe-1-01** (still open in RV-fe-2). RV-fe-2-01 is the S4 load-timing note. RV-fe-1-01 is now closed: the AC's grep finds nothing at head, the fixture's values are unchanged, and the seam guard reads every file type under `src/`. BUDGET_DIST cannot change the product and leaves the standard budget run as it was. It does let a run measure the wrong folder, and an empty one would pass (RV-fe-3-01, S4). No S1 or S2 is open.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-3-01 | S4-low | e2e/journey-budget.spec.ts:41, e2e/audio-budget.spec.ts:13 | 🟢 [quality] BUDGET_DIST is read only by these two e2e specs, so it cannot reach the product, and unset it reads `dist`, the folder `playwright.config.ts` builds. Nothing ties the folder it names to the build that was served. Pointed at another build, such as a `LOCAL_DIST` merge-base build or a stale `dist-<port>`, the size checks measure that build. An `assets/` with no `.js` or `.css` sums to 0 B and passes. That zero-sum gap was already there at 8f6256a; the override makes the wrong folder easier to reach. The image and `data:image/` checks read git, so they are unaffected. | Assert at least one file of each kind (`head > 0`), and print the measured folder in the `AC-FE-13:` log line and the `gzip-*-bytes` annotation, so a report shows which build it measured. Optionally have the local config set BUDGET_DIST from its own port. | AC-FE-13, TC-07 |
| RV-fe-1-04 | S3-medium | e2e/theme-suite.spec.ts:156-165 | 🟡 [spec] Open, a follow-up by ruling (unchanged). The ≥ 90% denominator comes from the overlay's own `clearOfPanels`. | As in RV-fe-1 | AC-FE-14 b |
| RV-fe-1-05 | S4-low | src/arena/scenery-draw.ts:615 | 🟢 [quality] Open, a follow-up by ruling (unchanged). The big tree uses the arch's draw window. | As in RV-fe-1 | AC-FE-08 |
| RV-fe-1-08 | S4-low | src/arena/overlay.ts:835 | 🟢 [quality] Open, a follow-up by ruling (unchanged). The panel list is copied from `renderArches`. | As in RV-fe-1 | AC-FE-07 |
| RV-fe-2-01 | S4-low | e2e/app-helpers.ts:68 (pre-existing), e2e/theme-suite.spec.ts:190 | 🟢 [quality] Open, optional (unchanged). Race waits use a wall-clock timeout, so under heavy contention they can fail falsely, never pass falsely. | As in RV-fe-2 | AC-FE-14 c, AC-FE-16, AC-FE-20 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| a39f634, 4d7d334, 4c2f8f9 | commit | fix round 2 on feat/WI-20261223-01-int; worktree agent-a32dfa3368d3b683f, read only, clean tree after my runs |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/RV-fe-3.md | doc | this review |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py | `python3 …/nextjs-reviewer-agent/scripts/audit_project.py <worktree>` at 4c2f8f9 (re-run: tests and specs changed after FE-1.a4's 43a265c run) | 0 | 0 findings; floors.json 43 days old |
| AC-FE-02 (e) | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` at 4c2f8f9, clean tree | 0 | the grep prints nothing; RV-fe-1-01 is closed |
| affected unit tests | `pnpm exec vitest run src/app/seam.test.ts src/arena/decor.test.ts` at 4c2f8f9 | 0 | 2 files, 60 tests passed |
| typecheck | `pnpm typecheck` at 4c2f8f9 | 0 | clean |
| fixture values unchanged by the rename | Python: `git show 43a265c:src/arena/v12-scenery.fixture.json` compared with head's (`christmas` vs `themed`, `normal`, `ref`) | 0 | equal, so the 14/14 recomputation from 8f6256a in RV-fe-2 still holds |
| frame-rate report at head | `git diff --stat 4d7d334 4c2f8f9` | 0 | only the report changes after 4d7d334, so the measurement (median 120.5, 1% low ≥ 96.2 fps) is of head's code |
| break-it: BUDGET_DIST changes what ships | `git grep -n BUDGET_DIST`; read playwright.config.ts webServer and vite.config.ts | 0 | held: 2 references, both in e2e specs read by Node in the Playwright runner; nothing under src/, and nothing in vite or the Playwright config reads it |
| break-it: BUDGET_DIST weakens the standard budget run | read journey-budget.spec.ts:25-50, audio-budget.spec.ts:13-67, playwright.config.ts:25-31 | 0 | held: unset, the specs read `dist`, which the standard webServer just built with `pnpm build`. A missing folder, manifest or music folder throws and fails the test. The image and data:image checks read git. The residual misuse path is RV-fe-3-01 |
| break-it: the widened seam guard misses a file type the AC's grep reads | `git ls-files src`, grouped by extension; read seam.test.ts:5-8 and 110-117 | 0 | held: src/ tracks only .ts (150), .json (2) and .css (4), and the guard reads all three. It skips `/test-support/` paths, which the AC's pathspec does not, but none names the theme today (the AC grep is empty) |

### Acceptance criteria status
None

### Assumptions
- As asked, I ran no Playwright. The budget specs' behaviour is from reading the code, not from a run.
- I took the frame-rate figures from the committed report; I did not measure them myself.

### Open questions
- None

### Handoff notes for next lane
- RV-fe for this half: PASS. Five items stay open as follow-ups by ruling or as optional: RV-fe-1-04 (S3); RV-fe-1-05, RV-fe-1-08, RV-fe-2-01 and RV-fe-3-01 (S4).
- When the launch check L2 or AC-FE-13 is run through the local config, set `BUDGET_DIST=dist-<port>` to the folder that config built, or the specs measure whatever is in `dist`.
