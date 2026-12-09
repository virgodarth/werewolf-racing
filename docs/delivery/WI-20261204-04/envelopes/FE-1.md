## Stage return: WI-20261204-04/FE attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261204-04-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-08T08:10:01Z

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/check_sprites.py | code | clauses a to l, --report, --totals, --gates, --public-guard, --portraits, --concepts-only, --self-test (36 cases) |
| tools/art/pack_strips.py | code | 8-frame strip packer, alpha clean, lossless WebP and PNG, --scale for code-drawn art, --self-test |
| tools/art/requirements.txt | config | numpy==2.5.5, Pillow==13.0.0, resvg-py==0.5.0 from pip freeze in .venv-art (Python 3.15.2) |
| .gitignore | config | .venv-art/, art/work/, art/pilot/, .forge/ |
| art/concepts/visual-concepts.json | data | concepts for V001, W076, I131, N172 |
| art/batches/batches.json | data | 8 batches by the A-86 rule (25 x 7 + 20), no gates yet |
| docs/delivery/WI-20261204-04/evidence/doctor.json | evidence | forge_doctor in .venv-art: image local:codex-cli PRESENT (not verified), no API keys, no video route |
| art/pilot/code/{V001,W076,I131,N172}/ | asset (git-ignored) | code-drawn sets with provenance, rig SVG and anim JSON |
| art/work/pilot/board-{V001,W076,I131,N172}.png | board (git-ignored) | A-94 boards; Codex column empty with reason |
| docs/delivery/WI-20261204-04/pilot/pilot-report.md | report | 8 rows, A-97 measurements, decisions |
| docs/delivery/WI-20261204-04/pilot/checker-report.md | report | per-clause rows for the 4 code sets |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python -c "import numpy; from PIL import features; assert features.check('webp')" && test -s docs/delivery/WI-20261204-04/evidence/doctor.json && git check-ignore -q .venv-art art/work art/pilot | 0 | run per path (git check-ignore -q takes one path); no commit: CLAUDE.md, commit only when Virgo asks |
| T-FE-02 | .venv-art/bin/python tools/art/check_sprites.py --self-test | 0 | 36 cases pass; no commit |
| T-FE-03 | .venv-art/bin/python tools/art/pack_strips.py --self-test | 0 | no commit |
| T-FE-04 | .venv-art/bin/python tools/art/check_sprites.py --concepts-only --ids V001,W076,I131,N172 | 0 | no commit |
| T-FE-05 | .venv-art/bin/python tools/art/check_sprites.py art/pilot/code --report art/work/pilot-code-report.md | 0 | report mode; strict run exits 1 on I131 (e) |
| T-FE-06 | .venv-art/bin/python tools/art/check_sprites.py art/pilot/codex --report art/work/pilot-codex-report.md | 0 | 0 sets: Codex CLI AUTH_REQUIRED |
| T-FE-07 | .venv-art/bin/python tools/art/check_sprites.py art/pilot/code art/pilot/codex --report docs/delivery/WI-20261204-04/pilot/checker-report.md && test $(grep -c '^| \(V001\|W076\|I131\|N172\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8 | 0 | boards exist and are git-ignored |
| T-FE-08 | not run: waits for the pilot gate | - | - |
| T-FE-09 | not run: after batch 8 | - | - |
| T-FE-10 | not run: no card file received | - | - |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | T-FE-01 exit 0; requirements grep prints 2; resvg-py==0.5.0 pinned because the pilot used SVG rigs |
| AC-FE-02 | met | check_sprites.py --self-test exit 0 (clauses a to l, TC-01 to TC-08, TC-10, TC-12, TC-13 shapes) |
| AC-FE-03 | met | pack_strips.py --self-test exit 0 |
| AC-FE-04 | met | --concepts-only --ids exit 0 for the pilot roles |
| AC-FE-05 | not met | code route complete; Codex route has rows saying why (CLI not signed in), which (a) allows, but the pilot gate needs Virgo |
| AC-FE-06 | not met | waits for the pilot gate |
| AC-FE-07 | not met | waits for the pilot gate |
| AC-FE-08 | not met | after batch 8 |
| AC-FE-09 | n/a | no card file received |

### Assumptions
- The lane ran inline in the orchestrating session (ruling recorded), so no worktree or branch; nothing committed, per CLAUDE.md.
- Master stills attach the example sheet as the only image, style-only (ruling recorded).
- Code-drawn rigs share one clip timing table; each role's rig (body, costume, props, secondary bones) is hand-written.
- Pilot helper scripts (code_anims.py, code_pack.py, make_board.py) live in git-ignored art/work/, since the Brief's task list names no board tool.

### Open questions
- NEEDS-DECISION (pilot gate, Virgo): sign in the Codex CLI so route (a) can be piloted, or choose the route on this evidence; approved pilot roles (at least 3 of 4); A-97 numbers (I131 run centroid 51.0 fails 64 ± 12); A-88 per-role figure.
- resvg-py pinned (0.5.0) since the pilot used SVG rigs (AC-FE-01a).

### Handoff notes for next lane
- QA Part 1 gaps G-01 to G-16 are open for the orchestrator.
