# Tết equipment compatibility matrix

This report shows which of the nine equipment slots each character has room for. The outfits were chosen from it, and `tet_matrix.py --assign` refuses an item in a blocked slot.

Written by `tools/art/tet_matrix.py` from the normal rigs. 195 roles, 60 with a slot judged by eye, 0 with a slot still to look at.

- **Free:** nothing of the character's own is in the way.
- **Adapted:** there is room, but only for an item changed to fit, such as cloth in place of a robe, or a parcel in the back hand.
- **Blocked:** a piece, prop, mount or feature of the character's own is there, so the slot stays empty.
- **Bone:** the moving part of the rig that carries the item. `_f` is the near side, `_b` the far side; `*` stands for both.

The table counts the characters in each state.

| Slot | Free | Adapted | Blocked | Bone |
|---|---|---|---|---|
| outfit | 106 | 89 | 0 | torso, arm_*, fore_*, thigh_*, shin_*, foot_*, hips (hem) |
| head | 81 | 31 | 83 | head |
| face | 115 | 0 | 80 | head |
| neck | 132 | 4 | 59 | torso |
| back | 102 | 62 | 31 | torso |
| waist | 168 | 27 | 0 | hips |
| wrist | 178 | 0 | 17 | fore_f |
| hand | 61 | 132 | 2 | fore_f |
| pet | 128 | 47 | 20 | root |

## Judged by eye

The tool decides from the rig and its description. Where that was too thin, or wrong, the art agent judged the slot by eye instead: 60 characters, 74 slots, all from the `judged` list in `art/themes/tet/outfits.json`.

The Brief speaks of 52 open cases. It did not count the 8 characters already judged in the pilot: I131, I133, I145, I167, N187, V001, V053, W081. 52 + 8 = 60.

| Role | Slot | State | Reason, and what the tool had said |
|---|---|---|---|
| I131 Vampire Lord | neck | blocked | the high stiff collar is his silhouette (by eye; the rule said free) |
| I133 Vampire Queen | head | adapted | the tiara is hers; the mấn goes behind it (by eye; the rule said blocked) |
| I134 Blood Knight | head | blocked | the horned helm (by eye; the rule said blocked) |
| I134 Blood Knight | neck | free | no cape or gorget is drawn below the helm (by eye; the rule said blocked) |
| I138 Crimson Priest | head | blocked | the hood (by eye; the rule said blocked) |
| I138 Crimson Priest | neck | blocked | the hood closes at the throat (by eye; the rule said blocked) |
| I141 Cult Leader | neck | blocked | the sunburst medallion is his badge (by eye; the rule said blocked) |
| I143 Cult Acolyte | head | blocked | the hood is up (by eye; the rule said blocked) |
| I143 Cult Acolyte | neck | blocked | the hood closes at the throat (by eye; the rule said blocked) |
| I145 Demon | head | blocked | both curled horns must show (by eye; the rule said blocked) |
| I145 Demon | face | blocked | the yellow eyes are the identity (by eye; the rule said free) |
| I148 Necromancer | head | free | bald, and the description says no hood (by eye; the rule said blocked) |
| I148 Necromancer | neck | blocked | the bone necklace is his (by eye; the rule said blocked) |
| I149 Shadow King | head | blocked | the spiked crown (by eye; the rule said blocked) |
| I149 Shadow King | neck | free | no hood is drawn; the robe leaves the collar line bare (by eye; the rule said blocked) |
| I153 Nostradamus | neck | blocked | the fur collar and the beard (by eye; the rule said blocked) |
| I154 Assassin | neck | blocked | the face scarf falls to the throat (by eye; the rule said blocked) |
| I156 Jester | head | blocked | the three-pointed cap (by eye; the rule said blocked) |
| I157 Survivor | head | blocked | the bandage round the forehead (by eye; the rule said blocked) |
| I163 Leprechaun | neck | blocked | the orange beard covers it (by eye; the rule said blocked) |
| I167 Phantom | outfit | adapted | a tunic outline of its own under the chin of the sheet (by eye; the rule said adapted) |
| N173 Drunk | outfit | adapted | the round belly: cloned from his own torso, hem as wide as the belly (by eye; the rule said adapted) |
| N175 The Thing | outfit | adapted | the hood is the body: the garment starts under its rim (by eye; the rule said adapted) |
| N187 The Wanderer | outfit | adapted | cloned from the poncho, so it stays wide (by eye; the rule said adapted) |
| N189 The Arbiter | head | blocked | the referee's cap (by eye; the rule said blocked) |
| N193 The Oathkeeper | neck | free | no cape; the tabard leaves the collar line bare (by eye; the rule said blocked) |
| N195 The Grand Trickster | neck | free | no cape; the tailcoat leaves the collar line bare (by eye; the rule said blocked) |
| V001 Seer | head | adapted | the scarf is her signature; only its back edge takes a pin (by eye; the rule said blocked) |
| V001 Seer | neck | adapted | the scarf is on the head, the front of the neck is bare (by eye; the rule said blocked) |
| V004 Oracle | head | blocked | hood and blindfold (by eye; the rule said blocked) |
| V004 Oracle | neck | blocked | the hood closes at the throat (by eye; the rule said blocked) |
| V007 Archivist | neck | free | no beard; the cardigan leaves the collar line bare (by eye; the rule said blocked) |
| V013 Cartographer | head | blocked | the goggles on the forehead (by eye; the rule said blocked) |
| V014 Truthkeeper | neck | blocked | the judge's white collar (by eye; the rule said blocked) |
| V016 Bodyguard | neck | adapted | the beard is short; a low collar fits below it (by eye; the rule said blocked) |
| V017 Priest | neck | blocked | white collar and sun pendant (by eye; the rule said blocked) |
| V019 Herbalist | head | blocked | the flower crown (by eye; the rule said blocked) |
| V021 Shieldbearer | neck | free | no cape; the armour leaves the collar line bare (by eye; the rule said blocked) |
| V023 Plague Doctor | head | adapted | a low piece above the goggle strap (by eye; the rule said blocked) |
| V024 Sentinel | neck | blocked | the mail hood covers it (by eye; the rule said blocked) |
| V026 Alchemist | head | blocked | the goggles on the forehead (by eye; the rule said blocked) |
| V031 Mayor | neck | blocked | the chain of office (by eye; the rule said blocked) |
| V034 Magistrate | neck | blocked | the white collar band (by eye; the rule said blocked) |
| V038 Rebel | head | blocked | the red bandana (by eye; the rule said blocked) |
| V039 Bailiff | head | blocked | the peaked cap (by eye; the rule said blocked) |
| V042 Advocate | neck | blocked | the white collar tabs (by eye; the rule said blocked) |
| V046 Hunter | head | blocked | the fur cap (by eye; the rule said blocked) |
| V052 Martyr | neck | blocked | the sun pendant (by eye; the rule said blocked) |
| V053 Old Hag | neck | blocked | the shawl is her signature (by eye; the rule said blocked) |
| V056 Blacksmith | neck | blocked | the dark beard covers it (by eye; the rule said blocked) |
| V061 Baker | head | blocked | the baker's tall hat (by eye; the rule said blocked) |
| V071 Locksmith's Daughter | neck | blocked | the brass key on its cord (by eye; the rule said blocked) |
| V074 Storyteller | neck | blocked | the long beard covers it (by eye; the rule said blocked) |
| W076 Alpha Wolf | outfit | adapted | deep chest: cloned from it, hem as wide (by eye; the rule said adapted) |
| W078 Dire Wolf | outfit | adapted | the bulkiest wolf: cloned from its own barrel chest (by eye; the rule said adapted) |
| W079 Blood Alpha | outfit | adapted | deep chest: cloned from it, hem as wide (by eye; the rule said adapted) |
| W079 Blood Alpha | neck | blocked | the fang necklace (by eye; the rule said blocked) |
| W081 Shadow Alpha | outfit | adapted | upper body only shows on the mount (by eye; the rule said adapted) |
| W081 Shadow Alpha | head | blocked | the hood with its ear is the silhouette (by eye; the rule said blocked) |
| W081 Shadow Alpha | neck | adapted | the cloak's hood stays; shoulder pieces hang on the arms, not on the neck (by eye; the rule said blocked) |
| W081 Shadow Alpha | back | adapted | a ribbon behind the cloak, the cloak itself unchanged (by eye; the rule said blocked) |
| W082 War Chief | head | blocked | the horned bone helm (by eye; the rule said blocked) |
| W090 Execution Wolf | outfit | adapted | deep chest: cloned from it, hem as wide (by eye; the rule said adapted) |
| W090 Execution Wolf | neck | blocked | the executioner's hood ends there (by eye; the rule said blocked) |
| W091 Ambush Wolf | neck | blocked | the hood of leaves ends there (by eye; the rule said blocked) |
| W092 Bone Crusher | outfit | adapted | very broad: cloned from its own chest (by eye; the rule said adapted) |
| W095 Siege Wolf | outfit | adapted | heavy body: cloned from its own chest, under the harness's ram (by eye; the rule said adapted) |
| W096 Sorcerer | head | adapted | no hat; a brow piece ahead of the ears only (by eye; the rule said blocked) |
| W115 Moonbound Wolf | neck | adapted | the moon chain crosses the chest; only a plain collar above it (by eye; the rule said blocked) |
| W120 Pack Seer | head | blocked | the glowing mark on the forehead (by eye; the rule said blocked) |
| W120 Pack Seer | neck | blocked | the beaded necklace (by eye; the rule said blocked) |
| W125 Wolf Alchemist | head | blocked | the goggles sit on the brow (by eye; the rule said blocked) |
| W128 Wolf Berserker | outfit | adapted | huge chest: cloned from it, hem as wide (by eye; the rule said adapted) |
| W130 Wolf Assassin | head | blocked | the red headband (by eye; the rule said blocked) |

## All characters

**(eye)** marks a slot judged by eye; its reason is in the table above.

| Role | outfit | head | face | neck | back | waist | wrist | hand | pet |
|---|---|---|---|---|---|---|---|---|---|
| I131 Vampire Lord | adapted | free | free | blocked (eye) | adapted | free | free | adapted | blocked |
| I132 Vampire | adapted | free | free | free | free | free | free | adapted | free |
| I133 Vampire Queen | adapted | adapted (eye) | free | free | adapted | free | free | adapted | blocked |
| I134 Blood Knight | free | blocked (eye) | free | free (eye) | free | free | free | adapted | free |
| I135 Nosferatu | adapted | free | free | free | free | free | blocked | adapted | free |
| I136 Blood Seer | adapted | free | blocked | free | free | adapted | free | adapted | free |
| I137 Night Bride | adapted | blocked | free | blocked | adapted | free | free | adapted | free |
| I138 Crimson Priest | adapted | blocked (eye) | free | blocked (eye) | free | free | free | adapted | free |
| I139 Daywalker | adapted | blocked | blocked | free | free | free | free | adapted | free |
| I140 Blood Collector | free | free | free | free | free | adapted | free | adapted | free |
| I141 Cult Leader | adapted | free | free | blocked (eye) | free | free | free | adapted | blocked |
| I142 High Priestess | adapted | free | free | free | adapted | free | free | adapted | blocked |
| I143 Cult Acolyte | adapted | blocked (eye) | free | blocked (eye) | free | adapted | free | adapted | free |
| I144 Plague Lord | adapted | blocked | blocked | free | free | free | free | adapted | blocked |
| I145 Demon | free | blocked (eye) | blocked (eye) | free | adapted | free | free | adapted | free |
| I146 Banshee | adapted | free | free | free | adapted | free | free | free | free |
| I147 Revenant | adapted | blocked | free | blocked | free | free | blocked | adapted | free |
| I148 Necromancer | adapted | free (eye) | free | blocked (eye) | free | free | free | adapted | free |
| I149 Shadow King | adapted | blocked (eye) | blocked | free (eye) | free | free | free | adapted | blocked |
| I150 Soul Collector | adapted | blocked | free | free | free | free | free | adapted | free |
| I151 Tanner | free | free | free | free | free | adapted | free | adapted | free |
| I152 Hoodlum | free | blocked | free | blocked | free | free | blocked | adapted | free |
| I153 Nostradamus | adapted | blocked | free | blocked (eye) | free | free | free | adapted | free |
| I154 Assassin | free | blocked | blocked | blocked (eye) | adapted | free | free | blocked | free |
| I155 Gambler | free | blocked | free | free | free | free | free | adapted | free |
| I156 Jester | free | blocked (eye) | free | free | free | free | free | free | free |
| I157 Survivor | free | blocked (eye) | free | free | blocked | free | free | free | free |
| I158 Collector | adapted | free | blocked | free | blocked | free | free | adapted | free |
| I159 Rival | free | free | free | free | free | free | free | adapted | free |
| I160 Martyr of Chaos | adapted | free | free | free | free | free | free | adapted | free |
| I161 Chupacabra | free | free | free | free | blocked | free | free | free | adapted |
| I162 Sasquatch | free | free | free | free | free | free | free | free | free |
| I163 Leprechaun | free | blocked | free | blocked (eye) | free | free | free | adapted | free |
| I164 Bogeyman | adapted | blocked | free | free | blocked | free | free | free | free |
| I165 Doppelgänger | free | free | free | free | free | free | free | adapted | free |
| I166 Plague Carrier | free | free | blocked | free | free | free | free | adapted | blocked |
| I167 Phantom | adapted (eye) | free | blocked | free | free | free | free | free | free |
| I168 Chaos Weaver | adapted | free | free | free | adapted | free | free | adapted | free |
| I169 Collector of Names | free | free | free | free | free | free | free | adapted | free |
| I170 The Nameless | adapted | blocked | blocked | blocked | free | free | free | free | free |
| N171 Cursed Villager | free | blocked | free | free | free | free | free | adapted | free |
| N172 Wild Child | free | blocked | free | blocked | free | adapted | free | adapted | free |
| N173 Drunk | adapted (eye) | blocked | free | free | free | free | free | adapted | free |
| N174 Lycan | free | blocked | free | blocked | blocked | free | free | adapted | free |
| N175 The Thing | adapted (eye) | blocked | blocked | blocked | free | free | free | free | free |
| N176 Mirror Soul | free | free | free | free | blocked | free | free | adapted | free |
| N177 Shifting Child | free | free | blocked | blocked | blocked | free | free | adapted | free |
| N178 Broken Crown | free | blocked | free | free | free | free | free | adapted | blocked |
| N179 The Witness | adapted | free | free | free | free | adapted | free | adapted | free |
| N180 Moon Oracle | adapted | free | free | free | adapted | free | free | adapted | blocked |
| N181 False Martyr | adapted | blocked | blocked | free | blocked | free | free | free | free |
| N182 Doppel Shade | free | blocked | blocked | free | free | free | free | free | free |
| N183 The Forgotten | free | blocked | blocked | free | free | free | free | adapted | free |
| N184 Soulbound | free | free | free | free | free | free | blocked | free | free |
| N185 The Herald | free | blocked | free | blocked | blocked | free | free | adapted | free |
| N186 Moon Child | free | free | free | free | free | free | free | adapted | free |
| N187 The Wanderer | adapted (eye) | blocked | free | free | blocked | free | free | adapted | free |
| N188 The Mimic | free | free | blocked | free | free | free | free | adapted | free |
| N189 The Arbiter | free | blocked (eye) | free | free | free | free | free | adapted | free |
| N190 The Gambit | free | free | free | blocked | blocked | free | free | adapted | free |
| N191 The Sealed One | adapted | free | free | free | free | free | blocked | free | free |
| N192 The Time Weaver | adapted | free | free | free | adapted | free | free | adapted | free |
| N193 The Oathkeeper | free | free | free | free (eye) | free | free | free | adapted | free |
| N194 The Void Walker | free | free | blocked | free | free | free | free | free | free |
| N195 The Grand Trickster | adapted | blocked | free | free (eye) | free | free | blocked | adapted | free |
| V001 Seer | adapted | adapted (eye) | free | adapted (eye) | adapted | adapted | blocked | adapted | adapted |
| V002 Aura Seer | adapted | free | free | free | blocked | free | free | adapted | free |
| V003 Apprentice Seer | free | free | free | blocked | blocked | free | free | adapted | free |
| V004 Oracle | adapted | blocked (eye) | blocked | blocked (eye) | adapted | free | free | adapted | blocked |
| V005 Detective | adapted | blocked | free | free | free | free | free | adapted | free |
| V006 Investigator | free | free | blocked | free | adapted | free | free | adapted | free |
| V007 Archivist | free | free | blocked | free (eye) | free | free | free | adapted | free |
| V008 Watcher | adapted | blocked | free | free | free | free | free | adapted | free |
| V009 Tracker | free | blocked | free | free | free | adapted | free | adapted | free |
| V010 Medium | adapted | blocked | free | blocked | free | free | blocked | adapted | free |
| V011 Dream Reader | adapted | blocked | free | free | free | free | free | adapted | free |
| V012 Bloodhound | free | free | free | free | free | free | free | adapted | free |
| V013 Cartographer | free | blocked (eye) | blocked | free | free | free | free | adapted | free |
| V014 Truthkeeper | adapted | free | blocked | blocked (eye) | free | free | free | adapted | free |
| V015 Census Keeper | free | blocked | free | free | free | free | free | adapted | free |
| V016 Bodyguard | free | free | free | adapted (eye) | free | free | blocked | adapted | free |
| V017 Priest | adapted | free | free | blocked (eye) | free | free | free | adapted | blocked |
| V018 Witch | adapted | blocked | free | free | adapted | free | free | blocked | free |
| V019 Herbalist | adapted | blocked (eye) | free | free | free | adapted | free | adapted | free |
| V020 Guardian Angel | free | blocked | free | free | blocked | free | free | adapted | free |
| V021 Shieldbearer | free | free | free | free (eye) | blocked | free | free | adapted | free |
| V022 Medic | free | free | free | free | blocked | free | free | adapted | free |
| V023 Plague Doctor | adapted | adapted (eye) | blocked | free | free | free | free | adapted | free |
| V024 Sentinel | free | blocked | free | blocked (eye) | free | free | free | adapted | free |
| V025 Lifebinder | adapted | free | free | free | adapted | free | free | free | free |
| V026 Alchemist | free | blocked (eye) | blocked | free | free | adapted | free | adapted | free |
| V027 Purifier | adapted | free | free | free | free | adapted | free | adapted | free |
| V028 Ward Keeper | free | free | free | blocked | blocked | free | free | free | free |
| V029 Phoenix Keeper | free | free | free | free | blocked | free | free | free | blocked |
| V030 Sanctuary Keeper | adapted | free | free | blocked | blocked | free | free | adapted | free |
| V031 Mayor | adapted | free | free | blocked (eye) | free | adapted | free | free | free |
| V032 Prince | free | blocked | free | blocked | blocked | free | free | free | free |
| V033 Pacifist | free | free | free | free | free | free | free | adapted | blocked |
| V034 Magistrate | adapted | blocked | free | blocked (eye) | free | free | free | adapted | free |
| V035 Judge | adapted | blocked | free | free | free | free | free | adapted | free |
| V036 Orator | adapted | blocked | free | free | free | free | free | adapted | free |
| V037 Silencer | adapted | blocked | free | blocked | free | free | free | adapted | free |
| V038 Rebel | free | blocked (eye) | free | free | free | free | free | adapted | free |
| V039 Bailiff | free | blocked (eye) | free | free | free | free | free | adapted | free |
| V040 Town Crier | adapted | blocked | free | blocked | blocked | free | free | adapted | free |
| V041 Senator | adapted | free | free | blocked | free | free | free | adapted | free |
| V042 Advocate | adapted | free | free | blocked (eye) | free | free | free | adapted | free |
| V043 Sheriff | free | blocked | free | free | free | adapted | free | free | free |
| V044 Elector | adapted | free | free | free | adapted | free | free | adapted | free |
| V045 Executioner | free | free | blocked | free | free | adapted | free | free | free |
| V046 Hunter | free | blocked (eye) | free | free | free | free | free | adapted | free |
| V047 Tough Guy | free | free | free | free | free | free | blocked | free | free |
| V048 Insomniac | free | free | free | free | free | free | free | adapted | free |
| V049 Mason | free | free | free | free | free | adapted | free | adapted | free |
| V050 Little Girl | adapted | free | free | free | adapted | free | free | adapted | free |
| V051 Ghost | free | free | free | free | free | free | free | adapted | free |
| V052 Martyr | adapted | free | free | blocked (eye) | free | free | free | adapted | free |
| V053 Old Hag | adapted | free | free | blocked (eye) | free | free | free | adapted | free |
| V054 Cupid | free | free | free | free | free | free | free | adapted | free |
| V055 Fortune Teller | adapted | blocked | free | blocked | free | free | free | adapted | free |
| V056 Blacksmith | free | free | free | blocked (eye) | free | adapted | free | adapted | free |
| V057 Locksmith | free | free | free | free | free | free | free | adapted | free |
| V058 Bell Keeper | free | free | free | blocked | blocked | free | free | free | free |
| V059 Timekeeper | adapted | free | free | free | free | free | free | adapted | free |
| V060 Alibi Maker | adapted | free | blocked | free | free | free | free | adapted | free |
| V061 Baker | free | blocked (eye) | free | free | free | adapted | free | adapted | free |
| V062 Innkeeper | adapted | free | free | free | free | adapted | free | adapted | free |
| V063 Gravekeeper | adapted | free | free | free | free | free | free | free | free |
| V064 Librarian | adapted | free | blocked | free | free | free | free | adapted | free |
| V065 Blacksmith Apprentice | free | free | free | free | free | adapted | free | adapted | free |
| V066 Falconer | free | free | free | free | free | free | blocked | adapted | blocked |
| V067 Falcon | free | free | free | free | adapted | free | free | free | free |
| V068 Astronomer | adapted | free | free | free | free | free | free | adapted | free |
| V069 Gardener | free | blocked | free | free | free | free | free | adapted | free |
| V070 Clockmaker | free | free | blocked | free | free | free | free | adapted | free |
| V071 Locksmith's Daughter | adapted | free | free | blocked (eye) | adapted | free | free | free | free |
| V072 Pilgrim | adapted | blocked | free | free | free | free | free | free | free |
| V073 Relic Keeper | adapted | free | free | free | free | free | free | adapted | free |
| V074 Storyteller | adapted | blocked | free | blocked (eye) | free | free | free | adapted | free |
| V075 Last Survivor | free | free | free | free | free | free | blocked | free | free |
| W076 Alpha Wolf | adapted (eye) | free | free | free | adapted | adapted | free | free | adapted |
| W077 White Wolf | free | free | free | blocked | adapted | free | free | free | adapted |
| W078 Dire Wolf | adapted (eye) | adapted | blocked | blocked | adapted | free | free | free | adapted |
| W079 Blood Alpha | adapted (eye) | free | blocked | blocked (eye) | adapted | free | blocked | free | blocked |
| W080 Elder Wolf | free | adapted | blocked | blocked | blocked | free | free | adapted | adapted |
| W081 Shadow Alpha | adapted (eye) | blocked (eye) | blocked | adapted (eye) | adapted (eye) | free | free | free | blocked |
| W082 War Chief | adapted | blocked (eye) | blocked | free | adapted | adapted | free | adapted | blocked |
| W083 Iron Wolf | free | blocked | blocked | free | adapted | free | free | free | adapted |
| W084 Moon King | free | blocked | blocked | blocked | blocked | free | free | adapted | blocked |
| W085 Pack Regent | adapted | adapted | blocked | free | free | free | free | adapted | blocked |
| W086 Wolf | free | adapted | blocked | free | adapted | adapted | free | free | adapted |
| W087 Wolf Cub | free | free | free | free | adapted | free | free | adapted | free |
| W088 Big Bad Wolf | adapted | blocked | blocked | free | adapted | free | free | free | adapted |
| W089 Rabid Wolf | free | adapted | blocked | free | adapted | free | free | free | adapted |
| W090 Execution Wolf | adapted (eye) | blocked | blocked | blocked (eye) | adapted | adapted | free | adapted | adapted |
| W091 Ambush Wolf | free | blocked | blocked | blocked (eye) | adapted | free | free | free | adapted |
| W092 Bone Crusher | adapted (eye) | adapted | blocked | free | adapted | free | blocked | adapted | adapted |
| W093 Night Stalker | free | blocked | blocked | blocked | adapted | free | free | free | adapted |
| W094 Blood Hunter | adapted | adapted | blocked | blocked | adapted | free | free | adapted | adapted |
| W095 Siege Wolf | adapted (eye) | blocked | blocked | free | blocked | free | free | free | adapted |
| W096 Sorcerer | adapted | adapted (eye) | blocked | free | free | free | free | adapted | free |
| W097 Minion | free | blocked | blocked | free | free | free | free | adapted | free |
| W098 Black Wolf | free | adapted | blocked | blocked | blocked | free | free | free | adapted |
| W099 Masked Wolf | free | adapted | blocked | free | adapted | free | free | free | adapted |
| W100 Mimic Wolf | free | adapted | blocked | free | adapted | free | free | free | adapted |
| W101 Whisper Wolf | free | blocked | blocked | blocked | adapted | free | free | adapted | adapted |
| W102 False Seer | adapted | blocked | blocked | blocked | adapted | free | free | adapted | adapted |
| W103 Dream Wolf | free | blocked | blocked | free | adapted | free | free | free | adapted |
| W104 Veil Wolf | free | blocked | blocked | blocked | adapted | free | free | free | adapted |
| W105 Spy Wolf | adapted | blocked | blocked | blocked | adapted | free | free | free | adapted |
| W106 Cursed Wolf | free | adapted | blocked | blocked | adapted | free | blocked | adapted | adapted |
| W107 Wild Wolf | free | blocked | blocked | free | adapted | free | free | free | adapted |
| W108 Shapeshifter Wolf | free | adapted | blocked | blocked | blocked | free | free | adapted | adapted |
| W109 Moon Cursed | free | blocked | blocked | free | adapted | free | free | free | adapted |
| W110 Feral Wolf | free | adapted | blocked | blocked | adapted | free | blocked | free | adapted |
| W111 Frost Wolf | free | adapted | blocked | free | blocked | free | free | free | adapted |
| W112 Ash Wolf | free | adapted | blocked | free | adapted | free | free | free | adapted |
| W113 Thorn Wolf | free | adapted | blocked | free | adapted | free | blocked | free | adapted |
| W114 Hollow Wolf | free | adapted | blocked | free | adapted | free | free | free | free |
| W115 Moonbound Wolf | free | adapted | blocked | adapted (eye) | adapted | adapted | free | free | adapted |
| W116 Lone Wolf | free | adapted | blocked | blocked | blocked | free | free | free | adapted |
| W117 Fruit Brute | free | blocked | blocked | free | adapted | free | free | adapted | adapted |
| W118 Pack Healer | free | adapted | blocked | free | blocked | adapted | free | free | adapted |
| W119 Pack Guardian | free | adapted | blocked | free | blocked | free | free | free | adapted |
| W120 Pack Seer | free | blocked (eye) | blocked | blocked (eye) | adapted | free | free | free | adapted |
| W121 Wolf Tactician | adapted | adapted | blocked | free | adapted | free | free | adapted | adapted |
| W122 Wolf Messenger | free | blocked | blocked | free | adapted | free | free | free | adapted |
| W123 Wolf Trapper | free | adapted | blocked | free | adapted | adapted | free | free | adapted |
| W124 Wolf Necromancer | adapted | adapted | blocked | free | adapted | free | free | adapted | adapted |
| W125 Wolf Alchemist | free | blocked (eye) | blocked | free | adapted | adapted | free | adapted | adapted |
| W126 Wolf Puppeteer | free | adapted | blocked | free | adapted | free | free | adapted | blocked |
| W127 Wolf Illusionist | adapted | adapted | blocked | free | adapted | free | free | adapted | adapted |
| W128 Wolf Berserker | adapted (eye) | blocked | blocked | free | adapted | free | free | free | adapted |
| W129 Wolf Prophet | free | adapted | blocked | free | adapted | free | free | adapted | adapted |
| W130 Wolf Assassin | free | blocked (eye) | blocked | free | adapted | free | free | adapted | adapted |
