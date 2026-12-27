"""The shoulders beside Virgo's shoulder sheet and at the ends of their movement. Usage: Blender -b BODIES.blend -P shoulder_shots.py -- OUT"""
import math
import sys

import bpy
from mathutils import Quaternion, Vector as V

OUT = sys.argv[sys.argv.index("--") + 1]
s = bpy.data.scenes["Base bodies"]
s.render.resolution_x = s.render.resolution_y = 480
cam = s.camera
cam.data.clip_start = .01
SIDE, AHEAD = V((1, 0, 0)), V((0, -1, 0))
# the collar bone takes about a third of what the arm is lifted
POSES = {"hanging": {}, "forward": {"clavicle": (6, AHEAD), "upperarm": (-85, SIDE)}, "back": {"upperarm": (50, SIDE)}, "sideways": {"clavicle": (14, AHEAD), "upperarm": (55, AHEAD)},
         "up": {"clavicle": (30, AHEAD), "upperarm": (105, AHEAD)}}
VIEWS = {"front": (-28, 20), "back": (150, -14)}


def shot(name, p, yaw, pitch, size):
    a, b = math.radians(yaw), math.radians(pitch)
    cam.location = p + V((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))) * 3
    cam.rotation_euler, cam.data.ortho_scale = (math.pi / 2 - b, 0, a), size
    s.render.filepath = f"{OUT}/{name}.png"
    bpy.ops.render.render(write_still=True)


for who in ("woman", "man"):
    r = s.objects[f"{who}_base"]
    r.animation_data.action = None
    r["View"] = 0
    r.rotation_euler, r.location = (0, 0, 0), (3 if who == "woman" else -3, 0, 0)
    for pose, turns in POSES.items():
        for b in r.pose.bones:
            b.matrix_basis.identity()
        for n, (k, axis) in turns.items():
            for side, m in (("l", 1), ("r", -1 if axis == AHEAD else 1)):
                b = r.pose.bones[f"{n}_{side}"]
                q = b.bone.matrix_local.to_quaternion()
                b.rotation_quaternion = q.inverted() @ Quaternion(axis, math.radians(k * m)) @ q
        r["Right hand"] = r["Left hand"] = 2.0
        r.update_tag()
        bpy.context.view_layer.update()
        p = r.location + V((0, .03, 1.12))
        for v, (yaw, pitch) in VIEWS.items():
            shot(f"{who}-{pose}-{v}", p, yaw, pitch, .78)
        if pose == "sideways":
            shot(f"{who}-top", p, 0, 89.9, 1.0)
            shot(f"{who}-bottom", p, 0, -89.9, 1.0)
