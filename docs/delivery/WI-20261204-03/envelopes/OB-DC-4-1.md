## Stage return: WI-20261204-03/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** observer · **Observes:** DC-4.md · **Date:** 2026-12-10T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC4-01 | S3-medium | `DC-4.md` finding DC1-04; `README.md` "App" section, link to ADR-004 | DC1-04 names only the Brief link as dangling. `ADR-004-host-screens-plain-dom-shell.md` is also untracked and absent on `feat/WI-20261204-03` (`git ls-files` finds neither). This repeats OB-DC3-01, not folded in | Add ADR-004 to DC1-04: commit it with the Brief | AC-DC-01 |
| OB-DC4-02 | S3-medium | `README.md` line 101 ("Without the query parameters, `arena.html` lists the allowed ranges...") and line 191 ("With a missing or out-of-range `n`, `seed` or `clock`...") | Same harness behaviour described twice; repeats OB-DC3-02, unchanged | Keep one, refer to it from the other | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `README.md` @ `4badb131` (worktree `wi03-int-wt`, branch `feat/WI-20261204-03`) | doc | Read whole. First screen gives why, what, target and scope |
| `docs/discovery/werewolf-chase/design/design-spec.md` @ `4badb131` | doc | Read the added lines (diff vs main) |
| `DC-4.md` | doc | Claims compared with the files |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Docs unchanged since DC-3 | `git diff 00df6ea 4badb13 --stat -- README.md design-spec.md` | 0 | Empty, as DC-4 says; both DC commits are ancestors of HEAD |
| Spec adds only | `git diff main -- design-spec.md` counted with grep | 0 | 0 removed lines; 12 non-blank added lines, 14 with the 2 blank quote lines. The added content matches the seven erratum bullets and AC-DC-02's items |
| No npm | `grep -nE '\bnpm (ci\|run\|test)\b\|\bnpx\b' README.md` | 1 | No match |
| Heading warning | `sed -n 120p README.md` | 0 | "## Deploy to GitHub Pages", the accepted heading (DC1-01) |
| Links | `git ls-files`, `ls` | 0 | Brief and ADR-004 not tracked on the branch (OB-DC4-01); `src/app/strings.ts`, `public/.nojekyll`, `playwright.config.ts` exist |
| Rubric F1-F5, R1-R6, S1-S4, D1-D2 | read-through | 0 | No S1 or S2 finding |

### Acceptance criteria status
None

### Assumptions
- doc_audit and rtm_gen results in DC-4.md were not rerun; the deploy commands were not run.
- Brief sections cited by the README ("Risk and rollout", FU-02) were not re-read; checked in OB-DC-3-1.

### Open questions
- None

### Handoff notes for next lane
- Commit ADR-004 together with the Brief so both README links resolve.
