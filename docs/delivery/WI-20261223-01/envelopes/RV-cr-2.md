## Stage return: WI-20261223-01/RV attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-24T02:05:32Z

Scope: fix confirmation of RV-cr-1-01 to -04 at 43a265c on `feat/WI-20261223-01-int` (`review/fix1.diff`), plus a check for new problems in the screens half and at the seam. RV-cr-1-01, -03 and -04 are closed. RV-cr-1-02's two decor.ts comments are fixed, but AC-FE-02 (e)'s command still exits 1. The cause is now a new test fixture that the fix itself added (RV-cr-2-01). Nothing new is wrong in the screens half.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-2-01 | S2-high | src/arena/v12-scenery.fixture.json:35 | [spec] New in 43a265c, in the arena half (it came with the RV-fe-1-03 fix). The Brief's AC-FE-02 (e) command `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` still exits 1. The only match now is the fixture's view key `"christmas": {`. The new unit guard (seam.test.ts:108-113) reads only `/src/**/*.ts` through `import.meta.glob`, so it passes while the Brief's `git grep` over all of `src` fails. G3 and QA run the Brief's command | Rename the view key, e.g. to `"themed"`, in the fixture and in its four reads in src/arena/decor.test.ts (391, 441, 450, 454: `V12.views.christmas` to `V12.views.themed`). Widen the seam guard's glob to the file types the Brief's grep sees (at least `.json` and `.css`) so the unit test and the AC agree. Re-run AC-FE-02's command on the int head and record the commit | AC-FE-02, TC-11 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/RV-cr-2.md | doc | this review envelope (for the OB lane) |
| 43a265c | commit | the fix reviewed (fix1.diff) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| RV-cr-1-01: AC-FE-16 grep at 43a265c | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` | 0 | closed: dress.ts:88 now reads "no random source"; seam.test.ts adds the same guard for decor.ts and dress.ts |
| RV-cr-1-02: AC-FE-02 (e) at 43a265c | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 1 | decor.ts:104 and :154 are fixed and no longer match; the only match is src/arena/v12-scenery.fixture.json, new in this fix: RV-cr-2-01 |
| RV-cr-1-03 and RV-cr-1-04: focused unit tests | `pnpm exec vitest run src/app/shell.test.ts src/styles/themes.test.ts src/app/seam.test.ts` | 0 | 59 passed. RV-cr-1-03 closed: `stringsFor` (shell.ts:61) is now the one routing rule at both call sites (shell.ts:440, :466), and shell.test.ts:370 checks all 8 screens in VI and EN. theme-screens.spec.ts:105 asserts Reveal's own New race, and :128 asserts results under `-wording`. RV-cr-1-04 closed: `Object.hasOwn` (themes.ts:152), and themes.test.ts:81 covers `-toString`, `-__proto__`, `-constructor` and `-hasOwnProperty` |
| typecheck at 43a265c | `pnpm typecheck` | 0 | clean, including the `[ScreenName, Screen][]` cast at shell.ts:440; the worktree is unchanged afterwards (git status empty) |
| break-it: `stringsFor` changes what a screen gets on a language switch or a pick, compared with attempt 1 | read shell.ts:57-61, :440, :460-467; unit run above | 0 | held: dressed screens get `worded(s, theme, lang)` and every other screen gets `s` itself, the same as the inline ternary it replaces; dressScreens passes names from DRESSED only, so it still sends worded strings |
| break-it: `Object.hasOwn` drops a real part or fails in the target browsers | read themes.ts:150-155, tsconfig.json (target and lib ES2022), tunes.ts:31 | 0 | held: `parts` is a plain literal with 8 own keys, so every real `-<key>` still passes the filter (the shell.test `-wording` case passes); the codebase already uses `Object.hasOwn` with an ES2022 lib |
| break-it: the new Reveal step in the wording case changes the path, so the case no longer reaches Cancelled | read theme-screens.spec.ts:102-118, app-helpers.ts toReveal and toReady | 0 | held: `toReveal`, then `toLineButton`, then `flowIs('Ready')` is exactly `toReady`'s body, so the start, stop and Cancelled steps are unchanged; the Reveal assertions fail if worded strings reach Reveal |
| break-it: the results step added under `?parts=-wording` matches a reworded name | read theme-screens.spec.ts:120-139, themes.ts WordKey | 0 | held: `final` is not a WordKey, so the exact `final` match holds under any wording; the new `/Giáng Sinh/` count of 0 fails if Christmas words leak into results |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | not met | clause (e) exits 1 at 43a265c on src/arena/v12-scenery.fixture.json (RV-cr-2-01); the screens-half files are clean |
| AC-FE-11 | met | the fix did not change the screen half; FE-2's recorded run stands |
| AC-FE-15 | met | unit run above (stringsFor over the 8 screens); the e2e Reveal and results assertions were read but not run by me |
| AC-FE-16 | met | its grep exits 0 at 43a265c; the seam guard covers it in `pnpm test` |
| AC-FE-17 | met | not touched by the fix |
| AC-FE-18 | met | not touched by the fix |
| AC-FE-19 | met | not touched by the fix |
| AC-FE-20 | met | not touched by the fix |
| AC-FE-21 | met | screen half; not touched by the fix |

### Assumptions
- I did not run the changed e2e cases (`theme-screens.spec.ts` wording cases), because that needs a build; their passes are the lane's to record. I read them, and each new assertion can fail.
- The arena-half changes in 43a265c (overlay.ts, theme-suite.spec.ts, decor.test.ts, the frame-rate report, README) are RV-fe's to confirm. I looked at them only to trace AC-FE-02 (e).

### Open questions
- None

### Handoff notes for next lane
- FE/arena: fix RV-cr-2-01 (rename one key in the fixture and its four reads in decor.test.ts, and widen the seam guard), then re-run AC-FE-02's command on the int head. The screens half needs no further change from this review.
- RV-fe (arena half): RV-cr-2-01 comes from your RV-fe-1-03 fix. Please confirm it so it is not counted twice.
