"""The shorts with a lifted leg, as in lifted-leg.webp (forward) and arm-level-and-leg-back.webp (out). Usage: Blender -b BODIES.blend -P leg_shots.py -- OUT"""
import math
import sys

import bpy
from mathutils import Quaternion, Vector as V

OUT = sys.argv[sys.argv.index("--") + 1]
s = bpy.data.scenes["Base bodies"]
s.render.resolution_x = s.render.resolution_y = 520
cam = s.camera
cam.data.clip_start = .01
SIDE, AHEAD = V((1, 0, 0)), V((0, -1, 0))
POSES = {"standing": [], "forward 45": [("thigh_l", -45, SIDE), ("calf_l", 50, SIDE)], "forward 90": [("thigh_l", -88, SIDE), ("calf_l", 80, SIDE)], "out": [("thigh_l", -50, SIDE), ("thigh_l", 62, AHEAD), ("calf_l", 95, SIDE)], "back": [("thigh_l", 34, SIDE), ("calf_l", 40, SIDE)]}
VIEWS = {"front": 0, "right": 90, "left": 270, "back": 180, "three-quarter": 30}
for who in ("woman", "man"):
    r = s.objects[f"{who}_base"]
    r.animation_data.action = None
    r["View"] = 0
    r.rotation_euler, r.location = (0, 0, 0), (3 if who == "woman" else -3, 0, 0)
    other = s.objects["man_base" if who == "woman" else "woman_base"]
    other.animation_data.action = None  # its frames would bring it back
    other.location.y = 6  # out of the side views
    for pose, turns in POSES.items():
        for b in r.pose.bones:
            b.matrix_basis.identity()
        got = {}
        for n, k, axis in turns:
            got[n] = Quaternion(axis, math.radians(k)) @ got.get(n, Quaternion())
        for n, q in got.items():
            rest = r.pose.bones[n].bone.matrix_local.to_quaternion()
            r.pose.bones[n].rotation_quaternion = rest.inverted() @ q @ rest
        r.update_tag()
        bpy.context.view_layer.update()
        for v, yaw in VIEWS.items():
            a = math.radians(yaw)
            cam.location = r.location + V((math.sin(a) * 4, -math.cos(a) * 4, .60))
            cam.rotation_euler, cam.data.ortho_scale = (math.pi / 2, 0, a), .95
            s.render.filepath = f"{OUT}/{who}-{pose.replace(' ', '')}-{v}.png"
            bpy.ops.render.render(write_still=True)
