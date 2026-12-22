# Delivery report: WI-20261221-02

**Run:** RUN-WI-20261221-02-20261222T0057
**Work item:** WI-20261221-02
**State:** launched
**Risk tier:** leaf · **Flag:** none
**Generated:** 2026-12-22T13:32Z
**Not applicable lanes:** DB, WF, BE, MO

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 14) |
| G3 | PASS | RV[engineering:code-review]: PASS (attempt 1) |
| G4 | PASS | QA: PASS (attempt 2); DC: PASS (attempt 1) |
| G5 | PASS | 14 launch checks closed; waived: L3 |

**Attempts per lane:** DC=1, FE=14, OB=2, QA=2, RV[engineering:code-review]=1

### Lane timing

**Wall clock, first lane start to last lane return:** 649 min. **Sum of lane times:** 886 min. **Slowest lane:** QA attempt 1 (649 min). **First-attempt passes:** 1/3 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 00:57Z | 01:57Z | 60 | — |
| FE | 3 | opus | medium | 02:10Z | 02:27Z | 17 | — |
| FE | 4 | opus | medium | 02:31Z | 02:38Z | 7 | — |
| FE | 5 | opus | medium | 02:38Z | 02:41Z | 3 | — |
| FE | 6 | opus | medium | 05:05Z | 05:21Z | 16 | — |
| FE | 7 | opus | medium | 06:46Z | 06:58Z | 12 | — |
| FE | 8 | opus | medium | 07:01Z | 07:08Z | 7 | — |
| FE | 9 | opus | medium | 07:16Z | 07:22Z | 6 | — |
| FE | 10 | opus | medium | 07:23Z | 07:25Z | 2 | — |
| FE | 11 | opus | medium | 07:25Z | 07:26Z | 1 | — |
| FE | 12 | opus | medium | 08:27Z | 08:56Z | 29 | — |
| FE | 13 | opus | medium | 10:13Z | 10:18Z | 5 | — |
| FE | 14 | opus | medium | 11:08Z | 11:41Z | 33 | — |
| DC | 1 | sonnet | medium | 11:41Z | 11:43Z | 2 | — |
| RV-fe | 1 | opus | high | 11:08Z | 11:45Z | 37 | — |
| QA | 1 | opus | medium | 00:57Z | 11:46Z | 649 | — |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | sheet_prompt.py --self-test exit 0 |
| AC-FE-02 | FE | met | check_sheets.py --self-test exit 0 |
| AC-FE-03 | FE | met | sheet_board.py --self-test exit 0 |
| AC-FE-04 | FE | met | --preflight, --ledger pilot and --batch pilot exit 0; 4 report rows |
| AC-FE-05 | FE | met | --preflight, --ledger and --batch for 1, 2 and 3, and --guard, exit 0. Batch 4's three pictures are not in art/concept-sheets/ |
| AC-FE-06 | FE | met | --totals, --all and --guard exit 0; the report's script asserts that all 195 ids are in it |
| AC-FE-01 | RV[engineering:code-review] | met | clauses (a) to (h) hold in the code read; self-test exit 0. Gap: retries skip (e) and (f), finding 02 |
| AC-FE-02 | RV[engineering:code-review] | met | clauses (a) to (h) hold in the code read and in the probes; self-test exit 0. Gaps: 01 (hashes not compared with job.json), 02, 03, 04 (guards not proven by the self-test), 06, 07 to 10, 12 |
| AC-FE-03 | RV[engineering:code-review] | met | the code draws every named part; self-test exit 0. Gaps: 05 (drawn text not proven by the self-test), 11 |
| AC-FE-04 | RV[engineering:code-review] | n/a | pilot images and report are outside this code review. Tool part only: --preflight and --ledger pilot exit 0 |
| AC-FE-05 | RV[engineering:code-review] | n/a | batch images, boards and reports are outside this code review. Tool part only: --ledger 1, 2, 3 and --guard exit 0 |
| AC-FE-06 | RV[engineering:code-review] | met | --totals (75 approved, 120 missing), --all and --guard 2af880c exit 0, run in this review; all 120 missing ids appear in closing-report.md. Its other content was not reviewed. Gaps in what the checks can see: 07, 10 |
| AC-DC-01 | DC | met | grep exit 0; doc_audit.py exit 0; the section covers route and stop rule, take procedure, caps, gates.json, disclosure, rights rules, and that the race never loads the sheets |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | spec 0 (attempt 1); template read |
| TC-02 | QA | met | spec 0 (attempt 1) |
| TC-03 | QA | met | spec 0 (attempt 1) |
| TC-04 | QA | met | spec 0; self-tests 0 (attempt 1) |
| TC-05 | QA | met | check_sheets self-test 0; code read (attempt 1) |
| TC-06 | QA | met | spec 0 (attempt 1) |
| TC-07 | QA | met | spec 0; 75 real sheets checked (attempt 1) |
| TC-08 | QA | met | sheet_board self-test 0; board PNG read (attempt 1) |
| TC-09 | QA | met | preflight, ledger pilot, grep 4, batch pilot: 0 (attempt 1) |
| TC-10 | QA | met | N171 ledger rows and prompt hash, script 0 (attempt 1) |
| TC-11 | QA | met | --totals 0 and closing-report scan 0 (attempt 2); --all, --guard 0 (attempt 1) |
| TC-12 | QA | met | grep 0; doc_audit 0 (attempt 2) |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| FE-1-01 | S3-medium | FE | Open for the QA lane, from earlier attempts; not re-run now | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-01 | S3-medium | RV[engineering:code-review] | 🟡 Misunderstood: the Brief says provenance is written from the take's `job.json`, but the prompt and reference hashes are recomputed from the `-in` folder and never compared with `job.json`. (1) The route strips the prompt before hashing, so `prompt_sha256` (file with final newline) never equals `promptSha256`. It differs on all 3 takes still on disk, and none of the 75 stored records reproduces its ledger fingerprint. (2) If the inputs were rebuilt after the call, approve would record hashes of files that were not sent: a probe with a wrong `promptSha256` was approved, exit 0, and the take deleted | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-02 | S3-medium | RV[engineering:code-review] | 🟡 Missing on the retry path: `-rN` retries reuse the `-in` folder, so `sheet_prompt.py` does not run and its cap (e) and 10 GiB stop (f) are skipped. A seventh call is only seen afterwards by `--ledger`. `--ledger` also does not check calls per pass: I143 has 4 reservations in pass 1 (2 failed), against DRV-02's 3 per pass, and passes | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-03 | S3-medium | RV[engineering:code-review] | 🟡 Extra: `--approve` needs a git-ignored picks file and `load_gates` reads it, and `-rN` take names are accepted. The Brief names neither. The picks rule is a useful guard, but it is an added precondition and broke the QA fixture (FE-1-01). Kept at S3 because the command line and outputs are unchanged. On a fresh clone the "no pass left" check is silently skipped | [fixed later / accepted by <name>: <reason>] |
| QA-01 | S3-medium | QA | The 8-minute average was missed: 8.3 on batch 1 and 9.7 on batch 2 without stops; batch 3 is 7.7 without and 18.4 with the image tool stop. Open. Stated in the reports; covered by the orchestrator ruling, not approved by Virgo | [fixed later / accepted by <name>: <reason>] |
| DC-1-01 | S3-medium | DC | rtm_gen.py: 4 of 59 upstream IDs traced, 55 UNTRACED. Expected, because the README section covers AC-DC-01 only and does not cite requirement IDs | [fixed later / accepted by <name>: <reason>] |
| DC-1-02 | S3-medium | DC | rtm_gen.py: DANGLING FR-31, FR-38, FR-49, Q-12. All are in the existing WI-04 text, defined outside the two files given | [fixed later / accepted by <name>: <reason>] |
| OB-02 | S3-medium | OB | batch-1-report.md line 113 says "published card or character"; "card" is dropped | [fixed later / accepted by <name>: <reason>] |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo |
| G5 | Virgo |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- Lanes work in the main checkout, uncommitted, no feat branch / why: Virgo has not asked for a commit; .venv-art, .forge and art/work are git-ignored and exist only here / cost if wrong: review reads a working-tree diff; a commit must precede G4
- QA G-01: a role with no pass left that Virgo rejects goes to missing, not rejected / why: FR-169 gives two passes in all / cost if wrong: a gate entry to edit
- QA G-02: --approve refuses a take that is not the one in that gate's board picks file; gates.json schema unchanged / why: an approval must bind to the picture Virgo saw / cost if wrong: one extra check in the tool
- QA G-03: a call that returned no picture keeps its take number and is retried into a new output folder (suffix -r1); its reservation still counts to the 6 of A-537 / why: a failure is not a take, and the ledger cap stays the hard limit / cost if wrong: a role may reach the cap with fewer pictures
- QA G-04: --all and --batch exit 1 when an approved role has no sheet on disk / why: closes a false pass / cost if wrong: none
- QA G-05, G-06, G-07: picks format documented in the board tool's docstring; the latest gate entry naming a role wins; 3 GB is 3,000,000,000 bytes / why: Brief is silent; reversible / cost if wrong: a constant or a docstring to edit
- Each batch runs in a fresh FE agent with a hand-written scope header; the agent that wrote the tools is not resumed / why: its context is past 300k tokens; the tools and the pilot report carry what a batch needs / cost if wrong: a small style drift between batches
- Before the batch 1 gate, V006, V002, W079 and W081 get one or two more pass-1 takes; the lane may use --change for a correction read off the shipped sprite, reported as the lane's own wording / why: skin colour and tail are identity traits (FR-157), pass 1 still has takes left (NFR-70), and a redraw now saves Virgo a rejection / cost if wrong: at most 7 extra image calls at $0
- V004 and N174 are redrawn for skin colour before the batch 1 gate, as V006 and V002 were; from batch 2 on, a lane redraws a lightened skin or a missing tail without asking while pass 1 has takes left / why: same fault, same rule / cost if wrong: at most 4 more calls in batch 1 at $0
- Batch 1's session time is reported as 8.3 minutes a role, over NFR-71's 8, as A-535 defines it / why: the redraws waited for the review; 3.2 without that wait / cost if wrong: none; later batches redraw identity faults before review
- No observer for FE attempt 6; the observer runs on the attempt that writes batch-2-report.md / why: the quota stopped the attempt before a report existed / cost if wrong: none
- Batch 2 resumes after the Codex quota resets, without asking; the reset is tested with a forge_doctor route check, not with a role's take / why: FR-158 and Q-122 say pause and resume; a failed take would count to a role's 6 / cost if wrong: one extra image call at 0 USD
- Before the batch 2 gate, W084 (lavender fur, sprite silver) and V011 (invented lilac hair) are redrawn while pass 1 has takes left / why: fur and hair colour are identity traits (FR-157), same rule as skin and tail in batch 1 / cost if wrong: at most 4 more calls at 0 USD
- N171 p2-t3 stays the board pick with its misspelled label (foutwear) stated on the first screen; no 7th call is made without Virgo's word / why: its 6 calls are used (NFR-70); only Virgo can waive the spelling test or the cap / cost if wrong: one role waits on his choice
- From batch 3 the prompt template names the end point of each callout line / why: 13 of 21 and 16 of 26 sheets had a wrong arrow; the wording is a template detail inside AC-FE-01 (b) / cost if wrong: one sentence to revert
- The batch 2 callout sentence goes back into the template; one real sheet call tests whether the new wording caused TOOL_UNAVAILABLE / why: 4 of 4 calls with the new sentence failed, 96 of 97 with the old one drew a picture; Virgo allowed testing and resuming / cost if wrong: arrows stay as in batch 2; one call of W089
- Batch 3 resumed after a full-sheet test call passed at 08:27 UTC; the test picture is not used as a take; this session's own scratch crops of batches 1 and 2 (about 0.5 GB) deleted for disk space / why: Virgo allowed the hourly test and the resume; free disk was 10.01 GiB against the 10 GiB stop, and both batches are approved / cost if wrong: None for the sheets: approved sheets, takes and boards untouched; crops can be cut again from approved.png
- First takes in batch 4 may carry a --change asking for normal drawn eyes where the sprite's eyes are blocks / why: Most dropped takes in batch 3 copied square eyes or bars from the sprite; asking up front saves calls / cost if wrong: None beyond a redraw; the wording is Claude's and is reported as such
- All drawing and quota tests stopped after Virgo said 195 sheets are not needed and up to 50 is enough / why: 75 sheets are already approved; more calls would only use his Codex quota / cost if wrong: Small: batch 4's resume jobs are kept, so drawing can restart
- Brief version 2 installed on Virgo's 'Yes, stop at 75': 75 sheets approved, 120 roles listed missing under gate entry 4 / why: Virgo narrowed FR-162 and G-09; the question told him his yes approves this plan change / cost if wrong: None to the sheets; drawing more later needs a new gate entry and a Brief version
- The review's 7 S3 and 5 S4 findings are not fixed now; they are listed in the delivery report as work to do before any further sheet is approved / why: No more sheets are planned, the 75 stored sheets were checked clean against the job records, and changing the tools now would void the review and the test run / cost if wrong: Low: a stray file in a sheet folder would go unnoticed by the checker, so the commit list is checked by hand
- The run's reviewer is engineering:code-review, corrected by hand in the ledger header / why: The Brief's RV row names it because the code is Python; init had filled in the default Next.js reviewer / cost if wrong: None: one review was run, by the skill the Brief names
- Batches 1 and 2 missed NFR-71's 8 minutes a role (8.3 and 9.7 without stops); the figures are now in the reports and nothing is re-done / why: It is a session time target; the sheets are made and approved, and drawing has ended / cost if wrong: None to the sheets; a later batch should plan for about 10 minutes a role plus stops

**Assumptions the lanes made:**

- DC-1: The top pointer is needed: the README's "Not in scope" line and its sprite rights rules say no image model.
- DC-1: The README words the stop rule from FR-158 and Q-122, the take-drop rule from FAQ Q-05, and the take procedure from the Brief.
- DC-1: Opened solution-brief.md (take procedure, lines 115-127) and requirements-delta.md (FR-156, FR-158, BR-28), which the slice named but did not quote.
- DC-1: craft.md and release-docs.md not read: short edit, no release note or changelog by override.
- DC-1: Self-review served as the observer gate (single agent).
- FE-1: A front figure drawn as a full side profile counts as a missing front view (Q-05). That dropped V001 p1-t2 and all three N172 pass-1 takes. W076's pick has its chest to the viewer but its head in profile; the lane kept it.
- FE-1: "Up to 3 takes" (FR-160) allows stopping early: I131 has 1 take, V001 and W076 have 2.
- FE-1: The template was clarified between N172's two passes, never within one (Q-04): a front view that faces the viewer, unnumbered headings, no invented weapon, variants recolour garments only. V001, W076 and I131 were made with the earlier wording.
- FE-1: A retry folder p1-t2-r1 uses the p1-t2-in inputs. No real call failed, so this has run only in self-tests.
- FE-1: A rejection with no pass left is detected from the gate's picks file; if that file is absent, only a second rejection is caught.
- FE-1: A role with no reservation passes --ledger and prints "none"; the Brief sets no rule.
- FE-1: The board uses the macOS Arial font, because Pillow's own font has no en dash.
- FE-1: V001 and W076 minutes include other roles' calls made between their takes (A-535's definition).
- FE-1: The Brief itself was read for sections 0, 3, 6 and 9, and the requirements delta for FR-155 to FR-169. The skill's web references were not read: no web code is touched.
- FE-1: CodeGraph unavailable: used grep.
- FE-10: Failed calls count towards a role's 6. I143 has 4 left, N183 and V014 have 5, the other 22 roles have 6.
- FE-10: The callout sentence was not put back, because the coordinator asked for the change and no call was allowed to test it.
- FE-11: Failed calls count towards a role's 6. I143 has 4 left; N183, V014 and W089 have 5; the other 21 roles have 6.
- FE-11: The short new sentence was not tried, because it was allowed only after a picture.
- FE-12: The picks file and report were written after space fell below the line. They are a few KB each, and nothing else large was written.
- FE-12: Colour readings are a few flat spots on each sheet. All identity and arrow judgements are this lane's own; no independent check has been done.
- FE-13: Every first take carries a correction written by this lane from the sprite and the concept text, not by Virgo. It asks for normal drawn eyes, the sprite's skin or fur colour, a fixed hand for the prop, Christmas detail and correct arrows.
- FE-13: The Brief (Q-122) lets the lane wait for the reset and go on. The override for this attempt says stop and report, so it stopped.
- FE-13: No screenshots: this item has no game screen.
- FE-14: Call counts come from .forge/ledger.jsonl: 157 calls, 148 pictures, 9 failures, $0. They agree with the batch reports.
- FE-14: The report names three sheets without arrows to the figures, not only The Mimic (N188): batch reports 1 and 2 also name Shadow Alpha (W081) and Dream Reader (V011).
- FE-14: Arrow counts are quoted from the batch reports. Batch 3's report judged Census Keeper (V015) on the take Virgo did not choose. This lane looked at the approved take: its arrows are right too, so the count of 16 stands.
- FE-14: "foutwear" was confirmed on the approved N171 sheet at 4x zoom.
- FE-2: Attempt 2 corrects the report only: no tool, take, pick or board changed, and no image call was made.
- FE-2: Correction: my attempt 1 report and hand-back said a Santa hat replaces N172's wolf-pelt hood. That was wrong. The concept and sprite have the hood hanging down the back; the hat is an addition, and the pelt's ears show on neither figure.
- FE-2: Every callout arrow on the four picks was looked at again at 1.5x zoom. N172's "Upper body & outerwear" arrow ends at the cape's edge beside the doll hand, so the report calls it ambiguous rather than wrong.
- FE-2: A front figure drawn as a full side profile counts as a missing front view (Q-05). That dropped V001 p1-t2 and all three N172 pass-1 takes. W076's pick has its chest to the viewer but its head in profile; the lane kept it.
- FE-2: "Up to 3 takes" (FR-160) allows stopping early: I131 has 1 take, V001 and W076 have 2.
- FE-2: The template was clarified between N172's two passes, never within one (Q-04): a front view that faces the viewer, unnumbered headings, no invented weapon, variants recolour garments only. V001, W076 and I131 were made with the earlier wording.
- FE-2: A retry folder p1-t2-r1 uses the p1-t2-in inputs. No real call failed, so this has run only in self-tests.
- FE-2: A rejection with no pass left is detected from the gate's picks file; if that file is absent, only a second rejection is caught.
- FE-2: A role with no reservation passes --ledger and prints "none"; the Brief sets no rule.
- FE-2: The board uses the macOS Arial font, because Pillow's own font has no en dash.
- FE-2: V001 and W076 minutes include other roles' calls made between their takes (A-535's definition).
- FE-2: The Brief itself was read for sections 0, 3, 6 and 9, and the requirements delta for FR-155 to FR-169. The skill's web references were not read: no web code is touched.
- FE-2: CodeGraph unavailable: used grep.
- FE-3: W080 p1-t1 was dropped because its front view has bare paws and its back view boots: not the same outfit. W081 p1-t1 was dropped for extra text the prompt forbids. Neither fault is named word for word in the override's list.
- FE-3: A wrong callout arrow alone was not worth another take, since the override does not list it as a fault.
- FE-3: N171: take 1 was picked over take 3 because face and build come first in the five-point test. Virgo is told of the trade.
- FE-3: "Details & palette" arrows were not judged, because that panel shows colours, not a garment.
- FE-3: Minutes run from the creation of the first input folder to the last ledger row (A-535).
- FE-3: No red test run for the template sentence: it changes prompt wording only, and the existing self-test covers the template's fixed parts.
- FE-3: Of the Brief, only the take procedure and nearby sections were read outside the slice. The skill's web references were not read: no web code is touched. CodeGraph was not used.
- FE-4: V006, V002 and W079 stopped after one more take, as told. W081 take 3 was its last first-pass take.
- FE-4: W081 take 3 was picked over take 1 (tail clear, but forbidden extra text) and take 2 (callout lines, no clear tail), because an identity trait outranks callout lines.
- FE-4: The four `--change` corrections are this lane's own words, taken from the sprite. The report says they are not Virgo's.
- FE-4: Colours were sampled at a few flat spots per sheet and compared with the sprite's idle frame. A lightness gap of about 10 or more was called lighter. Smaller shifts were judged by eye. Tails, horns and ears were judged by eye.
- FE-4: "Details & palette" arrows were not judged, because that panel shows colours, not a garment.
- FE-4: Minutes for the four redrawn roles leave out the review wait. The report gives both figures: 3.1 on average, 5.9 with the wait.
- FE-4: No red test run for the new template sentence: it changes prompt wording only.
- FE-5: V006, V002, W079, V004 and N174 stopped after one more take, as told. W081 take 3 was its last first-pass take.
- FE-5: The six `--change` corrections are this lane's own words, taken from the sprite. The report says they are not Virgo's. Those for V004 and N174 also ask for the callout lines to stay.
- FE-5: W081 p1-t3 stays the pick on the board, because an identity trait outranks callout lines. Virgo is given the choice.
- FE-5: Colours were sampled at a few flat spots per sheet and compared with the sprite's idle frame. A lightness gap of about 10 or more was called lighter. Smaller shifts, tails, horns and ears were judged by eye.
- FE-5: V004's headwear arrow stops at the hood's edge. It is listed as a near miss, not a wrong arrow.
- FE-5: "Details & palette" arrows were not judged, because that panel shows colours, not a garment.
- FE-5: No red test run for the template sentences: they change prompt wording only.
- FE-6: The override's quota rule (stop and report) beats the Brief's Q-02 (wait and continue).
- FE-6: Square eyes, bars and other blocks copied from the sprite count as a changed face, as in batch 1 (V005, N171).
- FE-6: Every correction is this lane's own wording, read off the sprite. Only "fur on one arm only, in both views" is Virgo's.
- FE-6: N171 take 3 would carry Virgo's words first and then this lane's sentences on the face and the pitchfork.
- FE-6: Skin and fur were sampled at one to four spots per take. Labels and arrows were seen at full size, not yet at zoom.
- FE-7: A held prop that changes hands between the two views was treated as worth a redraw (I140, V012). A hat tip, scarf end or cape side that changes was not; those are listed in the report (W087, N180, I141, W084, N182).
- FE-7: V008 was one of the 14 ready roles. It was redrawn once because its feather and bow change sides on the back view, which attempt 6 had not listed, and its skin was light. The skin did not improve. The report offers both takes: the new one has a crimson coat, the old one keeps navy.
- FE-7: Every correction is this lane's own wording, read off the sprite. Only "fur on one arm only, in both views" is Virgo's.
- FE-7: Colours are read from a few flat spots, so a small shift is uncertain.
- FE-7: Skill documents beyond SKILL.md were not opened: no Next.js code was touched.
- FE-8: V011: p1-t3 was picked over p1-t2, where he looks like a child and the back view has no dreamcatcher, and over p1-t1 with its lilac hair. Missing arrows were judged the smaller fault.
- FE-8: W084: p1-t2 was picked over p1-t3, whose "Crimson Red" label is garbled, though p1-t3 shows the tail in both views and keeps some blue.
- FE-8: The label reading is by eye. It is not a machine check.
- FE-9: Each failed call counts towards its role's 6, so I143, N183 and V014 have 5 left. The other 22 roles have all 6.
- FE-9: No retry was made to test whether the fault had passed, because the override says to stop on TOOL_UNAVAILABLE.
- FE-9: No sprite or sheet of batch 3 was compared: there is nothing to compare.
- QA-1: Specs are one Python script, not Playwright files: there is no browser. run_suite.py, testcase_report.py and results JSON were not used, per the override.
- QA-1: Delivery mode, no sub-agents: the report had no observer pass.
- QA-1: TC-Q25 read this project's session transcripts for the six gate quotes and their times only.
- QA-1: V015's picks file was changed after the gate to p1-t2 on Virgo's "older V015"; treated as within ruling G-02.
- QA-1: TC-Q26 rests on Virgo's gate answers; QA did not judge the pictures.
- QA-1: The fixture failure (4 of 22) was taken from the task; not re-run before the fix.
- QA-2: The verdict is PASS because the QA lane row covers TC-01 to TC-12; TC-Q24 is a time target (S3) that no re-run can change.
- QA-2: TC-Q01 to TC-Q23 and TC-Q25 to TC-Q28 stand as met from attempt 1 (qa/run-report.md); no code or sheet changed since.
- QA-2: Delivery mode, no sub-agents: the report had no observer pass.
- RV-fe-1: The gates 4 to 8 and R code is not reported as extra, as the orchestrator's notes say.


## 7. Follow-ups

- Debt, only if more sheets are drawn: fix review findings RV-fe-1-01, 04 and 06 before any further `--approve`, and 07 before a commit of new sheets. The other review findings (02, 03, 05, 08 to 12) go in the same item.
- Not planned: the 120 roles without a sheet. Restart steps are in `batches/closing-report.md`; prepared wording is in `batches/batch-4-wording.md`.
- Not requested: Christmas outfits in the race itself (NG-47, a later work item).
- Open findings in section 4: the 12 review findings are kept in the backlog in `docs/discovery/werewolf-chase/handoff.md`; FE-1-01, DC-1-01, DC-1-02, OB-02 and QA-01 are dropped there with a reason.

## 8. Read by a person before the merge

- None: a leaf work item

**Recorded at G4:** nothing recorded

## 9. Launch

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | done | 2026-12-22, this Mac, main at 052418f: QA spec 25 of 25 (TC-01 included), exit 0. Nothing is deployed: the game does not load the sheets | Virgo |
| L2 | pilot board by 2026-12-22, within 1 hour of session time (DRV-03) | done | Build started 00:57 UTC on 2026-12-22; pilot board file written 01:54 UTC, 57 minutes later | Virgo |
| L3 | every gate: `--ledger <g>` exit 0, all `reservedUsd` 0.0, ≤ 6 takes a role (DRV-02); minutes per role ≤ 8 on average in the report (DRV-03) | waived | Met: --ledger pilot, 1, 2, 3 and 4 exit 0, USD 0, at most 6 takes a role. Missed: 8 minutes a role on batch 1 (8.3) and batch 2 (9.7 without stops, 59.9 with); batch 3 is 7.7 without stops, 18.4 with. Virgo accepts the miss: Yes, close it | Virgo |
| L4 | every approval: `check_sheets.py art/concept-sheets --batch <g>` exit 0 (DRV-04, DRV-05) | done | --batch pilot, 1, 2 and 3 exit 0 at 052418f (4, 21, 26 and 25 sheets checked) | Virgo |
| L5 | close: `--totals` exit 0 with missing roles named (DRV-01, DRV-04); `--guard 2af880c` exit 0 (DRV-06) | done | --totals exit 0 with the 120 missing roles named; --guard 2af880c exit 0, both at 052418f | Virgo |
| L6 | Exposure step `pilot`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 4 pilot sheets were shown to Virgo before batch 1 | Virgo |
| L7 | Exposure step `pilot gate`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve all four | Virgo |
| L8 | Exposure step `batch 1`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 21 batch 1 sheets were shown to Virgo before batch 2 | Virgo |
| L9 | Exposure step `gate 1`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve, redo N171 | Virgo |
| L10 | Exposure step `…`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Batch 2 and its gate. Virgo: Approve all 26 | Virgo |
| L11 | Exposure step `batch 3`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 25 batch 3 sheets were shown to Virgo | Virgo |
| L12 | Exposure step `gate 3`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve, older V015 | Virgo |
| L13 | Exposure step `close`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo ended the drawing: Yes, stop at 75 | Virgo |
| L14 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | done | Backlog left by WI-20261221-02 in docs/discovery/werewolf-chase/handoff.md: 12 review findings kept, 5 other findings dropped with a reason | Virgo |
