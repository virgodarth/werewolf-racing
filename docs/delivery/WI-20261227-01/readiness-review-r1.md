# RR-WI-20261227-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261227-01-r1
**Work item:** WI-20261227-01
**Round:** 1
**Date:** 2026-12-27
**Documents reviewed:** `docs/discovery/werewolf-chase/wi-20261227-01/requirements-delta.md`; `options.md`; `evidence/figures-a647a12f.txt`; ADR-014; steering R-001 to R-026

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The change draws 200 runners further apart, so that crowding at 60 s falls from 81% to 60% or less in Normal and Christmas, and from 72% to 50% or less in New Year. Two assumptions wait for Virgo's word with the Brief: a followed runner keeps today's view (A-970), and spreading starts at 50 names (A-971). The build does not start without that word.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-417 | conflict | FR-27 and NFR-46 hold the followed runner at 35% to 45% | `wi-20261211-01/requirements-delta.md` | Change both; keep 35% to 45% for a found runner. Closed: he chose A, which places the leader at 65% | Virgo | answered | yes |
| CH-02 | FR-418 | conflict | ADR-014 fixes one run speed at every clock | ADR-014 | Widen gaps only; the scenery scale stays. Closed: FR-418 says so | strategist | answered | yes |
| CH-03 | FR-418 | edge-case | Wider gaps make slow runners slide backwards; stills hid it | `options.md`: up to 48% of runners in the first second | Limit how fast the gaps grow. Closed: "Smooth start", FR-419 | Virgo | answered | yes |
| CH-04 | FR-421 | completeness | A was chosen with the leader followed; a found runner was not shown | As few as 1 runner on screen when spread | Keep today's view for a found runner. Taken as A-970; Virgo confirms or changes it at G0 | Virgo | accepted-risk | yes |
| CH-05 | FR-422 | value | Small fields gain little and would still slide | 8 names: 4% crowding today | Start at 50 names. Taken as A-971; Virgo confirms or changes it at G0 | Virgo | accepted-risk | no |
| CH-06 | FR-418 | feasibility | WI-20261225-03 changes `arena.ts` and `camera.ts` for Normal on its own branch | 243 lines added in `arena.ts`, 8 in `camera.ts` | This item goes first, on `main`: Virgo, "don't depend on chibi". Whether the slanted road spreads is for that item's own Brief (NG-138) | strategist | answered | yes |
| CH-07 | FR-420, FR-421 | edge-case | The ease-back and a found runner were only calculated; phones were never checked | `options.md`, Not checked | Test both in a browser (Brief TC-03, TC-06). Phones: same rule, no promise | strategist | answered | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-417 to FR-419 | clean | clean | clean | CH-01, CH-02 | CH-06 | clean | clean | CH-03 | clean | clean |
| FR-420 to FR-423 | clean | CH-04 | clean | clean | clean | CH-05 | clean | CH-07 | clean | clean |
| NFR-210 to NFR-213 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | FR-418 and FR-419 name the exact factor |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | Scenarios in `solution-brief.md` §9 |
| DoR-03 | Measurable NFRs | met | A prototype on `a647a12f` reaches all four |
| DoR-04 | Glossary, one meaning per term | met | "Spread race", "crowding" |
| DoR-05 | No conflict with ADRs or invariants | met | FR-27 changed; ADR-014 kept |
| DoR-06 | Data known at field level | met | No stored data |
| DoR-07 | Dependencies and owners named | met | None; WI-20261225-03 adapts later |
| DoR-08 | Out of scope listed | met | NG-135 to NG-138 |
| DoR-09 | Blocking challenges closed | met | CH-04 rests on A-970; Virgo answers it at G0 |

## 5. Requirement rewrites

The requirements delta holds the resolved text.

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-970 | A followed runner who is not the leader keeps today's view | Virgo, with the Brief, 2026-12-27 |
| A-971 | Spreading starts at 50 names | Virgo, with the Brief, 2026-12-27 |

## 7. Next step

Hand off to AR-WI-20261227-01.
