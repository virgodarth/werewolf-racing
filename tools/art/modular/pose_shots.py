"""Renders the bodies in the poses of Virgo's shoulder-movement sheet, in the size and place of his pictures. Usage: Blender -b FINAL.blend -P pose_shots.py -- POSES_FOLDER OUT WHO"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Quaternion, Vector as V

FOLDER, OUT, WHO = sys.argv[sys.argv.index("--") + 1:]
U, AXES = 1.955 / 381.5, {"(1, 0, 0)": (1, 0, 0), "(0, -1, 0)": (0, -1, 0), "(0, 0, 1)": (0, 0, 1)}
s = bpy.data.scenes["Base bodies"]
masks = np.load(Path(FOLDER) / "poses.npz")
rig, cam = s.objects[f"{WHO}_base"], s.camera
s.render.film_transparent, s.render.image_settings.color_mode = True, "RGBA"
for o in s.objects:
    if o.type == "MESH" and o.parent != rig:
        o.visible_camera = False
rig.animation_data.action = None
rig["View"] = 0
rig.location = (0, 0, 0)
for move in ("up", "back", "rest"):
    for view in ("front", "back"):
        if not (Path(FOLDER) / f"{WHO}-{move}-{view}.npz").exists():
            continue
        got = np.load(Path(FOLDER) / f"{WHO}-{move}-{view}.npz")
        x, turns = got["knobs"], {}
        for b in rig.pose.bones:
            b.matrix_basis.identity()
        for name, k in zip(got["names"], x):
            b, axis = str(name).split(" ", 1)
            if b in rig.pose.bones:
                bone = rig.pose.bones[b].bone
                q = Quaternion((bone.tail_local - bone.head_local) if axis == "own" else AXES[axis], math.radians(k))
                turns[b] = turns.get(b, Quaternion()) @ q if axis == "own" else q @ turns.get(b, Quaternion())
        for b, q in turns.items():
            r = rig.pose.bones[b].bone.matrix_local.to_quaternion()
            rig.pose.bones[b].rotation_quaternion = r.inverted() @ q @ r
        rig["Left hand"], rig["Right hand"] = 1.0 if move == "up" else 0.0, 0.0
        rig.rotation_euler = (0, 0, math.radians(x[3]))
        rig.update_tag()
        h, w = masks[f"{WHO}|{move}|{view}|skin"].shape
        s.render.resolution_x, s.render.resolution_y = w, h
        one = U / x[0]
        cam.data.ortho_scale = max(w, h) * one
        cam.location, cam.rotation_euler = V(((w / 2 - x[1]) * one, -8, (381.5 - 134) * U - (h / 2 - x[2]) * one)), (math.pi / 2, 0, 0)
        s.render.filepath = f"{OUT}/{WHO}-{move}-{view}.png"
        bpy.ops.render.render(write_still=True)
