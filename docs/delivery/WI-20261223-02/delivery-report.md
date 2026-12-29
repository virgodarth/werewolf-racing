# Delivery report: WI-20261223-02

> **Released (2026-12-26).** New Year is live: `main` was pushed at `d1a7972c`, four days before the planned date. Virgo, in the MaSoi Racing session: "Release it now". This replaces every "not launched", "nothing is pushed" and "30 December" below. The launch is not closed: all rows in `launch.md` are open, and the gaps below still stand. Details: `launch.md`, "Released on 26 December 2026".

> **Read this first (2026-12-25).** New Year is merged into **local `main`** as `40eb35d5`; its files equal `dd6bded9`. **It is not launched and nothing is pushed. Any push of `main`, by any session or person, releases New Year and changes Normal and Christmas on the live site.** 19 of 46 requirements are not proven on this version. The merge rests on Virgo's exception, not on a passed gate: "just smoke test, you have 10 mins to test before merge", "No, skip them" (the full tests before the release), "Merge it". The ledger's gates G2, G3 and G4 stay PENDING. Nobody has read the 19 core files ("No, not read"). Earlier results in this report belong to older versions unless they name `dd6bded9` or `e69c230c`.

> **Update (2026-12-26): the eyes of 11 riders.** Local `main` is now `d1a7972c`; its files equal `2453b6f2`. In `40eb35d5`, 11 of the 15 New Year riders lost their eyes in most frames. Virgo: "Fix the eyes", then "Approve and merge". Only the eyes changed: at most 4 art pixels per frame, no change in `src`, Normal's sprites or Christmas. On `2453b6f2`: typecheck, 782 unit tests, build and the kit checks pass; one 30 s New Year race with 200 names had 0 console errors and 0 failed requests. Not repeated: the Normal and Christmas races and the flash scan. In defeat, 10 riders show no eye in their last 1 to 4 frames, because the face is hidden. Pictures: `review/rider-eyes.png`, `review/rider-eyes-fixed.png`. Still not launched, nothing pushed.

## What was and was not tested on the merged version

| Tested (smoke test, 6 min 14 s, on `e69c230c`; `dd6bded9` adds one report file) | Result |
|---|---|
| Typecheck, build, 782 unit tests, audit, frozen files | pass |
| One 30 s race per theme with 200 names, Setup to Results | pass: 0 console errors, 0 failed requests |
| Flash scan of New Year's finish with the larger fireworks | 0 windows over the limit in 3,600 frames |
| Normal and Christmas against `250d4496`, one view each | no pixel differs outside the track rows |
| Independent code review of the last changes, by reading only (RV-fe-7) | no S1, S2 or S3 |

**Not tested on the merged version, by Virgo's decision:** the New Year browser cases except flash; the full comparison of Normal and Christmas; fairness races; pack overlap, name tags and greeting visibility; frame rate, decode, memory and animation cost; the whole e2e suite and the 10 January date run; races over 60 s; QA's test cases (no QA lane ran); a design review of the new track, sky and fireworks.

**Will fail if the suite is run now:** the saved arena pictures that show the old track (`normal-arena`, `christmas-arena`, `christmas-arena-180`, `normal-scene-hashes.json`, `scene-hashes-180.json`) and, probably, the `lion-fallback` case.

## Follow-ups

| Follow-up | Why |
|---|---|
| Take the arena records again and update the cases that expect the old track | The suite cannot pass until then |
| Fix the blend between two different painted settings | Must be done before any of S2 to S5 is placed (February) |
| Hide a distance chip that passes under the lead-change banner (RV-ux-3-01) | Half a chip shows for a moment |
| Larger touch targets on phones; keyboard focus for the name list on Setup | Older than this item |
| Less crowded runners in every theme (WI-20261225-02, own session) | New Year misses its 90% target; accepted for 30 December |
| Correct design spec 2.1 (track top, sky, dusk, fireworks) | It still describes the old look |
| JS budget: 737 B are left | Any later New Year work has to stay inside it or ask for more |
| Virgo's track code: faint dashes under Christmas, half-thick bottom line, a lone runner 2.5 px off centre in Normal and Christmas | Reported to Virgo, kept as written |
| Order of WI-20261224-01 (fireworks, Tết suite) and WI-20261225-01 (full outfits) | Both change the same held items |

## How to undo it

Two merge commits, in this order: `git revert -m 1 d1a7972c`, then `git revert -m 1 40eb35d5` (tried in a throwaway copy on 2026-12-26, no conflict). After the release, also push `main`. This removes the whole New Year theme and the new track in all three themes, Virgo's own track code included. To bring it back later, revert the revert. A host can pick another theme on Setup to avoid the New Year scene, but not the new track.

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PENDING | FE: no envelope yet (earlier ones superseded by a new Brief version: re-run it) |
| G3 | PENDING | RV[nextjs-reviewer]: no envelope yet (earlier ones superseded by a new Brief version: re-run it); RV[ui-ux-designer]: no envelope yet (earlier ones superseded by a new Brief version: re-run it); RV[engineering:code-review]: no envelope yet (earlier ones superseded by a new Brief version: re-run it) |
| G4 | PENDING | QA: no envelope yet; DC: no envelope yet (earlier ones superseded by a new Brief version: re-run it) |
| G5 | PENDING | G4 is PENDING: launch starts after the merge is approved |

**Attempts per lane:** DC=2, FE=14, OB=1, RV[engineering:code-review]=4, RV[nextjs-reviewer]=7, RV[ui-ux-designer]=3

### Lane timing

**Wall clock, first lane start to last lane return:** 2817 min. **Sum of lane times:** 139 min. **Slowest lane:** FE attempt 1 (122 min). **Subagent tokens:** 295,991 (sonnet 295,991). **First-attempt passes:** 1/3 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 12:39Z | 14:41Z | 122 | — |
| RV-ux | 1 | sonnet | high | 08:33Z | 08:47Z | 13 | 295991 |
| DC | 1 | sonnet | medium | 11:32Z | 11:36Z | 4 | — |
| QA | 1 | opus | medium | 12:39Z | — | open | — |

## 2. Acceptance criteria

From FE-14 (Brief v4 texts, commit e69c230c). Reviewer and docs rows were removed: they judged older versions and are superseded by Brief v5. "met" with an older commit in the evidence means that the files it covers have not changed since.

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | not met | The arena records show the old track and are out of date (list below). Setup, podium, results and race UI records are not compared on this commit |
| AC-FE-02 | FE | met | themes.test.ts |
| AC-FE-03 | FE | not tested, by Virgo's decision | Unit tests pass; the date cases on the page were not run |
| AC-FE-09 | FE | not tested, by Virgo's decision | Unit tests pass; the still cases on the page were not run |
| AC-FE-11 | FE | met | Headed at 7d41d33 (pilot), before the new look; not repeated |
| AC-FE-12 | FE | met | Virgo approved the look at 2ec79931 from the running game; the pack was not built again |
| AC-FE-13 | FE | not tested, by Virgo's decision | Greeting visibility was last measured before the new look |
| AC-FE-14 | FE | not tested, by Virgo's decision | Unit tests pass; the notice cases were last run at 4dbbd3d7 |
| AC-FE-15 | FE | not tested, by Virgo's decision | Its text no longer fits: Virgo changed the track in all themes. One view each of Normal and Christmas equals main outside the track rows, pixel for pixel; everything else was not compared |
| AC-FE-16 | FE | not tested, by Virgo's decision | seam.test.ts passes and the engine equals main 250d4496; the fairness races were last run at e22adab2 |
| AC-FE-17 | FE | met | JS +9,503 of 10,240 B and CSS +779 of 4,096 B, measured on this build. The image rules in journey-budget were not run |
| AC-FE-18 | FE | not tested, by Virgo's decision | Smoke races: every New Year strip ready, no failed request; the counts were not taken |
| AC-FE-19 | FE | not tested, by Virgo's decision | Early signal at eca25284 only, before the new look: median 120.5 fps, 1% low 107.5 |
| AC-FE-20 | FE | met | themes.test.ts, with the approval of 2ec79931 |
| AC-FE-21 | FE | not tested, by Virgo's decision | Frozen files, typecheck, 782 units and build pass; the whole suite and the 10 January run are skipped ("No, skip them") |
| AC-FE-32 | FE | met | Self-tests at 272cf706 or earlier; the kit tools have not changed since |
| AC-FE-34 | FE | met | --check-kits and --check-unchanged at 4dbbd3d7; kit art unchanged since |
| AC-FE-36 | FE | met | --check on this commit; the other steps at 4dbbd3d7, role folders unchanged since |
| AC-FE-37 | FE | met | At 4dbbd3d7; normal sprites unchanged since |
| AC-FE-38 | FE | not tested, by Virgo's decision | check_layers.py and layer_prompt.py changed for the taller sky; their self-tests were not run here |
| AC-FE-39 | FE | met | check_layers.py exits 0 on this commit |
| AC-FE-40 | FE | met | unit tests |
| AC-FE-41 | FE | met | layers.test.ts |
| AC-FE-42 | FE | not tested, by Virgo's decision | layer-draw.test.ts passes; the blend, course and lion-fallback cases were not run, and lion-fallback still looks at the old lion height |
| AC-FE-43 | FE | met | market.test.ts, at the new heights |
| AC-FE-44 | FE | met | market.test.ts, at the new height |
| AC-FE-45 | FE | met | market.test.ts, at the new height |
| AC-FE-46 | FE | met | Flash at e69c230c: 0 windows over 3 in 3,600 frames, bursts drawn in 1,785; market.test.ts |
| AC-FE-47 | FE | not tested, by Virgo's decision | Unit tests pass; the switch was not pressed on this commit |
| AC-FE-48 | FE | not tested, by Virgo's decision | Seen in the approval pictures; the race UI cases were not run |
| AC-FE-49 | FE | not tested, by Virgo's decision | assets.test.ts passes and the podium shows in the smoke run; the celebrate cases were not run |
| AC-FE-50 | FE | met | journey-contrast.test.ts, with the new dusk colour |
| AC-FE-51 | FE | not tested, by Virgo's decision | Decode and memory: early signal at eca25284 only; cost was never measured credibly |
| AC-FE-52 | FE | met | v4: met at 893cfab, then superseded; the record |
| AC-FE-53 | FE | met | --check-mounts at 4dbbd3d7; art unchanged since |
| AC-FE-54 | FE | met | --check-auras at 4dbbd3d7; art unchanged since |
| AC-FE-55 | FE | met | check_sprites.py at f6137ae1; art unchanged since |
| AC-FE-56 | FE | not tested, by Virgo's decision | Pack overlap was last measured before the new look. With 200 runners the code gives them the same places as before, but that is not a measurement |
| AC-FE-57 | FE | not tested, by Virgo's decision | overlay-tags.test.ts passes; the tag run was last made before the new look |
| AC-FE-58 | FE | met | standin.test.ts |
| AC-FE-59 | FE | met | dist-plate.test.ts on this build |
| AC-FE-60 | FE | not tested, by Virgo's decision | Last run at 4dbbd3d7 |
| AC-FE-61 | FE | met | --check-occlusion at f6137ae1; art unchanged since |
| AC-FE-62 | FE | met | --check-ears at f6137ae1; art unchanged since |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| — | — | — | — |

## 4. Findings from the latest envelopes, with their state

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| FE-14-01 | S3-medium | FE | The saved arena pictures show the old track. Out of date: normal-arena, christmas-arena and christmas-arena-180 in records/, normal-scene-hashes.json, scene-hashes-180.json. Their tests will fail until they are taken again | open: follow-up, records to be taken again |
| FE-14-02 | S3-medium | FE | Not run on the new look. Lion-fallback still clips at the old lion height, so it should fail; others may too | open: follow-up, with the records |
| FE-14-03 | S3-medium | FE | They still give the old track top, sky, dusk and firework sizes | partly fixed: Brief v5 is right; design spec 2.1 is still to be corrected |
| FE-code-5-01 | S3-medium | FE | 737 B of JS are left | open: known limit for later items |
| FE-code-5-02 | S3-medium | FE | A blend between two different layer sets lets up to 25% of bare canvas show halfway. It can't happen while only S1 ships | open: fix before S2 to S5 are placed |
| RV-cr-2-02, 03 | S4-low | FE | It trusts the Eye line; an accepted limit is not tied to a clip or an item | open: stated limits of the check |
| RV-cr-4-01 | S4-low | RV[engineering:code-review] | [quality] After a failed cost run the command accepts any "HELD to a display rate" in animation-cost.md. A run that stops early, such as when a part is not drawn, writes no report, so a HELD line from an earlier run would let the command exit 0. Today's report has no such line | open: applies when a cost run is made |
| RV-cr-4-02 | S4-low | RV[engineering:code-review] | [quality] The section still opens with "Awaiting Virgo's acceptance", while the header and the version table say accepted | fixed in Brief v4 and v5 |
| RV-cr-2-02 | S4-low | RV[engineering:code-review] | [quality] Carried over: the check trusts the row's Eye line. Today's values are right | open: stated limit |
| RV-cr-2-03 | S4-low | RV[engineering:code-review] | [quality] Carried over: a limit is not tied to a clip or an item | open: stated limit |
| RV-cr-2-05 | S4-low | RV[engineering:code-review] | [quality] Carried over: a stray ", ;" in the report sentence, also in perf/flash-v2.md | fixed in 272cf706 |
| RV-fe-7-01 | S4-low | RV[nextjs-reviewer] | [quality] 🟢 The guard for Normal and Christmas was recorded again from the new code, so it can't show that only the track changed. The counts I could see support it (the same 64 more shapes in each view compared), and the drawing code outside the track is unchanged by reading | answered in part: one view each of Normal and Christmas matched outside the track rows; the full comparison was not run |
| RV-fe-7-02 | S4-low | RV[nextjs-reviewer] | [quality] 🟢 The record still says the taller sky awaits approval and names the old canvas. handoff.md in the main checkout holds his approval ("I approve this look for all three themes. Start the tests.") | fixed in 7d62bee7 |
| RV-ux-3-01 | S4-low | RV[ui-ux-designer] | [quality] Owner FE. When a distance marker scrolls under the lead-change banner, the banner covers the top half of its chip, so a sliced "90%" sticks out below it. The banner ends at y 155 and the chips start at 148. Seen at 90% in EN and VI (r3-c-1920-vi-rm-stretch-2.png). It lasts while the marker passes, and the progress bar still gives the percentage | open: follow-up |
| RV-ux-1-03 | S3-medium | RV[ui-ux-designer] | [spec] Owner FE. Finish fireworks are still small and often behind a roof or tree | changed in 5be4de33 (larger, above the roofs); not re-reviewed |
| RV-ux-1-05 | S3-medium | RV[ui-ux-designer] | [quality] pre-existing. Owner FE. At 375 x 812 the stage shrinks to 375 x 211, so controls are about 13 px high (SC 2.5.8); axe reports it again | open: follow-up, older than this item |
| RV-ux-1-06 | S3-medium | RV[ui-ux-designer] | [quality] pre-existing. Owner FE. The scrollable name list on Setup can't be focused by keyboard (SC 2.1.1); axe reports it again | open: follow-up, older than this item |
| RV-ux-1-07 | S4-low | RV[ui-ux-designer] | [spec] Owner FE. The Top 10 box ends at y 333.3 with an empty strip | kept as built |
| RV-ux-1-08 | S4-low | RV[ui-ux-designer] | [spec] Owner FE. The banner scales in instead of sliding from -8 px | open: small polish |
| RV-ux-1-09 | S4-low | RV[ui-ux-designer] | [quality] Owner FE. Under reduced motion, pressing the switch shows no visible reason | open: small polish |
| RV-ux-1-10 | S4-low | RV[ui-ux-designer] | [quality] Owner FE (art). Near-strip bánh chưng read as crates; the visible sky is mostly purple | sky changed in 5e41729c (sunset); the near strip is open for February |
| DC-1-01 | S3-medium | DC | UNTRACED: AC-DC-02 and the Brief's FE ACs, FR, NFR, Q and TC IDs are not cited in the DC documents. DANGLING: AC-FE-22 (README, older text), AC-FE-22, BR-16, FR-31, FR-38, FR-49, FR-176, NFR-01, NFR-84, Q-114 belong to earlier work items | open: trace only |
| DC-1-02 | S3-medium | DC | "The scenery adds no image files" and "Scenery never changes the race ... two exceptions" do not cover New Year's image layers, lion dance and finish burst. df024454 changes that line, so it was left alone | fixed in 73c27d52 |
| DC-1-03 | S4-low | DC | doc_audit exits 1 on two wording warnings that were in the file before; only the Top 10 end height was in scope | open: wording |
| OB-FE-12-01 | S2-high | OB | No target and no result: the reader cannot tell which columns must be 0, that New Year's tag share must be at least Normal's, or whether 84 to 101 nudges are acceptable | fixed in 272cf706 |
| OB-FE-12-02 | S2-high | OB | Stale: row "3 update" (line 21, "Yes, all 14 (Recommended)") and commit afd2a22f show the 14 updated sets as approved and placed, so the two statements conflict | fixed in e1087295 |
| OB-FE-12-03 | S3-medium | OB | Stale: row W076 (line 24) now places the lì xì as an item at (30 36.25), with a Goat and no held part | fixed in e1087295 |
| OB-FE-12-04 | S3-medium | OB | No gate of that name is in the table; the cap row's words come from the kit pilot gate (Brief v4, Character cap) | fixed in e1087295 |
| OB-FE-12-05 | S3-medium | OB | Unlike the other three perf records, it names no commit; "over 20), ; a flash" is garbled | fixed in 272cf706 |
| OB-FE-12-06 | S3-medium | OB | Neither states its target (flash: 0 windows over 3; greeting: at least 90% of clear samples, 0 over an obstacle) or a result line | fixed in 272cf706 |
| OB-FE-12-07 | S3-medium | OB | Superseded at 0989c005: that commit adds Virgo's quotes to the branch's handoff.md (every quote in gates.md was found there), while the envelope still asks to commit it | fixed in 0989c005 |
| OB-FE-12-08 | S3-medium | OB | The first bullet is only finding IDs; a NEEDS-DECISION return lists no open question, so the decision must be assembled from the verdict text and handoff notes | fixed in FE-13 |

## 5. Approvals

| Gate | Approved by |
|---|---|
| Merge to local `main` | Virgo, 2026-12-25: "Merge it", by exception. The ledger holds no G4 approval, because the gate has not passed |

## 6. Rulings and assumptions

Virgo's words quoted here are in `handoff.md`, or in `docs/discovery/werewolf-chase/wi-20261223-02/virgo-answers.md`.

**Rulings** (decided by the orchestrator during the build):

- M1 deploy is 30 Dec evening; where §1, DRV-06, the schedule and Exposure steps still say 31 Dec morning (observer n-05), the G0 record governs / why: Virgo chose '30 Dec evening' at G0 / cost if wrong: none: wording only
- FE runs as two agents, FE/code (FE-1.md, the combined envelope at the end) and FE/art (FE-art-n.md progress records), on disjoint files per FAQ Q-12; FE/code stops before T-FE-11 until version 13 merges / why: the Brief splits FE across two branches; same ruling as WI-20261222-01; Virgo said start now on main / cost if wrong: none to the product; one manual merge of envelope rows
- QA G-01: FE/code adds data-testid ny-greeting, theme-notice, theme-notice-retry to the greeting line, the CR-02 notice and its button / why: Brief §8 names no IDs; stable locators / cost if wrong: a rename in newyear-helpers.ts
- QA G-02: openApp(page, {today}) takes an optional ISO date overriding E2E_TODAY; QA's openAt becomes a call to it / why: A-692 leaves the override shape open / cost if wrong: one helper signature
- QA G-04: Try again makes exactly one attempt (no extra 2 s retry); on failure the button returns and the notice is re-inserted / why: design spec Setup error state / cost if wrong: small UX difference, reversible
- QA G-03: the re-announcement is a re-inserted role=alert node / why: design spec wording / cost if wrong: none
- QA G-05: QA runs against vite preview at http://127.0.0.1:4173 (repo Playwright config) / why: the repo's config is the source; 5173 was a prompt default / cost if wrong: none
- QA G-06, G-08: NFR-113, L6, L7, L10, AC-FE-11 and AC-FE-19 are launch or reference-Mac evidence, not QA cases / why: they run on the live site or the headed reference Mac / cost if wrong: none; they stay as launch rows
- W095 Siege Wolf stands in for A-703's four-legged kit role (no rig in the repo is four-legged) / why: FE-art-2-01 / cost if wrong: none
- Kit parts weak at 1x (W095 scarf, I156 sparkler, V020/V028 coins) are strengthened before sprite gate 1 rather than shown as they are / why: a part Virgo can't see at 1x is wasted bytes; cheaper than a rejected gate / cost if wrong: a few hours of FE/art
- Kirin: the shared kirin part used in sets follows Virgo's 'More traditional kirin' (scales, lion-like head, hoof flames), not I149's sheet unicorn; later sheet prompts ask for it / why: Virgo's sheet gate 1 answer / cost if wrong: I149's set departs from its approved sheet in the mount only
- QA V2-G01: harness trace exposes trace().market = { lion: {x, frame} / null, burstFiredAtMs, still } and trace().layers (per setting: approved / fallback / normal, decoded) / why: tests need to observe decoration state; harness-only / cost if wrong: a trace field rename
- QA V2-N02: podium sprites carry data-clip="celebrate/victory" / why: the clip in play must be observable / cost if wrong: one attribute
- QA V2-N04: under reduced motion the still toggle shows aria-pressed=true and aria-disabled=true with a tooltip saying reduced motion is on / why: the button must not claim motion the page won't play / cost if wrong: small UX difference, reversible
- QA V2-N06: the scenery notice alone sits under the Theme row, as the CR-02 notice does / why: design spec placement / cost if wrong: none
- QA V2-N07: QA execution sets LAYER_DIR to FE/art's staged layers until the background gate places them under public/ / why: no layer art is placed before its gate / cost if wrong: none
- FE/code side finding: public/art/themes/newyear/index.json and bg/index.json ship as [] until a gate adds ids, so vite preview (HTML fallback) and gh-pages (404) behave the same; a non-JSON answer counts as a load failure (CR-02 path) / why: today the two servers differ for the same missing file / cost if wrong: two small JSON files
- Tag stability (observer r16 C): a tag hides at once when it would overlap and re-shows only after 500 ms clear; a nudge holds 500 ms; zero visible overlap always holds / why: keeps FR-52/NFR-20 and stops flicker / cost if wrong: none
- Texture memory (FE-code-2-03): NFR-131's 64 MB stays the layer cap; total GPU textures (strips + layers) are measured and reported at background gate 1 for Virgo / why: no total limit was ever set / cost if wrong: a gate line
- public/art/themes/newyear/index.json and bg/index.json are shipped as [] by FE/art (its folder) / why: file ownership per FAQ Q-12 / cost if wrong: none
- PILOT_FILL dropped: with kit-only scope the M1 frame run uses all placed kit and mount sets and normal sprites for the rest / why: no outfit roles remain / cost if wrong: none
- Fence gap y 248-261 (FE-code-2-06): the mid layer art extends to y 261 behind the fence; FE/art specifies it in the Claude Design brief and check_layers.py checks the band is opaque / why: the gap is art, not code / cost if wrong: one export check
- anim/parts.json keys contract: crowd, lanterns, branches, awnings, sun, clouds, lion (FE/code's renderer) / why: fix the interface between lanes / cost if wrong: a rename
- Design OQ-1: the New Year fence layer stays 64 px tall at 1080p (y 208 to 272), within NFR-131's cap; FR-262's 207 top reads as 208 / why: a 1 px difference against a byte and texture cap / cost if wrong: none visible
- Observer N-16: T-FE-57 sets the New Year banner top so its bottom is at or above stage y 160 (top 121 for the 1-row 18 px banner, or less), checked by banner-place / why: position-only rule ended 1 px low / cost if wrong: none
- QA V3-G05: openApp today also takes YYYY-MM-DDTHH:MM:SS; the init script fakes Date from that instant and advances it with real elapsed time (no page.clock, which broke heapAfterGc) / why: date edges and midnight crossing need a time of day / cost if wrong: one helper option
- QA V3-G01: overlay tags carry data-leader and data-followed when they apply / why: the tag rule's exempt pair must be observable / cost if wrong: two attributes
- QA V3-G02: harness race().positions are course fractions 0..1 / why: tests need a stated scale / cost if wrong: none
- QA V3-G03: the still switch is at least 44 x 44 px (AC-FE-47 governs over the spec's 24 px floor) / why: the AC is the stricter target size / cost if wrong: a few px of top bar
- QA V3-G04: reduced-motion note wording: EN 'Reduced motion is on in your device settings' / VI 'Thiết bị đang bật giảm chuyển động' / why: the note needs fixed words to test / cost if wrong: a string edit
- Visible item (Virgo: 'Yes, add a visible item'): FR-216's 'at least one visible part' means one clearly visible Tết item; when the leave-out rule leaves fewer than 2 parts or only a small one, the rig adds one non-covering item (lì xì or lantern in the back hand, a Goat or lantern pet, or a small blossom pin behind the head), still passing --check-occlusion / why: Virgo's kit pilot answer / cost if wrong: a few hundred bytes per role
- Kit pilot: all 8 sets approved as drawn; V020, W095, W076 and I156 get the added visible item and are shown again at kit gate 2 before placement / why: his approval and his visible-item answer together / cost if wrong: one re-show
- Mid layer band: mid runs 1080p y 108 to 272 and is opaque from y 252 to the track top (FE/art's reading of the earlier ruling under the lowered horizon) / why: the earlier ruling predated the horizon change / cost if wrong: none
- Claude Design export: a local render of the artboard's own SVG at 2x counts as the export when provenance records the artboard id, the render tool and the sha256; Virgo judges the result at background gate 1 / why: PNG export from the app is a manual step that would block the 28 Dec time / cost if wrong: a re-export if he prefers app exports
- FE/code puts the stand-in labels in standin.ts (dev-only), not strings.ts, so AC-FE-59's no-label check holds for the build / why: strings.ts ships / cost if wrong: none
- Scene sprite anchors are bottom-centre as arena.ts draws them; design spec 2.1's centre/top-centre wording is corrected in the delivery report's as-built section / why: code and staged art agree; the spec text lags / cost if wrong: a doc line
- theme_gates.py --check for newyear is judged on the integration branch (art-kits + art-scene + code merged), where the cap row and the bg/anim skip both exist / why: the two art branches each hold half of the fix / cost if wrong: none
- AC-FE-11 pilot run uses PILOT_DIR = the art-kits worktree's public/art/themes/newyear (102 approved sets, each role its own set, the rest normal strips), not 8 sets round-robin / why: the 8 pilots are not in one folder; 102 approved sets are closer to M1 / cost if wrong: the run is not the Brief's exact 8-set round-robin
- AC-FE-51 decode uses the longest clock preset on the branch (300 s) until version 15 adds 600 s; re-run at 600 s after that merge / why: 600 s is not a preset before v15 / cost if wrong: a 600 s decode gap until then
- check_layers.py's plate path is main's committed docs/discovery/werewolf-chase/design/wi-20261223-02/reference/virgo-tet-market-plate.webp (383bac2), not the untracked delivery design copy / why: the self-test must pass on a clean checkout / cost if wrong: a path edit
- Version 13 merged into main (4ed2742) before 27 Dec, so Q-212's late fallback does not apply; T-FE-11 to T-FE-17, T-FE-28 overlay, T-FE-29 and T-FE-51 run now / why: main at 1d43270 holds v13 / cost if wrong: none
- T-FE-11 records bases and hashes in a scratch worktree at 4ed2742 (the version 13 merge), re-run when version 15 merges; drawBanner's type-only narrowing in decor.ts and the decor.test.ts source-check rewrite are accepted for review / why: FE/code's merge report / cost if wrong: reviewers look at two v13 files
- NFR-100: the Normal Setup comparison hides #setup-theme (screenshot style, layout kept) instead of masking its box, and asserts its left, top and height; version 13's record is compared for podium and results only, setup by theme-records / why: pixel diff 4ed2742 vs 8db0d0eb: the only changed pixels are inside the select, which widened for 'Happy New Year' (187.5 to 294 px); the cover mask painted unreliably / cost if wrong: a change inside the select itself on Normal is not seen by this test
- Test races are at most 60 s (Virgo, relayed 2026-12-25: "just test on 1 mins, no need test over 60s"). The 300 s and 600 s parts of AC-FE-51's decode check (NFR-132), and any other AC part needing a longer race, are recorded as NOT TESTED with his words and listed in the G4 merge question, never as passed / why: Virgo's scope decision / cost if wrong: a freeze or memory growth that only shows after 60 s would not be caught before the merge
- Review runs as three code reviews on the merged branch (RV-fe arena; RV-fe app and styles; RV-cr art tools, e2e and data) plus RV-ux, instead of 23 parts read by two reviewers each / why: Virgo asked to save usage; every changed code file still gets one independent Opus reviewer and the Brief's break-it cases / cost if wrong: larger reading units and one reviewer per file instead of two
- Correction to the review grouping: two code reviews, not three: RV-fe (all of src/) and RV-cr (tools/art, e2e, JSON data), plus RV-ux / why: about 2,000 non-test lines in src/ fit one reviewer / cost if wrong: one independent reviewer per file
- RV-fe-1 question: the still switch covers the race arena only in this item; the podium's celebrate clip and confetti stay governed by reduced motion, and the podium gets its own switch with WI-20261224-01 (Virgo's Q-217 'Loop, with still toggle') / why: FR-280 lists race parts; the follow-up item already adds a podium switch / cost if wrong: until 20 Jan the podium cannot be stilled in the page
- engineering:code-review added to the run's reviewer list in the ledger header (the Brief names it for RV-cr; init cannot add it to an existing run) / why: RV-cr's envelope was refused only for this / cost if wrong: none
- RV-cr S3 findings are fixed before the merge where they make our evidence untrustworthy (03 to 08, 10 to 18, 20); 09 (a strip cropped from the plate) gets a sliding-crop check if it is cheap, else stays a stated limit, since Virgo compared the S1 art with the plate at the gate / why: a green check that cannot fail is not evidence / cost if wrong: about half a day of tool and test work
- Sparkles, branches and awnings stay off at M1; listed in the G4 question / why: Virgo's Q-180 'Seven (Recommended)' sets the first merge's animations; 'Approve all' approved the captures / cost if wrong: three switches in one entry
- AC-FE-21's whole suite, the 2027-01-10 run and the headed AC-FE-19/51 repeats run once, on the final merge candidate after the kit redraws are placed / why: a run before the art changes would have to be repeated / cost if wrong: a late failure costs one more suite run
- pnpm 12.10.0 lands on local main in its own commit (Virgo: 'Update pnpm') and reaches this branch by merging main, so AC-FE-21's frozen-file check still compares equal against the merge base / why: critical GHSA-jg5c-8mvg-5wph made audit_project.py exit 1 on main and here / cost if wrong: one commit to revert
- RV-ux-1: 01 and 02 are fixed before the merge, 04 too if it is a small CSS change; 03 (fireworks behind roofs) goes to WI-20261224-01's 'Bigger finish show'; 05 and 06 (older than this item) become a follow-up; the Top 10 keeps AC-FE-48's padding / why: 01 and 02 block G3; the rest cannot harm a race on the event screen / cost if wrong: one CSS or art tweak each
- A push of main to GitHub is the public release (it deploys to the live site). The G4 question covers the local merge only and says this plainly; the push is asked separately and planned for the evening of 30 Dec. Once New Year is on local main, any session's push of main releases it, so the sibling sessions are told at the merge / why: relayed by MaSoi Racing 2026-12-25; origin/main checked / cost if wrong: an early public release
- Kit redraws: 13 placed; W099, W105, W111, V028, W123 and the 6 by-eye overlaps go in ACCEPTED with per-role pixel limits; N177, N192, I142 headwear redrawn and shown before placement / why: Virgo's answers of 2026-12-25 (handoff.md) / cost if wrong: none
- origin/main d994fbf3 (run speed, PR 3) is merged into this item before the final review, full suite and speed runs. T-FE-11's Normal and Christmas records are re-taken at d994fbf3; failures that also happen at d994fbf3 are reported separately as run-speed's / why: New Year ships on top of it, and course length now follows the clock / cost if wrong: one more record and review pass
- Background gate 1's look is re-confirmed on the corrected street (5598aaea); background-gate.md cites Virgo's 'Approve the street' at the next FE/code commit / why: the motion captures he approved were probably made on the shrunken street / cost if wrong: none
- R-022 (active 2026-12-25): the gate needs one full e2e run exiting 0 on the final head in an exclusive slot; order proposed: run speed's gate run, then New Year's, then the headed speed check. Races over 60 s are left out and listed NOT TESTED (Virgo's limit) / why: docs/steering/conventions.md / cost if wrong: a later merge question
- AC-FE-52 (pilot kit gate) stands as met at 893cfab; its command now exits 1 on the old pilot folder because I149 and N178 there have the unseated defeat that kit gate 3 replaced. The placed I149 and N178 pass. Listed in the G4 question / why: the pilot copies are superseded and never ship / cost if wrong: none for the game
- RV-cr attempt 2 is held, not recorded: its AC-FE-15 and AC-FE-19 rows stay cannot-verify until the merge check and the headed run exist on the final head; then the same reviewer completes it. No rows are moved to make it pass / why: record --check refuses a PASS with those rows, and it is right to / cost if wrong: RV-cr's PASS comes later
- RV-cr-2's S4 findings: the gates.md note and the flash report's comma are corrected; the Eye-line trust and ACCEPTED limits without a clip or item are stated as known limits / why: today's values are right and every entry was checked by the reviewer / cost if wrong: a later kit change could need a stricter check
- Order after run speed's slot: merge df024454 once it is on main, merge the art branch, re-take records and budget base, then run each remaining New Year case once on that commit. New pack overlap figures go to Virgo if they differ from the ones he accepted. The firework fix 793985e0 (not asked for) goes to RV-fe with the merge / why: each run happens once, on the version that ships / cost if wrong: New Year waits for run speed's merge
- R-026 is read literally: outside themes.ts and tests, no src file names a specific theme, comments included. The scenery notice's text moves into the theme's entry and the comments are reworded. RV-fe-4-02 (bursts hop under the still switch) and 03 are fixed before the merge too / why: main names no theme outside themes.ts, and the still switch must stop decoration / cost if wrong: a few bytes of JS and a small re-review
- Tết headwear never hides a character's animal or pointed ears: 30 W roles, I135 and any other found. Ears are drawn in front of the hat, bodies keep their size, and a new ears check with a self-test covers it. Placed only after Virgo sees the board / why: Virgo: 'don't hide ears', 'Every character's ears' / cost if wrong: about 31 or more sets re-packed; checks and distinct counts again
- New Year builds on df024454 before it is on main: it is one commit on d994fbf3, passed its full run (303 passed, 0 failed), and its merge waits for Virgo. When main has it, the merge must leave our tree unchanged (git diff --exit-code); otherwise the checks repeat. If Virgo declines it, it is reverted here / why: the remaining checks can run tonight on the version that is expected to ship / cost if wrong: one repeat of the checks
- AC-FE-56 stays 'not met' and is accepted by Virgo for M1: 91.8, 91.9 and 99.6% of Normal on the new course ('Accept for 30 Dec', 2026-12-25). A fix for all themes is a separate item / why: the camera is shared by every theme and already live / cost if wrong: a crowded pack at 60 s until then
- origin/main 52569e68 (PR 4) has the same tree as df024454, checked with git diff --exit-code, so no New Year check repeats. FE/code merges it to move the merge base; a later docs-only change (README, ADR-014, CHANGELOG) is merged when it is on main / why: verified after git fetch / cost if wrong: none
- FE attempt 11 (FE-art-11.md) is the art side's own report, recorded by the coordinator by mistake: it is not a lane return and not a failed fix loop. FE's lane return is one combined envelope (art and code) on the final head / why: two agents share the FE lane; the ledger takes one envelope per attempt / cost if wrong: one wrong row in the ledger
- RV-cr-4-01: before the cost run the old cost section is removed from animation-cost.md, and the result counts only if the report names the final commit; the Brief's command stays as written / why: an old HELD line could otherwise pass a crashed run / cost if wrong: none
- New Year's painted lanes become five equal ones from the track top to the track end; runner feet stay. The whole suite waits for this commit. The headed decode, memory and cost runs in progress stay valid evidence, because the fix moves rectangles and adds no drawing; the frame rate is repeated on the final commit. AC-FE-56's lane-line clause needs Virgo's acceptance / why: Virgo's bug report of 2026-12-25; geometry checked in scenery-draw.ts and draw.ts / cost if wrong: a repeat of the cost run if a reviewer disagrees
- Replaces the equal-lanes ruling: New Year's track is 325 to 920 at 1080p, five lanes of 119 px on the feet bands; the street moves down 53 px and the sky grows from 138 to 191 px. All headed runs repeat on the final build. Fallback if time runs short: the lines-only fix. AC-FE-39, 42, 56 and design spec 2.1 change, so a Brief v5 needs Virgo's acceptance / why: Virgo: 'you can reduce it to 119 px each, add more Surrounding landscape' / cost if wrong: one more round of art, code, review and test runs
- Virgo's track update joins this item: dashes and centred single runners in all themes; Normal and Christmas also get five equal lanes and the strip by the fence. NFR-100 and AC-FE-15 (Normal and Christmas unchanged) now allow the track rows only; everything outside the track must still match pixel for pixel, and new records need Virgo's approval of pictures. Goes into Brief v5 / why: Virgo: 'Change all three now' / cost if wrong: Normal and Christmas, which are live, change with this release
- The new look is approved (background gate). feat/WI-20261223-02-lanes merges into the code branch; tests and reviews start; headed runs and the whole suite wait for Virgo's go. Virgo's uncommitted edits in the main checkout and the int worktree stay untouched; before the merge to main he is asked about them / why: Virgo's words of 2026-12-25, confirmed in the MaSoi Racing transcript / cost if wrong: none
- Virgo's exception to R-022 and to the run's test plan: a 10-minute smoke test is the testing for the final version. G2, G3 and G4 are not claimed as passed by the scripts; every skipped check is listed as not tested in the merge question, delivery report and launch checklist, with earlier results marked as belonging to 0989c005 and eca25284 / why: 'just smoke test, you have 10 mins to test before merge'; 'No, skip them' / cost if wrong: faults only the full tests would find can reach the live site, in all three themes
- Merged into local main as 40eb35d5 (tree equal to dd6bded9) by Virgo's exception, NOT by a passed gate: G2, G3 and G4 stay PENDING in this ledger, and the tool refused the G4 approval. Virgo: 'Merge it'; core files 'No, not read'. No QA lane ran / why: Virgo skipped the full tests in his own words / cost if wrong: 19 of 46 ACs not proven on the merged version

**Assumptions the lanes made:**

- DC-1: The design spec meant is design/wi-20261223-02/design-spec.md, untracked in the main checkout, so it was copied into the branch like the two ADRs.
- DC-1: "Accepted" for ADR-013 and ADR-015 rests on "Accept v3 (Recommended)" in handoff.md, G0 v3. Each status line also names what later revisions changed.
- DC-1: "A push of main releases to the live site" comes from your facts and the run ledger (2026-12-25T09:00Z). The repo has no workflow file and `gh api` found no Pages site or deployments, so the mechanism was not verified. README's older gh-pages steps remain, with one sentence added.
- DC-1: CHANGELOG got an entry (skill step 1); no release note file and no API reference, per your facts.
- DC-1: Art rules, ears and the ears check were read from c6bb3c18, not from this branch. No count of redrawn ears is stated (after the ear redraws are placed).
- DC-1: art/README names art/themes/newyear/ears.md and `--check-ears`, which exist only on feat/WI-20261223-02-art-kits until that branch is merged (after the ear redraws are placed).
- DC-1: Kit, layer and check commands were written from the tools' docstrings and argument parsers. None was run (the Mac is reserved).
- DC-1: Read the Brief slice only; opened source, gate records and review envelopes for facts. No other skill reference file was opened.
- DC-2: The design spec meant is design/wi-20261223-02/design-spec.md, untracked in the main checkout, so it was copied into the branch like the two ADRs.
- DC-2: "Accepted" for ADR-013 and ADR-015 rests on "Accept v3 (Recommended)" in handoff.md, G0 v3. Each status line also names what later revisions changed.
- DC-2: The live URL and "a push of main releases" are reported by the coordinating session, not verified in the repository.
- DC-2: CHANGELOG got an entry (skill step 1); no release note file and no API reference, per your facts.
- DC-2: Art rules, ears and the ears check were read from c6bb3c18, not from this branch. No count of redrawn ears is stated (after the ear redraws are placed).
- DC-2: art/README names art/themes/newyear/ears.md and `--check-ears`, which exist only on feat/WI-20261223-02-art-kits until that branch is merged (after the ear redraws are placed).
- DC-2: Kit, layer and check commands were written from the tools' docstrings and argument parsers. None was run (the Mac is reserved).
- DC-2: Read the Brief slice only; opened source, gate records and review envelopes for facts. No other skill reference file was opened.
- FE-1: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px. With the place alone, seed 3's tag share fell 0.1 point under Normal's.
- FE-1: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had. This is true from ecd90591. The last envelope said it of addb110a, where it was not.
- FE-1: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-1: FR-301's "within its row band" is read as the 8 px limit; there is no separate band check.
- FE-12: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-12: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-12: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-12: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-12: "Normal" in comments, and three uses of 'normal' plus the plate's file name, are allowed under R-026 (coordinator's ruling).
- FE-13: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-13: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-13: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-13: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-13: "Normal" in comments, and three uses of 'normal' plus the plate's file name, are allowed under R-026 (coordinator's ruling).
- FE-14: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-14: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-14: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-14: Virgo's track code is kept as he wrote it, with three small points reported: a lone runner stands 2.5 px below the lane's centre under Normal and Christmas, the bottom line there is half as thick, and the dashes are faint under Christmas.
- FE-art-3: The coordinator wrote the gate-1 decision into handoff.md; I wrote `gates.json` from those verbatim words and ran `--approve` on that basis (its instruction), not on an agent report.
- FE-art-3: Outfit rigs were made by editing copies of the normal rigs from the approved sheets, as Christmas did; the edits were applied by a one-off script in the session scratchpad, and the resulting rig and anim files are in each staged set (and in `<main>/art/work/rigs-newyear-outfits/`).
- FE-art-3: Mounted roles: the rider is the normal rig scaled to 0.75 about (32, 29), so its feet stand at y 53 (`data-ground` 53, `data-rider-scale` 0.75); the mount is drawn into the root bone with its feet on y 61, so the strip's bottom edge is y = 120 like every normal set. The mounted roles get their own anim file: the normal anim plus run and idle keyframes for the mount's bones (A-544). Without that motion, `check_sprites.py` (g) failed the run cells as near-duplicates.
- FE-art-3: `--check-mounts` had an off-by-one: the normal sets' lowest opaque row is 119 (bottom edge 120). Fixed and its self-test corrected.
- FE-art-3: Projection: every file of a set counts, as it would ship. The mounted outfits are smaller than the unmounted ones (−4,006 B), so the mount term lowers the projection. 9,135,842 B is under the 10,000,000 B warning, so the report carries no warning.
- FE-art-3: W095 as the four-legged stand-in and the kit-part strengthening are coordinator rulings.
- FE-art-4: Scope is the coordinator's of 2026-12-23: every role keeps its body and clothes; Tết equipment (kit), lân and kiệu for leaders with seated riders, and auras (not yet assigned); wings and banners dropped; celebrate for all. Brief v3 will restate the ACs; I marked the outfit and sheet ACs n/a on that basis.
- FE-art-4: `anchors.json` and `anim/parts.json` shapes are set in `check_layers.py`'s docstring (FAQ Q-13 named only the kinds). FE/code should read them from there; any change is one edit on each side.
- FE-art-4: Layer files are at 1080p (1.5 × stage px): far 222, mid 228, fence 64, near 56 px tall, as NFR-131. The tag band is stage y 196 to 261 across mid and fence; a pixel fails when its luminance is 0.157 to 0.175.
- FE-art-4: The 4 kit pilot roles stay V020, W095, I156, V028 (W095 the four-legged stand-in, a ruling). The 2 mounted pilots are I149 on the lân and N178 in the kiệu, seat heights 41 and 44 in rig units.
- FE-art-4: celebrate: rise 4 px (FR-286's floor) on V028; its jump is the hips and foot targets rising together on idle's IK, and the crouch is the hips sinking 1.5 units (about the 0.94 squash). The mounted riders' celebrate moves the arms only.
- FE-art-4: Red runs for code_pack's mount and celebrate cases and theme_contact's kind and strip cases were not taken separately (test and code written in one step); each case passes now and is in the self-test.
- FE-art-5: The 15 leaders are delta §2's list and the 21 aura roles are Q-200 (a)'s, hard-coded in theme_gates.py (LEADERS, AURA_ROLES), as the Brief names them.
- FE-art-5: celebrate: rise from min(12, headroom − 8) px down to 4 px, chosen per role by rendering. Where 4 px does not fit, the kits.md row's rig scale comes down; the clip cannot shrink alone. The cheer raises the back arm overhead and waves the front arm forward, since the front hand often holds the prop.
- FE-art-5: --check-occlusion counts a pixel as covered when the full render shows the kit part's own colour over the face (head shapes below the eye line) or the prop, with those masks eroded by 2 px. The pixel route redraws outlines wherever shapes meet, which made 1 to 2 px of false hits per frame at a chin; a hat over the eyes still counts 92 to 187 px in the self-test.
- FE-art-5: Neck pieces now draw under the head (z 38), so a tilting chin covers the collar instead of the collar covering the chin; the front arm hides part of it.
- FE-art-5: The pilot sets are staged in the art worktree (`/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-pilot`), as the Brief's PILOT_DIR names; the superseded v1 and v2 sets stay in the main checkout's art/work.
- FE-art-5: The fence stays 64 px (run-ledger ruling on OQ-1); mid as in FE-art-5-03.
- FE-art-6: **Clearly visible** means at least 30 px of the item's own pixels show in the 64 px render, median of the 8 idle frames. That is 120 px in the 128 px strip cell. The line was set from the pilot measurements: lì xì 13 to 17 px and collars 14 to 25 px are small; headwear 34 to 45, pets 42 to 53, the aura 97 to 100 and the mounts 628 to 986 are not. A mount or the aura counts as a part.
- FE-art-6: **Gate 2 membership.** The 94 roles are the first 94 in roster order of the 155 roles that are not pilot, leader or aura roles. That leaves exactly 93 for gate 3, as A-825 sets out.
- FE-art-6: **Animation.** The anim comes from the normal rig, with mount and aura tracks from the kit rig. This reproduces the pilot's sets byte for byte.
- FE-art-6: **Byte projection.** Placed sets (188,092 B) + gate 2 (4,140,219 B) + an estimate for gate 3 from the pilot's mounted and aura means (4,102,010 B) = 8,430,321 B, or 9,694,869 B with the 1.15 margin, against the 10,000,000 B cap.
- FE-art-7: **Leader seats:** lân seat y is 41 and kiệu seat y is 44, as in the pilot's I149 and N178. The rider is at 0.75, and the rider's `celebrate` is arms only (A-811).
- FE-art-7: **Gate 3 as A-825 sets it:** the 61 remaining kit roles, the 13 leaders and the 19 aura roles (93 roles). I149 and N178 are re-shown for FE-art-7-01.
- FE-art-7: **Byte projection:** after gate 3 is placed, the folder will hold 195 sets plus the JSON files: **8,411,221 B**, or 9,672,904 B with the 1.15 margin, against the 10,000,000 B cap. All of it is measured; nothing is estimated now.
- FE-art-8: **The lantern companion.** It counts as the "lantern pet" of the ruling's list. As a second item beside the Goat, it is the "one more clearly visible Tết item" Virgo asked for.
- FE-art-8: **The 30 px line.** V004 and W084 reach it exactly. Their riders are drawn at 0.75 size, so everything they carry is small.
- FE-art-9: **Visible item measure.** "Clearly visible" means at least 30 px at 64 px, the median of the 8 idle frames (FE-art-6). The 14 light-kit roles also carry the lantern companion, which Virgo approved.
- FE-art-9: **Scene measurements.** The AC-FE-38 and AC-FE-39 results were measured on an extract of 7b00912 (`git archive`), not in that branch's worktree.
- FE-art-scene-2: The export follows the 05:07Z ruling. rsvg-convert 2.63.4 renders each artboard's `<svg>` at the artboard's 1x size (2x of 1080p). A layer's two 4,096 px tiles are joined into one 8,192 px PNG, which is the export. `layer_export.py` halves it exactly.
- FE-art-scene-2: Each canopy kind (peach, mai, kumquat) gets the same number of anchors: 6 each per tile. The anchor list is interleaved so that anchor k has kind `(peach, mai, kumquat)[k % 3]`, matching the `parts.json` order, because arena.ts picks `files[k % 3]`.
- FE-art-scene-2: There are 40 crowd groups per tile, every 68.3 stage px (the spec allows 56 to 72), so pots and stall goods show between groups. Lantern anchors sit under each eave between the windows, at stage y 100.7: 54 per tile, about 25 on screen.
- FE-art-scene-2: In the mid layer, the ground floor behind the crowd is lit plaster with dark doorways. The spec allows "clearly light (plaster)" as well as dark there. Rows 144 to 163 are opaque.
- FE-art-scene-2: No painted text: the banners and câu đối scrolls are blank red. The plate was viewed only as a reference and is never read by the tools, except for `check_layers.py`'s hash check.
- FE-art-scene-2: This envelope is numbered attempt 6, after FE-art-5. FE-art-scene-1 was never recorded.
- RV-cr-1: A prop named in the rig's description counts as the signature prop even when it hangs from the torso or hips.
- RV-cr-3: "Every character's ears" means animal or pointed ears, as ears.md and the coordinator read it. The human ears I found are not hidden either.
- RV-fe-1: Accepted by run-ledger rulings and not reported: bottom-centre anchors, stand-in labels in standin.ts, the 60 s test cap, the wider Theme select on Normal.
- RV-fe-1: A 5 MB layer is not refused at run time; the loader relies on check_layers.py, which belongs to RV-cr.
- RV-fe-2: Settled by the coordinator and not reported: the podium outside the still switch, the three parts that ship off, pnpm, and the M2 blend between different sets.
- RV-fe-2: The Top 10's end is calculated from the CSS, not measured in a browser; the implementer reports 331.
- RV-fe-3: The rest of src/ is byte for byte what RV-fe-2 reviewed; the diff shows only shell.ts.
- RV-fe-4: FE-1.md's results (766 unit tests, audit exit 0 at 3008717e) are the implementer's claims; I did not repeat them.
- RV-fe-4: Rulings already made are not reported again: small fireworks, phone-size stage, the banner's motion, the M2 blend between two sets.
- RV-fe-5: Coordinator's rulings applied: R-026 covers comments; "Normal" in comments and the fixture's "normal" key are allowed.
- RV-fe-5: Short design-token names such as ny.ivory in app.css are read as token names, not theme names.
- RV-fe-6: The plate check on a real build (AC-FE-59) rests on FE-12.md; I confirmed that no plate file is tracked outside docs/.
- RV-fe-6: The hold on confetti and fallback scenery under the still switch is covered by browser cases only: with that line undone, all unit tests in src/arena still pass. FE-12.md reports those browser cases green, so they must be part of the final whole-suite run.
- RV-fe-6: The referee still at 300 and 600 s under New Year has not been seen on a page: races over 60 s are a known gap in Brief v4.
- RV-fe-7: Unit results at 7b8f9aed are not claimed here.
- RV-ux-1: RV-ux-1-01 is S2 because the main screen differs from the picture Virgo approved and breaks A-794, which AC-FE-43 cites. RV-ux-1-02 is S2 because a required state in the binding spec cannot be told apart by eye.
- RV-ux-1: Direction fidelity:
- RV-ux-1: Craft: no T1 to T12 tell that the spec didn't ask for. Vietnamese marks render without clipping in the panel, banner, tags, Top 10 and greeting.


## 7. Follow-ups

See "Follow-ups" near the top of this report.

## 8. Read by a person before the merge

- `e2e/app-helpers.ts` (+43 −3)
- `e2e/journey-budget.spec.ts` (+25 −14)
- `src/app/options.ts` (+5 −2)
- `src/app/screens/arena.ts` (+47 −1)
- `src/app/screens/podium.ts` (+17 −3)
- `src/app/screens/setup.ts` (+46 −2)
- `src/app/shell.ts` (+37 −1)
- `src/app/strings.ts` (+12 −0)
- `src/arena/arena.ts` (+256 −11)
- `src/arena/assets.ts` (+77 −3)
- `src/arena/draw.ts` (+20 −3)
- `src/arena/layer-draw.ts` (+100 −0)
- `src/arena/layers.ts` (+279 −0)
- `src/arena/market.ts` (+291 −0)
- `src/arena/overlay.ts` (+21 −2)
- `src/arena/scenery-draw.ts` (+118 −80)
- `src/styles/app.css` (+134 −1)
- `src/styles/arena.css` (+71 −0)
- `src/styles/themes.ts` (+137 −15)

**Read by:** nobody. Virgo, 2026-12-25: "No, not read"

## 9. Launch

Released on 2026-12-26; the launch is not closed. `launch.md` holds the checklist, all rows open, with the release record and the undo steps.
