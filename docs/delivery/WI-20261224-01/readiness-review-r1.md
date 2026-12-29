# RR-WI-20261224-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261224-01-r1
**Work item:** WI-20261224-01
**Round:** 1
**Date:** 2026-12-26
**Documents reviewed:** requirements delta version 16.1 (evening of 26 December), `virgo-answers.md`, design spec (18:27), `preview.html`, stand boards, WI-20261225-03 Brief version 3, code at `main` 399b8c46

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

All 16 parts can be built, and Virgo has picked every look.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-322, FR-323, BR-67 | simpler-alternative | They name Claude Design as the only route. The approved pictures are already drawn by code, and the live S1 scene was drawn by code first and then copied into Claude Design | design `tools/art.js`, `bg.js`, `decor.js`; `tools/art/s1_art.py` | Done: "Yes, the same way (Recommended)"; the BA changed the text | Virgo | answered | yes |
| CH-02 | NFR-163, NFR-164 | feasibility | Three seeds, night on and off, and one cost pair per part mean over 30 races of 60 s | §4a has 9 lines; Virgo: "just test on 1 mins, no need test over 60s" | Done: "Short set (Recommended)". One race with everything on at night, one with the new parts off | Virgo | answered | yes |
| CH-03 | R-022 | conflict | The full browser run cannot pass: its saved pictures show the old track | WI-20261223-02 `delivery-report.md`, FE-14-01 | Done: "Short set (Recommended)", NFR-209 | Virgo | answered | yes |
| CH-04 | FR-412 | consistency | The picture was still in every mode, and Virgo then asked for movement | his words, 18:25 | Done: the picture stays still and small parts move over it (FR-415) | BA | answered | no |
| CH-05 | FR-345, FR-346, §4a, §4b | completeness | 13 parts were listed; Virgo added three | FR-413 to FR-415 | Done: 16 switches | BA | answered | no |
| CH-06 | NFR-205 | nfr | Checking every 100 ms of every scene, screen, language and size is slow and still samples | NFR-205 | Calculate it for the worst pixel: pure white behind the chosen glass leaves white text at 4.72:1 | BA | answered | no |
| CH-07 | NFR-168 | feasibility | 10,240 B of JS was set for 13 parts; 16 parts need about 10,500 B, 9,000 to 13,500 | measured sizes in the Brief's §3 | 15,360 B, decided once with the Brief | Virgo (D-1) | answered | no |
| CH-08 | NFR-205 | edge-case | White confetti falls behind the white Podium title and names, so 4.5:1 "confetti included" fails there | `podium.ts` `burst()`; `app.css` `.confetti` | Done: FR-416 keeps the text at 4.5:1; the designer draws the lane | BA | answered | no |
| CH-09 | the item | value | Scope grew four times on 26 December | FR-412 to FR-415 | No early release; five agents side by side instead | Virgo | answered | no |
| CH-10 | FR-413 | conflict | WI-20261225-03 turns places 1 to 3 for ever under Normal (its FR-375, 5.4 s a round); A-967 stops second and third within 5 s | both requirement deltas; its `podium.ts`, `TURN_MS` 900 | That item turns them once, at 800 ms a view or less | its session | answered | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Sky, fireworks, finale (FR-310 to FR-319) | clean | clean | clean | CH-03 | CH-02 | CH-09 | clean | clean | CH-02 | clean |
| Props, petals (FR-320 to FR-325) | clean | clean | clean | clean | clean | clean | CH-01 | clean | clean | clean |
| Screens (FR-330 to FR-334, FR-412 to FR-416) | clean | CH-05 | CH-04 | CH-10 | CH-07 | clean | CH-01 | CH-08 | CH-06 | clean |
| Switches, gate, fairness (FR-345, FR-346, BR-65) | clean | CH-05 | clean | clean | clean | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | |
| DoR-03 | Measurable NFRs | met | |
| DoR-04 | Glossary, one meaning per term | met | |
| DoR-05 | No conflict with ADRs or invariants | met | R-022: Virgo's exception |
| DoR-06 | Data known at field level | met | Nothing stored |
| DoR-07 | Dependencies and owners named | met | WI-20261225-03 edits the same files |
| DoR-08 | Out of scope listed | met | NG-105 to NG-112 |
| DoR-09 | Blocking challenges closed | met | |

## 5. Requirement rewrites

None left. The BA has written FR-322, FR-323, BR-67 and FR-412 to FR-416. Virgo accepted D-1, so NFR-168 becomes 15,360 B. FR-311, FR-320, FR-323, A-939 and A-941 change with "Add track décor,Night comes sooner".

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-952 | 15,360 B of JS is enough for 16 parts | Virgo, 2026-12-26 (D-1, with the Brief) |
| A-953 | This item merges before WI-20261225-03 | Virgo, 2026-12-26 (D-2, with the Brief) |

## 7. Next step

Virgo accepted the Brief on 2026-12-26. Delivery starts.
