## Stage return: WI-20261223-02/FE attempt 5

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T04:52Z

FE/art progress record 5. Branch `feat/WI-20261223-02-art`: f386b14 (T-FE-46 and T-FE-54, revision 3 set tools), 893cfab (T-FE-38 first run, T-FE-34 report), 94cf8e7 (T-FE-47 revision 3.1). The kit pilot (task 1) is staged and stopped at the **kit pilot gate**. Task 2 (S1 layers in Claude Design, T-FE-48) has its tools and 16 briefs ready; no artboard is drawn yet. No `--approve`; under `public/` only the two `[]` index files.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-5-01 | S3-medium | kits.md, the 8 pilot rows | FR-216's leave-out rule plus the occlusion check leave most pilot roles one or two parts. 5 of 8 have no headwear (own headscarf, crown, halo, helmet, cap). V020 and W095 keep only the Goat: the check found V020's collar crossing its spear (83 px) and W095's collar on its ram (125 px) and its held item over the snout in victory | Virgo judges whether the look is enough at the kit pilot gate; a looser reading of the leave-out rule is his call (A-854) | AC-FE-52, AC-FE-61 |
| FE-art-5-02 | S3-medium | V020, W076, I156 | Rig scale below 1.00 (0.94, 0.96, 0.96) so the celebrate jump fits: rig_animate refuses a scale track under leg IK, so the clip cannot shrink alone and the whole set is smaller | Virgo judges at the gate (FR-286 allows 0.90) | AC-FE-55 |
| FE-art-5-03 | S3-medium | the mid layer's band | The ruling quoted to me (mid opaque at stage y 248 to 261) is in pre-horizon coordinates. At the lowered horizon (FR-300, design spec 2.1) I read it as: the mid art reaches the track at 1080p y 272, so mid is 108 to 272 (164 px, not FR-262's 144), opaque in rows 144 to 163 (y 252 to 272, behind the fence below its rail). check_layers.py and the brief enforce that | Coordinator confirms, or gives the band; FE/code draws mid at its own height either way | AC-FE-38, AC-FE-39 |
| FE-art-5-04 | S4-low | Claude Design route | A Design artboard is at most 8,000 px wide, so each 8,192 px layer is two 4,096 px tiles (design spec 2.1 allows it). PNG export is a person's action (Share › Export, 2× by default). Where no person exports, I would render the artboard's own SVG locally and say so in provenance | Coordinator: accept a local render of the artboard's SVG as "the export", or have Virgo export | AC-FE-38 |
| FE-art-5-05 | S4-low | earlier sets | Finding outside the pilot: V028's v2 kit (mai branch, collar, nón lá) covered its staff. Fixed only in the self-test fixture; V028 is not a pilot role | Its kit row at T-FE-35 avoids the staff | AC-FE-61 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/hat_rig.py | code | 12-column kits.md rows; `build_row`: kit, rig scale (the parts scale with it), the aura recoloured per faction, a seated mount; every added piece tagged |
| tools/art/code_anims.py | code | celebrate on idle's leg IK (hips and foot targets rise together); aura swirl tracks; seated riders stay seated in celebrate |
| tools/art/code_pack.py | code | provenance records kit parts, mount, rider scale, aura |
| tools/art/theme_gates.py | code | all 195 kit roles; --check-kits rebuilds every row; --check-unchanged (FR-290, back-piece ban FR-292); --check-auras; --check-mounts with celebrate and leaders only; --celebrate-list [--verify]; --expect kits\|mounts\|auras\|celebrate; revision 3 projection; --check-occlusion (NFR-152) |
| tools/art/theme_contact.py | code | kinds kit, aura, mounted with their parts |
| tools/art/layer_prompt.py, layer_export.py, check_layers.py | code | T-FE-47 revision 3.1 (Claude Design briefs, 2× export to WebP, the 2.1 bands and provenance) |
| art/themes/newyear/kits.md, aura/au-swirl.svg | code | the 8 pilot rows; the shared swirl |
| public/art/themes/newyear/index.json, bg/index.json | code | `[]` (A-831) |
| docs/delivery/WI-20261223-02/forge-ledger-lines-v3.txt | doc | 398 |
| docs/delivery/WI-20261223-02/pilot-report.md | doc | 8 sets' bytes and celebrate bytes, projection 9,920,600 B, links frame-rate-pilot-v2.md |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-pilot/ | screenshot | PILOT_DIR: the 8 kit pilot sets (git-ignored) |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-pilot-contact.png | screenshot | the kit pilot gate board: normal and New Year idle at 4x; idle, run, victory, celebrate at 2x; parts, mount, aura, rig scale |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/briefs/s1/*.md | doc | 16 Claude Design briefs for S1's 5 layers and 11 animation assets (git-ignored) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| test (red) hat_rig rows | self-test with the 12-column, aura and mount-row cases, before the code | 1 | fail |
| test (red) code_anims aura and celebrate scale | self-test before the code | 1 | fail (the celebrate-scale option was then removed: rig_animate refuses it) |
| test (red) theme_gates v3 | self-test with the v3 cases, before the code | 1 | fail |
| AC-FE-32 at 893cfab | `$P/code_anims.py --self-test && $P/code_pack.py --self-test && $P/hat_rig.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_sprites.py --self-test` | 0 | PASS |
| AC-FE-52 at 893cfab | `S=art/work/staging/newyear-pilot && check_sprites.py $S && --check-unchanged $S && --check-mounts $S && --check-auras $S && --pilot-report $D/pilot-report.md $S` | 0 | PASS |
| AC-FE-53 | `--check-mounts` over newyear-pilot (newyear not made yet) | 0 | 2 seated leaders |
| AC-FE-54 | `--check-auras` over newyear-pilot | 0 | 2 aura roles, none elsewhere |
| AC-FE-55 | `check_sprites.py` over newyear-pilot | 0 | 8 sets, celebrate 868 to 2,234 B; `art/work/staging/newyear` does not exist yet (exit 1 there) |
| AC-FE-61 | `$P/theme_gates.py --self-test && --check-occlusion` over newyear-pilot | 0 | 0 kit pixels over a face or prop; no overlapping parts |
| --check-kits | `theme_gates.py --theme newyear --check-kits art/work/staging/newyear-pilot` | 0 | 8 of 195 rows; each rig equals a rebuild |
| AC-FE-37 at 893cfab | `B=... && test -z "$(git diff --stat $B HEAD -- public/art/sprites)" && ledger lines = forge-ledger-lines-v3.txt (398) && no sheet.webp or virgo-tet under public or src` | 0 | PASS |
| AC-FE-38 at 94cf8e7 | `$P/layer_prompt.py --self-test && $P/layer_export.py --self-test && $P/check_layers.py --self-test` | 0 | PASS |
| contact sheet | `theme_contact.py --theme newyear art/work/staging/newyear-pilot --out art/work/contact/kit-pilot.png` | 0 | rig scale below 1.00: I156 0.96, V020 0.94, W076 0.96 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/code |
| AC-FE-02 | n/a | FE/code |
| AC-FE-03 | n/a | FE/code |
| AC-FE-04 | n/a | retired |
| AC-FE-05 | n/a | retired |
| AC-FE-06 | n/a | retired |
| AC-FE-07 | n/a | retired |
| AC-FE-08 | n/a | retired |
| AC-FE-09 | n/a | FE/code |
| AC-FE-10 | n/a | retired |
| AC-FE-11 | n/a | FE/code; PILOT_DIR is staged |
| AC-FE-12 | n/a | FE/code |
| AC-FE-13 | n/a | FE/code |
| AC-FE-14 | n/a | FE/code |
| AC-FE-15 | n/a | FE/code |
| AC-FE-16 | n/a | FE/code |
| AC-FE-17 | n/a | FE/code |
| AC-FE-18 | n/a | FE/code |
| AC-FE-19 | n/a | FE/code |
| AC-FE-20 | n/a | FE/code |
| AC-FE-21 | n/a | FE/code |
| AC-FE-30 | n/a | no sheets in revision 3; the tools are kept for Christmas and the ledger (T-FE-31) |
| AC-FE-31 | n/a | no New Year sheets (NG-100) |
| AC-FE-32 | met | the AC command exits 0 at 893cfab |
| AC-FE-33 | n/a | superseded by AC-FE-52 |
| AC-FE-34 | not met | 8 of 195 rows; T-FE-35 and T-FE-37 |
| AC-FE-35 | n/a | no outfit sets |
| AC-FE-36 | not met | nothing placed; no gate |
| AC-FE-37 | met | the AC command exits 0 at 893cfab; it reruns at each placement |
| AC-FE-38 | met | the AC command exits 0 at 94cf8e7 |
| AC-FE-39 | not met | S1 artboards not drawn yet (T-FE-48) |
| AC-FE-52 | met | the AC command exits 0 at 893cfab; the gate is Virgo's |
| AC-FE-53 | not met | the 2 pilot leaders pass; 13 leaders at T-FE-37 |
| AC-FE-54 | not met | the 2 pilot aura roles pass; 19 at T-FE-37 |
| AC-FE-55 | not met | 8 of 195 sets have celebrate |
| AC-FE-61 | not met | 0 over the 8 pilot sets; the batches follow |

### Assumptions
- The 15 leaders are delta §2's list and the 21 aura roles are Q-200 (a)'s, hard-coded in theme_gates.py (LEADERS, AURA_ROLES), as the Brief names them.
- celebrate: rise from min(12, headroom − 8) px down to 4 px, chosen per role by rendering. Where 4 px does not fit, the kits.md row's rig scale comes down; the clip cannot shrink alone. The cheer raises the back arm overhead and waves the front arm forward, since the front hand often holds the prop.
- --check-occlusion counts a pixel as covered when the full render shows the kit part's own colour over the face (head shapes below the eye line) or the prop, with those masks eroded by 2 px. The pixel route redraws outlines wherever shapes meet, which made 1 to 2 px of false hits per frame at a chin; a hat over the eyes still counts 92 to 187 px in the self-test.
- Neck pieces now draw under the head (z 38), so a tilting chin covers the collar instead of the collar covering the chin; the front arm hides part of it.
- The pilot sets are staged in the art worktree (`/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-pilot`), as the Brief's PILOT_DIR names; the superseded v1 and v2 sets stay in the main checkout's art/work.
- The fence stays 64 px (run-ledger ruling on OQ-1); mid as in FE-art-5-03.

### Open questions
- **Kit pilot gate (NEEDS-DECISION, Virgo):** the 8 sets on `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-pilot-contact.png`: approve or reject each set and its celebrate row; set the character cap (projection 9,920,600 B); judge FE-art-5-01 and 5-02.
- FE-art-5-03: confirm the mid band at the lowered horizon (108 to 272 at 1080p, opaque below its row 144).
- FE-art-5-04: may "the export" be a local render of the artboard's SVG, or does Virgo export each artboard from Claude Design?

### Handoff notes for next lane
- T-FE-48 (S1 in Claude Design): the briefs are in `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/briefs/s1/`. The canvas is the account's Design type (create_from_type, slug bcd2878f-a88d-4094-a616-8e39d8a5fd8a): one reference artboard for the plate, then each layer as two 4,096 px tiles and each sheet as its own artboard. Export each at 1x of the artboard, run `layer_export.py --png ... --asset NAME --artboard ID --stage /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-bg`, write a staged `bg/index.json` (["s1"]) and `bg/s1/anchors.json`, then `check_layers.py <stage>/bg <stage>/anim --tag-band 0.99 --exports <stage>/exports`. Decision time 28 Dec 12:00 (Q-202).
- FE/code: PILOT_DIR = `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-pilot`; LAYER_DIR not staged yet.
- `.venv-art` in the art worktree is an untracked symlink; never `git add` it.
