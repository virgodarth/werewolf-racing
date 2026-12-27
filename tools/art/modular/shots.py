"""Pictures of movements for role.py. Usage: Blender -b PROJECT.blend -P shots.py -- OUT WIDTH PART OF NAME+FRAME... | PART OF all"""
import sys

import bpy

out, wide, part, of, *want = sys.argv[sys.argv.index("--") + 1:]
s = bpy.data.scenes["Character"]
s.render.resolution_x, s.render.resolution_y = int(wide), int(wide) // 2
start = {m.name: m.frame for m in s.timeline_markers}
# still pictures of stage 1 and 2: the bare bodies, and limbs of the one on the other
BARE = ["Hood", "Shoulders", "Chest", "Arms", "Waist belt", "Legs", "Boots", "Cape", "Amulet", "Main hand", "Off-hand", "Lantern", "Hair"]
LIMB = ["Limb: head", "Limb: torso"] + [f"Limb: {s} {n}" for n in ("upper arm", "forearm", "hand", "thigh", "lower leg", "foot") for s in ("right", "left")]
SETS = {"bare": [], "arms": LIMB[2:8], "legs": LIMB[8:], "torso": LIMB[1:2], "head": LIMB[:1], "all": LIMB, "forearms": LIMB[4:6], "hands": LIMB[6:8], "lower": LIMB[10:12], "feet": LIMB[12:], "closed": []}
if want[0].startswith("set:"):
    rigs = [o for o in s.objects if o.type == "ARMATURE"]
    for r in rigs:
        r.animation_data.use_nla = False
        r["Painted run frame"] = 0
        for d in r.animation_data.drivers:
            if "stance_r" in d.data_path:
                d.mute = True  # the rest, not the bend for a weapon
        r.pose.bones["stance_r"].rotation_euler = (0, 0, 0)
        for n in BARE:
            if n in r.keys():
                r[n] = 0
        for b in r.pose.bones:
            b.matrix_basis.identity()
    for o in s.objects:
        if o.type == "FONT" and o.location.z > 0:
            o.driver_remove("hide_render")
            o.hide_render = True
    for w in want[int(part)::int(of)]:
        name = w[4:]
        for r in rigs:
            for n in LIMB:
                r[n] = 2 if name.startswith("closed") and n.endswith("hand") else int(n in SETS[name.split("-")[0]])
            for b, turn in ({"forearm_l": -70, "upper_arm_l": -25, "thigh_r": 24, "shin_r": 40, "head": 10, "spine_02": 8} if name.endswith("-bent") else {}).items():
                from math import radians

                from mathutils import Quaternion
                q = r.data.bones[b].matrix_local.to_quaternion()
                r.pose.bones[b].rotation_mode = "QUATERNION"
                r.pose.bones[b].rotation_quaternion = q.inverted() @ Quaternion((0, 1, 0), radians(turn)) @ q
            r.update_tag()
        s.frame_set(1)
        s.render.filepath = f"{out}/set-{name}.png"
        bpy.ops.render.render(write_still=True)
    raise SystemExit
jobs = [(f"{f:04d}", f) for f in range(1, s.frame_end + 1)] if want == ["all"] else [(w, start[w.split("+")[0]] + int(w.split("+")[1])) for w in want]
for name, f in jobs[int(part)::int(of)]:
    s.frame_set(f)
    s.render.filepath = f"{out}/{name}.png"
    bpy.ops.render.render(write_still=True)
