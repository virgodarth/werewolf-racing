## Stage return: WI-20261204-04/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261204-04-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-08T15:49:24Z

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/code_anims.py | code | shared motion template, rig-driven, self-test reproduces the four pilot anim files (AC-FE-10a) |
| tools/art/code_pack.py | code | packs a render into a set with provenance, refuses an existing folder (AC-FE-10b) |
| tools/art/check_sprites.py | code | clause (k) uses the pinned 16-row table and the sheet sha256 (T-FE-12, A-101) |
| art/concepts/visual-concepts.json | data | 21 batch 1 concepts added |
| art/work/staging/batch-1/ | asset (git-ignored) | 25 sets: 21 new, 4 pilot copied unchanged |
| art/work/batches/batch-1-contact.png | board (git-ignored) | contact sheet with the 16 example characters |
| docs/delivery/WI-20261204-04/batches/batch-1-report.md | report | one row per role |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-11 | .venv-art/bin/python tools/art/code_anims.py --self-test && .venv-art/bin/python tools/art/code_pack.py --self-test | 0 | both self-tests pass; the four pilot anim files reproduce exactly; nothing committed (CLAUDE.md) |
| T-FE-12 | .venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py art/pilot/code | 0 | self-test passes with the 16-row table; pilot sets pass; nothing committed |
| T-FE-03 | .venv-art/bin/python tools/art/pack_strips.py --self-test | 0 | regression |
| T-FE-08 (before gate) | .venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-1 --batch 1 | 0 | 25 of 25 pass |
| AC-FE-04 | .venv-art/bin/python tools/art/check_sprites.py --concepts-only --batch 1 | 0 | |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-04 | met | concepts-only --batch 1 exit 0 |
| AC-FE-06 | not met | waits for gate 1 |
| AC-FE-07 | not met | staging check exit 0, report check exit 0, contact sheet present, no art/work file tracked; gate 1 is Virgo's |
| AC-FE-08 | not met | after batch 8 |
| AC-FE-09 | n/a | no card file |
| AC-FE-10 | met | T-FE-11 exit 0 |

### Assumptions
- Lane inline in the orchestrating session (ruling). Board and contact scripts stay in git-ignored art/work (A-103).
- Per-role minutes are the batch average; the rigs were drawn in groups.

### Open questions
- NEEDS-DECISION (batch 1 gate, Virgo): approve the batch 1 contact sheet and concepts, with the lookalike review; any retakes; the remaining A-97 numbers ((c), (f), (g), (k)).

### Handoff notes for next lane
- None
