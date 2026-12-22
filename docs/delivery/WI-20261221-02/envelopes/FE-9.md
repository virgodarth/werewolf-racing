## Stage return: WI-20261221-02/FE attempt 9

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T07:21:43Z

**Batch 3 has no sheets yet.** The first 3 image calls all failed with TOOL_UNAVAILABLE at 07:18 UTC, and all calls stopped there, as told. The other 22 roles were not called. The callout sentence in the prompt is changed and passes the self-test, but no picture has been drawn with it.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-9-01 | S2-high | route codex-cli; I143, N183 and V014, p1-t1 | Codex answered that it has no image tool, about 18 seconds into each call. The last good call ended 13 minutes earlier (07:05 UTC) on the same CLI version, 0.165.0. The cause is not known: see Open questions | Virgo checks the image allowance on his ChatGPT account; then resume with one call | AC-FE-05 |
| FE-9-02 | S3-medium | check_sheets.py --preflight | It exits 0 both before and after the failures, so it does not show whether an image call will work | None made: only the callout sentence was in scope. Make a single call first when resuming | AC-FE-02 |
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Open from earlier attempts; not re-run now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/sheet_prompt.py | code | only the callout sentence of the template changed |
| art/work/concept-sheets/I143/p1-t1-in/, N183/p1-t1-in/, V014/p1-t1-in/ | data | inputs of the 3 failed calls; keep them, the retries use them |
| .forge/cli-runs/3b466e7ec1da4bcea36b7715c8bab106.json (I143), 6eff277be6c04c83906d06b7cd5bf7dd.json (N183), run b1b6e87156204024894bdc3d2746a628 (V014) | log | failed run records |
| /private/tmp/claude-502/s/842704601406/scratchpad/draw.py and j2.json | script | scratch only: runs the 25 calls below, 3 at a time, and starts no new call after a failure or below 10 GiB free |
| main at 2af880c + working tree | ref | uncommitted, per the override |

No board, picks file, batch report or screenshot exists for batch 3, because there is no picture to show.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted; run after the callout change |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted; halves run separately, exit 0 and 4 rows |
| T-FE-05, k = 3 | .venv-art/bin/python tools/art/check_sheets.py --ledger 3 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; halves run separately, both 0. 3 calls, all failed, all $0. This does not mean the batch is done |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| image calls | route_media.py image --route codex-cli, for I143, N183 and V014 | 1, 1, 1 | TOOL_UNAVAILABLE |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | 11.2 GiB free; work folder 387402881 bytes |
| approved sheets | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot, --batch 1, --batch 2 | 0, 0, 0 | 4, 21 and 26 sheets checked |
| sign-in | codex login status | 0 | "Logged in using ChatGPT" |
| audit | audit_project.py on the repository, from the loaded skill's folder | 0 | static scan only |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 after the change |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0 |
| AC-FE-04 | met | check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | batch 3 has no takes; batches 4 to 8 remain |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- Each failed call counts towards its role's 6, so I143, N183 and V014 have 5 left. The other 22 roles have all 6.
- No retry was made to test whether the fault had passed, because the override says to stop on TOOL_UNAVAILABLE.
- No sprite or sheet of batch 3 was compared: there is nothing to compare.

### Open questions
- For Virgo: does the ChatGPT account used by Codex still have image allowance, and when does it reset? A used-up allowance is one possible cause, but it is a guess: the earlier quota failure reported RATE_LIMIT, not this error. A temporary fault on the service's side is another.
- May the FE lane resume batch 3 once that is checked?

### Handoff notes for next lane
- Resume with **one** call, I143 below. If it returns a picture, continue with the rest, 3 at a time. If it fails again with the same error, stop.
- No role has a correction wording yet, because no picture exists. Every next call goes without --change.

| Role | Next call | Input folder | Output folder |
|---|---|---|---|
| I143, N183, V014 | pass 1, take 1, retry | p1-t1-in, already built; do not rebuild | p1-t1-r1 |
| W089, I144, N184, V015, W090, I145, N185, V016, W091, I146, N186, V017, W092, I147, N187, V018, W093, I148, N188, V019, W094, I149 | pass 1, take 1 | p1-t1-in, to be built with sheet_prompt.py | p1-t1 |

- The report must still say whether the arrows improved against batch 2 (16 of 26 wrong). That cannot be judged yet.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/FE-9.md NEEDS-DECISION S1/S2=1
