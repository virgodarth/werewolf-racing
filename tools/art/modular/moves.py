"""Measures the four movements of the Blender project for score.py. Usage: Blender -b PROJECT.blend -P moves.py -- OUT.json"""
import json
import sys

import bpy

scene = bpy.data.scenes["Character"]
KEYS = {"ready": 9, "attack": 9, "heavy": 11, "block": 6, "dodge": 8, "hit": 4, "down": 26, "victory": 10}  # as in project.py
marks = sorted((m.frame, m.name) for m in scene.timeline_markers)
ends = [f for f, _ in marks[1:]] + [scene.frame_end + 1]
out = {}
for rig in (o for o in scene.objects if o.type == "ARMATURE"):
    feet = [f"foot_{s}" for s in "rl"]
    ground = min(rig.data.bones[f].tail_local.z for f in feet)
    for (start, name), end in zip(marks, ends):
        rows = []
        for f in range(start, end):
            scene.frame_set(f)
            p = rig.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones
            rows.append({"foot": [[p[q].tail.x, p[q].tail.z - ground] for q in feet], "bones": [[*b.tail] for b in p]})
        out[f"{rig.name.split('_')[0]} {name}"] = rows
r = scene.render
r.resolution_x, r.resolution_y, r.film_transparent = 1140, 720, True
for o in scene.objects:
    if o.type == "FONT":
        o.driver_remove("hide_render")
        o.hide_render = True
for frame, name in marks:
    if name in KEYS:
        scene.frame_set(frame + KEYS[name])
        r.filepath = sys.argv[-1].replace(".json", f"-{name}.png")
        bpy.ops.render.render(write_still=True)
open(sys.argv[-1], "w").write(json.dumps({"height": 1.95, "moves": out}))
print("measured", list(out))
