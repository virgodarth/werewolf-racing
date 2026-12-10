## Stage return: WI-20261204-03/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-10T00:00:00Z

Consolidates slices ux-sa and ux-sb (rendered at a1ca8c5) and re-checks them at head 131c17f. No S1-critical or S2-high finding is open. AC rows RV-ux did not render are met on the Brief's named proof (coordinator ruling).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-Sa-04 | S4-low | Reveal flip: title says "dealt" while status says "Dealing" (FE) | Contradiction for about 2.4 s. | Title follows the status. | AC-FE-03 |
| RV-UX-Sa-05 | S4-low | Setup to Reveal: focus is BODY until READY (FE) | Keyboard user loses place for up to 2.4 s. | Focus the Find field or heading on show. | AC-FE-03, 2.4.3 |
| RV-UX-Sa-06 | S4-low | Found-card halo clipped by `.bands` in first and last column (FE) | Highlight partly cut. | 10 px padding on `.bands`. | AC-FE-04 |
| RV-UX-Sa-07 | S4-low | Setup issue buttons lack the icon the spec asks for (FE) | Text carries meaning, 1.4.1 met. | Add the warning glyph. | AC-FE-02 |
| RV-UX-Sa-08 | S4-low | `.bands` and preview `ol` focusable scroll regions with no name (FE) | Unnamed tab stops. | `role=region` plus `aria-label`. | AC-FE-03, 4.1.2 |
| RV-UX-Sa-09 | S4-low | Setup blocking sentence shown twice (FE) | Redundant. | Keep it in one place. Optional. | AC-FE-02 |
| RV-UX-Sb-04 | S4-low | Countdown digit centred below the top bar, near the caption rail (FE) | Reads off-centre. | Centre on the stage area. | AC-FE-05 |
| RV-UX-Sb-05 | S4-low | `/favicon.ico` 404 (FE) | Console noise. | Add an icon link. | none |
| RV-UX-Sb-06 | S4-low | Stop dialog: scrim leaves the top bar live with `aria-modal` (FE) | Intentional per spec and TC-15. Note only. | None. | AC-FE-06 |

Pre-existing: none found.

### Direction-fidelity (Tốp đầu)

| Screen and state | Spec element | Built |
|---|---|---|
| Setup | clock 60 default with range help and error; count live region; per-line issues (first 5 plus "k more"); 2-column numbered preview with Duplicate / Too long tags; Deal off by `aria-disabled` with reason; FR-38 credit; empty, loading, error (404, invalid ids, WebGL) and stopped notice | Yes. Issue icon missing (Sa-07); duplicated sentence (Sa-09) |
| Reveal | 4 faction bands, sticky headers, symbol, name and count; 3 densities; flip under 3 s and none under reduced motion; header counts, reshuffle line, placeholder badge, art progress; Find one, many (10), none with live region and 3 s highlight; New race, fairness line, Start focused at READY | Yes. Sa-04, 05, 06, 08 open |
| Toggles | Top right on every screen, `aria-pressed`, 44 px | Yes, 44x44 now |
| Arena countdown | 160 px 3-2-1, "Get ready", Stop race outlined before toggles | Yes. Position Sb-04 |
| Stop dialog | `alertdialog`, Keep racing focused, Escape, trap, return focus, 45% scrim, error-fill confirm | Yes |
| Winner finish | Victory pose, name heading, faction chip and role, method line, Race again focused, New race, rankings card with top 10 in view, decorative confetti, reduced-motion static | Yes. Ring fixed |
| Winner timeout | "Time ran out" line, winner first and tagged | Not rendered |
| Winner placeholder tint | Tint when strips fail | Not rendered |
| 360 px | Layouts | Out of scope (A-131) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| slices/ux-sa/, slices/ux-sb/ | screenshots | At a1ca8c5 |
| ux-recheck/reveal-1runner-en.png, ux-recheck/winner-ranklist-focus-en.png | screenshots | At 131c17f, EN, 1280x720, 3 runners |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Build at head | `pnpm build` in the worktree | 0 | Built |
| Re-render at head | `vite preview --port 4311`, Playwright, EN, 1280x720: toggle focus on Setup and Reveal, sizes, Deal then Reveal focus, plural text, Start to Winner, describedby, rankings focus | 0 | Findings above; server stopped |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | met | Rendered by RV-ux (slice a): clock error, 8 issues with 5 shown, credit line, stopped notice. Brief proof TC-03, TC-04, TC-05, TC-Q01 to TC-Q06 |
| AC-FE-03 | met | Rendered at 200 runners (slice a): four bands, flip, Start focused. V060 on at most 2 lines: TC-07 (V060 two lines), TC-21; not rendered by RV-ux |
| AC-FE-04 | met | Rendered by RV-ux (slice a): one, many, none; TC-08, TC-Q09 |
| AC-FE-05 | met | (b), (c) rendered by RV-ux (slice b). (a) and (d): `src/app/countdown.test.ts`, `src/app/shell.test.ts`, TC-09, TC-22; not rendered by RV-ux |
| AC-FE-06 | met | (a), (b) rendered by RV-ux (slice b). (c), (d), (e): `src/app/shell.test.ts`, TC-10, TC-11, TC-20; not rendered by RV-ux |
| AC-FE-07 | met | Finish variant rendered by RV-ux, rankings ring fixed at head. Timeout variant: TC-Q13 (fake snapshot, Q-09); placeholder tint: TC-21; not rendered by RV-ux |
| AC-FE-09 | met | (a), (e) rendered at head: toggles 44x44, yellow focus ring. (b) 200 ms switch and focus on the toggle: TC-15, `e2e/app-language.spec.ts`; not rendered by RV-ux |

### Assumptions
- Audit and validator exit codes are taken from the lane envelopes; RV-ux did not re-run them (read only).
- Rendered at head in EN at 1280x720 only. VI and 1920 behaviour rely on the slice renders at a1ca8c5 plus shared CSS.
- A fix counts as FIXED when the code and the computed values at head show it.

### Open questions
- None

### Handoff notes for next lane
- S4 items Sa-04 to Sa-09, Sb-04 to Sb-06 are optional polish; Sa-05 (focus lost after Deal) is the one most worth doing.
- Fixed findings, closed at 131c17f (render evidence at head):
- RV-UX-Sb-01 (S2-high, Winner, rankings list focus (`src/styles/app.css` `.rankings :focus-visible`; `winner.ts` list tabIndex 0)): FIXED. Rendered: ring is rgb(42,34,51) 3px on white, well over 3:1. (It is #2A2233, not the focus-light #C8401C the CSS comment names; another rule wins. Harmless, S4 note only.)
- RV-UX-Sa-01 (S3-medium, Top bar toggles focus ring (FE)): FIXED. Rendered on Setup and Reveal: VI, EN, Sound and Fullscreen all rgb(255,210,63) 3px.
- RV-UX-Sa-02 (S3-medium, VI/EN pair height 40 px (FE)): FIXED. Rendered 44x44 for VI, EN, Sound, Fullscreen.
- RV-UX-Sb-03 (S3-medium, Same pair in the arena slot and on Winner (FE)): FIXED. Same `.seg` rule. Arena slot and Winner not re-rendered, one shared class.
- RV-UX-Sa-03 (S3-medium, EN plurals "1 runners", "1 errors" (FE)): FIXED. Rendered "3 runners, 3 roles" (plain plural path); the singular forms are proved by `strings.test.ts` and the code, not rendered (no band of one reached).
- RV-UX-Sb-02 (S3-medium, Winner screen-reader entry (FE)): FIXED. Rendered: focus on Race again, `aria-describedby` resolves to "Chi / IndependentSurvivor / First over the line after 19.9 s". Spoken output not tested with a screen reader.
