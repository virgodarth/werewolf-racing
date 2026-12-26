# Pilot tools: a character at 35 degrees, from guide to clip

For WI-20261226-01. Run everything from the repository's root. `PY` is `.venv-art/bin/python`; Blender draws only the pose body: one skeleton with a female and a male body on it.

## Make the guides for a role

1. Write the role's recipe in `roles.json`: body, headwear, hair, clothes and colours, and three texts: `look` (face, hair, headwear), `leave_out` (what the hands hold in the approved picture) and `feet`. The nine approved roles are in. `costumes.py` holds the parts: hood, witch's hat, top hat, crown, horned helmet, beak mask, wolf, robe, short robe, trousers, cape, collar, fur, boots.

2. Draw the body in its clothes, teach the cutter its measures, and make the 16 guides and texts:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/pilot/doll.py -- art/work/pilot/V001 V001 all
   .venv-art/bin/python tools/art/pilot/cut_moves.py --learn art/work/pilot/V001 V001
   .venv-art/bin/python tools/art/pilot/guides.py art/work/pilot/V001 docs/delivery/WI-20261226-01/paint/V001 V001
   ```

3. Make the design picture. Its places in the approved sheet stand under `design` in `roles.json` (only V002 has them so far): what to clear, a painted fist to copy, and the boxes for front, back, face and feet.

   ```bash
   .venv-art/bin/python tools/art/pilot/design.py docs/discovery/werewolf-chase/wi-20261225-03/reference/sheets V002 docs/delivery/WI-20261226-01/paint/V002/design.webp
   ```

## Turn painted sheets into a moving character

| Step | Command |
|---|---|
| Cut a sheet | `PY tools/art/pilot/cut_moves.py SHEET V002 01-run-e` (add `--smoke` for a figure with a coloured glow) |
| Put items in the fists | `PY tools/art/pilot/hands.py V002 default right=aura_staff left=astrolabe` |
| Show it on the ground | `PY tools/art/pilot/ground.py art/pilot/V002/default clip.mp4` |
| Check a role | `PY tools/art/pilot/check.py --approved V002` |
| Sizes | `PY tools/art/pilot/check.py --sizes` |

The cutter prints `REFUSED` with the reason when a sheet has not 8 separate figures, and `LIMIT` when a figure's height is off. A fist that is painted somewhere else than the doll's is moved in `art/pilot/<role>/hands.json`; the form is in `hands.py`.

## After a change to the doll

Its poses are in `doll_shapes.py`. Draw it again, then teach the cutter its new measures, and make the guides of unpainted sheets again. Sheets that are already painted keep their old poses, so do not change the doll after a role is started.

```bash
.venv-art/bin/python tools/art/pilot/cut_moves.py --learn art/work/pilot/female
```

## The skeleton and the rig

The skeleton is locked (Virgo, 2026-12-26). `doll_shapes.py` refuses to run when a bone differs. Bodies and poses may still change before a role is started.

| Wanted | Command |
|---|---|
| The labelled skeleton sheet | draw `bones`, `female` and `male` with `sheet` instead of `all`, then `PY tools/art/pilot/skeleton_sheet.py BONES FEMALE MALE OUT.png` |
| The rig as a Blender file, with handles for hands and feet | `Blender -b --factory-startup -P tools/art/pilot/rig_file.py -- OUT.blend` (`--self-test` checks it) |

## Limits

- The Bloodhound (V012) and the Guardian Angel (V020) need dolls of their own; they do not exist yet.
- `doll.py`, `doll_shapes.py`, `costumes.py`, `design.py` and `skeleton_sheet.py` have no self-test: look at what they draw.
