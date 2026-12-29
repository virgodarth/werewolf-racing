# Requirements version 14 delta for WI-20261223-02: the Happy New Year theme

2026-12-23 · Requirements delta, accepted by Virgo at P2 on 2026-12-23 · Stage reached: 5 · A delta on version 12 (WI-20261222-01, merged on `main` at 965105f, not launched). Version 13 (WI-20261223-01, Christmas full suite, accepted at P2 on 2026-12-23, not built) is in flight beside it; §3a lists where the two meet. Written against `main` at 8f6256a. ID ranges start above the highest in version 13 and its Brief (FR-205, NFR-97, BR-33, NG-67, G-18, RK-76; A-614 and Q-151 in `docs/delivery/WI-20261223-01/solution-brief.md`) so the two cannot collide.

## 1. Summary

**The ask.** Virgo, 2026-12-23: "base on the christmas, design for happy new year". His answers, verbatim in `wi-20261223-02/virgo-answers.md` and `handoff.md` (section "WI-20261223-02 shape (Happy New Year)"):
- Which New Year: "Both in one theme" (Western 31 Dec to 1 Jan and Tết Nguyên Đán).
- Elements: "Fireworks night sky,Greeting banner,Tết props,Countdown and champagne".
- Costumes: "New outfits + shared item"; full outfits for "Same 75 as Christmas (Recommended)"; the other 120: "equiements as components", clarified as "Mix-and-match kit (Recommended)".
- Outfit design: "Concept sheets first", from his pasted design brief (an Eastern festival set and a Western gala set).
- Auras, wings, mounts: "All of it". Items with effects: "Decoration only (Recommended)".
- Default theme: "By date (Recommended)". Art cap: "Decide after the pilot".

**Goal.** This delta adds **G-20: the host can race the characters through a New Year night, Western and Tết in one theme, picked on Setup or chosen by date, with Normal and Christmas unchanged and the result untouched.** Measures: roles whose New Year set Virgo approved, out of 195 (gate quotes in `handoff.md`); landscape parts kept at the landscape gate; NFR-01 at 200 runners under New Year. Target, per Q-160 (a), Virgo's answer: the 120 kit roles and every landscape part Virgo keeps merged by 2026-12-30; 195 of 195 roles by 2027-02-04; NFR-01 passing at both merges.

**What changes.**
- A third picker entry, "Happy New Year" / "Chúc Mừng Năm Mới" (FR-210).
- The default pick follows the browser's local date: Christmas 1 to 26 Dec, New Year 27 Dec to 20 Feb 2027 (Rằm tháng Giêng), Normal otherwise. Not remembered; never reaches the engine (FR-211, FR-212).
- 75 New Year concept sheets through agent-sprite-forge, in two families, approved at gates, then drawn into copies of the rigs (FR-213 to FR-215).
- The other 120 roles wear a fixed mix of code-drawn kit parts: headwear, neck piece, held item, optional pet (FR-216).
- Auras, wings and back pieces, mounts (kirin, cloud carriage) and pets, drawn into the strips (FR-217, FR-218).
- A pilot measures frame rate and bytes before any batch; Virgo sets the byte cap there; a fixed cut order applies if the frame floor is missed (FR-221, FR-222).
- A code-drawn New Year landscape: fireworks night sky, greeting banner and finish arch, Tết props, a midnight clock and champagne, and the extras of his brief's section 3, each a switch Virgo keeps or cuts at the landscape gate (FR-223 to FR-230).
- Every item, prop and extra is decoration (BR-42).

**Targets.**
- Normal pixel-identical; Christmas as merged (NFR-100, NFR-101).
- NFR-01 (median ≥ 55 fps, 1% low ≥ 45) at 200 runners under New Year with every part on, at the pilot and at merge (NFR-102). **This is the largest risk of the item** (RK-80).
- New Year art folder within the cap Virgo sets at the pilot gate, from a measured projection (NFR-103).
- At most 10,240 B gzipped JS and 1,024 B gzipped CSS added; 0 landscape image files (NFR-105, NFR-106).
- Fireworks: no flash hazard, still under reduced motion, tags at 3:1 against every burst colour (NFR-107 to NFR-109).

**Cost.** Concept sheets: about 160 to 240 forge calls (Christmas took 157 for 75, with 9 quota and tool failures), $0 on the Codex sign-in, 2 to 3 days elapsed with gate waits. Outfits: 6 to 12.5 hours of drawing as for Christmas, plus extras (mounts are the slow ones). Kits: about 5 hours. Landscape: about 2 days of draw code, more decoration kinds than Christmas had (14 switches against 6). Tool changes: the WI-20261221-02 and WI-20261222-01 art tools take a `--theme`. Gates: 3 sheet gates, 3 sprite gates, 1 landscape gate. Total: about 7 to 10 working days; it cannot all land by 31 Dec (Q-160).

**Decisions for Virgo** (§8, each with a recommended answer):
- Q-160: delivery dates. Recommended: two merges in one item, landscape and kits by 30 Dec, all outfits by 4 Feb 2027; 27 to 29 Dec still default to Christmas.
- Q-161: which roles get which outfit family. Recommended: by faction.
- Q-162: how extras are spread. Recommended: one extra per outfit role, mounts on at most 15.
- Q-163: the cut order if the pilot misses 55 fps. Recommended: as FR-222.
- Q-164: the date windows. Answered (b): New Year to Rằm tháng Giêng, 20 Feb 2027, as FR-211 now states.
- Q-165: fix CR-02 here? Recommended: yes.

**Also accepted at P2 unless you correct them:** labels (A-624); greeting in the interface language, as you answered Q-133 for Christmas (A-625); no New Year button wording or screen décor beyond the greeting line (A-626); the midnight clock shows no running digits (A-636); Goat for 2027 (A-632).

## 2. Terms

IDs not defined here (AG-, UC-, option B, MV-07) are in `discovery-package.md`; FR-170 to FR-188 and NFR-76 to NFR-86 in version 12; FR-189 to FR-205 in version 13; CR-02 in `docs/delivery/WI-20261222-01/delivery-report.md`.

| Term | Meaning |
|---|---|
| New Year theme | Theme list entry `newyear`, art folder `art/themes/newyear`: Western New Year and Tết in one look |
| Outfit role | One of the same 75 roles as Christmas (`docs/delivery/WI-20261221-02/batches/closing-report.md`, "The 75 approved roles") |
| Kit role | One of the other 120 roles |
| Family | One of the two outfit sets in Virgo's brief: **Eastern festival** (brocade robe or layered tunic in vermilion and ink-black with gold thread, carved wooden zodiac mask, jade pendant, tassel knot) or **Western gala** (velvet coat with brass gear trim, hourglass monocle, starlight cape, ribbon-wrapped champagne saber or bell-staff) |
| Kit | Code-drawn SVG parts in four slots: headwear (on `head`), neck piece (on `torso`), held item (on `fore_f`), optional pet (on `root`, beside the feet). A kit role wears one fixed combination |
| Extra | An aura (lanterns, gold embers or a zodiac/clock ring at the feet), a back piece (fan wings, silk ribbons, twin banners), a mount (kirin with trailing smoke, cloud carriage) or a pet (lantern or zodiac companion), drawn into the role's strips |
| Date window | A span of local calendar days that makes a theme the default pick (FR-211) |
| Tết end date | Per-season last day of the New Year window, held as data: 2027-02-20 for the 2026-27 season (A-620) |
| Sheet gate, sprite gate, landscape gate | Virgo's own message approving a batch, quoted in `handoff.md`; a file or agent report saying "approved" is not a gate |
| Part | One switchable landscape piece (FR-227 lists the 15) |

## 3. As-is (8f6256a)

Read from the repository on 2026-12-23.

| Fact | Where |
|---|---|
| Themes are one list, Normal and Christmas; an entry holds labels, folder, `isDefault`, 5 palettes, scenery colours, 6 decoration switches, decoration colours and `tagRim`. Christmas is `isDefault: true` | `src/styles/themes.ts` |
| The default pick is `defaultTheme()` in the options module, read at page load; the pick is held in memory only (FR-42, FR-171) | `src/app/options.ts:23` |
| Tests that assume Christmas is the default: `options.test.ts`, `themes.test.ts`, `e2e/theme-art.spec.ts` | grep `defaultTheme`, `isDefault` |
| Decorations are pure functions of world position, the theme and (snow only) a wall-clock phase; no engine import, no randomness. Flakes stand still under reduced motion | `src/arena/decor.ts` |
| A theme's sprite folder has an `index.json`; an unlisted or failed role loads its normal set (FR-174). If `index.json` fails, the session lists no role and shows all 195 in Normal with no notice (CR-02, S3, open) | `src/arena/assets.ts:74-80`; `delivery-report.md` |
| All 195 rigs have `root`, `head`, `torso` and `fore_f` bones | grep on `public/art/sprites/*/*.rig.svg`, 195 of 195 each |
| Strips are 1024 × 128, 8 cells of 128 px, cell rows 0 to 7 empty, feet on y = 120 | `check_sprites.py`; version 12 §3 |
| The Christmas folder is 7,053,724 B against a 7,100,000 B cap | `delivery-report.md`; NFR-77 |
| Christmas art tools: `hat_rig.py` (one hat on `head`, rig scale 0.90 to 1.00), `theme_contact.py`, `theme_gates.py` (gate rows, byte caps, hat and sheet checks), `code_pack.py --theme`; sheet tools `sheet_prompt.py` and `check_sheets.py` are Christmas-specific | `tools/art/` |
| Christmas concept sheets: 75 at `art/concept-sheets/<id>/sheet.webp`, 26.2 MB; 157 forge calls on the Codex sign-in, $0; 9 failures (quota, tool, rate limit); 7.7 to 9.7 min a role without stops | WI-20261221-02 closing report |
| `.forge/ledger.jsonl` has 352 rows | `wc -l` |
| Frame rate under Christmas: median 120.5 fps, 1% low 106.4, 3 seeds, M4 Pro | `perf/frame-rate-christmas.md` |
| JS base for the next item: 473,936 B gzipped at 965105f; version 13 adds up to 10,240 B JS and 4,096 B CSS | `merge-js-965105f.json`; version 13 NFR-90 |
| 11 GiB free on the data volume (98% used) | `df -h`, 2026-12-23 |
| Tết Nguyên Đán 2027: mùng 1 Đinh Mùi is Saturday 6 Feb 2027, the Year of the Goat (Dê); mùng 7 (hạ nêu) is 12 Feb; Rằm tháng Giêng 20 Feb | [baonghean.vn](https://baonghean.vn/en/am-duong-lich-ngay-6-thang-2-nam-2027.html); [fptshop.com.vn](https://fptshop.com.vn/tin-tuc/for-gamers/lich-am-2027-dinh-mui-lich-am-duong-12-thang-ngay-le-va-lich-nghi-218617) |

## 3a. Where this item meets WI-20261223-01 (version 13)

Both items edit the same trunk files. New Year SHALL build on the theme data shape version 13 leaves (A-639); if version 13 is not merged when this item's Brief is written, the Brief re-checks this table.

| File or mechanism | Version 13 adds | This item needs |
|---|---|---|
| `src/styles/themes.ts` (theme list) | 8 switches (`sleigh`, `eveSky`, `greeting`, `props`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`), greeting text, wording overrides | A third entry with every version 12 switch off (`snowCaps`, `stars`, `trees`, `lights`, `arch`, `snow`: New Year draws its own sky and trees), every version 13 switch off except `greeting`, its own 14 switches, date windows replacing `isDefault` |
| `src/arena/decor.ts`, `scenery-draw.ts` | Sleigh, moon, star, windows, banners, props | New decoration kinds (FR-223 to FR-227) in the same pure-function pattern |
| `src/arena/overlay.ts` greeting chips | Track banners at 25% and 75%, arch greeting, hide rule (FR-193, FR-194) | Reused with the New Year greeting (FR-224) |
| Setup, podium, results screens and `Texts` | Greeting line, screen décor, 5 wording overrides (Q-132 answered) | Greeting line only; no overrides (A-626) |
| `e2e/journey-budget.spec.ts` JS and CSS bases | `merge-js-<sha>.json`, `merge-css-<sha>.json` | Reads version 13's merge figures as its base (NFR-105) |
| Normal hashes | `normal-screen-hashes.json` | Kept matching (NFR-100) |

## 4. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-210 | THE SYSTEM SHALL list a third theme, `newyear`, in the theme picker after Normal and Christmas, labelled "Happy New Year" in English and "Chúc Mừng Năm Mới" in Vietnamese (A-624), with art folder `art/themes/newyear` | FR | Virgo: "base on the christmas, design for happy new year"; "Both in one theme" | G-20 |
| FR-211 | WHEN the page loads, THE SYSTEM SHALL pick by default the theme whose date window holds the browser's local calendar date: Christmas from 1 Dec to 26 Dec, New Year from 27 Dec to the season's Tết end date (2027-02-20 for 2026-27, Rằm tháng Giêng, Q-164 (b), A-620), and Normal on every other date. WHERE a season has no Tết end date in the list, THE SYSTEM SHALL end New Year's window on 1 Jan (A-623). The windows SHALL be data in the theme list, replacing the `isDefault` flag; the host's pick stays in memory only (FR-42). This changes FR-171 | FR | Virgo: "By date (Recommended)"; Q-164 | G-20 |
| FR-212 | THE SYSTEM SHALL read the local date once, at page load, in the options module, and pass it to a pure function of (date, theme list) that returns the default theme and the New Year season row: the season whose window holds the date; none for a date in a New Year window with no season row (A-623), so the year sign and zodiac animal are not drawn; outside every window, the next listed season, else the latest listed. The date SHALL NOT reach the engine, the seed, the race clock, the arena or any runner's place; only that row's year sign and zodiac animal reach the arena, also when the host picks New Year by hand outside its window | FR | Fairness rule (CLAUDE.md); BR-40 | G-20 |
| FR-213 | THE SYSTEM SHALL make, for each of the 75 outfit roles, one New Year concept sheet through agent-sprite-forge on the Codex sign-in route, in the family Q-161 assigns, showing the role's extra (FR-217), saved as `art/concept-sheets-newyear/<id>/sheet.webp` with a `provenance.json` (A-627). Sheets are design reference only: never under `public/` or `src/`, never loaded by the game. A rejected sheet SHALL get at most 3 more takes with Virgo's stated change; IF it is still not approved, or the 240-call ceiling (NFR-111) is reached, THEN that role SHALL be drawn as a kit role (FR-216) and named in the closing report | FR | Virgo: "Concept sheets first"; BR-27 | G-20 |
| FR-214 | THE SYSTEM SHALL keep on each concept sheet the role's face, build, species, identity colours and signature prop, and SHALL show the outfit in Virgo's palette (gold, crimson and jade accents on dark silhouettes). The Eastern zodiac mask SHALL be worn pushed up on the head or hung at the hip, never over the face | FR | Virgo's brief, opening line and section 1 | G-20 |
| FR-215 | THE SYSTEM SHALL make each outfit role's New Year set from a copy of its normal rig edited to wear its approved sheet's outfit and extra, rendered with `rig_animate.py --route pixel`, `code_pack.py --theme newyear` and `check_sprites.py`, as FR-176 did for Christmas | FR | Christmas route (FR-176); "Concept sheets first" | G-20 |
| FR-216 | THE SYSTEM SHALL make each kit role's New Year set from a copy of its normal rig with one fixed kit combination: one headwear on `head`, one neck piece on `torso`, one held item on `fore_f`, and optionally one pet on `root` beside the feet, from a set of at least 4 headwear, 3 neck pieces, 6 held items and 3 pets (A-630). The held item SHALL NOT cover or replace the role's signature prop; where the `fore_f` hand already holds that prop, the held item is left out of that role's row. Each role's combination SHALL be one row of a data table (role id, four part ids, transforms, rig scale), the same on every render. WHERE a part does not fit with cell rows 0 to 7 empty, the rig MAY scale to no less than 0.90 with feet on y = 120 (FR-177) | FR | Virgo: "Mix-and-match kit (Recommended)" | G-20 |
| FR-217 | THE SYSTEM SHALL give each outfit role the one extra Q-162 assigns (aura, back piece, mount or pet), drawn into the role's four strips in the same 1024 × 128 shape; no extra SHALL be a separate arena object, so each runner stays one sprite (A-628). WHERE a back piece, wing or aura does not fit with cell rows 0 to 7 empty, the rig MAY scale to no less than 0.90 with feet on y = 120 | FR | Virgo: "All of it"; Q-162 | G-20 |
| FR-218 | WHERE a role has a mount, THE SYSTEM SHALL draw rider and mount inside one 128 px cell, the rider at no less than 0.75 of its normal height (A-631), the mount's feet or cloud base on y = 120 and rows 0 to 7 empty; the role's face and identity colours SHALL stay readable at 1× on the contact sheet | FR | Virgo's brief: kirin, cloud carriage; FR-49 | G-20 |
| FR-219 | THE SYSTEM SHALL write each set to `public/art/themes/newyear/<id>/` with the normal set's files and a `provenance.json` holding the disclosure "code-drawn, no image model", theme `newyear`, the source rig's sha256, and for outfit roles the sheet's sha256, for kit roles the four kit part ids | FR | FR-178 | G-20 |
| FR-220 | THE SYSTEM SHALL show every batch on a contact sheet (New Year idle and run beside the normal idle at 4×; outfit roles also beside their sheet; kit roles with their four part ids), SHALL keep a batch in `art/work/staging/newyear/` until its gate is quoted in `handoff.md`, and SHALL redraw a rejected role once; IF rejected again or not approved by the last merge (Q-160), THEN that role SHALL show its normal set (FR-174) and SHALL be named in the closing report | FR | FR-180, FR-181 practice | G-20 |
| FR-221 | THE SYSTEM SHALL run a pilot before any batch, in two gates: sheet gate 1, concept sheets for 4 outfit roles (two per family, with one kirin mount, one cloud carriage, one back piece and one aura); then sprite gate 1, sets for those 4 and for 4 kit roles (two with a pet, no sheet), with the landscape draft and every part on. The pilot SHALL measure (a) NFR-102's frame rate with the 8 pilot sets spread over 200 runners, 25 each; (b) the bytes of each pilot set; and SHALL report the projected folder size: (75 × mean outfit bytes without mount + 15 × extra bytes of a mounted outfit + 120 × mean kit bytes) × 1.15. Virgo sets the byte cap at the pilot gate from that figure | FR | Virgo: "Decide after the pilot"; NFR-01 | G-20 |
| FR-222 | THE SYSTEM SHALL measure at the pilot, besides NFR-102's full run, the same run with New Year strips under the Normal landscape and with Normal strips under the New Year landscape, to show which side costs the frames. IF the pilot or the merge run misses NFR-102, THEN THE SYSTEM SHALL switch landscape parts off in this order, re-measuring after each step, until it passes: (1) fireworks at most 3 bursts on screen; (2) mist; (3) drum stage, mortar crates, braziers and wish tree; (4) market stalls and koi pond; (5) clocktower or bell pavilion. Each cut SHALL be named in the gate report; steps 3 to 5 need Virgo's quoted approval (Q-163). IF step 5 still misses, or the strips-only run misses, THEN THE SYSTEM SHALL stop at the pilot gate and put the choice to Virgo (re-draw the extras smaller, drop extras, or accept a lower floor); no batch starts before his answer | FR | RK-80; Q-163 | G-20 |
| FR-223 | WHILE the New Year theme is picked, THE SYSTEM SHALL draw a deep indigo night sky with a moon in every setting (the moon is part of the sky and stays when the fireworks switch is off), with firework bursts in the sky band only, their place, colour and timing from burst index, world position and wall-clock phase (BR-15, BR-16), at most 6 on screen (A-633); WHILE reduced motion is set, THE SYSTEM SHALL draw the bursts fully open and still in fixed places, never fading or blinking | FR | Virgo: "Fireworks night sky"; FR-97 | G-20 |
| FR-224 | WHILE the New Year theme is picked, THE SYSTEM SHALL show the greeting "Happy New Year" / "Chúc Mừng Năm Mới", in the interface language (A-625), on version 13's track banners, on the finish arch and as the greeting line on setup, podium and results, with version 13's placement and hide rule (FR-193, FR-194, FR-198 to FR-200 greeting lines) | FR | Virgo: "Greeting banner"; version 13 | G-20 |
| FR-225 | WHILE the New Year theme is picked, THE SYSTEM SHALL draw Tết props at fixed world positions: red lantern strings, peach blossom (hoa đào) and apricot blossom (hoa mai) trees hung with red envelopes, and one Goat figure for Đinh Mùi 2027 (A-632, A-643) near the finish | FR | Virgo: "Tết props"; brief §3 | G-20 |
| FR-226 | WHILE the New Year theme is picked, THE SYSTEM SHALL draw by the finish a clock face whose hands read midnight with the season's year sign ("2027", A-643), and champagne bottles and glasses; the clock SHALL show no running digits and SHALL NOT read or show the race clock (A-636) | FR | Virgo: "Countdown and champagne"; FR-212 | G-20 |
| FR-227 | THE SYSTEM SHALL give every New Year landscape part its own switch in the theme entry, so Virgo can keep or cut each at the landscape gate: fireworks, greeting, lanterns, blossom trees with envelopes, Goat, midnight clock and champagne, clocktower or bell pavilion, market stalls, low mist, koi pond with arched stone bridge, frosted pines, sky-lantern braziers, wish tree with tags, firework mortar crates and a drum stage (15 parts; the greeting reuses version 13's `greeting`, so 14 new switches) | FR | Virgo's brief §3; FR-204 pattern | G-20 |
| FR-228 | THE SYSTEM SHALL take New Year's 5 setting palettes, scenery colours and decoration colours from its theme entry, with `tagRim` on and the 6 version 12 switches and the version 13 switches other than `greeting` off. The palettes SHALL give a frosted, wet-stone ground under cold moonlight, not Christmas's full snow cover (A-638), with a moon drawn as part of the night sky (FR-223). The Normal and Christmas entries keep every value they have at this item's merge base | FR | FR-186 | G-20 |
| FR-229 | THE SYSTEM SHALL draw every New Year landscape part on the scenery graphics, below the sprites, tags, chips and panels, and outside the track rows | FR | FR-196 | G-20 |
| FR-230 | THE SYSTEM SHALL show Virgo at the landscape gate 1920 × 1080 screenshots of S1 to S5, the bridge and the finish under New Year, a track banner, the finish arch greeting and the setup, podium and results greeting lines in EN and VI, the same under reduced motion, and a 10 s capture of fireworks; a part ships switched on only after his approval is quoted in `handoff.md`; a part cut or rejected twice ships switched off and is named in the closing report | FR | FR-187, FR-205 practice | G-20 |
| FR-231 | THE SYSTEM SHALL treat every event item of Virgo's brief (bells, firecrackers, red envelopes, fortune sticks, food and drink, brush-spears, sparkler wands, lantern-flails, drums) as a drawn kit part, outfit detail or still prop, with no effect on any runner and no host or viewer interaction during a race | FR | Virgo: "Decoration only (Recommended)" | G-20 |
| FR-232 | IF the picked theme's `index.json` fails (network error, non-OK status or not a JSON array of strings), THEN THE SYSTEM SHALL retry once after 2 s and, if it fails again, SHALL show on Setup the notice "Theme pictures could not load: runners show their normal look." / "Không tải được hình chủ đề: nhân vật hiện dáng thường." with a "Try again" / "Thử lại" button, and SHALL fetch the index again when the host presses it or picks another theme | FR | CR-02; Q-165 | G-20 |
| BR-40 | The theme and the date decide appearance only. Neither reaches the engine or changes speed, odds, seed, lane, places or the winner; the winner stays independent of role, name, lane, theme and date | BR | Fairness rule; BR-29, BR-31 | G-20 |
| BR-41 | New Year art (sheets, sets, kit, landscape) copies, traces or recreates no publisher Ultimate Deluxe illustration, none of the 16 reference-sheet characters and no trademarked character or brand label; no text calls a role official; the setup credit (FR-38) stays | BR | CLAUDE.md art rules; BR-30, BR-33 | G-20 |
| BR-42 | No item, prop, extra or kit part has a game effect: no buff, stun, loot, regeneration or speed change, and nothing reacts to a runner or to input during a race | BR | Virgo: "Decoration only (Recommended)" | G-20 |
| NFR-100 | Normal stays pixel-identical: at merge, the 7 arena hashes of `docs/delivery/WI-20261222-01/normal-scene-hashes.json` and the Normal screen hashes of `docs/delivery/WI-20261223-01/normal-screen-hashes.json` match, except the setup captures: a third, longer option may widen the theme picker box (`#setup-theme`), so setup is compared with `#setup-theme` masked against masked Normal setup hashes recorded at this item's merge base (Task 12.a) in `docs/delivery/WI-20261223-02/normal-setup-masked-hashes.json`; the box is the only allowed difference | NFR | Constraint; NFR-87 | G-20 |
| NFR-101 | Christmas stays as merged: 0 bytes change under `public/art/themes/christmas/` and `art/concept-sheets/`; the 7 Christmas arena view hashes and Christmas screen hashes, recorded with the Christmas theme picked on the version 13 merge commit, before this item's code is merged onto it, in `docs/delivery/WI-20261223-02/christmas-scene-hashes.json` (captured with reduced motion set, the 60 s clock, fonts loaded, as NFR-87), match at merge; the setup entries are recorded and compared with `#setup-theme` masked, as in NFR-100 | NFR | Constraint | G-20 |
| NFR-102 | Under New Year with every landscape part on and New Year sets on all 200 runners, NFR-01 passes on the reference desktop: median ≥ 55 fps and 1% low ≥ 45 fps, 60 s race, on each of 3 seeds; measured at the pilot (FR-221) and at merge | NFR | NFR-01; "All of it" | G-20 |
| NFR-103 | `public/art/themes/newyear/` holds at most the byte cap Virgo sets at the pilot gate (quoted in `handoff.md`), and `theme_gates.py` enforces it; until then no batch moves to `public/`. If the pilot projection exceeds 10,000,000 B (A-641), the pilot report says so first. Each role's four WebP strips are at most 15,000 B unless the same gate raises it | NFR | Virgo: "Decide after the pilot"; NFR-77 | G-20 |
| NFR-104 | A New Year load (page load or pick) requests at most 780 strips plus 4 per fallback role; the strip caches hold one theme; NFR-17 holds; NFR-78 applies to New Year | NFR | NFR-78 | G-20 |
| NFR-105 | Gzipped JS of `dist/assets/*.js` at most 10,240 B above the figure the previous merge recorded (version 13's `merge-js-<sha>.json`, else `merge-js-965105f.json`), and gzipped CSS at most 1,024 B above its base (A-642); `e2e/journey-budget.spec.ts` enforces both; after merge the lane records the next base | NFR | NFR-83, NFR-90 method | G-20 |
| NFR-106 | 0 image files for the landscape: every image file added under `public/` or `src/` lies under `public/art/themes/newyear/<id>/`; 0 raster `data:image/` URIs in `src/` | NFR | NFR-84, NFR-91 | G-20 |
| NFR-107 | `journey-contrast.test.ts` extended to every New Year scene colour, firework colours at full burst included: every tag, chip and mark plate or its rim ≥ 3:1 against each; white text on the plate ≥ 4.5:1; no New Year colour within CIEDE2000 ΔE 10 of the signal yellow #FFD23F, and `theme_gates.py` finds, in each New Year strip, no opaque pixel within that distance whose colour is absent from the same role's normal strip palette (only colours the outfit, extra or kit adds are checked; a role's own identity colours and signature prop stay as they are) | NFR | NFR-85; RK-85 | G-20 |
| NFR-108 | Under reduced motion, under New Year, in READY on the start line and in RACING with the camera held, two frames 1 s apart are identical pixel for pixel; NFR-86 and NFR-93 still pass | NFR | FR-97; FR-223 | G-20 |
| NFR-109 | With reduced motion off, a 60 s capture of the 1280 × 720 stage at 60 fps under New Year, scanned with a 341 × 256 px window (WCAG's estimate of a 10° visual field at 1024 × 768) stepped every 32 px, shows in no window more than 3 flashes in any 1 s. A flash counts when the pixels that make a pair of opposing changes in relative luminance of ≥ 0.1, with the darker state below 0.80, together cover more than 25% of the window (21,824 px); red flashes are counted with the same area rule, a red flash being WCAG 2.2's pair of opposing transitions where, in each transition, one state has R / (R + G + B) ≥ 0.8 and the two states differ by more than 0.2 in the CIE 1976 UCS (u′v′) chromaticity diagram (SC 2.3.1 general and red flash thresholds) | NFR | SC 2.3.1; RK-86 | G-20 |
| NFR-110 | A unit test over every local date from 2026-11-25 to 2027-03-05 gives Christmas on 1 to 26 Dec, New Year on 27 Dec to 20 Feb and Normal otherwise, and for the unlisted 2027-28 season gives New Year on 2027-12-27 and 2028-01-01 and Normal on 2028-01-02; 0 lines change under `src/engine/`; the seeded-race tests give the same winners and order under all 3 themes in 100% of cases; `Date` is read in 0 `src/` modules (tests excepted) other than the options module | NFR | FR-211, FR-212; BR-40 | G-20 |
| NFR-111 | Image-model calls only for the 75 concept sheets: forge ledger rows in the item's span name only those roles' sheet takes, at most 240 calls, $0; 0 image-model calls for sets, kits or landscape | NFR | "Concept sheets first"; RK-82 | G-20 |
| NFR-112 | 0 bytes change under `public/art/sprites/`; NFR-80 holds: 0 lines outside the theme list name "newyear" in `src/` (tests excepted) | NFR | FR-179; NFR-80 | G-20 |
| NFR-113 | Per Q-160 (a), Virgo's answer: every kit set and outfit set approved by 2026-12-30, and every approved landscape part, are merged by 2026-12-30 23:59 local; every outfit set approved by 2027-02-04 is merged by then. Any of the 195 roles not approved by the last merge is named in the closing report and shows its normal set (FR-174). | NFR | Q-160 | G-20 |

**Kept unchanged:** FR-170, FR-172 to FR-188 (FR-172's "default flag" becomes the date windows), FR-189 to FR-205, BR-15, BR-16 (BR-31's sleigh exception stays Christmas only), BR-27 to BR-33, NFR-01, NFR-17, NFR-44, NFR-76 to NFR-97 and every engine requirement. **Changed:** FR-171 (date default, FR-211); NG-57 of version 12 (no date switch) is superseded. **Kept:** NG-58 (not remembered).

## 5. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-70 | Any game effect of an item: buffs, stuns, loot, regeneration, speed | Virgo: "Decoration only (Recommended)"; BR-42 |
| NG-71 | Host or viewer interaction with props (hanging wish tags, striking drums, launching lanterns) | No input during a race; BR-42 |
| NG-72 | Remembering the theme across reloads, or a setting to override the date | NG-58; the picker already overrides |
| NG-73 | New audio: fireworks, firecrackers, drums, a theme-driven music change | Not asked |
| NG-74 | Image files or bitmaps for the landscape; an image model for sets, kits or landscape | NFR-106, NFR-111 |
| NG-75 | Any change to Normal or Christmas sets, Christmas concept sheets or Christmas décor | NFR-100, NFR-101 |
| NG-76 | New Year button wording and screen décor beyond the greeting line | A-626 |
| NG-77 | Computing lunar dates; Tết end dates are a data table | A-620 |
| NG-78 | QA-03 (find text typed before the first frame) | Its own follow-up |

## 6. Stories (Epic-12)

New Epic-12 "Happy New Year theme": FR-210 to FR-232, BR-40 to BR-42, NFR-100 to NFR-113.

**Story 12.1: Pick New Year, default by date.** As the host, I want New Year in the picker and picked for me in the season (FR-210 to FR-212, BR-40, NFR-104, NFR-110, NFR-112).

**Story 12.2: New Year concept sheets.** As Virgo, I want the 75 outfits designed on sheets I approve first (FR-213, FR-214, FR-217, NFR-111, BR-41).

**Story 12.3: Outfits and extras in the race.** As the host, I want the 75 to race in their New Year outfits with wings, auras, mounts and pets (FR-215, FR-217 to FR-222, NFR-100, NFR-102, NFR-103, NFR-113).

**Story 12.4: The kit for the 120.** As the host, I want every other role to wear festive kit parts (FR-216, FR-219, FR-220, FR-231).

**Story 12.5: New Year night landscape.** As the host, I want fireworks, the greeting, Tết props, the midnight clock and champagne along the course (FR-223 to FR-230, NFR-105 to NFR-109).

**Story 12.6: Theme art failure is visible** (Q-165 answered yes; FR-232).

**Task 12.a: Baselines.** Before any code change, record the masked Normal setup hashes and the JS and CSS bases (NFR-100, NFR-105); record the Christmas hashes (setup masked) on the version 13 merge commit, before this item merges onto it (NFR-101).
**Task 12.b: Pilot** (FR-221, FR-222, NFR-102, NFR-103), before every batch. The pilot runs on a provisional New Year entry on version 12's theme shape, so it waits for no version 13 work; the greeting parts (FR-224) join once version 13 has merged and before the landscape gate (FR-230), and NFR-102 is measured again at merge. Gate order: sheet gate 1 (4 pilot sheets); sprite gate 1 (8 pilot sets, frame rate, bytes, cap set); sprite gate 2 (116 kits); **landscape gate**; first merge by 2026-12-30; sheet gates 2 and 3 (71 sheets, may run alongside the kits); sprite gate 3 (71 outfits); second merge by 2027-02-04. That is 3 sheet gates, 3 sprite gates and 1 landscape gate.

**Design check needed: yes** for the landscape composition, which setting carries which props (A-640), burst colours against tags, and the mount scale on the contact sheet.

```gherkin
Feature: Happy New Year theme

  Scenario: The date picks New Year
    Given the browser's local date is 2027-01-10
    When the page loads
    Then the theme picker shows Happy New Year picked

  Scenario: The date picks Normal after Tết
    Given the browser's local date is 2027-02-21
    When the page loads
    Then the theme picker shows Normal picked

  Scenario: Neither theme nor date changes the winner
    Given a seed and 200 names
    When the race runs under Normal, Christmas and New Year, on 2026-12-20 and on 2027-01-10
    Then the finishing order is the same every time

  Scenario: Fireworks stand still under reduced motion
    Given reduced motion is set and New Year is picked
    When two frames are drawn 1 s apart with the camera held
    Then the two frames are identical pixel for pixel

  Scenario: A kit role wears its one combination
    Given kit role V020's row names a headwear, a neck piece, a held item and a pet
    When V020's set is rendered twice
    Then both renders are byte-identical and show those four parts

  Scenario: Normal and Christmas are untouched
    When the item merges
    Then the Normal and Christmas hashes match and git diff on public/art/sprites and public/art/themes/christmas prints nothing

  Scenario: The pilot misses the frame floor
    Given the pilot run gives a median of 50 fps
    When the cut order is applied
    Then fireworks drop to 3 on screen and the run is measured again before mist is cut
```

## 7. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-620 | The 2026-27 Tết end date is 2027-02-20 (Rằm tháng Giêng); Normal from 21 Feb. Now a fact from Virgo's P2 answer to Q-164 | §3 Tết dates; Virgo: "To Rằm tháng Giêng, 20 Feb" |
| A-621 | The Christmas window starts on 1 Dec; "until 26 Dec" includes 26 Dec | Virgo's default answer |
| A-622 | The date is read once at page load from the local clock; a page left open across a boundary keeps its default; a wrong machine clock only changes the default, which the host sees and can change | FR-211 |
| A-623 | A season with no Tết entry gets New Year from 27 Dec to 1 Jan, so a missing table row never leaves New Year on for months | FR-211 |
| A-624 | Labels "Happy New Year" / "Chúc Mừng Năm Mới", in the interface language like the other setup labels | Virgo's words; A-542 |
| A-625 | The greeting shows in the interface language only, as Virgo answered Q-133 for Christmas ("Interface language (Recommended)") | `handoff.md` |
| A-626 | New Year has no button wording overrides and no screen décor; only the greeting line on screens. He picked arena and greeting elements, not screen dressing | virgo-answers.md round 1 |
| A-627 | New Year sheets live at `art/concept-sheets-newyear/<id>/` (not under `art/concept-sheets/`, whose role folders the Christmas checker enumerates); `sheet_prompt.py`, `check_sheets.py`, `hat_rig.py` (as a kit tool), `theme_contact.py` and `theme_gates.py` take `--theme`, with Christmas behaviour unchanged | `tools/art/`; WI-20261221-02 |
| A-628 | Extras drawn into the strips keep one sprite per runner in the same 1024 × 128 strip, so they are expected to cost bytes, not frames; the frame-rate risk is fireworks, mist and the many new landscape kinds. FR-222's split run checks this; extras are therefore not in the cut order | FR-217; ADR-003 |
| A-629 | The kit attach points `head`, `torso`, `fore_f`, `root` exist on all 195 rigs | §3 |
| A-630 | The drawing agent proposes each kit combination, avoiding the role's identity colours, and Virgo approves it on the contact sheet | Virgo: "approved on contact sheets" |
| A-631 | A mounted rider at 0.75 of its normal height stays recognisable; the pilot proves or disproves it | FR-218; RK-83 |
| A-632 | The zodiac animal of 2027 is the Goat (Dê, Đinh Mùi), drawn as a goat, as Vietnamese custom has it | §3 Tết dates |
| A-633 | At most 6 bursts on screen keeps fireworks festive without crowding the sky band | FR-223; design check |
| A-634 | The 10,240 B JS allowance covers the theme entry, date rule, all New Year draw code and FR-232 | NFR-105; version 12 used 2,743 B for 6 kinds |
| A-635 | 11 GiB free disk is enough: about 26 MB of sheets and under 20 MB of renders | §3 |
| A-636 | "Countdown" is a clock at midnight with a "2027" sign, not ticking digits, so it never competes with the race clock HUD or the start-line countdown | FR-212; Virgo: "Countdown and champagne" |
| A-637 | Event items map to kit held items and outfit details (bells, sparklers, envelopes, firecracker strings, fans) or still props (drums, mortar crates, food stalls) | FR-231 |
| A-638 | New Year settings use frost and wet stone, not Christmas's full snow cover, so the two themes read apart; pines are frost-dusted | Virgo's brief §3 "snow, frost, or wet stone" |
| A-639 | This item merges after version 13 and its final entry fills every version 13 field; the pilot and art work run before that on a provisional entry (Task 12.b) | §3a |
| A-640 | Proposed layout for the design check: Tết in S1 to S3 (lanterns, blossoms, stalls, koi pond), Western in S4 and S5 (clocktower, champagne), the Goat, midnight clock and fireworks peak at the finish | "Both in one theme" |
| A-641 | A projection over 10,000,000 B (about 1.4 times Christmas) is worth a warning before the cap is set, since every New Year pick downloads the strips | NFR-103; Christmas 7,053,724 B |
| A-642 | 1,024 B gzipped CSS covers the greeting line's New Year colours and FR-232's notice; version 13 builds the line itself | NFR-105 |
| A-643 | The "2027" sign and the Goat are season data beside the Tết end date, chosen once at load by FR-212 (today, 2026-12-23, and for the gate screenshots this is the 2026-27 row); in a New Year window with no row (from 27 Dec 2027 until a 2027-28 row is added) neither is drawn | FR-225, FR-226 |

## 8. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-160 | When must New Year be in the game? (a) Two merges in this item: first by 2026-12-30 with the landscape, the 120 kits and any outfits approved by then (the rest show Normal through FR-174), second by 2027-02-04 with all 75 outfits, before Tết on 6 Feb; (b) one merge by 2027-02-04, missing 31 Dec; (c) everything by 2026-12-30 | **(a).** 75 sheets took about 2 days with quota stops for Christmas, then the outfits, extras and mounts; (c) does not fit. (a) puts the Western New Year night on screen for 31 Dec and the full suite for Tết. **27 to 29 Dec:** no New Year theme exists yet, so those days default to Christmas, as today; the date rule ships with the first merge. **Dependency:** every date assumes version 13 merges by 2026-12-24 (A-639); each day it slips moves the 30 Dec merge by about a day (RK-91) | NFR-113, FR-220 | Virgo | answered 2026-12-23: "Two merges (Recommended)" |
| Q-161 | Which outfit roles get which family? (a) By faction: Village and Special Eastern festival (37: 19 + 18), Werewolf and Independent Western gala (38: 19 + 19); (b) chosen per role at the sheet pilot; (c) each sheet mixes both | **(a).** An even split, predictable for the sheet prompts, and the vampires and wolves suit velvet and brass | FR-213 | Virgo | answered 2026-12-23: "By faction (Recommended)" |
| Q-162 | How are auras, wings, mounts and pets spread? (a) One extra per outfit role, mounts on at most 15 roles, rulers and leaders first (for example W076 Alpha Wolf, W084 Moon King, I131 Vampire Lord, I149 Shadow King, N178 Broken Crown), the list shown at sheet gate 1, kit pets as in FR-216; (b) one extra on every role, kits too; (c) mounts on every outfit role that fits | **(a).** "All of it" in the theme while each runner stays readable and the byte and frame cost stays measurable at the pilot | FR-217, FR-218, NFR-102, NFR-103 | Virgo | answered 2026-12-23: "One extra per outfit role (Recommended)" |
| Q-163 | If the pilot misses 55 fps, may the cut order of FR-222 apply? (a) Yes: fireworks and mist cut without asking, the other landscape parts at a gate, and if still short the pilot stops for your call; (b) ask before every cut; (c) keep everything and accept a lower floor | **(a).** Fireworks density and mist are the likely cost and the least visible cuts; the characters you approve are never cut silently | FR-222 | Virgo | answered 2026-12-23: "Cut order (Recommended)" |
| Q-164 | Date windows: (a) Christmas 1 to 26 Dec, New Year 27 Dec to 14 Feb 2027, Normal otherwise; (b) New Year to Rằm tháng Giêng, 20 Feb; (c) to mùng 7, 12 Feb | **(a).** Matches "about mid-Feb" and covers the first weekend after Tết holidays | FR-211, NFR-110 | Virgo | answered 2026-12-23: "To Rằm tháng Giêng, 20 Feb", option (b), not the recommendation |
| Q-165 | CR-02: if a theme's sprite list fails to load, the whole session silently shows Normal. Fix it here? (a) Yes: one retry, then a notice on Setup (FR-232); (b) a separate small item before 27 Dec; (c) leave it | **(a).** The date default keeps New Year live for 7 weeks, so a silent failure is more likely to be met; the fix sits in `assets.ts`, which this item already touches | FR-232 | Virgo | answered 2026-12-23: "Fix here (Recommended)" |

## 9. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-80 | **Frame rate:** fireworks, mist and 14 new landscape kinds on top of 200 runners drop below 55 fps | Pilot measures before batches, split by strips and landscape (FR-221, FR-222); landscape cut order; stop and ask if it still misses |
| RK-81 | **Bytes:** mounts and wings fill more of each cell; Christmas already used 7.05 MB with no extras | Pilot projection; cap set by Virgo (NFR-103); Q-162 caps mounts |
| RK-82 | Forge quota or rate limits stall the sheets (9 failures for Christmas) | Pilot first; kits and landscape run in parallel; Q-160 (a) |
| RK-83 | A rider at 0.75 on a mount is unreadable at 64 px | Pilot includes both mounts; FR-222 step 4 |
| RK-84 | Version 13 and this item edit the same files; a merge conflict or a changed theme shape | §3a; A-639; Brief re-check |
| RK-85 | Gold accents read as the leader's signal yellow | NFR-107 ΔE ≥ 10 from #FFD23F |
| RK-86 | Fireworks flash at a harmful rate | NFR-109; reduced motion stills (FR-223) |
| RK-87 | The date default surprises the host on event day | Picker shows the pick; A-622 |
| RK-88 | Tết and Western together look cluttered | Keep/cut per part at the landscape gate (FR-227); A-640 layout |
| RK-89 | A mask, kirin or zodiac figure recalls a known product | BR-41; checked at each gate |
| RK-90 | CR-02 hides a failed load for weeks | Q-165 |
| RK-91 | Version 13 is not built yet; this item builds on its theme shape, greeting mechanism, hashes and JS base, so a version 13 slip delays the 30 Dec merge | The pilot, sheets, kits and landscape draw code run on a provisional New Year entry on version 12's shape (Task 12.b), so they wait for no version 13 work; only the final theme entry, FR-224 and the merge wait (A-639). One slip rule: each day version 13 merges after 2026-12-24 moves the 30 Dec merge by about a day, and Virgo is told at the next gate |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-20 | the host gets New Year picked in season | AG-01 | UC-01 | Race Setup | B | Epic-12 / Story 12.1: FR-210 to FR-212, NFR-110 |
| G-20 | the 75 race in approved New Year outfits with extras | AG-09 and Virgo at gates | none (art production) | Race Spectacle | B | Story 12.2, 12.3: FR-213 to FR-215, FR-217 to FR-222, NFR-102, NFR-103, NFR-111 |
| G-20 | the 120 wear the kit | AG-09 and Virgo at gates | none | Race Spectacle | B | Story 12.4: FR-216, FR-219, FR-231 |
| G-20 | the course reads as New Year night | AG-03 | UC-03 | Race Spectacle | B | Story 12.5: FR-223 to FR-230, NFR-105 to NFR-109 |
| G-20 | fair result, Normal and Christmas intact | AG-03 | UC-03 | Race | B | all: BR-40, BR-42, NFR-100, NFR-101, NFR-110, NFR-112 |
| G-20 | rights held | AG-09 | none | Role Catalog | B | Story 12.2 to 12.5: BR-41 |
| G-20 | failures visible | AG-01 | UC-01 | Race Setup | B | Story 12.6: FR-232 |

## 11. Discovery items in this delta

Changed: D1 (frame and G-20, §1; non-goals, §5), D5 (§2), D6 (§4), D17 (§8) and D18 (Epic-12, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-23 and the repository.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-20 is in §1.
- D9: not applicable - no new game event; the date is read before Deal.
- D10: not applicable - Virgo chose the elements, costume route and extras on 2026-12-23.
- D11, D12: not applicable - UC-01 gains a date default; flows unchanged.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data; date windows and kit table are code and art data.
- D16: not applicable - one option, Virgo's.
- D19, D20: not applicable - the date rule is one three-row condition, written in FR-211.
