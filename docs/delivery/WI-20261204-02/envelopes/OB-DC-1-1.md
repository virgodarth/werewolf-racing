## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-09T11:30Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB1-01 | S3-medium | README.md, first screen, **Why** and **Target** lines | **What** now says the arena exists, but **Why** still says "before any screen exists" and **Target** lists only engine commands, so the arena has no stated "how we know it worked" on the first screen (F1, F3) | Reword **Why**; add the arena check or point to the phone steps in **Target** | AC-DC-01 |
| OB1-02 | S3-medium | README.md, "Arena" intro (R-004) and "Public API" table (FR-31) | IDs "R-004" and "FR-31" are used with no definition or link (R2) | Link to where each is defined, or state the rule in words | AC-DC-01 |
| OB1-03 | S3-medium | README.md, Harness table, `n` row: "(five have 40-character names)" | Cryptic: a reader cannot tell which five runners or why (R2, R5) | Say which runners get 40-character names, or drop the aside | AC-DC-01 |
| OB1-04 | S3-medium | README.md, Harness table, `filter` row: "the Task 3.a comparison" | "Task 3.a" is not defined in the README until the closing Note's report link (R2) | Name the spike report at first use | AC-DC-01 |
| OB1-05 | S3-medium | design-spec.md, erratum under "Asset and manifest rules": "(SB-WI-20261204-02-v1, ADR-003)" | Cites v1 of the Brief; the current version is v2 and v1 is kept only as `solution-brief-v1.md` (D1 follows the AC text, but a reader lands on the superseded file) | Owner decision: keep as the AC names it, or cite v2 | AC-DC-02 |
| OB1-06 | S3-medium | design-spec.md, erratum under "Art cell and sizes": "The bullets above are kept as drawn." | The erratum follows a table, and the corrected "Animations" line is a bullet several items up; "bullets above" does not point at it (R2) | Name the "Animations" bullet | AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `/private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/README.md` | doc | Read in full through the diff and the Arena section; no S1 or S2 finding |
| `/private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/docs/discovery/werewolf-chase/design/design-spec.md` | doc | Two added erratum blocks, no other line changed (read from `git diff`) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Diff read | `git -C <wt> diff` | 0 | 82 insertions and 6 deletions in README.md, 4 insertions in design-spec.md |
| Cross-read against Brief | `grep` of AC-DC-01, AC-DC-02, DRV-01 to DRV-04, AC-FE-09, AC-FE-12 in solution-brief.md | 0 | Targets (55 fps, 1% low 45, 30 fps phone, 64 MB, 15 MB), 48 resident, 1,500 ms, `__arenaPerf` fields and harness limits agree with the README |
| Erratum text vs spec | `sed -n 92,130p design-spec.md` | 0 | Old values (idle 4, victory and defeat 6, 512 and 768 wide, atlas pages) match the erratum's claims |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- OB1-05: Virgo or the spec owner: should the erratum cite Brief v2 instead of the v1 the AC text names?

### Handoff notes for next lane
- None
