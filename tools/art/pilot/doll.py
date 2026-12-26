"""The pose body at the pilot's camera, 35 degrees: a painting guide only, never a game picture.

Usage: Blender -b --factory-startup -P doll.py -- OUT [female|male|bones|ROLE] [all|look|sheet]
Writes OUT/<move><n>-<direction>.png, 640 px, clear background, and OUT/poses.json: where the ground point, the head and both
fists are in each picture (px), whether a fist is nearer to the camera than the chest, and the joints of the standing pose.
`look` draws a few pictures, `sheet` the standing body almost level, to see its build. ROLE is a role of roles.json,
such as V002: its guide shows hood and robe, not a bald head. Orange cuff and sock: right side; blue: left side. Both hands are empty fists.
"""
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view

here = Path(__file__).parent
__file__ = str(here / "doll_shapes.py")
exec((here / "doll_shapes.py").read_text())
exec((here / "costumes.py").read_text())
OUT, KIND, WHAT = (sys.argv[sys.argv.index("--") + 1:] + ["female", "all"][len(sys.argv[sys.argv.index("--") + 2:]):])[:3]
OUT = Path(OUT)

bpy.ops.wm.read_factory_settings(use_empty=True)
RISE = CAMERA if WHAT != "sheet" else 6
scene()
s = bpy.context.scene
s.render.resolution_x = s.render.resolution_y = 640
s.eevee.taa_render_samples = 16
d = bones_only() if KIND == "bones" else body(ROLES[KIND]["body"] if KIND in ROLES else KIND)
if KIND in ROLES:
    dress(d, ROLES[KIND])
OUT.mkdir(parents=True, exist_ok=True)
where_is = {}


def on_picture(p):
    v = world_to_camera_view(s, s.camera, p)
    return [round(v.x * 640, 1), round((1 - v.y) * 640, 1)]


def depth(p):
    return world_to_camera_view(s, s.camera, p).z


if WHAT == "sheet":
    UP, CLEAR = 0, {}
    IDLE = (((0, 0, 0), (0, 0, 0), 0, 0, 0),)
for where, t in DIRECTIONS.items():
    for move, n in (("stand", 1), ("run", 8), ("walk", 8), ("idle", 4), ("cast", 4)):
        if move != "stand" and (where not in PAINTED or KIND == "bones" or WHAT == "sheet"):
            continue
        for i in range(n):
            if WHAT == "look" and (move, i) not in (("stand", 0), ("run", 0), ("run", 3), ("walk", 1), ("cast", 2)):
                continue
            put(d, move, i, where)
            d.arm.rotation_euler = (0, 0, math.radians(t))
            s.render.filepath = str(OUT / f"{move}{i + 1}-{where}.png")
            bpy.ops.render.render(write_still=True)
            m = d.arm.matrix_world
            bone = lambda n, share=1.0: m @ (d.arm.pose.bones[n].head.lerp(d.arm.pose.bones[n].tail, share))
            p = {"ground": on_picture(V((0, 0, 0))), "head": on_picture(bone("head", .5)), "right": on_picture(bone("hand_r", .62)), "left": on_picture(bone("hand_l", .62)),
                 "front": {k: depth(bone(b)) < depth(bone("spine_02")) for k, b in (("right", "hand_r"), ("left", "hand_l"))}}
            if move == "stand":
                p["joints"] = {n: on_picture(bone(b, at)) for n, (b, at) in JOINTS.items()}
            where_is[f"{move}{i + 1}-{where}"] = p
(OUT / "poses.json").write_text(json.dumps(where_is, indent=1))
