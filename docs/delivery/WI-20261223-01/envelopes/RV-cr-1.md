## Stage return: WI-20261223-01/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-24T00:31:47Z

Scope: the FE/screens half (`review/fe-screens.diff`) at `feat/WI-20261223-01-int` head 630e340, plus the seam (`src/app/shell.ts` applyTheme and dressScreens, `src/styles/themes.ts` withoutParts). Tier: trunk (Brief §1). Overall: the wiring is small and correct when read and traced. Two AC proving commands exit 1 at the int head, both because of doc comments. One AC clause has no test, and the debug `?parts=` parser accepts inherited key names.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-1-01 | S2-high | src/app/screens/dress.ts:88 | [spec] Missing: the Brief's AC-FE-16 check `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` exits 1 at 630e340. The match is the doc comment "(never Math.random, NFR-88)". FE-2 records that grep as exit 0, but the comment came in a4763bb (T-FE-13), after that run, so the claim is stale. The code draws no randomness (flakes use `Math.imul`). Still, the AC's own check fails, so G3 and QA fail on it | Reword the comment without the token, e.g. "placed by a multiplicative hash of their index, no random source (NFR-88)". Re-run AC-FE-16's grep and record exit 0 with the commit | AC-FE-16, TC-09 |
| RV-cr-1-02 | S2-high | src/arena/decor.ts:104, src/arena/decor.ts:154 | [spec] Arena half, outside fe-screens.diff. Found by running AC-FE-02 (e)'s whole-`src` check, which FE-2 says this lane keeps true. At the int head `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` exits 1. The two matches are comments: "the Christmas Eve parts" (104) and "A generic Father Christmas" (154). FE-2's clean run was at 39e936b, before the arena branch was merged | FE/arena: reword both comments without the word, e.g. "the holiday-eve parts" and "a generic gift-bringer in a red suit". Re-run AC-FE-02's command on the int head. RV-fe for the arena half should confirm | AC-FE-02, TC-11 |
| RV-cr-1-03 | S3-medium | e2e/theme-screens.spec.ts:102, e2e/theme-screens.spec.ts:115, src/app/shell.test.ts:368 | [spec] Missing proof for two AC-FE-15 clauses. (1) "Reveal reads Normal's New race": the e2e case is titled "Reveal and Cancelled" but asserts only Cancelled. The unit case "the arena, Reveal and Cancelled keep Normal words" only compares `DRESSED` with a literal, so it still passes if `setLang` (shell.ts:438) sent worded strings to every screen. (2) "with wording off the three screens read as Normal": the case at :115 checks podium and setup, not results. Reading the code, it is right: Reveal never gets `setTheme`, and the non-dressed branch of shell.ts:438 passes `ctx.strings` | In the :102 case, stop on Reveal with `toReveal(page, names(12), 120)` and assert `screen(page, 'reveal').getByRole('button', { name: exact(strings.vi.new_race) })` is visible before going on to Cancelled. In the :115 case, click `final` and assert results' `race_again` and `new_race` read `strings.vi`. Rename the unit case to what it checks (the dressed list), or drop it | AC-FE-15, TC-09 |
| RV-cr-1-04 | S4-low | src/styles/themes.ts:151 | [quality] Seam. `withoutParts` filters with `k in theme.parts`, which is also true for inherited names. In a probe, `?parts=-toString` added an own `toString: false`, after which `String(parts)` throws TypeError. `-constructor` and `-__proto__` add a ninth key. That contradicts its doc line "anything else in the list is ignored". It is debug-only and never turns a part on (the probe kept 8 parts on). Nothing in `src` stringifies or iterates `parts` today, so the risk is low | `.filter((k): k is keyof PartSwitches => Object.hasOwn(theme.parts, k))`. Add `-toString` to the A-614 list in the `undress: ?parts=` e2e case, or a themes.test case | AC-FE-02, A-614 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/RV-cr-1.md | doc | this review envelope (for the OB lane) |
| /private/tmp/claude-502/s/131525403561/scratchpad/rvcr1/probe.ts | test | throwaway probe of `withoutParts` (copied themes.ts and scene.ts; the worktree was not touched) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| lane audit (from FE-2, not re-run) | `python3 …/nextjs-principal-agent/scripts/audit_project.py <worktree>` | 0 | 0 findings, as recorded by FE-2; there is no Next.js in this repo |
| AC-FE-16 grep at 630e340 | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` | 1 | matches dress.ts:88 (a comment): RV-cr-1-01 |
| AC-FE-02 (e) at 630e340 | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 1 | src/arena/decor.ts:104,154 (comments): RV-cr-1-02 |
| withoutParts probe | `node probe.ts` (scratch copy of themes.ts and scene.ts) | 0 | `-toString`, `-constructor` and `-__proto__` each add a ninth own key; `-toString` makes `String(parts)` throw; `+greeting` and `-nosuch` return the theme itself: RV-cr-1-04 |
| break-it: a language switch under Christmas reverts the 5 words on setup, podium or results through another setLang path | read shell.ts:432-439, every `setLang(` in src/app (toggles.ts:86, the screens, dom.ts) | 0 | held: shell.ts:438 is the only caller that reaches the screens; it sends `worded(ctx.strings, dressTheme, next)` to the DRESSED screens, and each screen's setLang re-dresses in the new language |
| break-it: picking Normal on setup with décor and greeting on leaves a stray element or a Christmas word (A-602, Normal hashes) | read dress.ts:131-144, shell.ts:460-466, setup.ts:326-336; e2e `undress` reads synchronously after the change event | 0 | held: `dress()` removes both test ids before adding anything; `dressScreens` runs setTheme, then setLang with `worded` = `ctx.strings` under Normal, in the same task |
| break-it: no arena (WebGL off, roster failed, or a pick before the roster loads) leaves the screens undressed or stale | read shell.ts:470, 520-528, 545-555 | 0 | held: applyTheme dresses before the `!arena` return; it runs at startApp before showBoot and again after createArena, and reads the current pick each time |
| break-it: a second race (Race again, New race, a stop) drops the greeting or décor on podium and results | read podium.ts:173-205, results.ts:54-87 | 0 | held: show() and render() rebuild only `steps`, `confetti`, `top` and `rest`; the h1 and the stage's décor child stay |
| break-it: seam: the arena gets a new theme copy on each pick under `?parts=`, and an identity-keyed cache goes stale or grows | read shell.ts:545-555, arena.ts:745-753, assets.ts:60-61, scenery-draw.ts:73-78 | 0 | held: the shell calls `arena.setTheme` and `setArtTheme` only when the id changes; both compare by id; the WeakMap parses each copy once, and the copy is collected after the next pick |
| break-it: the arena bar, Reveal or Cancelled show a Christmas word under Christmas | read shell.ts:438, 460-466; reveal.ts:53, cancelled.ts:31, arena.ts:49 | 0 | held: those screens never get setTheme, and setLang sends them `ctx.strings`; `arena.setStrings(ctx.strings)` is unchanged (the test gap is RV-cr-1-03) |
| break-it: app-helpers.ts now imports src modules into every Playwright worker, and a browser-only import crashes every spec at load | read app-helpers.ts:6-7, strings.ts:4, themes.ts:4 | 0 | held: strings.ts now imports `../arena/strings` (a table, no Phaser) and themes.ts imports only `./scene`; FE-2's 106-pass and 56-pass runs load the helpers |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/arena's T-FE-01. The screen-hash code in this diff (screen-hash.ts) captures until two in a row agree; record mode runs twice and compares; masks are named |
| AC-FE-02 | not met | clause (e) exits 1 at the int head on arena files (RV-cr-1-02); dress.ts and app.css are clean |
| AC-FE-11 | met | screen half: the `normal` case against the re-recorded `normal-screen-hashes.json`, as FE-2 recorded it (not re-run) |
| AC-FE-15 | met | `worded` and the routing are correct when read; the unit and e2e runs are recorded in FE-2. Two clauses lack proof (RV-cr-1-03, S3) |
| AC-FE-16 | not met | the proving grep exits 1 at 630e340 (RV-cr-1-01); the behaviour itself (one `<p lang>`, not live, removed at once, none under Normal) is in place |
| AC-FE-17 | met | one aria-hidden SVG layer in the header with pointer-events none and no animations; the on and off probe; FE-2's recorded run |
| AC-FE-18 | met | the podium on and off probe compares every box and computed style outside the décor and the greeting |
| AC-FE-19 | met | the results on and off probe; the scroll case with 200 names |
| AC-FE-20 | met | the layout, contrast (axe) and still cases, as FE-2 recorded them |
| AC-FE-21 | met | screen half: 12 gate PNGs (FE-2); the total of at least 30 is T-FE-16's |

### Assumptions
- No skill reference file was read: the prompt lists none, and this half has no Server Action, Route Handler, `next` dependency or package change, so the security reference's endpoint checks do not apply. No web lookup was needed: no dependency or API in fe-screens.diff called for one.
- The lane runs were not repeated (the prompt says not to). Exit codes and pass counts for e2e and unit runs are FE-2's.
- The design spec was not read (outside the allowed context), so the greeting line's font, size and placement (app.css) are taken as the P3-approved spec, as the CSS comment says. The gate screenshots Virgo approved cover VI and EN at the fixed 1280x720 stage.

### Open questions
- None

### Handoff notes for next lane
- FE/screens: fix RV-cr-1-01 (one comment) and RV-cr-1-03 (two assertions). FE/arena: fix RV-cr-1-02 (two comments). Then re-run AC-FE-02's and AC-FE-16's commands on the int head and record the commit.
- RV-fe (arena half): RV-cr-1-02 is in your files. Please confirm it so it is not counted twice.
- Read these yourself: `src/app/shell.ts:456-470` and `:545-555`. dressScreens runs on every pick and before the no-arena return, and it hands the arena a `withoutParts` copy. `e2e/app-helpers.ts:36-47`: `named()` accepts every theme's words, so the app-* specs no longer pin which word shows under which theme; theme-screens' `wording` cases do. `src/app/screens/dress.ts:131-144`: the only DOM writer for the greeting and the décor.
