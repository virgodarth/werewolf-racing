**Observer report: requirements-delta.md (WI-20261216-01, race music picker), Gate 2, round 3** · 3 findings: 0 Critical, 0 Major, 3 Minor · Verdict: ship

Round 2 check: M-01 (hidden tab resumes, restart only when `reconcile` starts C4), M-02 (a print named for four tunes, NFR-52 and RK-32 scoped away from `merry-christmas`), M-03 (FR-127 puts the track ID in the cue log), m-04 (unmute resumes, supported by `mixer.setMuted`, which only ramps the master), m-05, m-07, m-08 and m-09 (WI-20261211-01 and its G0 acceptance are in `handoff.md`) are fixed. m-06 is only partly fixed and reappears as m-01.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | § 3.2 NFR-52 and NFR-53, Source column ("readiness review RR-WI-20261216-01-r1, challenge CH-02", "CH-01") | R2 | The review and its challenge IDs are named but not linked or defined in the document. The file exists at `docs/delivery/WI-20261216-01/readiness-review-r1.md`, but a reader of this delta cannot reach it | Link the file once, or cite the requirement the challenge led to |
| m-02 | Minor | § 3.2, paragraph after the register ("the picked tune's buffer is rendered when the tune is picked or the audio context unlocks, never on the GO frame") | R5 | A testable rule sits in prose with no ID. It maps to no story or traceability row in § 9, and NFR-27 itself is WI-05's | Give it an NFR row or fold it into FR-123, and map it in § 9 |
| m-03 | Minor | § 9 rows "G-04 \| FR-123 to FR-125, FR-127, NFR-50, NFR-52 \| 8.2" and "G-04 \| FR-120 ... NFR-56 \| 8.1"; § 3.2 FR-126 and FR-127 order | R5 | NFR-50 (levels, loop seam), NFR-52 (note tables) and NFR-56 (contrast, clipping) are mapped to stories with no scenario for them. NFR-52 rests only on Task 8.a, which § 4 calls "a launch check, not a build gate", though the Brief checks it. FR-127 is listed before FR-126 | Mark these NFRs "checked in tests, no scenario" in § 9, as done for NFR-54. Order FR-126 before FR-127 |

**Fix first:** none is blocking. m-02 matters most: the buffer-timing rule is the only requirement without an ID.
**Open for the owner:**
- Virgo: Q-63, keep "We Wish You a Merry Christmas" (no print before 1931).
- Virgo: Q-60, the default track; Q-61, the list (two classical themes beyond the carols); Q-62, the Vietnamese names.
- Virgo or the design lane: Q-64, skipping the design step.
