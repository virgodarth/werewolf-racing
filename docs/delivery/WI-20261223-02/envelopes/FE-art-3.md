## Stage return: WI-20261223-02/FE attempt 3

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-23T14:29Z

FE/art progress record 3, after Virgo's sheet gate 1 answer. Branch `feat/WI-20261223-02-art`, new commits b6d2e34 (sheets approved and committed), a4eacdf (8 pilot sets, mounts, pilot report), 6d5a328 (`--all` default folder). **All 8 pilot sets are staged in `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear`**: FE/code can run AC-FE-11 now. Stopped at **sprite gate 1**: the 8 sets, the projection and the cap wait for Virgo. Nothing is under `public/`; `gates.md` has no cap row.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-3-01 | S3-medium | I149, N178 sets | The mounted riders still run their normal leg cycle above the mount; the kirin body and the carriage front hide most of the legs, but the rider is not seated. The mount moves by its own bones (kirin trot and tail; carriage puffs and lantern) | Virgo judges at sprite gate 1; a seated pose needs a new anim clip per mounted role (A-544 allows keyframes) | AC-FE-35 |
| FE-art-3-02 | S4-low | rig_animate plugin QA, I149 and N178 | The plugin's own `ground_row` check fails for mounted rigs, because the rider's ground (`data-ground` 53) is not the mount's (61). The packed strips' bottom edge is on y = 120 (`--check-mounts` and `check_sprites.py` exit 0); the flag is kept in provenance `plugin_qa` like the other plugin flags | None needed; recorded | AC-FE-35 |
| FE-art-3-03 | S4-low | I149 set vs its sheet | By the coordinator's ruling the kirin in I149's set is the traditional one (scales, lion-like head, flames at the hooves), not the unicorn-like kirin on its approved sheet; I149's `extras.md` row keeps the sheet's wording, the 10 later kirin rows ask for the traditional one | None; recorded for the closing report | AC-FE-35 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| art/concept-sheets-newyear/gates.json | doc | gate 1, 2026-12-23, Virgo's words verbatim from handoff.md: "I149 Shadow King,N178 Broken Crown,V001 Seer,W076 Alpha Wolf"; approved the 4 |
| art/concept-sheets-newyear/{V001,N178,I149,W076}/ | doc | sheet.webp + provenance.json (family, extra), 1.3 MB in all, committed (Q-167) |
| art/themes/newyear/extras.md | doc | the 10 later kirin rows ask for the traditional kirin ("More traditional kirin"); mounts list accepted |
| art/themes/newyear/mounts/mt-kirin.svg, mt-cloudcarriage.svg | code | the two mounts, with bones (mk_*, cc_*) |
| art/themes/newyear/kit/nk-coins.svg, nk-scarf.svg, hd-sparkler.svg; kits.md | code | strengthened at 1x (ruling); W095 scarf and I156 sparkler moved in their rows |
| tools/art/theme_gates.py, theme_contact.py, check_sheets.py | code | `--check-mounts` measures the bottom edge on y = 120 (it was off by one); contact rows name the rider scale; `--all` defaults to the theme's folder |
| docs/delivery/WI-20261223-02/pilot-report.md | doc | 8 sets' bytes, projection 9,135,842 B, link to perf/frame-rate-pilot.md |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear/{V001,W076,I149,N178,V020,W095,I156,V028} | screenshot | the 8 staged sets (git-ignored); PILOT_DIR |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/sprite-gate-1-contact.png | screenshot | sprite gate 1 contact sheet: each role's normal idle and New Year idle at 4x, idle and run at 2x, the sheet beside each outfit, the four part ids of each kit, the rider scale of each mounted role |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| gate record | `grep` of handoff.md "WI-20261223-02 sheet gate 1" | 0 | quotes match the coordinator's relay |
| approve x4 | `check_sheets.py --theme newyear --approve ID --take <main>/art/work/concept-sheets-newyear/ID/p1-t1 --gate 1` | 0 x4 | sheets written, takes deleted |
| AC-FE-31 at 6d5a328 | `$P/check_sheets.py --theme newyear --all && $P/check_sheets.py --theme newyear --ledger-span "$(cat $D/forge-ledger-lines.txt)" --max 240 && test -z "$(git ls-files public src \| grep -i sheet.webp)"` | 0 | 4 sheets; 4 calls since line 352 |
| test (red) theme_contact rider label | self-test with the new case, before the code | n/a | written with the code in one step; the case passes and is in the self-test |
| self-tests at 6d5a328 | sheet_prompt, check_sheets, sheet_board, hat_rig, code_pack, theme_contact, theme_gates `--self-test` | 0 x7 | PASS (AC-FE-30 and AC-FE-32 commands) |
| sprites check | `.venv-art/bin/python tools/art/check_sprites.py $S` | 0 | 8 role folders; earlier runs failed (g) on the mounted run cells until the mount bones moved, see Assumptions |
| AC-FE-33 | `check_sprites.py $S && theme_gates.py --theme newyear --pilot-report $D/pilot-report.md $S` | 0 | PASS |
| kits | `theme_gates.py --theme newyear --check-kits $S` | 0 | PASS, 4 of 120 rows |
| sheets | `theme_gates.py --theme newyear --check-sheets $S` | 0 | PASS (sheet sha256 and colour rule) |
| mounts | `theme_gates.py --theme newyear --check-mounts $S` | 0 | 2 mounted sets, rider 0.75, every cell's bottom edge on 120 |
| expect | `theme_gates.py --theme newyear --expect outfits\|kits $S public/art/themes/newyear` | 1, 1 | 71 outfits and 116 kits not drawn yet (T-FE-35, T-FE-37) |
| AC-FE-37 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat $B HEAD -- public/art/sprites)" && $P/check_sheets.py --theme newyear --ledger-span 352 --max 240 --sheets-only` | 0 | 0 bytes changed; 4 calls, all sheet takes |
| Christmas | `check_sheets.py art/concept-sheets --all` | 0 | checked 75 sheets |
| frame rate (AC-FE-11) | not run | - | FE/code's run; the 8 sets are ready |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/code |
| AC-FE-02 | n/a | FE/code |
| AC-FE-03 | n/a | FE/code |
| AC-FE-04 | n/a | FE/code |
| AC-FE-05 | n/a | FE/code |
| AC-FE-06 | n/a | FE/code |
| AC-FE-07 | n/a | FE/code |
| AC-FE-08 | n/a | FE/code |
| AC-FE-09 | n/a | FE/code |
| AC-FE-10 | n/a | FE/code |
| AC-FE-11 | n/a | FE/code; FE/art staged the 8 sets in /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear |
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
| AC-FE-30 | met | the AC command exits 0 at 6d5a328 |
| AC-FE-31 | not met | the AC command exits 0 at 6d5a328 for the 4 approved sheets; the other 71 come at T-FE-36 |
| AC-FE-32 | met | the AC command exits 0 at 6d5a328 |
| AC-FE-33 | not met | the AC command exits 0 at a4eacdf, but the report lacks AC-FE-11's frame-rate figures until FE/code runs it |
| AC-FE-34 | not met | `--check-kits` exit 0 (4 kits); `--expect kits` exit 1 until T-FE-35 |
| AC-FE-35 | not met | check_sprites, `--check-sheets`, `--check-mounts` exit 0 on the 4 outfits; `--expect outfits` exit 1 until T-FE-37 |
| AC-FE-36 | not met | T-FE-38; no cap row |
| AC-FE-37 | not met | the AC command exits 0 at 6d5a328; it is checked again at T-FE-38 |

### Assumptions
- The coordinator wrote the gate-1 decision into handoff.md; I wrote `gates.json` from those verbatim words and ran `--approve` on that basis (its instruction), not on an agent report.
- Outfit rigs were made by editing copies of the normal rigs from the approved sheets, as Christmas did; the edits were applied by a one-off script in the session scratchpad, and the resulting rig and anim files are in each staged set (and in `<main>/art/work/rigs-newyear-outfits/`).
- Mounted roles: the rider is the normal rig scaled to 0.75 about (32, 29), so its feet stand at y 53 (`data-ground` 53, `data-rider-scale` 0.75); the mount is drawn into the root bone with its feet on y 61, so the strip's bottom edge is y = 120 like every normal set. The mounted roles get their own anim file: the normal anim plus run and idle keyframes for the mount's bones (A-544). Without that motion, `check_sprites.py` (g) failed the run cells as near-duplicates.
- `--check-mounts` had an off-by-one: the normal sets' lowest opaque row is 119 (bottom edge 120). Fixed and its self-test corrected.
- Projection: every file of a set counts, as it would ship. The mounted outfits are smaller than the unmounted ones (−4,006 B), so the mount term lowers the projection. 9,135,842 B is under the 10,000,000 B warning, so the report carries no warning.
- W095 as the four-legged stand-in and the kit-part strengthening are coordinator rulings.

### Open questions
- **Sprite gate 1 (NEEDS-DECISION, Virgo):** on `evidence/fe/sprite-gate-1-contact.png`: approve, reject (one redraw) or drop each of the 8 sets; set the folder byte cap (projection 9,135,842 B; Christmas used about 7.05 MB), recorded as the `cap` row of `art/themes/newyear/gates.md`. FR-222's cut steps 3 to 5 also need his word if the frame-rate run misses 55 fps.
- Are the mounted riders acceptable running above the mount (FE-art-3-01), or should each mounted role get a seated clip?

### Handoff notes for next lane
- FE/code: `PILOT_DIR=/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear` now holds all 8 sets (4 outfits, 2 of them mounted, 4 kits, 2 with a pet). Put the figures in `docs/delivery/WI-20261223-02/perf/frame-rate-pilot.md`; FE/art adds them to `pilot-report.md` (AC-FE-33).
- Next FE/art steps after sprite gate 1: write the cap row and the gate row from Virgo's words, move approved sets to `public/art/themes/newyear/` and `index.json` (T-FE-38); T-FE-35 (116 kit rows); T-FE-36 (sheet batches of 36 and 35; the 10 later kirin rows ask for the traditional kirin).
- `.venv-art` in the art worktree is an untracked symlink; never `git add` it.
