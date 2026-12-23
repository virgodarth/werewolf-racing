## Stage return: WI-20261222-01/FE attempt 1 (FE/art)

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T16:51Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FA-01 | S3-medium | Task 10.a, FAQ Q-05 | No hat role has four legs: all 120 hat rigs use the 14 biped bones, and none has a hand-written four-leg anim file. I161 Chupacabra, a hunched beast with a forward head, stands in | Virgo accepts the stand-in at gate 1, or names another role | AC-FE-21 |
| FA-02 | S4-low | I150 | The floating role walks; only its lantern wisps float. The Santa hat covers its grey top hat, because there is no room above it even at 0.90 | Virgo judges it at gate 1 | AC-FE-21 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/code_pack.py | code | `--theme`, `--source-rig`, `--sheet` add `theme`, `source_rig_sha256` and `sheet_sha256`; other fields unchanged |
| tools/art/hat_rig.py | code | inserts the one santa-hat group into `head` with translate, rotate and scale; optional rig scale 0.90 to 1.00 about data-anchor, so the feet stay on the ground; records data-rig-scale |
| tools/art/theme_contact.py | code | normal idle 4x, theme idle 4x, idle and run 2x, concept sheet, rig scale noted |
| tools/art/theme_gates.py | code | `--check`, `--check-sheets`, `--check-hats`, `--expect`; role lists parsed from WI-20261221-02's closing report (75/120, self-tested) |
| art/themes/christmas/santa-hat.svg | code | shared hat, no role identity colour |
| art/themes/christmas/gates.md | doc | empty gate table |
| docs/delivery/WI-20261222-01/art/pilot-report.md | doc | per role: what changed, rig scale, bytes, checker exits, plugin QA |
| art/work/staging/christmas/{V001,W076,I131,N172,V046,V056,I150,I161}/ | art (git-ignored) | 8 pilot sets |
| art/work/contact/christmas/gate-1-pilot.png | screenshot (git-ignored) | gate 1 contact sheet, for Virgo together with AC-FE-14's landscape pack |
| art/work/rigs/christmas/<id>/, art/work/build-christmas.sh | work files (git-ignored) | source rigs and the render and pack helper for the next batches |
| branch feat/WI-20261222-01-art: 3f9bd6b (T-FE-21), 397d1e5 (T-FE-22) | commit | from ffc6dc5 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 to T-FE-10 | FE/code agent | - | n/a |
| T-FE-21 | the AC-FE-20 command (4 self-tests) | 0 | 3f9bd6b; rerun on 397d1e5 exits 0 |
| T-FE-22 | `check_sprites.py art/work/staging/christmas` and the count ≥ 8; `theme_gates.py --check-sheets` and `--check-hats` on staging; `theme_contact.py` | 0, 0, 0, 0 | 397d1e5 (report only; the sets are git-ignored) |
| T-FE-23, T-FE-24, T-FE-25 | after gate 1 | - | not started |
| hands off | `git diff --stat ffc6dc5 HEAD -- public src e2e` is empty | 0 | nothing outside FE/art paths |
| test (red) | - | - | not recorded: each self-test was written in the same edit as its code, not run red first |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a: FE/code agent | - |
| AC-FE-02 | n/a: FE/code agent | - |
| AC-FE-03 | n/a: FE/code agent | - |
| AC-FE-04 | n/a: FE/code agent | - |
| AC-FE-05 | n/a: FE/code agent | - |
| AC-FE-06 | n/a: FE/code agent | - |
| AC-FE-07 | n/a: FE/code agent | - |
| AC-FE-08 | n/a: FE/code agent | - |
| AC-FE-09 | n/a: FE/code agent | - |
| AC-FE-10 | n/a: FE/code agent | - |
| AC-FE-11 | n/a: FE/code agent | - |
| AC-FE-12 | n/a: FE/code agent | - |
| AC-FE-13 | n/a: FE/code agent | - |
| AC-FE-14 | n/a: FE/code agent | - |
| AC-FE-15 | n/a: FE/code agent | - |
| AC-FE-16 | n/a: FE/code agent | - |
| AC-FE-20 | met | `code_pack.py`, `hat_rig.py`, `theme_contact.py` and `theme_gates.py --self-test` all exit 0 (the AC's command, on HEAD 397d1e5). The tests cover a quote missing from handoff.md, the byte caps, a wrong sheet sha, a second hat or one outside head, rig scale 0.85 and 0.89 refused, `--expect` with a dropped role and with 0 sets |
| AC-FE-21 | met | 8 sets: outfits V001, W076, I131, N172; hats V046 (plain), V056 (reaches row 8, scale 0.90), I150 (floating, scale 0.92), I161 (stands in for the four-legged role, FA-01). `check_sprites.py art/work/staging/christmas` exits 0 and the count is 8. The contact sheet is built but not yet shown to Virgo |
| AC-FE-22 | not yet: after gate 1 | - |
| AC-FE-23 | not yet: after gate 1 | - |
| AC-FE-24 | not yet: after gate 1 | - |
| AC-FE-25 | not yet: after gate 1 | public/art/sprites, src and e2e are untouched so far; no image model was called |

### Assumptions
- The branch was cut from main at ffc6dc5, by the orchestrator's ruling. It does not hold FE/code's recorded files, so forge-ledger-lines.txt is not on it.
- `.venv-art` is a symlink in the worktree to the main checkout's venv. It shows as untracked, because the `.venv-art/` ignore rule matches directories only. It is not committed.
- Outfit and hat lists come from the closing report's two sections. The self-test asserts 75 and 120, and that the 75 equal the roles with a concept sheet.
- Hat roles: the rig is scaled before the hat goes in, so the hat's transform is in the output rig's coordinates. Scaling wraps each slot in a plain transform group, and pivots are scaled, because rig_animate refuses transforms on bones. The anim's translate tracks are not scaled, a difference under 1 px at 0.90.
- Outfit roles keep rig scale 1.00. W076 and I131 have no room above the head, so their Santa caps sit back on the head instead of on top.
- "Normal idle at 4x" is read as 4x native: cell 0 enlarged to 256 px.
- XML parsing uses the stdlib ElementTree. A tool warned to use defusedxml, but the inputs are committed rigs and the tools' own SVG, and expat does not fetch external entities.
- Free disk was 13 GiB at the end, above the 5 GiB stop line.
- Only the nextjs skill's floors were checked, and nothing here touches Next.js or TypeScript. `audit_project.py`, `next build` and the screenshots of section 8 belong to FE/code.

### Open questions
- Gate 1: does Virgo accept I161 in place of the four-legged role (FA-01), and I150 with its top hat covered (FA-02)? (non-blocking)
- Each self-test was written with its code, not run red first. Nothing is known to be wrong, but this departs from the prompt's test-first rule.

### Handoff notes for next lane
- Show `art/work/contact/christmas/gate-1-pilot.png` and `docs/delivery/WI-20261222-01/art/pilot-report.md` to Virgo with the landscape gate pack. Nothing moves to `public/art/themes/christmas/` until his message is quoted in handoff.md and its row is in gates.md (T-FE-25).
- For batches: write the rig in `art/work/rigs/christmas/<id>/` (hat roles: `hat_rig.py ... --at X Y [--rotate] [--hat-scale] [--rig-scale]`), then run `art/work/build-christmas.sh <id> <n>` to render, pack with the theme fields and check. A cell has 112 rows (8 to 119), so a hat must keep native y ≥ 4 in every frame. pack_strips refuses a frame taller than that.
