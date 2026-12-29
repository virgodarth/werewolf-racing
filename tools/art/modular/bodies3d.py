"""Virgo's standard skeleton (standard_skeleton.csv, standard_sockets.csv) in the two 3D base bodies of model3d.py, with 14 limbs to exchange. No equipment.
Usage: Blender -b --factory-startup -P bodies3d.py -- MODEL OUT.blend PICTURES [FIT folder of fit3d.py or "-" [POSES folder of pose3d.py]]
Both bodies stand on the same bones. A limb of the other body is a shape key: the skin itself changes, so no gap can open."""
import csv
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector as V

MODEL, OUT, PICTURES, *FIT = map(Path, sys.argv[sys.argv.index("--") + 1:])
POSED, FIT = FIT[1:], [f for f in FIT[:1] if str(f) != "-"]
VIEWS = ["front", "front-right", "right", "back-right", "back", "back-left", "left", "front-left"]
FITS = {(w, v): np.load(FIT[0] / f"{w}-{v}.npz") for w in ("woman", "man") for v in VIEWS} if FIT else {}
MOVES = {(w, p, v): np.load(POSED[0] / f"{w}-{p}-{v}.npz") for w in ("woman", "man") for p in ("rest", "up", "back") for v in ("front", "back") if (POSED[0] / f"{w}-{p}-{v}.npz").exists()} if POSED else {}  # his paintings of a hanging arm (the man), a raised arm and one swung back
FISTS = np.load(POSED[0] / "hands.npz") if POSED and (POSED[0] / "hands.npz").exists() else {}  # his painted fist and grip (hand_paint.py)
MOVE_TONE = np.load(POSED[0] / "poses.npz") if POSED else {}
INFO, DATA = json.loads((MODEL / "bodies.json").read_text()), np.load(MODEL / "bodies.npz")
U, HERE = INFO["unit"], Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hand3d  # noqa: E402
J = {k: V(v) for k, v in INFO["joints"].items()}
PAPER, INK = (249, 246, 238), (58, 26, 28)
WHO = ("woman", "man")
SIDED = {"upper arm": "arm", "forearm": "arm", "hand": "arm", "thigh": "leg", "lower leg": "leg", "foot": "leg"}
LIMBS = ["Limb: head", "Limb: torso"] + [f"Limb: {side} {n}" for n in SIDED for side in ("right", "left")]
PARTS = sorted({k.split("|")[1] for k in DATA.files})
linear = lambda v: (v / 255 / 12.92) if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4
get = lambda who, part, what: DATA[f"{who}|{part}|{what}"]


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# --- the standard skeleton, the same for every role
def at(name, s):
    p = J[name]
    return V((p.x * (1 if s == "l" else -1), p.y, p.z))


def table(file):
    """Virgo's table as name -> (parent, exported). In a chain (name_01, name_02 ...) each bone hangs on the one before."""
    got = {}
    for row in csv.DictReader((HERE / file).open(encoding="utf-8")):
        names = row.get("ID / Name") or row["Socket Name"]
        if ".." in names:
            a, z = names.split("..")
            names = ", ".join(f"{a[:-2]}{i:02d}" for i in range(1, int(z[-2:]) + 1))
        names, before = names.split(", "), None
        parents = row["Parent"].split(" / ")
        for i, n in enumerate(names):
            parent = parents[i] if len(parents) > 1 else parents[0].replace("_l/r", n[-2:])
            if row["Category" if "Category" in row else "Group"] == "Dynamic" and before:
                parent = before
            got[n], before = (None if parent == "World" else parent, row.get("Export?", "Yes") == "Yes"), n
    return got


SPEC, SOCKETS = table("standard_skeleton.csv"), table("standard_sockets.csv")
assert sum(out for _, out in SPEC.values()) == 100 and len(SOCKETS) == 50, "the table has 100 bones to export and 50 sockets"


def face(x, r, s):
    """A place given in pixels of his sheet."""
    return V((x * U, (55 - s) * U, (INFO["sole"] - r) * U))


def bones():
    """Where every bone of the table begins and ends; between the two bodies, so that it lies in the middle of both."""
    b = {"root": (V((0, 0, 0)), V((0, .2, 0))), "cog_ctrl": (J["hip"], J["hip"] + V((0, -.2, 0))), "pelvis": (J["hip"], J["spine_01"]), "spine_01": (J["spine_01"], J["spine_02"]), "spine_02": (J["spine_02"], J["spine_03"]), "spine_03": (J["spine_03"], J["neck"]),
         "neck_01": (J["neck"], J["skull"]), "head": (J["skull"], J["crown"]), "jaw": (J["jaw"], J["chin"]), "lip_upper": (face(0, 107.5, 101), face(0, 107.5, 105)), "lip_lower": (face(0, 110.5, 100), face(0, 110.5, 104)),
         "tassel_01": (face(16, 232, 87), face(16, 248, 88)), "tassel_02": (face(16, 248, 88), face(16, 264, 88)), "skirt_f": (face(0, 236, 86), face(0, 270, 90)), "skirt_b": (face(0, 236, 28), face(0, 270, 24)), "skirt_l": (face(43, 236, 57), face(48, 270, 57)), "skirt_r": (face(-43, 236, 57), face(-48, 270, 57))}
    b |= {f"hair_{i:02d}": (face(0, r, s), face(0, r2, s2)) for i, ((r, s), (r2, s2)) in enumerate(zip(((60, 0), (90, 2), (120, 14), (150, 20)), ((90, 2), (120, 14), (150, 20), (180, 22))), 1)}
    for s, k in (("r", -1), ("l", 1)):
        sh, el, wr, hp, kn, an, ball, toe = (at(n, s) for n in ("shoulder", "elbow", "wrist", "thigh", "knee", "ankle", "ball", "toe"))
        tip, here = V(INFO["fingers"][s]["middle"][0]), lambda a, z, q, long=.12: (a.lerp(z, q), a.lerp(z, q + long))
        b |= {f"clavicle_{s}": (J["neck"] + V((.03 * k, -.02, -.05)), sh), f"upperarm_{s}": (sh, el), f"lowerarm_{s}": (el, wr), f"hand_{s}": (wr, tip), f"thigh_{s}": (hp, kn), f"calf_{s}": (kn, an), f"foot_{s}": (an, ball), f"ball_{s}": (ball, toe), f"toe_end_{s}": (toe, toe + (toe - ball) * .3),
              f"upperarm_twist_01_{s}": here(sh, el, .42), f"upperarm_twist_02_{s}": here(sh, el, .66), f"lowerarm_twist_01_{s}": here(el, wr, .62), f"lowerarm_twist_02_{s}": here(el, wr, .25), f"thigh_twist_01_{s}": here(hp, kn, .50), f"thigh_twist_02_{s}": here(hp, kn, .29), f"calf_twist_01_{s}": here(kn, an, .50), f"calf_twist_02_{s}": here(kn, an, .75),
              f"eye_{s}": (face(24 * k, 85, 88), face(24 * k, 85, 100)), f"brow_{s}": (face(24 * k, 64, 98), face(24 * k, 64, 104)), f"cheek_{s}": (face(28 * k, 100, 88), face(28 * k, 100, 94)), f"shoulder_pad_{s}": (sh + V((0, 0, .06)), sh + V((.08 * k, 0, .04))), f"hip_guard_{s}": (face(44 * k, 234, 57), face(48 * k, 256, 57))}
        b |= {f"cape_0{i}_{s}": (face(20 * k, r, 26), face(22 * k, r2, 22)) for i, (r, r2) in enumerate(((140, 185), (185, 230), (230, 275)), 1)}
        for f in ("thumb", "index", "middle", "ring", "pinky"):
            line = [V(p) for p in INFO["fingers"][s][f]]
            for i in range(3):
                b[f"{f}_0{i + 1}_{s}"] = line[i], line[i + 1]
    assert set(b) == set(SPEC), set(b) ^ set(SPEC)
    return b


BONES = bones()
FRAME = {s: [V(p) for p in INFO["fingers"][s]["frame"]] for s in "rl"}  # the wrist, then towards the fingers, to the thumb, out of the palm


def in_hand(s, x, y, z):
    """A place in the hand, in pixels: towards the fingers, to the thumb, out of the palm."""
    w, a, b, c = FRAME[s]
    return w + a * x + b * y + c * z


# a twist bone takes a part of a turn about the length of the limb: near the trunk it holds back, near hand and foot it goes along
TWISTS = {"upperarm_twist_01": ("upperarm", -.5), "upperarm_twist_02": ("upperarm", -.2), "thigh_twist_02": ("thigh", -.6), "thigh_twist_01": ("thigh", -.35), "lowerarm_twist_02": ("hand", .25), "lowerarm_twist_01": ("hand", .62), "calf_twist_01": ("foot", .35), "calf_twist_02": ("foot", .7)}


def skeleton(who, where):
    data = bpy.data.armatures.new(f"{who} standard skeleton")
    rig = bpy.data.objects.new(f"{who}_base", data)
    where.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name in SPEC:
        e = data.edit_bones.new(name)
        e.head, e.tail = BONES[name]
        hand = name.startswith(("hand", "thumb", "index", "middle", "ring", "pinky"))
        front = FRAME[name[-1]][3].normalized() if hand else V((0, -1, 0))
        if abs((e.tail - e.head).normalized().dot(front)) < .95:
            e.align_roll(front)  # so a joint bends about its own X, like a hinge
    for name, (parent, _) in SPEC.items():
        if parent:
            data.edit_bones[name].parent = data.edit_bones[parent]
            if name.startswith(("thumb", "index", "middle", "ring", "pinky")):
                data.edit_bones[name].inherit_scale = "NONE"  # a fuller finger must not skew the next bone
    bpy.ops.object.mode_set(mode="OBJECT")
    groups = {}
    for row in csv.DictReader((HERE / "standard_skeleton.csv").open(encoding="utf-8")):
        groups[row["ID / Name"].split(",")[0].split("..")[0]] = row["Category"]
    for name in SPEC:
        root = name if name in groups else next((g for g in (name[:-1] + "l", "lip_upper", "cape_01_l", "hair_01", "tassel_01", "skirt_f") if g in groups and g.split("_")[0] == name.split("_")[0]), None)
        kind = groups[root]
        (data.collections.get(kind) or data.collections.new(kind)).assign(data.bones[name])
        data.bones[name].use_deform = SPEC[name][1]
    for b in rig.pose.bones:
        b.rotation_mode = "QUATERNION"
    for s in "rl":
        for twist, (of, much) in TWISTS.items():
            c = rig.pose.bones[f"{twist}_{s}"].constraints.new("COPY_ROTATION")
            c.target, c.subtarget, c.influence, c.target_space, c.owner_space = rig, f"{of}_{s}", abs(much), "LOCAL", "LOCAL"
            c.use_x = c.use_z = False
            c.invert_y = much < 0
    data.display_type, rig.show_in_front = "STICK", True
    rig["View"] = 0
    rig.id_properties_ui("View").update(min=0, max=8, description="0: the plain 3D body. 1 to 8: fitted to his drawing of front, front-right, right ... front-left")
    for side in ("Right", "Left"):
        rig[f"{side} hand"] = 0.0
        rig.id_properties_ui(f"{side} hand").update(min=0, max=len(hand3d.POSES) - 1, description="0 relaxed, 1 open, 2 fist, 3 round a handle, 4 pointing; values between are on the way")
    for q in LIMBS:
        rig[q] = 0
        rig.id_properties_ui(q).update(min=0, max=1, description=f"0: the {who}'s own, 1: of the other body")
    mid = lambda n, k=.5: BONES[n][0].lerp(BONES[n][1], k)
    place = {"back_weapon": face(0, 165, 27), "back_primary": face(-12, 160, 27), "back_secondary": face(12, 160, 27), "backpack": face(0, 175, 27), "cape_root": face(0, 138, 33), "chest_rig": face(0, 168, 87), "neck_collar": face(0, 134, 66), "belt_l": face(43, 234, 57), "belt_r": face(-43, 234, 57), "belt_back": face(0, 234, 27), "belt_f": face(0, 234, 88),
             "head_hat": face(0, 0, 54), "head_crown": face(0, 22, 54), "visor_brow": face(0, 60, 108), "ear_l": face(54, 94, 44), "ear_r": face(-54, 94, 44), "face_mask": face(0, 104, 104), "eyes_camera": face(0, 85, 104), "eye_cam": face(0, 85, 116), "mouth_fx": face(0, 109, 106)}
    for i, (x, s_) in enumerate(((20, 87), (-20, 87), (38, 72), (-38, 72), (24, 30), (-24, 30)), 1):
        place[f"pouch_{i:02d}"] = face(x, 238, s_)
    for s, k in (("r", -1), ("l", 1)):
        ankle, ball, toe = at("ankle", s), at("ball", s), at("toe", s)
        place |= {f"hand_{s}": in_hand(s, 11, 0, 3), f"weapon_grip_{s}": in_hand(s, *hand3d.HANDLE[0]), f"weapon_off_{s}": in_hand(s, *hand3d.HANDLE[0]), f"muzzle_{s}": in_hand(s, 38, 0, 5), f"wrist_gear_{s}": mid(f"lowerarm_{s}", .85), f"thigh_holster_{s}": mid(f"thigh_{s}", .45) + V((.09 * k, 0, 0)), f"knee_pad_{s}": at("knee", s) + V((0, -.07, 0)),
                  f"shin_gear_{s}": mid(f"calf_{s}", .45) + V((0, -.06, 0)), f"foot_{s}": ankle, f"foot_sole_{s}": V((ball.x, (ankle.y + ball.y) / 2, 0)), f"toe_pivot_{s}": V((toe.x, toe.y, 0)), f"ik_foot_{s}": V((ankle.x, ankle.y, 0))}
    place = {f"socket_{n}": p for n, p in place.items()}
    assert set(place) == set(SOCKETS), set(place) ^ set(SOCKETS)
    for n, (bone, _) in SOCKETS.items():
        e = bpy.data.objects.new(f"{who} {n}", None)
        e.empty_display_type, e.empty_display_size = "ARROWS", .03
        where.objects.link(e)
        b = data.bones[bone]
        e.parent, e.parent_type, e.parent_bone = rig, "BONE", bone
        e.matrix_local = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted() @ Matrix.Translation(place[n])
        if bone.startswith("hand"):  # Y lies along a handle and comes out at the thumb, Z out of the palm: a weapon fits without turning
            _, x, y, z = FRAME[bone[-1]]
            z = z.normalized()
            y = (y - z * y.dot(z)).normalized()
            turned = Matrix((y.cross(z), y, z)).transposed().to_4x4()
            e.matrix_local = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted() @ Matrix.Translation(place[n]) @ turned
    return rig, len(place)


# --- which bones move a point, and to which limb it belongs
def leg_turned(owner, path, rig, s, way):
    """How far a thigh points forward or out, 0 hanging to 1 level, measured against the pelvis."""
    d = owner.driver_add(path).driver
    for name, bone, end, axis in (("ay", f"thigh_{s}", "tail", 1), ("by", f"thigh_{s}", "head", 1), ("ax", f"thigh_{s}", "tail", 0), ("bx", f"thigh_{s}", "head", 0)):
        v = d.variables.new()
        v.name = name
        v.targets[0].id, v.targets[0].data_path = rig, f'pose.bones["{bone}"].{end}[{axis}]'
    long = (BONES[f"thigh_{s}"][1] - BONES[f"thigh_{s}"][0]).length
    k = 1 if s == "l" else -1
    d.expression = f"min(1, max(0, (by - ay) / {long:.4f} * 1.1 - .1))" if way == "ahead" else f"min(1, max(0, (ax - bx) * {k} / {long:.4f} * 1.25 - .25))"


def armpit(who, p, s):
    """The bare skin inside an armhole swells towards the raised arm, so that it runs into it without a gap (shoulder-movement.webp)."""
    k = 1 if s == "l" else -1
    hole = smooth(0, 8, -DATA[f"{who}|torso|cloth"]) * (p[:, 0] * k > .1)
    high = np.clip((p[:, 2] - face(0, 174, 0).z) / (25 * U), 0, 1)
    # and the shirt's edge opens a little to the front and the back, or the thick of the arm would cover it
    edge = np.exp(-(DATA[f"{who}|torso|cloth"] / 5) ** 2) * smooth(21.5 * U, 24.5 * U, p[:, 0] * k) * smooth(face(0, 172, 0).z, face(0, 160, 0).z, p[:, 2]) * smooth(.01, .05, abs(p[:, 1] - face(0, 0, 53).y))
    return p + (hole * high * 8.5 * U)[:, None] * np.array([k, 0, .25]) + (edge * np.sign(p[:, 1] - face(0, 0, 53).y) * (4 if who == "man" else 2) * U)[:, None] * np.array([0, 1, 0])


# how far an arm is lifted (0 hanging, 1 up) and swung back, from the bone itself: true in every pose, however it was made
def lifted(owner, path, rig, s, low, high, back=False):
    d = owner.driver_add(path).driver

    def read(name, bone, end, axis):
        v = d.variables.new()
        v.name = name
        v.targets[0].id, v.targets[0].data_path = rig, f'pose.bones["{bone}"].{end}[{axis}]'
    long = (BONES[f"upperarm_{s}"][1] - BONES[f"upperarm_{s}"][0]).length
    if back:  # against the line from shoulder to shoulder, so a turned chest does not count
        for n, bone, end in (("a", f"upperarm_{s}", "tail"), ("b", f"upperarm_{s}", "head"), ("l", "upperarm_l", "head"), ("r", "upperarm_r", "head")):
            read(f"{n}x", bone, end, 0), read(f"{n}y", bone, end, 1)
        much = f"((ay - by) * (lx - rx) - (ax - bx) * (ly - ry)) / sqrt((lx - rx) ** 2 + (ly - ry) ** 2) / {long:.4f}"
    else:
        read("a", f"upperarm_{s}", "tail", 2), read("b", f"upperarm_{s}", "head", 2)
        much = f"(a - b) / {long:.4f}"
    d.expression = f"min(1, max(0, ({much} - {low}) / {high - low:.3f}))"


LONGER = 10  # points the hem of a lifted leg moves along the thigh


def shorts_give(p, s, way, cloth):
    """What the cloth of a leg does while the leg turns forward ("ahead") or out ("aside"): the part above the hip goes in under the shirt. The hem of a lifted leg
    reaches further along the thigh, to the front of the belly as in lifted-leg.webp. The skin under it goes in as well, or it would come through."""
    k = 1 if s == "l" else -1
    hip = np.array(at("thigh", s))
    q = p - hip
    if way == "ahead":  # the front above the hip turns up and back: it goes in; the seat behind stays full
        top = smooth(.055, -.02, -q[:, 2]) * smooth(-.02, .08, -q[:, 1])
        low = smooth(0, .05, -q[:, 2])
        in_ = low if cloth else 1 - smooth(.066, .088, -q[:, 2])  # the skin also above the hip
        move = np.stack([-k * .034 * top * (q[:, 0] * k > 0) - (0 if cloth else k * 10 * U * in_ * smooth(-.01, .03, q[:, 0] * k)), .02 * top + 6 * U * in_ * smooth(-.02, .06, -q[:, 1]), -LONGER * U * low * cloth], 1)
    else:  # the outer side above the hip turns up and in
        top = smooth(-.02, .06, q[:, 0] * k) * smooth(-.05, .02, q[:, 2])
        move = np.stack([-k * .03 * top, 0 * top, -.012 * top], 1)
    return p + move


def weights(who, part, p, t):
    kind, s = part.split("_")[0], part[-1]
    line = lambda *names: [np.array(at(n, s)) for n in names]
    one = np.ones(len(p))

    def past(a, b, c):
        """How far a point is beyond joint b, on the way from a to c."""
        u, w = (b - a) / np.linalg.norm(b - a), (c - b) / np.linalg.norm(c - b)
        return (p - b) @ ((u + w) / np.linalg.norm(u + w))

    def spread(W, bone, a, z, first, second):
        """The skin of a limb shared along its length with its two twist bones; first and second: (name, where)."""
        q = (p - a) @ (z - a) / ((z - a) @ (z - a))
        marks = sorted((first, second), key=lambda m: m[1])
        hat = lambda c, l, r: np.minimum(smooth(l, c, q), 1 - smooth(c, r, q))
        k1, k2 = hat(marks[0][1], marks[0][1] - .2, marks[1][1]), hat(marks[1][1], marks[0][1], marks[1][1] + .2)
        all_ = W[bone]
        W[f"{marks[0][0]}_{s}"], W[f"{marks[1][0]}_{s}"], W[bone] = all_ * k1, all_ * k2, all_ * (1 - k1 - k2)
    W = {}
    if kind == "head":  # with the neck, down into the collar
        up, low = smooth(-.035, .03, p[:, 2] - J["skull"].z), smooth(-.02, .03, p[:, 2] - J["neck"].z)
        face_ = smooth(.02, .07, -p[:, 1])  # the jaw hangs in front of the neck and goes with the head
        up = np.maximum(up, face_ * (p[:, 2] > J["skull"].z - .04))
        return {"head": up, "neck_01": (1 - up) * low, "spine_03": (1 - up) * (1 - low)}, {"Limb: head": one}
    if kind == "torso":
        chain, rest = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01"], one
        for a, b in zip(chain, chain[1:]):
            k = smooth(-.05, .05, p[:, 2] - BONES[b][0].z)
            W[a], rest = rest * (1 - k), rest * k
        k = smooth(.0, .05, p[:, 2] - J["skull"].z)
        W["neck_01"], W["head"] = rest * (1 - k), rest * k
        for s_, k_ in (("r", -1), ("l", 1)):  # straps and armholes go a little with the collar bone
            k = .55 * smooth(.06, .15, p[:, 0] * k_) * smooth(J["shoulder"].z - .13, J["shoulder"].z + .03, p[:, 2])
            for n in ("spine_02", "spine_03", "neck_01"):
                W[f"clavicle_{s_}"] = W.get(f"clavicle_{s_}", 0) + W[n] * k
                W[n] = W[n] * (1 - k)
        return W, {"Limb: torso": one}
    side = "left" if s == "l" else "right"
    if kind in ("leg", "foot", "shorts"):
        th, kn, an, ball = line("thigh", "knee", "ankle", "ball")
        hip, knee, ankle = one, one * 0, one * 0  # like the shoulder: thigh and leg of the shorts turn whole about the hip, inside a pelvis of their own, so nothing folds
        if kind != "shorts":
            knee, ankle = smooth(-.065, .065, past(th, kn, an)), smooth(-.03, .035, an[2] - p[:, 2])
        W["pelvis"], W[f"thigh_{s}"], W[f"calf_{s}"] = 1 - hip, hip * (1 - knee), hip * knee * (1 - ankle)
        foot, k = hip * knee * ankle, smooth(-.02, .02, ball[1] - p[:, 1])
        W[f"foot_{s}"], W[f"ball_{s}"] = foot * (1 - k), foot * k
        limbs = {"Limb: torso": one} if kind == "shorts" else {f"Limb: {side} thigh": 1 - hip * knee, f"Limb: {side} lower leg": hip * knee * (1 - ankle), f"Limb: {side} foot": foot}
        spread(W, f"thigh_{s}", th, kn, ("thigh_twist_02", .29), ("thigh_twist_01", .50))
        if kind != "shorts":
            spread(W, f"calf_{s}", kn, an, ("calf_twist_01", .50), ("calf_twist_02", .75))
        return W, limbs
    sh, el, wr = line("shoulder", "elbow", "wrist")  # the shoulder is a ball in the armhole: it turns whole, so nothing folds
    tip = np.array(BONES[f"hand_{s}"][1])
    arm, elbow, hand = one, smooth(-.055, .055, past(sh, el, wr)), smooth(-.03, .03, past(el, wr, tip))
    W = {f"clavicle_{s}": 1 - arm, f"upperarm_{s}": arm * (1 - elbow), f"lowerarm_{s}": arm * elbow * (1 - hand), f"hand_{s}": arm * elbow * hand}
    limbs = {f"Limb: {side} upper arm": 1 - arm * elbow, f"Limb: {side} forearm": W[f"lowerarm_{s}"], f"Limb: {side} hand": W[f"hand_{s}"]}
    spread(W, f"upperarm_{s}", sh, el, ("upperarm_twist_01", .42), ("upperarm_twist_02", .66)), spread(W, f"lowerarm_{s}", el, wr, ("lowerarm_twist_02", .25), ("lowerarm_twist_01", .62))
    for k in [k for k in DATA.files if k.startswith(f"woman|{part}|W|")]:  # the fingers take their share of the hand
        name = k.split("|")[3]
        if name != "hand":
            W[f"{name}_{s}"] = DATA[k] * W[f"hand_{s}"]
    if kind == "hand":
        W[f"hand_{s}"] = DATA[f"woman|{part}|W|hand"] * W[f"hand_{s}"]
    return W, limbs


# --- the skin
PICTURE, MATERIAL, LIKE = {}, {}, {"foot": "leg"}


def picture(name):
    if name not in PICTURE:
        PICTURE[name] = bpy.data.images.load(str((MODEL / f"{name}.png").resolve()))
        PICTURE[name].pack()
    return PICTURE[name]


def switched(node, rig, i):
    """1 while the body shows direction i."""
    d = node.outputs[0].driver_add("default_value").driver
    v = d.variables.new()
    v.name = "v"
    v.targets[0].id, v.targets[0].data_path = rig, '["View"]'
    d.expression = f"v == {i}"


def drawing(who, view, line=""):
    key = f"drawing {who} {view}{line}"
    if key not in PICTURE:
        PICTURE[key] = bpy.data.images.load(str((FIT[0] / "views" / f"{who}-{view}{line}.png").resolve()))
        PICTURE[key].pack()
    return PICTURE[key]


LINE_ = tuple(map(linear, INK))
SEAM = ((.0, (*LINE_, 0)), (.445, (*LINE_, 0)), (.465, (*LINE_, 1)), (.545, (*LINE_, 1)), (.565, (*LINE_, 0)), (.665, (*LINE_, 0)), (.68, (*LINE_, .42)), (.70, (*LINE_, .42)), (.715, (*LINE_, 0)))


def ramp(N, stops):
    """A value turned into a colour and how much of it."""
    r = N.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    while len(e) < len(stops):
        e.new(1)
    for q, (at_, colour) in zip(e, stops):
        q.position = at_
    for q, (_, colour) in zip(e, stops):
        q.color = colour
    return r


def blend(N, L, a, b, much):
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    L.new(much, mix.inputs[0]), L.new(a, mix.inputs[6]), L.new(b, mix.inputs[7])
    return mix.outputs[2]


def painted_hand(N, L, last, who, rig, side):
    """His painted fist or grip over the open hand, while the hand is in that pose; from the back, the thumb side and the palm, the best seen on top."""
    for pose, number in (("fist", 2), ("grip", 3)) if FISTS else ():
        on = N.new("ShaderNodeValue")
        driver(on.outputs[0], "default_value", rig, f"{'Right' if side == 'r' else 'Left'} hand", f"max(0, 1 - abs(v - {number}) * 4)")
        for view in ("back", "thumb", "palm"):
            look, cut, tex, tint, much = (N.new(f"ShaderNode{k}") for k in ("Attribute", "SeparateXYZ", "TexImage", "Mix", "Math"))
            key = f"hand {who} {pose} {view}"
            if key not in PICTURE:
                PICTURE[key] = bpy.data.images.load(str((POSED[0] / "hands" / f"{who}-{pose}-{view}.png").resolve()))
                PICTURE[key].pack()
            look.attribute_name, tex.image, tex.extension, much.operation = f"{pose} {view}", PICTURE[key], "EXTEND", "MULTIPLY"
            tint.data_type, tint.blend_type, tint.inputs[0].default_value = "RGBA", "MULTIPLY", 1
            tint.inputs[7].default_value = (*(linear(a) / linear(b) for a, b in zip(INFO["tone"][who], FISTS[f"{who}|{pose}|{view}|tone"])), 1)
            L.new(look.outputs["Vector"], cut.inputs[0]), L.new(look.outputs["Vector"], tex.inputs[0]), L.new(tex.outputs["Color"], tint.inputs[6])
            L.new(cut.outputs[2], much.inputs[0]), L.new(on.outputs[0], much.inputs[1])
            last = blend(N, L, last, tint.outputs[2], much.outputs[0])
    return last


def painted_move(N, L, last, who, rig, sides):
    """His painting of the moved shoulder over the plain skin: front or back view, whichever a point looks at; only while that arm is raised or swung back."""
    for move in [m for m in ("rest", "up", "back") if (who, m, "front") in MOVES]:  # the man's muscles always, the others over them
        colours, much = [], []
        for view in ("front", "back"):
            look, cut, tex, tint = (N.new(f"ShaderNode{k}") for k in ("Attribute", "SeparateXYZ", "TexImage", "Mix"))
            key = f"move {who} {move} {view}"
            if key not in PICTURE:
                PICTURE[key] = bpy.data.images.load(str((POSED[0] / f"{who}-{move}-{view}.png").resolve()))
                PICTURE[key].pack()
            look.attribute_name, tex.image, tex.extension = f"{move} {view}", PICTURE[key], "EXTEND"
            tint.data_type, tint.blend_type, tint.inputs[0].default_value = "RGBA", "MULTIPLY", 1  # in the skin tone of his turnaround
            tint.inputs[7].default_value = (*(linear(a) / linear(b) for a, b in zip(INFO["tone"][who], MOVE_TONE[f"{who}|{move}|{view}|tone"])), 1)
            L.new(look.outputs["Vector"], cut.inputs[0]), L.new(look.outputs["Vector"], tex.inputs[0]), L.new(tex.outputs["Color"], tint.inputs[6])
            colours.append(tint.outputs[2]), much.append(cut.outputs[2])
        front, more, near, on = (N.new("ShaderNodeMath") for _ in range(4))
        front.operation, more.operation, near.operation, on.operation = "SUBTRACT", "MAXIMUM", "MULTIPLY", "MULTIPLY"
        for a in (front, more):
            L.new(much[0], a.inputs[0]), L.new(much[1], a.inputs[1])
        near.inputs[1].default_value, near.use_clamp = 3, True
        L.new(more.outputs[0], near.inputs[0]), L.new(near.outputs[0], on.inputs[0])
        half = N.new("ShaderNodeMath")
        half.operation, half.use_clamp = "MULTIPLY_ADD", True
        half.inputs[1].default_value, half.inputs[2].default_value = 8, .5
        L.new(front.outputs[0], half.inputs[0])
        values = []
        for s in sides:
            v = N.new("ShaderNodeValue")
            v.outputs[0].default_value = 1
            if move != "rest":
                lifted(v.outputs[0], "default_value", rig, s, *((.12, .22) if move == "up" else (.30, .38)), back=move == "back")
            values.append(v.outputs[0])
        if len(sides) == 2:  # the trunk: which of the two arms a point belongs to
            side, pick = N.new("ShaderNodeAttribute"), N.new("ShaderNodeMix")
            side.attribute_name = "left"
            L.new(side.outputs["Fac"], pick.inputs[0]), L.new(values[0], pick.inputs[2]), L.new(values[1], pick.inputs[3])
            values = [pick.outputs[0]]
        L.new(values[0], on.inputs[1])
        last = blend(N, L, last, blend(N, L, colours[1], colours[0], half.outputs[0]), on.outputs[0])
    return last


def material(who, kind, rig, part=""):
    """His front, side and back view on one skin; the vertex colour says which of them a point looks at."""
    key = f"{who} {part if kind in ("arm", "hand") else kind} on {rig.name}"
    if key in MATERIAL:
        return MATERIAL[key]
    m = MATERIAL[key] = bpy.data.materials.new(key)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()
    share, split, glow, out = N.new("ShaderNodeAttribute"), N.new("ShaderNodeSeparateColor"), N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
    share.attribute_name = "share"
    L.new(share.outputs["Color"], split.inputs[0]), L.new(glow.outputs[0], out.inputs["Surface"])
    total = None
    for i, view in enumerate(("front", "side", "back")):
        file = f"{who}-{LIKE.get(kind, kind)}-{view}"
        if not (MODEL / f"{file}.png").exists():
            file = f"{who}-{LIKE.get(kind, kind)}-front"
        uv, tex, mul = N.new("ShaderNodeUVMap"), N.new("ShaderNodeTexImage"), N.new("ShaderNodeVectorMath")
        uv.uv_map, tex.image, tex.extension, mul.operation = view, picture(file), "EXTEND", "SCALE"
        L.new(uv.outputs[0], tex.inputs[0]), L.new(tex.outputs["Color"], mul.inputs[0]), L.new(split.outputs[i], mul.inputs["Scale"])
        if total is None:
            total = mul
        else:
            add = N.new("ShaderNodeVectorMath")
            L.new(total.outputs[0], add.inputs[0]), L.new(mul.outputs[0], add.inputs[1])
            total = add
    if kind == "torso":  # the tank top: cloth inside its edge, skin outside, his line on the edge and a thin seam beside it
        edge, on, seam_, skin_ = N.new("ShaderNodeAttribute"), ramp(N, ((.495, (0, 0, 0, 1)), (.505, (1, 1, 1, 1)))), ramp(N, SEAM), None
        edge.attribute_name = "cloth"
        L.new(edge.outputs["Fac"], on.inputs[0]), L.new(edge.outputs["Fac"], seam_.inputs[0])
        for i, view in enumerate(("front", "side", "back")):
            file = f"{who}-skin-{view}" if (MODEL / f"{who}-skin-{view}.png").exists() else f"{who}-skin-front"
            uv, tex, mul = N.new("ShaderNodeUVMap"), N.new("ShaderNodeTexImage"), N.new("ShaderNodeVectorMath")
            uv.uv_map, tex.image, tex.extension, mul.operation = view, picture(file), "EXTEND", "SCALE"
            L.new(uv.outputs[0], tex.inputs[0]), L.new(tex.outputs["Color"], mul.inputs[0]), L.new(split.outputs[i], mul.inputs["Scale"])
            if skin_ is None:
                skin_ = mul
            else:
                add = N.new("ShaderNodeVectorMath")
                L.new(skin_.outputs[0], add.inputs[0]), L.new(mul.outputs[0], add.inputs[1])
                skin_ = add
        tone, own = N.new("ShaderNodeRGB"), N.new("ShaderNodeAttribute")  # the armpit is on no drawing: the tone of the arm
        tone.outputs[0].default_value, own.attribute_name = (*map(linear, INFO["tone"][who]), 1), "touch"
        split_ = N.new("ShaderNodeSeparateColor")
        L.new(own.outputs["Color"], split_.inputs[0])
        skin_ = painted_move(N, L, blend(N, L, skin_.outputs[0], tone.outputs[0], split_.outputs[2]), who, rig, "rl")
        total = blend(N, L, blend(N, L, skin_, total.outputs[0], on.outputs[0]), seam_.outputs[0], seam_.outputs[1]).node
    touch, parts = N.new("ShaderNodeAttribute"), N.new("ShaderNodeSeparateColor")  # warm finger tips and toes, and the lines between them
    touch.attribute_name = "touch"
    L.new(touch.outputs["Color"], parts.inputs[0])
    last = total.outputs[2 if total.type == "MIX" else 0]
    for i, tone in enumerate(((236, 160, 140), (112, 52, 44))):
        mix = N.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        L.new(parts.outputs[1 - i], mix.inputs[0]), L.new(last, mix.inputs[6])
        mix.inputs[7].default_value = (*map(linear, tone), 1)
        last = mix.outputs[2]
    if kind == "arm":
        last = painted_move(N, L, last, who, rig, part[-1])
    if kind == "hand":
        tone = N.new("ShaderNodeRGB")
        tone.outputs[0].default_value = (*map(linear, INFO["tone"][who]), 1)
        last = blend(N, L, last, tone.outputs[0], parts.outputs[2])
        last = painted_hand(N, L, last, who, rig, part[-1])
    for i, view in enumerate(VIEWS if FITS else [], 1):  # in the directions he drew, his drawing itself where it shows the skin
        look, xyz, tex, on, much, mix = (N.new(f"ShaderNode{k}") for k in ("Attribute", "SeparateXYZ", "TexImage", "Value", "Math", "Mix"))
        look.attribute_name, tex.image, tex.extension, much.operation, mix.data_type = f"look {view}", drawing(who, view), "EXTEND", "MULTIPLY", "RGBA"
        switched(on, rig, i)
        L.new(look.outputs["Vector"], xyz.inputs[0]), L.new(look.outputs["Vector"], tex.inputs[0])
        L.new(xyz.outputs[2], much.inputs[0]), L.new(on.outputs[0], much.inputs[1]), L.new(much.outputs[0], mix.inputs[0])
        L.new(last, mix.inputs[6]), L.new(tex.outputs["Color"], mix.inputs[7])
        last = mix.outputs[2]
    L.new(last, glow.inputs["Color"])
    return m


def ink(rig, who):
    key = f"ink line {who} on {rig.name}"
    if key not in MATERIAL:
        m = MATERIAL[key] = bpy.data.materials.new(key)
        m.use_nodes = True
        N = m.node_tree.nodes
        N.clear()
        glow, out = N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
        glow.inputs["Color"].default_value = (*map(linear, INK), 1)
        L, last = m.node_tree.links, glow.outputs[0]
        for i, view in enumerate(VIEWS if FITS else [], 1):  # in his directions only round the whole body; the lines inside are his own
            look, on, much, place, across, up, both, tex, his, mix = (N.new(f"ShaderNode{k}") for k in ("Attribute", "Value", "Math", "TexCoord", "VectorMath", "VectorMath", "CombineXYZ", "TexImage", "Emission", "MixShader"))
            tex.image, tex.extension, place.object = drawing(who, view, "-line"), "EXTEND", rig
            turned, (right, down) = math.radians(FITS[who, view][f"{who}|{view}|knobs"][0]), FITS[who, view][f"{who}|{view}|shift"]
            for node, way, start, slot in ((across, V((math.cos(turned), -math.sin(turned), 0)) / (U * 220), .5 + right / 220, 0), (up, V((0, 0, 1)) / (U * 392), 1 - (385.5 + down) / 392, 1)):  # every point of the line takes his drawing at its own place
                add = N.new("ShaderNodeMath")
                node.operation, node.inputs[1].default_value, add.inputs[1].default_value = "DOT_PRODUCT", way, start
                L.new(place.outputs["Object"], node.inputs[0]), L.new(node.outputs["Value"], add.inputs[0]), L.new(add.outputs[0], both.inputs[slot])
            L.new(both.outputs[0], tex.inputs[0]), L.new(tex.outputs["Color"], his.inputs["Color"])
            look.attribute_name, much.operation = f"look {view}", "MULTIPLY"
            switched(on, rig, i)
            L.new(look.outputs["Alpha"], much.inputs[0]), L.new(on.outputs[0], much.inputs[1]), L.new(much.outputs[0], mix.inputs[0])
            L.new(last, mix.inputs[1]), L.new(his.outputs[0], mix.inputs[2])
            last = mix.outputs[0]
        L.new(last, out.inputs["Surface"])
        m.use_backface_culling = True
    return MATERIAL[key]


def driver(owner, path, rig, prop, words):
    d = owner.driver_add(path).driver
    v = d.variables.new()
    v.name = "v"
    v.targets[0].id, v.targets[0].data_path = rig, f'["{prop}"]'
    d.expression = words


def flesh(rig, wearer, who, part, where):
    p, f = get(who, part, "p"), get(who, part, "f")
    me = bpy.data.meshes.new(f"{wearer} {part}" + ("" if who == wearer else f" of the {who}"))
    me.from_pydata(p.tolist(), [], [q[:3] if q[2] == q[3] else q for q in f.tolist()])
    me.materials.append(material(who, part.split("_")[0], rig, part)), me.materials.append(ink(rig, who))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    corner = np.array([l.vertex_index for l in me.loops])
    for view in ("front", "side", "back"):
        me.uv_layers.new(name=view).data.foreach_set("uv", get(who, part, view)[corner].astype(np.float32).ravel())
    share = me.attributes.new("share", "FLOAT_COLOR", "POINT")
    share.data.foreach_set("color", np.concatenate([get(who, part, "share"), np.ones((len(p), 1))], 1).astype(np.float32).ravel())
    touch = me.attributes.new("touch", "FLOAT_COLOR", "POINT")
    touch.data.foreach_set("color", np.stack([get(who, part, "line"), get(who, part, "warm"), get(who, part, "plain"), 0 * p[:, 0] + 1], 1).astype(np.float32).ravel())
    for view in VIEWS if FITS else []:
        look = FITS[who, view][f"{who}|{view}|{who} {part}|look"].astype(np.float32)
        if part.startswith("shorts"):  # his hem lies a little higher in some directions: no second line under it
            hem = get(who, part, "t") > .9
            look[hem, 3], look[hem, 2] = 1, np.clip(look[hem, 2] * 3, 0, 1)
        me.attributes.new(f"look {view}", "FLOAT_COLOR", "POINT").data.foreach_set("color", look.ravel())
    if FISTS and part.startswith("hand"):
        for pose in ("fist", "grip"):
            for view in ("back", "thumb", "palm"):
                me.attributes.new(f"{pose} {view}", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", FISTS[f"{who}|{pose}|{view}"].ravel())
    if MOVES and part.startswith(("torso", "arm")):  # where each point lies in his paintings of the moved shoulder; the right side mirrors the left
        twin = np.arange(len(p))
        if part == "torso":
            left, right = np.nonzero(p[:, 0] >= 0)[0], np.nonzero(p[:, 0] < 0)[0]
            for q in np.array_split(right, 40):
                twin[q] = left[(((p[q] * (-1, 1, 1))[:, None] - p[left][None]) ** 2).sum(-1).argmin(1)]
            me.attributes.new("left", "FLOAT", "POINT").data.foreach_set("value", (p[:, 0] >= 0).astype(np.float32))
        for (w_, move, view), got in MOVES.items():
            if w_ == who:
                q = got["torso" if part == "torso" else "arm_l"][twin].copy()
                q[:, 2] = np.clip((q[:, 2] - .5) / .42, 0, 1) * (1 if part == "torso" else 1 - smooth(*{"up": (.36, .50), "back": (.62, .84), "rest": (.50, .62)}[move], get(who, part, "t")))  # a raised forearm twists, there his lines would slide; and not where he saw the skin only from the side: it would be stretched
                me.attributes.new(f"{move} {view}", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", q.astype(np.float32).ravel())
    if part == "torso":
        me.attributes.new("cloth", "FLOAT", "POINT").data.foreach_set("value", (.5 + get(who, part, "cloth") / 16).astype(np.float32))
    o = bpy.data.objects.new(me.name, me)
    where.objects.link(o)
    W, limbs = weights(who, part, p, get(who, part, "t"))
    total = sum(W.values())
    assert abs(total - 1).max() < 1e-6 and min(k.min() for k in W.values()) > -1e-9, (part, "weights do not add up")
    for b, k in W.items():
        if k.max() > .001:
            g = o.vertex_groups.new(name=b)
            for i in np.nonzero(k > .001)[0].tolist():
                g.add([i], float(k[i]), "REPLACE")
    g = o.vertex_groups.new(name="ink line")
    for i, k in enumerate(get(who, part, "ink").tolist()):
        g.add([i], k, "REPLACE")
    o.parent = rig
    own = who == wearer
    if part.startswith(("head", "torso", "shorts")):  # with their own face and clothes: a second piece, shown or not
        for path in ("hide_viewport", "hide_render"):
            driver(o, path, rig, next(iter(limbs)), "v != 0" if own else "v == 0")
    else:
        other = get(WHO[1 - WHO.index(who)], part, "p")
        assert abs(sum(limbs.values()) - 1).max() < 1e-6, part
        if part.startswith("leg"):  # inside the shorts the thigh stays his own, or it would come through the cloth
            hem = (INFO["sole"] - 268) * U
            limbs = {q: k * (1 - smooth(hem - .05, hem + .005, p[:, 2])) for q, k in limbs.items()}
        o.shape_key_add(name="own")
        for limb, k in limbs.items():
            key = o.shape_key_add(name=f"{limb} of the other")
            key.data.foreach_set("co", (p + (other - p) * k[:, None]).astype(np.float32).ravel())
            driver(key, "value", rig, limb, "v")
    if part == "torso":
        o.shape_key_add(name="own")
        for s_ in "rl":
            key = o.shape_key_add(name=f"armpit {s_}")
            key.data.foreach_set("co", armpit(who, p, s_).astype(np.float32).ravel())
            lifted(key, "value", rig, s_, -.55, .35)
    if part.startswith(("shorts", "leg")):
        if not o.data.shape_keys:
            o.shape_key_add(name="own")
        for way in ("ahead", "aside"):
            key = o.shape_key_add(name=f"leg {way}")
            key.data.foreach_set("co", shorts_give(p, part[-1], way, part.startswith("shorts")).astype(np.float32).ravel())
            leg_turned(key, "value", rig, part[-1], way)
    if FITS:  # the small correction for each direction he drew
        if not o.data.shape_keys:
            o.shape_key_add(name="own")
        for i, view in enumerate(VIEWS, 1):
            key = o.shape_key_add(name=f"view {view}")
            key.data.foreach_set("co", (p + FITS[who, view][f"{who}|{view}|{who} {part}"]).astype(np.float32).ravel())
            driver(key, "value", rig, "View", f"v == {i}")
    bend = o.modifiers.new("skeleton", "ARMATURE")
    bend.object, bend.use_deform_preserve_volume = rig, True
    line = o.modifiers.new("ink line", "SOLIDIFY")
    line.thickness, line.offset, line.use_flip_normals, line.use_rim, line.material_offset = INFO["line"] * U, 1, True, False, 1
    line.vertex_group = "ink line"
    if part.startswith(("arm", "hand")):  # in the directions he drew as thick as in his drawing, in poses finer towards the fingers, as on his hand sheet
        for path in ("show_viewport", "show_render"):
            driver(line, path, rig, "View", "v != 0")
        for name, what in (("fine ink line", "thin"), ("raised ink line", "raised")) if part.startswith("arm") else (("fine ink line", "thin"),):
            thin = o.modifiers.new(name, "SOLIDIFY")  # an arm lifted above level shows its underside: there the line runs on up to the armpit
            for k in ("thickness", "offset", "use_flip_normals", "use_rim", "material_offset"):
                setattr(thin, k, getattr(line, k))
            g = o.vertex_groups.new(name=name)
            for i, k in enumerate(get(who, part, what).tolist()):
                g.add([i], k, "REPLACE")
            thin.vertex_group = name
            for path in ("show_viewport", "show_render"):
                if part.startswith("hand"):
                    driver(thin, path, rig, "View", "v == 0")
                    continue
                lifted(thin, path, rig, part[-1], -.5, -.4)  # from half-way up
                d = thin.id_data.animation_data.drivers.find(f'modifiers["{name}"].{path}').driver
                v = d.variables.new()
                v.name = "v"
                v.targets[0].id, v.targets[0].data_path = rig, '["View"]'
                d.expression = f"v == 0 and {d.expression} {'>=' if what == 'raised' else '<'} .5"
    return o


def turn(rig, name, degrees, axis):
    b = rig.pose.bones[name]
    r = b.bone.matrix_local.to_quaternion()
    b.rotation_quaternion = r.inverted() @ Quaternion(axis, math.radians(degrees)) @ r


def hand_poses(rig):
    """The poses of his hand sheet as one short action; the property "Right hand" or "Left hand" picks the pose, and fingers can still be turned by hand."""
    act = bpy.data.actions.new(f"{rig.name} hand poses")
    act.use_fake_user = True
    rig.animation_data_create().action = act
    fingers = [f"{n}_0{i}" for n in hand3d.NAMES for i in (1, 2, 3)]
    for k, pose in enumerate(hand3d.POSES):
        turns = hand3d.from_relaxed(pose)
        for s in "rl":
            F = np.stack([np.array(v.normalized()) for v in FRAME[s][1:]], 1)
            for name in fingers:
                b = rig.pose.bones[f"{name}_{s}"]
                rest, was = b.bone.matrix_local.to_quaternion(), b.rotation_quaternion.copy()
                q = rest.inverted() @ Matrix((F @ turns[name] @ F.T).tolist()).to_quaternion() @ rest
                b.rotation_quaternion = q if k == 0 or q.dot(was) >= 0 else -q
                b.keyframe_insert("rotation_quaternion", frame=1 + k)
                much = hand3d.FULLER[pose] if not name.startswith("thumb") and not (pose == "pointing" and name.startswith("index")) else 1
                b.scale = (much, 1, much)
                b.keyframe_insert("scale", frame=1 + k)
    slot = rig.animation_data.action_slot
    rig.animation_data.action = None
    for s, side in (("r", "Right"), ("l", "Left")):
        for name in fingers:
            b = rig.pose.bones[f"{name}_{s}"]
            b.rotation_quaternion, b.scale = (1, 0, 0, 0), (1, 1, 1)
            c = b.constraints.new("ACTION")
            c.name, c.action, c.action_slot = "hand pose", act, slot
            c.use_eval_time, c.frame_start, c.frame_end, c.mix_mode = True, 1, len(hand3d.POSES), "BEFORE_SPLIT"
            driver(c, "eval_time", rig, f"{side} hand", f"v / {len(hand3d.POSES) - 1}")


# --- the scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Base bodies"
w = bpy.data.worlds.new("paper")
w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (*map(linear, PAPER), 1)
scene.world, scene.view_settings.view_transform = w, "Standard"
rigs, count = {}, 0
for who, x in (("woman", -.62), ("man", .62)):
    where = bpy.data.collections.new(f"Base {who}")
    scene.collection.children.link(where)
    rig, count = skeleton(who, where)
    for part in PARTS:
        flesh(rig, who, who, part, where)
        if part.startswith(("head", "torso", "shorts")):
            flesh(rig, who, WHO[1 - WHO.index(who)], part, where)
    rig.location.x = x
    hand_poses(rig)
    rigs[who] = rig
one, two = ({b.name: (*b.head_local, *b.tail_local) for b in r.data.bones} for r in rigs.values())
assert one == two, "the woman and the man must have the same skeleton"
cam = bpy.data.objects.new("game camera", bpy.data.cameras.new("game camera"))
cam.data.type, cam.data.ortho_scale = "ORTHO", 2.7
cam.location, cam.rotation_euler = (0, -8, .98), (math.pi / 2, 0, 0)
scene.collection.objects.link(cam)
scene.camera = cam
SIDE, UP, AHEAD = V((1, 0, 0)), V((0, 0, 1)), V((0, -1, 0))
# axis: SIDE swings forward and back (+ is back for what hangs down), AHEAD spreads
POSES = {
    "front": (0, {}), "front-right": (45, {}), "right": (90, {}), "back-right": (135, {}), "back": (180, {}), "back-left": (225, {}), "left": (270, {}), "front-left": (315, {}),
    "running": (55, {"pelvis": (12, SIDE), "spine_02": (6, SIDE), "head": (-10, SIDE), "thigh_r": (-62, SIDE), "calf_r": (62, SIDE), "foot_r": (-8, SIDE), "thigh_l": (34, SIDE), "calf_l": (62, SIDE), "foot_l": (22, SIDE),
                     "upperarm_r": (48, SIDE), "lowerarm_r": (-78, SIDE), "upperarm_l": (-46, SIDE), "lowerarm_l": (-82, SIDE)}),
    "arms up": (30, {"clavicle_r": (-26, AHEAD), "clavicle_l": (26, AHEAD), "upperarm_r": (-80, AHEAD), "upperarm_l": (80, AHEAD), "lowerarm_r": (-20, AHEAD), "lowerarm_l": (20, AHEAD), "thigh_l": (-40, SIDE), "calf_l": (70, SIDE), "thigh_r": (14, SIDE), "calf_r": (12, SIDE), "head": (-6, SIDE)}),
    "crouch": (35, {"pelvis": (22, SIDE), "spine_02": (10, SIDE), "head": (-24, SIDE), "thigh_r": (-105, SIDE), "calf_r": (112, SIDE), "thigh_l": (-70, SIDE), "calf_l": (118, SIDE), "foot_l": (10, SIDE), "foot_r": (-22, SIDE), "upperarm_r": (-38, SIDE), "lowerarm_r": (-26, SIDE), "upperarm_l": (-20, SIDE), "lowerarm_l": (-70, SIDE)}),
    "limbs exchanged": (45, {}), "limbs exchanged, running": None}
POSES["limbs exchanged, running"] = POSES["running"]
POSES["game view"] = (25, {})  # his three-quarter drawing fits the bodies best at 25 degrees, not at 45
# his stance in each of the 8 directions, found by fit3d.py: (bone, axis) in the order of its knobs
KNOBS = [("spine_01", SIDE), ("head", SIDE), ("head", UP)] + [(f"{b}_{s}", a) for s in "rl" for b, a in (("upperarm", AHEAD), ("upperarm", SIDE), ("lowerarm", AHEAD), ("lowerarm", SIDE), ("hand", AHEAD), ("hand", SIDE), ("thigh", SIDE), ("thigh", AHEAD), ("calf", SIDE), ("foot", UP), ("foot", SIDE))]


def stand_as_drawn(rig, who, view):
    x, shift = FITS[who, view][f"{who}|{view}|knobs"], FITS[who, view][f"{who}|{view}|shift"]
    turns = {}
    for (b, axis), k in zip(KNOBS, x[1:]):
        turns[b] = Quaternion(axis, math.radians(k)) @ turns.get(b, Quaternion())
    for b in rig.pose.bones:
        r = b.bone.matrix_local.to_quaternion()
        b.rotation_quaternion = r.inverted() @ turns.get(b.name, Quaternion()) @ r
    rig.rotation_euler.z = math.radians(x[0])
    rig.location.x, rig.location.z = PLACE[who] + shift[0] * U, -shift[1] * U


PLACE = {"woman": -.62, "man": .62}
for i, (name, (yaw, pose)) in enumerate(POSES.items()):
    f = 1 + 12 * i
    scene.timeline_markers.new(name, frame=f)
    for rig in rigs.values():
        for b in rig.pose.bones:
            turn(rig, b.name, 0, UP)
        for b, (k, axis) in pose.items():
            turn(rig, b, k, axis)
        rig.rotation_euler.z = math.radians(yaw)
        rig.location.z = 0
        bpy.context.view_layer.update()
        rig.location.x = PLACE[rig.name.split("_")[0]]
        rig.location.z = -min(min(rig.pose.bones[f"{n}_{s}"].tail.z, rig.pose.bones[f"{n}_{s}"].head.z - (.0 if n == "ball" else .11)) for n in ("ball", "foot") for s in "rl") + J["toe"].z if pose else 0  # the lower foot on the ground
        rig["View"] = 0
        if FITS and name in VIEWS:
            stand_as_drawn(rig, rig.name.split("_")[0], name)
            rig["View"] = VIEWS.index(name) + 1
        for side in ("Right", "Left"):
            rig[f"{side} hand"] = 2.0 if pose else 0.0
            rig.keyframe_insert(f'["{side} hand"]', frame=f)
        rig.keyframe_insert('["View"]', frame=f)
        for b in rig.pose.bones:
            b.keyframe_insert("rotation_quaternion", frame=f)
        for path in ("rotation_euler", "location"):
            rig.keyframe_insert(path, frame=f)
        for q in LIMBS:
            rig[q] = int("exchanged" in name and q not in ("Limb: head", "Limb: torso"))
            rig.keyframe_insert(f'["{q}"]', frame=f)
        for layer in rig.animation_data.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for c in bag.fcurves:
                        for k in c.keyframe_points:
                            k.interpolation = "CONSTANT"
scene.frame_end = 12 * len(POSES)
scene.frame_set(1)
scene.render.resolution_x, scene.render.resolution_y, scene.render.filter_size = 1200, 1000, 1.2
bpy.ops.wm.save_as_mainfile(filepath=str(OUT.resolve()), compress=True)
PICTURES.mkdir(parents=True, exist_ok=True)
told = {}
for i, name in enumerate(POSES):
    scene.frame_set(1 + 12 * i)
    told[name] = {who: {b.name: [round(v, 4) for q in (b.head, b.tail) for v in (rig.matrix_world @ q)] for b in rig.pose.bones} for who, rig in rigs.items()}
    scene.render.filepath = str(PICTURES / f"base-{i:02d}.png")
    bpy.ops.render.render(write_still=True)
scene.frame_set(1)
for i, (z, tilt) in enumerate(((6, 0), (-4, math.pi))):  # from above and from below
    cam.location, cam.rotation_euler = (0, 0, z), (tilt, 0, 0)
    scene.render.filepath = str(PICTURES / f"base-{len(POSES) + i:02d}.png")
    bpy.ops.render.render(write_still=True)
(PICTURES / "skeleton.json").write_text(json.dumps(told))
print(f"bodies OK: Virgo's skeleton, {sum(o for _, o in SPEC.values())} bones to export and cog_ctrl, {count} sockets, for both, {len(LIMBS)} limbs to exchange")
