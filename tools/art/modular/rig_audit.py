"""Virgo's audit of rig, action and limb swap (27 December 2026), as measurements and snapshots.
Usage: Blender -b PROJECT.blend -P rig_audit.py -- OUT_FOLDER PART OF
Every movement in four states: base, swapped limb, interrupted, flipped. Part 0 measures; all parts take snapshots."""
import json
import math
import sys
from pathlib import Path

import bpy

OUT, PART, OF = Path(sys.argv[sys.argv.index("--") + 1]), *map(int, sys.argv[sys.argv.index("--") + 2:][:2])
S = bpy.data.scenes["Character"]
RIGS = [o for o in S.objects if o.type == "ARMATURE"]
MARKS = sorted((m.frame, m.name) for m in S.timeline_markers)
SPAN = {n: (f, (MARKS[i + 1][0] if i + 1 < len(MARKS) else S.frame_end + 1) - 1) for i, (f, n) in enumerate(MARKS)}
LIMB = ["Limb: head", "Limb: torso"] + [f"Limb: {s} {n}" for n in ("upper arm", "forearm", "hand", "thigh", "lower leg", "foot") for s in ("right", "left")]
WEAR = ["Hood", "Shoulders", "Chest", "Arms", "Waist belt", "Legs", "Boots", "Cape", "Amulet", "Lantern"]
PEAK = {"idle": 12, "walk": 34, "run": 4, "cast": 18, "ready": 9, "attack": 9, "heavy": 16, "block": 6, "dodge": 8, "hit": 4, "down": 26, "victory": 10}
JOINTS = ["head", "upper_arm_r", "forearm_r", "hand_r", "upper_arm_l", "forearm_l", "hand_l", "thigh_r", "shin_r", "foot_r", "thigh_l", "shin_l", "foot_l", "spine_03"]
now = lambda o: o.evaluated_get(bpy.context.evaluated_depsgraph_get())


def joints(rig):
    p = now(rig).pose.bones
    return {b: tuple(p[b].head) for b in JOINTS} | {"grip": tuple(p["weapon"].head), "toe_r": tuple(p["toe_r"].tail), "toe_l": tuple(p["toe_l"].tail)}


def far(a, b):
    return max(math.dist(a[k], b[k]) for k in a)


def put(frame, bare=False, swapped=False, flipped=False):
    for r in RIGS:
        for n in LIMB:
            r[n] = int(swapped)
        for n in WEAR:
            if n in KEPT[r.name]:
                r[n] = 0 if bare else KEPT[r.name][n]
        r.scale.x = -1 if flipped else 1
        r.update_tag()
    S.frame_set(frame)


KEPT = {r.name: {n: r[n] for n in WEAR if n in r.keys()} for r in RIGS}
if PART == 0:
    out = {"moves": {}, "pairs": {}}
    rest = {r.name: {b: tuple(r.data.bones[b].head_local) for b in JOINTS} for r in RIGS}
    track = {r.name: {} for r in RIGS}
    put(1)
    for name, (a, b) in SPAN.items():
        for r in RIGS:
            track[r.name][name] = []
        for f in range(a, b + 1):
            S.frame_set(f)
            for r in RIGS:
                track[r.name][name].append(joints(r))
    # 1 anchors: the limb of the other body hangs on the same bones, in the same layer
    bad = []
    for r in RIGS:
        who = r.name.split("_")[0]
        for o in S.objects:
            if o.name.startswith(who + " ") and "/" in o.name:
                own = S.objects.get(f"{who} {o.name.split('/')[1].replace('lent_', '').replace('closed_', 'hand_')}")
                trunk = o.name.endswith(("torso", "under"))  # wider or longer, so it may touch one bone of the spine more
                same = own and (trunk or {g.name for g in own.vertex_groups} == {g.name for g in o.vertex_groups}) and abs(own.location.y - o.location.y) < 1e-6 and own.parent == o.parent
                if not same:
                    bad.append(o.name)
            if o.type == "MESH" and o.parent == r and not {g.name for g in o.vertex_groups} <= {b.name for b in r.data.bones}:
                bad.append(f"{o.name}: a bone that does not exist")
    out["anchors"] = bad
    # 3 a swap in the middle of a movement: the pose may not change
    jump = 0
    for name, (a, _) in SPAN.items():
        put(a + PEAK[name])
        before = [joints(r) for r in RIGS]
        put(a + PEAK[name], swapped=True)
        jump = max(jump, *(far(x, joints(r)) for x, r in zip(before, RIGS)))
    out["swap_jump"] = jump
    # 1 flipped: mirrored exactly
    put(SPAN["attack"][0] + 9)
    one = [joints(r) for r in RIGS]
    socket = [{o.name: now(o).matrix_world.translation.copy() for o in r.children if "socket_" in o.name} for r in RIGS]
    put(SPAN["attack"][0] + 9, flipped=True)
    out["flip"] = max(abs((now(S.objects[n]).matrix_world.translation.x - r.location.x) + (v.x - r.location.x)) + abs(now(S.objects[n]).matrix_world.translation.z - v.z) for r, d in zip(RIGS, socket) for n, v in d.items())
    put(1)
    for name in SPAN:
        row = {}
        for r in RIGS:
            t = track[r.name][name]
            step = [far(x, y) for x, y in zip(t, t[1:])]
            hand = [math.dist(x["grip"], y["grip"]) for x, y in zip(t, t[1:])]
            top = max(range(len(hand)), key=hand.__getitem__) if hand else 0
            ground = min(min(x["toe_r"][2], x["toe_l"][2], x["foot_r"][2], x["foot_l"][2]) for x in t)
            slip = 0
            for x, y in zip(t, t[1:]):
                for s in "rl":
                    if x[f"toe_{s}"][2] < ground + .02 and y[f"toe_{s}"][2] < ground + .02:
                        slip = max(slip, abs(y[f"toe_{s}"][0] - x[f"toe_{s}"][0]))
            row[r.name.split("_")[0]] = {"largest_step": round(max(step), 3), "from_rest": round(min(far({k: x[k] for k in JOINTS}, rest[r.name]) for x in t), 3), "peak_frame": top, "frames": len(t), "grip": round(max(abs(math.dist(x["grip"], x["hand_r"]) - math.dist(t[0]["grip"], t[0]["hand_r"])) for x in t), 4),
                                       "ground": round(ground, 3), "slip": round(slip, 3), "loop": round(far(t[0], t[-1]), 3)}
        out["moves"][name] = row
    for a in SPAN:  # from the liveliest moment of one movement into the start of any other
        for b in SPAN:
            if a != b:
                out["pairs"][f"{a}>{b}"] = round(max(far(track[r.name][a][min(PEAK[a], len(track[r.name][a]) - 1)], track[r.name][b][0]) for r in RIGS), 3)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "audit.json").write_text(json.dumps(out, indent=1))
# snapshots
OUT.mkdir(parents=True, exist_ok=True)
S.render.resolution_x, S.render.resolution_y = 960, 480
for o in S.objects:
    if o.type == "FONT":
        o.driver_remove("hide_render")
        o.hide_render = True
shots = [(n, state) for n in SPAN for state in ("base", "swapped", "flipped", "interrupted")]
for name, state in shots[PART::OF]:
    frame = SPAN[name][0] + PEAK[name]
    if state == "interrupted":  # hit in the liveliest moment: half way from there into the hit, as the rule for blending says
        put(frame)
        keep = {r.name: {b.name: (b.location.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in r.pose.bones} for r in RIGS}
        put(SPAN["hit"][0] + 2)
        ends = {r.name: {b.name: (b.location.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in r.pose.bones} for r in RIGS}
        for r in RIGS:
            r.animation_data.use_nla = False
            r["Painted run frame"], r["Weapon behind the head"] = 0, int(name in ("attack", "heavy"))
            for b in r.pose.bones:
                if not b.name.startswith("stance"):
                    (l, q, s), (l2, q2, s2) = keep[r.name][b.name], ends[r.name][b.name]
                    k = 1 if name == "run" else .5  # out of a painted frame it is a cut
                    b.location, b.rotation_quaternion, b.scale = l.lerp(l2, k), q.slerp(q2, k), s.lerp(s2, k)
            r.update_tag()
        bpy.context.view_layer.update()
    else:
        put(frame, bare=state == "swapped", swapped=state == "swapped", flipped=state == "flipped")
    S.render.filepath = str(OUT / f"{name}-{state}.png")
    bpy.ops.render.render(write_still=True)
    for r in RIGS:
        r.animation_data.use_nla = True
