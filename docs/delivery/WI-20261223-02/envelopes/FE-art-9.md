## Stage return: WI-20261223-02/FE attempt 9

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T10:30Z

This is the final art envelope for the FE/art kits lane. The work is on branch `feat/WI-20261223-02-art-kits`, in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132`, with HEAD at **afd2a22**. That commit places the lantern companion for 14 roles, as Virgo approved with "Yes, all 14 (Recommended)", and swaps their rows into `kits.md`.

All 195 New Year kit sets are placed under `public/art/themes/newyear/`, each behind a gate row that quotes handoff.md. The scene ACs (AC-FE-38 and AC-FE-39) live on `feat/WI-20261223-02-art-scene` at 7b00912. I re-ran their commands on a `git archive` of that commit, with the results below. I never ran `--approve`.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-9-01 | S4-low | `feat/WI-20261223-02-art-scene` at 7b00912, `check_layers.py --self-test` | AC-FE-38's self-test reads Virgo's plate, `docs/delivery/WI-20261223-02/design/reference/virgo-tet-market-plate.webp`. That file is not in git at 7b00912, so on a clean checkout the self-test fails with FileNotFoundError. With the plate copied in from the main checkout, it passes. Virgo answered "Commit them" for the plate and mockup | The scene lane commits the plate and the mockup (his words) | AC-FE-38 |
| FE-art-9-02 | S4-low | AC-FE-53, 54, 55 and 61 command text | The Brief's commands name `art/work/staging/newyear`. This lane staged its batches as `newyear-gate2`, `newyear-gate3` and `newyear-harder`, and every batch passed there (FE-art-6, 7 and 8). The final evidence below runs the same checks over the placed folder, which holds every set | None. The placed folder is the superset | AC-FE-53, 54, 55, 61 |
| FE-art-9-03 | S4-low | the kit pilot set W076 in PILOT_DIR | Since the occlusion check was corrected (FE-art-6-01), the superseded pilot W076 shows 1 px over the face. It was never placed; the placed W076 is the redraw, which passes | None | AC-FE-52, AC-FE-61 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| public/art/themes/newyear/ (195 role folders, index.json, celebrate.json) | code | 8,433,078 B in the role folders and JSON files, `bg/` and `anim/` excluded; cap row 10,000,000 B |
| art/themes/newyear/gates.md | code | rows `pilot` ×4, `celebrate pilot`, `cap`, `2`, `celebrate 2`, `3`, `celebrate 3`, `3 update`, each quoting handoff.md |
| art/themes/newyear/kits.md | code | 195 rows; parts, Item column (up to 2 items), mount, aura, eye line, prop |
| tools/art/hat_rig.py, theme_gates.py, code_anims.py, code_pack.py, theme_contact.py, check_sprites.py, kit_batch.py | code | the set tools, each with a self-test |
| docs/delivery/WI-20261223-02/kit-gate-2-report.md, kit-gate-3-report.md, kit-gate-3-try-harder.md | doc | gate reports |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-gate-2-board-*.png, kit-gate-3-board-*.png, kit-gate-3-try-harder-board.png | screenshot | the boards Virgo approved |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| AC-FE-32 at afd2a22 | `$P/code_anims.py --self-test && $P/code_pack.py --self-test && $P/hat_rig.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_sprites.py --self-test` | 0 | PASS |
| --check at afd2a22 | `theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md --handoff <main checkout handoff.md>` | 0 | PASS |
| AC-FE-36, FINAL=1, at afd2a22 | the AC command: `check_sprites.py`, `--check`, `--check-kits`, `--check-unchanged`, `--check-mounts`, `--check-auras`, `--celebrate-list --verify`, then `--expect kits\|mounts\|auras\|celebrate`; `--handoff` points at the main checkout | 0 | PASS: 195 of 195 |
| AC-FE-37 at afd2a22 | the AC command | 0 | PASS. No change under `public/art/sprites`; forge ledger 398 lines = forge-ledger-lines-v3.txt; no sheet or plate under `public/` or `src/` |
| AC-FE-61 at afd2a22 | `--check-occlusion public/art/themes/newyear`, in 7 shards | 0 | 195 sets; 0 kit pixels over a face or prop; 0 overlapping frames |
| visible item at afd2a22 | `--check-visible public/art/themes/newyear`, in 7 shards | 0 | 195 sets; each role's best item 30 to 1,007 px (line 30) |
| check_sprites at afd2a22 | `check_sprites.py public/art/themes/newyear` | 0 | 195 role folders; 22 clause (k) warnings, none failing |
| AC-FE-39 at 7b00912 | `$P/check_layers.py $NY/bg $NY/anim --tag-band 0.99` on `git archive 7b00912` | 0 | PASS. s1 tag-band share 100.00%; layers 59,622 B, sheets 13,844 B, total 73,466 B; `bg/index.json` = ["s1"] |
| AC-FE-38 at 7b00912 | `layer_prompt.py`, `layer_export.py`, `check_layers.py --self-test` on `git archive 7b00912` | 1 | `check_layers.py` needs the plate, which is not in git (FE-art-9-01). It passes (0) with the plate copied in. `layer_prompt`, `layer_export` and `s1_artboards` exit 0 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-32 | met | The AC command exits 0 at afd2a22 |
| AC-FE-34 | met | 195 of 195 `kits.md` rows, each with at least one visible part (`--check-visible` exits 0 over 195). `--check-kits` and `--check-unchanged` exit 0 over the placed folder at afd2a22, and passed over each staged batch (FE-art-6, 7, 8) |
| AC-FE-36 | met | The FINAL=1 command exits 0 at afd2a22. Every set has a gate row quoting handoff.md. Folder 8,433,078 B, under the 10,000,000 B cap row. celebrate.json lists 195 |
| AC-FE-37 | met | The AC command exits 0 at afd2a22 |
| AC-FE-38 | met, with FE-art-9-01 | The scene lane recorded it met at 7b1ebe0. At 7b00912 the self-tests pass only once the plate is present; committing the plate makes the command pass on a clean checkout |
| AC-FE-39 | met | `check_layers.py $NY/bg $NY/anim --tag-band 0.99` exits 0 on 7b00912 at 100.00%. S1 was placed at dc15edf after background gate 1 ("Approve as is (Recommended)"; motion "Approve all (Recommended)") |
| AC-FE-52 | met | at 893cfab (FE-art-5); Virgo approved the pilot gate |
| AC-FE-53 | met | `--check-mounts` exits 0 over the placed folder at afd2a22. There are 15 leaders: 11 on a lân, 4 in a kiệu, rider scale 0.75, seated in all five clips, mount base at y = 120. Face size: Virgo answered "OK as drawn (Recommended)" |
| AC-FE-54 | met | `--check-auras` exits 0 at afd2a22. Exactly the 21 Q-200 (a) roles carry the aura |
| AC-FE-55 | met | `check_sprites.py` exits 0 over 195 sets at afd2a22. Every set has `celebrate.webp` (≤ 4,000 B; the largest staged was 2,234 B), and `celebrate.json` is regenerated and verified |
| AC-FE-61 | met | `--check-occlusion` exits 0 over the 195 placed sets at afd2a22: 0 px, 0 overlapping frames |

### Assumptions
- **Visible item measure.** "Clearly visible" means at least 30 px at 64 px, the median of the 8 idle frames (FE-art-6). The 14 light-kit roles also carry the lantern companion, which Virgo approved.
- **Scene measurements.** The AC-FE-38 and AC-FE-39 results were measured on an extract of 7b00912 (`git archive`), not in that branch's worktree.

### Open questions
- None for this lane. FE-art-9-01 belongs to the scene lane: commit the plate and the mockup, as Virgo asked.

### Handoff notes for next lane
- **Merge order:** merge `feat/WI-20261223-02-art-kits` (afd2a22) and `feat/WI-20261223-02-art-scene` (7b00912). Both touch `tools/art/check_layers.py` history from 94cf8e7. The kits branch did not change `check_layers.py`, `layer_*.py` or `bg/`, apart from `bg/index.json`, which both branches started from `[]`; the scene branch sets it to ["s1"]. Expect no conflict in the kit files.
- **FE/code:** `public/art/themes/newyear/index.json` and `celebrate.json` list all 195 roles.
- `.venv-art` in the worktree is an untracked symlink. Never `git add` it.

ENVELOPE FE-art-9.md PASS S1/S2=0
