# The modular character

Virgo's assembly picture (`V002-assembly.webp`) as working parts: one skeleton, swappable limbs, facial sockets, twelve equipment slots. All paint is his own.

| File | What it does |
|---|---|
| `parts.py` | cuts the two painted bodies into 16 limbs each, and the hair layers; `build()` bends a limb or swaps it with the other body's |
| `slots.py` | puts hair, eyes, brows, mouth, forehead sigil and the 12 slots on either body; every piece hangs on a joint |
| `board.py` | draws the board with the four steps |
| `paint.py` | measures the outline of each limb and lays its paint round it, for the turnable bodies; cuts out the face parts |
| `body.py` | the turnable bodies on the locked skeleton, loaded by `../pilot/rig_file.py … modular PAINT` |

```bash
SHEETS=docs/discovery/werewolf-chase/wi-20261225-03/reference/sheets
.venv-art/bin/python tools/art/modular/paint.py $SHEETS/V002-assembly.webp art/work/modular
.venv-art/bin/python tools/art/modular/board.py $SHEETS art/work/modular docs/delivery/WI-20261226-01/modular/modular-system.png
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/pilot/rig_file.py -- docs/delivery/WI-20261226-01/modular/modular_rig.blend modular art/work/modular
```

Checks: `parts.py PICTURE --self-test`, `slots.py SHEETS FACE --self-test`, `rig_file.py -- --self-test modular PAINT`.

Limits:

- The painted parts exist in one direction only, the one he painted (front, turned a little to the right). The other directions need his paintings.
- The turnable bodies follow his outline and paint, but the back and the sides are filled in: he has not painted them. They are a painting guide, not game art.
- The clothes are enlarged from small pictures (about 100 px), so their edges are soft.
