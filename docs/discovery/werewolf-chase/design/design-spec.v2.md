# Design spec: MA SÓI RACE (version 2)

2026-12-07 · ui-ux-designer-agent, design rework on the chosen direction · status: proposed for P3 · version 1 is kept as `design-spec.v1.md`

**Source of truth:** `discovery-package.md` version 3, accepted by Virgo on 2026-12-07 (FR-01 to FR-50, NFR-01 to NFR-17, A-60 to A-74). Where this spec and `design-review.md` differ, the package wins.
**Canvas:** the local boards in `design-canvas/project/` (`canvas.json`, 14 boards). The published canvas (https://claude.ai/artifact/HqBhL914Ai1fhbAiu6un1u) still shows version 1 and is stale.
**Id sources:** E-nn and the C/H/M/L finding ids are defined in `design-review.md`; V-1 to V-10 are Virgo's decisions in `discovery-package.md` section 0 and `handoff.md`; FR, NFR, BR and A-nn ids are in `discovery-package.md` version 3.
**Asked of Virgo:** accept this spec at P3, including the design assumptions DA-01 to DA-20 at the end.
**Judged by:** paste to race in at most 4 host actions (NFR-07). No string clipped in either language (NFR-14). Lead-pack characters at 0.6x to 1.0x of the art cell (NFR-15). Names at least 12 px at 1920x1080 (NFR-10). Text contrast at least 4.5:1 (NFR-09).

## Design need

One host runs the game on one shared, projected screen, and the room watches without touching anything (A-20). Every spectator wants three answers: which character am I, where am I in the race, and who won, and was it fair. Version 3 of the package fixes the arena as Tốp đầu (V-2) and adds what version 1 of this spec lacked: a guarded Stop race (V-1), two interface languages (V-6), Virgo's button wording (V-7), a 22 to 900 s clock (V-8, raised from 16 s by Virgo on 2026-12-07, handoff.md), one distinct character per role in 128 px art cells with idle, run, victory and defeat (V-3 to V-5), faction-coloured placeholders until art arrives (FR-31, FR-36, FR-37), and the unofficial-roster credit (FR-38).

Constraints carried in: up to 200 runners (FR-25, NFR-01). A role decides appearance only (BR-01). Original art only: Virgo's reference sheet is a style target, and its 16 characters are never copied, traced or shipped (C-02, V-3). No text calls a role official (FR-38, C-03). WCAG 2.2 AA (NFR-09).

### Changes from v1

| Item | What changed | Where |
|---|---|---|
| E-01, C1 | Arena choice settled by Virgo (V-2) and written into package v3 (FR-16, FR-17, FR-25 to FR-27) | Chosen direction |
| E-02, M9 | LeadPack redrawn: top-10 leaderboard, caption rail, Follow leader toggle, depth slots and camera rules | Chosen direction, Camera rules; `LeadPack*.dc.html` |
| E-03, C2, L3 | 128 px art cell, baseline y = 120, bottom-centre anchor, facing right, raster; one size table. Exception: Winner draws the victory animation at an integer 2.0x (256 px). It is the only character on a static screen, the room needs it large, and FR-49 fixes the art at 128 px cells, so no larger tier exists. Linear filtering will soften it; Task 4.a checks the first batch at 2.0x, and if it reads poorly the Winner caps at 1.5x (192 px) | Art cell and sizes; `Characters.dc.html` |
| E-04, H3 | Four faction tokens with fixed inks, faction symbol and name beside every faction colour; the eight cloak colours are retired | Tokens |
| E-05 | Overridden by V-5: idle plays in the start countdown, defeat for non-winners in camera at the finish (A-64); run is 8 frames | Art cell and sizes |
| E-06, H2 | Generic placeholder runner (all four animations) and placeholder portrait | Art cell and sizes; `Characters.dc.html` |
| E-07, H2 | "Hình tạm" / "Placeholder art" badge, icon plus text, in the Reveal header; no badge on role names | Screens and states, Reveal |
| E-08, M10 | Art loads behind Setup; Reveal shows face-down cards with a progress line; Start waits only on the first camera frame's art. Packing, format, alpha and re-slice rules carried as requirements on the art and the manifest | Screens and states, Asset and manifest rules |
| E-09, H4 | Reveal in three densities; dense grid in faction bands with counts, sorted by name, with Find a name; honest reshuffle line | Screens and states, Reveal; `Reveal*.dc.html` |
| E-10, H5, L5 | Name rules: role names 2 lines, never cut; participant names 2 lines; shrink then wrap in lists; Winner fit-text. A 40-character name is on every screen board; V060 is on the Reveal boards and the finish Winner boards | Name and text rules |
| E-11, H6 | Language, sound and fullscreen toggles in the same top-right corner of every screen, `aria-pressed` | Screens and states |
| E-12, H1, H7 | Setup invalid states: issue list with line numbers, disabled Deal the roles with a reason, live count, registry error panel; FR-38 credit line | Screens and states, Setup; `Setup*.dc.html` |
| E-13, H8 | Find: A-66 matching, one match cuts, several listed, none says so, live region, Enter and Escape | Screens and states |
| E-14, M1 | "Còn lại 00:42" on the arena, "sau 47,2 giây" on Winner; stage authored at 1280x720 and scaled to fit with letterbox or pillarbox bars (DA-01); clock by digit height | Tokens, Screens and states |
| E-15, M4 | Reduced-motion rules for every screen; no flash more than once | Accessibility |
| E-16, M5 | Winner timeout variant; final rankings with top 10 in view, host-scrollable | `WinnerTimeout.dc.html` |
| E-17, M2, L1, L2 | Every action is a `<button>`; initial focus on each primary action; focus token per surface; double ring on yellow buttons | Accessibility |
| E-18, M3 | Language decided by Virgo (V-6); Vietnamese default (A-61); `lang` on page, role names and participant names | Screens and states, string table |
| E-19, M8 | Course strip as a density band with dots for the top 10, a pin for the found runner, a camera bracket and a fixed legend | Camera rules |
| E-20, M10 | Face-down Reveal with art progress | Screens and states |
| E-21, M11 | Vietnamese gate rendered at real sizes; one line height per text role (1.15 mixed-case display, 1.2 all caps and role names) | Name and text rules, Accessibility |
| E-22 | Not a design item (texture compression); left to Task 3.a | - |
| E-23 | Not adopted in this version (finish-photo panel) | - |
| E-24 | 360 px rules written per screen | Screens and states |
| M6 | Applies to Số đeo only, which was not chosen | - |
| M7 | Closed by V-7 and A-62 | String table |
| L4 | Decorative chips stay non-interactive; nothing to fix | - |

## Directions considered

Version 1 dealt three directions for the Race Arena from seven candidates (log: `docs/design/design-log.md`, 2026-12-04), all drawn as the same screen at 1280x720. On 2026-12-07 Virgo chose Tốp đầu (decision V-2 in the package), because it is the only one of the three that shows the characters near their native size while still placing all 200 runners on screen. The other two stay on the canvas, labelled "not chosen".

- Số đeo (race day, the lead): scrolling lanes with a bib per runner. At 200 runners a lane is 24 px and a sprite about 22 px, so the art is not legible. Not chosen.
- Tốp đầu (sports broadcast, the dealt pick): a camera on the lead pack, a caption rail and a course strip with every runner. Chosen by Virgo (V-2).
- Ảnh về đích (photo finish, the wildcard): a flip scoreboard with a thin field of dashes; characters appear only in the finish photo. Not chosen.

## Chosen direction

Decided by Virgo on 2026-12-07 (V-2): **Tốp đầu**, a sports-broadcast arena. The camera follows the lead pack and draws at most 10 characters large. A lower-third caption rail names every character in view. A top-10 leaderboard sits on the stage, and a course strip along the bottom shows all 200 runners at once. Signature: the course strip, where the whole field reads as one density band with the top 10 as dots and the found name as a yellow pin.

The flow keeps four screens. Stop race is a guarded side exit, offered only in the countdown and the race (A-71).

```mermaid
flowchart LR
  S["Setup<br/>primary: Chia vai / Deal the roles"] --> R["Reveal (READY)<br/>primary: Bắt đầu đua / Start the race<br/>secondary: Cuộc đua mới / New race"]
  R --> C["Start countdown 3-2-1<br/>idle animation"] --> A["Arena (RACING)<br/>Stop race, guarded"]
  A --> W["Winner<br/>primary: Đua lại / Race again<br/>secondary: Cuộc đua mới / New race"]
  C -- "Stop race confirmed" --> S
  A -- "Stop race confirmed, no winner yet" --> S
  W -- "Race again: same runners and roles, new seed" --> R
  W -- "New race: names kept" --> S
  R -- "New race: names kept" --> S
```

### Arena layout at 1280x720

All sizes in this spec are at the 1280x720 stage. The stage scales by the smaller of viewport width / 1280 and viewport height / 720 and is centred; the leftover space is letterbox (top and bottom) or pillarbox (left and right) bars in `color.plate`, so no aspect ratio clips the course band or any other region. At 1920x1080 the scale is exactly 1.5; in a 1920x950 browser window it is 1.32, which keeps names at 17 px or more and lead-pack cells inside NFR-15's band relative to the stage. Fullscreen (FR-28) gives the full scale (DA-01).

| Region | Box | Holds |
|---|---|---|
| Top bar | y 0 to 64 | Brand plate, "Còn lại" plus clock digits (56 px Barlow Condensed 800, digits about 40 px tall, 60 px at 1080p), status chip, Stop race (outlined, secondary), language, sound and fullscreen |
| Stage | y 64 to 468 | Sky, field and road; up to 10 characters in four depth rows; top-10 leaderboard panel 304 px wide at the right; the cut notice at the top left during a cut |
| Caption rail | y 474 to 576 | One plate per character in view, in rank order, 5 columns by 2 rows, 48 px or taller: rank chip plus the participant name on at most 2 lines (17 px Barlow Condensed 600). No role line (A-53) |
| Course band | y 580 to 720 | "Đường đua, 200 người chạy", Find a name with its live result, Follow leader toggle; the course strip and its legend |

### Camera rules

- **Span:** 15% of the course, ending 0.8% ahead of the leader (A-74, DA-02). During a 3 s cut the span ends 1% ahead of the found runner.
- **Who is drawn** (FR-17; Virgo's decision at P3, handoff.md 2026-12-07): at most 10 characters, the 10 highest-ranked runners inside the span, ties by lane order; at the start, the first 10 by lane. During a cut the found runner is always drawn: if it is not among the 10, it replaces the lowest-ranked of them, so FR-17's cap of 10, each with a caption, holds. Characters are placed left of the leaderboard panel (x 70 to 890), never under it.
- **Scale:** the leader, or the cut target during a cut, at 1.0x (128 px). Everyone else at 0.75x (96 px), which is 144 px at 1080p and inside NFR-15's 115 to 192 px (DA-03).
- **Depth slot:** lane mod 4 picks one of four baselines 32 px apart (y 282, 314, 346, 378 in stage coordinates). Back rows are drawn first, so overlaps always stack the same way (FR-16, A-15) (DA-04).
- **Rank chip:** above each head, signal fill with a 2 px plate ring. If two chips would overlap, the one in the farther row lifts 22 px, at most two tiers (DA-05).
- **Cut and return:** a single match cuts the camera to that runner for 3 s, then returns to the leader. Follow leader is a toggle (`aria-pressed`), pressed while following and released during a cut. Pressing it while released returns to the leader at once; pressing it while already pressed does nothing (FR-27, A-67).
- **Course strip:** one density bar per 1% of the course (#8F86D6 on plate), white dots for the top 10, a yellow pin and label for the found runner, and a yellow camera bracket over the span. The bracket and the dots carry a 2 px plate ring, so they keep 3:1 where they cross the bars. The legend sits at a fixed place under the strip, so labels never collide with the bracket. The pin label shows the name in full on one line and flips to the left of the pin within 15% of the finish (DA-06).

### Art cell and sizes

Drawn on `Characters.dc.html`.

- **Cell:** 128x128 px, figure up to 112 px tall, feet on the baseline at y = 120, bottom-centre anchor, facing right toward the finish (FR-49, A-63). Raster art, drawn with linear filtering. Style target: Virgo's reference sheet, for style only.
- **Animations:** idle 4 frames, during the start countdown; run 8 frames, while racing; victory 6 frames, for the winner in camera at the finish and on Winner; defeat 6 frames, for every other character in camera when the winner is declared (A-63, A-64, V-5).
- **Placeholder runner** (FR-31, A-72): one generic figure drawn once in greyscale and tinted with the faction colour at runtime. It has a 2 px plate outline, so the tint never has to carry contrast, and the faction symbol on the chest. All four animations exist for it.
- **Placeholder portrait** (FR-36): at every size, a faction-filled block with a 2 px plate inner ring that holds the faction symbol, the role name and the faction name, in the faction ink. Large (up to 12 runners): 180 x 100 px or more, symbol 36 px, role name 14 px, faction name 12 px. Medium and dense (13 to 200 runners): the block spans the card width under the participant name, symbol 24 px, role name 12.5 px, faction name 11 px. The role name wraps to at most 2 lines and is never cut (FR-35); V060 fits 2 lines at both sizes (measured). A role with Virgo's card art shows the card at the square size in the table below, with the role name beside it (DA-12).

| Where | Size at 1280x720 | Scale of the 128 px cell |
|---|---|---|
| Camera, leader or cut target | 128 px | 1.0x |
| Camera, everyone else | 96 px | 0.75x |
| Winner, victory pose | 256 px | 2.0x, the one exception to E-03's 0.6x to 1.0x range (see Changes from v1) |
| Reveal portrait, up to 12 runners | 100 px card; placeholder block 180 x 100 px | Virgo's card, or the labelled placeholder |
| Reveal portrait, 13 to 60 runners | 64 px card; placeholder block card-wide | same |
| Reveal portrait, 61 to 200 runners | 44 px card; placeholder block card-wide | same |

> **Erratum (2026-12-09):** Every animation has 8 frames in a 1024 x 128 strip (FR-49, requirements version 4), so idle, victory and defeat are no longer 4, 6 and 6 frames. The bullets above are kept as drawn.

### Asset and manifest rules

These carry review item E-08 as requirements the art (WI-20261204-04) and the asset manifest and loader (WI-20261204-02, WI-20261204-03) must meet. Task 3.a measures the memory and download figures before they are fixed.

- **Strips:** one horizontal strip per animation per role, frames of exactly 128 x 128 px laid left to right with no gaps: run 1024 x 128 (8 frames), idle 512 x 128, victory and defeat 768 x 128 (A-63).
- **Format:** lossless WebP, with a PNG fallback of the same size; listed in the asset manifest by role id and animation (FR-30, FR-32). A strip that breaks the cell rules is rejected and the role falls back to the placeholder (FR-49).
- **Alpha:** cleaned at export. Alpha 1 to 3 becomes 0 (no stray haze), and body pixels at alpha 249 to 254 become 255. No colour bleeds into fully transparent pixels.
- **Re-slice:** every frame is re-sliced into its fixed cell with the figure's feet on y = 120 and its centre on x = 64; no frame touches a cell edge (at least 2 px clear on each side), so linear filtering never samples a neighbour.
- **Arena atlas pages:** built at load, 2048 x 2048 px, grouped by faction, run frames at a 96 px tier (21 x 21 = 441 frames, 55 roles a page, 4 pages for 195 roles). The leader and the cut target draw from the 128 px strip. If Task 3.a measures the pages over the phone budget (about 64 MB uncompressed, an estimate), compressed GPU textures are the fallback (E-22).
- **Portraits:** Virgo's card files, one per role id in the manifest, shown at the Reveal and Winner sizes; until a file arrives the labelled placeholder portrait is used (FR-36).

> **Erratum (2026-12-09):** Strips are 1024 x 128 for every animation (FR-49, version 4), not 512 or 768 wide. Role strips loaded as textures on demand, at most 48 resident, replace the "Arena atlas pages" bullet (SB-WI-20261204-02-v1, ADR-003). The bullets above are kept as drawn.

### Name and text rules

- **Role names** (FR-35): in full, at most 2 lines, never cut, `lang` set to the active language. Dense Reveal cells leave about 165 px of text width at 12.5 px. The longest name, V060 "Người Tạo Bằng Chứng Ngoại Phạm", renders in 2 lines on Reveal and in 1 line on Winner (measured).
- **Participant names** (FR-47): at most 2 lines on reveal cards, caption plates, setup chips and the Winner heading. In single-line lists (leaderboard, final rankings) the name first shrinks from 15 to 13 px, then wraps to a second line. It is never shortened, and no name uses `text-overflow: ellipsis`. The one single-line exception is the strip pin label, which shows the full name.
- **Winner heading:** fit-text from 136 px down to 64 px, at most 2 lines, line height 1.15. A 40-code-point name fits 2 lines at 64 px and 1.15 (measured).
- **Line height, one rule per text role:**

| Text role | Line height |
|---|---|
| Display, mixed case (participant names on cards, captions, setup chips, Winner heading; headings) | 1.15 |
| Display, all caps (brand plate; any caps line that could wrap) | 1.2 |
| Role names, faction names, list names (leaderboard, rankings), placeholder labels | 1.2 |
| Body and help text, issue list, dialog text | 1.4 |
| Single-line numerals (clock, rank chips) | 1.0 to 1.2, never wrapping |

## Screens and states

Every screen has a loading, empty, error and success state below. The language, sound and fullscreen toggles sit in the same top-right corner of every screen and state (FR-28, SC 3.2.3). Each is a `<button aria-pressed>` with a stable name ("Âm thanh", "Toàn màn hình"; the language pair is a group named "Ngôn ngữ" with VI and EN buttons, each marked with its own `lang`). Switching language changes strings in place within 200 ms and keeps focus on the toggle (FR-45).

| Screen | Loading | Empty | Error | Success |
|---|---|---|---|---|
| 1 Setup | Usable at once. Character art loads in the background (A-68), and the registry is checked at app load (FR-43). Nothing blocks typing | Empty textarea, count "0 / 200", issue list says "Chưa có tên nào. Dán danh sách vào ô trên.", Deal the roles disabled with its reason | Per-line issue list (duplicate, over 40 code points, over 200 names), clock range message, Deal the roles disabled with "Sửa {k} lỗi ở trên để chia vai.". The registry error (FR-43) and unreadable registry (FR-44) are a blocking panel in place of the stopped notice, listing the faulty role ids for the maintainer. Drawn: `Setup.dc.html`, `SetupEN.dc.html` | Valid list and clock, live count, Deal the roles enabled and focused. After a stop: the notice "Cuộc đua trước đã dừng, không có người thắng…" with Đóng (FR-40) |
| 2 Reveal | "Đang chia vai…" while shuffling, then cards face-down. If art is still loading, the header shows "Đang tải nhân vật 112/195", and cards flip with placeholder art where art is missing | Not reachable: Deal the roles needs at least 1 name | Find: "Không tìm thấy “Thu Ha”", or "{k} người khớp. Chọn một:" with up to 10 choices. An art file that fails falls back to the placeholder (FR-31), and the badge appears | Every card face-up, Start the race enabled and focused (READY). Header: "200 người chạy, 195 vai · 5 vai được chia hai lần" (the reshuffle line only when one happened), plus the "Hình tạm" badge while any placeholder is used. Drawn: `Reveal.dc.html`, `RevealEN.dc.html` |
| 3 Arena | Start countdown: runners in idle at the start, a 3-2-1 overlay in 160 px digits, status "Chuẩn bị", Stop race offered. Start the race waits only for the art of the first 10 characters in camera | Not reachable: a race has at least 1 runner. Find with an empty field shows nothing. In the start countdown and at FINISHED, Find and Follow leader are shown disabled (`aria-disabled`, activation ignored), since BR-07 accepts Find only in CHARACTER_REVEAL, READY and RACING and Follow leader only in RACING | Find not found or several matches, as on Reveal. Stop race guard: an `alertdialog` with "Tiếp tục đua" focused, while the race keeps running behind a 45% scrim. Drawn: `LeadPackStop.dc.html` | Racing and following the leader (`LeadPackEN.dc.html`); a found name with a 3 s cut, a strip pin and "Đã tìm thấy Thu Hà, hạng 48" (`LeadPack.dc.html`); at the finish, victory for the winner and defeat for the others in camera. On a timeout pick the camera cuts to the picked runner (drawn at 1.0x, as in a find cut), which plays victory while the other characters in view play defeat |
| 4 Winner | Victory art: if the winner's art is not loaded, the placeholder victory pose is shown at once | Not reachable: a celebration always has a winner (BR-02) | No error path. A stop request that loses to a finish is discarded silently, and this screen is the answer (FR-41) | Finish: "Về đích đầu tiên sau 47,2 giây" (`Winner.dc.html`, `WinnerEN.dc.html`). Timeout: "Hết giờ. Chọn ngẫu nhiên 1 trong 200 người chạy.", with the winner first in the rankings and tagged "Chọn ngẫu nhiên" (`WinnerTimeout.dc.html`). Đua lại is focused |

> **Erratum (2026-12-10, WI-20261204-03):**
>
> - The 3-2-1 overlay of screen 3 is built as drawn: 160 px digits over the arena, timed from the `performance.now()` value passed to `startRace`.
> - Portraits are the FR-36 placeholder for every role until Virgo's card files arrive (A-125), so the "Hình tạm" badge shows on every Reveal.
> - The find list opens above the field, over caption plate 2, because below it there are 94 px and ten options need about 300 px (WI-20261204-02, RV-UX-04). The "Find" bullet of screen 3 says "under the field" and is kept as drawn.
> - The Stop race scrim starts below the 64 px top bar, so the clock stays in view and the language toggles stay usable while the dialog is open. The "45% scrim" in the Arena error cell is kept as drawn.
> - The Winner rankings show the time ("{t} s") for runners that crossed the line and nothing for the others. The `to_go` string ("{m} m to go") is not used, because the engine defines no course length in metres.
> - The Winner screen's finish line uses the string table key `decided_finish` ("Về đích đầu tiên sau {t} giây" / "First over the line after {t} s"), by Virgo's choice of 2026-12-09. The Brief's "finished first in" is a paraphrase of it.
> - 360 px layouts of Setup, Reveal and Winner move to WI-20261204-05, with the arena's (A-131). The "360 px" bullets below are kept as drawn.

### 1 Setup

- **Clock** (FR-01, FR-02): a digits-only input (`inputmode="numeric"`), default 60. The help line states the range: "Từ 22 đến 900…". Anything else gives "Nhập số giây từ 22 đến 900, chỉ gồm chữ số." and disables Deal the roles.
- **Names** (FR-03 to FR-07): the count "187 / 200" is a polite live region. A textarea cannot mark single lines, so issues are listed under it, one button per issue that moves focus and selection to that line: "Dòng 14 và 87 trùng tên: Thu Hà", "Dòng 31 dài 50 ký tự, tối đa 40". A name repeated three or more times is one issue listing every line ("Dòng 14, 87 và 152 trùng tên: …"), so every duplicate line is marked (FR-05). The list shows the first 5 issues, then "Và {k} lỗi khác. Sửa các lỗi trên để xem tiếp.". The preview chips (2 columns, number = start position) mark the same lines with "Trùng" or "Quá dài", in text plus icon.
- **Deal the roles** ("Chia vai"): while invalid it uses `aria-disabled="true"`: it stays focusable, activation does nothing, and activating it announces the reason through the polite live region, has a dashed border on the disabled tokens, and the reason sits beside it.
- **Credit** (FR-38): a persistent footer line at 15 px, ink on sky (11.49:1), in the active language. VI: "Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe." EN: "Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe." No string anywhere uses "official" or "chính thức" without its negation.
- **360 px:** the form and preview stack; the preview collapses to a count with a disclosure; the credit wraps to 2 lines.

### 2 Reveal

- **Densities** (FR-48, DA-07): up to 12 runners, large cards with a 100 px portrait in 4 columns; 13 to 60, medium cards with a 64 px portrait in 4 columns; 61 to 200, dense cells with a 44 px portrait (or the card-wide placeholder block) in 5 columns. At every density the cards sit in four faction bands in roster order (Dân Làng, Ma Sói, Độc Lập, Đặc Biệt), and an empty band is omitted. Each band header is sticky and shows a faction chip (symbol, name, colour) and a count. Cards sort by name with the A-66 fold (đ read as d).
- **Reveal timing** (FR-12, NFR-07): after Deal the roles, cards flip in deal order over at most 3 s whatever the count, then revealDone and READY (DA-08). After Race again the Reveal opens face-up in READY at once: no flip, no art wait, Start the race focused, so READY is reached within 1 s (FR-23, NFR-08).
- **Find a name:** one match scrolls to the card and highlights it for 3 s (yellow halo plus focus-colour border); the result goes to a polite live region.
- **Footer:** "Cuộc đua mới" (secondary, FR-24), the fairness line, and "Bắt đầu đua" (primary, focused).
- **360 px:** 2 columns of dense cells; the band headers stay sticky; the footer stacks with Start full width.

### 3 Arena

- **Stop race** (FR-39 to FR-41, A-60, A-71): in the top bar during the countdown and the race only, outlined and never the primary style. The dialog reads "Dừng cuộc đua? Sẽ không có người thắng. Cuộc đua vẫn chạy cho đến khi bạn xác nhận." "Tiếp tục đua" has initial focus and Escape cancels. The confirm button reads "Dừng, không có người thắng" / "Stop, no winner", a label distinct from the top-bar trigger (MV-07), and uses the error fill. On confirm with no winner recorded, the screen returns to Setup with the notice. If a winner is recorded while the dialog is open, it closes and the celebration follows.
- **Find** (FR-26, A-66): prefix match after trim, NFC, case fold and diacritic removal. One match cuts. Several open a list of up to 10 under the field (arrow keys, Enter picks). None gives "Không tìm thấy “…”". Escape clears.
- **Status chip:** "Chuẩn bị" during the countdown, "Đang đua" while racing, "Đã về đích" at FINISHED.
- **360 px** (phone, NFR-02): the stage keeps the camera with the leader at 1.0x; the leaderboard collapses to the top 3 over the stage; the caption rail shows 4 plates in 2 columns; the strip stays; Find and Follow leader move into a bottom sheet.

### 4 Winner

- **Layout:** victory pose (256 px, 2.0x) on a signal disc at the left. In the centre: "Người thắng", the name heading, a faction chip plus the role name, how it was decided, then Đua lại (primary signal, focused) and Cuộc đua mới. Final rankings on a white card at the right: top 10 in view, the full order scrolls for the host (A-14). Times use a decimal comma in Vietnamese and a point in English (DA-11).
- **Confetti** is decorative (`aria-hidden`) and stays in the top band, clear of the controls.
- **360 px:** the art shrinks to 160 px above the name; the rankings move below the buttons.

### String table

One table holds every interface string, VI and EN per key (FR-46). Participant names are never translated (A-61). "Fit check" records how each string was proven to fit at 1280x720 with the real fonts loaded (Barlow Condensed and Be Vietnam Pro from Google Fonts). "Boards" means the string is rendered on the VI or EN boards; "slot test" means it was rendered in its box width, font and line limit with the longest realistic values (a 40-character name, V060, 3-digit counts). All 106 slot renders and every marked text block on the 10 screen boards fit: 0 overflow, 0 over the line limit. The check covers 1280x720 only; 1920x1080 follows from uniform scaling (DA-01) and is not measured. Button texts follow V-7 and A-62.

| Key | Tiếng Việt (default) | English | Fit check |
|---|---|---|---|
| `brand` | MA SÓI RACE | MA SÓI RACE | VI and EN boards |
| `lang_group` | Ngôn ngữ | Language | accessible name only, not drawn |
| `lang_vi` | Tiếng Việt | Tiếng Việt | accessible name only, not drawn |
| `lang_en` | English | English | accessible name only, not drawn |
| `sound` | Âm thanh | Sound | accessible name only, not drawn |
| `fullscreen` | Toàn màn hình | Fullscreen | accessible name only, not drawn |
| `setup_title` | Thiết lập cuộc đua | Race setup | VI and EN boards |
| `clock_label` | Đồng hồ cuộc đua, tính bằng giây | Race clock, in seconds | VI and EN boards, slot test |
| `clock_help` | Từ 22 đến 900. Hết giờ mà chưa ai về đích thì chọn ngẫu nhiên một người thắng. | From 22 to 900. If nobody finishes before time runs out, one runner is picked at random. | VI and EN boards, slot test |
| `clock_error` | Nhập số giây từ 22 đến 900, chỉ gồm chữ số. | Enter whole seconds from 22 to 900, digits only. | slot test |
| `names_label` | Người chạy, mỗi dòng một tên | Runners, one name per line | VI and EN boards |
| `count` | {n} / 200 | {n} / 200 | VI and EN boards |
| `names_help` | Dòng trống được bỏ qua. Mỗi tên khác nhau, tối đa 40 ký tự. | Blank lines are skipped. Every name different, 40 characters at most. | VI and EN boards, slot test |
| `issues_title` | Cần sửa trước khi chia vai | Fix these before dealing the roles | VI and EN boards, slot test |
| `issue_dup` | Dòng {list} trùng tên: {name} | Lines {list} have the same name: {name} | VI and EN boards, slot test (2 lines with a 40-character name) |
| `issue_more` | Và {k} lỗi khác. Sửa các lỗi trên để xem tiếp. | And {k} more issues. Fix the ones above to see them. | slot test |
| `issue_long` | Dòng {a} dài {n} ký tự, tối đa 40 | Line {a} is {n} characters long, 40 at most | VI and EN boards, slot test |
| `issue_over` | {n} tên, tối đa 200. Xoá bớt {k} tên. | {n} names, 200 at most. Remove {k}. | slot test |
| `issue_none` | Chưa có tên nào. Dán danh sách vào ô trên. | No names yet. Paste the list above. | slot test |
| `deal` | Chia vai | Deal the roles | VI and EN boards, slot test |
| `deal_reason` | Sửa {k} lỗi ở trên để chia vai. | Fix the {k} issues above to deal the roles. | VI and EN boards, slot test |
| `credit` | Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe. | Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe. | VI and EN boards, slot test |
| `stopped` | Cuộc đua trước đã dừng, không có người thắng. Tên và đồng hồ được giữ nguyên. | The last race was stopped with no winner. Names and clock are kept. | VI and EN boards, slot test |
| `dismiss` | Đóng | Dismiss | VI and EN boards |
| `preview_title` | Vạch xuất phát | On the start line | VI and EN boards |
| `preview_hint` | Số là vị trí xuất phát. Vai được chia ở màn sau. | The number is the start position. Roles are dealt on the next screen. | VI and EN boards, slot test |
| `dup_tag` | Trùng | Duplicate | VI and EN boards, slot test |
| `long_tag` | Quá dài | Too long | slot test |
| `registry_error` | Không thể bắt đầu: dữ liệu vai có {k} lỗi. Chia vai bị tắt. | Cannot start: the role data has {k} errors. Dealing is off. | slot test |
| `registry_unavailable` | Không tải được dữ liệu vai. Tải lại trang để thử lại. | Role data could not be loaded. Reload the page to try again. | slot test |
| `art_loading` | Đang tải nhân vật {a}/{b} | Loading characters {a}/{b} | slot test |
| `reveal_title` | Vai đã chia | The roles are dealt | VI and EN boards, slot test |
| `reveal_summary` | {n} người chạy, {r} vai | {n} runners, {r} roles | VI and EN boards |
| `reshuffle` | {k} vai được chia hai lần | {k} roles dealt twice | VI and EN boards |
| `dealing` | Đang chia vai… | Dealing the roles… | slot test |
| `badge` | Hình tạm | Placeholder art | VI and EN boards, slot test |
| `f_VILLAGE` | Dân Làng | Village | VI and EN boards, slot test |
| `f_WEREWOLF` | Ma Sói | Werewolf | VI and EN boards, slot test |
| `f_INDEPENDENT` | Độc Lập | Independent | VI and EN boards, slot test |
| `f_SPECIAL` | Đặc Biệt | Special | VI and EN boards, slot test |
| `band_count` | {n} người | {n} runners | VI and EN boards |
| `find_label` | Tìm tên | Find a name | VI and EN boards |
| `find_one` | Đã tìm thấy {name}, hạng {r} | Found {name}, rank {r} | VI boards, slot test |
| `find_one_reveal` | Đã tìm thấy {name} | Found {name} | VI and EN boards |
| `find_many` | {k} người khớp. Chọn một: | {k} runners match. Pick one: | slot test |
| `find_none` | Không tìm thấy “{q}” | No runner named “{q}” | slot test |
| `fairness` | Vai chỉ quyết định hình dáng. Mọi người chạy có cơ hội như nhau. | A role decides the look only. Every runner has the same chance. | VI and EN boards, slot test |
| `start` | Bắt đầu đua | Start the race | VI and EN boards, slot test |
| `new_race` | Cuộc đua mới | New race | VI and EN boards, slot test |
| `time_left` | Còn lại | Time left | VI and EN boards, slot test |
| `st_countdown` | Chuẩn bị | Get ready | slot test |
| `st_racing` | Đang đua | Racing | VI and EN boards, slot test |
| `st_finished` | Đã về đích | Finished | slot test |
| `stop` | Dừng cuộc đua | Stop race | VI and EN boards, slot test |
| `stop_title` | Dừng cuộc đua? | Stop the race? | VI boards, slot test |
| `stop_body` | Sẽ không có người thắng. Cuộc đua vẫn chạy cho đến khi bạn xác nhận. | No winner will be declared. The race keeps running until you confirm. | VI boards, slot test |
| `stop_cancel` | Tiếp tục đua | Keep racing | VI boards, slot test |
| `stop_confirm` | Dừng, không có người thắng | Stop, no winner | VI boards, slot test |
| `top10` | Tốp 10 | Top 10 | VI and EN boards |
| `leader` | Dẫn đầu | Leader | VI and EN boards |
| `course` | Đường đua, {n} người chạy | Course, {n} runners | VI and EN boards, slot test |
| `camera` | Máy quay | Camera | VI and EN boards |
| `legend_found` | Tên đã tìm | Found name | VI and EN boards |
| `legend_density` | Số người chạy | Runners | VI and EN boards |
| `start_line` | Xuất phát | Start | VI and EN boards |
| `finish_line` | Đích | Finish | VI and EN boards |
| `follow` | Theo người dẫn đầu | Follow leader | VI and EN boards, slot test |
| `cut` | Đang xem {name}. Quay về người dẫn đầu sau {s} giây. | Showing {name}. Back to the leader in {s} s. | VI boards, slot test (2 lines with a 40-character name) |
| `winner` | Người thắng | Winner | VI and EN boards |
| `decided_finish` | Về đích đầu tiên sau {t} giây | First over the line after {t} s | VI and EN boards, slot test |
| `decided_timeout` | Hết giờ. Chọn ngẫu nhiên 1 trong {n} người chạy. | Time ran out. Picked at random from all {n} runners. | VI boards, slot test |
| `picked` | Chọn ngẫu nhiên | Picked at random | VI boards, slot test |
| `final` | Thứ hạng chung cuộc | Final rankings | VI and EN boards, slot test |
| `final_note` | {n} người chạy. Danh sách cuộn được. | {n} runners. The list scrolls. | VI and EN boards, slot test |
| `secs` | {t} giây | {t} s | VI and EN boards |
| `to_go` | còn {m} m | {m} m to go | VI boards, slot test |
| `race_again` | Đua lại | Race again | VI and EN boards, slot test |
| `again_help` | Đua lại giữ người chạy và vai. Cuộc đua mới quay về thiết lập. | Race again keeps the runners and roles. New race goes back to setup. | VI and EN boards, slot test |
| `webgl_unavailable` | Trình duyệt này không vẽ được cuộc đua vì không có WebGL. Chia vai bị tắt. | This browser cannot draw the race because WebGL is unavailable. Dealing is off. | Added by WI-20261204-03. Fit check: the blocking panel at 1280x720 (TC-17) |
| `fullscreen_unavailable` | Trình duyệt này không hỗ trợ toàn màn hình. | Fullscreen is not available in this browser. | Added by WI-20261204-03. Accessible reason of the disabled fullscreen toggle |

## Tokens

All values in this table are at 1280x720 (DA-01). Contrast is WCAG 2.x, computed by script for every pair used.

| Token | Value | Role |
|---|---|---|
| color.plate | #241B5E | Arena and Winner ground, primary buttons, text on light |
| color.plate-2 | #3A2F7A | Caption plates, rail dividers, status chip |
| color.signal | #FFD23F | Brand plate, rank chips, Race again, camera bracket, found pin, pressed toggles |
| color.sky | #FFD9B0 | Setup and Reveal ground, arena sky |
| color.field | #6DBE8B | Arena grass band |
| color.road | #C98B5A | Arena road |
| color.surface | #FFFFFF | Cards, inputs, dialog |
| color.ink | #2A2233 | Secondary text on light |
| color.accent-text | #4A3F8F | Role names on white |
| color.muted-on-plate | #C9C3EE | Secondary text on plate |
| color.error | #9E1B12 | Error text, error border, confirm Stop race fill |
| color.error-bg | #FFF1EE | Issue list ground |
| color.disabled-bg / color.disabled-text | #E6E3EF / #3D3754 | Disabled Deal the roles (dashed border) |
| color.density | #8F86D6 | Course-strip density bars |
| color.focus-light / color.focus-dark | #C8401C / #FFD23F | Focus ring, 3 px, 2 px offset, by surface; on yellow buttons a 2 px plate inner ring sits inside the yellow outer ring |
| faction.village / ink | #D4AC67 / #1A1A1A | Dân Làng · Village, symbol: house |
| faction.werewolf / ink | #A94A48 / #FFFFFF | Ma Sói · Werewolf, symbol: paw |
| faction.independent / ink | #8062A8 / #FFFFFF | Độc Lập · Independent, symbol: four-point star |
| faction.special / ink | #57969B / #1A1A1A | Đặc Biệt · Special (roster faction `SPECIAL`), symbol: half-filled circle |
| font.display | Barlow Condensed 600/700/800 | Clock, names, headings, primary buttons |
| font.text | Be Vietnam Pro 400 to 700 | Labels, body, role names, list names |
| size.clock | 56 px font, digits about 40 px tall (60 px at 1080p) | Arena clock, at least 48 px at 1080p (NFR-09) |
| size.name-min | 13 px (19.5 px at 1080p) | Smallest participant name anywhere (NFR-10 asks 12 px at 1080p) |
| size.target | 44 px minimum | Every button, toggle and input |
| radius.control / card / plate | 10 to 14 / 12 to 16 / 6 to 8 px | Controls, cards, caption plates and chips |
| art.cell | 128 px, baseline 120, anchor bottom centre | Every animation frame (FR-49) |
| motion.cut | 3 s hold, 400 ms ease-out pan (cut under reduced motion) | Find cut (A-67) |
| motion.reveal | at most 3 s total flip | Reveal (NFR-07) |

Faction colours come from the roster (`role-roster-195.json`); a role's colour is its faction's.

## Accessibility

Target: **WCAG 2.2 AA** on every screen and state, in both languages.

| Pair | Ratio | Need | Result |
|---|---|---|---|
| plate on surface, white on plate | 15.07 | 4.5 | pass |
| plate on sky | 11.34 | 4.5 | pass |
| plate on signal, signal on plate | 10.44 | 4.5 | pass |
| ink on sky / on surface | 11.49 / 15.27 | 4.5 | pass |
| accent-text on surface | 8.75 | 4.5 | pass |
| muted-on-plate on plate | 8.99 | 4.5 | pass |
| white on plate-2 (caption plates) | 11.24 | 4.5 | pass |
| ink #1A1A1A on Village / on Special | 8.20 / 5.17 | 4.5 | pass |
| white on Werewolf / on Independent | 5.58 / 4.96 | 4.5 | pass |
| error on surface / on error-bg / on sky | 8.02 / 7.28 / 6.03 | 4.5 | pass |
| white on error (confirm Stop race) | 8.02 | 4.5 | pass |
| disabled-text on disabled-bg | 8.86 | 4.5 | pass |
| focus-light on sky / on surface | 3.76 / 4.99 | 3 | pass |
| focus-dark on plate | 10.44 | 3 | pass |
| plate outline on sky / field / road (placeholder runner) | 11.34 / 6.74 / 5.26 | 3 | pass |
| density bar on plate | 4.70 | 3 | pass |
| top-10 dot (white) and found pin (signal) on plate | 15.07 / 10.44 | 3 | pass |
| signal bracket and white dots on density bars (#8F86D6), bare | 2.22 / 3.21 | 3 | fail / marginal, so both carry a 2 px plate ring |
| plate ring on density bars; signal and white inside the ring | 4.70; 10.44 / 15.07 | 3 | pass |

- **Not colour alone** (SC 1.4.1): faction always comes with its symbol and name; the placeholder badge is icon plus text; issues are text plus icon; rank is always a number.
- **Semantics** (SC 1.3.1, 4.1.2): actions are `<button>`; toggles carry `aria-pressed`; the clock is `role="timer"` and not announced every second; count, find result and stopped notice are polite live regions; the Stop race guard is an `alertdialog` with `aria-modal`; leaderboard and rankings are ordered lists.
- **Focus** (SC 2.4.3, 2.4.7, 2.4.11): each screen's primary action takes initial focus (Deal the roles once valid, Start the race, Race again; Keep racing in the dialog); focus colour by surface as in Tokens; the dialog traps focus and returns it to Stop race on cancel.
- **Language** (SC 3.1.1, 3.1.2): page `lang` follows the toggle; role names carry the active language; participant names carry `lang="vi"` (DA-15).
- **Targets** (SC 2.5.8): every control is at least 44 px.
- **Motion** (SC 2.3.1, 2.2.2, C39). Under `prefers-reduced-motion`:
  - Setup: no motion to reduce.
  - Reveal: cards appear without flipping.
  - Arena: camera moves and cuts happen as cuts, not pans; the background is static; characters slide and hold their idle or run frame 0; the countdown shows digits without zoom.
  - Winner: static confetti, victory pose frame 0.
  - In every mode, no element flashes more than once in any second.
- **Vietnamese gate:** both families ship the `vietnamese` subset (checked in the Google Fonts CSS). The test strings rendered at 64 px Barlow Condensed 800, 17 px Barlow Condensed 600, 12.5 px Be Vietnam Pro 600 and 16 px Be Vietnam Pro, with line height 1.1. Results: horns match, the Đ bar sits right, and no mark clipped or collided. At 64 px and line height 1.1, stacked capitals (Ấ, Ầ) reach the top of the line box, which is why the line-height table sets 1.15 for mixed-case display text and 1.2 for all caps.
- **Reflow** (SC 1.4.10): the 360 px rules are given per screen above. They are not drawn.

**Design record**
- Direction: Tốp đầu (dealt pick in v1; decided by Virgo, V-2).
- Signature: the course strip, a density band of all 200 runners with top-10 dots and the found-name pin, across the bottom of the arena.
- Floor: pass on the drawn boards. Contrast was computed, 0 clipped strings with real fonts in both languages, a reduced-motion rule for every screen, every colour through a token. Specified in text but not drawn: the 360 px layouts, the start countdown, the finish moment in the arena (victory and defeat), the two smaller Reveal densities, the face-down loading Reveal, find with several or no matches, the registry error panel, and the empty and valid Setup.
- Reflexes kept: none new. The v1 game-show palette (plate and signal) stays because Virgo's brief asks for "game-show presentation, high contrast".
- Finish: tabular clock and gap figures, yes; focus rings themed per surface, yes; selection and scrollbar colours, not specified.
- Material still needed: Virgo's card files and the first art batch, to replace the placeholder runner on the boards.
- Open trade-offs: (Medium) the camera captions repeat the leaderboard while following the leader, because FR-17 asks for both; (Medium) the dense Reveal needs the host to scroll or use Find; (Low) the Đ sort folds into D (A-66), not Vietnamese dictionary order; (Low) the boards are static samples, so motion was not seen; (Low) the 1920x1080 check relies on uniform scaling of the 1280 layout and was not rendered at 1920.

### Design assumptions

- DA-01: the stage is authored at 1280x720 and scaled uniformly by min(width / 1280, height / 720), centred with plate-coloured letterbox or pillarbox bars (x1.5 at 1920x1080); every size in this spec is at 1280.
- DA-02: the camera span is 15% of the course, ending 0.8% ahead of the leader (A-74's proposal). During a cut it ends 1% ahead of the found runner. The draw cap follows FR-17 and Virgo's decision (handoff.md, 2026-12-07): at most 10 characters, and the found runner replaces the lowest-ranked of them if it is not among the 10.
- DA-03: the leader or cut target is drawn at 1.0x (128 px); every other character at 0.75x (96 px).
- DA-04: four depth rows by lane mod 4, with baselines 32 px apart; back rows are drawn first.
- DA-05: captions live in a lower-third rail matched to sprites by rank chips, holding the participant name only. The top-10 leaderboard is a separate panel. Overlapping chips lift up to two tiers.
- DA-06: the course strip is density bars per 1%, white dots for the top 10, a yellow pin for the found runner, a camera bracket and a fixed legend. The pin label flips side within 15% of the finish.
- DA-07: Reveal densities are up to 12, 13 to 60, and 61 to 200 runners. Faction bands with counts appear at every density, in roster order, and an empty band is omitted.
- DA-08: the Reveal flip takes at most 3 s whatever the count, then revealDone.
- DA-09: Stop race sits in the arena top bar, outlined. Confirm uses the error fill. A stop that loses to a finish is discarded silently, and the Winner screen is the feedback.
- DA-10: the language toggle is a VI/EN pair of `aria-pressed` buttons, beside sound and fullscreen in the top-right corner of every screen.
- DA-11: Vietnamese uses a decimal comma and English a decimal point; times show to 0.1 s.
- DA-12: the placeholder portrait is a labelled block (symbol, role name, faction name) at every size, 180 x 100 px on large cards and card-wide on medium and dense cards, so FR-36 holds at all three densities.
- DA-13: faction symbols are house (Village), paw (Werewolf), four-point star (Independent) and half-filled circle (Special).
- DA-14: faction names are Dân Làng / Village, Ma Sói / Werewolf, Độc Lập / Independent and Đặc Biệt / Special. The fourth faction is `SPECIAL` in `role-roster-195.json`; its names were set by Virgo at P3 (handoff.md, 2026-12-07).
- DA-15: participant names are marked `lang="vi"`, since the audience is Vietnamese (A-61).
- DA-16: list names shrink from 15 to 13 px before wrapping. The smallest name anywhere is 13 px (19.5 px at 1080p).
- DA-17: Winner rankings show the top 10 and scroll for the host. Find is not offered on Winner, because FR-26 excludes WINNER_CELEBRATION.
- DA-18: Deal the roles uses `aria-disabled` rather than `disabled`, so the host can focus it and hear the reason.
- DA-19: Start the race waits only for the art of the first 10 characters in camera. The rest stream in, using the placeholder until they load.
- DA-20: the Setup preview shows 2 columns of chips, so a 40-character name fits on 2 lines.

> **Erratum (2026-12-10, WI-20261204-03):** DA-19 is superseded by A-135: Start the race does not wait for any art. The arena draws the faction placeholder until a role's strip is ready. DA-05's rank chip is not built (Virgo, "Keep rail only", 2026-12-09): the caption rail and the leaderboard stay, and no chip is drawn over the characters' heads.

### Open questions

- Resolved 2026-12-07 (Virgo, P3, handoff.md): the camera draws at most 10 characters, and during a cut the found runner replaces the lowest-ranked of them (FR-17). A-74 is being corrected to match.
- Resolved 2026-12-07 (Virgo, P3, handoff.md): the fourth faction is named Đặc Biệt / Special.
- No other question is open.
