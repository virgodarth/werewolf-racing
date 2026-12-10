# UX slice review b of 2: WI-20261204-03 (countdown, Stop race and dialog, toggles in controlsSlot, Winner)

Head a1ca8c5, built and served with `vite preview` on port 4312 (stopped). Chrome via Playwright at 1280x720 and 1920x1080, VI and EN, with and without `prefers-reduced-motion`, seed 7, 40 runners, clock 22 to 24 s, one 40-code-point name. Screenshots: `slices/ux-sb/` (26 files). Verdict for this slice: FAIL (one S2).

## Findings

| ID | Severity | Screen and state | Finding | Owner | Fix |
|---|---|---|---|---|---|
| RV-UX-Sb-01 | S2 | Winner, final rankings list focused by keyboard (`src/styles/app.css` `.on-dark :focus-visible`, `src/app/screens/winner.ts` `list.tabIndex = 0`) | The scrollable rankings list is a tab stop on a white card inside `.on-dark`, so its 3 px focus ring is `focus-dark` #FFD23F on white: about 1.4:1, against the 3:1 the spec's own Tokens row gives for focus-light on surface and WCAG 1.4.11 / 2.4.7 require. Measured: outline rgb(255,210,63) 3px; screenshot `winner-ranklist-focus-1280-vi.png` shows the pale ring. This is the only keyboard route to ranks 11 to 200 (AC-FE-07 c). | FE | Add `.rankings :focus-visible { outline-color: var(--color-focus-light); }` (#C8401C, 4.99:1 on surface). |
| RV-UX-Sb-02 | S3 | Winner, screen-reader entry | On entering WINNER_CELEBRATION focus moves to "Đua lại" (as the spec says) but nothing announces the winner: no live region, and the h1 is not the focus target, so a screen-reader user hears only the button name. The result is the point of the screen (SC 4.1.3). | FE | Put the name, role and method line in a polite `role="status"` region updated on show, or give `h1` `tabindex=-1` and `aria-describedby` on Race again pointing at the method line. Keep focus on Race again. |
| RV-UX-Sb-03 | S3 | Toggles in the arena controlsSlot and on Winner (`.seg` is 44 px high with a 2 px border) | The VI and EN buttons are 44x40 px; the spec's Tokens and Accessibility sections ask for 44 px on every control (`size.target`). Passes SC 2.5.8 (24 px), so spec drift only. Sound and fullscreen are 44x44. | FE | `.seg { box-sizing: content-box; height: 44px }` or make the buttons `min-height: 44px` with the border outside. |
| RV-UX-Sb-04 | S4 | Arena, START_COUNTDOWN, 3-2-1 overlay (`.countdown { inset: 64px 0 0 0 }`) | The overlay centres the digit in everything below the top bar (rail and strip included), so the digit sits at y 296 to 488 while the stage's sky, road and grass end at 468. In the 1280 frames the digit's foot reaches the caption rail, and in the zoom-in frame (scale 1.6) it overlaps the rail. Not clipped at rest. Not a spec breach (spec gives size only), but it reads off-centre. | FE | Centre on the arena stage area, for example `inset: 64px 0 252px 0`, or leave it and accept. |
| RV-UX-Sb-05 | S4 | Whole app, first load | Console: one 404 (`/favicon.ico`; no icon link). Not caused by the screens reviewed; not checked against `main`. | FE | Add a favicon or an empty `<link rel="icon" href="data:,">`. |
| RV-UX-Sb-06 | S4 | Stop race dialog, open | The scrim starts below the top bar, so the bar (clock, Stop race, toggles) stays full strength while the dialog has `aria-modal="true"`. Intentional (TC-15, spec says toggles stay usable) and the Tab trap holds. A screen reader that honours aria-modal hides the toggles; sighted users can click them. | FE | None needed; note only. |

No S1. Not rendered: the Winner timeout variant (a timeout cannot occur at clocks of 22 s or more, Q-09), so its heading text, the "Chọn ngẫu nhiên" tag in the rankings and the first-place order were reviewed from `winner-text.ts` and the CSS only, with no screenshot.

## Direction fidelity (Tốp đầu)

| Screen and state | Spec element | Built |
|---|---|---|
| Arena, START_COUNTDOWN | 3-2-1 overlay in 160 px digits | Yes: 160 px, signal fill with plate stroke and shadow; digits 3, 2, 1 in turn; gone in RACING (screenshots). Position see Sb-04 |
| Arena, START_COUNTDOWN | Status "Chuẩn bị" / "Get ready", Stop race offered | Yes |
| Arena, START_COUNTDOWN | Runners in idle at the start | Yes (stacked at the start line) |
| Arena, controls | Stop race outlined, never primary, before the toggles | Yes (white outline, 136x44) |
| Arena, controls | VI/EN group, sound, fullscreen as `aria-pressed` buttons | Yes; VI/EN 44x40 (Sb-03) |
| Stop dialog | `alertdialog`, modal, labelled and described | Yes |
| Stop dialog | "Tiếp tục đua" focused, Escape cancels, focus back to Stop race, race keeps running | Yes (state stayed RACING; focus returned) |
| Stop dialog | 45% scrim, confirm in error fill, label distinct from the trigger | Yes: rgba(36,27,94,.45); #9E1B12 fill with white text; "Dừng, không có người thắng" / "Stop, no winner" |
| Stop dialog | Focus trapped | Yes: Tab and Shift+Tab alternate the two buttons |
| Winner, finish | Victory pose at 256 px (2.0x) on a signal disc, left | Yes (280 px disc at 1280, 8-frame loop; frame 0 held under reduced motion) |
| Winner, finish | "Người thắng", name heading (fit-text, 2 lines), faction chip plus role name, method line | Yes; "Về đích đầu tiên sau 19,4 giây" with comma, "after 19.4 s" with point |
| Winner, finish | Đua lại primary signal and focused, Cuộc đua mới | Yes |
| Winner, finish | Rankings white card right, ordered list, top 10 in view, full order scrolls | Yes (ol, 10 rows plus a sliver of 11 in view, 40 rows, scrolls by keyboard) |
| Winner, finish | Confetti decorative, `aria-hidden`, top band | Yes (120 px band, clear of toggles and card); one 1.8 s fall; static under reduced motion |
| Winner, timeout | Hết giờ line, winner first and tagged | Not rendered (see above) |
| Winner | Placeholder victory tinted when strips fail | Not rendered (the roles' own strips loaded; `data-source=role`) |

## Acceptance criteria this slice bears on

| AC | Result | Evidence |
|---|---|---|
| AC-FE-05 b | Met | Digits 3, 2, 1 read at three sampled times in all four runs; overlay hidden in RACING |
| AC-FE-05 c | Met | Reduced motion: animation `none` on the digit, digits still change |
| AC-FE-05 a, d | Not checked here | Unit and shell tests are the proof |
| AC-FE-06 a | Met for START_COUNTDOWN and RACING | Button present in both; not looked at in READY or FINISHED |
| AC-FE-06 b | Met | Focus on Keep racing, Escape cancels, focus on Stop race, state RACING |
| AC-FE-06 c, d, e | Not tested | Confirm path and the winner-beats-stop path were not exercised |
| AC-FE-07 a | Met for finish; timeout not rendered | Heading 136 px, no overflow, method text in both languages |
| AC-FE-07 b | Met for role strips | Canvas `data-source=role`; placeholder not rendered |
| AC-FE-07 c | Met for finish | Ordered list; scrolls by keyboard (scrollTop 540 after PageDown); but see RV-UX-Sb-01 |
| AC-FE-07 d | Met | Reduced motion: frame stays 0, confetti animation `none` |
| AC-FE-07 e | Met | Race again has focus on arrival, both languages and both sizes |
| AC-FE-09 a | Met, with Sb-03 | Toggles in the arena controls slot and on Winner, `aria-pressed` |
| AC-FE-09 e | Met on the states seen | No clipped or overflowing string on countdown, dialog and Winner at both sizes in both languages with a 40-code-point name on the Top 10 plate |

## Checks run

| Check | Command or method | Result |
|---|---|---|
| Build | `pnpm install --frozen-lockfile && pnpm build` in the worktree | Pass (chunk size warning only) |
| Render | Playwright script (`scratchpad/ux2/run.mjs`) at 1280x720 and 1920x1080, VI and EN, plus reduced motion at both sizes | Ran to Winner in all 4 runs; screenshots saved |
| Computed styles | digit size and colour, dialog scrim, button sizes, focus outlines, overflow flags, canvas frame, confetti animation | As in the findings |
| Keyboard | Tab and Shift+Tab in the dialog, Escape, tab order on Winner, PageDown on the rankings list | As in the findings |
| Contrast | Focus ring #FFD23F on white worked out by hand (about 1.4:1); the other pairs rely on the spec's table, not recomputed | One fail (Sb-01) |
| Not run | Stop confirm, finish-beats-stop, 360 px, timeout variant, 200-runner Winner | Not checked |
