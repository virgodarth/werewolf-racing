## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v1 · **Skill:** observer · **Observes:** FE-1.md · **Date:** 2026-12-22T01:58:28Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S1-critical | docs/delivery/WI-20261221-02/pilot/pilot-report.md, "What to look at on each pick", Wild Child row: "A Santa hat replaces the wolf-pelt hood on the head" | Not so. The role's concept_en (on the board) says the hood hangs "down the back", and the rig reference shows the same: nothing was on the head to replace. Virgo could reject N172 over this, and it has no pass left. The visible difference is that the worn pelt shows no wolf ears in either view | Say the hat is added, the pelt hangs down the back as in the concept, and its ears do not show on either figure | AC-FE-04 |
| OB-02 | S2-high | docs/delivery/WI-20261221-02/pilot/pilot-report.md, "What to look at on each pick", rows W076, I131, N172 | Arrow faults are incomplete. W076 row names none, though the "Lower body & footwear" arrow ends on the tail and the "Weapon & equipment" arrow ends on the coat hem. I131 says two wrong arrows; the "Weapon & equipment" arrow also starts at the coat hem, so there are three. N172: the arrow from the doll hand goes to "Upper body & outerwear" | Name every wrong arrow per sheet | AC-FE-04 |
| OB-03 | S2-high | docs/delivery/WI-20261221-02/pilot/pilot-report.md, first screen (title to the role table) | It asks Virgo "to judge" but not what to answer, against what test (same character: face, build, species, identity colours, signature prop, Q-120), or what a rejection of V001, W076 or I131 leads to (only N172's consequence is given, further down) | State the reply wanted, the test, and the effect of a rejection | AC-FE-04 |
| OB-04 | S3-medium | docs/delivery/WI-20261221-02/pilot/pilot-report.md, "Minutes (A-535)" column header; Vampire Lord row "as Q-124 allows"; V001 drop reason "the rig does not have" | A-535 and Q-124 are bare codes with no gloss; "rig" is a second, undefined name for the sprite | Gloss the codes in a few words; say "sprite" or define "rig" | AC-FE-04 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/pilot/pilot-report.md | doc | observed, not edited |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| board and four picks viewed, details zoomed | Read on pilot.png, four generated.png, crops in the session scratchpad | 0 | labels, panels, both views, tartan and variants as reported; V001 and W076 colour-variant claims hold; OB-01 and OB-02 fail |
| N172 and W076 rig references viewed | Read on p2-t2-in/ref-rig.png and p1-t2-in/ref-rig.png | 0 | N172 pelt is behind the head, not on it |
| minutes and call durations against the ledger | grep concept-sheets .forge/ledger.jsonl | 0 | 10 calls, role minutes agree |

### Acceptance criteria status
None

### Assumptions
- Swatch colours were not measured. Dropped takes were not viewed, so their drop reasons are unchecked.

### Open questions
- None

### Handoff notes for next lane
- Fix OB-01 before the report goes to Virgo.
