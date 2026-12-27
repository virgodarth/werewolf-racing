"""Virgo's standard skeleton (standard_skeleton.csv, standard_sockets.csv) in the two 3D base bodies of model3d.py, with 14 limbs to exchange. No equipment.
Usage: Blender -b --factory-startup -P bodies3d.py -- MODEL OUT.blend PICTURES
Both bodies stand on the same bones. A limb of the other body is a shape key: the skin itself changes, so no gap can open."""
import csv
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector as V

MODEL, OUT, PICTURES = map(Path, sys.argv[sys.argv.index("--") + 1:][:3])
INFO, DATA = json.loads((MODEL / "bodies.json").read_text()), np.load(MODEL / "bodies.npz")
U, SEG, HERE = INFO["unit"], 40, Path(__file__).resolve().parent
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
    both = {p: (get("woman", p, "p") + get("man", p, "p")) / 2 for p in PARTS}
    ring = lambda p, i: V(both[p][i * SEG:(i + 1) * SEG].mean(0))
    b = {"root": (V((0, 0, 0)), V((0, .2, 0))), "cog_ctrl": (J["hip"], J["hip"] + V((0, -.2, 0))), "pelvis": (J["hip"], J["spine_01"]), "spine_01": (J["spine_01"], J["spine_02"]), "spine_02": (J["spine_02"], J["spine_03"]), "spine_03": (J["spine_03"], J["neck"]),
         "neck_01": (J["neck"], J["skull"]), "head": (J["skull"], J["crown"]), "jaw": (J["jaw"], J["chin"]), "lip_upper": (face(0, 107.5, 101), face(0, 107.5, 105)), "lip_lower": (face(0, 110.5, 100), face(0, 110.5, 104)),
         "tassel_01": (face(16, 232, 87), face(16, 248, 88)), "tassel_02": (face(16, 248, 88), face(16, 264, 88)), "skirt_f": (face(0, 236, 86), face(0, 270, 90)), "skirt_b": (face(0, 236, 28), face(0, 270, 24)), "skirt_l": (face(43, 236, 57), face(48, 270, 57)), "skirt_r": (face(-43, 236, 57), face(-48, 270, 57))}
    b |= {f"hair_{i:02d}": (face(0, r, s), face(0, r2, s2)) for i, ((r, s), (r2, s2)) in enumerate(zip(((60, 0), (90, 2), (120, 14), (150, 20)), ((90, 2), (120, 14), (150, 20), (180, 22))), 1)}
    for s, k in (("r", -1), ("l", 1)):
        sh, el, wr, hp, kn, an, ball, toe = (at(n, s) for n in ("shoulder", "elbow", "wrist", "thigh", "knee", "ankle", "ball", "toe"))
        tip, here = ring(f"arm_{s}", 51), lambda a, z, q, long=.12: (a.lerp(z, q), a.lerp(z, q + long))
        b |= {f"clavicle_{s}": (J["neck"] + V((.03 * k, -.02, -.05)), sh), f"upperarm_{s}": (sh, el), f"lowerarm_{s}": (el, wr), f"hand_{s}": (wr, tip), f"thigh_{s}": (hp, kn), f"calf_{s}": (kn, an), f"foot_{s}": (an, ball), f"ball_{s}": (ball, toe), f"toe_end_{s}": (toe, toe + (toe - ball) * .3),
              f"upperarm_twist_01_{s}": here(sh, el, .42), f"upperarm_twist_02_{s}": here(sh, el, .66), f"lowerarm_twist_01_{s}": here(el, wr, .62), f"lowerarm_twist_02_{s}": here(el, wr, .25), f"thigh_twist_01_{s}": here(hp, kn, .50), f"thigh_twist_02_{s}": here(hp, kn, .29), f"calf_twist_01_{s}": here(kn, an, .50), f"calf_twist_02_{s}": here(kn, an, .75),
              f"eye_{s}": (face(24 * k, 85, 88), face(24 * k, 85, 100)), f"brow_{s}": (face(24 * k, 64, 98), face(24 * k, 64, 104)), f"cheek_{s}": (face(28 * k, 100, 88), face(28 * k, 100, 94)), f"shoulder_pad_{s}": (sh + V((0, 0, .06)), sh + V((.08 * k, 0, .04))), f"hip_guard_{s}": (face(44 * k, 234, 57), face(48 * k, 256, 57))}
        b |= {f"cape_0{i}_{s}": (face(20 * k, r, 26), face(22 * k, r2, 22)) for i, (r, r2) in enumerate(((140, 185), (185, 230), (230, 275)), 1)}
        for f in ("thumb", "index", "middle", "ring", "pinky"):
            for i, (x, y) in enumerate(((2, 5), (5, 8), (8, 11)), 1):
                b[f"{f}_0{i}_{s}"] = ring(f"finger_{f}_{s}", x), ring(f"finger_{f}_{s}", y)
    assert set(b) == set(SPEC), set(b) ^ set(SPEC)
    return b


BONES = bones()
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
    for name, (parent, _) in SPEC.items():
        if parent:
            data.edit_bones[name].parent = data.edit_bones[parent]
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
        place |= {f"hand_{s}": mid(f"hand_{s}", .5), f"weapon_grip_{s}": mid(f"hand_{s}", .85), f"weapon_off_{s}": mid(f"hand_{s}", .7), f"muzzle_{s}": mid(f"middle_03_{s}", 1), f"wrist_gear_{s}": mid(f"lowerarm_{s}", .85), f"thigh_holster_{s}": mid(f"thigh_{s}", .45) + V((.09 * k, 0, 0)), f"knee_pad_{s}": at("knee", s) + V((0, -.07, 0)),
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
    return rig, len(place)


# --- which bones move a point, and to which limb it belongs
def weights(part, p, t):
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
    if kind in ("head", "ear"):
        return {"head": one}, {"Limb: head": one}
    if kind == "torso":
        chain, rest = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01"], one
        for a, b in zip(chain, chain[1:]):
            k = smooth(-.05, .05, p[:, 2] - BONES[b][0].z)
            W[a], rest = rest * (1 - k), rest * k
        k = smooth(.0, .05, p[:, 2] - J["skull"].z)
        W["neck_01"], W["head"] = rest * (1 - k), rest * k
        side = smooth(-.03, .03, p[:, 0])  # the seat goes a little with the thighs
        k = (1 - smooth(at("thigh", "l").z - .03, at("thigh", "l").z + .09, p[:, 2])) * .3 * W["pelvis"]
        W["thigh_l"], W["thigh_r"], W["pelvis"] = k * side, k * (1 - side), W["pelvis"] - k
        return W, {"Limb: torso": one}
    side = "left" if s == "l" else "right"
    if kind in ("leg", "shorts"):
        th, kn, an, ball = line("thigh", "knee", "ankle", "ball")
        hip, knee, ankle = smooth(-.075, .055, th[2] - p[:, 2]), one * 0, one * 0
        if kind == "leg":
            knee, ankle = smooth(-.05, .05, past(th, kn, an)), smooth(-.03, .035, an[2] - p[:, 2])
        W["pelvis"], W[f"thigh_{s}"], W[f"calf_{s}"] = 1 - hip, hip * (1 - knee), hip * knee * (1 - ankle)
        foot, k = hip * knee * ankle, smooth(-.02, .02, ball[1] - p[:, 1])
        W[f"foot_{s}"], W[f"ball_{s}"] = foot * (1 - k), foot * k
        limbs = {"Limb: torso": one} if kind == "shorts" else {f"Limb: {side} thigh": 1 - hip * knee, f"Limb: {side} lower leg": hip * knee * (1 - ankle), f"Limb: {side} foot": foot}
        spread(W, f"thigh_{s}", th, kn, ("thigh_twist_02", .29), ("thigh_twist_01", .50))
        if kind == "leg":
            spread(W, f"calf_{s}", kn, an, ("calf_twist_01", .50), ("calf_twist_02", .75))
        return W, limbs
    if kind == "finger":
        f = part.split("_")[1]
        a, b, c = smooth(.08, .22, t), smooth(.40, .50, t), smooth(.68, .78, t)
        return {f"hand_{s}": 1 - a, f"{f}_01_{s}": a - b, f"{f}_02_{s}": b - c, f"{f}_03_{s}": c}, {f"Limb: {side} hand": one}
    sh, el, wr = line("shoulder", "elbow", "wrist")
    tip = np.array(BONES[f"hand_{s}"][1])
    arm, elbow, hand = smooth(-.05, .05, (p - sh) @ ((el - sh) / np.linalg.norm(el - sh))), smooth(-.045, .045, past(sh, el, wr)), smooth(-.03, .03, past(el, wr, tip))
    W = {f"clavicle_{s}": 1 - arm, f"upperarm_{s}": arm * (1 - elbow), f"lowerarm_{s}": arm * elbow * (1 - hand), f"hand_{s}": arm * elbow * hand}
    limbs = {f"Limb: {side} upper arm": 1 - arm * elbow, f"Limb: {side} forearm": W[f"lowerarm_{s}"], f"Limb: {side} hand": W[f"hand_{s}"]}
    spread(W, f"upperarm_{s}", sh, el, ("upperarm_twist_01", .42), ("upperarm_twist_02", .66)), spread(W, f"lowerarm_{s}", el, wr, ("lowerarm_twist_02", .25), ("lowerarm_twist_01", .62))
    return W, limbs


# --- the skin
PICTURE, MATERIAL = {}, {}


def picture(name):
    if name not in PICTURE:
        PICTURE[name] = bpy.data.images.load(str((MODEL / f"{name}.png").resolve()))
        PICTURE[name].pack()
    return PICTURE[name]


def material(who, kind):
    """His front, side and back view on one skin; the vertex colour says which of them a point looks at."""
    key = f"{who} {kind}"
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
        file = f"{who}-{'arm' if kind == 'finger' else kind}-{view}"
        if not (MODEL / f"{file}.png").exists():
            file = f"{who}-{'arm' if kind == 'finger' else kind}-front"
        uv, tex, mul = N.new("ShaderNodeUVMap"), N.new("ShaderNodeTexImage"), N.new("ShaderNodeVectorMath")
        uv.uv_map, tex.image, tex.extension, mul.operation = view, picture(file), "EXTEND", "SCALE"
        L.new(uv.outputs[0], tex.inputs[0]), L.new(tex.outputs["Color"], mul.inputs[0]), L.new(split.outputs[i], mul.inputs["Scale"])
        if total is None:
            total = mul
        else:
            add = N.new("ShaderNodeVectorMath")
            L.new(total.outputs[0], add.inputs[0]), L.new(mul.outputs[0], add.inputs[1])
            total = add
    L.new(total.outputs[0], glow.inputs["Color"])
    return m


def ink():
    if "ink line" not in MATERIAL:
        m = MATERIAL["ink line"] = bpy.data.materials.new("ink line")
        m.use_nodes = True
        N = m.node_tree.nodes
        N.clear()
        glow, out = N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
        glow.inputs["Color"].default_value = (*map(linear, INK), 1)
        m.node_tree.links.new(glow.outputs[0], out.inputs["Surface"])
        m.use_backface_culling = True
    return MATERIAL["ink line"]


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
    me.materials.append(material(who, part.split("_")[0])), me.materials.append(ink())
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    corner = np.array([l.vertex_index for l in me.loops])
    for view in ("front", "side", "back"):
        me.uv_layers.new(name=view).data.foreach_set("uv", get(who, part, view)[corner].astype(np.float32).ravel())
    share = me.attributes.new("share", "FLOAT_COLOR", "POINT")
    share.data.foreach_set("color", np.concatenate([get(who, part, "share"), np.ones((len(p), 1))], 1).astype(np.float32).ravel())
    o = bpy.data.objects.new(me.name, me)
    where.objects.link(o)
    W, limbs = weights(part, p, get(who, part, "t"))
    total = sum(W.values())
    assert abs(total - 1).max() < 1e-6 and min(k.min() for k in W.values()) > -1e-9, (part, "weights do not add up")
    for b, k in W.items():
        if k.max() > .001:
            g = o.vertex_groups.new(name=b)
            for i in np.nonzero(k > .001)[0].tolist():
                g.add([i], float(k[i]), "REPLACE")
    o.parent = rig
    own = who == wearer
    if part.startswith(("head", "ear", "torso", "shorts")):  # with their own face and clothes: a second piece, shown or not
        for path in ("hide_viewport", "hide_render"):
            driver(o, path, rig, next(iter(limbs)), "v != 0" if own else "v == 0")
    else:
        other = get(WHO[1 - WHO.index(who)], part, "p")
        assert abs(sum(limbs.values()) - 1).max() < 1e-6, part
        o.shape_key_add(name="own")
        for limb, k in limbs.items():
            key = o.shape_key_add(name=f"{limb} of the other")
            key.data.foreach_set("co", (p + (other - p) * k[:, None]).astype(np.float32).ravel())
            driver(key, "value", rig, limb, "v")
    bend = o.modifiers.new("skeleton", "ARMATURE")
    bend.object, bend.use_deform_preserve_volume = rig, True
    line = o.modifiers.new("ink line", "SOLIDIFY")
    line.thickness, line.offset, line.use_flip_normals, line.use_rim, line.material_offset = INFO["line"] * U * (.55 if part.startswith("finger") else 1), 1, True, False, 1
    return o


def turn(rig, name, degrees, axis):
    b = rig.pose.bones[name]
    r = b.bone.matrix_local.to_quaternion()
    b.rotation_quaternion = r.inverted() @ Quaternion(axis, math.radians(degrees)) @ r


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
        if part.startswith(("head", "ear", "torso", "shorts")):
            flesh(rig, who, WHO[1 - WHO.index(who)], part, where)
    rig.location.x = x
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
    "arms up": (30, {"upperarm_r": (-105, AHEAD), "upperarm_l": (105, AHEAD), "lowerarm_r": (-20, AHEAD), "lowerarm_l": (20, AHEAD), "thigh_l": (-40, SIDE), "calf_l": (70, SIDE), "thigh_r": (14, SIDE), "calf_r": (12, SIDE), "head": (-6, SIDE)}),
    "crouch": (35, {"pelvis": (22, SIDE), "spine_02": (10, SIDE), "head": (-24, SIDE), "thigh_r": (-105, SIDE), "calf_r": (112, SIDE), "thigh_l": (-70, SIDE), "calf_l": (118, SIDE), "foot_l": (10, SIDE), "foot_r": (-22, SIDE), "upperarm_r": (-38, SIDE), "lowerarm_r": (-26, SIDE), "upperarm_l": (-20, SIDE), "lowerarm_l": (-70, SIDE)}),
    "limbs exchanged": (45, {}), "limbs exchanged, running": None}
POSES["limbs exchanged, running"] = POSES["running"]
POSES["game view"] = (25, {})  # his three-quarter drawing fits the bodies best at 25 degrees, not at 45
for i, (name, (yaw, pose)) in enumerate(POSES.items()):
    f = 1 + 12 * i
    scene.timeline_markers.new(name, frame=f)
    for rig in rigs.values():
        for b in rig.pose.bones:
            turn(rig, b.name, 0, UP)
        for b, (k, axis) in pose.items():
            turn(rig, b, k, axis)
        for finger in ("index", "middle", "ring", "pinky") if pose else ():
            for s, k in (("r", 1), ("l", -1)):
                for q in (1, 2, 3):
                    turn(rig, f"{finger}_0{q}_{s}", 40 * k, AHEAD)
        rig.rotation_euler.z = math.radians(yaw)
        rig.location.z = 0
        bpy.context.view_layer.update()
        rig.location.z = -min(min(rig.pose.bones[f"{n}_{s}"].tail.z, rig.pose.bones[f"{n}_{s}"].head.z - (.0 if n == "ball" else .11)) for n in ("ball", "foot") for s in "rl") + J["toe"].z if pose else 0  # the lower foot on the ground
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
bpy.ops.wm.save_as_mainfile(filepath=str(OUT.resolve()), compress=True)
PICTURES.mkdir(parents=True, exist_ok=True)
scene.render.resolution_x, scene.render.resolution_y, scene.render.filter_size = 1200, 1000, 1.2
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
