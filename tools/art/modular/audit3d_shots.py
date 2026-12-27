"""Pictures and numbers for audit3d.py. Usage: Blender -b BODIES.blend -P audit3d_shots.py -- OUT"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector as V

OUT = Path(sys.argv[sys.argv.index("--") + 1])
OUT.mkdir(parents=True, exist_ok=True)
U = 1.955 / 381.5
s = bpy.data.scenes["Base bodies"]
bpy.context.window.scene = s
VIEWS = ["front", "front-right", "right", "back-right", "back", "back-left", "left", "front-left"]
marks = {m.name: m.frame for m in s.timeline_markers}
rigs = {w: s.objects[f"{w}_base"] for w in ("woman", "man")}
data = {"frames": marks}

# 1. the skeleton as it is
data["bones"] = {b.name: {"parent": b.parent.name if b.parent else None, "head": list(b.head_local), "tail": list(b.tail_local), "deform": b.use_deform} for b in rigs["woman"].data.bones}
data["same"] = all((a.head_local - b.head_local).length < 1e-6 and (a.tail_local - b.tail_local).length < 1e-6 for a, b in zip(rigs["woman"].data.bones, rigs["man"].data.bones))
data["sockets"] = {o.name.split(" ", 1)[1]: o.parent_bone for o in rigs["woman"].children if o.type == "EMPTY"}

# 2. are the joints inside the skin, and how deep
s.frame_set(1)
flat = {}
for w, r in rigs.items():
    r["View"] = 0
    act, r.animation_data.action = r.animation_data.action, None
    for b in r.pose.bones:
        b.matrix_basis.identity()
    r.rotation_euler, r.location = (0, 0, 0), (0, 0, 0)
    flat[w] = act
bpy.context.view_layer.update()
KIND = {"upperarm": "arm", "lowerarm": "arm", "hand": "hand", "thigh": "leg", "calf": "leg", "foot": "foot", "ball": "foot", "head": "head", "neck_01": "head", "spine_01": "torso", "spine_02": "torso", "spine_03": "torso", "pelvis": "torso",
        "thumb_01": "hand", "thumb_02": "hand", "thumb_03": "hand", **{f"{f}_0{i}": "hand" for f in ("index", "middle", "ring", "pinky") for i in (1, 2, 3)}}
depth = {}
for w, r in rigs.items():
    for b in r.data.bones:
        base = b.name[:-2] if b.name.endswith(("_l", "_r")) else b.name
        if base in KIND:
            o = s.objects[f"{w} {KIND[base]}" + (b.name[-2:] if b.name.endswith(("_l", "_r")) else "")]
            ok, near, normal, _ = o.closest_point_on_mesh(b.head_local)
            depth[f"{w}|{b.name}"] = (b.head_local - near).dot(normal) / U  # below zero: inside
data["depth"] = depth
for w, r in rigs.items():
    r.animation_data.action = flat[w]


# 3. do the seams stay closed, in every pose and with every limb exchanged
def seam(w, part, end, near, side):
    """The widest gap between the edge of one part and the skin of the part it goes into."""
    now = bpy.context.evaluated_depsgraph_get()
    a, b = s.objects[f"{w} {part}_{side}"], s.objects[f"{w} {end}_{side}"]
    ink = {o.name: o.modifiers["ink line"].show_viewport for o in (a, b)}
    A, B = a.evaluated_get(now), b.evaluated_get(now)
    rest = np.array([v.co for v in a.data.vertices])
    pick = near(rest)
    worst = 0
    for i in np.nonzero(pick)[0][::3]:
        ok, q, n, _ = B.closest_point_on_mesh(A.data.vertices[int(i)].co)
        out = (A.data.vertices[int(i)].co - q).dot(n)
        worst = max(worst, out)
    return worst / U


for o in s.objects:
    if o.type == "MESH":
        o.modifiers["ink line"].show_viewport = False
LIMBS = [k for k in rigs["woman"].keys() if k.startswith("Limb: ")]
gaps = {}
for pose in ("game view", "running", "arms up", "crouch"):
    for swap in ("none", "all", "right"):
        s.frame_set(marks[pose])
        for r in rigs.values():
            for q in LIMBS:
                r[q] = int(swap == "all" or swap == "right" and "right" in q) if q not in ("Limb: head", "Limb: torso") else 0
            r.update_tag()
        bpy.context.view_layer.update()
        for w in rigs:
            for side in "rl":
                foot = s.objects[f"{w} leg_{side}"].data.vertices
                low = min(v.co.z for v in foot)
                gaps[f"{pose}|{swap}|{w}|ankle_{side}"] = seam(w, "leg", "foot", lambda p: p[:, 2] < low + .004, side)
                wrist = rigs[w].data.bones[f"hand_{side}"].head_local
                gaps[f"{pose}|{swap}|{w}|wrist_{side}"] = seam(w, "arm", "hand", lambda p: np.linalg.norm(p - np.array(wrist), axis=1) < .02 + np.sort(np.linalg.norm(p - np.array(wrist), axis=1))[20], side)
data["gaps"] = gaps

# 4. how much the skin stretches at the joints
stretch = {}
for pose in ("running", "arms up", "crouch"):
    for r in rigs.values():
        for q in LIMBS:
            r[q] = 0
    s.frame_set(marks[pose])
    now = bpy.context.evaluated_depsgraph_get()
    for o in s.objects:
        if o.type == "MESH" and " of the " not in o.name:
            e = np.array([q.vertices for q in o.data.edges])
            a, b = np.array([v.co for v in o.data.vertices]), np.array([v.co for v in o.evaluated_get(now).data.vertices])[:len(o.data.vertices)]
            e = e[(np.linalg.norm(a[e[:, 0]] - a[e[:, 1]], axis=1) > .25 * U) & (a[e[:, 0], 2] < (381.5 - 247) * U if "shorts" in o.name else True)]  # not the part of the shorts inside the body
            k = np.linalg.norm(b[e[:, 0]] - b[e[:, 1]], axis=1) / np.maximum(np.linalg.norm(a[e[:, 0]] - a[e[:, 1]], axis=1), 1e-5)
            stretch[f"{pose}|{o.name}"] = [float(np.percentile(k, 1)), float(np.percentile(k, 99))]
data["stretch"] = stretch
for o in s.objects:
    if o.type == "MESH":
        o.modifiers["ink line"].show_viewport = True

# 5. one picture of each body from each direction, on nothing, in the size of the masks
s.render.film_transparent = True
s.render.resolution_x, s.render.resolution_y, s.render.filter_size = 220 * 4, 392 * 4, .9
s.render.image_settings.color_mode = "RGBA"
cam = s.camera
cam.data.ortho_scale = 392 * U
cam.rotation_euler = (math.pi / 2, 0, 0)
place = {"woman": -.62, "man": .62}
for plain in (False, True):
    if plain:  # without the timeline, or the picture would jump back to his stance
        for r in rigs.values():
            r.animation_data.action = None
    for i, view in enumerate(VIEWS):
        if not plain:
            s.frame_set(marks[view])
        for w, r in rigs.items():
            if plain:
                r["View"] = 0
                for b in r.pose.bones:
                    b.matrix_basis.identity()
                r.rotation_euler.z, r.location = math.radians(45 * i), (place[w], 0, 0)
                r.update_tag()
        for w, r in rigs.items():
            cam.location = (place[w], -8, (385.5 - 196) * U)
            for o in s.objects:
                if o.type == "MESH":
                    o.visible_camera = o.parent == r
            s.render.filepath = str(OUT / f"{w}-{view}{'-plain' if plain else ''}.png")
            bpy.ops.render.render(write_still=True)
(OUT / "audit.json").write_text(json.dumps(data))
print("audit pictures done")
