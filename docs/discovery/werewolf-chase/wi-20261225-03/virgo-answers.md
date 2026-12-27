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

## Acceptance, 2026-12-26 (this session)

Asked "Accept the plan for Normal in your design, so building can start on a separate branch?", with Brief version 1, the design spec and requirements version 17 attached, and these points named: controls stay in the dark style (A-893); the plain progress bar (A-898); 10% marks stay (A-894); gaps drawn up to twice as wide; as few as 174 of 200 runners in view just before the finish; no finish date before the first batch; New Year stays the default look to 20 February. Virgo's answer: "Accept the plan".

It covers requirements version 17 (P2), the design spec (P3) and Brief version 1 (G0), and saving work on the item's own branch. It is not approval of any artwork, a merge or a release.

## Hop and comparison pictures, 2026-12-26 (this session)

Shown: `docs/delivery/WI-20261225-03/review/hop-10-runners.mp4` and `hop-200-runners.mp4` (stand-ins on today's track).

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | How does the hop look? | "Stronger (Recommended)" |
| 2 | May I save new comparison pictures from main as it is now? | "Yes, save new ones (Recommended)" |

What the options said: (1) about twice as high, with more squash on landing. (2) only the saved test pictures change, on this work's branch; the game does not change; they are taken from `main` as it is now (40eb35d5).

## First look at the race, 2026-12-26 (this session)

Shown: `docs/delivery/WI-20261225-03/review/race-first-look.png` and `found-runner-first-look.png`.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | How many name tags should show? | "Top 10 only (Recommended)" |
| 2 | Should a found runner be drawn in front of everyone? | "Yes, always in front (Recommended)" |

What the options said: (1) tags for the ten front runners, plus the runner you follow. (2) the found runner is always fully visible, with their tag; runners behind them are covered for a moment. Answer 2 is an exception to FR-361's drawing order, for the found runner only.

## Running, not hopping, 2026-12-26 (this session)

Virgo, after seeing the hop clips and the first look: "why it jump? I need it runner?" and "and the character doesn't like my picture". He was told that the characters so far are stand-ins, and that his own are drawn from 27 December, 07:16. Shown: `docs/delivery/WI-20261225-03/review/run-legs.mp4` (old characters with running legs on his road).

| Question | Answer, verbatim |
|---|---|
| How should your own characters get their running poses? | "I draw them from your picture (Recommended)" |

What the option said: from 27 December, his first 8 characters, each with 8 running poses, approved before the rest; about 195 pictures instead of 50, roughly four times the image quota and a later finish.

These words replace "Hop and bounce (Recommended)" and "Stronger (Recommended)".

Later the same day Virgo sent the catalogue picture again (1344 x 756, the same picture as `reference/style-catalogue.webp`) with the words "the chars": these are the characters he means. A rough placing of them on his road is in `docs/delivery/WI-20261225-03/review/your-characters-race.png`.

## Target picture and version 2, 2026-12-26 (this session)

Shown: `docs/delivery/WI-20261225-03/review/your-characters-race.png` (a rough cut) and the numbers of Brief version 2.

| # | Question | Answer, verbatim |
|---|---|---|
| 1 | Is this the race you want, with these characters drawn sharp, with full legs and running? | "Something is different" |
| 2 | Accept version 2 of the plan? | "Not yet" |
| 3 | What is different? | "The characters" |

Version 2 is not accepted. No character is drawn until the characters are agreed.

## Modular characters, 2026-12-26 (this session)

Shown: `docs/delivery/WI-20261225-03/review/your-characters-compare.png`. Instead of answering the two questions, Virgo sent the rotation picture again (`reference/style-rotation.webp`) and wrote: "design one by one follow the image as sample, with more detail and use Modular Character / Equipment System to re-use".

This is the newest instruction for the characters: each one is designed individually at the sample's level of detail, from a shared system of bodies and equipment. It replaces "I draw them from your picture (Recommended)" as the way they are made. Running legs stay.

Shown: `docs/delivery/WI-20261225-03/review/modular-run.mp4`, `modular-compare.png` and `modular-eight.png` (eight modular characters drawn in code). Question: "Are these the characters you want?" Virgo's answer: "No, not this style". No more characters are made in that finish.

Then asked what is wrong and how to go on. Virgo's answers, verbatim: "Looks like a cartoon,Wrong shapes,Not the same characters"; "You paint a test sheet today (Recommended)". He added: "analyze the style before design". The analysis is `docs/discovery/werewolf-chase/design/wi-20261225-03/style-guide.md`, not approved yet. What the second option said: Virgo uses the tool that made his sample; Claude gives him one text to paste, puts the painted parts on the running skeleton and shows the character running.

Virgo then sent his character checklist (`request-5.md`). He did not answer whether the style analysis is right.

## Six directions, 2026-12-26 (this session)

Asked "In the race runners only move right. Should the game use only the E 90° view?", with the recommendation to use six angles as the design sheet and only E 90° in the race. Virgo's answer: "All 6 in the game". This replaces NG-117's "turning characters" and the line "Do not copy the ... rotation layout" for the game's own characters.

## The witch, seven sheets, 2026-12-26 (this session)

Virgo sent seven sheets of the witch made with his own tool (`reference/witch/`), a WebP packing guide and an updated checklist (`request-6.md`), with the words: "analyze and apply". Read as: check the sheets, then use them in the game on this item's branch. It approves no other character and no merge.

Asked "Is this the running witch you want?" after `run.mp4`, `in-race.png` and `board.png`, Virgo answered: "Yes, use her". This approves the look and the run of the witch, used as V018 Phù Thủy as the message said. It approves no other character, not Brief v3 and no merge.

Then, without being asked: "for the next chars, just tell me, I will design and send you what you need". So Virgo makes every character sheet with his own tool. Claude sends him, batch by batch, the text to paste and the reference picture for each role, checks what comes back against the gate, cuts it and puts it in the game. Claude paints no characters. He has not said who paints the scene pieces.

For the record: the message he answered with "Yes, use her" told him that the witch's SW is a mirrored SE, that the staff is missing in idle W and E, that the braids go against "minimal or tucked hair", and that she stands for V018.

## Plan version 3, 2026-12-26 (this session)

Asked "Do you accept plan version 3?", Virgo answered: "Accept the plan". This accepts Brief version 3, revisions 1 and 2 of requirements version 17, the style guide with its six-direction table, the texture limit of 192 MB, and ADR-016 as rewritten. It allows no merge, push or release.

## The Alpha Wolf, 2026-12-26 (this session)

Virgo sent "Alpha Wolf (W076)", 8 figures on magenta as asked, and then, without being asked, a second sheet, "running action": 8 painted running poses. Both are in `reference/sheets/`. His painted poses replace the run built from parts for this role.

Asked "Do you approve the Alpha Wolf as he runs here?", Virgo answered: "Yes, approve him". He had been told that the fur is grey-brown where the catalogue figure is redder, that his running poses differ 9% in height where the plan allows 4%, and that approving him relaxes that rule for runs he paints himself. It approves no other character and no merge.

## The Seer, 2026-12-26 (this session)

Virgo sent "Seer (V001 Tiên Tri)", two sheets on magenta (`reference/sheets/V001.webp`, `V001-run.webp`): an old woman in a violet hood with a crystal-ball staff, where the catalogue figure is blond with a torch. His newer design is used.

Asked "Do you approve the Seer's look and run, with the victory picture to follow?", Virgo answered: "Yes, approve her". He had been told that a tool's star mark lies on her belt in the victory picture, that four of the eight running poses are used, that the braid shows in only one of them, and that the staff changes hands between standing and running. Her new victory picture still needs his look. It approves no other character and no merge.

For information, from the orchestrator session: `main` at `d1a7972c` (New Year) was pushed and released on 2026-12-26 on Virgo's "Release it now" there. That is no approval for the Normal look.

## The Vampire Lord and the Plague Lord, 2026-12-26 (sent in the orchestrator session)

Virgo sent three pictures each, with only the words "Vampire Lord (I131)" and "Plague Lord (I144)" (`reference/sheets/I131*`, `I144*`). Both are new designs and are used as sent: a crowned vampire with a red-gem staff, a plague doctor with a lantern staff. Neither is approved.

Later the same day, here: "V001" with the Seer's new victory picture (`V001-victory.webp`); "Vampire Lord (I131)" with two figures (`I131-2-figures.webp`), both looking left; "Plague Lord (I144): SE and victory together, Run, 4 poses" with four figures (`I144-4-figures.webp`): SW, victory, one running pose and a true SE.

"War Chief (W082) design: 1. char 2. poses 3. running frame", three pictures (`reference/sheets/W082*`): a human warrior in a horned helmet with wolf ears and a wolf pelt, where the catalogue figure is a wolf. Used as sent; not approved.

"design Moon Oracle (N180)", two pictures (`reference/sheets/N180*`): a pale woman with silver hair, a dark hood and a crescent-moon staff, where the catalogue figure has a white hood and sea-green skin. Used as sent; not approved. W and NW are E and NE mirrored in the draft: asked whether to keep that.

Asked "Keep the Moon Oracle's two mirrored views?" (W and NW, the staff in her other hand), Virgo answered: "Keep mirrored" (2026-12-26). This settles those two views of N180 only. It does not approve her: her run with the staff is to come.

"design Little Girl (V050)", two pictures (`reference/sheets/V050*`): a worried child in a patched blue hood with a lantern and a rag doll, where the catalogue figure is a smiling girl with a ponytail in yellow. Used as sent; not approved. Her run has no lantern and carries the Moon Oracle's pendant: to be painted again. W and NW are mirrored in the draft: asked whether that may be the rule for every sheet without them.

Asked "Mirror W and NW for every character whose sheet lacks them?", Virgo answered: "Yes, always mirror" (2026-12-26). A standing rule for W and NW only: W from E, NW from NE, the item changes hands. It does not cover SE, and approves no character.

"but the file I provide you are already existing" (2026-12-26): Virgo had already sent the pictures asked for again. The five drafts are now made from them: V050 and N180 run with the lantern and the staff taken from their own standing figure; I131 and I144 run on two or three painted poses; SE of I131 and W082 is SW mirrored. That goes past his rule for W and NW, so it needs his yes with each approval. Only W082's victory is missing (labels cover the boots, a tool's mark lies on the belt).

Asked "Approve the Little Girl, Moon Oracle, Vampire Lord and Plague Lord as shown?", Virgo answered: "Yes, approve all four" (2026-12-26). He had been told that SE of the Vampire Lord is mirrored and his staff changes hands there, that the Vampire Lord runs on three poses and the Plague Lord on two, that the lantern and the staff were put into the running hands from the standing figures, and that the moon pendant was taken out of both runs with a small uneven edge left on the Moon Oracle's skirt. It approves V050, N180, I131 and I144, not W082, and no merge.

"War Chief (W082) has victory": the victory pose on his own sheet is now used for W082 (the boot tip under the label comes from his standing figure). W082 is not approved yet.

"give me a list of next roles, should create a 20 next roles and test one time" (2026-12-26): the next characters come in groups of 20, tested together once. The first group is V002 to V017 and V019 to V022 (`docs/delivery/WI-20261225-03/review/next-20/`).

Asked "Approve the War Chief as shown?", Virgo answered: "Yes, approve him" (2026-12-26). He had been told that the victory pose is his own with one boot tip taken from the standing figure, that the faint star mark is still on the belt, and that SE is mirrored so the axe changes hands there. It approves W082 only, and no merge. With this all of the first eight are approved.

"before continue just thinking to enhance the roles for fast equipment swapping on a 3D Chibi + Dark Fantasy character in a 2.5D isometric view, use Hybrid Socket & Mesh-Swap Architecture (also called Modular Master-Rig Composition)" (2026-12-26). A request to think, not to build. Proposed back: a 3D workshop outside the game (master bodies, swapped meshes, sockets) that renders the same five files a role; the game stays 2D; first a test with V050 and N180 on one body beside his paintings. No decision yet. If he chooses it, it needs a new Brief version and an ADR.

Asked "Test the 3D master rig with the Little Girl and the Moon Oracle first?", Virgo answered: "Yes, test two first" (2026-12-26), and sent a 12-slot equipment layout with bones, hide masks, an item schema and a four-step swap (kept in `equipment-rig.md`; its stats and abilities do not apply here). It approves the test only: no production, no Brief change.

Asked "How should the 3D rig be used?", Virgo answered "Improve the 3D look" and "use blender" (2026-12-26). While that was under way he wrote: "no need 3D, focus on 2.5D Isometric, Stylized Chibi + Dark Fantasy". The 3D test is closed and nothing of it goes into the game. The characters stay his own 2D paintings in the 2.5D view; the next 20 go on as in `review/next-20/`.

"review detail my paint and improve until like it", "you can fix the face at now" and "main purpose change equipments" (2026-12-26). Done as drafts: N180, V050, W082, I131 and I144 cut again closer to his paintings (his large drawings for SE and SW, whole items, sharper running face for N180); the 2.5D equipment swap (`tools/art/sheet_cut/equip/`): his painted items in the hand of V050 and N180. The approved files in the game are unchanged until he approves the new ones.

Asked "Replace the five characters in the game with the improved versions?", Virgo answered: "Yes, replace them" (2026-12-26), after seeing `review/equipment/before-after.png`. It approves the new files of N180, V050, W082, I131 and I144. No merge into main.

Asked "Change the next 20 texts to an empty hand and a separate item drawing?", Virgo answered: "Yes, change them" (2026-12-26). Each character is painted with empty, closed hands; its item is painted once beside it in the first picture and put into the hand by `equip.py`.

"Aura Seer (V002): 1. Picture 1: base char with equipments 2. actions 3. 8 frame for running", three pictures (`reference/sheets/V002*`) and a table of equipment slots (head to feet, weapons, accessories, pack). All eight directions of the sheet are right. A new design (a silver-haired seer with a star hood) where the catalogue figure is a bald monk; used as sent, not approved. Her staff, astrolabe, dowsing rod and lantern are in the item library.

Asked "Approve the Aura Seer as shown?", Virgo answered: "Yes, approve her" (2026-12-26). He had been told that the soles in NE, E and victory come from his other figures. It approves V002 only, and no merge into main.

Virgo sent "2.5D Isometric & 3D Modular Character Pipeline Specification" and asked for a grilling (2026-12-26). Round 1, asked "Accept my recommended answer to all four questions?": "Accept all four":
1. The spec standardises the 2.5D painted pipeline we have (slots, names, manifest). It does not replace the paintings with 3D and is not for another game.
2. Equipment is changed by him before release, as finished pictures; after that by the theme. Not by the host or players, not at random.
3. A new way may replace a painting only if it matches it side by side at podium size.
4. He keeps painting the other 19 of the 20 his way.
No building until the shared understanding is confirmed.

Round 2 (2026-12-26), his words: "Q5: d / Q6:a now, c later / Q7: b / Q8: b, but each char kept on default as now / Q9: don't stick seer_v002, it just sample". Read as:
5. All his slots can change; a change of clothes is a full new sheet for each outfit.
6. The Normal theme only for now; a new theme later may reuse the painted characters with other items. Christmas and Tết keep their pixel characters.
7. 8 directions, a camera of 35 to 45 degrees, and idle, walk, cast, hit and death besides standing, running and victory. Open: this meets the 24-degree road and the nine approved characters; asked in round 3.
8. Two shared bald base bodies, male and female. Every character keeps the look it has now as its default.
9. `seer_v002` was only an example, not a fixed name.

Round 3 (2026-12-26), his words: "10a / 11b but will design pilot with 20 roles, not at one time / 12b / 13a / 14 as your recommend". Read as:
10. New moves one at a time: idle at the start line first, then walk to the podium, then cast as a winner's pose. No hit, no death.
11. Every move in all 8 directions, painted in a pilot of 20 roles, spread over time.
12. The steeper camera (35 to 45 degrees): the road and the nine approved characters are painted again. Their designs stay; this replaces the present angle, not the look. The exact angle is open.
13. All default outfits first, then extra outfits for a few favourites.
14. The two base bodies are a painting guide only.

Round 4 (2026-12-26), his words: "15a / 16c / 17a / 18a / 19a / 20a". Read as:
15. The camera is 35 degrees, for every picture.
16. All 20 pilot characters are painted before the road.
17. The pilot: the nine approved roles, V003 to V012, and V020. One role is finished completely first: V002.
18. The 8 MB limit before a race stays; other moves load only when needed; a new total is set after the pilot is measured.
19. Today's version with nine characters at 24 degrees stays unchanged until the pilot passes; then everything is switched at once.
20. Names like `V002/default/run-e`; he approves each role once, as a whole, and sees each move when it is ready.

Asked "Is this summary what we agreed?" about `pipeline-summary.md`, Virgo answered: "Yes, that's right" (2026-12-26). The shared understanding is confirmed. It accepts no new Brief yet.

Asked "Accept the pilot plan, with SW, W and NW mirrored?", Virgo answered: "Accept the plan" (2026-12-26). It accepts the Brief of WI-20261226-01 version 1 with ADR-017 and extends his mirror rule to SW for the pilot. No game change, no merge.

Virgo sent "Modular character assembly pipeline - Seer (V002)" (`reference/sheets/V002-assembly.webp`: skeleton, two base bodies, hair and eyes, full equipment). Asked "What should I do with your assembly picture?" (use it as a guide, or build real layers), he answered: "Use it as a guide" (2026-12-26). The base bodies guide the painting of new outfits; the blink goes into idle and the glowing eyes into cast. The accepted plan is unchanged.

"redesign skeleton / then female and male" (2026-12-26): the pose doll is built again on a skeleton with the joints of his assembly picture, as a female and a male body in his proportions. Still a painting guide only.

"design base skeleton & rig" (2026-12-26, while the bodies were being made): the skeleton and its rig are the first deliverable, then the female and the male body.

Asked "Is this skeleton with both bodies right?" (`docs/delivery/WI-20261226-01/rig/base-skeleton.png`), Virgo answered: "Yes, use it" (2026-12-26). He had been told that it stays fixed from then on, because a change would mean new guides for every character. The skeleton is locked.

"improve the detail for: her own face, hair and hood, not the bald head from the guide; two empty fists, with no staff and no astrolabe; both feet visible, and no words or labels on the picture", then "not only Aura Seer, the design will apply for all roles" (2026-12-26). The guide body wears each role's own outline (`tools/art/pilot/roles.json`, `costumes.py`), and the three points stand in every text.

"I need the base skeleton & rig, modular base bodies exactly my image follow: 1. standard skeleton 2. swappable limbs 3. facial sockets 4. multi-slot equipment system" with the assembly picture again (2026-12-26). The bodies are rebuilt from his painting: outline and paint. The locked joints match his picture within 2 to 4%, so the skeleton stays.

"Change something": "2 almost ok; 4. the equipment doesn't fit with body, has a lot of blur" (2026-12-26, the modular board: limbs almost right; the equipment must fit and be sharp). The items are cut from the large equipped figure of V002-equipment.webp instead of its small icons.

"3. the hair doesn't fit the char" and "2. the hand and feed need more detail" (2026-12-26, same board). Body, hands, feet and hair now come from the large base figure of V002-equipment.webp.

"the blender doesn't like the natural char" (2026-12-26): the turnable 3D bodies do not look like his painting. Blender shows his painted parts on the skeleton instead.

"create full project on blender" (2026-12-26): one Blender project of the modular character, from his painted parts.

"fix all" (2026-12-26), to the list: 1 the man's shoulders, 2 his sharpness, 3 edges at hood, staff and astrolabe, 4 movements, 5 items with the real shoulder armour, bracers and leggings, 6 switches, camera and layout in Blender.

"research and design an evaluate scores, so that I can evaluate the design and loop until it works" (2026-12-26): a scorecard for the modular character, measured checks and his own scores, repeated until it passes.

"detail step by step and have observable to evaluate" (2026-12-26): each step of the scorecard has its own score and something he can see: a picture or a number.

"dive deep design body so that I can distinguish genders, and action in combat for later" (2026-12-26): the two base bodies must read as woman and man at once; combat actions are designed now and made later.

"loop until 100/100 for each sheets" (2026-12-26): every step of the scorecard to 100 measured. The pass marks stay as they are.

"research more if you missing the knowledge or doesn't enough information to design" and "the right hand action doesn't correct natural action" (2026-12-26): the staff hand must look natural in every action.

His scores, round 8 of the scorecard (2026-12-26, his own words):

1. Skeleton: 3/5 - Standard Action / RPG Characters (50–65 bones): adds twist bones (for smooth forearm and calf rotation), extra spine segments, toes, and basic finger joints (thumb + index + grouped middle/ring/pinky)
2. Base bodies: 4/5
3. Swappable limbs: 1/5 - 3D Modular Characters (Blender) need Socket / Rigid Attachment (10–16 socket points): empty socket/mount bones parented to main joints: socket_head / socket_face (helmets, masks), socket_shoulder_L / R (pauldrons), socket_hand_L / R (weapons, shields), socket_back (cloaks, wings, quivers), socket_pelvis (tails, belts, mount attachments) + etc; "you have a lot of blur or lost elements on the body"
4. Face and hair: 4/5 - Standard Action / Third-Person (15–30 blend shapes + 3 bones)
5. Equipment fit: 2/5 - "woman is ok, but the man has a lot of errors": eliminating clipping: body partitioning, shared skin weights (data transfer), handling different body shapes (morph / shrink-wrap)
6. Sharpness: 2/5 - "keep your 3D modular character and equipment looking sharp and crisp (without blurry textures, soft mushy edges, or pixelated seams) across both close-up and zoomed-out game cameras": edge sharpness (normals & bevels), texture sharpness (texel density), silhouette & stylized rim definition, engine rendering settings (preventing blur)
7. Clean edges: 3/5 - clean modular seams (where swappable limbs meet), clean hard edges & silhouettes (topology), clean texture & color boundaries (UVs), clean outlines (if using stylized / cel-shaded lines)
8. Movement: 3/5 - skeleton movement control points (+4 to 6 IK targets), core animation poses & weight shift (natural motion), in-engine movement blending (avoiding stiff transitions)
9. Woman or man: 4/5 - shared master skeleton (same bone count), body silhouette & equipment fit (mesh & shape keys), natural movement differences (animation offsets)
10. Combat poses: 3/5 - the 4-beat combat pose structure, core combat stances (by weapon archetype), making poses readable in action (especially chibi / isometric)
11. Game size: 5/5

Asked "2.5D or 3D" after his notes of round 8, he chose: "Real 3D, test one character" (2026-12-26): the Aura Seer as a true 3D model, turnable in all directions, with the things of his notes. He was told that it needs a 3D generator he switches on himself, that it may cost money, and that it will look less like his painting at first. This opens again what ADR-017 closed (OPT-2, 3D models rendered to pictures), as a test of one character.

"Stay with 2.5D" (2026-12-26), after the 3D generators had no key: the 3D test is closed; his scores of round 8 are worked off on the painted parts, lowest first.

"give me the full check list, I will paint the images" (2026-12-26): he paints the pictures the modular character needs.

He sent 26 of the 27 pictures of the checklist and 4 samples (2026-12-27): paint/from-virgo/V002_Aura_Seer ("V002 Aura Seer Design").

"has some problem", with red circles on the first look (2026-12-27): both hands of the Seer, the spear hand, the necks of both men, the wrist at the bracer.

### 27 December 2026: corrected picture

The marked picture came a second time with one more red circle, on the fighter's shield (no text). After our correction Virgo sent his own repainted picture of the three characters: "I fixed them, please view and learn from it". Kept as `docs/delivery/WI-20261226-01/paint/from-virgo/first-look-fixed-by-virgo.webp`; the rules drawn from it are in `docs/delivery/WI-20261226-01/modular/lessons-from-virgo.md`.

Then a large picture of the Aura Seer alone: "fix the handle of female" (read as: her hands and how they hold). Kept as `docs/delivery/WI-20261226-01/paint/from-virgo/seer-by-virgo.webp`.

Then a large picture of the ranger: "the jacket is incorrect at shoulder". Kept as `docs/delivery/WI-20261226-01/paint/from-virgo/ranger-by-virgo.webp`.

Then a large picture of the fighter: "I sent". Kept as `docs/delivery/WI-20261226-01/paint/from-virgo/fighter-by-virgo.webp`. He is about 5 heads tall there, the other two about 3; open question to Virgo.

"Yes, chibi, build them": the fighter keeps the shared chibi head and legs, and all three are built in Blender in the almost level view Virgo painted (27 December 2026).

While it was being built Virgo pasted advice on keeping equipment locked to 2.5D animation (slots and skins, draw-order keys, weighted cloth, foreshortening, weapon tilt, second hand on the weapon, socket data per frame). Applied for the one painted direction; smear frames and further directions are open.

### 27 December 2026: running frames, skeleton first, audit

- Sheet with 8 painted running frames for each of the three: "all action move is incorrect, but at now, please fix the running action with exactly 8 running frames which I paint". Kept as `docs/delivery/WI-20261226-01/paint/from-virgo/run-cycles-by-virgo.webp`.
- "dive deep learning and focus on hand and feed"; "remember at more points on skeleton"
- "always take observable all step we discuss and update the checklist, so that we will use this flow for the others roles"
- "you can create script to optimize your action"
- "2 stages: the standard skeleton and swappable limbs are very important before extend and improve next"
- A pasted audit order for rig, action and limb swap (findings with file and line, matrix of base, swapped, interrupted, flipped), three rules for rig and movement, and "Pair Code Review with a Snapshot Test". Done in `modular/rig-review.md`; the rules are in the README of `tools/art/modular`.

### 27 December 2026: change something, then 3D base

- "Change something". Stage 1, skeleton: "increase the bones and sockets amount, to make it smooths, the base skeleton move should the same for all, because I will re-use and apply for the rest 195 roles, Joints in wrong place, More points, Body proportions"
- Stage 2, limbs: "has a lot of game when swap actions, both arms are still too static, especially the fighter. make both arms swing forward and backward opposite to the legs for all 3 chars, keep the same equipment in each hand for all 8 frames, Seams at the joints, Smaller limb pieces, Hands and feet"
- Picture of a run with a glowing skeleton (`run-motion-example.webp`): "example only, don't change the design of existing chars"
- "should research documents and improve the rig review, I see has a lot of risk on your delivery"
- "all the weapon, dress is equipment, should fix with behavior of the the two hands, add more joint points on handle to handle them"
- "not only cut/ drag and drop as what you are doing"; "design via blender first"; "can base on 3D to improve the 2.75D Isometric"
- On the 3D base: "one male and one female", "standard skeleton", "without any equipment", "but the final result help to exactly what I provide you before", "after complete state 1 and 2, I want to view your design in 3D"
- Pictures kept in `docs/delivery/WI-20261226-01/paint/from-virgo/`: `base-body-skeleton.webp`, `base-body-concept-pack.webp`, `base-body-turnaround.webp` (8 directions, top and bottom)
- "Standard skeleton. Here is the combined master skeleton matrix": his tables, kept word for word as `tools/art/modular/standard_skeleton.csv` (100 bones to export, `cog_ctrl` as helper) and `standard_sockets.csv` (50 sockets). They replace the earlier bone names.
- On the 3D bodies (stage 1 and 2): "Change something". Skeleton: "review two hands,Joints in wrong place,Way it bends,Bones or sockets". Bodies: "Hands and feet,Face and ears,Body shape". Look: the turnaround sheet leads.
- "after done, add audit and review the result, I need it match 99%"
- "if you need any design, let me know I will paint to make you clear"
