# The modular character

Virgo's assembly picture (`V002-assembly.webp`) as working parts: one skeleton, swappable limbs, facial sockets, twelve equipment slots. All paint is his own.

| File | What it does |
|---|---|
| `parts.py` | cuts the two painted bodies into 16 limbs each, and the woman's hair; `build()` bends a limb or swaps it with the other body's |
| `slots.py` | puts hair, eyes, brows, mouth, forehead sigil and the 12 slots on either body, cut from the large equipped figure, never enlarged |
| `board.py` | draws the board with the four steps |
| `export.py`, `project.py` | every layer as a picture, and the Blender project made of them: skeleton, switches, four movements, a page with all parts |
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

In Blender: click a skeleton (`female_rig` or `male_rig`), open Object Properties > Custom Properties, and tick a slot on or off. `eyes`: 0 as painted, 1 neutral, 2 blink, 3 casting glow; the movements set it too. Press space to play; the markers show where idle, walk, run and cast begin.

Checks: `parts.py SHEETS --self-test`, `slots.py SHEETS FACE --self-test`, `project.py -- LAYERS --self-test`.

Limits:

- One direction only, the one he painted. The other directions need his paintings.
- The movements turn flat pieces in the plane of the picture. They show how the parts work together; the game's frames are his paintings (ADR-017).
- What one item covers on another is filled in from the cloth round it: the middle of the cape, the mantle under the braids, the skirt behind the lantern.
- The man is painted small only. His hands and feet are the woman's, a little larger.
- The painted pauldrons, bracers and leggings exist only as small icons, so the slots shoulders, arms and legs carry the mantle, the sleeves and the skirt of the large figure.
