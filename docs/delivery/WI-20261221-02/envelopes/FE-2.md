## Stage return: WI-20261221-02/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T01:59:46Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py, `take()` | QA's draft script fails 4 of 22 cases (TC-07, TC-11/Q18, Q16, Q17). Its fixture has no picks file, which orchestrator ruling 2 now requires for --approve. With a picks file added in a scratch copy, all 22 pass | QA lane adds `boards/pilot-picks.json` to the fixture | AC-FE-02 / TC-07 |
| FE-2-01 | S4-low | art/work/concept-sheets/boards/pilot-picks.json, pilot.png | The board still gives V001 p1-t2's drop reason as "eyes the rig does not have"; the report now says "sprite". Left as is: this attempt may edit the report only | Reword and redraw if wanted | AC-FE-03 |
| FE-1-02 | S4-low | W076 p1-t2 | Frost Blue and Forest Green variants tint tail and fur, against FR-157's identity colours; head in profile on the front view | Virgo judges; pass 2 is available, on the clarified template | AC-FE-04 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/sheet_prompt.py | code | T-FE-01, uncommitted |
| tools/art/check_sheets.py | code | T-FE-02, uncommitted; 592 lines against about 280 estimated, about half is self-test |
| tools/art/sheet_board.py | code | T-FE-03, uncommitted; picks JSON format in its docstring |
| art/concept-sheets/gates.json | data | empty: `{"gates": []}` |
| art/work/concept-sheets/boards/pilot.png | board | git-ignored; what Virgo judges |
| art/work/concept-sheets/boards/pilot-picks.json | data | git-ignored; --approve reads it |
| docs/delivery/WI-20261221-02/pilot/pilot-report.md | doc | rewritten in attempt 2 for OB-01 to OB-04 |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/evidence/fe/gate-board-success.png | screenshot | copy of the real pilot board |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/evidence/fe/gate-board-empty.png | screenshot | the "proposed missing" state, drawn by the tool from a test picks file. N172 is NOT really missing |
| main at 2af880c + working tree | ref | uncommitted, per the override |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| test (red) | the three self-tests | n/a | run red in attempt 1 (FE-1.md); no code changed in attempt 2 |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | codex-cli 0.165.0; 14.1 GiB free; work folder 39009581 bytes |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted; pre-gate part only |
| T-FE-05 | .venv-art/bin/python tools/art/check_sheets.py --ledger <k> && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on the pilot gate |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| guard | .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | 19 changed paths, none outside art/, tools/art/, docs/ |
| fit, 4 picks | .venv-art/bin/python tools/art/check_sheets.py --fit <take dir> | 0 | attempt 1; takes unchanged: 361456 to 440798 bytes, all at quality 90 |
| approve without a gate | .venv-art/bin/python tools/art/check_sheets.py --approve V001 --take art/work/concept-sheets/V001/p1-t1 --gate pilot | 1 | attempt 1: refused as required; nothing written |
| existing art checker | .venv-art/bin/python tools/art/check_sprites.py --self-test | 0 | attempt 1; unchanged file |
| QA draft, as it stands | .venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | 1 | 18 of 22 pass; see FE-1-01 |
| QA draft, scratch copy with a picks file | qa_copy.py in the session scratchpad | 0 | attempt 1: 22 of 22 pass |
| audit | audit_project.py on the repository | 0 | 0 findings; it audits Next.js projects, so it says little here |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0, clauses (a) to (h); the prompts of all 195 roles build clean of banned words |
| AC-FE-02 | met | self-test exit 0, clauses (a) to (h) and the orchestrator's rulings. --approve has run only on test fixtures, never on a real sheet |
| AC-FE-03 | met | self-test exit 0; the real pilot board drawn and looked at |
| AC-FE-04 | not met | pre-gate part done: exit 0, 10 calls, all done, all $0. The post-gate check needs Virgo's pilot gate |
| AC-FE-05 | not met | not started: waits on the pilot gate |
| AC-FE-06 | not met | not started: waits on all gates |

### Assumptions
- Attempt 2 corrects the report only: no tool, take, pick or board changed, and no image call was made.
- Correction: my attempt 1 report and hand-back said a Santa hat replaces N172's wolf-pelt hood. That was wrong. The concept and sprite have the hood hanging down the back; the hat is an addition, and the pelt's ears show on neither figure.
- Every callout arrow on the four picks was looked at again at 1.5x zoom. N172's "Upper body & outerwear" arrow ends at the cape's edge beside the doll hand, so the report calls it ambiguous rather than wrong.
- A front figure drawn as a full side profile counts as a missing front view (Q-05). That dropped V001 p1-t2 and all three N172 pass-1 takes. W076's pick has its chest to the viewer but its head in profile; the lane kept it.
- "Up to 3 takes" (FR-160) allows stopping early: I131 has 1 take, V001 and W076 have 2.
- The template was clarified between N172's two passes, never within one (Q-04): a front view that faces the viewer, unnumbered headings, no invented weapon, variants recolour garments only. V001, W076 and I131 were made with the earlier wording.
- A retry folder p1-t2-r1 uses the p1-t2-in inputs. No real call failed, so this has run only in self-tests.
- A rejection with no pass left is detected from the gate's picks file; if that file is absent, only a second rejection is caught.
- A role with no reservation passes --ledger and prints "none"; the Brief sets no rule.
- The board uses the macOS Arial font, because Pillow's own font has no en dash.
- V001 and W076 minutes include other roles' calls made between their takes (A-535's definition).
- The Brief itself was read for sections 0, 3, 6 and 9, and the requirements delta for FR-155 to FR-169. The skill's web references were not read: no web code is touched.
- CodeGraph unavailable: used grep.

### Open questions
- Pilot gate, for Virgo: approve or reject each of V001, W076, I131 and N172 from art/work/concept-sheets/boards/pilot.png, with the change he wants for any rejection.
- N172 has used 5 calls and is on its second pass. If he rejects it, it goes in `missing` (ruling 1).

### Handoff notes for next lane
- Only the orchestrator writes gates.json, from Virgo's words quoted in handoff.md. Then run, per approved role: check_sheets.py --approve <id> --take art/work/concept-sheets/<id>/<pick> --gate pilot, and then check_sheets.py art/concept-sheets --batch pilot.
- Picks: V001 p1-t1, W076 p1-t2, I131 p1-t1, N172 p2-t2. --approve refuses any other take.
- --approve deletes the role's other takes, so copy anything worth keeping first.
- By eye at 1.5x to 2x zoom, every label and hex code on the four picks is spelled correctly. Swatch colours were not measured. The lane recognised no published card, but no publisher images are held, so nothing was compared.
