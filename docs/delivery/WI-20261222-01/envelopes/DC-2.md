## Stage return: WI-20261222-01/DC attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** technical-writer-agent · **Date:** 2026-12-23T03:40:50Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC-01 | S3-medium | rtm_gen: Brief to `art/README.md`, `README.md` | Most Brief IDs are UNTRACED in the two user docs (attempt 1: 91 of 98; not re-run) | Re-run at G4 with the TC report | AC-DC-01, AC-DC-02 |
| DC-02 | S3-medium | `art/README.md`, `README.md` | DANGLING FR-38, FR-49 (attempt 1): citations that predate this item | None for this item | - |
| DC-03 | S3-medium | main checkout, `docs/architecture/adr/ADR-011-...md` | The untracked copy will block the merge; it now differs from the committed one in the status line and the size figure | Move or delete the untracked copy before merging | AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | OB-06 |
| `art/README.md` | doc | OB-01, OB-03, OB-04, OB-05, OB-06 |
| `docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md` | doc | OB-02 |
| `feat/WI-20261222-01-int` @ `65a84c7` | code | one commit on top of `9cdd6c8`; not pushed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | art/README.md | 0 | 65a84c7 |
| T-DC-02 | README.md | 0 | 65a84c7 |
| doc_audit | `doc_audit.py art/README.md README.md` | 0 | 0 errors, 0 warnings, 60 info |
| OB-01 drop steps | documented steps applied to a scratch copy (role V002), then `theme_gates.py --check` and `--expect outfits` | 0 | both PASS; the real theme folder and gates.md untouched |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | the Brief's command exits 0 at `65a84c7` |
| AC-DC-02 | met | the Brief's command exits 0 at `65a84c7` |

### Assumptions
- One commit for both tasks, as instructed for this fix round.
- OB-05 cites FR-176, the requirement that states the keep rule.

### Open questions
- `CHANGELOG.md` still has no entry for this item; proposed text is in DC-1.md. (non-blocking)

### Handoff notes for next lane
- OB-01 was fixed in the doc only; `theme_gates.py` still does not subtract "Dropped ids" from "Approved ids".
