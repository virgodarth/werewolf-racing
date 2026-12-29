**Observer report: requirements-delta.md — PASS**

Round 2, Gate 2. Open: 0 Critical, 0 Major, 5 Minor. Verdict: ship.

| ID | Severity | Location | Check | Problem | Fix | Status |
|---|---|---|---|---|---|---|
| C-01 | Critical | §1; FR-313; FR-319; NFR-175 | F1, F5 | The 1.5 s finish beat cut off the 4 s finale | Hold, carry over or shorten | Confirmed fixed: FR-319 holds 4,000 ms from FINISHED, NFR-175 tests it |
| M-01 | Major | FR-311; FR-318; NFR-165; NFR-174 | R5 | FR-311 and NFR-165 bundled many statements; draw order was conditional on night race | Split | Confirmed fixed: FR-318 applies with night on or off; caps are in NFR-174 |
| m-01 | Minor | NFR-174; FR-310 | R4 | Tint rate given two ways; cap untrue under reduced motion | Say "per second"; limit to motion on | Confirmed fixed (see m-09) |
| m-02 | Minor | §8 Q-225; A-888 | F5 | Bánh not falling was decided by assumption | Ask in §8 | Confirmed fixed |
| m-03 | Minor | §1 "Tết suite" and "Screens" bullets | F3, R3 | Bánh placement was wrong on the podium-only wording | Name all three screens | Confirmed fixed: the Screens bullet matches FR-330 to FR-332 |
| m-04 | Minor | FR-346; §4a | R4 | `cutStep` claim did not match the table | Name switches with none | Confirmed fixed |
| m-05 | Minor | §2 diagram | R6 | Title did not render | Front-matter title | Confirmed fixed |
| m-06 | Minor | Metadata line, "goals up to the one before G-22" | R2 | Roundabout | Write "G-21" | Open (writer: required by the P2 check) |
| m-07 | Minor | §11 "The P2 check needs a line" | S3 | The document talks about its own checklist | Move to the ledger | Open (writer: required by the P2 check) |
| m-08 | Minor | NFR-173 | R5 | Slip rule had no base and no M2 rule | State both | Confirmed fixed |
| M-02 | Major | §6 Stories; §10 goal table | F3, R4 | FR-318, FR-319, NFR-174 and NFR-175 are in no story, and the goal table's ranges (FR-310 to FR-314, NFR-163 to NFR-168) skip them, so a lane building from stories would miss the finish hold | Add the four IDs to Stories 13.1, 13.2 or 13.6 and to §10 | Confirmed fixed: all four IDs are in Stories 13.2 or 13.4 and in §10 |
| m-09 | Minor | NFR-174 "only in single steps on camera jumps"; FR-314 | R4 | Under reduced motion the tint also follows ordinary camera travel, since FR-314 sets it to the course-position target; a jump away and back is also an opposing pair | Reword the claim to what FR-314 does | Partly fixed, open: NFR-174 is reworded and adds a reduced-motion scan; FR-314 still says "never a pair of opposing changes" |
| m-10 | Minor | §9 RK-146; §1 Targets "structural cap ... (NFR-165)" | R4 | The structural cap moved to NFR-174 | Point both at NFR-174 | New, open |
| m-11 | Minor | Gherkin "The winner crosses" | R4 | The burst omits bánh chưng and bánh tét (FR-313) and the 4 s hold (FR-319) | Add them | New, open |

**Fix first:** none blocking.
**Open for the owner:** none.
