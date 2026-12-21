## Stage return: WI-20261221-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-01-v1 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-21T05:30:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | docs/delivery/WI-20261221-01/release-note.md, Notes: "R-024 records your approval of 2026-12-21" | The sentence is about files that ship. R-024 clause (2) and the governance log put that approval on 2026-12-20 ("Yes, I approve all I add"); 2026-12-21 approved the new clauses (1) and (3). A reader would misdate the approval | Say 2026-12-20 for the files, or name both dates with what each approved | AC-DC-02 |
| OB-02 | S3-medium | README.md, "Read the cue log": "cue C4, the only cue left" | C4 is no longer defined anywhere in the README now that the cue table is gone | Drop "cue C4" or say what C4 is | AC-DC-01 |
| OB-03 | S3-medium | docs/delivery/WI-20261221-01/release-note.md, heading "Stops the build" and its bullet "…with no .mp3, besides the rules in…" | Heading and "besides" read oddly; the bullet does not say what the host must do | Reword: "The build stops when public/music/ has no .mp3; see the other rules in Adding race music" | - |
| OB-04 | S3-medium | README.md, "Sound" to "Adding race music" | Two blank lines between sections; the README mixes "Virgo's own files" with "you" | One blank line; pick one voice | AC-DC-01 |

R-024 check against requirements-delta.md §9, word for word: clause (1) matches exactly, clause (3) matches exactly, clause (2) differs only by the dropped "Exception:" and the capital "A", clauses (4) and (5) are unchanged. principles.md and constraints.md carry the same text. No finding.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-01/envelopes/DC-1.md | doc | observed, read from the main checkout (not in 11232ec) |
| README.md, docs/steering/principles.md, docs/steering/constraints.md, docs/steering/governance/CHANGELOG.md, CHANGELOG.md, docs/delivery/WI-20261221-01/release-note.md | doc | read at 11232ec |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| R-024 clauses (1) to (3) vs delta §9 | git show 11232ec:docs/steering/principles.md compared with requirements-delta.md §9 | 0 | identical |
| Rubric F1-F5, R1-R6, S1-S4, D1-D2 | manual read | 0 | OB-01 to OB-04 |

### Acceptance criteria status
None

### Assumptions
- The Brief was read from the main checkout, since it is not in 11232ec.

### Open questions
- None

### Handoff notes for next lane
- Fix OB-01, then re-observe; OB-02 to OB-04 are optional wording.
