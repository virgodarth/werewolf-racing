**Observer report: requirements-delta.md (version 16.1), Gate 2, round 3** · 6 findings: 0 Critical, 4 Major, 2 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | FR-316, against FR-413, FR-346, FR-415 | R4 | FR-413 says the still toggle stops the New Year loop of second and third. FR-316 shows that toggle only while `screenFireworks`, `podiumDecor`, `resultsDecor` or `sceneMotion` is on. With `victoryStand` on and those off (parts can ship off one by one, FR-345), three figures loop with no toggle (WCAG 2.2 SC 2.2.2). | Add `victoryStand` (Podium) to FR-316's condition. |
| M-02 | Major | FR-413 "Poses", NFR-206, §3 "Podium, every theme", A-962 | R4 | A listed role plays `celebrate` where it would play `victory` (FR-286; §3 says so for the winner), and New Year's `celebrate.json` lists all 195. FR-413 says second and third load and play their victory clips. A tester cannot tell which clip they should play. The podium's existing path for `victory` also fetches `celebrate` (`podium.ts`), giving up to 4 extra requests against NFR-206's "at most 2". | State whether second and third play `celebrate` or `victory` under New Year, and match NFR-206's request count. |
| M-03 | Major | NFR-160 Source; NG-107 Reason | S2 | "Happy New Year only" is quoted as Virgo's words ("narrowed by 'All three themes'"). It is not in `virgo-answers.md` or `handoff.md`; the only other use found is version 16's own title and text. | Remove the quotation marks and cite version 16's scope, or quote an answer he gave. |
| M-04 | Major | NG-111, A-940, FR-412, FR-346, §4a | R5 | The stalls on Rules and Cancelled are only "allowed". FR-412 makes the scene a picture and FR-415 covers moving parts; no FR requires the stalls, none of the 16 switches owns them, and no byte line names them. `design-spec.md` "Rules" and "Cancelled" does draw them (boats on scene 3). Nobody can test whether they must appear. | Give them a requirement that names the switch and byte line, or say they are part of the scene picture. |
| m-01 | Minor | NFR-207 last sentence | R5 | Race panels must match their merge-base hashes "with `glassPanels` on and off". The Top 10 plate is 92% opaque over a scene that this item tints and decorates, and the night rim changes marks, so the match cannot hold with the other new parts on. | State the condition: every other new switch off and Night race off, as NFR-161. |
| m-02 | Minor | FR-315, NFR-205 (blocked-file hash) | R5 | Burst places are defined only per scene and stand. With `screenBackground` off or the scene file failed, no places are required, yet the two cases must hash equal. | Say which places apply on plain dark blue. |

**Fix first:** M-01. As written, a permitted switch combination leaves a loop nobody can stop.

**Open for the owner:** none new. M-02 is a design choice for the orchestrator to show Virgo with the Brief.

Checked and consistent: 16 switches and 16 parts, the byte sums, §4d's pass counts, §4e's areas. Not checked: rendering, frame rate, the flash scan, §4f's contrast figures (round 2 reproduced them).
