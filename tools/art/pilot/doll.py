"""A plain pose doll at the pilot's camera, 35 degrees: a painting guide only, never a game picture.

Usage: Blender -b --factory-startup -P doll.py -- OUT     writes OUT/<move><n>-<direction>.png, 640 px, clear background,
and OUT/poses.json: where the ground point, the head and both fists are in each picture (px),
and whether a fist is nearer to the camera than the chest.
Her right side is orange, her left side blue, so front and back legs can be told apart. Both hands are empty fists.
"""
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view

here = Path(__file__).parent
__file__ = str(here / "doll_shapes.py")
exec((here / "doll_shapes.py").read_text())
OUT = Path(sys.argv[sys.argv.index("--") + 1])

bpy.ops.wm.read_factory_settings(use_empty=True)
RISE = CAMERA
scene()
s = bpy.context.scene
s.render.resolution_x = s.render.resolution_y = 640
s.eevee.taa_render_samples = 16
d = doll()
OUT.mkdir(parents=True, exist_ok=True)
where_is = {}


def on_picture(p):
    v = world_to_camera_view(s, s.camera, p)
    return [round(v.x * 640, 1), round((1 - v.y) * 640, 1)]


def depth(p):
    return world_to_camera_view(s, s.camera, p).z


for where, t in DIRECTIONS.items():
    for move, n in (("stand", 1), ("run", 8), ("walk", 8), ("idle", 4), ("cast", 4)):
        if move != "stand" and where not in PAINTED:
            continue
        for i in range(n):
            put(d, move, i, where)
            d.arm.rotation_euler = (0, 0, math.radians(t))
            s.render.filepath = str(OUT / f"{move}{i + 1}-{where}.png")
            bpy.ops.render.render(write_still=True)
            m = d.arm.matrix_world
            bone = lambda n, share=1.0: m @ (d.arm.pose.bones[n].head.lerp(d.arm.pose.bones[n].tail, share))
            where_is[f"{move}{i + 1}-{where}"] = {"ground": on_picture(V((0, 0, 0))), "head": on_picture(bone("Head", .4)), "right": on_picture(bone("Hand_R")), "left": on_picture(bone("Hand_L")),
                                               "front": {k: depth(bone(b)) < depth(bone("Chest")) for k, b in (("right", "Hand_R"), ("left", "Hand_L"))}}
(OUT / "poses.json").write_text(json.dumps(where_is, indent=1))
