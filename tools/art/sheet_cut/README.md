# sheet_cut: Virgo's painted sheets to game strips (WI-20261225-03)

Made for the witch, V018. It cuts one role's four sheets (idle, run, cast, victory; six directions each) from their background and
stone tile, makes the eight-pose run cycle from the painted parts, and packs WebP strips with `atlas.json`.

```bash
mkdir -p /tmp/cut && cd /tmp/cut          # work files land in the current folder
export SHEETS_DIR=<repo>/docs/discovery/werewolf-chase/wi-20261225-03/reference/witch
python <repo>/tools/art/sheet_cut/rig.py && python <repo>/tools/art/sheet_cut/run.py
python <repo>/tools/art/sheet_cut/build.py <repo>/public/art/themes/normal/V018
```

Needs numpy, scipy, Pillow and opencv-python-headless.

- `polys.py` (boots, staff ends, hems) and `gems.py` (crystal and glow) are traced by hand for these sheets. A sheet on a flat
  magenta background, without the tile and with the glow left off, needs neither.
- Set in `build.py`: SW of idle, run and victory is SE mirrored, because the sheets draw SW facing right; the cast sheet's SE and
  SW are swapped back.
- Set in `rig.py`: the run sheet's E view has two hands at the hip; the lower one is covered with the SE view's pouch.
