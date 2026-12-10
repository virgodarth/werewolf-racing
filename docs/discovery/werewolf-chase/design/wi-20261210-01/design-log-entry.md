# Design log entry, WI-20261210-01

To be merged into `docs/design/design-log.md` (A-167). Updated 2026-12-10 after P3 observer round 1.

**2026-12-10 · MA SÓI RACE, WI-20261210-01 race-screen redesign (CP2, spec v3)**

- Brief: requirements version 5. A spectator-first race screen at up to 200 runners, with floating name tags, track rows, a ten-step flow and the nine review items. Unattended run.
- Rut set aside: the built dashboard-with-a-race, and the esports full HUD. Standing exit: the built Tốp đầu, tidied.
- Candidates ranked: TV race graphics; swimming lane graphics; horse-racing rail camera; dragon-boat river; cờ cá ngựa board; lantern procession; departure board.
- Dealt: LEAD TV race graphics (A · Tầng tên), DEALT swimming lane graphics (B · Làn bơi), WILDCARD cờ cá ngựa board (C · Bàn cờ).
- Key finding: rows fixed from the lane cannot meet NFR-19 at 200 runners without a draw rule (A-169). The directions were compared on drawn figures, visible tags and race area, measured on engine frames.
- Recommended: B. It draws the most of the top 10, shows the most tags and is the only direction at 75% race area or more in every racing state. Chosen: B, by Virgo at P3 on 2026-12-10 (handoff.md rows 22 to 25): draw rule accepted, names only before GO, built yellow and new labels kept.
- P3 observer round 1 (5 Major, 11 Minor) applied: leader and followed never skipped, found runner drawn, no rank numbers on tags, winner card shows the winner only, race area measured per state.
- Not offered, still unused: horse-racing rail camera, dragon-boat river, lantern procession, departure board.
