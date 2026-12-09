## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** DC-2.md · **Date:** 2026-12-09T11:02Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | README.md, "Run locally" step 5, "Harness" code block, "Measure on a phone" steps 1-3 | Build, `vite preview` and the arena URL are described three times, with different flags (`--host`, `--host 127.0.0.1 --port 4173`, `--host 0.0.0.0 --port 4173`) and a different URL each time; the reader must work out which one to use (R3) | Keep one command and URL pattern; make the other two sections point to it | AC-DC-01 |
| OB-02 | S3-medium | README.md, first screen: Why ("before any screen exists") and Target | Why still says no screen exists, while What now says the arena exists; Target lists only engine commands and gives no arena target or `npm run e2e` (F1, F3) | Align Why with What; add the arena target if it belongs on the first screen | AC-DC-01 |
| OB-03 | S3-medium | README.md, "Arena" intro and "Harness" table: "R-004", "FR-31", "Task 3.a comparison", `cam` values A to D | IDs are not defined or linked in this README; the `cam` row says options A to D exist but not what they are (R2) | Link or define each once; name what A to D mean or say where to read it | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt (git diff against 3da12d7) | doc | README.md and design-spec.md read in full; design-spec.md erratum blocks match Brief AC-DC-02 and the spec's own earlier figures (no finding) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Diff read | `git -C <worktree> diff` | 0 | 2 files, README +92/-6, spec +4 |
| Source spot checks | grep of src/arena (1,500 ms finish, five 40-code-point names), task-3a-report.md (reference phone not measured), Brief lines 103 and 152-153 | 0 | claims match; no invented figure found |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- Route OB-01 to the DC lane; OB-02 and OB-03 are Minor and may be applied in the same pass unless they change a fact.
