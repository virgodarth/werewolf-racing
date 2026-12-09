## Stage return: WI-20261204-04/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-04-v2 · **Skill:** engineering:code-review (check_sprites) · **Date:** 2026-12-09T03:18:05Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV2-01 | S4-low | tools/art/check_sprites.py:286-288 | 🟢 Nit from the RV1-03 fix. When `prompts` is malformed, the function returns before the strip sha256 loop, so strip mismatches go unreported. The role still fails (i), so only the detail lines change. | Optional: drop the `return` and skip only the per-item loop. | AC-FE-02 (i), TC-07 |
| RV2-02 | S4-low | tools/art/check_sprites.py:771-779 | 🟢 Nit from the RV1-05 fix. TC-13 says "a copy of the example sheet with one changed pixel", but the test points `EXAMPLE` at a different image (`good/idle.png`). The same sha256 path runs, so the guard is still proven. | Optional: copy the sheet, flip one pixel and point `EXAMPLE` at the copy. | TC-13 |
| RV1-07 | S4-low | tools/art/check_sprites.py:510-514 | 🟢 Open, as the coordinator chose. With `--batch` and several roots, the missing-role check runs per root, and a ruled role whose failing set is still in staging fails the batch. It does not block. | Collect present ids over all roots, and skip clause failures of ruled ids, or document that a ruled role has no folder. | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/review/cr1-fix.diff | diff | a0397d2..3da9276, reviewed |
| tools/art/check_sprites.py | code | working tree equals `feat/WI-20261204-04:tools/art/check_sprites.py` (diff empty); not changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-12 envelope) | python3 <nextjs-principal-agent>/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 blocking, 0 should-fix; not re-run: the fix adds no dependency |
| branch equals working tree | git show feat/WI-20261204-04:tools/art/check_sprites.py \| diff - tools/art/check_sprites.py | 0 | same; branch head 3da9276 |
| leftover `re` use | grep -n '\bre\.\|ID_RE' tools/art/check_sprites.py | 1 | no match |
| orchestrator's runs (reported, not re-run) | --self-test; public/art/sprites --gates --public-guard; --totals; art/pilot/code --ids ...; staging --batch k = 1 to 8 | 0 | 48 ok, 0 FAIL; 195 roles pass, including the wider (j) scan of the rigs |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | met | clauses (a) to (l), --totals, --gates, --public-guard, --portraits, --concepts-only, --report and --self-test match the Brief; RV1-01 to RV1-06 are closed |
| AC-FE-07 | met | RV1-07 is an open S4 note, not a gap in the AC |

### Assumptions
- `main` is still checked out. I read the branch content through the working tree, which is identical to the branch file. I did not switch branches or commit.

### Open questions
- None

### Handoff notes for next lane
- Verified fixed: RV1-01 (rig .svg scanned for (j)), RV1-02 (lossless check by RIFF chunk), RV1-03 (rig and anim required, malformed prompts fail (i)), RV1-04 (--report keeps non-role failures, exit 1), RV1-05 (x = 49, sha256 exit 2 and --totals N tests), RV1-06 (docstring v2, dead code removed) at 3da9276. Note: under --batch, a batch role with no folder and no ruling now makes --report exit 1. That is stricter than the Brief's wording, and it is the safer reading.
- QA: TC-01 to TC-14 can run against 3da9276. FE may pick up RV2-01, RV2-02 and RV1-07 later; none blocks.
