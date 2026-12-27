"""Virgo's paintings on the joints of the 3D base. Usage: Blender -b PROJECT.blend -P follow3d.py -- LAYERS POINTS.json OUT
The fists go where the 3D fists are on the handle, elbows and knees follow, and a limb coming towards us gets as short as it looks there."""
import json
import math
import sys

import bpy
from mathutils import Quaternion, Vector as V

LAYERS, POINTS, OUT = sys.argv[sys.argv.index("--") + 1:][:3]
DATA, TOLD = json.load(open(f"{LAYERS}/layers.json")), json.load(open(POINTS))
S = bpy.data.scenes["Character"]
spot = lambda p: V(((p[0] - 850) / 1166, (2400 - p[1]) / 1166))
way = lambda v: math.degrees(math.atan2(v.x, v.y))  # clockwise from straight up
short = lambda a: (a + 180) % 360 - 180
turned = lambda v, a: V((v.x * math.cos(math.radians(a)) + v.y * math.sin(math.radians(a)), v.y * math.cos(math.radians(a)) - v.x * math.sin(math.radians(a))))
rigs = {o.name.split("_")[0]: o for o in S.objects if o.type == "ARMATURE"}
OWN = {who: rig["Off-hand"] for who, rig in rigs.items()}
STANCE = {"seer": "raised", "ranger": "raised", "fighter": "sword"}
for o in S.objects:
    if o.type == "FONT" and o.location.z > 2:
        o.driver_remove("hide_render"), o.driver_remove("hide_viewport")
        o.hide_render = True


def put(rig, name, turn, long=1.0, base=0.0):
    """turn: how far the bone is turned from its rest, in the picture; base: how far its parent is."""
    b = rig.pose.bones[name]
    r = b.bone.matrix_local.to_quaternion()
    b.rotation_mode = "QUATERNION"
    b.rotation_quaternion = r.inverted() @ Quaternion((0, 1, 0), math.radians(turn - base)) @ r
    b.scale = (1, long, 1)


def dress(who, row, still):
    rig, P = rigs[who], {k: V(v[:2]) for k, v in row.items() if k != "holds"}
    rest0 = {k: V(v[:2]) for k, v in still.items() if k != "holds"}
    B = rig.data.bones
    flat = lambda v: V((v.x, v.z))
    rig.animation_data.use_nla = False
    for b in rig.pose.bones:
        b.matrix_basis.identity()
        if b.name.startswith(("upper_arm", "forearm", "stance", "hand", "thigh", "shin", "foot", "weapon", "blade", "shield", "held", "wrist_twist", "elbow_twist")):
            b.bone.inherit_scale = "NONE"
    lean = short(way(P["neck"] - P["hip"]) - way(rest0["neck"] - rest0["hip"]))
    nod = short(way(P["crown"] - P["neck"]) - way(rest0["crown"] - rest0["neck"]))
    put(rig, "pelvis", lean * .3), put(rig, "spine_01", lean * .6, 1, lean * .3), put(rig, "spine_02", lean, 1, lean * .6), put(rig, "head", nod, 1, lean)
    for s in "rl":  # the legs, against the way they stand in the painting
        before = lean * .3
        for bone, a, b in (("thigh", "hip", "knee"), ("shin", "knee", "ankle"), ("foot", "ankle", "ball")):
            now, was = P[f"{b}_{s}"] - P[f"{a}_{s}"], rest0[f"{b}_{s}"] - rest0[f"{a}_{s}"]
            t = short(way(now) - way(was))
            put(rig, f"{bone}_{s}", t, max(.6, min(1.25, now.length / was.length)) if bone != "foot" else 1, before)
            before = t
    bpy.context.view_layer.update()
    heads = lambda n: flat(rig.pose.bones[n].head)
    two = int(row["holds"].get("r") == "item_ctrl" and row["holds"].get("l") == "item_ctrl")
    rig["Second hand on the handle"] = two
    rig["Off-hand"] = 0 if two else OWN[who]
    middle = (heads("upper_arm_r") + heads("upper_arm_l")) / 2 - (P["shoulder_r"] + P["shoulder_l"]) / 2
    item = DATA["handles"]["blade" if who == "fighter" else "weapon"]
    painted, now = spot(item["tip"]) - spot(item["grip"]), P["item_tip"] - P["item_grip"]
    spin = short(way(now) - way(painted))
    report = []
    for s in "rl":
        stance = STANCE[who] if s == "r" else "raised_l" if two else DATA["who"][who]["stance"][1]
        line, bare = [spot(p) for p in DATA["poses"][stance]], [spot(p) for p in DATA["poses"][f"bare_{s}"]]
        fist = spot(item["grip"]) if s == "r" else line[2].lerp(line[3], .62)
        own = short(way(line[3] - line[2]) - way(bare[3] - bare[2]))  # how the hand is turned in the painting
        grips = row["holds"].get(s) == "item_ctrl"
        turn = own + spin if grips else own * .5 + way(P[f"wrist_{s}"] - P[f"elbow_{s}"]) - way(line[2] - line[1])
        goal, elbow = P[f"fist_{s}"] + middle, P[f"elbow_{s}"] + middle
        # the bones are in their rest, so the painted distance from wrist to fist is turned back first
        wrist = goal - turned(turned(fist - line[2], -own), turn)
        sh = heads(f"upper_arm_{s}")
        a, b = elbow - sh, wrist - elbow
        ta, tb = short(way(a) - way(bare[1] - bare[0])), short(way(b) - way(bare[2] - bare[1]))
        put(rig, f"upper_arm_{s}", ta, a.length / (bare[1] - bare[0]).length, lean)
        put(rig, f"forearm_{s}", tb, b.length / (bare[2] - bare[1]).length, ta)
        put(rig, f"hand_{s}", turn, 1, tb)
        if s == "l" and not two:
            put(rig, "held", 0, 1, turn), put(rig, "shield", 0, 1, tb)
        report.append(f"{s}: upper {a.length / (bare[1] - bare[0]).length:.2f} fore {b.length / (bare[2] - bare[1]).length:.2f} wrist bends {short(turn - tb - own):.0f}")
        if grips:
            bpy.context.view_layer.update()
            is_at = flat(rig.pose.bones[f"hand_{s}"].head) + turned(turned(fist - line[2], -own), turn)
            assert (is_at - goal).length < .02, (who, s, is_at, goal)
    rig.pose.bones["weapon"].scale = rig.pose.bones["blade"].scale = (1, max(.45, now.length / painted.length), 1)
    rig["Weapon behind the head"] = 0
    rig["Far arm behind the body"] = 0
    root = rig.pose.bones["root"]
    root.location = (0, 0, 0)
    bpy.context.view_layer.update()
    root.location = (0, min(B[f"foot_{s}"].tail_local.z for s in "rl") - min(rig.pose.bones[f"foot_{s}"].tail.z for s in "rl"), 0)
    rig.update_tag()
    return report


for i, name in enumerate(dict.fromkeys(k.split("|")[0] for k in TOLD)):
    for who in rigs:
        print(name, who, dress(who, TOLD[f"{name}|{who}"], TOLD[f"one hand|{who}"]))
        rigs[who].update_tag()
    S.frame_set(1)
    S.render.resolution_x, S.render.resolution_y = 3200, 1600
    S.render.filepath = f"{OUT}/follow-{i}.png"
    bpy.ops.render.render(write_still=True)
