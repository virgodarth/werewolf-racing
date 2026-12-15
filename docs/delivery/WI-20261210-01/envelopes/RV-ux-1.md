## Stage return: WI-20261210-01/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-11T00:00:00Z

Consolidated from slice reviews ux-sa (race screen) and ux-sb (flow screens), build ea6b187. Slice findings were spot-checked against the code at ea6b187 (read only, nothing rebuilt); rendered evidence is the slices' screenshots in `slices/ux-sa/` and `slices/ux-sb/`. Virgo's amendments of 2026-12-11 (handoff rows 29 to 39, and the rulings on RV-FE-S2-03, S4-02, S1-01, S5-02) were treated as spec.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-SB-01 | S2-high | `src/styles/app.css:1157-1185` (`.results-top` top:70px, `.results-rest` top:150px, both absolute), `src/app/screens/results.ts` | Kept (confirmed in code: both blocks are absolutely positioned at fixed offsets, so top-3 card height is not tied to the list). At 200 runners with a 37-code-point name and a long VI role the pinned top-3 card wraps to 4 lines and prints over rank 4; scrolled rows run under translucent cards. Seen at 1280 and 1920 in VI (`results-200-*`). Owner FE | Put both blocks in one flex column: top block auto height, rest `flex:1; min-height:0`. Stack role and time under the name in the top cards. Opaque `--color-plate-2` fill. Add an e2e with 200 names of 37+ code points at 1280x720 in both languages asserting no bounding-box overlap and `scrollWidth <= clientWidth` | AC-FE-22 c, AC-FE-25 d |
| RV-UX-SA-01 | S3-medium | `src/arena/overlay.ts:226` (`pick` -> `say find_one`), `src/styles/arena.css:333` (`.ar-find-live`, top 698 / left 330, 13 px), `:377` (`.ar-cut`), 1280 overrides near `:567` | Kept. The find line shows a rank (A-187 keeps ranks to the leaderboard), is never cleared (still on screen in Finishing), and overlaps the cut notice for 3 s. Contrast fine. Owner FE | Visually hide `.ar-find-live` after it is spoken or clear it after 3 s; move the cut notice into the top bar without a rank; keep the live region in the accessibility tree | AC-FE-11, AC-FE-12 |
| RV-UX-SA-02 | S3-medium | `src/arena/overlay.ts` FinalStretch panel over `.ar-banner` (`src/styles/arena.css:361`) | Kept. The Nuoc rut panel covers the lead-change banner for sighted viewers; live region still announces it. No z-index ordering is declared in `arena.css` (grep found none), so stacking is by DOM order. Owner FE | Hide the banner while the panel shows, or place it below the panel | AC-FE-12 |
| RV-UX-SA-03 | S3-medium | `src/app/screens/arena.ts:142-150` (focus only returns to Bat dau dua, never moves forward on press) | Kept, merged with RV-UX-SB-02 as one pattern. After Enter on Bat dau dua `document.activeElement` is BODY for the whole countdown and race. Spec: a withdrawn control sends focus to the next top-bar control. SC 2.4.3 grey area. Owner FE | Give the top bar or stage a `tabindex=-1` target placed before Dem lai and focus it when the start button is withdrawn | Spec Accessibility, AC-FE-25 |
| RV-UX-SB-02 | S3-medium | `src/app/screens/verification.ts`, `src/app/screens/cancelled.ts:43` (focus only set for `standings`) | Kept (confirmed: Cancelled sets focus only in the standings phase, Verification sets none). Focus is on BODY when Xem ket qua / Dung dua is withdrawn. Same cause as RV-UX-SA-03: no shared "withdrawn control" focus helper. Owner FE | One helper that moves focus to a `tabindex=-1` top-bar target when the focused control is hidden; call it from arena, verification and cancelled | Spec Accessibility |
| RV-UX-SB-03 | S3-medium | `src/styles/app.css:779-785` (`.confetti` inset 0 400px auto 0, height 120px, overflow hidden) | Kept (confirmed in code). Confetti is clipped to a hard 880x120 rectangle and falls over the heading. Owner FE | `inset: 0`, `pointer-events: none`, below toggles and buttons by z-order; keep pieces off the heading by start position, not clipping | AC-FE-22 b |
| RV-UX-SB-04 | S3-medium | `src/arena/*`, `src/app/screens/verification.ts` (FE6-03 items 2, 3) | Kept. In Verification the finish line is a check pattern, tags remain, and the Top 10 board peeks out behind the referee panel; contradicts A-179. Finish line is drawn, so AC-FE-22 a holds. Owner FE | While `flow` is Verification hide the board and tags (arena already gets `setFlow`); draw the 4 px signal line | AC-FE-22 a |
| RV-UX-SB-05 | S3-medium | `src/styles/app.css:1177-1185` (`.results-rest` 2-column grid, row-major) | Kept (confirmed). The left column reads 4, 6, 8, ... and the right 5, 7, 9; ranks look skipped when reading down a column. DOM order is correct. Owner FE | Column-major flow (`grid-auto-flow: column` with a fixed row count, or `columns: 2`) | AC-FE-22 c |
| RV-UX-SB-06 | S3-medium | `src/app/screens/rules.ts` (icons) | Kept. Rules statements mix a colour emoji eye (~20 px), a thin check and a ~11 px dice; FR-63 asks for one icon set (24 px grid, 2 px stroke, round caps). Owner FE | Draw all three from one SVG set at one size and stroke | FR-63, AC-FE-18 |
| RV-UX-SB-07 | S4-low | Rules screen layout | Card sits high; brand plate/logo absent. Owner FE | Centre vertically and show the MA SOI RACE plate | AC-FE-18 |
| RV-UX-SB-08 | S4-low | `src/styles/app.css` native controls | Setup checkbox and Reveal search clear "x" keep browser blue. Owner FE | `accent-color: var(--color-plate)`; style `::-webkit-search-cancel-button` | craft |
| RV-UX-SB-09 | S4-low | `src/styles/tokens.css` `--color-focus-light`, focus rules | Pre-existing. Rust focus ring (about 3.75:1, passes) and 2 px offset on dark differ from the spec. Owner FE | Align to the spec or record the rust in the spec | craft |
| RV-UX-SB-10 | S4-low | Setup checkbox | 22 px at 1280x720 against a 44 px target; label tied by `for` so SC 2.5.8 holds in practice. Owner FE | Size to 44 px or wrap in the label | craft |
| RV-UX-SB-11 | S4-low | Setup empty state | Same reason shown twice. Owner FE | Keep the one beside the disabled button | craft |
| RV-UX-SB-12 | S4-low | Verification under reduced motion | Static fill line has no time text; the panel lists times so no information is lost. Owner FE | Show "2,5 giay" / "2.5 s" beside the static line | spec |
| RV-UX-SA-04 | S4-low | `src/app/screens/arena.ts` (FE6-03 part 1) | Start and new-race buttons are in the top bar, not the bottom band. Judged better; spec text only. Owner DC/design | Amend design-spec v3 "Race screen layout" and "Ready" | FE6-03 |
| RV-UX-SA-05 | S4-low | arena status chip (FE6-03 part 3) | FinalStretch chip says "In progress" while the panel says "Nuoc rut". Accepted. Owner DC/design | Amend the spec | FE6-03 |
| RV-UX-SA-06 | S4-low | winner card position | Card at bottom right, not under the leaderboard. Accepted. Owner DC/design | Amend the spec | AC-FE-21 |
| RV-UX-SA-07 | S4-low | `.ar-follow`, `.ar-find-input` at 1280 | Follow is enabled on the start line (spec: racing only); controls 30 px high at 1280 (passes SC 2.5.8). Owner FE | Optional: `aria-disabled` Follow before GO | craft |
| RV-UX-SA-08 | S4-low | FE6-04 | Start-line hold and `data-pop-in` not measured headed by anyone. Owner launch checklist | Check on the launch row | AC-FE-15 e |

Dropped: none. Re-rated: none. Cross-slice wiring: no new defect beyond the shared focus cause merged under RV-UX-SA-03 / RV-UX-SB-02; the pinned find-field/Follow 30 px height at 1280 (SA-07) also appears in Verification and the stop dialog (SB, disabled or behind the dialog), same fix. Pre-existing: RV-UX-SB-09.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/slices/ux-sa/ | screenshots, probe | race screen, 1920/1280, VI/EN |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/slices/ux-sb/ | screenshots, audit JSON | flow screens, about 130 PNG |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/slices/ux-sa.md, ux-sb.md | slice reports | inputs to this envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Slice SA render, contrast, focus, reduced-motion probes | per slices/ux-sa.md (Playwright, build ea6b187) | 0 | contrast 0 failures; findings above |
| Slice SB render, audit, 200-runner probes | per slices/ux-sb.md (Playwright, build ea6b187) | 0 | RV-UX-SB-01 reproduced |
| Spot-check of slice findings in code | `grep`/`sed` on `app.css`, `arena.css`, `overlay.ts`, `arena.ts`, `cancelled.ts` at ea6b187 | 0 | SB-01, SB-02, SB-03, SB-05, SA-01 confirmed in code |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-10 | met | 22 to 31 tags at 60 runners, no overlap (SA screenshots) |
| AC-FE-11 | met | followed runner near 40% with ring; amendment "Follow to the line" is spec (SA `07-find-*`) |
| AC-FE-12 | met | list order verified by DOM sampling; banner hidden by the panel is RV-UX-SA-02 (S3) |
| AC-FE-17 | met | Verification 2.5 s and Cancelled 2 s observed; e2e measures them |
| AC-FE-18 | met | Rules card, six-preset radiogroup, window text; icon drift is RV-UX-SB-06 (S3) |
| AC-FE-19 | met | start line, countdown, Dem lai and Dung dua rendered; focus drop is RV-UX-SA-03 (S3) |
| AC-FE-20 | met | clock m:ss and FinalStretch panel clock |
| AC-FE-21 | met | winner card, "Da ve dich n / N", Xem ket qua focused |
| AC-FE-22 | not met | (c) fails with long names at 200 runners (RV-UX-SB-01); (a), (b), (d) pass with S3 notes |
| AC-FE-23 | met | cancelled and standings screens rendered, percentages without ranks |
| AC-FE-25 | not met | (d) no overflow: Final results at 200 runners overflows (RV-UX-SB-01); contrast, focus and reduced-motion pass on all other screens |

### Assumptions
- AC-FE-15 e (start-line hold) was not measured headed by either slice; it is left to the launch row and has no row above (RV-UX-SA-08).
- Canvas pixels were not contrast-checked.

### Open questions
- None

### Handoff notes for next lane
- FE: fix RV-UX-SB-01 first (the only S2), then the S3 set; RV-UX-SA-03 and RV-UX-SB-02 share one focus helper.
- DC/design: amend design-spec v3 for RV-UX-SA-04, -05, -06 (accepted drift).
