## Stage return: WI-20261221-02/FE attempt 6

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T05:20:49Z

**Batch 2 is not finished and not ready for Virgo.** The Codex quota ran out at 05:19 UTC after 32 pictures. The error gives no reset time. 14 of the 26 roles have a sheet to put forward; 12 need one more call each at least. There is no board and no batch report yet.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-6-01 | S2-high | V009 p1-t2 | Codex returned RATE_LIMIT ("quota or rate limit"), no reset time. All image calls stopped, as told | Resume FE after the quota resets; first call is V009 p1-t2-r1 | AC-FE-05 |
| FE-6-02 | S3-medium | W086 p1-t1 | Unusable: faction and ability drawn as extra text | Redraw, wording below | AC-FE-05 |
| FE-6-03 | S3-medium | V009, I141, N181, V012, N182, W088, p1-t1 | Unusable: the face or body copies the sprite's blocks (square eyes, bars, an eye-side brown square, a side profile, jointed tube limbs). W088 also shows a crossed-out sword | Redraw, wording below | AC-FE-05 |
| FE-6-04 | S3-medium | N171 p2-t1, p2-t2 | Both put the fur on the correct arm only, in both views, which is Virgo's change. t1: natural face, but the pitchfork is on the wrong side of the back view. t2: pitchfork right, but a black bar for a nose and square eyes. One call is left for this role | Take 3; if it fails, choose between t1 and t2 | AC-FE-05 |
| FE-6-05 | S3-medium | N177 p1-t2, N180 p1-t1, V010 p1-t1, I140 p1-t1 | Usable fallbacks with a fault. N177: shoe colours swap feet on the back view (t1 has a misspelled hex, #F4F66F7). N180: the orb changes hands on the back view. V010: skin lighter than the sprite, gold dots on the cheeks. I140: grey rectangle on the cheek, skin warmer than the sprite | Redraw, wording below | AC-FE-05 |
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Open from earlier attempts; not re-run now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| art/work/concept-sheets/<id>/p*-t*/ | data | git-ignored; 32 new takes for the 26 roles, all kept; every one passed --fit at quality 90 |
| /private/tmp/claude-502/s/842704601406/scratchpad/b2/chg/ | data | the correction wordings, one file per take; also copied below because this folder is temporary |
| main at 2af880c + working tree | ref | uncommitted, per the override; no tool changed |
| board and batch-2-report.md | not made | a board needs a pick for all 26 roles |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted |
| T-FE-05, k = 2 | .venv-art/bin/python tools/art/check_sheets.py --ledger 2 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; 33 calls this attempt, 32 done, 1 failed, all $0. Exit 0 does not mean the batch is complete |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | 10.5 GiB free; work folder 278277300 bytes. It does not detect the quota |
| approved sheets | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot, then --batch 1 | 0, 0 | 4 and 20 sheets checked |
| audit | audit_project.py on the repository | 0 | no findings. The path in the prompt does not exist (exit 2); run from the loaded skill's own folder |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0; no batch 2 board drawn |
| AC-FE-04 | met | check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | 14 of 26 roles have a take to put forward; board and report wait on the quota |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- The override's quota rule (stop and report) beats the Brief's Q-02 (wait and continue).
- Square eyes, bars and other blocks copied from the sprite count as a changed face, as in batch 1 (V005, N171).
- Every correction is this lane's own wording, read off the sprite. Only "fur on one arm only, in both views" is Virgo's.
- N171 take 3 would carry Virgo's words first and then this lane's sentences on the face and the pitchfork.
- Skin and fur were sampled at one to four spots per take. Labels and arrows were seen at full size, not yet at zoom.

### Open questions
- When does the Codex quota reset, and should the FE lane resume then? The ChatGPT account's usage page should show it. Nothing else is needed from Virgo now.
- Disk: 10.5 GiB is free and work stops below 10. Free space fell about 0.4 GiB in this attempt, only part of it from these images. Freeing a few GiB would make the resume safe.

### Handoff notes for next lane
**14 roles with a take to put forward (not approved by anyone):** p1-t1 for W082, I137, N178, W084, N179, W085, V011, W087, I142, V013; p1-t2 for W083, V008, I138, I139.

Drop reasons for their first takes: W083 a flat human-shaped mask instead of a wolf's snout; V008 extra text "VILLAGE" and light skin; I138 a blank face with black blocks; I139 a red bar beside the cheek and in a panel.

Points for the report, to confirm at zoom:
- W082 fur darker and bluer than the sprite (about #626682 against #6C7C8E). W084 fur has a lavender tint.
- V011 has lilac hair the sprite does not show; its lilac nightcap became red. Two small lines on the chin.
- V008 skin still a little light (about #F3C59B against #E2B08A). V013 skin a little lighter and more orange (#E29A67 against #C68E62).
- Arrows that look wrong: "Lower body" on the horn (W082), bouquet (I137), crown (N178), scroll (W085), dreamcatcher (V011), spyglass (V008), parasol (I139), censer (I138), jacket edge (V013). "Weapon" on the kilt (W082), skirt (I137), trousers (N178, V013), coat (W085), boot (V008, I139), coat skirt (W083), cape or coat (W087).

**Calls to make on resume, then look at each beside its sprite:**
- V009: retry the failed call into art/work/concept-sheets/V009/p1-t2-r1 with the existing p1-t2-in folder. Do not build new inputs.
- The rest use sheet_prompt.py with this --change (name = role, pass, take):

| Take | --change |
|---|---|
| N171-p2-t3 | fur on one arm only, in both views. The face is natural and drawn: two normal eyes and a normal nose, with no black bars or square eyes copied from the sprite. The pitchfork is in the bare human hand in both views, so it is on the viewer's right in the front view and on the viewer's left in the back view. |
| N177-p1-t3 | The face is a natural drawn child's face with round eyes, a small nose and a mouth, not square block eyes. The blue shoe is on the right foot and the red shoe on the left foot in both views: in the front view blue is on the viewer's left, in the back view blue is on the viewer's right. The Snow White hex code is exactly #F4F6F7. |
| V010-p1-t2 | Her skin is the deep brown of the second reference, about #B67C58, on face, neck, hands and legs. Her cheeks are clean: the gold on the reference is an earring, not a dot on the cheek. |
| I140-p1-t2 | His skin is the pale greyish tone of the second reference, about #D8CCC0, and his gaunt cheeks are hollow with soft natural shading, not a grey rectangle on the cheek. |
| W086-p1-t2 | Only the name Wolf stands under the title: no faction, no ability and no other text anywhere. The rope belt, torn brown trousers and tail show in both views. |
| N180-p1-t2 | The glowing moon orb floats above the same hand in both views: her left hand, so it is on the viewer's right in the front view and on the viewer's left in the back view. |
| I141-p1-t2 | He has a natural drawn face with two matching friendly eyes, a small nose and a smile. There is no brown square on his face: the square on the reference is an ear, so draw normal ears. He is bald with no hair at all. |
| N181-p1-t2 | He has a natural drawn face with two eyes, a small nose and a normal theatrical mouth, not black bars for eyes and not a red rectangle beside the mouth. |
| V012-p1-t2 | The dog's eyes are natural round drawn eyes with brows, not black squares. |
| N182-p1-t2 | In the front view the head faces straight at the viewer, with the blank white oval mask in the middle of the face: a smooth mask with no eye, no pupil and no mouth. The body is one smooth charcoal shadow with smoky edges and a teal glow only around the outer outline, not teal lines between body segments. |
| W088-p1-t2 | The wolf has natural fur and a real wolf's build with wolf paws, not smooth jointed tubes and block feet. In the front view his head and snout point at the viewer, both yellow eyes are natural, and he grins with big teeth. He carries nothing, so the Weapon & equipment panel shows only the bell and bow from his cap, with no sword and no crossed-out sign. |

Then the picks file, board, board parts and report, as in the attempt 6 prompt.
