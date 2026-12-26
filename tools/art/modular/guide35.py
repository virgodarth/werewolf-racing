"""Guide pictures for the paint checklist: the bare guide body, arms away, at the game's camera, one figure a picture.
Usage: Blender -b --factory-startup -P guide35.py -- OUT"""
import sys
from pathlib import Path

import bpy

here = Path(__file__).parent.parent / "pilot"
FOLDER = Path(sys.argv[-1]).resolve()
__file__ = str(here / "doll_shapes.py")
exec((here / "doll_shapes.py").read_text())
for kind in ("female", "male"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    RISE = CAMERA
    scene()
    s = bpy.context.scene
    s.render.resolution_x = s.render.resolution_y = 1400
    d = body(kind)
    r = d.arm.data.bones["head"].matrix_local.to_quaternion()
    b = d.arm.pose.bones["head"]
    b.rotation_mode = "QUATERNION"
    b.rotation_quaternion = r.inverted() @ Quaternion((1, 0, 0), math.radians(-UP)) @ r
    for where, turn in DIRECTIONS.items():
        if where in PAINTED:
            d.arm.rotation_euler = (0, 0, math.radians(turn))
            s.render.filepath = str(FOLDER / f"{kind}-{where}.png")
            bpy.ops.render.render(write_still=True)
