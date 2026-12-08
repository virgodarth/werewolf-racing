# Design log

## 2026-12-04 · MA SÓI RACE, Race Arena direction (CP2)

- Brief: party lane race, up to 200 named runners with Ma Sói roles, shared screen. Spec asks for premium cartoon fantasy, game-show UI, large type, high contrast.
- Rut set aside: the duck-race clone (water lanes, bubble type), and its opposite, the dark gothic werewolf look. Standing exit: bright cartoon game-show stage, played straight.
- Candidates ranked: race day bibs; night to dawn (moon as clock); sports broadcast; hội làng festival; photo finish and tote board; cờ cá ngựa board; the card deal.
- Dealt: LEAD race day ("Số đeo"), DEALT sports broadcast ("Tốp đầu"), WILDCARD photo finish ("Ảnh về đích").
- Canvas: https://claude.ai/artifact/HqBhL914Ai1fhbAiu6un1u (three artboards, same screen, 1280x720).
- Chosen: pending Virgo.
- Not offered, still unused: night to dawn, hội làng festival, cờ cá ngựa board, the card deal.

## 2026-12-04 · MA SÓI RACE, build board and characters

- Virgo asked for the UI/UX and the characters before picking a direction. Built on Tốp đầu (the dealt pick) for a stated reason: characters stay large and 200 runners fit without scrolling. Số đeo and Ảnh về đích are parked on the canvas.
- Added: Race Setup, Character Reveal, Winner Celebration, a character sheet with eight roles and four poses, and one shared character component.
- One look, one fix batch (caption rail, feet on the road, confetti off the winner text, names wrap), one confirming look. No fresh-eyes review run.
- Still pending: Virgo's pick (P3).

## 2026-12-07 · MA SÓI RACE, design rework on Tốp đầu (P3, spec v2)

- Brief: rework the chosen arena after requirements version 3 (accepted 2026-12-07). No new deal: Virgo picked Tốp đầu (V-2). Số đeo and Ảnh về đích are labelled "not chosen" on the canvas and never re-offered.
- Applied: design review E-01 to E-12, with E-05 overridden by Virgo (idle in the countdown, defeat at the finish, A-64), and every Critical and High finding (C1, C2, H1 to H8). The Medium findings are mapped in the spec's "Changes from v1".
- Added: Stop race guard, VI/EN string table (78 keys, Vietnamese default), faction tokens with fixed inks and symbols, generic placeholder runner and portrait, 128 px art cell board, Reveal for 200 in faction bands, camera rules (15% span, leader 1.0x, others 0.75x, four depth rows).
- Canvas: local boards only (`design-canvas/project/`): 10 new or redrawn screen boards in VI and EN, plus the art-cell board. The published canvas URL still shows v1.
- Verification: one batched render in Chromium with the real fonts loaded, as plain HTML (the canvas runtime's `support.js` is absent). Fit checks passed on all boards and on 104 string slot renders, and the Vietnamese gate passed. One fix batch followed: leaderboard overflow, sprites under the panel, 3-line names, confetti behind the controls. A second batch came from an advisor read: faction bands at every Reveal density, the A-74 cut rule, a 2-line role label on the placeholder portrait, single-match sample queries. One confirming look covered all ten screen boards and the two not-chosen banners. No independent fresh-eyes review was run, and nothing was rendered at 1920x1080.
- Chosen: Tốp đầu, decided by Virgo on 2026-12-07. Spec status: proposed for P3.

## 2026-12-07 · MA SÓI RACE, spec v2 observer fix round 1

- Inputs: the observer report `design-spec.observer.md` (6 Major, 11 Minor) and Virgo's change of the clock minimum to 22 s (handoff.md).
- Fixed:
  - Placeholder portrait: now labelled with role and faction name at every size (FR-36).
  - Winner art: 2.0x, recorded as the E-03 exception.
  - Race again: opens Reveal face-up within NFR-08.
  - Stage scaling: fits the viewport with letterbox or pillarbox bars.
  - Line height: one rule per text role.
  - E-08 packing, alpha and re-slice rules: carried as asset requirements.
  - Minor fixes, including FR-17's cap of 10 during a cut.
- Boards regenerated; fit checks pass on all boards and 106 string renders.
