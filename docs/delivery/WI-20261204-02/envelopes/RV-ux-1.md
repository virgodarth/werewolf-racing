## Stage return: WI-20261204-02/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-09T10:38Z

Scope: the UI files of `review/ux.diff` at 3da12d7 (`src/arena/overlay.ts`, `strings.ts`, `src/styles/{arena,tokens,fonts}.css`, the stage and strip drawing in `arena.ts`, `arena.html`), read against `design/design-spec.md` v2 "3 Arena" and Brief AC-FE-08, 11, 12, 13. Job of the screen: the room watches 200 runners, sees the leaders as characters, and the host finds a name.

**Not rendered by me.** The review worktree has no `node_modules`, so I did not start the app, tab through it or run axe. Visual checks come from the lane's own production-build screenshots (`evidence/fe/`: arena-stage-loading-countdown, arena-stage-success-vi, arena-stage-success-finish, find-success-cut, find-success-many, find-error-not-found), marked "seen, not rendered by RV". Contrast is computed from the token values by the WCAG formula. Screen-reader behaviour is inferred from code, not heard.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-01 | S2-high | `src/styles/arena.css:341` (`.ar-find-live:empty { display: none }`), `src/arena/overlay.ts:61,97,198` | [Owner FE] WCAG 4.1.3. The find status region (`aria-live="polite"`) is `display:none` whenever it is empty, and `say()` fills it in the same task that makes it visible. A live region that enters the accessibility tree together with its text is commonly not announced (it must exist before the text changes). This region is the only place the "not found", "k match" and "found, rank r" results are given in text, so a screen-reader host who types a name gets no result. `e2e/arena-find.spec.ts:35,54,70` assert the attribute and the text only, so they cannot see this. AC-FE-11 c ("announced in a polite live region") is not proven. Unverified with a screen reader; the pattern is a known failure | Delete the `.ar-find-live:empty` rule. An empty block has zero height, stays in the tree, and the region keeps its plate background only when it has text. Add one e2e assertion that the node is rendered while empty (`toBeAttached` plus computed `display !== 'none'`) | AC-FE-11 c, TC for find |
| RV-UX-02 | S3-medium | `src/arena/arena.ts` draw loop (no rank chip); design-spec "Camera rules", DA-05 | [Owner FE] Direction fidelity. The spec puts a rank chip (signal fill, 2 px plate ring) above each drawn head, lifting 22 px when two overlap. Nothing draws it: in `arena-stage-success-vi.png` the ten characters carry no rank above them, so a spectator cannot tie a character to its caption plate except by position order. No AC names the chip, but the Brief says the spec is binding (section 8) and does not supersede DA-05 | Draw the chip in the Phaser scene from `plan.drawn` (rank from `ranked`), with the 22 px lift for farther-row overlaps, or have Virgo drop DA-05 in writing | AC-FE-04 (not named), spec DA-05 |
| RV-UX-03 | S3-medium | design-spec "3 Arena" Loading state; `arena-stage-loading-countdown.png` | [Owner ask strategist] Required state with no owner. The spec's Arena loading state has a 3-2-1 overlay in 160 px digits and "Stop race offered". The Brief's section 8 row drops the overlay, and no WI lists it (WI-03 owns Stop race, WI-05 effects). The built countdown shows a static "1:00", the status "Chuẩn bị" and idle characters | See open question 1 | AC-FE-08 a (status) |
| RV-UX-04 | S3-medium | `src/arena/overlay.ts:90-97` | [Owner FE] WCAG 4.1.2. The combobox pattern is incomplete: the `listbox` has no accessible name (axe `aria-input-field-name` fires when it is shown), and the input lacks `aria-autocomplete="list"`. The listbox opens above the field and covers caption plate 2 (`find-success-many.png`), where the spec says "under the field" | `findList.setAttribute('aria-label', s.find_label)` (set in `applyStatic`, so it follows the language) and `aria-autocomplete="list"` on the input | AC-FE-11 c |
| RV-UX-05 | S3-medium | `src/arena/overlay.ts:325-329`, `.ar-fac` | [Owner FE] WCAG 1.1.1 / 1.4.1 with E-04 ("faction symbol and name beside every faction colour"). The faction is given only by a symbol in a coloured chip plus `title` on a `span`. `title` is not reached by keyboard or touch and the span has no role, so the faction has no text for a screen reader. The symbol itself passes: ink on chip is 8.2:1, 5.58:1, 4.96:1 and 5.17:1 | Put the faction name in a visually hidden text node inside `.ar-fac` (keep the symbol `aria-hidden`), and drop `title` | AC-FE-08 b, E-04 |
| RV-UX-06 | S3-medium | `src/styles/arena.css:239` (`.ar-ends`) and `:344` (`.ar-pin`), both `top: 676px` | [Owner FE] The spec says the legend sits at a fixed place "so labels never collide". The pin label is drawn on the same row as "Xuất phát" and "Đích": in `find-success-cut.png` the label covers "Xuất phát" (only the "X" remains), and in `arena-stage-success-finish.png` the camera bracket's lower edge touches "Đích". FE5-03 logged this as S4, but the pin is the spec's signature element and the found name is the thing the host just asked for | Move `.ar-ends` to `top: 700px` on the legend's row (the legend is at the right, the ends are left and right of the strip, so check the right end against the legend), or move the pin label above the strip (`top: 604px`), and widen the check in `arena-overlay.spec.ts` to cover the pinned state | AC-FE-05 c, AC-FE-08 |
| RV-UX-07 | S3-medium | `src/arena/overlay.ts:312,346` (`fitListName`) | [Owner FE] Fit is measured once, when the board is built, against whatever font is current. Webfonts are `swap`ped in, so the first measure can run on the fallback metrics and the later swap leaves a `nowrap` name wider than its 244 px cell with nothing to re-run the fit (the board rebuilds only when the order changes, which in the countdown is never). The e2e passes because `arena-overlay.spec.ts:65` awaits `document.fonts.ready` before measuring. Not reproduced; R-010 (Should) | In `Overlay`, re-run the fit for every `.ar-row-name` on `document.fonts.onloadingdone` (and once after `document.fonts.ready`), and make the unfitted state safe with `overflow-wrap:anywhere` as a base so a late swap wraps instead of spilling | AC-FE-08 c, R-010 |
| RV-UX-08 | S4-low | `src/arena/overlay.ts:40`, `strings.test.ts` | [Owner FE] The clock reads "0:42"; the spec (E-14) writes "Còn lại 00:42". AC-FE-08 a does not say which, so this is drift only | Pad the minutes to two digits and update `clockText` and its test, or amend the spec | spec E-14 |
| RV-UX-09 | S4-low | `src/arena/overlay.ts:86` (`.ar-board` aside, `.ar-rail` section), `:142-151` | [Owner FE] Polish: the leaderboard `aside` and caption rail `section` have no accessible name, so they are not useful landmarks; the status chip changes (Chuẩn bị, Đang đua, Đã về đích) are not announced; while Find is disabled in the countdown the field is read-only with no stated reason | `aria-labelledby` on both (heading already exists for the board; `aria-label` on the rail); optional `aria-describedby` on the disabled field pointing at a short reason | 4.1.3 |
| RV-UX-10 | S4-low | `src/styles/arena.css:333` (`.ar-find-live`), `overlay.ts:88` | [Owner FE] The find input has no `maxlength`. A query of about 80 characters or more wraps the live line to a second line at stage y 696, which runs past y 720 and is clipped (R-010, Should). A valid name is at most 40 code points | `maxlength="40"` on the input, or `bottom: 4px` instead of `top: 696px` | R-010 |
| RV-UX-11 | S4-low | `src/arena/arena.ts:fit()` and the spec's DA-01 | [Owner FE, WI-05 for the fix] Pre-existing design decision, not a defect of this change: the stage scales to the window, so browser zoom to 200% shrinks the stage instead of enlarging text (1.4.4), and there is no 320 px reflow (1.4.10). Brief A-112 defers the reflow to WI-05 | Record it in WI-05's list so the 360 px work covers both | 1.4.4, 1.4.10 |

Checked and fine (no finding): text contrast (muted on plate 8.99:1, white on plate 15.07:1, white on plate-2 11.24:1, plate on signal 10.44:1, input ink on white 15.27:1, disabled text 8.86:1); density bars on plate 4.7:1; the 44 px Find and Follow targets; the 30 px list options; the 3 px yellow focus outline (10.44:1 on plate) offset 2 px; DOM order matching visual order; a persistent visible label on the field; `aria-pressed` on Follow leader; `lang` on the overlay root and on every participant name; Vietnamese stacked diacritics in Barlow Condensed and Be Vietnam Pro at 1080p (seen in the screenshots, two-line names in the rail and the board); radius hierarchy of 7, 12 and 14 px; no gradient, glow or emoji tells; reduced motion (frame 0 and cuts, no CSS animation to disable); R-002 (no string calls a role official; `strings.test.ts` checks it).

### Direction fidelity (spec "3 Arena" against the build)
| Plan element | Present? | Evidence |
|---|---|---|
| Top bar: brand plate, "Còn lại" + clock digits, status chip, empty controls slot | Yes (clock is m:ss, RV-UX-08) | arena-stage-success-vi.png; overlay.ts |
| Stage: sky, field, road, up to 10 characters in four depth rows, 0.75x others | Yes | success-vi.png |
| Leaderboard panel 304 px, top 10, 15 to 13 px then wrap | Yes | loading-countdown.png (two-line names) |
| Cut notice top left during a cut | Yes | find-success-cut.png |
| Caption rail 5 x 2, rank chip, faction symbol, name on at most 2 lines | Yes (faction name only in `title`, RV-UX-05) | success-vi.png |
| Rank chip above each head | **No** (RV-UX-02) | success-vi.png |
| 3-2-1 overlay in 160 px digits in the countdown | **No** (RV-UX-03) | loading-countdown.png |
| Course strip: density bars, top-10 dots, camera bracket | Yes | success-finish.png |
| Pin and label, flipped near the finish; fixed legend | Pin yes; collides with the end labels (RV-UX-06) | find-success-cut.png |
| Find with live result, list of up to 10, Escape clears; Follow leader toggle | Yes (live region RV-UX-01, list name RV-UX-04) | find-success-many.png, find-error-not-found.png |
| Find and Follow disabled in countdown and finished (dashed, `aria-disabled`) | Yes | loading-countdown.png, success-finish.png |
| Stop race, guarded dialog | Out of scope (WI-03) | Brief section 2 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `evidence/fe/*.png` (six named above) | screenshot | The lane's own, seen by RV, not re-rendered |
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-02-20261209T0502/RV-ux-1.md` | envelope | This file |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Contrast of every token pair used by overlay text and chips | python3 WCAG 2.2 relative luminance over `tokens.css` values | 0 | Text pairs all at or above 4.96:1; faction chips against plate-2 are 2.01:1 and 2.27:1 for werewolf and independent, but the chip border carries no information (the symbol does, at 4.96:1 or more), so no finding |
| Spec and AC compare | read of `ux.diff`, `design-spec.md`, Brief AC-FE-08, 11, 12, 13 | n/a | Findings above |
| App render, keyboard walk, axe, screen reader | not run | n/a | not rendered: no `node_modules` in the review worktree, and the task said not to switch branches in the shared checkout |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-08 a, b, c, d, e | met on the UI side | Contrast computed; names, `lang` and strings read from the code; rail and board seen in screenshots. Open: RV-UX-05, 07 (R-010) |
| AC-FE-11 a, b, d, e | met | Overlay code and screenshots |
| AC-FE-11 c | not proven | RV-UX-01 (announcement), RV-UX-04 (list semantics) |
| AC-FE-12 e, AC-FE-13 | met on the UI side | `frameAt` returns frame 0 under reduced motion; `setStrings` re-renders in place |
| Spec, not in an AC | partial | RV-UX-02, 03, 06 |

### Assumptions
- A live region that is `display:none` while empty is not reliably announced when it is filled (RV-UX-01); I did not test it with VoiceOver or NVDA.
- The lane's screenshots show the committed build at 3da12d7; I did not diff them against the code.

### Open questions
1. RV-UX-03: who builds the 3-2-1 countdown overlay (160 px digits, status "Chuẩn bị", spec "3 Arena" Loading)? It is HTML over the arena; the engine already holds START_COUNTDOWN. Options: WI-02 (add it to `overlay.ts`), WI-03 (mounts it in `controlsSlot`'s sibling), or WI-05 with the effects. The Brief's section 8 drops it without saying why.
2. RV-UX-02: keep the rank chip above heads (DA-05), or drop it now that the caption rail shows rank and the camera is a ten-runner pack? Virgo decides; the spec says keep.

### Handoff notes for next lane
- One S2 (RV-UX-01) blocks G3; the fix is one deleted CSS rule and one e2e assertion. RV-UX-04 and 05 are in the same file and can go in the same change.
- QA's draft `qa/specs/arena-overlay.spec.ts` imports `@axe-core/playwright`, which is not in `package.json`; an axe pass over the pinned and listbox-open states would settle RV-UX-04.
- RV-UX-06 and FE5-03 are the same defect; close them together.
