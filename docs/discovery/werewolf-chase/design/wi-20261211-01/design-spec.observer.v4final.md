**Observer report: design-spec.md v4 plus erratum, "Role line on tags", Gate 2 (confirmation of v4r1)** · 4 findings: 0 Critical, 0 Major, 4 Minor · Verdict: ship

Checked against Brief v3 (AC-FE-16, AC-FE-17, A-421, A-426, A-427) and `role-roster-195.json` (recounted: cap 22 cuts 6 vi and 0 en; cap 18 cuts 21 vi and 3 en).

**v4r1 findings**
- M-01 (cap 22, fallback 18): resolved. Truncation row says 22, gives the 18 fallback and its trigger (overlap or fewer than 48 of 50 at 22, as A-421 and AC-FE-17 d), and states that every board figure was taken at 18. Tokens `tag.role-max` agrees.
- M-02 (coverage): resolved. Coverage row matches AC-FE-17 (a) and A-427, the hold matches A-426, and "11 not 12" is explained. The settled case is still not rendered, as the spec states.
- M-03 (earlier lines): resolved. The section lists what it supersedes. Lines 19, 24, 161, 168 and 330 now say "name-only" or "before the amendment", and tokens `tag.role`, `tag.height-two` and `tag.role-max` exist.
- M-04 (traceability): resolved. FR, NFR, BR and A-4xx ids are cited, the Q-63 and Q-64 text now records Virgo's answers, and no open question remains.

**New findings**

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | "Truncation" row, "Brief v3 decision 21"; closing "Open questions" paragraph ("decisions 19 and 21; delta Q-60 and Q-61") | R4 | The Brief settles the cap as decision 20 (Q-66); decision 21 is the role language (Q-63) and 19 is coverage (Q-65). Delta Q-61 is the cap, not the language | Cite decision 20 and Q-66 on the cap row; map Q-63, Q-64 to Brief Q-63, Q-65 |
| m-02 | Minor | Line 5 of the spec ("the role-line amendment ... is **proposed**") against "Open questions (amendment)" ("No amendment question is open") | R3 | Status line is stale: the amendment is settled by Brief v3, accepted 2026-12-16 | Say "settled by Brief v3" |
| m-03 | Minor | "Line 2 (role)" row: "in the next frame" | R4 | AC-FE-16 (c) and DRV-10 say "from the second frame". Not a conflict (next frame meets it) but the figures differ | Use "by the second frame" |
| m-04 | Minor | "Coverage" and "Hold" rows; no board for the start line | D2 | The pre-GO case (first 10 names plus the followed runner, 200 runners stacked at one x) has no board or measure, and A-426's "first change of a race applies at once" and "ladder drops are not held" are not stated. Neither changes an AC | Add the two A-426 clauses; note that the pre-GO layout is unrendered |

**Fix first:** m-01 (wrong decision number on the cap row).
**Open for the owner:** none.

/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.observer.md: ship
