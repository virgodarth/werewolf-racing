## Stage return: WI-20261204-04/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-04-v2 · **Skill:** engineering:code-review (helpers) · **Date:** 2026-12-09T03:30:00Z

Scope: tools/art/pack_strips.py (AC-FE-03), tools/art/code_anims.py and tools/art/code_pack.py (AC-FE-10), tools/art/requirements.txt and .gitignore (AC-FE-01, A-98). check_sprites.py excluded (second reviewer). Verdict "Approve with nits": no S1 or S2. The S3 items below should be fixed before the code is committed, but they do not block.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV2-01 | S3-medium | tools/art/code_pack.py:45, :65-66 | 🟡 When the set folder's parent does not exist yet (the first role written into a new `art/work/staging/batch-<k>/`), `mkdtemp(dir=None)` puts the stage folder in the system temp dir, and `stage.rename(out)` then moves it across filesystems. On Linux with a tmpfs /tmp, or any other temp volume, this fails with `OSError: EXDEV` and the role exits 1. It works on this Mac only because $TMPDIR and the repo share one APFS volume. The self-test does not catch it, because its temp dir is the same volume. | Move `out.parent.mkdir(parents=True, exist_ok=True)` above the `mkdtemp` call, and always pass `dir=out.parent`. | AC-FE-10 (b), TC-14 |
| RV2-02 | S3-medium | tools/art/code_pack.py:42-44, :53-54 | 🟡 Misunderstood (partial): the spec files are taken from whatever `rig-report.json` names. The code checks only that there are two of them. It does not check that they are `<rid>.rig.svg` and `<rid>.anim.json`. If a render folder from another role is passed by mistake, the code writes a set labelled `rid` with another role's rig, anim file and spec hashes, and check_sprites (i) still passes, because those hashes match the copied files. | After building `specs`, require `sorted(p.name for p in specs) == [f"{rid}.anim.json", f"{rid}.rig.svg"]`. Otherwise raise `ValueError(f"{rid}: render is for {names}")`. Add one self-test case. | AC-FE-10 (b), DRV-06 |
| RV2-03 | S3-medium | tools/art/code_anims.py:151-156 | 🟡 The regression guard (pilot anim files come out byte-identical) reads only `art/pilot/code/`, which is git-ignored (A-98). In any fresh clone, or for QA and CI, it is skipped silently, so the claim behind ROLE_SWING ("their sets re-render the same") goes unproven there. The committed copies exist: a focused check run by this review found that `public/art/sprites/<id>/<id>.anim.json` equals `anim(id, <id>.rig.svg)` for V001, W076, I131 and N172. | Check `public/art/sprites/<id>/` first, falling back to `art/pilot/code/<id>/`. Print a `skip` line when neither exists, so a skip is visible. | AC-FE-10 (a), A-100 |
| RV2-04 | S4-low | tools/art/code_anims.py:37 | 🟢 `el.tag.endswith("g")` also matches the root `{…svg}svg` element (and any other tag ending in "g"). Harmless today, because rig roots carry no `data-pivot`. | `el.tag.rsplit("}", 1)[-1] == "g"`. | AC-FE-10 (a) |
| RV2-05 | S4-low | tools/art/code_pack.py:29 | 🟢 The plugin version "agent-sprite-forge 0.6.0" is a hard-coded string. After a plugin update, provenance would record the wrong tool version without any error. | Read the version from the plugin's manifest at run time, or assert it against the installed plugin in `pack_role`. | AC-FE-10 (b), Q-11 |
| RV2-06 | S4-low | tools/art/code_pack.py:58-60 | 🟢 `plugin_qa` keeps only `id/status/value/threshold` of each failing check. Any other field from rig_animate (message or detail text) is dropped, so provenance is not "as rig_animate reported it". The batch report's verbatim quote (A-99) must therefore come from rig-report.json, not provenance. | Keep the whole check object: `[c for c in checks if c["status"] not in ("pass", "skipped")]`. | AC-FE-10 (b), A-99 |
| RV2-07 | S4-low | tools/art/pack_strips.py:146-165, tools/art/code_pack.py:128-146 | 🟢 Neither self-test calls `main()`. The CLI exit codes in the frozen API (exit 1 on a wrong frame count, a missing clip or an existing set folder; exit 2 on usage) are not exercised. code_anims.py does test its `main`. In addition, the pack_strips self-test covers "taller than the cell" but not "wider than the cell". | Add `main([...]) == 1` cases: 7 frames (pack_strips), an existing out folder (code_pack), and a 129 px wide frame (pack_strips). | AC-FE-03, AC-FE-10 |
| RV2-08 | S4-low | tools/art/code_pack.py:142 | 🟢 A missing clip surfaces as `KeyError` and prints `error: 'run'`, which names neither the role nor the problem. | Check `missing = set(ANIMS) - set(clips["clips"])` and raise `ValueError(f"{rid}: render lacks clips {missing}")`. | AC-FE-10 (b) |
| RV2-09 | S4-low | tools/art/code_pack.py:74 | 🟢 `import numpy as np` in `self_test` is unused. | Delete it. | - |
| RV2-10 | S4-low | tools/art/requirements.txt:1-3 | 🟢 Versions are pinned without hashes. This is acceptable for a local, hand-run tool venv; noted for supply-chain hygiene. | Optional: `pip-compile --generate-hashes` and install with `--require-hashes`. | AC-FE-01 |

Spec compliance summary:
- Missing: none. Every clause of AC-FE-01 (a, b), AC-FE-03 and AC-FE-10 (a, b, c) is in the diff.
- Extra: `.gitignore` adds `.forge/`, which the Brief does not list. It is covered by the orchestrator's recorded ruling of 2026-12-08T08:09Z in run-ledger.md (plugin bookkeeping), so no finding.
- Misunderstood: RV2-02 (spec files not tied to the role id) and RV2-06 (plugin_qa trimmed).
- Security: no auth, network, secrets or deserialization of untrusted data. The XML is parsed by stdlib expat (no external entity fetch) from the project's own rigs. The paths come from the project's own render output. No tier escalation: nothing in the diff reaches `src/` or a shared contract.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/review/cr2.diff | diff | reviewed in full; working-tree files byte-match the diff |
| tools/art/pack_strips.py, tools/art/code_anims.py, tools/art/code_pack.py, tools/art/requirements.txt, .gitignore | code | scope of this review |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-12 envelope) | python3 <nextjs-principal-agent>/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 blocking, 0 should-fix (static scan; not re-run: no FE code changed after the envelope) |
| T-FE-03 (copied from FE-12 envelope) | .venv-art/bin/python tools/art/pack_strips.py --self-test | 0 | self-test PASS |
| T-FE-11 (copied from FE-12 envelope) | .venv-art/bin/python tools/art/code_anims.py --self-test && .venv-art/bin/python tools/art/code_pack.py --self-test | 0 | both PASS |
| diff vs working tree | extracted the added lines of each file from cr2.diff and compared them with tools/art/*.py and the tail of .gitignore | 0 | identical |
| RV2-03 focused check | .venv-art/bin/python -c "...code_anims.anim(r, public/art/sprites/r/r.rig.svg) == committed r.anim.json for r in ROLE_SWING" | 0 | True for V001, W076, I131, N172 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 (a, b) | met | requirements.txt pins numpy 2.5.5, Pillow 13.0.0, resvg-py 0.5.0; .gitignore lists .venv-art/, art/work/, art/pilot/ |
| AC-FE-03 | met | interface, nearest --scale, baseline 119 / x = 64 centring, alpha cleaning, lossless WebP and PNG with a round-trip check, refuses != 8 frames; self-test asserts against check_sprites (b) to (e) |
| AC-FE-10 | met | (a) template, 8 frames per clip, pivots from the rig, per-role table, exit 1 naming the role; (b) packing, copies, provenance fields, refuses an existing folder (RV2-01, RV2-02 to fix); (c) both self-tests present and assert real outcomes |

### Assumptions
- The checkout is on `main`, not `feat/WI-20261204-04`. The files under review are untracked working-tree files, and they byte-match cr2.diff, so the review stands for that content.
- The prompt names reference files (review-dimensions.md, security-review.md, version-awareness.md). The installed engineering:code-review skill ships only SKILL.md, so its four built-in dimensions were used. No `principles.md` or `conventions.md` steering is approved, so no rule IDs are cited.
- The dependency pins were not checked against upstream advisories (no web lookups allowed).

### Open questions
- None

### Handoff notes for next lane
- FE: RV2-01 to RV2-03 are small fixes (about 10 lines in total) and should land before the commit. The S4 items are optional.
- QA: TC-14 should run code_pack.py with a set folder whose parent does not exist (RV2-01).
