# Run ledger: WI-20261225-03

**Run:** RUN-WI-20261225-03-20261225T1710
**Work item:** WI-20261225-03
**Brief:** SB-WI-20261225-03-v3
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** nextjs-reviewer, ui-ux-designer
**Contract:** ICD-SSA-DO v1.8
**Size:** full
**Started:** 2026-12-25T17:10Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-25T17:10Z | RUN-WI-20261225-03-20261225T1710 | G0 | 1 | PASS | 0 | SB-WI-20261225-03-v1 | intake accepted |
| 2026-12-25T17:10Z | RUN-WI-20261225-03-20261225T1710 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-25T17:10Z | RUN-WI-20261225-03-20261225T1710 | QA start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-01: FE keeps the test IDs and classes already on main; any new one is listed in its handoff notes / why: the drafts use them / cost if wrong: specs edited |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-02: with the look on, the arena trace reports x, row, bob, scale and footY in stage px; footY stays on the road, bob is 0 at rest / why: same fields as today / cost if wrong: trace edited |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-03: scene files are scene/s1-far.webp, s1-near.webp to s5-far, s5-near, road.webp, bridge.webp, arch-start.webp, arch-finish.webp, fog-road.webp, fog-near.webp under public/art/themes/normal/ / why: 16 pieces of the Brief / cost if wrong: files renamed |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-04: a scene piece or approved list that fails shows no message; the plain road or the stand-in shows and the console warns / why: Brief section 8 defines the fallback and names no text / cost if wrong: one string and a notice added later |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-05: the 45 px slant runs evenly across the 16 depths / why: a runner's place follows the road, not steps / cost if wrong: positions shift by at most 22.5 px |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-06: light varies by at most 10% from darkest to brightest, and one full change takes at least 2 s / why: stricter reading; nothing may look like a flash / cost if wrong: flames look calmer |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-07: distance signs stand at 10, 20, 30, 40, 60, 70, 80 and 90%; the arches and the bridge mark 0, 50 and 100% / why: two signs at one place would overlap / cost if wrong: a sign added |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-08: crossing 900 px of window width takes effect at the next race / why: no change of size during a race / cost if wrong: one race drawn at the old size |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-09: Start, New race, countdown, Skip to results, finished count, winner card and fullscreen stay where they are today, in the dark style, clear of the road rows / why: FR-371 / cost if wrong: styles moved |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-10: the skull shows the percent only / why: FR-370 as accepted / cost if wrong: a number added |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-11: in view means at least half of the figure's width is inside the race area; a runner behind the Top 10 counts as in view, as in the accepted measurements / why: same count as the simulation / cost if wrong: NFR-182 figures shift |
| 2026-12-25T17:17Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | G-12: a picture that never answers is treated as today / why: no change asked / cost if wrong: start line waits, as today |
| 2026-12-25T18:02Z | RUN-WI-20261225-03-20261225T1710 | FE | 1 | NEEDS-DECISION | 1 | FE-1.md | valid |
| 2026-12-25T18:03Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | FE attempt 2 goes on with T-FE-07 to T-FE-09 while F-01 waits for Virgo / why: those tasks don't use the stale records / cost if wrong: none |
| 2026-12-26T01:05Z | RUN-WI-20261225-03-20261225T1710 | FE | 2 | NEEDS-DECISION | 1 | FE-2.md | valid tokens=752292 ms=7273643 |
| 2026-12-26T01:05Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | The five stale arena records are taken again on main's own code at 40eb35d5, in a commit of their own on this branch; AC-FE-09 and AC-FE-10 then compare against them / why: Virgo: 'Yes, save new ones (Recommended)', 2026-12-26 / cost if wrong: none for the game |
| 2026-12-26T01:05Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | The run hop is about twice as high (18% of the height), squash 10% on landing, stretch 7% at the top; the design spec's 9%, 6% and 4% are replaced / why: Virgo: 'Stronger (Recommended)', 2026-12-26 / cost if wrong: numbers in pose.ts |
| 2026-12-26T01:06Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | Under Normal's new look, tags show for the Top 10 and the followed runner only / why: Virgo: 'Top 10 only (Recommended)', 2026-12-26 / cost if wrong: one number |
| 2026-12-26T01:06Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | Under Normal's new look, a found runner and its tag are drawn in front of every other runner and tag; an exception to FR-361 / why: Virgo: 'Yes, always in front (Recommended)', 2026-12-26; settles F-04 / cost if wrong: one line in the paint order |
| 2026-12-26T01:06Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | FE/art keeps the lightest road stones at or below #7A7A7A in brightness (F-03) / why: the golden ring stays 3:1 / cost if wrong: a slightly darker road |
| 2026-12-26T01:14Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | The stronger hop is cancelled: runners show 8 drawn running poses instead; replaces the earlier hop ruling / why: Virgo, 2026-12-26: 'why it jump? I need it runner?' and 'I draw them from your picture (Recommended)' / cost if wrong: none: the hop change was not built |
| 2026-12-26T01:30Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | Character artwork is stopped until Virgo agrees the style; code-drawn modular characters in the trial finish are rejected / why: Virgo, 2026-12-26: 'No, not this style' / cost if wrong: none |
| 2026-12-26T01:37Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | Characters have six directions in the game; Brief version 2 is not offered again, a version 3 follows once one character passes Virgo's checklist / why: Virgo, 2026-12-26: 'All 6 in the game'; version 2 was 'Not yet' / cost if wrong: plan rewritten after the test |
| 2026-12-26T02:07Z | RUN-WI-20261225-03-20261225T1710 | FE | 3 | NEEDS-DECISION | 0 | FE-3.md | valid |
| 2026-12-26T03:02Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | Brief version 3 is offered to Virgo; no task of it starts before his yes / why: it changes ACs, files and limits / cost if wrong: none |
| 2026-12-26T03:03Z | RUN-WI-20261225-03-20261225T1710 | Brief SB-WI-20261225-03-v3 | - | - | - | solution-brief-v1.md | SB-WI-20261225-03-v3 replaces SB-WI-20261225-03-v1; changed: FE, QA, DC; superseded: FE-1.md, FE-2.md, FE-3.md |
| 2026-12-26T03:04Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | FE/art and FE/code start T-FE-19 and T-FE-17 side by side; code tests on copies of the witch cut from c39f66fe until the art branch has the real files / why: Brief Q-01 lets both lanes work on their own branch and merges them together / cost if wrong: a second test run after the merge |
| 2026-12-26T03:51Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | AC-FE-13: running poses Virgo paints himself may differ 12% in height instead of 4%; his own running sheet replaces the built run / why: Virgo approved W076 after being told of the 9% and the relaxed rule: 'Yes, approve him' / cost if wrong: a painted run that shrinks a little passes the tool; the eye check stays |
| 2026-12-26T03:57Z | RUN-WI-20261225-03-20261225T1710 | FE | 4 | NEEDS-DECISION | 0 | FE-4.md | valid |
| 2026-12-26T03:57Z | RUN-WI-20261225-03-20261225T1710 | Ruling | - | - | - | - | in a window narrower than 900 px a found runner is drawn from 128 px poses, not 256 (Brief Q-14) / why: the found runner is about 108 px tall there, and it keeps textures at 59 of 64 MB / cost if wrong: a slightly softer found runner on a phone-size window; one constant to change |
