**Observer report: ADR-014-course-length-follows-clock-in-camera-span.md — PASS**

ADR-014, Gate 2. Five rounds by fresh observer agents (Sonnet), prompts built by `observer_brief.py --type adr`. History: r1 2 Critical, 6 Major, 5 Minor; r2 1 Critical, 4 Major, 4 Minor; r3 1 Critical, 4 Major, 3 Minor; r4 0 Critical, 1 Major, 2 Minor; r5 0 Critical, 2 Major, 7 Minor. Every finding of r1 to r4 was fixed. The r5 findings below were fixed after r5 and not re-observed; no Critical or Major row is open. Size after the last edit: 391 prose words of 400.

| ID | Severity | Location | Problem | Disposition |
|---|---|---|---|---|
| C-01 | Major | Y-statement, Context | the Marathon preset was not on the first screen | fixed: "a 600 s Marathon preset with its pacing row" in the Y-statement |
| C-02 | Major | Decision drivers | drivers had no measures | fixed: each row carries its measure (±10%, 100% replays, 7 hashes, 55/45 fps, +10,240 B, NFR-45/46) |
| C-03 | Minor | Consequences | kill switch omitted the harness copy | fixed |
| C-04 | Minor | Consequences | a drawback filed under Good | fixed: rows split |
| C-05 | Minor | Consequences | the 3× wider 60 s view not its own row | fixed |
| C-06 | Minor | Consequences | `courseK` undefined | fixed; the Y-statement kept as one sentence (MADR form) |
| C-07 | Minor | Pros and cons | no OPT-0 row | fixed |
| C-08 | Minor | Context | figures not sourced; "about" dropped | fixed |
| C-09 | Minor | More information | trigger for a cap on k missing | fixed |

**Fix first:** none open.
**Open for the owner:** Virgo at G0: RK-102 (panel before zoom at 30 s and 60 s) is listed as a consequence and is put to him as its own decision in the Brief §1 and the readiness review §7.
