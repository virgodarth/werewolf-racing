# RR-WI-20261225-03-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261225-03-r1
**Work item:** WI-20261225-03
**Round:** 1
**Date:** 2026-12-25
**Documents reviewed:** `docs/discovery/werewolf-chase/wi-20261225-03/requirements-delta.md` (version 17, proposed), `docs/discovery/werewolf-chase/design/wi-20261225-03/design-spec.md`

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The design is Virgo's, the method ran in a copy of the game, and the open points are assumptions he sees with the Brief.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-351 | conflict | "Do not copy the specific characters" and "use exactly my design" contradict each other | `request-3.md`, `virgo-answers.md` | The later words win; Virgo gave permission: "Yes, use them" | Virgo | answered | no |
| CH-02 | FR-351 | feasibility | Figures of 45 px cannot be used as they are | `samples/cut-from-picture.png` | Redraw at 256 px with the figure as the reference; 8 roles first | Virgo | answered | no |
| CH-03 | FR-350 | feasibility | Strips from painted stills would be far larger than today's 1 MB | 6.4 to 17.8 MB measured on converted characters | One still, moved by code (ADR-016) | - | answered | no |
| CH-04 | FR-370 | completeness | The picture has no find, follow, stop, sound or language control | `reference/race-view.webp` | Keep them in the dark style (FR-371) | A-893, shown to Virgo with the Brief | accepted-risk | no |
| CH-05 | FR-362 | edge-case | With wider gaps a runner could seem to cross early | gaps are measured from the leader, held at the line | Positions stop at 1, so a runner at 1 stands on the line (AC-FE-05) | - | answered | no |
| CH-06 | §1 | value | New Year is the default look to 20 February, so few see this before | `src/styles/themes.ts` windows | Say so in the acceptance question | Virgo | accepted-risk | no |
| CH-07 | A-896 | feasibility | The image quota may not last for about 50 character pictures, 16 scene pieces and retakes | quota at 100% on 2026-12-25 | Stand-ins keep the code moving; batches wait for quota | A-896 | accepted-risk | no |
| CH-08 | A-897 | consistency | WI-20261224-01 edits the arena for 20 January | its delta, FR-310 to FR-325 | The later merge takes in the earlier and reruns the hash checks | - | answered | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Characters (FR-350 to FR-357) | clean | clean | clean | CH-01 | CH-02, CH-03, CH-07 | clean | CH-03 | clean | clean | clean |
| Race view (FR-360 to FR-369, FR-374) | clean | clean | CH-08 | clean | clean | clean | clean | CH-05 | clean | clean |
| HUD (FR-370 to FR-373) | clean | CH-04 | clean | clean | clean | CH-06 | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | look is judged by Virgo at gates |
| DoR-03 | Measurable NFRs | met | |
| DoR-04 | Glossary, one meaning per term | met | |
| DoR-05 | No conflict with ADRs or invariants | met | R-025: Normal changes on Virgo's word; the other looks do not. R-011: 64 MB still holds in a phone-size window (NFR-184) |
| DoR-06 | Data known at field level | met | manifest and theme fields in the Brief |
| DoR-07 | Dependencies and owners named | met | |
| DoR-08 | Out of scope listed | met | |
| DoR-09 | Blocking challenges closed | met | none blocking |

## 5. Requirement rewrites

CH-04 added FR-371 to FR-373. Virgo's "Keep five places" added FR-368 and FR-369.

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-892, A-895 | settled by Virgo's answers | Virgo, 2026-12-25 |
| A-890, A-891, A-893, A-894, A-896 to A-898 | as in the requirements delta §7 | awaiting confirmation with the Brief |

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to the Solution Brief.
