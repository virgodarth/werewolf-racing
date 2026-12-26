# The witch, V018 (WI-20261225-03)

Her four sheets came on a dark background with a stone tile, before the magenta format. `polys.py` (boots, staff ends, hems) and `gems.py` (crystal and glow) are traced by hand for them.

```bash
mkdir -p /tmp/cut && cd /tmp/cut          # work files land in the current folder
export SHEETS_DIR=<repo>/docs/discovery/werewolf-chase/wi-20261225-03/reference/witch
W=<repo>/tools/art/sheet_cut/witch
python $W/rig.py && python $W/run.py && python $W/build.py
```

Needs numpy, Pillow, scipy and opencv-python-headless.

- SW is SE mirrored in `build.py`, because the sheets draw SW facing right.
- The run sheet's E view has two hands at the hip; `rig.py` covers the lower one with the SE view's pouch.
- The crystal's painted light is part of the pictures.
