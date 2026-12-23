**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 6** · 6 findings: 0 Critical, 1 Major, 5 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | FR-186, FR-188, NFR-80 | F3, R5 | FR-188 turns on the light rim "WHILE the Christmas theme is picked". FR-186 lists what a theme entry carries (palettes, scenery colours, six decoration switches) and has no rim item. NFR-80 forbids naming "christmas" in `src/` outside the theme list. No stated data tells the code to draw the rim. | Add a tag-rim switch to FR-186's entry, the Terms row "Theme list" and FR-188. |
| m-01 | Minor | A-555; §1 "Also accepted at P2" | F3 | A-555 says the theme changes "nothing outside the race canvas". FR-188 puts a rim on tags and chips, which are HTML over the canvas (`.ar-tag` in `arena.css`, built in `overlay.ts`). Virgo is asked to accept A-555. | Say "outside the race scene, including its tags and chips". |
| m-02 | Minor | NFR-79 | D1, R4 | It cites NFR-02 "as Task 6.a of `discovery-package.md` states". NFR-02 was restated as v2 (WI-20261204-05 delta, accepted at P2 2026-12-15): WI-20261210-01 race screen, phone layout, sound on, iPhone, Task 5.a. | Cite NFR-02 v2 and Task 5.a. |
| m-03 | Minor | NFR-83; §4 "Kept unchanged" ("NFR-65 is replaced by NFR-83") | D2 | NFR-65 also bounds the audio payload checked by `e2e/audio-budget.spec.ts`. NFR-83 covers only JavaScript, so replacing NFR-65 removes the audio bound without saying so. | Replace only NFR-65's JavaScript clause. |
| m-04 | Minor | NFR-86; §6 scenario "Snow stands still under reduced motion" | R5 | "Camera still" does not stop runners from changing position during a race, so whole-frame pixel identity depends on an unstated race state. | Name the state (for example Ready, on the start line) or limit the comparison to the scenery layer. |
| m-05 | Minor | §1 "What changes" ("Adding New Year means one list entry and one art folder") vs NG-60 | F3 | NG-60 says a later item adds New Year decorations such as fireworks. FR-186 offers only the six Christmas switches, so new decorations need code as well. | Limit the data-only claim to palettes, art and existing decorations. |

**Fix first:** M-01.

**Open for the owner:** none.

Checked against the repository: frozen draft equals the working file; `scenery-draw.ts` COLOR and palette use; `assets.ts` and `residency.ts` cache keys; `options.ts` lock; `journey-contrast.test.ts`; `journey-budget.spec.ts`; tag markup; NFR-02 and NFR-65 wording. Not checked: no tests or builds run; §3 byte totals and contrast ratios (round 5 reported them checked).
