**Observer report: requirements-delta.md (version 9 delta, WI-20261220-01), Gate 2, round 1** · 15 findings: 0 Critical, 4 Major, 11 Minor · Verdict: fix then ship

Gate 1 (plan) ran before the body: 1 Critical, 5 Major, 3 Minor; the loudness figures were sourced (§2 measurement), targets gained the ask itself and their checks, the file move and the 7 + 2 count went on the first screen, decisions became questions, and sections were trimmed.

| ID | Severity | Location | Check | Problem | Fix | Writer |
|---|---|---|---|---|---|---|
| C-01 | Major | §9, Q-109, BR-24 | D2, B2 | Rule text said "placing and committing is approval" and "only Virgo adds"; BR-24 said presence is approval; R-007 says only his message is approval; Task 8.b has the team move files | Make the three agree; name Virgo's 2026-12-20 message as the approval; name R-007 | fixed: BR-24, Q-108 (renumbered), §9 |
| C-02 | Major | Q-107, RK-42 | R4 | Levels misstated against §2 (Start 0.1 dB above, Howl 2.1 dB below) | Use §2's figures | fixed |
| C-03 | Major | FR-142, A-472 | F5, B2 | No decoded-memory bound at the 4 MiB cap (~100 MB at 128 kbit/s) | Add a risk; say cap is by bytes | fixed: A-472, RK-46 |
| C-04 | Major | §2, NFR-62, Q-108 | S2, R4 | JS figures unsourced; 3ba45ba "new JS size base" may have moved the base | Cite; check | fixed: Virgo already answered Q-102 (b) on 2026-12-18, so the old Q-108 is dropped and NFR-62 cites it |
| C-05 | Minor | NFR-62 | S2 | 1,024 B and 100 B unsourced | Add A-nn | fixed: A-478 |
| C-06 | Minor | FR-136, FR-142 | B2 | 40-character cut unsourced; clash compares which label | Add A-nn; say | fixed: A-476; full label |
| C-07 | Minor | FR-141, A-470 | R5 | Fetch-name rule only in an assumption | Put it in FR-141 | fixed |
| C-08 | Minor | FR-135 | F5 | Ignored files still ship via Vite | Say so | fixed: FR-135, A-477 |
| C-09 | Minor | FR-139 | R5 | Sort locale not fixed | Name the collation | fixed: `vi` collation |
| C-10 | Minor | §12 | B1 | D17 lacks reason and cost; items out of order | Add; reorder | fixed |
| C-11 | Minor | §3 | S3 | Text about the document | Delete | fixed |
| C-12 | Minor | Q-110 | S1 | Binary contrast | State directly | fixed |
| C-13 | Minor | §1, §7, FR-142 | R3 | Clash wording differs | Same wording | fixed |
| C-14 | Minor | A-472 | R4 | "Covers 260 s" true only at 128 kbit/s | Limit | fixed (claim dropped) |
| C-15 | Minor | §2, §10 | S2 | Code lines not in supplied sources | Mark as read from repo | fixed: "Read from the repository at 3ba45ba" |
