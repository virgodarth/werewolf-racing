## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v5 · **Skill:** observer · **Observes:** DC-2.md · **Date:** 2026-12-18T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S3-medium | "Reduced motion" paragraph | Says confetti "stand still"; Brief AC-FE-06 (c) says no confetti under reduced motion | Say "no confetti" | AC-DC-01 |
| OB-02 | S3-medium | "Marks" bullet 4, "(Virgo accepted that count on 2026-12-18)" | Approval history in a user README; reader gains nothing from it (F2, S3) | Drop the parenthesis, keep "21 of 50 tags, cap 22" | AC-DC-01 |
| OB-03 | S3-medium | "Marks tell the room where the runners are" | Lead-in covers arches and bridge too, which are course marks, not runner marks | Reword lead-in to "Marks" | AC-DC-01 |

Read: the section's first screen says what moves the scenery (course position, never time), and the section ends on a fact (no new images, roster unchanged). Strings, percentages, 4% blend, 0.5% hysteresis, at most 10 find rows, "007" read as runner 7, follow status texts and the guard test match the Brief (AC-FE-02, 08, 10, 11, 12, 03). No role is called official. No invented numbers found.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md section "The race as a journey", commit 32e7342 | doc | read only |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Diff read | git -C wi11-dc show 32e7342 -- README.md | 0 | 29 lines added, one section |
| Fact check | grep of Brief AC-FE-02 to AC-FE-12, find.test.ts | 0 | matches, except OB-01 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
