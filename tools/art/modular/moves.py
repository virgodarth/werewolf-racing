"""Measures the four movements of the Blender project for score.py. Usage: Blender -b PROJECT.blend -P moves.py -- OUT.json"""
import json
import math
import sys

import bpy

scene = bpy.data.scenes["Character"]
KEYS = {"ready": 9, "attack": 9, "heavy": 11, "block": 6, "dodge": 8, "hit": 4, "down": 26, "victory": 10}  # as in project.py
marks = sorted((m.frame, m.name) for m in scene.timeline_markers)
ends = [f for f, _ in marks[1:]] + [scene.frame_end + 1]
out = {}
seen = lambda b: math.degrees(math.atan2(b.tail.x - b.head.x, b.tail.z - b.head.z))  # 0 up, 90 to the right


def wrist(rig, p):
    """How far the hand would have to bend from the forearm to hold the staff at its angle."""
    if rig["Arms"] == 1:
        return seen(p["weapon_sleeve"]) - turned(rig, p, "arm_r")
    over = rig.evaluated_get(bpy.context.evaluated_depsgraph_get())["Hand turned over"]
    return (seen(p["weapon"]) - (seen(p["forearm_r"]) + 180) + (80 if not over else -80) + 180) % 360 - 180


def turned(rig, p, name):
    b = rig.data.bones[name]
    rest = math.degrees(math.atan2(b.tail_local.x - b.head_local.x, b.tail_local.z - b.head_local.z))
    return (seen(p[name]) - rest + 180) % 360 - 180


for rig in (o for o in scene.objects if o.type == "ARMATURE"):
    feet = [f"foot_{s}" for s in "rl"]
    ground = min(rig.data.bones[f].tail_local.z for f in feet)
    for (start, name), end in zip(marks, ends):
        rows = []
        first = start + {"walk": 26, "run": 14}.get(name, 0)  # one whole round, after the soft change from the move before
        for f in range(first, first + 33 if name == "walk" else first + 21 if name == "run" else end):
            scene.frame_set(f)
            p = rig.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones
            rows.append({"foot": [[p[q].tail.x, p[q].tail.z - ground] for q in feet], "bones": [[*b.tail] for b in p], "wrist": wrist(rig, p)})
        out[f"{rig.name.split('_')[0]} {name}"] = rows
loops = {}
for a in bpy.data.actions:  # how far the end of a movement is from its beginning
    who, move = a.name.split(" ")[:2]
    if who == "female":
        end = {"idle": 49, "cast": 48}.get(move)
        if end:
            curves = [c for l in a.layers for s in l.strips for bag in s.channelbags for c in bag.fcurves if "rotation" in c.data_path]
            loops[move] = max(abs(c.evaluate(1) - c.evaluate(end)) for c in curves)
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
for rig in (o for o in scene.objects if o.type == "ARMATURE"):  # the bare bodies in their widest bends
    for k in rig.keys():
        if k not in ("Eyes", "Brows", "Mouth", "Hand turned over", "Pull handles"):
            rig[k] = type(rig[k])(0)
at = {n: f for f, n in marks}
for i, frame in enumerate([at["idle"], at["walk"] + 26, at["walk"] + 34, at["run"] + 14, at["run"] + 19, at["run"] + 24, at["cast"] + 17, at["attack"] + 5, at["attack"] + 9, at["heavy"] + 16, at["dodge"] + 8, at["hit"] + 4]):
    scene.frame_set(frame)
    r.filepath = sys.argv[-1].replace(".json", f"-bare{i:02d}.png")
    bpy.ops.render.render(write_still=True)
open(sys.argv[-1], "w").write(json.dumps({"loops": loops, "height": 1.95, "moves": out}))
print("measured", list(out))
