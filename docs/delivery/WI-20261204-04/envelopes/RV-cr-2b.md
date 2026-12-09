## Stage return: WI-20261204-04/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-04-v2 · **Skill:** engineering:code-review (helpers) · **Date:** 2026-12-09T04:00:00Z

Re-review of the fix diff docs/delivery/WI-20261204-04/review/cr2-fix.diff (a0397d2..3da9276, tools/art/code_pack.py and tools/art/code_anims.py) against the attempt 1 findings RV2-01 to RV2-03 and RV2-09.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV2-04 | S4-low | tools/art/code_anims.py:37 | 🟢 Open from attempt 1. `el.tag.endswith("g")` also matches the root `{…svg}svg` element; harmless today because rig roots carry no `data-pivot`. | `el.tag.rsplit("}", 1)[-1] == "g"`. | AC-FE-10 (a) |
| RV2-05 | S4-low | tools/art/code_pack.py:29 | 🟢 Open from attempt 1. The plugin version "agent-sprite-forge 0.6.0" is hard-coded, so provenance would record a stale version after a plugin update without any error. | Read the version from the plugin manifest, or assert it against the installed plugin. | AC-FE-10 (b), Q-11 |
| RV2-06 | S4-low | tools/art/code_pack.py plugin_qa block | 🟢 Open from attempt 1. `plugin_qa` keeps only `id/status/value/threshold` of each failing check and drops any other field rig_animate reports. | Keep the whole check object for each failing check. | AC-FE-10 (b), A-99 |
| RV2-07 | S4-low | tools/art/pack_strips.py main, tools/art/code_pack.py main | 🟢 Open from attempt 1. The self-tests do not exercise the CLI exit codes of `main()`, and pack_strips does not test a frame wider than the cell. | Add `main([...]) == 1` cases: 7 frames, an existing out folder, and a 129 px wide frame. | AC-FE-03, AC-FE-10 |
| RV2-08 | S4-low | tools/art/code_pack.py main | 🟢 Open from attempt 1. A missing clip surfaces as a bare `KeyError` (`error: 'run'`), which names neither the role nor the problem. | Check for missing clips up front and raise `ValueError` naming the role and the clips. | AC-FE-10 (b) |
| RV2-10 | S4-low | tools/art/requirements.txt:1-3 | 🟢 Open from attempt 1. Versions are pinned without hashes; acceptable for a local, hand-run tool venv. | Optional: `pip-compile --generate-hashes` and `--require-hashes`. | AC-FE-01 |
| RV2-11 | S4-low | tools/art/code_anims.py:152-156 | 🟢 New, informational. Because the pilot check no longer skips, deleting a pilot role's folder under `public/art/sprites/` (the Brief's turn-off route, FR-31) makes `code_anims.py --self-test` fail for that role. This is the intended trade for no silent skip. | Optional: if a pilot role is ever withdrawn, remove its ROLE_SWING entry in the same change. No change needed now. | AC-FE-10 (c) |

None of these blocks.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/review/cr2-fix.diff | diff | reviewed in full |
| feat/WI-20261204-04 @ 3da9276 | commit | `git show 3da9276:tools/art/{code_pack,code_anims}.py` is byte-identical to the working tree (cmp exit 0) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-11 (orchestrator's run, not re-run) | .venv-art/bin/python tools/art/code_pack.py --self-test; .venv-art/bin/python tools/art/code_anims.py --self-test | 0 | 8 ok and 12 ok, including the new name check and the four pilot checks against public/art/sprites |
| working tree vs commit | git show 3da9276:tools/art/<f>.py \| cmp - tools/art/<f>.py | 0 | equal for both files |
| leftover numpy use | grep -n "np\." tools/art/code_pack.py | 1 | no matches |
| audit (from FE-12 envelope) | python3 <nextjs-principal-agent>/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | not re-run: the fix touches only Python tools, which audit_project.py does not cover |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | unchanged since attempt 1 |
| AC-FE-03 | met | unchanged since attempt 1 |
| AC-FE-10 | met | RV2-01, RV2-02 and RV2-03 closed at 3da9276; self-tests exit 0 |

### Assumptions
- Verified fixed at 3da9276: RV2-01 (code_pack.py:45-46, the stage folder is created beside the set folder after `out.parent.mkdir`, so the rename stays on one volume; the name check runs before the mkdir), RV2-02 (code_pack.py:43-44, spec names must equal `{rid}.rig.svg` and `{rid}.anim.json`, with a new self-test case), RV2-03 (code_anims.py:152-156, the pilot check reads committed public/art/sprites files and fails instead of skipping), RV2-09 (unused numpy import removed; no `np.` use left).
- main stays checked out; the files under review were compared byte for byte with commit 3da9276.

### Open questions
- None

### Handoff notes for next lane
- QA: TC-14 can now include the "another role's render folder" case and a set folder whose parent does not exist.
