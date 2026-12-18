# Design log entry, WI-20261211-01

To be merged into `docs/design/design-log.md` (A-369, as A-167).

**2026-12-15 · MA SÓI RACE, WI-20261211-01 "the race as a journey" (spec `design-spec.md`, proposed for P3)**

- **Brief:** requirements v7 delta (Epic-7: FR-90 to FR-112, NFR-40 to NFR-49) and Virgo's proposal of 2026-12-11. The baseline is WI-20261210-01 at `7ab0a87`: the footer keeps its count on the top row, and V-03 sets the bar labels. Unattended run.
- **Brownfield:** direction B "Làn bơi" is the system. The deal covered only how the journey and the markers read.
- **Rut:** a generic parallax meadow plus a minimap. Its opposite: a theme-park backdrop that fights the runners.
- **Seven candidates:** Đường làng, Cột cây số, Cờ hiệu, Ngày sang đêm, Bản đồ hành trình, Tranh Đông Hồ, Múa rối nước.
- **Dealt:** Đường làng (lead), Ngày sang đêm (dealt), Bản đồ hành trình (wildcard). **Swapped:** Ngày sang đêm for Cờ hiệu, because day and night is NG-29 (A-351). The swap is recorded in `design-deal-log.json`.
- **Chosen:** Đường làng, unattended (A-350). It is the only direction that passes NFR-48's covered-bar test by construction.
- **Key decisions:**
  - Slow layers take their setting from `view.center`; track-speed layers take it from world position, so landmarks sit on their percentage.
  - The next setting enters from the right with a 48-px dithered front.
  - The leader's tag stays gold with plate glyphs (A-355).
  - Pointers and the ring are two-tone, so they reach at least 3.23:1 over every drawn colour.
- **Measured:** 14 race renders (7 scenes, 1920 in Vietnamese and 1280 in English) plus a directions sheet and a parts sheet. 0 tag overlaps, up to 50 tags, race area 76.8% to 78.6% (65.1% while typing in find), band 8.9%, 0 clipped strings.
- **Verification budget:** one batched look, two fix batches (the second after an advisor read), one confirming look. No independent fresh-eyes critique; the P3 observer serves as the outside read.
- **Evidence tooling:** `board.html`, `board.css`, `board.js`, `tools/shoot.mjs` (renders and `measures.json`), `tools/contrast.py`. Run from the repo root: `node docs/discovery/werewolf-chase/design/wi-20261211-01/tools/shoot.mjs`.
- **Not offered, still unused:** Cột cây số (kilometre stones), Tranh Đông Hồ banners, Múa rối nước stage. Ngày sang đêm is retired by NG-29.

**2026-12-15 · version 2, after P3 observer round 1 (0 Critical, 5 Major, 8 Minor)**
- Applied every Major:
  - M-01: S5's moving detail is now the delta's crowd, and the lanterns hang still. S4's bamboo frame is named as its landmark. The wolf follows one "briefly" rule. FR-108's "beside" is recorded as a departure (A-360, Q-53).
  - M-02: FR-110's random-pick status is added, using the results' `picked` string. The parts board shows every status line with its prefix.
  - M-03: the first screen states the NFR-48 and NFR-40 targets.
  - M-04: "recommended" replaces "chosen", Q-50 asks Virgo to pick, and repetition is cut (about 7,500 words down to about 5,400).
  - M-05: process notes moved here.
- Applied Minors m-01 to m-08:
  - the road shade is named;
  - Q-41 and the phone question are dropped;
  - plain-language framing replaces template jargon;
  - non-binding assumptions are dropped (A-351, A-356, A-365 to A-367, A-369), and the delta questions the design assumes are listed;
  - the 0.5% label hysteresis is stated;
  - each board maps to a frame;
  - k = rows listed;
  - flag sizes are in px; DA-01, "row" and k are glossed.
- Also aligned with the re-based delta: FR-97 now says "show no confetti", so A-367's static-banner substitute is dropped.
- Process (v1 and v2):
  - Unattended run. Seven candidates went to `deal.py` with this folder's deal log. Ngày sang đêm was swapped for Cờ hiệu (NG-29, formerly A-351).
  - Renders: `tools/shoot.mjs` (Playwright 1.65.2), contrast from `tools/contrast.py`.
  - v2 re-rendered all 16 boards, since `shoot.mjs` renders all at once; s5, fs and parts are the ones that changed. Measures were unchanged except the boards' pixels.
  - Budget: one batched look; two fix batches in v1 (the second after an advisor read); a third batch for observer round 1. No independent fresh-eyes critique beyond the P3 observer.

**2026-12-15 · version 3, after P3 observer round 2 (0 Critical, 2 Major, 6 Minor; last fix round)**
- Applied every finding:
  - **M-01:** the reduced-motion leaves are now drawn still, as FR-97 and Story 7.1 ask. The SVG icons (A-357) are named as a header departure, folded into Q-54, and every string uses the [crown] / [triangle] icon notation.
  - **M-02:** one rule for moving details: one anchor per 300 strip-layer scenery px (1,200 px at 1080p), so at most 2 instances are in view. The board now follows it too.
  - **Minors:**
    - parts panel retitled "under the find field";
    - process phrases removed;
    - the combined bar label defined;
    - restating assumptions dropped, with a note that ids are non-contiguous;
    - the unused 6% frame dropped;
    - the wolf's 2 s defined as a render-only wall-clock phase of an 8 s cycle.
- Re-rendered all 16 boards in one `shoot.mjs` run; only the scenes with moving details and `parts-1920` changed. Measures are unchanged.

**2026-12-16 · version 4, role-line amendment**
- **Request:** Virgo, 2026-12-16, "display roles with name on chars": the name on top, the role below in smaller text, in this work item. Direction A was accepted by Virgo at P3 on the same day.
- **Design:** two-line tags. Line 2 is the role at 12 px 400, muted on plate tags and plate on gold tags, cut at 18 code points. Tags grow from 27 to 41 px. Plain tags drop the role before shrinking or hiding, and the 12 px small tag has no role line.
- **Measured** with the longest registry role names dealt first:
  - 0 overlaps and 0 clipped strings; smallest text 12 px.
  - Normal density: the same tag count as name-only.
  - Densest pack: 41 of 50 tags show, against 50 name-only. With the role line limited to the key tags and the top 10, 48 show (Q-64).
- **Tooling:** `roles.js` (generated from `role-roster-195.json`); `board.js` takes `roles=1`, `worst=1` and `rolecap=k`. `AMEND=1 node tools/shoot.mjs` renders the five amendment boards and merges its rows into `measures.json`.

**2026-12-16 · version 5, amendment 2: track band and scenery proportions**
- **Request:** Virgo, "reduce the race lane, more surrounding space" (to become Brief v4).
- **Options:** three, at a fixed race area: O1 modest (band 536 px, −15%), O2 strong (444 px, −30%), O3 tilted rows (536 px, pitches 80 to 122). The freed height goes one third to the sky and two thirds to the strip.
- **Measured** on the dense frame with the settled role-line coverage:
  - tags shown: built 48, O1 50, O2 41, O3 49, all with 0 overlaps;
  - figure pairs over 20% overlap: built 31, O1 42, O2 49, O3 40;
  - race area 78.6% in every option.
- **Recommended:** O1 (A-430, Q-70).
- **Tooling:** `board.js` takes `band=base|o1|o2|o3` and `view=bands`. `AMEND2=1 node tools/shoot.mjs` renders the O1 boards and the options sheet, and merges its rows into `measures.json`.
