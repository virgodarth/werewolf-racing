# Closing report: Christmas concept sheets

**Work item:** WI-20261221-02 · **Date:** 2026-12-22 · **For:** Virgo · **Reply wanted:** none

**Outcome:** 75 roles have a Christmas concept sheet you approved. The other 120 were not made, by your decision: "no need full 195 suite, can up to 50 suite is ok", then "Yes, stop at 75".

**Where they are:** `art/concept-sheets/<id>/sheet.webp`, one per role, with a `provenance.json` beside it that records how it was made. Together the 75 pictures take 26.2 MB. They are committed on `main` as 052418f, not pushed.

**The game is unchanged:** nothing under `src/` or `public/` changed, and the game never loads these sheets.

**Not proven:**
- The front and back views are the image model's invention. The sprites show only a side view, so nothing can confirm them.
- No sheet was compared with the publisher's art, because we hold none. We recognised no copy of a published card or character. Two approved sheets have a general likeness, as the batch 1 report told you: Nosferatu (I135) recalls the classic film vampire, and The Thing (N175), a dark hooded face with glowing yellow eyes, is a common design in games and films. Look at both again before you use them in public.
- Sampled skin, fur or hair differs a little from the sprite on many sheets, and clearly on a few. The batch reports list them.

**Closed on 2026-12-22:** code review, test run and art guide are done, and you closed the launch checklist ("Yes, close it").

## Gates and calls

| Gate | Your words | Approved | Calls | Pictures | Failed |
|---|---|---|---|---|---|
| Pilot | "Approve all four" | 4 | 10 | 10 | 0 |
| Batch 1 | "Approve, redo N171" | 20 | 34 | 34 | 0 |
| Batch 2 | "Approve all 26" | 26 | 53 | 52 | 1, at the quota limit |
| Batch 3 | "Approve, older V015" | 25 | 54 | 49 | 5, TOOL_UNAVAILABLE |
| Batch 4 | "Yes, stop at 75" | 0 | 6 | 3 | 3, RATE_LIMIT |
| **Total** | | **75** | **157** | **148** | **9** |

- Every call went through your Codex sign-in. The recorded cost is $0.
- **The time target of 8 minutes a role was missed on batches 1 and 2.** Counted from a role's first call to its last, the averages are 8.3 for batch 1, 9.7 for batch 2 and 7.7 for batch 3, without the quota and tool stops. With the stops, batch 2 is 59.9 and batch 3 is 18.4. No sheet is affected.
- Cursed Villager (N171) was sent back at gate 1 and approved at gate 2. Its first 3 calls count in batch 1 and its last 3 in batch 2.

## The 75 approved roles

**Village (19):** Seer (V001), Aura Seer (V002), Apprentice Seer (V003), Oracle (V004), Detective (V005), Investigator (V006), Archivist (V007), Watcher (V008), Tracker (V009), Medium (V010), Dream Reader (V011), Bloodhound (V012), Cartographer (V013), Truthkeeper (V014), Census Keeper (V015), Bodyguard (V016), Priest (V017), Witch (V018), Herbalist (V019).

**Werewolf (19):** Alpha Wolf (W076), White Wolf (W077), Dire Wolf (W078), Blood Alpha (W079), Elder Wolf (W080), Shadow Alpha (W081), War Chief (W082), Iron Wolf (W083), Moon King (W084), Pack Regent (W085), Wolf (W086), Wolf Cub (W087), Big Bad Wolf (W088), Rabid Wolf (W089), Execution Wolf (W090), Ambush Wolf (W091), Bone Crusher (W092), Night Stalker (W093), Blood Hunter (W094).

**Independent (19):** Vampire Lord (I131), Vampire (I132), Vampire Queen (I133), Blood Knight (I134), Nosferatu (I135), Blood Seer (I136), Night Bride (I137), Crimson Priest (I138), Daywalker (I139), Blood Collector (I140), Cult Leader (I141), High Priestess (I142), Cult Acolyte (I143), Plague Lord (I144), Demon (I145), Banshee (I146), Revenant (I147), Necromancer (I148), Shadow King (I149).

**Special (18):** Cursed Villager (N171), Wild Child (N172), Drunk (N173), Lycan (N174), The Thing (N175), Mirror Soul (N176), Shifting Child (N177), Broken Crown (N178), The Witness (N179), Moon Oracle (N180), False Martyr (N181), Doppel Shade (N182), The Forgotten (N183), Soulbound (N184), The Herald (N185), Moon Child (N186), The Wanderer (N187), The Mimic (N188).

## The 120 roles not made

**Village (56):** Guardian Angel (V020), Shieldbearer (V021), Medic (V022), Plague Doctor (V023), Sentinel (V024), Lifebinder (V025), Alchemist (V026), Purifier (V027), Ward Keeper (V028), Phoenix Keeper (V029), Sanctuary Keeper (V030), Mayor (V031), Prince (V032), Pacifist (V033), Magistrate (V034), Judge (V035), Orator (V036), Silencer (V037), Rebel (V038), Bailiff (V039), Town Crier (V040), Senator (V041), Advocate (V042), Sheriff (V043), Elector (V044), Executioner (V045), Hunter (V046), Tough Guy (V047), Insomniac (V048), Mason (V049), Little Girl (V050), Ghost (V051), Martyr (V052), Old Hag (V053), Cupid (V054), Fortune Teller (V055), Blacksmith (V056), Locksmith (V057), Bell Keeper (V058), Timekeeper (V059), Alibi Maker (V060), Baker (V061), Innkeeper (V062), Gravekeeper (V063), Librarian (V064), Blacksmith Apprentice (V065), Falconer (V066), Falcon (V067), Astronomer (V068), Gardener (V069), Clockmaker (V070), Locksmith's Daughter (V071), Pilgrim (V072), Relic Keeper (V073), Storyteller (V074), Last Survivor (V075).

**Werewolf (36):** Siege Wolf (W095), Sorcerer (W096), Minion (W097), Black Wolf (W098), Masked Wolf (W099), Mimic Wolf (W100), Whisper Wolf (W101), False Seer (W102), Dream Wolf (W103), Veil Wolf (W104), Spy Wolf (W105), Cursed Wolf (W106), Wild Wolf (W107), Shapeshifter Wolf (W108), Moon Cursed (W109), Feral Wolf (W110), Frost Wolf (W111), Ash Wolf (W112), Thorn Wolf (W113), Hollow Wolf (W114), Moonbound Wolf (W115), Lone Wolf (W116), Fruit Brute (W117), Pack Healer (W118), Pack Guardian (W119), Pack Seer (W120), Wolf Tactician (W121), Wolf Messenger (W122), Wolf Trapper (W123), Wolf Necromancer (W124), Wolf Alchemist (W125), Wolf Puppeteer (W126), Wolf Illusionist (W127), Wolf Berserker (W128), Wolf Prophet (W129), Wolf Assassin (W130).

**Independent (21):** Soul Collector (I150), Tanner (I151), Hoodlum (I152), Nostradamus (I153), Assassin (I154), Gambler (I155), Jester (I156), Survivor (I157), Collector (I158), Rival (I159), Martyr of Chaos (I160), Chupacabra (I161), Sasquatch (I162), Leprechaun (I163), Bogeyman (I164), Doppelgänger (I165), Plague Carrier (I166), Phantom (I167), Chaos Weaver (I168), Collector of Names (I169), The Nameless (I170).

**Special (7):** The Arbiter (N189), The Gambit (N190), The Sealed One (N191), The Time Weaver (N192), The Oathkeeper (N193), The Void Walker (N194), The Grand Trickster (N195).

Three of these were drawn before you stopped the work: The Arbiter (N189), Guardian Angel (V020) and Soul Collector (I150). You have not approved them, so they are not shipped. The pictures are in `art/work/concept-sheets/<id>/p1-t1/`, a folder git ignores.

## Known flaws in the approved sheets

- **Misspelled heading:** Cursed Villager (N171) says "Lower body & foutwear". You approved it with that named.
- **Callout arrow on the wrong part or panel**, as each report counts it:

| Report | Sheets with a wrong arrow |
|---|---|
| Pilot | 3 of 4 |
| Batch 1 | 13 of 21, including the N171 sheet you sent back |
| Batch 2 | 16 of 26, including the new N171 sheet |
| Batch 3 | 16 of 25 |

- **No arrows to the figures:** Shadow Alpha (W081), Dream Reader (V011) and The Mimic (N188).
- **Block copied from the sprite:** Census Keeper (V015), the older take you chose, has a red bar on the shirt. The Thing (N175) has hard square eyes.

The rest, role by role: [pilot](../pilot/pilot-report.md), [batch 1](batch-1-report.md), [batch 2](batch-2-report.md), [batch 3](batch-3-report.md).

## Not checked

- The swatch colours were not measured. Only their printed names and codes were read.
- The cause of the five TOOL_UNAVAILABLE failures is not known.
- When the Codex quota resets is not known.

## To draw more roles later

1. You ask for it and name the roles or the number.
2. The Solution Brief gets a new version, which you accept.
3. The new sheets go through a board and your answer, recorded as a new entry in `art/concept-sheets/gates.json`.

The prompt wording prepared for batch 4 is saved in [batch-4-wording.md](batch-4-wording.md). Three of those roles have used one call with a picture and three have used one failed call; each role is allowed 6.
