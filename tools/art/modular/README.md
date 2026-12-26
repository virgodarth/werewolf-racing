# The modular character

Virgo's assembly picture (`V002-assembly.webp`) as working parts: one skeleton, swappable limbs, facial sockets, twelve equipment slots. All paint is his own.

| File | What it does |
|---|---|
| `parts.py` | cuts the two painted bodies into six whole pieces each (head, torso, arms, legs), and the woman's hair; `build()` swaps a piece with the other body's |
| `slots.py` | puts hair, eyes, brows, mouth, forehead sigil and the 12 slots on either body, cut from the large equipped figure, never enlarged |
| `board.py` | draws the board with the four steps |
| `export.py`, `project.py` | every layer as a picture, and the Blender project made of them: 61 bones, 16 sockets, handles to pull, switches, 12 movements, a page with all parts |
| `bodies.py` | the body design: width profiles that set woman and man apart; `slots.choose("painted")` gives his bodies as they are |
| `moves.py`, `score.py` | the scorecard: eleven steps, each with a number, a pass mark and a picture, and the sheet where Virgo scores |
| `guide35.py`, `checklist.py` | the paint checklist for Virgo: 27 pictures, each with a design picture, a guide at 35 degrees and a text |
| `paint.py` | cuts out the face parts; also the paint of the turnable bodies |
| `body.py` | the turnable 3D bodies. Virgo found them unlike his painting (2026-12-26): not used in the project |

```bash
SHEETS=docs/discovery/werewolf-chase/wi-20261225-03/reference/sheets
OUT=docs/delivery/WI-20261226-01/modular
.venv-art/bin/python tools/art/modular/paint.py $SHEETS/V002-assembly.webp art/work/modular
.venv-art/bin/python tools/art/modular/board.py $SHEETS art/work/modular $OUT/modular-system.png
.venv-art/bin/python tools/art/modular/export.py $SHEETS art/work/modular art/work/modular/layers
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/modular/project.py -- art/work/modular/layers $OUT/masoi_character.blend
```

The scorecard, after the project is built:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b $OUT/masoi_character.blend -P tools/art/modular/moves.py -- art/work/modular/moves.json
.venv-art/bin/python tools/art/modular/score.py $SHEETS art/work/modular art/work/modular/moves.json $OUT/score "what changed in this round"
```

A step is done with 80 or more measured and 4 or 5 of 5 from Virgo. The numbers can only fail a step. The pass marks are Claude's proposal. Look at every picture as well: on 2026-12-26 a round measured 100 for sharpness while the ink lines had vanished.

In Blender: click a skeleton (`female_rig` or `male_rig`), open Object Properties > Custom Properties, and tick a slot on or off. `Eyes`, `Brows` and `Mouth` have 12 shapes; the movements set them too. `Pull handles` on: hands, feet, body and eyes follow the round handles. In a flat picture a limb cannot twist: the twist bones keep a bent joint round. Press space to play; the markers show where idle, walk, run and cast begin.

Checks: `parts.py SHEETS --self-test`, `slots.py SHEETS FACE --self-test`, `project.py -- LAYERS --self-test`.

Limits:

- One direction only, the one he painted. The other directions need his paintings.
- The movements turn flat pieces in the plane of the picture. They show how the parts work together; the game's frames are his paintings (ADR-017).
- What one item covers on another is filled in from the cloth round it: the middle of the cape, the mantle under the braids, the skirt behind the lantern.
- The man is painted small only. His forearms, hands, legs and feet are formed from the woman's large painting; his head, shirt and upper arms are the small painting enlarged.
- Shoulders, arms and legs have a second choice: the pauldrons, bracers and leggings. They exist only as small pictures: their lines are drawn crisp again, but they hold less detail.
