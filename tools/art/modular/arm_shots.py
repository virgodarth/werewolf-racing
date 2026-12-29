"""The left arm on its way from hanging to raised, front and back, to see that the painting never jumps (level: arm-level-and-leg-back.webp).
Usage: Blender -b BODIES.blend -P arm_shots.py -- OUT WHO"""
import math
import sys

import bpy
from mathutils import Quaternion, Vector as V

OUT, who = sys.argv[sys.argv.index("--") + 1:]
s = bpy.data.scenes["Base bodies"]
s.render.resolution_x = s.render.resolution_y = 480
cam = s.camera
cam.data.clip_start = .01
AHEAD = V((0, -1, 0))
r = s.objects[f"{who}_base"]
r.animation_data.action = None
r["View"], r["Left hand"] = 0, 1.0
r.rotation_euler, r.location = (0, 0, 0), (3 if who == "woman" else -3, 0, 0)
for lift in (0, 25, 45, 62, 85, 110, 135):  # 62: level
    for b in r.pose.bones:
        b.matrix_basis.identity()
    for n, k in (("clavicle_l", max(0, lift - 40) * .3), ("upperarm_l", lift - max(0, lift - 40) * .3), ("lowerarm_l", 8 * min(1, lift / 62))):
        q = r.pose.bones[n].bone.matrix_local.to_quaternion()
        r.pose.bones[n].rotation_quaternion = q.inverted() @ Quaternion(AHEAD, math.radians(k)) @ q
    r.update_tag()
    bpy.context.view_layer.update()
    for v, yaw in (("front", 0), ("back", 180)):
        a = math.radians(yaw)
        cam.location = r.location + V((.24 + math.sin(a) * 4, -math.cos(a) * 4, 1.15))
        cam.rotation_euler, cam.data.ortho_scale = (math.pi / 2, 0, a), .85
        s.render.filepath = f"{OUT}/{who}-{lift:03d}-{v}.png"
        bpy.ops.render.render(write_still=True)
