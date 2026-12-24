**Observer report: Requirements version 13 delta (WI-20261223-01), Gate 2, round 4** · 3 findings: 1 Critical, 0 Major, 2 Minor · Verdict: fix then ship

Round 3 fixes: M-01 confirmed. m-01 to m-06 confirmed. M-02 adds a visibility floor, but that floor conflicts with the hide rule (C-01). m-07 is partly fixed (m-02 below). m-08: NG-68 is dropped; keeping § 11 is accepted.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | FR-193, NFR-96 (a) and (b); § 6 scenario "The greeting is on the track and the finish arch" | F3, R4 | The chips now sit on the arch chips' row (`ARCH_TOP` 74.7 stage px, 18 px high). The ranked list covers that row from x 1053 to 1269 of 1280, from y 56 (`src/styles/arena.css:415-422`), and a chip must hide under it (FR-193, NFR-96 (a)). A track banner scrolls across the whole stage, so it passes under the list for over 15% of the frames its board is on screen, even for a zero-width chip. NFR-96 (b) asks for visibility in at least 90%, so both cannot pass. Computed from the CSS and camera code at a steady scroll, not measured in a running app. The finish arch chip is unaffected while held at 40%. | Count only frames where the chip's box is clear of every panel, or lower the floor to a figure measured with the list in place, or move the banner chips to a row no panel covers. |
| m-01 | Minor | FR-193 "Greeting chips (here and FR-194) SHALL sit at the arch board height (the arch chips' row)" vs FR-194 "below its chip" | F3 | The finish greeting cannot be on the arch chips' row and also below the FINISH chip on that row without overlapping it, which NFR-96 (a) forbids. | Limit the row rule to the track banners and leave the arch greeting to FR-194. |
| m-02 | Minor | § 2 note "AC-FE-05 d ... the WI-20261222-01 Brief" | S2 | The panels-over-chips rule AC-FE-05 (d) is in the WI-20261211-01 Brief. AC-FE-05 of WI-20261222-01 is the snowy night settings. | Name the WI-20261211-01 Brief. |

**Fix first:** C-01. As written, the build cannot pass NFR-96.
**Open for the owner:** Virgo: is a greeting that disappears while it passes behind the ranked list acceptable?

VERDICT FAIL C=1 M=0 m=2
