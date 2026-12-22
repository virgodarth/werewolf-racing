# Run ledger: WI-20261221-02

**Run:** RUN-WI-20261221-02-20261222T0057
**Work item:** WI-20261221-02
**Brief:** SB-WI-20261221-02-v2
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** engineering:code-review
**Contract:** ICD-SSA-DO v1.6
**Started:** 2026-12-22T00:57Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-22T00:57Z | RUN-WI-20261221-02-20261222T0057 | G0 | 1 | PASS | 0 | SB-WI-20261221-02-v1 | intake accepted |
| 2026-12-22T00:57Z | RUN-WI-20261221-02-20261222T0057 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-22T00:57Z | RUN-WI-20261221-02-20261222T0057 | QA start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Lanes work in the main checkout, uncommitted, no feat branch / why: Virgo has not asked for a commit; .venv-art, .forge and art/work are git-ignored and exist only here / cost if wrong: review reads a working-tree diff; a commit must precede G4 |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | QA G-01: a role with no pass left that Virgo rejects goes to missing, not rejected / why: FR-169 gives two passes in all / cost if wrong: a gate entry to edit |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | QA G-02: --approve refuses a take that is not the one in that gate's board picks file; gates.json schema unchanged / why: an approval must bind to the picture Virgo saw / cost if wrong: one extra check in the tool |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | QA G-03: a call that returned no picture keeps its take number and is retried into a new output folder (suffix -r1); its reservation still counts to the 6 of A-537 / why: a failure is not a take, and the ledger cap stays the hard limit / cost if wrong: a role may reach the cap with fewer pictures |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | QA G-04: --all and --batch exit 1 when an approved role has no sheet on disk / why: closes a false pass / cost if wrong: none |
| 2026-12-22T01:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | QA G-05, G-06, G-07: picks format documented in the board tool's docstring; the latest gate entry naming a role wins; 3 GB is 3,000,000,000 bytes / why: Brief is silent; reversible / cost if wrong: a constant or a docstring to edit |
| 2026-12-22T01:57Z | RUN-WI-20261221-02-20261222T0057 | FE | 1 | NEEDS-DECISION | 0 | FE-1.md | valid |
| 2026-12-22T01:58Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | FAIL | 3 | OB-FE-1-1.md | valid |
| 2026-12-22T02:00Z | RUN-WI-20261221-02-20261222T0057 | FE | 2 | NEEDS-DECISION | 0 | FE-2.md | valid |
| 2026-12-22T02:00Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | PASS | 0 | OB-FE-2-1.md | valid |
| 2026-12-22T02:10Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Each batch runs in a fresh FE agent with a hand-written scope header; the agent that wrote the tools is not resumed / why: its context is past 300k tokens; the tools and the pilot report carry what a batch needs / cost if wrong: a small style drift between batches |
| 2026-12-22T02:10Z | RUN-WI-20261221-02-20261222T0057 | FE start | 3 | - | - | - | started model=opus effort=medium |
| 2026-12-22T02:27Z | RUN-WI-20261221-02-20261222T0057 | FE | 3 | NEEDS-DECISION | 0 | FE-3.md | valid |
| 2026-12-22T02:31Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | FAIL | 1 | OB-FE-3-1.md | valid |
| 2026-12-22T02:31Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Before the batch 1 gate, V006, V002, W079 and W081 get one or two more pass-1 takes; the lane may use --change for a correction read off the shipped sprite, reported as the lane's own wording / why: skin colour and tail are identity traits (FR-157), pass 1 still has takes left (NFR-70), and a redraw now saves Virgo a rejection / cost if wrong: at most 7 extra image calls at $0 |
| 2026-12-22T02:31Z | RUN-WI-20261221-02-20261222T0057 | FE start | 4 | - | - | - | started model=opus effort=medium |
| 2026-12-22T02:38Z | RUN-WI-20261221-02-20261222T0057 | FE | 4 | NEEDS-DECISION | 1 | FE-4.md | valid |
| 2026-12-22T02:38Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | V004 and N174 are redrawn for skin colour before the batch 1 gate, as V006 and V002 were; from batch 2 on, a lane redraws a lightened skin or a missing tail without asking while pass 1 has takes left / why: same fault, same rule / cost if wrong: at most 4 more calls in batch 1 at $0 |
| 2026-12-22T02:38Z | RUN-WI-20261221-02-20261222T0057 | FE start | 5 | - | - | - | started model=opus effort=medium |
| 2026-12-22T02:41Z | RUN-WI-20261221-02-20261222T0057 | FE | 5 | NEEDS-DECISION | 1 | FE-5.md | valid |
| 2026-12-22T02:42Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | PASS | 0 | OB-FE-5-1.md | valid |
| 2026-12-22T02:42Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Batch 1's session time is reported as 8.3 minutes a role, over NFR-71's 8, as A-535 defines it / why: the redraws waited for the review; 3.2 without that wait / cost if wrong: none; later batches redraw identity faults before review |
| 2026-12-22T05:05Z | RUN-WI-20261221-02-20261222T0057 | FE start | 6 | - | - | - | started model=opus effort=medium |
| 2026-12-22T05:21Z | RUN-WI-20261221-02-20261222T0057 | FE | 6 | NEEDS-DECISION | 1 | FE-6.md | valid |
| 2026-12-22T05:21Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | No observer for FE attempt 6; the observer runs on the attempt that writes batch-2-report.md / why: the quota stopped the attempt before a report existed / cost if wrong: none |
| 2026-12-22T05:21Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Batch 2 resumes after the Codex quota resets, without asking; the reset is tested with a forge_doctor route check, not with a role's take / why: FR-158 and Q-122 say pause and resume; a failed take would count to a role's 6 / cost if wrong: one extra image call at 0 USD |
| 2026-12-22T06:46Z | RUN-WI-20261221-02-20261222T0057 | FE start | 7 | - | - | - | started model=opus effort=medium |
| 2026-12-22T06:58Z | RUN-WI-20261221-02-20261222T0057 | FE | 7 | NEEDS-DECISION | 0 | FE-7.md | valid |
| 2026-12-22T07:01Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | FAIL | 3 | OB-FE-7-1.md | INVALID: section 'Artifacts' is empty; write 'None' |
| 2026-12-22T07:01Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Before the batch 2 gate, W084 (lavender fur, sprite silver) and V011 (invented lilac hair) are redrawn while pass 1 has takes left / why: fur and hair colour are identity traits (FR-157), same rule as skin and tail in batch 1 / cost if wrong: at most 4 more calls at 0 USD |
| 2026-12-22T07:01Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | N171 p2-t3 stays the board pick with its misspelled label (foutwear) stated on the first screen; no 7th call is made without Virgo's word / why: its 6 calls are used (NFR-70); only Virgo can waive the spelling test or the cap / cost if wrong: one role waits on his choice |
| 2026-12-22T07:01Z | RUN-WI-20261221-02-20261222T0057 | FE start | 8 | - | - | - | started model=opus effort=medium |
| 2026-12-22T07:08Z | RUN-WI-20261221-02-20261222T0057 | FE | 8 | NEEDS-DECISION | 1 | FE-8.md | valid |
| 2026-12-22T07:10Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | PASS | 0 | OB-FE-8-1.md | valid |
| 2026-12-22T07:16Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | From batch 3 the prompt template names the end point of each callout line / why: 13 of 21 and 16 of 26 sheets had a wrong arrow; the wording is a template detail inside AC-FE-01 (b) / cost if wrong: one sentence to revert |
| 2026-12-22T07:16Z | RUN-WI-20261221-02-20261222T0057 | FE start | 9 | - | - | - | started model=opus effort=medium |
| 2026-12-22T07:22Z | RUN-WI-20261221-02-20261222T0057 | FE | 9 | NEEDS-DECISION | 1 | FE-9.md | valid |
| 2026-12-22T07:23Z | RUN-WI-20261221-02-20261222T0057 | FE start | 10 | - | - | - | started model=opus effort=medium |
| 2026-12-22T07:25Z | RUN-WI-20261221-02-20261222T0057 | FE | 10 | NEEDS-DECISION | 1 | FE-10.md | valid |
| 2026-12-22T07:25Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | The batch 2 callout sentence goes back into the template; one real sheet call tests whether the new wording caused TOOL_UNAVAILABLE / why: 4 of 4 calls with the new sentence failed, 96 of 97 with the old one drew a picture; Virgo allowed testing and resuming / cost if wrong: arrows stay as in batch 2; one call of W089 |
| 2026-12-22T07:25Z | RUN-WI-20261221-02-20261222T0057 | FE start | 11 | - | - | - | started model=opus effort=medium |
| 2026-12-22T07:26Z | RUN-WI-20261221-02-20261222T0057 | FE | 11 | NEEDS-DECISION | 1 | FE-11.md | valid |
| 2026-12-22T08:27Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Batch 3 resumed after a full-sheet test call passed at 08:27 UTC; the test picture is not used as a take; this session's own scratch crops of batches 1 and 2 (about 0.5 GB) deleted for disk space / why: Virgo allowed the hourly test and the resume; free disk was 10.01 GiB against the 10 GiB stop, and both batches are approved / cost if wrong: None for the sheets: approved sheets, takes and boards untouched; crops can be cut again from approved.png |
| 2026-12-22T08:27Z | RUN-WI-20261221-02-20261222T0057 | FE start | 12 | - | - | - | started model=opus effort=medium |
| 2026-12-22T08:56Z | RUN-WI-20261221-02-20261222T0057 | FE | 12 | NEEDS-DECISION | 1 | FE-12.md | valid |
| 2026-12-22T09:00Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | FAIL | 1 | OB-FE-12-1.md | valid |
| 2026-12-22T09:01Z | RUN-WI-20261221-02-20261222T0057 | OB | 2 | PASS | 0 | OB-FE-12-2.md | valid |
| 2026-12-22T10:13Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | First takes in batch 4 may carry a --change asking for normal drawn eyes where the sprite's eyes are blocks / why: Most dropped takes in batch 3 copied square eyes or bars from the sprite; asking up front saves calls / cost if wrong: None beyond a redraw; the wording is Claude's and is reported as such |
| 2026-12-22T10:13Z | RUN-WI-20261221-02-20261222T0057 | FE start | 13 | - | - | - | started model=opus effort=medium |
| 2026-12-22T10:18Z | RUN-WI-20261221-02-20261222T0057 | FE | 13 | NEEDS-DECISION | 1 | FE-13.md | valid |
| 2026-12-22T11:07Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | All drawing and quota tests stopped after Virgo said 195 sheets are not needed and up to 50 is enough / why: 75 sheets are already approved; more calls would only use his Codex quota / cost if wrong: Small: batch 4's resume jobs are kept, so drawing can restart |
| 2026-12-22T11:08Z | RUN-WI-20261221-02-20261222T0057 | Brief SB-WI-20261221-02-v2 | - | - | - | solution-brief-v1.md | SB-WI-20261221-02-v2 replaces SB-WI-20261221-02-v1; changed: FE, QA, DC; superseded: FE-1.md, FE-10.md, FE-11.md, FE-12.md, FE-13.md, FE-2.md, FE-3.md, FE-4.md, FE-5.md, FE-6.md, FE-7.md, FE-8.md, FE-9.md |
| 2026-12-22T11:08Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Brief version 2 installed on Virgo's 'Yes, stop at 75': 75 sheets approved, 120 roles listed missing under gate entry 4 / why: Virgo narrowed FR-162 and G-09; the question told him his yes approves this plan change / cost if wrong: None to the sheets; drawing more later needs a new gate entry and a Brief version |
| 2026-12-22T11:08Z | RUN-WI-20261221-02-20261222T0057 | FE start | 14 | - | - | - | started model=opus effort=medium |
| 2026-12-22T11:08Z | RUN-WI-20261221-02-20261222T0057 | RV-fe start | 1 | - | - | - | started model=opus effort=high |
| 2026-12-22T11:41Z | RUN-WI-20261221-02-20261222T0057 | FE | 14 | FAIL | 0 | FE-14.md | INVALID: PASS without a Checks row exiting 0 for task T-FE-05, T-FE-06 (CR-027) |
| 2026-12-22T11:41Z | RUN-WI-20261221-02-20261222T0057 | DC start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-22T11:42Z | RUN-WI-20261221-02-20261222T0057 | FE | 14 | PASS | 0 | FE-14.md | valid |
| 2026-12-22T11:43Z | RUN-WI-20261221-02-20261222T0057 | DC | 1 | PASS | 0 | DC-1.md | valid |
| 2026-12-22T11:43Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | FAIL | 1 | OB-FE-14-1.md | valid |
| 2026-12-22T11:44Z | RUN-WI-20261221-02-20261222T0057 | OB | 2 | PASS | 0 | OB-FE-14-2.md | valid |
| 2026-12-22T11:44Z | RUN-WI-20261221-02-20261222T0057 | G2 | - | PASS | - | - | FE: PASS (attempt 14) |
| 2026-12-22T11:44Z | RUN-WI-20261221-02-20261222T0057 | OB | 1 | PASS | 0 | OB-DC-1-1.md | valid |
| 2026-12-22T11:45Z | RUN-WI-20261221-02-20261222T0057 | RV | 1 | FAIL | 0 | RV-fe-1.md | INVALID: PASS with unmet AC: AC-FE-02, AC-FE-04, AC-FE-05, AC-FE-06 (CR-022); RV envelope skill 'engineering:code-review' is not a reviewer of this run (nextjs-reviewer-agent) |
| 2026-12-22T11:45Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | The review's 7 S3 and 5 S4 findings are not fixed now; they are listed in the delivery report as work to do before any further sheet is approved / why: No more sheets are planned, the 75 stored sheets were checked clean against the job records, and changing the tools now would void the review and the test run / cost if wrong: Low: a stray file in a sheet folder would go unnoticed by the checker, so the commit list is checked by hand |
| 2026-12-22T11:45Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | The run's reviewer is engineering:code-review, corrected by hand in the ledger header / why: The Brief's RV row names it because the code is Python; init had filled in the default Next.js reviewer / cost if wrong: None: one review was run, by the skill the Brief names |
| 2026-12-22T11:45Z | RUN-WI-20261221-02-20261222T0057 | RV | 1 | PASS | 0 | RV-fe-1.md | valid |
| 2026-12-22T11:45Z | RUN-WI-20261221-02-20261222T0057 | G3 | - | PASS | - | - | RV[engineering:code-review]: PASS (attempt 1) |
| 2026-12-22T11:46Z | RUN-WI-20261221-02-20261222T0057 | QA | 1 | FAIL | 0 | QA-1.md | valid |
| 2026-12-22T11:46Z | RUN-WI-20261221-02-20261222T0057 | Ruling | - | - | - | - | Batches 1 and 2 missed NFR-71's 8 minutes a role (8.3 and 9.7 without stops); the figures are now in the reports and nothing is re-done / why: It is a session time target; the sheets are made and approved, and drawing has ended / cost if wrong: None to the sheets; a later batch should plan for about 10 minutes a role plus stops |
| 2026-12-22T11:47Z | RUN-WI-20261221-02-20261222T0057 | QA | 2 | FAIL | 0 | QA-2.md | INVALID: PASS with unmet AC: TC-Q24 (CR-022) |
| 2026-12-22T11:47Z | RUN-WI-20261221-02-20261222T0057 | G4 | - | FAIL (loop 2 of 2) | - | - | QA: FAIL, loop 2 of 2, 0 open S1/S2; DC: PASS (attempt 1) |
| 2026-12-22T11:47Z | RUN-WI-20261221-02-20261222T0057 | QA | 2 | PASS | 0 | QA-2.md | valid |
| 2026-12-22T11:47Z | RUN-WI-20261221-02-20261222T0057 | G4 | - | PASS (awaiting approval) | - | - | QA: PASS (attempt 2); DC: PASS (attempt 1) |
| 2026-12-22T11:54Z | RUN-WI-20261221-02-20261222T0057 | G4 approval | - | PASS | - | - | approved by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L1 done by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L2 done by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L3 waived by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L4 done by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L5 done by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L6 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L7 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L8 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L9 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L10 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L11 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L12 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L13 n/a by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | Launch | - | - | - | launch.md | L14 done by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | G5 | - | PASS (awaiting approval) | - | - | 14 launch checks closed; waived: L3 |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | G5 approval | - | PASS | - | - | approved by Virgo |
| 2026-12-22T13:32Z | RUN-WI-20261221-02-20261222T0057 | G5 | - | PASS | - | - | 14 launch checks closed; waived: L3 |
