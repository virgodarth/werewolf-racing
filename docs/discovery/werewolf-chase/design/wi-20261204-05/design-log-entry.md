# Design log entry, WI-20261204-05

To be merged into `docs/design/design-log.md` (A-286, as A-167).

**2026-12-10 · MA SÓI RACE, WI-20261204-05 phone and tablet layouts (spec `design-spec.md`, proposed)**

- Brief: requirements v6 delta (Epic-5). Phone and tablet layouts for the 12 screens of the v5 flow, the stop dialog, the toggles at 360 px, and sound-to-visual parity (FR-77). Unattended run.
- No directions dealt (brownfield, A-260): direction B · Làn bơi is the system. Rut named: the desktop screen shrunk onto a phone, and its opposite, a rotate-your-device wall.
- Phone race layout strategies compared: stacked portrait (chosen, A-261); race-max with a list drawer (hides the ranking, against NFR-31); landscape-first (against A-233).
- Key finding: at 800x360, two bars leave exactly 70% for the race, so phone landscape puts every control and the progress bar in one 46 px top bar and floats a compact list over the race. On phones and tablets the winner card becomes the list's header.
- Measured on 154 renders: race area met NFR-31 / NFR-18 at every size in the default state (lowest: 46.2% at 360x640, 70.6% at 800x360, 58.0% at 768x1024, 76.1% at 1024x768); 0 horizontal scroll at 320.
- Not offered, still unused (from 2026-12-10): horse-racing rail camera, dragon-boat river, lantern procession, departure board.

**Process notes (moved from the spec, observer round 1, 2026-12-11)**
- Unattended run: standard-practice choices recorded as A-260 to A-289; forks as Q-32 to Q-35.
- Evidence tooling: `mobile.html`, `mobile.css`, `mobile.js` (a fork of the WI-20261210-01 mock that reads the real viewport), `tools/shoot.mjs` (renders and measures; writes only this folder). Run from the repo root: `node docs/discovery/werewolf-chase/design/wi-20261204-05/tools/shoot.mjs`.
- Verification budget: one render batch, two fix batches (advisor findings, then observer round 1). No independent fresh-eyes critique was run; the P3 observer round served as the outside read.
- Observer round 1 (1 Critical, 6 Major, 5 Minor) applied: tag departures stated for every class, expanded-list shortfall raised as Q-35, Verification / Podium / Cancelled / Reveal rendered at 360x800 in both languages, duplication cut (A-262, A-272, A-277, A-279, A-281, A-282, A-286 merged).
- Observer round 2 (0 Critical, 2 Major, 7 Minor) applied without re-rendering: tag ratios recounted over race states only, each departure stated once in its assumption row, A-268, A-270 and A-273 merged into Tokens and Screens, pl collapse tied to NFR-31 and Q-35.

**2026-12-11 · version 2 (after v1's acceptance at P3)**
- Inputs: Virgo's small-screen amendment (ui-proposal-2026-12-11-journey.md, "Virgo's answers" and §3) and WI-20261210-01 handoff rows 33 to 37 (read on `feat/WI-20261210-01`), checked against requirements delta version 2 (FR-80, FR-84 to FR-86, NFR-31, NFR-33, A-320 to A-329).
- Changes: one tappable leader row on phones; "Đang theo dõi {tên}" always visible; a Tìm người chơi panel with a compact keyboard-open form; the mock re-based on everyone-in-view drawing, lane mod 5 with stagger, up to 50 tags at 12 px or more, and 0.5x for the followed leader.
- Re-measured on 218 renders: phone race area rose (360x640 from 46.2% to 53.1%, 360x800 from 57.0% to 62.5%, 800x360 from 70.6% to 72.3%); 0 check failures.
- Not offered: the crown and triangle markers, the header location, the scenery journey and camera behaviour (delta NG-14).
- v2 fix round (observer: 1 Critical, 6 Major, 6 Minor):
  - the ID line is taken off the tablets;
  - the pl ID placement is marked as a departure (Q-41);
  - the keyboard is re-rendered at 300 px per delta A-331, which fails at 800x360 (Q-42); 180 px is also rendered;
  - tags keep 3 px off the distance chips, and the check counts chips;
  - the pl match window is fixed to whole rows, and the check now catches cut controls;
  - Top 10-open figures are given on both bases;
  - the merged-assumption stubs are folded into one row.
- v2 observer round 2: the "50%" chip was covered by a runner figure, not a tag, so the tag check could not see it. Chips now paint above figures and are not drawn under panels. A topmost-element check over chips, the banner and the FinalStretch panel is added, and it catches the old board. Re-rendered: 218 of 220 pass; the 2 failures are Q-42's 300 px keyboard at 800x360.
