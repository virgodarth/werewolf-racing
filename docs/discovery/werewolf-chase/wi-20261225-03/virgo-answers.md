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
