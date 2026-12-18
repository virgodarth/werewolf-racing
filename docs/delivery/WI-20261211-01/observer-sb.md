**Observer report: SB-WI-20261211-01-v4 (solution-brief.md), Gate 2, confirmation round (round 2)** · 0 findings: 0 Critical, 0 Major, 0 Minor · Verdict: ship

Scope: the sections touched by observer-sb.v4r1.md C-01 to C-10 and the v4 parts (first screen items 24 to 34, DRV-11 to DRV-13, AC-FE-04 b, AC-FE-18 to AC-FE-20, T-FE-21 to T-FE-23, TC-19 to TC-21, §8 Design line, §10, decisions 24 to 34, A-440 to A-448, change log v4).

| ID | State | Where it is resolved |
|---|---|---|
| C-01 | Resolved | DRV-13 says "proposed, not yet run". A-446 says "Proposed, not yet run". AC-FE-20 (b2) says "proposed figures, not yet run". TC-21 says "proposed gate, not yet run". Decision 34 says both figures "have not been run as a gate". |
| C-02 | Resolved | Decision 34 and A-446 give the source: the profile's 16.4 ms in the app and one 26 ms frame in the harness. They say why no 25 ms line is used: it sits 1 ms below an observed frame. The 25 ms and 3-frame pair is gone from AC-FE-20. The gate is 33 ms and 3 frames. |
| C-03 | Resolved | First-screen item 26 and decision 26 both say that after muting there is no unmute until the next start line, and that C11 plays unless the host muted. Item 26 carries "recommended" and decision 26 carries "Recommendation". |
| C-04 | Resolved | Item 25 now reads "13 tags at the small size, up from 2, and 35% more figure pairs over 20% overlap". |
| C-05 | Resolved | Decision 32 gives 16.4 ms worst in the app and one 26 ms frame in the harness, and says the 46 to 108 ms frames are unmeasured. It matches A-446. |
| C-06 to C-07 | Resolved | TC-19 says "fixed offset above the track top (about y 222 at 1080p)". AC-FE-18 (b) says TRACK_TOP = `baselineY(0)` − 84 px (476 − 84 = 392). |
| C-08 | Resolved | §8 Design line says "the design is at version 5", names amendment 2, and says it binds once Virgo answers decision 25. |
| C-09 | Resolved | "Done when" names AC-FE-16 to AC-FE-20. The "How we know it works" label names AC-FE-18 to AC-FE-20. |
| C-10 | Resolved | A §10 risk row and the FE lane's Depends-on cell both state that T-FE-22's `setup.ts` line waits on WI-20261216-01. |

Specific checks asked for:
- The lead-change guard reports in `pnpm e2e` and gates only in Task 7.a and 7.b on the reference Mac. This holds in the first screen (item 34), AC-FE-04 (b), AC-FE-20 (b) and (b2), A-445, T-FE-23 and DRV-13.
- Decision 26 is honest about no unmute after Finishing.
- No new Critical or Major in the v4 parts. AC to task to TC to §11 mapping is intact for AC-FE-18 to AC-FE-20. The decision and assumption numbering (24 to 34, A-440 to A-448) is consistent between the first screen, §12 and the change log.

/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261211-01/observer-sb.md · ship
