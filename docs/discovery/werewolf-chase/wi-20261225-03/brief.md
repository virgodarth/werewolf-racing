# WI-20261225-03: 2.5D isometric race with chibi dark-fantasy characters

Received 2026-12-25 through the MaSoi Racing session. It is a request, not an accepted Brief.

## The request, verbatim

> Style & Camera View: 2.5D Isometric, Stylized Chibi + Dark Fantasy (large round head, expressive sparkling eyes, cute 2.5-head Chibi proportions — combined with dark medieval gothic attire, mist, high-contrast moonlight, and medium-detail hand-drawn linework), optimized to render characters simultaneously on Web + Mobile
# WI-20261225-03: Virgo's second message, 2026-12-25

Pasted by Virgo in this work item's session, followed by his own words: **"apply for normal first"**. It is a request, not acceptance of a Brief. Where it differs from `virgo-answers.md`, it is the newer instruction.

## The pasted text, verbatim

> # Role & Objective
> Upgrade all **195 existing roles/entities** in this repository to a **2.5D Isometric, Stylized Chibi + Dark Fantasy** presentation while **strictly preserving the existing design**, layout structure, proportions, gameplay rules, hitboxes, state machines, and core visual identity.
>
> # Scope & Guardrails
> - **Target:** All 195 existing roles (characters, classes, enemies, NPCs, summons, bosses, or roster entries).
> - **Existing Design Preservation:** Do **not** redesign mechanics, rename core IDs/schemas, alter stat balance, or replace the overall UI/layout system. Treat this as a **targeted visual & rendering pass** over the existing design.
> - **No Unrequested Rewrites:** Keep existing scene graphs, folder conventions, and input/collision logic intact.
>
> # Enhancement Rules (Applied Uniformly to All 195 Roles)
> 1. **2.5D Isometric Grounding**
>    - Map each role's existing anchor to the isometric plane (`worldToIso` / depth sort by `wx + wy` + role layer offset).
>    - Pin a soft grounded contact shadow at `wz = 0` beneath every role; keep `wz` strictly for vertical offsets (jumps, knockbacks, levitation).
> 2. **Stylized Chibi Polish (Within Existing Silhouette)**
>    - Keep each role's recognizable silhouette, color motif, and gear, while tightening chibi readability (clean dark-tinted ink outline `#14101C`, crisp head/eye/prop separation at isometric zoom).
>    - Preserve existing animations; add subtle squash-and-stretch / breathing polish only where supported by the current rig.
> 3. **Dark Fantasy Lighting & Readability**
>    - Apply cool shadow tinting and rim highlights so roles separate cleanly from dark terrain without washing out their original palette.
>    - Keep faction/role tinting, status badges, and emissive accents high-contrast and readable.
> 4. **Asset & Fallback Integrity**
>    - Reuse existing sprites/rigs/shaders where available; for any of the 195 roles missing dedicated 2.5D/chibi variants, generate deterministic, design-faithful placeholders mapped to the exact same role ID.
>
> # Execution Requirements
> 1. **Inventory & Manifest:** Audit all 195 roles first and output a machine-readable manifest (or diffable registry) listing `role_id`, current visual source, upgrade status, and any missing assets/overrides.
> 2. **Batch Implementation:** Apply the upgrade in controlled batches (e.g., 25–50 roles per batch) rather than one monolithic edit, verifying compilation and zero regressions after each batch.
> 3. **Parity Check:** Confirm all 195 roles still load, sort properly against terrain/props, and retain their existing hitboxes, abilities, and UI bindings.
# WI-20261225-03: Virgo's design, 2026-12-25

Sent by Virgo in this session after answering "I will provide you the design" to the question about the race view. Two pictures came with it: `reference/style-catalogue.webp` and `reference/style-rotation.webp`. They are **style references only**. They are not assets, they must not be traced, and the role numbers printed on them don't always match the roster.

## The text, verbatim

> 2.5D isometric stylized chibi dark fantasy look with dark-tinted ink outlines, grounded contact shadows, muted slate-indigo shadows, and selective warm amber, soulfire cyan, and cursed violet accents.
> Do
>
> * Render characters and props in 2.5D isometric projection with clean dark ink outlines
> * Ground entities on subtle isometric tiles or soft contact shadows
> * Keep environments desaturated and moody while highlighting weapons, lanterns, and spells
>
> Don't
>
> * Do not copy the specific characters, rotation layout, labels, or compass diagrams from the reference image
> * Do not use flat untextured neon palettes or harsh unshaded fills

It is a design direction, not acceptance of a Brief.
# WI-20261225-03 and WI-20261225-04: Virgo's race view design, 2026-12-25

Sent by Virgo in this session with two pictures: `reference/race-view.webp` (the race with characters and HUD) and `reference/race-background.webp` (the same scene, empty). The first repaints `samples/views/race-upgraded.png` and keeps its layout: camera, 5 rows, gaps, leader's place.

## The text, verbatim

> Upgrade this 2D "MA SÓI RACE" gameplay screenshot into a 2.5D Isometric, Stylized Chibi + Dark Fantasy scene while preserving the exact layout, 195-role variety, and Vietnamese UI text.
>
> ### Preserve Layout & HUD
> - Keep "MA SÓI RACE", timer "0:40", "Top 10" leaderboard (entries 1–10), bottom progress bar with yellow marker, and floating "Người chạy XXX" tags.
> - Keep "Người chạy 144" as the clear leader with a glowing golden/amber ground selection ring.
> - Keep the dense pack-to-leader spread and left-to-right running flow.
>
> ### 2.5D Isometric & Chibi + Dark Fantasy Upgrade
> - Apply @iso_chibi_dark_fantasy: ~1:1–1:1.5 chibi proportions, deep indigo/charcoal ink outlines (#14101C), grounded contact shadows pinned to the road, and subtle rim lighting so every villager, werewolf, and special role stays distinct in crowds.
> - Upgrade the road to extruded 2.5D isometric/oblique curb edges, weathered dark asphalt, subtle lane dashes, and moody atmospheric fog.
> - Upgrade background buildings into gothic/dark-fantasy silhouettes with warm flickering amber windows (#FF9E44) and cool slate/ash shadows (#1E2233, #2A2438).
> - Restyle HUD panels to dark obsidian/tarnished-steel frames with crisp high-contrast text and subtle glowing leader callouts.

It is a design, not acceptance of a Brief.
# Virgo's answers: WI-20261225-03

## Scope round, 2026-12-25 (AskUserQuestion, in this work item's session)

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Replace today's look, or a new theme? | "Replace everything" |
| 2 | How much of the race uses the angled 2.5D view? | "Whole race (Recommended)" |
| 3 | How to start on the characters? | "Small pilot first (Recommended)" |
| 4 | How many characters on screen at once? | "Option A, fewer phone, but only smoke test on laptop" |
| 5 | Which devices must it run well on? | "This Mac only" |
| 6 | When? | "Pilot Jan, rest later (Recommended)" |
| 7 | Use the sprite-forge plugin with the existing Codex sign-in for samples? | "Yes, samples only (Recommended)" |

What the chosen options said when he picked them:

- 1: one look for the whole game. Christmas and New Year would need redrawing in the new style. The option also said "I would suggest pausing the Tết outfits and runner spreading". That is a suggestion Virgo has read, not his instruction to pause them.
- 2: track, lanes, camera and scenery are all angled.
- 3: about 8 very different roles, animated and tried in a race with 200 runners; he approves the look before the other roles are drawn.
- 4: everyone in view on the event screen; on a phone, the group around the leader or the chosen runner. His own words limit testing to a smoke test on the laptop.
- 5: phones should still open it, with no promise about speed.
- 6: the pilot comes in January, after the 20 January fireworks and Tết work; the date for all roles is set from what the pilot took. Nothing here touches the 30 December 2026 release.
- 7: a few sample pictures only. Nothing goes into the game. This is not permission for bulk art.

None of these is a gate approval.

## Direction round, 2026-12-25 (AskUserQuestion, in this work item's session)

Shown: `samples/code/lineup.png` and `samples/views/view-A.png`, `view-B.png`, `view-C.png`, with the crowding figures of `samples/README.md`.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Which camera view should the new race use? | "B. Wide road (Recommended)" |
| 2 | How should the characters be made? | "In code, this style (Recommended)" |
| 3 | Should the 12-character Tết outfit pilot and the runner-spreading choice stop? | "Pause both (Recommended)" |

What the chosen options said:

- 1: seen from above at a gentle angle, running left to right; almost all 200 runners in view.
- 2: no image quota needed; every character matches; can be animated like today's; may keep the download small, which the pilot would test.
- 3: nothing is deleted; the new look does its own spreading; Tết outfits would be redrawn for the chibi characters. The 30 December release is not affected.

This is the direction (P1 and the design direction of P3). It is not acceptance of the requirements or of a Brief.

## Second message and conflict round, 2026-12-25 (this session)

Virgo's own words with the pasted upgrade text (`request-2.md`): "apply for normal first".

Shown: `samples/upgrade/before-after.png`, `samples/views/race-upgraded.png`, `samples/upgrade/all-195-trial.png`.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Which version of the characters? | "Chibi, big heads (Recommended)" |
| 2 | Is the race view in race-upgraded.png right for Normal? | "I will provide you the design" |
| 3 | When should work and release happen? | "Build now, merge later (Recommended)" |

What option 3 said: once Virgo accepts the plan, it is built on a separate branch in batches of about 40 characters; it joins main only after 30 December, when all 195 are ready and he approves.

He then sent the design (`request-3.md`). These answers replace "Replace everything" (now: Normal first) and "Small pilot first" (now: all 195 in batches).

## Style round, 2026-12-25 (this session)

Shown: `samples/upgrade/close-up-design.png`, `samples/upgrade/all-195-design.png`, `samples/views/race-design.png`.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Are the characters right in this style? | "use exactly my pictures I uploaded" |
| 2 | Is this race view right for Normal? | "Characters first" |

Answer 1 is newer than the line "Do not copy the specific characters" in `request-3.md` and replaces it for the characters of `reference/style-catalogue.webp`. Answer 2 chose: new characters in today's side view now; the new road is planned later as separate work.

## Picture round, 2026-12-25 (this session)

Shown: `samples/cut-from-picture.png`. Virgo was told that each character in his picture is about 45 px tall, that it holds 175 characters, and that I141 to I160 are missing.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | How do we get your characters at a usable size? | "Redraw from your picture (Recommended)" |
| 2 | How should they move? | "Hop and bounce (Recommended)" |
| 3 | Did you make these two pictures, and may the characters in them be used in the public game? | "Yes, use them" |

What the options said: (1) from Sunday 27 December, when his ChatGPT image quota resets, each character is redrawn larger from his picture, without its tile, and the 20 missing ones in the same style; he approves a first batch of about 8 before the rest; small details may differ. (2) one picture is moved by code: hopping, leaning and squashing; the legs don't run.

## Exact design, 2026-12-25 (this session)

After the race view pictures (`request-4.md`), Virgo wrote: "use exactly my design". It covers the characters of `reference/style-catalogue.webp` and the scene, layout and HUD of `reference/race-view.webp` and `reference/race-background.webp`.

## Tết outfits resumed, 2026-12-25 (relayed)

Relayed by the session "Happy New Year theme, based on Christmas" (local_48d45f08), not read here first-hand: Virgo was asked again there, told that the outfits would have to be redrawn for chibi characters, and answered "Draw all 195 now", for release before Tết on 6 February 2027, once a plan for WI-20261225-01 is accepted. This replaces "Pause both (Recommended)" for the outfits only. The runner spreading (WI-20261225-02) stays paused.

Effect here: none on Normal. The outfits are drawn on today's characters and show under New Year, which keeps today's look in this work item.

## Review round, 2026-12-25 (this session)

Asked after the independent review of the requirements.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Did you also make the race pictures, and may their scenery be used in the public game? | "Yes, use them" |
| 2 | Should the new characters and the new road be built and released together? | "Together (Recommended)" |
| 3 | What should Normal's name tags show? | "Picture, plus role on two (Recommended)" |
| 4 | Remove the place name, the 10% marks and today's five places under Normal? | "Keep five places" |

What the options said: (3) names only, as in the picture; the leader's and the followed runner's tags also keep the crown or triangle and the role name. (4) his village would be one of five, and the other four need new painted scenes, which is much more artwork.
