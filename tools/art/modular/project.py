"""The Blender project of the modular character: Virgo's painted parts as flat pieces on a skeleton.

Usage: Blender -b --factory-startup -P project.py -- LAYERS OUT.blend | LAYERS --self-test
LAYERS: the folder export.py wrote. Every slot, the hair and the eyes are switches: select a skeleton, then Object
Properties > Custom Properties. Shoulders, Arms and Legs have a second choice. The timeline shows idle, walk, run and cast. One direction only: the one he painted.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector as V

LAYERS, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
LAYERS = Path(LAYERS).resolve()
DATA = json.loads((LAYERS / "layers.json").read_text())
UNIT, GROUND, MIDDLE = 214.0, 462.0, 178.0  # px a unit; the canvas's ground line and middle
SLOTS = ["head", "shoulders", "chest", "arms", "waist", "legs", "feet", "back", "neck", "main_hand", "off_hand", "belt"]
SWITCHES = SLOTS + ["hair", "sigil", "eyes", "brows", "mouth", "over"]
LABEL = {"head": "Hood", "shoulders": "Shoulders", "chest": "Tunic", "arms": "Arms", "waist": "Waist belt", "legs": "Legs", "feet": "Boots", "back": "Cape", "neck": "Amulet", "main_hand": "Main hand", "off_hand": "Off-hand: astrolabe",
         "belt": "Lantern", "hair": "Hair", "sigil": "Forehead sigil", "eyes": "Eyes", "brows": "Brows", "mouth": "Mouth", "over": "Hand turned over"}
CHOICES = {"main_hand": "0 empty, 1 aura staff, 2 war axe", "shoulders": "0 none, 1 star mantle, 2 bone pauldrons", "arms": "0 bare, 1 wide sleeves, 2 bracers", "legs": "0 bare, 1 robe skirt, 2 leggings", "eyes": "0 as painted, 1 neutral, 2 shut, 3 casting glow, 4 half shut, 5 wide, 6 laughing", "brows": "0 as painted, 1 neutral, 2 angry, 3 raised, 4 sad", "mouth": "0 as painted, 1 smile, 2 open"}
FACE = {"eyes": 6, "brows": 4, "mouth": 2}
# piece: (order from back to front, bone, shown when). Names in the rules are the switches.
PIECES = {
    "back": (1, "cape", "back"), "hood_back": (2, "head", "head"),
    "leg_l": (4, "leg_l", "legs == 0 and not feet"), "leg_l_bare": (4, "leg_l", "legs == 0 and feet or legs == 1 and not feet"), "stocking_l": (4, "leg_l", "legs == 1 and feet"), "legging_l": (4.5, "leg_l", "legs == 2"),
    "arm_l": (6, "arm_l", "arms != 1 and not off_hand"), "arm_l_stump": (6, "arm_l", "arms != 1 and off_hand"), "arm_l_up": (6, "arm_l", "arms == 1 and not chest and shoulders == 0"),
    "leg_r": (7, "leg_r", "legs == 0 and not feet"), "leg_r_bare": (7, "leg_r", "legs == 0 and feet or legs == 1 and not feet"), "stocking_r": (7, "leg_r", "legs == 1 and feet"), "legging_r": (7.5, "leg_r", "legs == 2"),
    "arm_r_up": (8, "arm_r", "arms == 1 and not chest and shoulders == 0"),
    "torso": (10, "torso", ""), "wrap": (11, "skirt", "legs == 2"),
    "boot_l": (17, "foot_l", "feet"), "boot_r": (17.2, "foot_r", "feet"), "legs": (18, "skirt", "legs == 1"), "chest": (19, "spine", "chest"), "sleeve_l": (20, "sleeve_l", "arms == 1"), "sleeve_r": (21, "sleeve_r", "arms == 1"),
    "bracer_l": (6.5, "forearm_l", "arms == 2"), "waist": (22, "waist", "waist"), "lantern_large": (23, "lantern", "belt"), "shoulders": (24, "spine_03", "shoulders == 1"), "pauldrons": (24.5, "spine_03", "shoulders == 2"), "neck_item": (25, "spine_03", "neck"),
    "hair": (29, "hair", "hair and not head"), "head": (28, "head", "not hair"), "head_hooded": (30, "head", "hair and head"),
    "skin_eyes": (31, "head", "eyes > 0"), "skin_brows": (31.2, "head", "brows > 0"), "skin_mouth": (31.4, "head", "mouth > 0"),
    "sigil-violet_0": (32, "head", "sigil and not hair and eyes != 3"), "sigil-cast_0": (33, "head", "sigil and eyes == 3 and not hair"),
    "eye-neutral": (34, "eyes", "eyes == 1"), "eye-blink": (34, "head", "eyes == 2"), "eye-cast": (34, "eyes", "eyes == 3"), "eye-half": (34, "eyes", "eyes == 4"), "eye-wide": (34, "eyes", "eyes == 5"), "eye-smile": (34, "head", "eyes == 6"),
    "brow-neutral": (37, "head", "brows == 1"), "brow-angry": (37, "head", "brows == 2"), "brow-raised": (37, "head", "brows == 3"), "brow-sad": (37, "head", "brows == 4"),
    "mouth-smile_0": (39, "jaw", "mouth == 1"), "mouth-open_0": (39, "jaw", "mouth == 2"), "hood": (40, "head", "head"),
    "astrolabe_large": (43, "sleeve_l", "arms == 1 and off_hand"), "hand_l_dressed": (44, "sleeve_l", "arms == 1 and off_hand"), "hand_open": (19.5, "sleeve_l", "arms == 1 and not off_hand"),
    "astrolabe_bare": (45, "hand_l", "arms != 1 and off_hand"), "hand_bare": (46, "hand_l", "arms != 1 and off_hand"),
    "arm_r": (8, "arm_r", "arms != 1 and not main_hand"), "arm_r_stump": (8, "arm_r", "arms != 1 and main_hand"), "arm_r_fore": (41, "arm_r", "arms != 1 and not main_hand"), "arm_r_stumpfore": (41, "arm_r", "arms != 1 and main_hand"), "bracer_r": (41.5, "forearm_r", "arms == 2"),
    "aura_staff": (47, "weapon_sleeve", "arms == 1 and main_hand == 1"), "axe_sleeve": (47, "weapon_sleeve", "arms == 1 and main_hand == 2"), "axe_bare": (49, "weapon", "arms != 1 and main_hand == 2"), "fist_r": (48, "sleeve_r", "arms == 1"), "staff_bare": (49, "weapon", "arms != 1 and main_hand == 1"),
    "fist_bare": (50, "hand_r", "arms != 1 and main_hand and not over"), "fist_over": (50, "hand_r", "arms != 1 and main_hand and over")}


def spot(p, y=0.0):
    return V(((p[0] - MIDDLE) / UNIT, y, (GROUND - p[1]) / UNIT))


def material(path):
    m = bpy.data.materials.new(path.stem)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links
    n.clear()
    t, e, c, mix, o = (n.new(f"ShaderNode{k}") for k in ("TexImage", "Emission", "BsdfTransparent", "MixShader", "OutputMaterial"))
    t.image = bpy.data.images.load(str(path), check_existing=True)
    t.extension = "CLIP"
    link.new(t.outputs["Color"], e.inputs["Color"])
    link.new(t.outputs["Alpha"], mix.inputs[0])
    link.new(c.outputs[0], mix.inputs[1])
    link.new(e.outputs[0], mix.inputs[2])
    link.new(mix.outputs[0], o.inputs[0])
    m.surface_render_method = "BLENDED"
    return m


def collection(name, scene):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def card(name, path, box, where, order, grid=(1, 1)):
    x0, y0, x1, y1 = box
    a, b = spot((x0, y0)), spot((x1, y1))
    nx, nz = grid
    verts = [(a.x + (b.x - a.x) * i / nx, 0, a.z + (b.z - a.z) * k / nz) for k in range(nz + 1) for i in range(nx + 1)]
    faces = [(k * (nx + 1) + i, (k + 1) * (nx + 1) + i, (k + 1) * (nx + 1) + i + 1, k * (nx + 1) + i + 1) for k in range(nz) for i in range(nx)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name="UVMap")
    for loop in me.loops:
        i, k = loop.vertex_index % (nx + 1), loop.vertex_index // (nx + 1)
        uv.data[loop.index].uv = (i / nx, 1 - k / nz)
    me.materials.append(material(path))
    o = bpy.data.objects.new(name, me)
    o.location.y = -order * .004
    where.objects.link(o)
    return o


def skeleton(body, scene, where):
    j = {n: spot(p) for n, p in DATA[body]["joints"].items()}
    hip = (j["hip_r"] + j["hip_l"]) / 2
    n, crown = j["neck"], j["neck"] + V((.02, 0, .62))
    at = [hip.lerp(n, q) for q in (.22, .48, .74)]
    bones = {"root": (None, V((0, 0, 0)), V((0, 0, .12))), "pelvis": ("root", hip, at[0]), "spine_01": ("pelvis", at[0], at[1]), "spine_02": ("spine_01", at[1], at[2]), "spine_03": ("spine_02", at[2], n),
             "neck": ("spine_03", n, n + V((.008, 0, .07))), "head": ("neck", n + V((.008, 0, .07)), crown), "jaw": ("head", n + V((.06, 0, .16)), n + V((.12, 0, .07)))}
    for s, x in (("r", -5), ("l", 47)):
        e = n + V((x / UNIT, 0, 50 / UNIT))
        bones[f"eye_{s}"] = ("head", e, e + V((0, 0, .06)))
    for s in "rl":
        sh, el, wr, tip = (j[f"{q}_{s}"] for q in ("shoulder", "elbow", "wrist", "tip"))
        hp, kn, an, toe = (j[f"{q}_{s}"] for q in ("hip", "knee", "ankle", "toe"))
        bones |= {f"clavicle_{s}": ("spine_03", n - V((0, 0, .03)), sh), f"upper_arm_{s}": (f"clavicle_{s}", sh, el), f"forearm_{s}": (f"upper_arm_{s}", el, wr), f"hand_{s}": (f"forearm_{s}", wr, wr.lerp(tip, .45)),
                  f"thigh_{s}": ("pelvis", hp, kn), f"shin_{s}": (f"thigh_{s}", kn, an), f"foot_{s}": (f"shin_{s}", an, an.lerp(toe, .62)), f"toe_{s}": (f"foot_{s}", an.lerp(toe, .62), toe),
                  f"elbow_twist_{s}": (f"upper_arm_{s}", el, el + (wr - el) * .3), f"wrist_twist_{s}": (f"forearm_{s}", wr, wr + (tip - wr) * .2), f"knee_twist_{s}": (f"thigh_{s}", kn, kn + (an - kn) * .3), f"ankle_twist_{s}": (f"shin_{s}", an, an + (toe - an) * .3)}
        way = (tip - wr).normalized()
        side = V((-way.z, 0, way.x)) * (1 if s == "l" else -1)  # towards the thumb
        for finger, off, start, long in (("thumb", -.030, .22, .058), ("index", -.012, .48, .080), ("fingers", .012, .48, .080)):
            go = (way - side * .55).normalized() if finger == "thumb" else way
            a, parent = wr + way * (tip - wr).length * start + side * off, f"hand_{s}"
            for k, part in enumerate((.42, .32, .26), 1):
                b = a + go * long * part
                bones[f"{finger}_0{k}_{s}"] = (parent, a, b)
                a, parent = b, f"{finger}_0{k}_{s}"
    # what swings, and the arms in their sleeves, painted raised
    way = (j["wrist_r"] - j["elbow_r"]).normalized()
    grip = j["wrist_r"] + way * 36 * .478 * (1.12 if body == "male" else 1.0) / UNIT  # the middle of the fist
    wide_ = 1 if body == "female" else 1.18
    bones |= {"cape_01": ("spine_03", n - V((0, 0, .1)), hip), "cape_02": ("cape_01", hip, hip - V((0, 0, .5))), "hair_01": ("head", n + V((-.12, 0, .18)), n + V((-.16, 0, -.12))), "hair_02": ("hair_01", n + V((-.16, 0, -.12)), n + V((-.18, 0, -.42))),
              "arm_r": ("spine_03", n + V((-.24, 0, -.12)), n + V((-.44, 0, -.38))), "arm_l": ("spine_03", n + V((.20, 0, -.10)), n + V((.46, 0, -.20))), "weapon": ("hand_r", grip, grip + V((0, 0, .2))),
              "weapon_sleeve": ("arm_r", n + V((-.4355 * wide_, 0, -.389)), n + V((-.4355 * wide_, 0, -.19))), "lantern": ("pelvis", n + V((.17, 0, -.36)), n + V((.25, 0, -.70)))}
    data = bpy.data.armatures.new(f"{body}_skeleton")
    rig = bpy.data.objects.new(f"{body}_rig", data)
    where.objects.link(rig)
    bpy.context.window.scene = scene
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (parent, a, b) in bones.items():
        e = data.edit_bones.new(name)
        e.head, e.tail = a, b
        if parent:
            e.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    data.display_type, rig.show_in_front = "STICK", True
    for k in SWITCHES:
        if k in CHOICES:
            rig[LABEL[k]] = 0 if k in FACE else 1 if body == "female" or k == "main_hand" else 2
            rig.id_properties_ui(LABEL[k]).update(min=0, max=FACE.get(k, 2), description=CHOICES[k])
        else:
            rig[LABEL[k]] = body == "female" and k != "over" or k not in ("head", "hair", "sigil", "chest", "neck", "off_hand", "belt") and k != "over"
    B_, mid = data.bones, lambda b, k=.5: data.bones[b].head_local.lerp(data.bones[b].tail_local, k)
    sockets = {"socket_head": ("head", mid("head", 1)), "socket_face": ("head", n + V((.10, 0, .22))), "socket_neck": ("neck", n), "socket_chest": ("spine_03", mid("spine_03")), "socket_back": ("spine_03", mid("spine_03", .8)), "socket_pelvis": ("pelvis", hip)}
    for s, x in (("r", -1), ("l", 1)):
        sockets |= {f"socket_shoulder_{s}": (f"clavicle_{s}", j[f"shoulder_{s}"]), f"socket_forearm_{s}": (f"forearm_{s}", mid(f"forearm_{s}")), f"socket_hand_{s}": (f"hand_{s}", grip if s == "r" else mid("hand_l", 1)),
                    f"socket_belt_{s}": ("pelvis", hip + V((.17 * x, 0, .04))), f"socket_foot_{s}": (f"foot_{s}", j[f"ankle_{s}"])}

    def empty(name, kind, size, at, bone=None):
        e = bpy.data.objects.new(f"{body} {name}", None)
        e.empty_display_type, e.empty_display_size = kind, size
        where.objects.link(e)
        e.parent = rig
        if bone:
            e.parent_type, e.parent_bone = "BONE", bone
            e.location = (B_[bone].matrix_local @ Matrix.Translation((0, B_[bone].length, 0))).inverted() @ at
        else:
            e.location = at
        return e
    for name, (bone, at_) in sockets.items():
        empty(name, "CIRCLE", .025, at_, bone)
    # handles to pull, off until "Pull handles" is on: the movements use the bones themselves
    rig["Pull handles"] = False
    rig.id_properties_ui("Pull handles").update(description="hands, feet, body and eyes follow the round handles")

    def wired(c, path="influence"):
        d = c.driver_add(path).driver
        v = d.variables.new()
        v.name = "s_on"
        v.targets[0].id, v.targets[0].data_path = rig, '["Pull handles"]'
        d.expression = "s_on"
    for name, bone in (("hand_r", "forearm_r"), ("hand_l", "forearm_l"), ("foot_r", "shin_r"), ("foot_l", "shin_l")):
        h = empty(f"pull {name}", "SPHERE", .05, B_[bone].tail_local.copy())
        c = rig.pose.bones[bone].constraints.new("IK")
        c.target, c.chain_count = h, 2
        wired(c)
        for b in (rig.pose.bones[bone], rig.pose.bones[bone].parent):  # bends only in the plane of the picture
            axes = b.bone.matrix_local.to_3x3()
            flat = max("xyz", key=lambda q: abs(axes.col["xyz".index(q)].y))
            for q in "xyz":
                setattr(b, f"lock_ik_{q}", q != flat)
    c = rig.pose.bones["pelvis"].constraints.new("COPY_LOCATION")
    c.target = empty("pull body", "CUBE", .06, hip)
    wired(c)
    look = empty("pull eyes", "CIRCLE", .04, n + V((.21, 0, .34)))
    for s in "rl":
        c = rig.pose.bones[f"eye_{s}"].constraints.new("DAMPED_TRACK")
        c.target, c.track_axis = look, "TRACK_Y"
        wired(c)
        c.influence = 0
    for s in "rl":  # half the bend in the middle of a joint, so that it stays round
        for twist, lower in ((f"elbow_twist_{s}", f"forearm_{s}"), (f"wrist_twist_{s}", f"hand_{s}"), (f"knee_twist_{s}", f"shin_{s}"), (f"ankle_twist_{s}", f"foot_{s}")):
            c = rig.pose.bones[twist].constraints.new("COPY_ROTATION")
            c.target, c.subtarget, c.influence = rig, lower, .5
            c.target_space = c.owner_space = "LOCAL_OWNER_ORIENT" if False else "LOCAL"
    return rig


def shown(rig, o, rule):
    for path in ("hide_viewport", "hide_render"):
        d = o.driver_add(path).driver
        words = [w for w in SWITCHES if w in rule.replace("(", " ").replace(")", " ").split()]
        for w in words:
            v = d.variables.new()
            v.name = f"s_{w}"
            v.targets[0].id, v.targets[0].data_path = rig, f'["{LABEL[w]}"]'
        d.expression = "not (" + " ".join(f"s_{w}" if w in words else w for w in rule.replace("(", "( ").replace(")", " )").split()) + ")"


def along(p, chain, rig):
    """A bend that stays round: every point goes with the two bones it lies between, and with the half-turned one in the joint."""
    B_ = rig.data.bones
    names, joints = chain
    best = None
    for i, n in enumerate(names):
        a, b = B_[n].head_local, B_[n].tail_local
        u = max(0, min(1, (p - a).dot(b - a) / (b - a).length_squared))
        d = (p - a - (b - a) * u).length
        if best is None or d < best[0] - 1e-6:
            best = (d, i, (p - a).dot((b - a).normalized()), (b - a).length)
    _, i, down, long = best
    band, out = .050, {}
    if i == 0 and names[0].startswith("upper_arm") and down < .075:  # the cap of the shoulder stays with the body
        k = max(0, min(1, (down + .035) / .11))
        k = k * k * (3 - 2 * k)
        s = names[0][-1]
        return {names[0]: k, f"clavicle_{s}": 1 - k}
    if i > 0 and down < band:  # just below a joint
        k = max(0, min(1, .5 + down / (2 * band)))
        out = {names[i]: max(0, 2 * k - 1), joints[i - 1]: 1 - abs(2 * k - 1), names[i - 1]: max(0, 1 - 2 * k)}
    elif i < len(names) - 1 and long - down < band:  # just above the next one
        k = max(0, min(1, .5 - (long - down) / (2 * band)))
        out = {names[i + 1]: max(0, 2 * k - 1), joints[i]: 1 - abs(2 * k - 1), names[i]: max(0, 1 - 2 * k)}
    else:
        out = {names[i]: 1.0}
    return out


def weights(o, bone, at, rig):
    """How every point goes with the bones: limbs, cloth and hair bend, metal and wood are stiff."""
    left, right = min(v.co.x for v in o.data.vertices), max(v.co.x for v in o.data.vertices)
    lo, hi = min(v.co.z for v in o.data.vertices), max(v.co.z for v in o.data.vertices)
    B_ = rig.data.bones
    out = []
    for v in o.data.vertices:
        p = V((v.co.x, 0, v.co.z))
        down = (hi - v.co.z) / max(hi - lo, 1e-6)
        soft = lambda a, b: min(max((down - a) / (b - a), 0), 1)
        if bone in ("arm_r", "arm_l") and "arm" in o.name.split(" ")[1]:
            s = bone[-1]
            w = along(p, ([f"upper_arm_{s}", f"forearm_{s}", f"hand_{s}"], [f"elbow_twist_{s}", f"wrist_twist_{s}"]), rig)
            tip = B_[f"hand_{s}"].tail_local
            far = (p - tip).dot((tip - B_[f"hand_{s}"].head_local).normalized())
            if far > -.012 and w.get(f"hand_{s}", 0) > .5:  # the fingers
                near = min((n for n in ("thumb", "index", "fingers")), key=lambda n: min((p - B_[f"{n}_0{k}_{s}"].tail_local).length for k in (1, 2, 3)))
                k = 1 if far < .022 else 2 if far < .044 else 3
                w = {f"{near}_0{k}_{s}": 1.0}
            out.append(w)
        elif bone in ("leg_r", "leg_l"):
            s = bone[-1]
            w = along(p, ([f"thigh_{s}", f"shin_{s}", f"foot_{s}"], [f"knee_twist_{s}", f"ankle_twist_{s}"]), rig)
            tip = B_[f"foot_{s}"].tail_local
            if "bare" not in o.name and (p - tip).dot((tip - B_[f"foot_{s}"].head_local).normalized()) > 0 and w.get(f"foot_{s}", 0) > .5:
                w = {f"toe_{s}": 1.0}
            out.append(w)
        elif bone in ("torso", "spine", "waist"):
            line = [B_[n].head_local.z for n in ("pelvis", "spine_01", "spine_02", "spine_03", "neck")]
            names = ["pelvis", "spine_01", "spine_02", "spine_03", "neck"]
            z, w = p.z, {}
            if z <= line[0]:
                w = {"pelvis": 1.0}
            elif z >= line[4]:
                w = {"neck": min(1, (z - line[4]) / .06), "spine_03": 1 - min(1, (z - line[4]) / .06)}
            else:
                i = max(k for k in range(4) if z >= line[k])
                k = (z - line[i]) / (line[i + 1] - line[i])
                w = {names[i]: 1 - k * .5, names[max(i - 1, 0)]: 0.0}
                w[names[min(i + 1, 3)]] = w.get(names[min(i + 1, 3)], 0) + k * .5
            if bone == "torso" and z < line[0] - .02:  # the hem of the shorts goes a little with the legs
                k = min((line[0] - .02 - z) / .12, 1) * .45
                s = "l" if p.x > at.x else "r"
                k *= min(abs(p.x - at.x) / .05, 1)
                w = {"pelvis": 1 - k, f"thigh_{s}": k}
            out.append(w)
        elif bone == "skirt":
            side = min(max((v.co.x - at.x) / .30 + .5, 0), 1)
            k = soft(.10, .95) * .55
            out.append({"pelvis": 1 - k, "thigh_l": k * side, "thigh_r": k * (1 - side)})
        elif bone == "cape":
            a, b = soft(.05, .5), soft(.45, 1)
            out.append({"spine_03": 1 - a, "cape_01": a * (1 - b), "cape_02": a * b})
        elif bone == "hair":
            outer = min(max((abs(v.co.x - at.x - .03) - .12) / .14, 0), 1) * soft(.45, .8)
            out.append({"head": 1 - outer, "hair_01": outer * (1 - soft(.7, 1)), "hair_02": outer * soft(.7, 1)})
        elif bone == "eyes":
            out.append({"eye_r" if o.name.endswith("_0") else "eye_l": 1.0})
        else:
            out.append({bone.replace("sleeve_", "arm_") if bone.startswith("sleeve_") else bone: 1.0})
    return out


def character(body, x, scene):
    where = collection(f"Character {body}", scene)
    rig = skeleton(body, scene, where)
    at = (rig.data.bones["thigh_r"].head_local + rig.data.bones["thigh_l"].head_local) / 2
    layers = DATA[body]["layers"]
    parts = collection(f"{body} pieces", scene)
    for name, (order, bone, rule) in PIECES.items():
        files = [name] if name in layers else [f"{name}_0", f"{name}_1"]
        for f in files:
            if f not in layers:
                raise SystemExit(f"{body}: no picture for {f}")
            o = card(f"{body} {f}", LAYERS / body / f"{f}.png", layers[f], parts, order, {"skirt": (10, 12), "cape": (10, 12), "hair": (12, 12), "spine": (1, 10), "waist": (1, 6), "torso": (14, 40), "arm_r": (14, 44), "arm_l": (14, 44), "leg_r": (12, 48), "leg_l": (12, 48)}.get(bone, (1, 1)))
            for i, w in enumerate(weights(o, bone, at, rig)):
                for b, share in w.items():
                    if share > 0:
                        (o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i], share, "ADD")
            mod = o.modifiers.new("skeleton", "ARMATURE")
            mod.object = rig
            o.parent = rig
            o.hide_select = True
            if rule:
                shown(rig, o, rule)
    rig.location.x = x
    return rig


# --- the movements ---------------------------------------------------------------------------------------------------------
WRIST = []  # how far each wrist would have to bend, for the self-test


def pose(rig, frame, turns, lift=0.0, shift=0.0, **switch):
    """turns: bone -> degrees in the plane of the picture, clockwise as he sees it."""
    turns = dict(turns)
    if "staff" in turns:  # its angle as seen, whatever the arm does
        staff = turns.pop("staff")
        body = sum(turns.get(b, 0) for b in ("root", "pelvis", "spine_01", "spine_02", "spine_03"))
        arm = body + turns.get("upper_arm_r", 0) + turns.get("forearm_r", 0)
        a, b = (rig.data.bones["forearm_r"].head_local, rig.data.bones["forearm_r"].tail_local)
        way = math.degrees(math.atan2(a.x - b.x, a.z - b.z)) + arm  # the forearm as seen: 0 down, 90 to the left
        off = (staff + (80 if not switch.get("over") else -80) - way + 180) % 360 - 180
        turns["hand_r"] = max(-45, min(45, off))  # no wrist bends further
        WRIST.append((rig.name, frame, off))
        turns["weapon"] = staff - arm - turns["hand_r"]
        sleeve = turns.pop("staff_s", staff) - body - turns.get("arm_r", 0)
        WRIST.append((rig.name, frame, sleeve))
        turns["weapon_sleeve"] = sleeve
    for b in rig.pose.bones:
        r = rig.data.bones[b.name].matrix_local.to_quaternion()
        b.rotation_mode = "QUATERNION"
        b.rotation_quaternion = r.inverted() @ Quaternion((0, 1, 0), math.radians(turns.get(b.name, 0))) @ r
        b.keyframe_insert("rotation_quaternion", frame=frame)
    root = rig.pose.bones["root"]
    root.location = (0, 0, 0)
    bpy.context.view_layer.update()
    rest = min(rig.data.bones[f"foot_{s}"].tail_local.z for s in "rl")
    low = min(rig.pose.bones[f"foot_{s}"].tail.z for s in "rl")
    root.location = (shift, lift + rest - low if lift is not None else .17, 0)  # the lower foot stands on the ground; None: the whole body lies
    root.keyframe_insert("location", frame=frame)
    if switch.get("eyes") is not None and frame != 1:  # the whole face plays: casting, hurt, or calm again
        switch |= {3: {"brows": 2, "mouth": 1}, 2: {"brows": 4, "mouth": 2}}.get(switch["eyes"], {"brows": 0, "mouth": 0})
    for k, v in switch.items():
        rig[LABEL[k]] = v
        rig.keyframe_insert(f'["{LABEL[k]}"]', frame=frame)


def idle(p, who):
    s, c, soft = math.sin(p), math.cos(p), who == "female"  # she rests on one hip and sways; he stands broad and breathes in the chest
    return {"pelvis": 2.2 + 1.2 * s if soft else 0, "thigh_r": -3 if soft else 5, "thigh_l": -1 if soft else -5, "shin_l": 3 if soft else 0, "staff": .8 * s, "spine_01": .8 * s, "spine_02": .8 * s, "head": -1.8 * s, "upper_arm_r": 3 + 2 * s, "upper_arm_l": -2 * s, "forearm_r": 40 + 2 * c, "forearm_l": -2 * c, "arm_r": 1.2 * s, "arm_l": -1.8 * s, "cape_01": 1.5 * c, "cape_02": 2.5 * s, "hair_01": 1.5 * c, "hair_02": 3 * s, "lantern": 3 * s}, .004 * s


def gait(p, big, who):
    """big: 1 a walk, 2 a run. He faces front right, so forward is to the right and a little down."""
    s, c, run = math.sin(p), math.cos(p), big - 1
    soft = who == "female"  # she: narrower steps, hips that sway, arms close; he: wide steps, shoulders that roll, arms out
    swing = (13 if soft else 15) + 8 * run
    knee = lambda q: max(math.cos(q), 0) ** 1.3 * (16 + 26 * run)  # bent while the leg comes forward
    t = {"thigh_r": swing * -s - 3 * run, "thigh_l": swing * s - 3 * run, "shin_r": knee(p), "shin_l": knee(p + math.pi), "foot_r": -.35 * knee(p) + 4 * s, "foot_l": -.35 * knee(p + math.pi) - 4 * s,
         "upper_arm_r": 3 + (8 + 2 * run) * s, "upper_arm_l": -(13 + 9 * run) * s, "forearm_r": 40 + 4 * s, "forearm_l": -12 - 16 * run - 6 * s, "arm_r": (3 + 3 * run) * s, "arm_l": -(3.5 + 3 * run) * s,
         "staff": 3 + 9 * run + 3 * s, "pelvis": (3.0 if soft else .8) * s, "spine_01": 1.5 + 3 * run, "spine_02": 1.5 + 3.5 * run - (1.6 if soft else 3.4) * s, "head": -2 - 4.5 * run + 1.2 * s + 1.2 * math.sin(2 * p), "cape_01": 4 + 9 * run + 2.5 * math.sin(2 * p - .8), "cape_02": 7 + 14 * run + 4 * math.sin(2 * p - 1.6),
         "hair_01": 3 + 7 * run + 2 * math.sin(2 * p - .8), "hair_02": 6 + 12 * run + 4 * math.sin(2 * p - 1.6), "lantern": (8 + 6 * run) * math.sin(p - .7)}
    return t, .045 * run * max(math.sin(2 * p + .6), 0) ** 2  # both feet off the ground twice in a running step


HOLD = {"upper_arm_r": 3, "forearm_r": 40}
CASTING = [(0, HOLD | {"staff": 0}, 0), (8, {"staff": 6, "spine_01": 2, "spine_02": 3, "head": 4, "arm_l": 8, "arm_r": 4, "upper_arm_l": 10, "forearm_l": -10, "upper_arm_r": 8, "forearm_r": 44}, 0),
           (18, {"staff": -8, "spine_01": -3, "spine_02": -3, "head": -5, "arm_l": -14, "arm_r": -5, "upper_arm_l": -30, "forearm_l": -42, "upper_arm_r": 16, "forearm_r": 40, "cape_01": 8, "cape_02": 13, "hair_01": 7, "hair_02": 12, "lantern": -8}, 3),
           (34, {"staff": -6, "spine_01": -2, "spine_02": -3, "head": -4, "arm_l": -12, "arm_r": -4, "upper_arm_l": -27, "forearm_l": -38, "upper_arm_r": 14, "forearm_r": 40, "cape_01": 4, "cape_02": 7, "hair_01": 4, "hair_02": 6, "lantern": 5}, 3), (47, HOLD | {"staff": 0}, 0)]
def grip(rig, long):
    """Between the key poses too: in every frame the hand turns over when that is easier, and the staff stays where a wrist can hold it."""
    scene, rows, side = bpy.context.scene, [], False
    seen = lambda b: math.degrees(math.atan2(b.tail.x - b.head.x, b.tail.z - b.head.z))
    near = lambda a: (a + 180) % 360 - 180
    a, b = rig.data.bones["forearm_r"].head_local, rig.data.bones["forearm_r"].tail_local
    rest = math.degrees(math.atan2(a.x - b.x, a.z - b.z))
    for f in range(1, long + 2):
        scene.frame_set(f)
        p = rig.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones
        way, staff = seen(p["forearm_r"]) + 180, seen(p["weapon"])
        best = None
        for over in (False, True):
            off = near(staff - way + (80 if not over else -80))
            held = max(-44, min(44, off))
            cost = abs(off - held) + (12 if over != side else 0)
            if best is None or cost < best[0]:
                best = (cost, over, held, way)
        side = best[1]
        rows.append((f, *best[1:]))
    for f, over, held, way in rows:
        arm = way - rest
        staff = way - (80 if not over else -80) + held
        for name, turn in (("hand_r", held), ("weapon", near(staff - arm - held))):
            b = rig.pose.bones[name]
            r = rig.data.bones[name].matrix_local.to_quaternion()
            b.rotation_quaternion = r.inverted() @ Quaternion((0, 1, 0), math.radians(turn)) @ r
            b.keyframe_insert("rotation_quaternion", frame=f)
        rig[LABEL["over"]] = over
        rig.keyframe_insert(f'["{LABEL["over"]}"]', frame=f)


MOVES = {"idle": 48, "walk": 32, "run": 20, "cast": 48}
# Combat, designed for later. Each: frames at 24 a second; the frame that must read as a black shape; (frame, turns, lift, shift, eyes)
# right arm: upper, forearm; left arm: upper, forearm; the right and the left arm in her sleeves
arms = lambda r, fr, l, fl, sr=0, sl=0: {"upper_arm_r": r, "forearm_r": fr, "upper_arm_l": l, "forearm_l": fl, "arm_r": sr, "arm_l": sl}
wide = lambda k: {"thigh_r": 13 * k, "thigh_l": -13 * k, "shin_r": -9 * k, "shin_l": 9 * k, "foot_r": -4 * k, "foot_l": 4 * k}
back = lambda k: {"cape_01": 10 * k, "cape_02": 16 * k, "hair_01": 8 * k, "hair_02": 13 * k}  # cloth and hair stay behind
READY = {"staff": -10, "staff_s": 2, "spine_01": 4, "spine_02": 4, "head": -5} | arms(6, 30, -18, -32, -4, -3) | wide(1)
GUARD = {"over": 1, "staff": 50, "staff_s": -31, "spine_01": -10, "spine_02": -5, "head": 10} | arms(-12, -48, -46, -78, -50, 0) | wide(.5) | {"cape_01": 28, "cape_02": 39, "hair_01": 14, "hair_02": 20}
WON = {"staff": 8, "staff_s": -14, "spine_01": -6, "spine_02": -10, "head": -9} | arms(96, -8, -126, -18, 40, -14) | wide(1.3) | back(-2.2)
COMBAT = {
    "ready": (36, 9, [(0, READY, 0, 0, 0), (18, READY | {"spine_01": 6, "head": -7}, -.006, 0, 0), (36, READY, 0, 0, 0)]),
    "attack": (24, 9, [(0, READY, 0, 0, 0), (5, {"staff": -36, "staff_s": -30, "spine_01": -8, "spine_02": -10, "head": 6} | arms(62, -18, -30, -24, 22, 8) | wide(1.2) | back(-.5), 0, -.05, 0),
                       (9, {"over": 1, "staff": 58, "staff_s": -34, "spine_01": 13, "spine_02": 15, "head": -13} | arms(-86, -14, 26, -12, -22, -9) | wide(2.1) | back(1.7), 0, .18, 0),
                       (13, {"over": 1, "staff": 66, "staff_s": -30, "spine_01": 14, "spine_02": 16, "head": -13} | arms(-84, -12, 28, -12, -20, -8) | wide(2.1) | back(.4), 0, .19, 0), (24, READY, 0, 0, 0)]),
    "heavy": (36, 11, [(0, READY, 0, 0, 0), (11, {"staff": -38, "staff_s": -40, "spine_01": -18, "spine_02": -17, "head": 9, "cape_01": 34, "cape_02": 17, "hair_01": 16, "hair_02": 20} | arms(86, -4, -108, -20, 36, -6) | wide(.4), .20, 0, 3),
                       (16, {"over": 1, "staff": 96, "staff_s": 40, "spine_01": 22, "spine_02": 22, "head": -20} | arms(-58, -10, -30, -14, -48, 10) | wide(2.4) | back(-1.6), 0, .12, 3),
                       (24, {"over": 1, "staff": 98, "staff_s": 40, "spine_01": 23, "spine_02": 22, "head": -18} | arms(-58, -10, -30, -14, -48, 10) | wide(2.4), 0, .12, 3), (36, READY, 0, 0, 0)]),
    "block": (30, 6, [(0, READY, 0, 0, 0), (6, GUARD, 0, -.05, 0), (13, GUARD | {"spine_01": -13, "head": 11} | {"cape_01": 18, "cape_02": 24}, 0, -.12, 2), (20, GUARD, 0, -.08, 0), (30, READY, 0, 0, 0)]),
    "dodge": (24, 8, [(0, READY, 0, 0, 0), (8, {"staff": -34, "staff_s": -31, "pelvis": -14, "spine_01": -15, "spine_02": -12, "head": 16, "thigh_l": -30, "shin_l": 12, "thigh_r": 20, "shin_r": 34} | arms(30, 34, -44, -24, -12, 3) | back(-2.6), .05, -.34, 0),
                      (14, {"staff": -14, "staff_s": -14, "pelvis": -8, "spine_01": -6, "spine_02": -4, "head": 8} | arms(16, 34, -24, -24) | wide(1.8), 0, -.40, 0), (24, READY, 0, 0, 0)]),
    "hit": (18, 4, [(0, READY, 0, 0, 0), (4, {"staff": -62, "staff_s": -62, "spine_01": -17, "spine_02": -21, "head": -24, "thigh_l": -36, "shin_l": 30, "thigh_r": 2} | arms(48, 0, -78, -12, 14, -13) | back(-2.5), 0, -.12, 2),
                    (9, {"staff": -26, "staff_s": -26, "spine_01": -10, "spine_02": -9, "head": -10} | arms(26, 22, -40, -16, 6, -8) | wide(1.2), 0, -.12, 2), (18, READY, 0, 0, 0)]),
    "down": (40, 26, [(0, READY, 0, 0, 0), (6, {"staff": -46, "staff_s": -44, "spine_01": -16, "spine_02": -14, "head": -16} | arms(44, 8, -60, -10, 12, -12) | wide(.8), 0, -.05, 2), (16, {"staff": -84, "staff_s": -84, "root": -52, "head": -12, "thigh_l": -26, "shin_l": 26} | arms(34, 6, -46, -10, 6, -8), None, .40, 2),
                     (22, {"staff": -94, "staff_s": -100, "root": -82, "head": 4, "thigh_l": -16, "shin_l": 20} | arms(34, 8, -20, -10, 4, -4), None, .85, 2), (40, {"staff": -94, "staff_s": -100, "root": -84, "head": 6, "thigh_l": -10, "shin_l": 14} | arms(34, 8, -14, -10, 4, -4), None, .85, 2)]),
    "victory": (40, 10, [(0, READY, 0, 0, 0), (5, {"staff": -4, "staff_s": 6, "spine_01": 6, "head": 4, "shin_r": 12, "shin_l": 12} | arms(10, 34, 10, -30, -6, 6), 0, 0, 0), (10, WON | back(-2.5), .16, 0, 3), (16, WON | {"spine_01": -5}, 0, 0, 3), (24, WON | back(-2.7), .07, 0, 3), (40, WON | {"spine_01": -5}, 0, 0, 3)])}
BEATS = {"attack": (0, 6, 10, 16), "heavy": (0, 12, 17, 26), "block": (0, 7, 14, 22), "dodge": (0, 5, 11, 16), "hit": (0, 2, 5, 11)}  # wind-up, strike, follow-through, back to guard
BEAT_NAMES = {"block": ("1  BRACE", "2  TAKE THE BLOW", "3  PUSH BACK", "4  BACK TO GUARD"), "dodge": ("1  LOAD THE LEGS", "2  LEAP", "3  LAND", "4  BACK TO GUARD"), "hit": ("1  IMPACT", "2  THROWN BACK", "3  STAGGER", "4  BACK TO GUARD")}
MOVES |= {n: v[0] for n, v in COMBAT.items()}


def movements(rig, scene):
    start, who = 1, rig.name.split("_")[0]
    rig.animation_data_create()
    for name, long in MOVES.items():
        a = bpy.data.actions.new(f"{rig.name.split('_')[0]} {name}")
        a.use_fake_user = True
        rig.animation_data.action = a
        if name == "cast":
            for f, t, eyes in CASTING:
                pose(rig, 1 + f, t, eyes=eyes, over=False)
        elif name in COMBAT:
            keys = list(COMBAT[name][2])
            if keys[-1][1] is READY and name != "ready":
                past = {k: v * 1.35 if k in ("spine_01", "spine_02", "head", "thigh_r", "thigh_l") else v for k, v in READY.items()} | {"cape_01": -7, "cape_02": -10}
                keys.insert(-1, (keys[-1][0] - 5, past, 0, 0, 0))
            for f, t, up, aside, eyes in keys:
                if who == "female":  # the same action, closer to the body
                    t = t | {k: v * .82 for k, v in t.items() if k.startswith(("thigh", "shin"))}
                pose(rig, 1 + f, {k: v for k, v in t.items() if k != "over"}, up, aside, eyes=eyes, over=bool(t.get("over")))
            grip(rig, long)
        else:
            step = 6 if name == "idle" else 2 if name == "walk" else 1
            for f in range(0, long + 1, step):
                p = 2 * math.pi * f / long
                t, up = idle(p, who) if name == "idle" else gait(p, 1 if name == "walk" else 2, who)
                pose(rig, 1 + f, t, up, (.012 if who == "female" else .007) * math.sin(p) if name != "run" else 0, over=False)  # the weight goes over the standing foot
            for f, e in ((0, 0), (38, 2), (42, 0)) if name == "idle" else ((0, 0),):
                rig[LABEL["eyes"]] = e
                rig.keyframe_insert(f'["{LABEL["eyes"]}"]', frame=1 + f)
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        if curve.data_path in [f'["{LABEL[q]}"]' for q in ("eyes", "brows", "mouth", "over")]:
                            for k in curve.keyframe_points:
                                k.interpolation = "CONSTANT"
        slot = rig.animation_data.action_slot
        rig.animation_data.action = None
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        times = 1 if name in ("idle", "cast", *COMBAT) else 2 if name == "walk" else 3
        strip = track.strips.new(name, start, a)
        strip.action_slot = slot
        strip.action_frame_start, strip.action_frame_end = 1, 1 + long
        strip.repeat = times
        strip.extrapolation = "NOTHING"
        if name in ("walk", "run", "cast"):  # begins while the one before still ends, and takes over in 6 frames
            if name == "cast":
                strip.action_frame_end = 1 + long + 6
            else:
                strip.repeat = times + 6 / long
            strip.frame_start_ui = start - 6
            strip.blend_in = 6
        if not scene.timeline_markers.get(name):
            scene.timeline_markers.new(name, frame=start)
            title = words(scene, name.upper(), 0, 2.36, .13)
            if name in BEATS:
                for i, a_ in enumerate(BEATS[name]):
                    b_ = BEATS[name][i + 1] if i < 3 else long
                    label = words(scene, BEAT_NAMES.get(name, ("1  WIND-UP", "2  STRIKE", "3  FOLLOW-THROUGH", "4  BACK TO GUARD"))[i], 0, 2.22, .075)
                    for path in ("hide_viewport", "hide_render"):
                        label.driver_add(path).driver.expression = f"frame < {start + a_} or frame >= {start + b_}"
            for path in ("hide_viewport", "hide_render"):
                title.driver_add(path).driver.expression = f"frame < {start} or frame >= {start + long * times}"
        start += long * times
    scene.frame_end = start - 1


def studio(scene, wide, middle):
    scene.render.engine = next(e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT") if e in {i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} | {scene.render.engine})
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y, scene.render.fps = 1600, 1000, 24
    w = bpy.data.worlds.new(scene.name)
    w.use_nodes = True
    next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (.95, .91, .84, 1)
    scene.world = w
    cam = bpy.data.objects.new(f"{scene.name} camera", bpy.data.cameras.new(scene.name))
    cam.data.type, cam.data.ortho_scale = "ORTHO", wide
    cam.location, cam.rotation_euler = (middle[0], -10, middle[1]), (math.pi / 2, 0, 0)
    scene.collection.objects.link(cam)
    scene.camera = cam


def words(scene, text, x, z, size=.09):
    c = bpy.data.curves.new(text, "FONT")
    c.body, c.size, c.align_x = text, size, "CENTER"
    m = bpy.data.materials.get("words") or bpy.data.materials.new("words")
    if not m.use_nodes or not any(n.type == "EMISSION" for n in m.node_tree.nodes):
        m.use_nodes = True
        m.node_tree.nodes.clear()
        e, o = m.node_tree.nodes.new("ShaderNodeEmission"), m.node_tree.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[0].default_value = (.05, .035, .04, 1)
        m.node_tree.links.new(e.outputs[0], o.inputs[0])
    c.materials.append(m)
    t = bpy.data.objects.new(text, c)
    t.location, t.rotation_euler = (x, 0, z), (math.pi / 2, 0, 0)
    scene.collection.objects.link(t)
    return t


def shelf(scene):
    """Every part on its own, by group, sharing its picture with the character."""
    groups = {"1 LIMBS, WOMAN": ("female", ["head", "torso", "arm_r", "arm_l", "leg_r", "leg_l"]),
              "2 LIMBS, MAN": ("male", ["head", "torso", "arm_r", "arm_l", "leg_r", "leg_l"]),
              "3 FACE AND HAIR": ("female", ["hair", "eye-neutral_0", "eye-half_0", "eye-wide_0", "eye-blink_0", "eye-smile_0", "eye-cast_0", "brow-neutral_0", "brow-angry_0", "brow-raised_0", "brow-sad_0", "mouth-smile_0", "mouth-open_0", "sigil-violet_0"]),
              "4 EQUIPMENT": ("female", ["hood", "shoulders", "chest", "sleeve_r", "sleeve_l", "waist", "legs", "boot_r", "boot_l", "back", "pauldrons", "bracer_r", "wrap", "legging_r", "legging_l", "neck_item", "aura_staff", "astrolabe_large", "lantern_large"])}
    z, wide = 0, 0
    for title, (body, names) in groups.items():
        c = collection(title, scene)
        x, tall = 0, 0
        for n in names:
            src = bpy.data.objects[f"{body} {n}"]
            xs, zs = [v.co.x for v in src.data.vertices], [v.co.z for v in src.data.vertices]
            o = bpy.data.objects.new(f"part {body} {n}", src.data)
            o.location = (x - min(xs), 0, z - max(zs))
            c.objects.link(o)
            x += max(xs) - min(xs) + .10
            tall, wide = max(tall, max(zs) - min(zs)), max(wide, x)
        words(scene, title, .55, z + .08)
        z -= tall + .34
    return z, wide


bpy.ops.wm.read_factory_settings(use_empty=True)
stage = bpy.context.scene
stage.name = "Character"
rigs = [character("female", -1.2, stage), character("male", 1.2, stage)]
for r in rigs:
    movements(r, stage)
studio(stage, 5.7, (0, 1.12))
words(stage, "WOMAN", -1.2, -.22)
words(stage, "MAN", 1.2, -.22)
library = bpy.data.scenes.new("Parts library")
low = shelf(library)
studio(library, max(low[1], -low[0] * 1.6) + .7, (low[1] / 2, low[0] / 2 + .2))
bpy.context.window.scene = stage
stage.frame_set(1)
if OUT == "--self-test":
    look = lambda: {o.name.split(" ", 1)[1] for o in bpy.data.objects if o.name.startswith("female ") and o.type == "MESH" and not o.evaluated_get(bpy.context.evaluated_depsgraph_get()).hide_render}
    f = rigs[0]

    def switch(**k):
        for n, v in k.items():
            f[LABEL[n]] = int(v) if n in CHOICES else v
        f.update_tag()
        bpy.context.view_layer.update()
        return look()
    full = switch()
    assert {"head_hooded", "neck_item", "hood", "chest", "aura_staff", "fist_r", "lantern_large"} <= full and not {"arm_r", "staff_bare", "hair"} & full, full
    off = switch(**{s: False for s in SLOTS}, hair=False, sigil=False)
    assert off == {"head", "torso", "arm_r", "arm_r_fore", "arm_l", "leg_r", "leg_l"}, off
    for s in SLOTS:
        assert switch(**{s: True}) != off, f"the switch {s} shows nothing"
        switch(**{s: False})
    for s in ("shoulders", "arms", "legs", "main_hand"):
        assert switch(**{s: 2}) != switch(**{s: 1}), f"{s} has no second choice"
        switch(**{s: False})
    held = switch(main_hand=True)
    assert "staff_bare" in held and "arm_r" not in held
    for name, m in ((m.name, m) for m in stage.timeline_markers if m.name not in COMBAT):
        stage.frame_set(m.frame + 5)
        a = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["thigh_r"].matrix.copy()
        stage.frame_set(m.frame + 11)
        b = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["spine_02"].matrix
        assert (b.to_translation() - f.data.bones["spine_02"].head_local).length < .2, name
    far = max(WRIST, key=lambda w: abs(w[2]))
    assert abs(far[2]) <= 45, f"a wrist would bend {far[2]:.0f} degrees: {far}, {sorted({(n, f, round(o)) for n, f, o in WRIST if abs(o) > 45})[:12]}"
    assert 50 <= len(f.data.bones) <= 65, len(f.data.bones)
    assert sum(o.name.startswith("female socket_") for o in bpy.data.objects) == 16
    print("self-test OK:", len(f.data.bones), "bones, 16 sockets,", len(SLOTS), "slots switch,", len(MOVES), "movements")
else:
    bpy.ops.file.pack_all()
    for screen in bpy.data.screens:  # opens on the character as the camera sees it, with the switches at hand
        for a in screen.areas:
            if a.type == "VIEW_3D":
                v = a.spaces.active
                v.shading.type, v.region_3d.view_perspective, v.overlay.show_floor, v.overlay.show_axis_x, v.overlay.show_axis_y = "RENDERED", "CAMERA", False, False, False
            elif a.type == "PROPERTIES":
                try:
                    a.spaces.active.context = "OBJECT"
                except TypeError:
                    pass  # not offered while nothing is on screen
    rigs[0].select_set(True)
    stage.view_layers[0].objects.active = rigs[0]
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(OUT).resolve()), compress=True)
    print("saved", OUT)
