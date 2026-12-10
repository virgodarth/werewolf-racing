# RV fe slice 4 of 4: winner and styles (WI-20261204-03)

**Reviewed:** `src/app/screens/winner.ts`, `src/app/winner-text.ts`, `src/app/winner-text.test.ts`, `src/styles/app.css` at feat/WI-20261204-03 a1ca8c5 (worktree `/private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt`). **Skill:** nextjs-reviewer-agent (Vite plus plain DOM, so the Next.js, Server Action and RSC rules have nothing to match). **Tier:** trunk (the Brief rates it so). **Slice read:** approve with nits. No S1 or S2 finding.

Calls followed outside the slice, one per risk: `src/app/shell.ts` `sync()` (does Winner `show()` re-run on toggles?), `src/engine/game.ts` and `leaderboard.ts` (are `winner.atMs` and `rankings[].crossedAtMs` the same clock?), `src/engine/types.ts` `Ranking`, `src/app/strings.ts` `secondsText`, `src/styles/tokens.css` and `fonts.css` (the font stack), `e2e/app-winner.spec.ts` and `e2e/app-helpers.ts` `LONG_NAME`.

## Findings

| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S4-01 | S3-medium | `src/app/screens/winner.ts:62-73`, `:184` | 🟡 When Winner shows, focus goes to Race again (AC-FE-07 e). A screen-reader user then hears only "Race again, button". Nothing announces the winner's name or how the race was decided, and that is the point of this screen. The `section` has no accessible name, and no live region carries the result (WCAG 2.2 SC 4.1.3 and 2.4.6, design-spec Accessibility). | FE | Give `name` and `method` ids and set `again.setAttribute('aria-describedby', 'winner-name winner-method')`. The button then reads "Race again, button, Linh, First over the line after 47.2 s". Optionally also add `aria-labelledby` from `root` to the label and the name. Then add one line to TC-12: `toHaveAccessibleDescription(/…/)` on the Race again button. |
| RV-FE-S4-02 | S4-low | `src/app/screens/winner.ts:109-114`, `:181` | 🟢 Nit: `fitName()` measures synchronously on `show()`. The heading is the only text that uses Barlow Condensed 800 with Vietnamese glyphs (the brand and countdown are Latin, the label 700, cards 600). So the `vietnamese-800` subset is first requested at that moment, and the fit is measured partly on the `'Arial Narrow'` or `sans-serif` fallback. The cold-cache e2e (`LONG_NAME`, a fresh context) still passes at 64 px or more, so the visible effect is at most a heading smaller than it needs to be. With a fallback narrower than Barlow it could overflow after the swap. | FE | Refit once the face is ready: `void document.fonts.load('800 136px "Barlow Condensed"', name.textContent ?? '').then(() => { if (!root.hidden) fitName(); });` after the first `fitName()`. |
| RV-FE-S4-03 | S4-low | Brief AC-FE-07 (a) and TC-12 vs `src/app/strings.ts:59,122`, `e2e/app-winner.spec.ts:18` | 🟢 The Brief's AC-FE-07 (a) and TC-12 both quote "finished first in 47.2 s". The build and its test use "First over the line after 47.2 s" (`decided_finish`). The FE envelope says Virgo settled this. That is a claim this slice cannot check, and the Brief text was not amended. | DC (orchestrator to confirm the source of the decision) | Record the decision and its date in the design errata (AC-DC-02), or the handoff, and amend the AC-FE-07 (a) and TC-12 wording, so that QA does not read TC-12 as failed. |

Pre-existing: none in this slice (all four files are new).

## Break it (trunk)

The likeliest ways this slice fails in production, written before the second read:

| # | Attack | What I did to check it | Result |
|---|---|---|---|
| B1 | A toggle, art progress or a late callback re-runs Winner `show()`. That would burst the confetti again, restart the pose and pull focus off the language toggle (breaking AC-FE-09 b). | Read `shell.ts:58-70`: `show()` runs only when the wanted screen changes. On the same screen it calls `update()`, and Winner's `update()` only stores the snapshot (`winner.ts:187-189`). `preload`'s refresh only syncs on `reveal`. | held: show runs once for each entry into WINNER_CELEBRATION. |
| B2 | The placeholder image arrives after the role's own strip and overwrites the real art. Or Race again during a pending load draws the last winner's pose on the next screen. | Traced `animate()` (`winner.ts:117-150`). The placeholder applies only while `dataset.source === 'none'`. Every callback and RAF checks `mine === token`. `hide()` bumps `token` and cancels the RAF. | held: the role strip always wins, and a stale load or frame is dropped. |
| B3 | Under `prefers-reduced-motion` the pose never draws, or animates, when the role strip lands after the placeholder has stopped the loop. | Traced the loop. With `reduced` true, `f` is always 0. The loop stops once a source is drawn, and the role-strip callback schedules one more frame (`:148`). Two RAFs in flight both draw frame 0 and stop. CSS `@media (prefers-reduced-motion)` sets `.piece` to `animation: none`, so the confetti sits static. | held: frame 0 holds and the confetti is static (AC-FE-07 d). |
| B4 | The method line and ranking row 1 show different finish times (for example 47.2 against 47.1), because `winner.atMs` and `crossedAtMs` come from different clocks. | Read `engine/game.ts:121` (`atMs: stepsToMs(d.t)`) and `engine/leaderboard.ts:27` (`stepsToMs(crossedAt[l])`). Both use the same crossing step. `secondsText` formats both with `toFixed(1)`. | held: one source, one formatter. |
| B5 | A 40-code-point Vietnamese name takes 3 lines on a cold font cache (see S4-02). | Read `e2e/app-winner.spec.ts:52-62`. `LONG_NAME` is Vietnamese, each Playwright test runs in a fresh context with a cold HTTP cache, and the test asserts 64 px or more, 2 lines and no horizontal overflow at 1280x720 and 1920x1080 (the FE envelope reports it green in T-FE-13 run 3). | held on the tested fallback; residual risk logged as S4-02. |
| B6 | A WINNER_CELEBRATION snapshot without `winner` or `rankings`, or with a lane out of range, throws in `show()`. Then `current` stays null and the screen retries on every sync. | Read `winner.ts:172-177` and `winner-text.ts:25-36`: `?.`, `?? ''` and `?? []` guard every access. | held: renders an empty heading and list, no throw. |

## Acceptance criteria this slice bears on

| AC | Status | Evidence |
|---|---|---|
| AC-FE-07 (a) name fit to 2 lines, faction chip, role name, how it was decided (comma in VI, point in EN; timeout pick) | met (wording, see S4-03) | `winner.ts:108-114,175-177`; `winner-text.ts:25-29`; `winner-text.test.ts` asserts both languages and both methods; TC-12 and the 40-code-point case in `app-winner.spec.ts` |
| AC-FE-07 (b) victory strip 256 px, 8 frames, 2D canvas, `spriteUrl(roleId,'victory')`, else the tinted `placeholderUrl('victory')` | met | `winner.ts:9-12,28-40,117-150`; the placeholder shows at once while loading (Brief state table: "Victory pose from the placeholder at once"); TC-12 checks 256 px and the frame advancing; TC-21 (tinted pixels) per the FE envelope |
| AC-FE-07 (c) ordered list, top 10 in view, scrollable, a timeout pick first and tagged | met | `winner.ts:75-82,97-105`; `app.css:874-918` (rows of at least 50 px in a list of about 540 px); `winner-text.ts:30-36` keeps the engine order and tags `method === 'timeout'`; the unit test covers timeout; TC-12 asserts 10 or more in view and that the list scrolls |
| AC-FE-07 (d) one confetti burst; static under reduced motion; pose holds frame 0 | met | `winner.ts:152-166,123-134`; `app.css:793-809,935-944`; TC-22 per the FE envelope |
| AC-FE-07 (e) Race again focused | met | `winner.ts:184`; TC-12 `toBeFocused()`. AT announcement gap: S4-01 |
| AC-FE-09 (c) participant names carry `lang="vi"` (Winner part) | met | `winner.ts:65`, rank names through `nameEl`; TC-12 asserts the heading's `lang` |
| AC-FE-09 (e) no clipped or ellipsized text (Winner and CSS part) | met | `app.css` has no `text-overflow: ellipsis`. Names, roles and ranks use `overflow-wrap: anywhere`. The heading has `padding-block: 0.05em` for stacked marks. TC-15 is reported green in run 3 |
| AC-FE-13 participant data only through `textContent` or attributes | met (slice part) | `winner.ts:100,175` (`textContent`, `nameEl`); no `innerHTML` in the slice |

## Checks run

| Check | Command | Exit code | Result |
|---|---|---|---|
| unit test (one doubt: does the test assert behaviour?) | `pnpm exec vitest run src/app/winner-text.test.ts` in the worktree | 0 | 3 passed. The tests assert exact strings and rows, not mocks. |
| audit (copied from the FE envelope, no FE change since) | `python3 …/audit_project.py <worktree>` | 0 | 0 blocking, 0 should-fix (from `envelopes/FE-1.md`) |
| break-it: Winner `show()` re-runs on toggles or callbacks | read `src/app/shell.ts:58-70`, `winner.ts:168-201` | 0 | held: show only on a screen change, update only stores the snapshot |
| break-it: a stale or late image overwrites the role art or a later screen | traced `winner.ts:117-150` | 0 | held: the `token` guard and the `dataset.source === 'none'` guard |
| break-it: reduced motion loses or animates the pose | traced `winner.ts:123-148`, `app.css:935-944` | 0 | held: frame 0 drawn after each source arrives; confetti static |
| break-it: method time and row-1 time disagree | read `src/engine/game.ts:121`, `src/engine/leaderboard.ts:27`, `strings.ts:143-146` | 0 | held: same crossing step, same formatter |
| break-it: a 40-code-point Vietnamese name on a cold font cache | read `e2e/app-winner.spec.ts:52-62`, `e2e/app-helpers.ts:20`, `fonts.css`, `tokens.css:30` | 0 | held under test; residual risk as S4-02 |
| break-it: a malformed celebration snapshot throws in show | read `winner.ts:172-177`, `winner-text.ts:25-36` | 0 | held: optional chaining and defaults throughout |

Not done: I did not render the screen (the shared worktree has no build or server, by instruction). The colour contrast of `--color-accent-text` on `--color-surface` and of `--color-muted-on-plate` was not measured. The design spec itself was not read (outside the allowed context).
