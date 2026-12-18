## Stage return: WI-20261211-01/DC attempt 7

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v7 · **Skill:** technical-writer-agent · **Date:** 2026-12-18T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S3-medium | design-spec.md | The spec is untracked in the primary checkout, so this commit adds the whole file to the DC branch (copy plus the appended section). Merging while the primary copy is still untracked may stop on an untracked-file overwrite | Orchestrator: commit or move the primary copy first, or take the appended section only | AC-DC-02 |
| F-02 | S4-low | design-spec.md lines 88, 320, 323, 402, 525 | The whole spec file still has 5 audit warnings from before this work item: line 88 curly quote; lines 320, 323 and 525 lowercase must/should in a requirement row; line 402 bold label restated by its sentence | Not changed here; fix in a later spec revision | AC-DC-02 |
| F-02 | S4-low | design-spec.md lines 88, 320, 323, 402, 525 | The whole spec file still has 5 audit warnings from before this work item: line 88 curly quote; lines 320, 323 and 525 lowercase must/should in a requirement row; line 402 bold label restated by its sentence | Not changed here; fix in a later spec revision | AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md, commit 26af122 on feat/WI-20261211-01-dc | doc | new section "As built, 2026-12-18": 11 departure rows plus the Brief v7 decisions 36 to 39 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | doc_audit.py README.md && grep -qx '## The race as a journey' README.md | 0 | 26af122 (0 errors, 0 warnings, 41 info) |
| T-DC-02 | doc_audit.py /private/tmp/claude-502/s/159076886364/scratchpad/as-built.md (the new section alone, extracted from design-spec.md at 26af122) | 0 | 0 errors, 0 warnings, 10 info |
| README heading | grep -n '## The race as a journey' README.md | 0 | present at line 359; README not changed |
| Official wording | grep -ci official design-spec.md | 1 | 0 matches |
| Existing text | text above the new section copied unchanged; section appended only | 0 | no existing line edited |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | README heading present, unchanged |
| AC-DC-02 | n/a | append-only erratum added at lead's request; no existing line changed |

### Assumptions
- The reasons for rows 1 to 11 come from RV-ux-4 and FE-11. Where they gave none, the row cites the review item.
- doc_audit.py was run on the new section alone, as the coordinator directed; it exits 0. Whole-file audit exits 1 on the 5 older warnings (F-02).

### Open questions
- None

### Handoff notes for next lane
- QA: TC-16 heading check passes on this branch.
- Orchestrator: see F-01 about the untracked spec.
