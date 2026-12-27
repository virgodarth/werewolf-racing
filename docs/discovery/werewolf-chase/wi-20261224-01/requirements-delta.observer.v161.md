**Observer report: requirements-delta.md (version 16.1), Gate 2** · 7 findings: 0 Critical, 4 Major, 3 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | FR-319, NFR-175, A-932, §8 header and Q-224 | O4, F5 | Virgo picked "back to 1.5 s", and `directions.md` finding 2 says 1.5 s already fits, from one race with a 2.5 s gap. A-932 holds up to 4 s after FINISHED, and applies in nearly every 30 s race of 1 to 8 runners. §8 shows only Q-254 open; Q-224 says "back to 1.5 s" with no extension. | Put A-932 to Virgo as a question before he accepts 16.1, and name the extension in Q-224's answer cell. |
| M-02 | Major | A-874, against FR-311, NFR-169, NFR-174, RK-149 | R4 | A-874 says tags fall to about 2.9:1 near tint 0.20, and NFR-169 requires 3:1 at every 0.05 step. The offered "quicker step" cannot fix that: the tint still passes 0.20, at no more than 0.10 per second (FR-310, NFR-174). The other fix, a brighter rim, is in no FR. As written, NFR-169 would fail if the calculation holds. | Drop "quicker step". State the rim change (or another fix) as a requirement, and keep the calculation on record. |
| M-03 | Major | FR-317 last sentence; NFR-172; §4d | R4 | With reduced motion or still, the dragon stands for the whole of RACING, so also while NƯỚC RÚT is open, the thing "Change both" was to avoid. Its "fixed point" has no clearance rule against the panel or Top 10. NFR-172 says no pass runs once the panel is due. | Require the fixed point to be clear of the panel (x 491 to 789, y 52 to 116) and Top 10 boxes, as FR-312 does for bursts. |
| M-04 | Major | NFR-173; RK-152; Changes table, NFR-173 row | R4 | "By 2027-01-20 at the latest" is followed by "IF the date moves past 2027-02-03". RK-152 keeps Q-222 (b) as fallback, which ships props and passes on 2027-02-03, after that latest date. | Say whether 20 Jan is a hard limit. If it is, drop the other two. If not, do not call it "latest". |
| m-01 | Minor | §2 "Sky tint"; FR-310; Changes table | D2 | Version 16's dusk colour was "A-755's colour"; 16.1 makes it the live `#A02058` (`directions.md`: the spec's is `#2A1A5E`). The change is not in the Changes table, and FR-310 still cites A-755 unmarked. | Add it to the Changes table and mark the row. |
| m-02 | Minor | A-932 | S2 | The simulation figures have no script or result on record. A rerun of 300 races per case agreed in direction (99% or more for 1 to 8 runners on 30 s) but gave 35% against 41% (20 runners, 60 s) and 22% against 25% (200 runners, 30 s). | Keep the script and its output, or round the figures and say they are approximate. |
| m-03 | Minor | FR-315 "close together"; NFR-174 "in any one window" | R2 | Two names for one limit, and "close together" cannot be tested. | Use NFR-174's wording in FR-315. |

**Fix first:** M-01. It changes what Virgo is accepting on the finish hold.

**Open for the owner:**
- Virgo: may the New Year finish stay up to 4 s after FINISHED in small races (A-932)?
- Virgo: on 30 s the dragon now flies from 0 to 8 s, a quarter faster and before any fireworks (§4d). He agreed to "earlier"; does he accept this form?

Not checked: the 2.9:1 contrast calculation, rendering, frame rate and the flash scan.
