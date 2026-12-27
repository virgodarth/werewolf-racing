"""The Blender project of the modular characters: Virgo's large painted parts as flat pieces on one skeleton.

Usage: Blender -b --factory-startup -P project.py -- LAYERS OUT.blend | LAYERS --self-test
LAYERS: the folder cast.py wrote. Every slot, the hair and the face are switches: select a skeleton, then Object Properties > Custom
Properties. The two men share all clothes and weapons. The timeline shows the 12 movements. One direction only: the one he painted.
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
UNIT, GROUND, MIDDLE = 1166.0, 2400.0, 850.0  # px a unit; the ground line and the middle of the painted bodies
SLOTS = ["head", "shoulders", "chest", "arms", "waist", "legs", "feet", "back", "neck", "main_hand", "off_hand", "belt"]
SWITCHES = SLOTS + ["hair", "eyes", "brows", "mouth", "frame"] + [f"limb_{n}" for n in ("head", "torso", "arm_r", "arm_l", "leg_r", "leg_l")]
LABEL = {"head": "Hood", "shoulders": "Shoulders", "chest": "Chest", "arms": "Arms", "waist": "Waist belt", "legs": "Legs", "feet": "Boots", "back": "Cape", "neck": "Amulet", "main_hand": "Main hand", "off_hand": "Off-hand",
         "belt": "Lantern", "hair": "Hair", "eyes": "Eyes", "brows": "Brows", "mouth": "Mouth", "frame": "Painted run frame", "limb_head": "Limb: head", "limb_torso": "Limb: torso", "limb_arm_r": "Limb: right arm", "limb_arm_l": "Limb: left arm", "limb_leg_r": "Limb: right leg", "limb_leg_l": "Limb: left leg"}
BEHIND, TWO = "Weapon behind the head", "Two hands on the shaft"
NAMES = {"seer": "AURA SEER", "ranger": "RANGER", "fighter": "FIGHTER"}


def spot(p, y=0.0):
    return V(((p[0] - MIDDLE) / UNIT, y, (GROUND - p[1]) / UNIT))


def material(path):
    title = f"{path.parent.name} {path.stem}"
    if title in bpy.data.materials:
        return bpy.data.materials[title]
    m = bpy.data.materials.new(title)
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


stance_side = lambda stance: "l" if stance.endswith("_l") else "r"


def arm_line(stance):
    return [spot(p) for p in DATA["poses"][stance]]


def around(v, q):
    """A direction turned clockwise as seen."""
    return V((v.x * math.cos(q) + v.z * math.sin(q), 0, -v.x * math.sin(q) + v.z * math.cos(q)))


def bends(stance):
    """How far upper arm, forearm and hand of a painted pose are turned from the rest."""
    way = lambda line, i: math.atan2(line[i + 1].x - line[i].x, line[i + 1].z - line[i].z)
    a, rest = arm_line(stance), arm_line(f"bare_{stance_side(stance)}")
    return [(way(a, i) - way(rest, i) + math.pi) % (2 * math.pi) - math.pi for i in range(3)]


def standing(who):
    """The pose a character is painted in, for its arms: (turns in degrees, small shifts of elbow and wrist)."""
    turns, shifts = {}, {}
    for stance in DATA["who"][who]["stance"]:
        s, a, rest, b = stance_side(stance), arm_line(stance), arm_line(f"bare_{stance_side(stance)}"), bends(stance)
        turns |= {f"upper_arm_{s}": math.degrees(b[0]), f"forearm_{s}": math.degrees(b[1] - b[0]), f"hand_{s}": math.degrees(b[2] - b[1])}
        for i, n in ((1, f"forearm_{s}"), (2, f"hand_{s}")):
            shifts[n] = around(a[i] - a[i - 1], -b[i - 1]) - (rest[i] - rest[i - 1])
    return turns, shifts


def skeleton(body, scene, where):
    j = {n: spot(p) for n, p in DATA["legs"].items()} | {"neck": spot(DATA["who"][body]["neck"])}
    for s in "rl":  # the same rest for everybody; how one stands with a staff or a sword is a pose
        j |= {f"{q}_{s}": p for q, p in zip(("shoulder", "elbow", "wrist", "tip"), arm_line(f"bare_{s}"))}
    hip = (j["hip_r"] + j["hip_l"]) / 2
    n, crown = j["neck"], j["neck"] + V((.02, 0, .62))
    at = [hip.lerp(n, q) for q in (.22, .48, .74)]
    bones = {"root": (None, V((0, 0, 0)), V((0, 0, .12))), "pelvis": ("root", hip, at[0]), "spine_01": ("pelvis", at[0], at[1]), "spine_02": ("spine_01", at[1], at[2]), "spine_03": ("spine_02", at[2], n),
             "neck": ("spine_03", n, n + V((.008, 0, .07))), "head": ("neck", n + V((.008, 0, .07)), crown), "jaw": ("head", n + V((.06, 0, .16)), n + V((.12, 0, .07)))}
    for s, x in (("r", -32), ("l", 242)):
        e = n + V((x / UNIT, 0, 312 / UNIT))
        bones[f"eye_{s}"] = ("head", e, e + V((0, 0, .06)))
    for s in "rl":
        sh, el, wr, tip = (j[f"{q}_{s}"] for q in ("shoulder", "elbow", "wrist", "tip"))
        hp, kn, an, toe = (j[f"{q}_{s}"] for q in ("hip", "knee", "ankle", "toe"))
        bones |= {f"clavicle_{s}": ("spine_03", n - V((0, 0, .03)), sh), f"upper_arm_{s}": (f"clavicle_{s}", sh, el), f"stance_{s}": (f"upper_arm_{s}", el, el.lerp(wr, .2)), f"forearm_{s}": (f"stance_{s}", el, wr), f"hand_{s}": (f"forearm_{s}", wr, wr.lerp(tip, .45)),
                  f"thigh_{s}": ("pelvis", hp, kn), f"shin_{s}": (f"thigh_{s}", kn, an), f"foot_{s}": (f"shin_{s}", an, an.lerp(toe, .62)), f"toe_{s}": (f"foot_{s}", an.lerp(toe, .62), toe),
                  f"elbow_twist_{s}": (f"upper_arm_{s}", el, el + (wr - el) * .3), f"wrist_twist_{s}": (f"forearm_{s}", wr, wr + (tip - wr) * .2), f"knee_twist_{s}": (f"thigh_{s}", kn, kn + (an - kn) * .3), f"ankle_twist_{s}": (f"shin_{s}", an, an + (toe - an) * .3)}
        ball, heel, knuckle = an.lerp(toe, .62), j[f"heel_{s}"], wr.lerp(tip, .45)
        bones |= {f"heel_{s}": (f"foot_{s}", an, heel), f"sole_{s}": (f"heel_{s}", heel, ball), f"palm_{s}": (f"hand_{s}", wr, wr.lerp(tip, .62))}
        way = (tip - wr).normalized()
        side = V((-way.z, 0, way.x)) * (1 if s == "l" else -1)  # towards the thumb
        for finger, off, start, long in (("thumb", -.030, .22, .058), ("index", -.012, .48, .080), ("fingers", .012, .48, .080)):
            go = (way - side * .55).normalized() if finger == "thumb" else way
            a, parent = wr + way * (tip - wr).length * start + side * off, f"hand_{s}"
            for k, part in enumerate((.42, .32, .26), 1):
                b = a + go * long * part
                bones[f"{finger}_0{k}_{s}"] = (parent, a, b)
                a, parent = b, f"{finger}_0{k}_{s}"
    # what swings, what covers the shoulders and what is held
    grip = j["wrist_r"].lerp(j["tip_r"], .62)  # the middle of the fist
    lamp, turned = spot((1092, 1400)), lambda v, stance, i: around(v, -bends(stance)[i])
    held = lambda p, stance, i: j[("elbow", "wrist")[i - 1] + "_" + stance_side(stance)] + turned(p - arm_line(stance)[i], stance, i)  # from the pose it is painted in to the rest
    ring, boss = held(spot((1318, 1592)), "seer_l", 2), held(spot(DATA["shield"]), "low_l", 1)
    shaft, edge = turned(V((-.016, 0, .2)), "raised", 2), turned(V((-.09, 0, -.18)), "sword", 2)
    bones |= {"cape_01": ("spine_03", n - V((0, 0, .1)), hip), "cape_02": ("cape_01", hip, hip - V((0, 0, .5))), "hair_01": ("head", n + V((-.12, 0, .18)), n + V((-.16, 0, -.12))), "hair_02": ("hair_01", n + V((-.16, 0, -.12)), n + V((-.18, 0, -.42))),
              "weapon": ("hand_r", grip, grip + shaft), "blade": ("hand_r", grip, grip + edge), "lantern": ("pelvis", lamp, lamp - V((0, 0, .32))), "held": ("hand_l", ring, ring + turned(V((0, 0, -.25)), "seer_l", 2)), "shield": ("forearm_l", boss, boss + turned(V((0, 0, .2)), "low_l", 1))}
    for s in "rl":
        bones[f"pad_{s}"] = ("spine_03", j[f"shoulder_{s}"].lerp(n, .35), j[f"shoulder_{s}"].lerp(j[f"elbow_{s}"], .5))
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
    for k, (now, most, text) in DATA["who"][body]["switches"].items():
        rig[LABEL[k]] = now
        rig.id_properties_ui(LABEL[k]).update(min=0, max=most, default=now, description=text)
    rig[BEHIND] = 0
    rig.id_properties_ui(BEHIND).update(min=0, max=1, description="for spear and staff in a strike")
    B_, mid = data.bones, lambda b, k=.5: data.bones[b].head_local.lerp(data.bones[b].tail_local, k)
    sockets = {"socket_head": ("head", mid("head", 1)), "socket_face": ("head", n + V((.10, 0, .22))), "socket_neck": ("neck", n), "socket_chest": ("spine_03", mid("spine_03")), "socket_back": ("spine_03", mid("spine_03", .8)), "socket_pelvis": ("pelvis", hip)}
    for s, x in (("r", -1), ("l", 1)):
        sockets |= {f"socket_shoulder_{s}": (f"clavicle_{s}", j[f"shoulder_{s}"]), f"socket_forearm_{s}": (f"forearm_{s}", mid(f"forearm_{s}")), f"socket_hand_{s}": (f"hand_{s}", grip if s == "r" else mid("hand_l", 1)),
                    f"socket_belt_{s}": ("pelvis", hip + V((.17 * x, 0, .04))), f"socket_foot_{s}": (f"foot_{s}", j[f"ankle_{s}"]), f"socket_heel_{s}": (f"heel_{s}", mid(f"heel_{s}", 1)), f"socket_ball_{s}": (f"foot_{s}", mid(f"foot_{s}", 1)), f"socket_toe_{s}": (f"toe_{s}", mid(f"toe_{s}", 1)),
                    f"socket_wrist_{s}": (f"forearm_{s}", mid(f"forearm_{s}", 1)), f"socket_knuckle_{s}": (f"hand_{s}", mid(f"hand_{s}", 1))}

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

    def wired(c, path="influence", prop="Pull handles"):
        d = c.driver_add(path).driver
        v = d.variables.new()
        v.name = "s_on"
        v.targets[0].id, v.targets[0].data_path = rig, f'["{prop}"]'
        d.expression = "s_on"
    for name, bone in (("hand_r", "forearm_r"), ("hand_l", "forearm_l"), ("foot_r", "shin_r"), ("foot_l", "shin_l")):
        h = empty(f"pull {name}", "SPHERE", .05, B_[bone].tail_local.copy())
        c = rig.pose.bones[bone].constraints.new("IK")
        c.target, c.chain_count = h, 3 if "arm" in bone else 2
        wired(c)
        chain = [rig.pose.bones[bone], rig.pose.bones[bone].parent]
        if "arm" in bone:
            for q in "xyz":  # the extra joint in the elbow keeps still
                setattr(chain[1], f"lock_ik_{q}", True)
            chain[1] = chain[1].parent
        for b in chain:  # bends only in the plane of the picture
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
    rig[TWO] = 0.0
    rig.id_properties_ui(TWO).update(min=0.0, max=1.0, description="the left hand follows the shaft, for new poses")
    c = rig.pose.bones["forearm_l"].constraints.new("IK")
    c.target, c.chain_count = empty("grip of the second hand", "SPHERE", .03, grip - shaft * 1.1, "weapon"), 3
    wired(c, prop=TWO)
    for s in "rl":  # half the bend in the middle of a joint, so that it stays round
        c = rig.pose.bones[f"elbow_twist_{s}"].constraints.new("COPY_ROTATION")  # and of the other bend for another weapon
        c.target, c.subtarget, c.influence, c.mix_mode = rig, f"stance_{s}", .5, "ADD"
        c.target_space = c.owner_space = "LOCAL"
        for twist, lower in ((f"elbow_twist_{s}", f"forearm_{s}"), (f"wrist_twist_{s}", f"hand_{s}"), (f"knee_twist_{s}", f"shin_{s}"), (f"ankle_twist_{s}", f"foot_{s}")):
            c = rig.pose.bones[twist].constraints.new("COPY_ROTATION")
            c.target, c.subtarget, c.influence = rig, lower, .5
            c.mix_mode = "ADD" if "elbow" in twist else "REPLACE"
            c.target_space = c.owner_space = "LOCAL"
    # another weapon than his own wants another bend of the elbow: spear and staff upright, sword and empty hand hanging
    turn = {"ranger": "0 if s in (1, 3) else -82", "fighter": "90 if s in (1, 3) else 0"}.get(body)
    if turn:
        b = rig.pose.bones["stance_r"]
        b.rotation_mode = "XYZ"
        axis = b.bone.matrix_local.to_3x3().inverted() @ V((0, 1, 0))
        i = max(range(3), key=lambda q: abs(axis[q]))
        d = b.driver_add("rotation_euler", i).driver
        v = d.variables.new()
        v.name = "s"
        v.targets[0].id, v.targets[0].data_path = rig, f'["{LABEL["main_hand"]}"]'
        d.expression = f"radians({turn}) * {round(axis[i])}"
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


def along(p, names, joints, line):
    """A bend that stays round: every point goes with the two bones it lies between, and with the half-turned one in the joint."""
    best = None
    for i in range(len(names)):
        a, b = line[i], line[i + 1]
        u = max(0, min(1, (p - a).dot(b - a) / (b - a).length_squared))
        d = (p - a - (b - a) * u).length
        if best is None or d < best[0] - 1e-6:
            best = (d, i, (p - a).dot((b - a).normalized()), (b - a).length)
    _, i, down, long = best
    band = .050
    if i == 0 and names[0].startswith("upper_arm") and down < .075:  # the cap of the shoulder stays with the body
        k = max(0, min(1, (down + .035) / .11))
        k = k * k * (3 - 2 * k)
        return {names[0]: k, f"clavicle_{names[0][-1]}": 1 - k}
    if i > 0 and down < band:  # just below a joint
        k = max(0, min(1, .5 + down / (2 * band)))
        return {names[i]: max(0, 2 * k - 1), joints[i - 1]: 1 - abs(2 * k - 1), names[i - 1]: max(0, 1 - 2 * k)}
    if i < len(names) - 1 and long - down < band:  # just above the next one
        k = max(0, min(1, .5 - (long - down) / (2 * band)))
        return {names[i + 1]: max(0, 2 * k - 1), joints[i]: 1 - abs(2 * k - 1), names[i]: max(0, 1 - 2 * k)}
    return {names[i]: 1.0}


def arm(o, kind, stance):
    """Weights of a painted arm, and its points taken from the pose it is painted in to the rest: standing like that, it is his painting again."""
    s = stance_side(stance)
    mine, rest, turn = arm_line(stance), arm_line(f"bare_{s}"), bends(stance)
    names, twists = [f"upper_arm_{s}", f"forearm_{s}", f"hand_{s}"], [f"elbow_twist_{s}", f"wrist_twist_{s}"]
    moves = {names[i]: (rest[i], mine[i], turn[i]) for i in range(3)} | {twists[i]: (rest[i + 1], mine[i + 1], (turn[i] + turn[i + 1]) / 2) for i in range(2)} | {f"clavicle_{s}": (rest[0], mine[0], 0)}
    moves |= {n: moves[names[2]] for n in ("weapon", "blade", "held")} | {"shield": moves[names[1]]}
    handle, blade = ([spot(p) for p in DATA[n]] for n in ("handle", "blade"))

    def inside(p, line):
        odd = False
        for a, b in zip(line, line[1:] + line[:1]):
            if (a.z > p.z) != (b.z > p.z) and p.x < (b.x - a.x) * (p.z - a.z) / (b.z - a.z) + a.x:
                odd = not odd
        return odd
    out = []
    for v in o.data.vertices:
        p = V((v.co.x, 0, v.co.z))
        if kind in ("weapon", "held", "shield"):
            w = {kind: 1.0}  # it goes with the hand and can stretch in a blow
        elif o.name.endswith("arm_sword") and inside(p, blade):
            w = {"blade": 1.0}
        elif kind == "hand" or o.name.endswith("arm_sword") and inside(p, handle):
            w = {names[2]: 1.0}
        elif kind == "short":
            w = {names[0]: .8, f"clavicle_{s}": .2}
        else:
            w = along(p, names, twists, mine)
            if kind == "sleeve":  # a sleeve ends at the wrist
                w = {names[1]: sum(k for n, k in w.items() if n in (names[2], twists[1], names[1]))} | {n: k for n, k in w.items() if n not in (names[2], twists[1], names[1])}
        # the bones together turn and shift the point: undo exactly that
        c = sum(k * math.cos(moves[n][2]) for n, k in w.items())
        q = sum(k * math.sin(moves[n][2]) for n, k in w.items())
        shift = V((0, 0, 0))
        for n, k in w.items():
            a, b, t = moves[n]
            shift += (b - around(a, t)) * k
        d, size = p - shift, c * c + q * q
        out.append((w, ((c * d.x - q * d.z) / size, (q * d.x + c * d.z) / size)))
    for v, (_, at) in zip(o.data.vertices, out):
        v.co.x, v.co.z = at
    return [w for w, _ in out]


def weights(o, bone, at, rig, body):
    """How every point goes with the bones: limbs, cloth and hair bend, metal and wood are stiff."""
    bone = {"held": "held:seer_l", "shield": "shield:low_l"}.get(bone, bone)
    if ":" in bone:
        return arm(o, *bone.split(":"))
    lo, hi = min(v.co.z for v in o.data.vertices), max(v.co.z for v in o.data.vertices)
    B_ = rig.data.bones
    out = []
    for v in o.data.vertices:
        p = V((v.co.x, 0, v.co.z))
        down = (hi - v.co.z) / max(hi - lo, 1e-6)
        soft = lambda a, b: min(max((down - a) / (b - a), 0), 1)
        if bone in ("leg_r", "leg_l"):
            s = bone[-1]
            line = [spot(DATA["legs"][f"{q}_{s}"]) for q in ("hip", "knee", "ankle", "toe")]
            out.append(along(p, [f"thigh_{s}", f"shin_{s}", f"foot_{s}"], [f"knee_twist_{s}", f"ankle_twist_{s}"], line))
        elif bone == "cover":  # cape and cloak lie on the shoulders and lift with them
            a, b = (B_[f"upper_arm_{s}"].head_local.x for s in "rl")
            rise = lambda k: max(0, min(1, k)) ** 1.5 * .9
            kr, kl = rise((a + .03 - p.x) / .17), rise((p.x - b + .03) / .17)
            out.append({"spine_03": 1 - kr - kl, "pad_r": kr, "pad_l": kl})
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
            out.append({"root" if bone == "painted" else bone: 1.0})
    return out


def character(body, x, scene):
    where = collection(f"Character {body}", scene)
    rig = skeleton(body, scene, where)
    at = (rig.data.bones["thigh_r"].head_local + rig.data.bones["thigh_l"].head_local) / 2
    who = DATA["who"][body]
    parts = collection(f"{body} pieces", scene)
    for name, (order, bone, rule) in who["pieces"].items():
        art, file = name.split("/") if "/" in name else (who["art"], name)
        box = DATA["boxes"][art][file]
        stiff = bone.split(":")[0] in ("head", "jaw", "eyes", "held", "shield", "lantern", "hand", "weapon", "spine_03", "pad_r", "pad_l", "painted")
        grid = (1, 1) if stiff else tuple(max(4, round((box[q + 2] - box[q]) / 34)) for q in (0, 1))
        o = card(f"{body} {name}", LAYERS / art / f"{file}.png", box, parts, order, grid)
        for i, w in enumerate(weights(o, bone, at, rig, body)):
            for b, share in w.items():
                if share > 0:
                    (o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i], share, "ADD")
        mod = o.modifiers.new("skeleton", "ARMATURE")
        mod.object = rig
        o.parent = rig
        o.hide_select = True
        shown(rig, o, rule if bone == "painted" else f"frame == 0 and ({rule})" if rule else "frame == 0")
        if name in ("staff", "spear", "fist"):  # in a strike the shaft goes behind the head: the face stays free
            d = o.driver_add("location", 1).driver
            v = d.variables.new()
            v.name = "s"
            v.targets[0].id, v.targets[0].data_path = rig, f'["{BEHIND}"]'
            d.expression = f"-{order - 25 if name != 'fist' else 23.5} * .004 if s else -{order} * .004"
    rig.location.x = x
    return rig


# --- the movements ---------------------------------------------------------------------------------------------------------
WRIST = []  # how far each wrist would have to bend, for the self-test
LAST = {}


def arms_of(who, turns):
    """The arms of one character: the Seer and the ranger hold something upright, the fighter a sword and a shield."""
    t = {k: v for k, v in turns.items() if k not in ("staff", "staff_s", "arm_r", "arm_l", "over", "r", "fr", "h", "l", "fl")}
    body = sum(turns.get(b, 0) for b in ("root", "pelvis", "spine_01", "spine_02", "spine_03"))
    between = lambda v, a, b: max(a, min(b, v))
    left, below = turns.get("upper_arm_l", 0), turns.get("forearm_l", 0)
    if who == "fighter":
        up = turns.get("r", turns.get("upper_arm_r", 0) - 3)
        t |= {"upper_arm_r": up, "forearm_r": turns.get("fr", turns.get("forearm_r", 40) - 40) + 8, "hand_r": turns.get("h", 0), "upper_arm_l": turns.get("l", left * .8), "forearm_l": turns.get("fl", below * .8)}
        t["shield"] = -(t["upper_arm_l"] + t["forearm_l"]) * .75
    else:
        up = turns.get("arm_r", 0)
        t |= {"upper_arm_r": up, "forearm_r": turns.get("fr", 0)}
        off = turns.get("staff_s", turns.get("staff", 0)) - body - up - t["forearm_r"]
        WRIST.append((who, round(off)))
        t["hand_r"] = between(off, -45, 45)  # no wrist bends further
        t |= {"upper_arm_l": turns.get("arm_l", 0), "forearm_l": turns.get("arm_l", 0) * .5} if who == "seer" else {"upper_arm_l": between(left * .7, -70, 40), "forearm_l": between(below * .8, -60, 95)}
    t["held"] = -(body + t["upper_arm_l"] + t["forearm_l"]) * .9
    t["pad_r"], t["pad_l"] = between(((up + 180) % 360 - 180) * .5, -14, 38), between(t["upper_arm_l"] * .5, -32, 12)
    return t


def pose(rig, frame, turns, lift=0.0, shift=0.0, **switch):
    """turns: bone -> degrees in the plane of the picture, clockwise as he sees it."""
    who = rig.name.split("_")[0]
    turns = arms_of(who, turns)
    stand, shifts = standing(who)
    for n, v in stand.items():
        turns[n] = turns.get(n, 0) + v
    for b in rig.pose.bones:
        if b.name.startswith("stance"):
            continue
        r = rig.data.bones[b.name].matrix_local.to_quaternion()
        b.rotation_mode = "QUATERNION"
        q = r.inverted() @ Quaternion((0, 1, 0), math.radians(turns.get(b.name, 0))) @ r
        if frame > 1 and b.name in LAST:
            q.make_compatible(LAST[b.name])  # the short way round
        LAST[b.name] = b.rotation_quaternion = q
        b.keyframe_insert("rotation_quaternion", frame=frame)
    if frame == 1:  # nothing of the painted run stays behind
        rig[LABEL["frame"]] = 0
        rig.keyframe_insert(f'["{LABEL["frame"]}"]', frame=1)
        for b in rig.pose.bones:
            if not b.name.startswith("stance") and b.name != "root":
                b.location, b.scale = b.bone.matrix_local.to_3x3().inverted() @ shifts.get(b.name, V((0, 0, 0))), (1, 1, 1)
                b.keyframe_insert("location", frame=1)
                b.keyframe_insert("scale", frame=1)
    root = rig.pose.bones["root"]
    root.location = (0, 0, 0)
    bpy.context.view_layer.update()
    rest = min(rig.data.bones[f"foot_{s}"].tail_local.z for s in "rl")
    low = min(rig.pose.bones[f"foot_{s}"].tail.z for s in "rl")
    root.location = (shift, lift + rest - low if lift is not None else .36, 0)  # the lower foot stands on the ground; None: the whole body lies
    root.keyframe_insert("location", frame=frame)
    if switch.get("eyes") == 3 and not rig.name.startswith("seer"):
        switch |= {"eyes": 0, "brows": 2, "mouth": 3}  # only she has the glow: the men clench their teeth
    elif switch.get("eyes") is not None and frame != 1:  # the whole face plays: casting, hurt, or calm again
        switch |= {3: {"brows": 2, "mouth": 1}, 2: {"brows": 4, "mouth": 3}, 6: {"brows": 3, "mouth": 1}}.get(switch["eyes"], {"brows": 0, "mouth": 0})
    for k, v in switch.items():
        rig[LABEL[k]] = v
        rig.keyframe_insert(f'["{LABEL[k]}"]', frame=frame)


def idle(p, who):
    s, c, soft = math.sin(p), math.cos(p), who == "seer"  # she rests on one hip and sways; he stands broad and breathes in the chest
    return {"pelvis": 2.2 + 1.2 * s if soft else 0, "thigh_r": -3 if soft else 5, "thigh_l": -1 if soft else -5, "shin_l": 3 if soft else 0, "staff": .8 * s, "spine_01": .8 * s, "spine_02": .8 * s, "head": -1.8 * s, "upper_arm_r": 3 + 2 * s, "upper_arm_l": -2 * s, "forearm_r": 40 + 2 * c, "forearm_l": -2 * c, "arm_r": 1.2 * s, "arm_l": -1.8 * s, "cape_01": 1.5 * c, "cape_02": 2.5 * s, "hair_01": 1.5 * c, "hair_02": 3 * s, "lantern": 3 * s}, .004 * s


def gait(p, big, who):
    """big: 1 a walk, 2 a run. He faces front right, so forward is to the right and a little down."""
    s, c, run = math.sin(p), math.cos(p), big - 1
    soft = who == "seer"  # she: narrower steps, hips that sway, arms close; he: wide steps, shoulders that roll, arms out
    swing = (13 if soft else 18) + (8 if soft else 11) * run
    knee = lambda q: max(math.cos(q), 0) ** 1.3 * ((16 if soft else 20) + (26 if soft else 34) * run)  # bent while the leg comes forward
    t = {"thigh_r": swing * -s - 3 * run, "thigh_l": swing * s - 3 * run, "shin_r": knee(p), "shin_l": knee(p + math.pi), "foot_r": -.35 * knee(p) + 4 * s, "foot_l": -.35 * knee(p + math.pi) - 4 * s,
         "upper_arm_r": 3 + (8 + 2 * run) * s, "upper_arm_l": -(13 + 9 * run) * s, "forearm_r": 40 + 4 * s, "forearm_l": -12 - 16 * run - 6 * s, "arm_r": (3 + 3 * run) * s, "arm_l": -(3.5 + 3 * run) * s,
         "staff": -5 - 5 * run + 3 * s, "pelvis": (3.0 if soft else .8) * s, "spine_01": 1.5 + 3 * run, "spine_02": 1.5 + 3.5 * run - (1.6 if soft else 3.4) * s, "head": -2 - 4.5 * run + 1.2 * s + 1.2 * math.sin(2 * p), "cape_01": 4 + 9 * run + 2.5 * math.sin(2 * p - .8), "cape_02": 7 + 14 * run + 4 * math.sin(2 * p - 1.6),
         "hair_01": 3 + 7 * run + 2 * math.sin(2 * p - .8), "hair_02": 6 + 12 * run + 4 * math.sin(2 * p - 1.6), "lantern": (8 + 6 * run) * math.sin(p - .7)}
    return t, .045 * run * max(math.sin(2 * p + .6), 0) ** 2  # both feet off the ground twice in a running step


HOLD = {"upper_arm_r": 3, "forearm_r": 40}
CASTING = [(0, HOLD | {"staff": 0}, 0), (8, {"staff": 6, "spine_01": 2, "spine_02": 3, "head": 4, "arm_l": 8, "arm_r": 4, "upper_arm_l": 10, "forearm_l": -10, "upper_arm_r": 8, "forearm_r": 44}, 0),
           (18, {"staff": -8, "spine_01": -3, "spine_02": -3, "head": -5, "arm_l": -14, "arm_r": -5, "upper_arm_l": -30, "forearm_l": -42, "upper_arm_r": 16, "forearm_r": 40, "cape_01": 8, "cape_02": 13, "hair_01": 7, "hair_02": 12, "lantern": -8}, 3),
           (34, {"staff": -6, "spine_01": -2, "spine_02": -3, "head": -4, "arm_l": -12, "arm_r": -4, "upper_arm_l": -27, "forearm_l": -38, "upper_arm_r": 14, "forearm_r": 40, "cape_01": 4, "cape_02": 7, "hair_01": 4, "hair_02": 6, "lantern": 5}, 3), (47, HOLD | {"staff": 0}, 0)]


def painted(rig, who):
    """The run is his: 8 painted frames, each for 2 of the 24 pictures a second. The skeleton stands on his paintings, point by point."""
    B_ = rig.data.bones
    for b in B_:
        b.inherit_scale = "NONE"
    deep = lambda b: 0 if b.parent is None else 1 + deep(b.parent)
    for i, row in enumerate(DATA["who"][who]["run"]):
        q = {n: spot(p) for n, p in row.items()}
        up = q["neck"] - q["pelvis"]
        line = {"root": (V((0, 0, 0)), V((0, 0, .12)))}
        for k, n in enumerate(("pelvis", "spine_01", "spine_02", "spine_03")):
            line[n] = (q["pelvis"] + up * (0, .22, .48, .74)[k], q["pelvis"] + up * (.22, .48, .74, 1)[k])
        shaft = (q["point"] - q["butt"]).normalized()
        for s in "rl":
            line |= {f"clavicle_{s}": (q["neck"], q[f"shoulder_{s}"]), f"upper_arm_{s}": (q[f"shoulder_{s}"], q[f"elbow_{s}"]), f"forearm_{s}": (q[f"elbow_{s}"], q[f"wrist_{s}"]), f"hand_{s}": (q[f"wrist_{s}"], q[f"knuckle_{s}"]), f"palm_{s}": (q[f"wrist_{s}"], q[f"knuckle_{s}"]),
                     f"thigh_{s}": (q[f"hip_{s}"], q[f"knee_{s}"]), f"shin_{s}": (q[f"knee_{s}"], q[f"ankle_{s}"]), f"foot_{s}": (q[f"ankle_{s}"], q[f"ball_{s}"]), f"toe_{s}": (q[f"ball_{s}"], q[f"toe_{s}"]), f"heel_{s}": (q[f"ankle_{s}"], q[f"heel_{s}"]), f"sole_{s}": (q[f"heel_{s}"], q[f"ball_{s}"])}
        line |= {"weapon": (q["knuckle_r"], q["knuckle_r"] + shaft * B_["weapon"].length), "held": (q["held"], q["held"] - V((0, 0, B_["held"].length))), "shield": (q["held"], q["held"] + V((0, 0, B_["shield"].length)))}
        for b in rig.pose.bones:
            if not b.name.startswith("stance"):
                b.rotation_mode = "QUATERNION"
                b.matrix_basis.identity()
        bpy.context.view_layer.update()
        rows = sorted(line, key=lambda n: deep(B_[n]))
        for level in range(12):
            for n in (n for n in rows if deep(B_[n]) == level):
                a, b, rest = *line[n], B_[n]
                was, way = rest.tail_local - rest.head_local, b - a
                turn = math.atan2(way.x, way.z) - math.atan2(was.x, was.z)
                rig.pose.bones[n].matrix = Matrix.Translation(a) @ Matrix.Rotation(turn, 4, "Y") @ rest.matrix_local.to_3x3().to_4x4() @ Matrix.Diagonal((1, max(way.length, .004) / rest.length, 1, 1))
            bpy.context.view_layer.update()
        for b in rig.pose.bones:
            if not b.name.startswith("stance"):
                for path in ("location", "rotation_quaternion", "scale") if b.name in line else ("rotation_quaternion",):
                    b.keyframe_insert(path, frame=1 + 2 * i)
        rig[LABEL["frame"]] = i + 1
        rig.keyframe_insert(f'["{LABEL["frame"]}"]', frame=1 + 2 * i)
        for n in ("head", *line):  # does every bone end where the painting has the point?
            if n in line:
                p = rig.pose.bones[n]
                OFF.append(((p.head - line[n][0]).length + (p.tail - line[n][1]).length, who, i + 1, n))
    rig[LABEL["frame"]] = 0
    for b in rig.pose.bones:
        b.location, b.scale = (0, 0, 0), (1, 1, 1)


OFF = []
MOVES = {"idle": 48, "walk": 32, "run": 16, "cast": 48}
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
    "victory": (40, 10, [(0, READY, 0, 0, 0), (5, {"staff": -4, "staff_s": 6, "spine_01": 6, "head": 4, "shin_r": 12, "shin_l": 12} | arms(10, 34, 10, -30, -6, 6), 0, 0, 0), (10, WON | back(-2.5), .16, 0, 6), (16, WON | {"spine_01": -5}, 0, 0, 6), (24, WON | back(-2.7), .07, 0, 6), (40, WON | {"spine_01": -5}, 0, 0, 6)])}
STRETCH = {"attack": {5: .9, 9: 1.16, 13: 1.03}, "heavy": {11: .86, 16: 1.2, 24: 1.04}}
# the fighter's arms in the same moments: sword arm up, below and wrist, shield arm up and below. Over 180: the sword goes over the head
G = {"r": -12, "fr": -62, "h": -40, "l": -14, "fl": -30}
S = lambda r, fr, h, l=-20, fl=-24: {"r": r, "fr": fr, "h": h, "l": l, "fl": fl}
SWORD = {"cast": [{}, S(8, -14, 0, -10, -10), S(128, 14, 22, -34, -34), S(124, 14, 20, -32, -32), {}], "ready": [G, G | {"r": -8, "l": -17}, G], "attack": [G, S(84, 18, 26, -34, -30), S(226, 10, -8, 18, -10), S(236, 8, -10, 20, -10), G],
         "heavy": [G, S(124, 14, 30, -40, -30), S(238, 8, -4, -20, -14), S(240, 8, -4, -20, -14), G], "block": [G, S(26, -14, 0, -58, -46), S(32, -10, 4, -64, -48), S(26, -14, 0, -58, -46), G], "dodge": [G, S(30, -6, 34, -34, -24), S(20, -20, 24), G],
         "hit": [G, S(50, 4, 14, -54, -14), S(26, -10, 4, -32, -16), G], "down": [G, S(44, 0, 10, -44, -12), S(84, 0, 10, -34, -10), S(128, 0, 0, -16, -8), S(138, 0, -4, -10, -8)], "victory": [G, S(14, -30, 0, 8, -20)] + [S(106, 24, 34, -36, -40)] * 4}
# the Seer and the ranger in the same moments: arm, elbow and the angle of staff or spear. 90: the point goes forward
H = lambda arm, below, staff, **more: {"arm_r": arm, "fr": below, "staff_s": staff} | more
BAR = [{}] + [H(-20, -50, a, upper_arm_l=40, forearm_l=40) for a in (-97, -101, -97)] + [{}]  # short arms: with both hands the spear lies level before the body
STAFF = {"attack": [{}, H(22, 0, -24), H(-40, 74, 86), H(-46, 78, 90), {}], "heavy": [{}, H(42, 8, -26), H(-14, 84, 112), H(-16, 86, 114), {}], "down": [{}, {}, H(14, 2, -78), H(32, 2, -88), H(34, 2, -90)], "victory": [{}, {}] + [H(30, 8, -8)] * 4}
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
        if name == "run":
            painted(rig, who)
        elif name == "cast":
            for (f, t, eyes), s in zip(CASTING, SWORD[name] if who == "fighter" else [{}] * len(CASTING)):
                pose(rig, 1 + f, t | s, eyes=eyes)
        elif name in COMBAT:
            more = SWORD[name] if who == "fighter" else BAR if (name, who) == ("block", "ranger") else STAFF.get(name, [{}] * len(COMBAT[name][2]))
            keys = [(f, t | s, *rest) for (f, t, *rest), s in zip(COMBAT[name][2], more, strict=True)]
            if COMBAT[name][2][-1][1] is READY and name != "ready":
                past = {k: v * 1.35 if k in ("spine_01", "spine_02", "head", "thigh_r", "thigh_l") else v for k, v in READY.items()} | {"cape_01": -7, "cape_02": -10} | G
                keys.insert(-1, (keys[-1][0] - 5, past, 0, 0, 0))
            for f, t, up, aside, eyes in keys:
                if who == "seer":  # the same action, closer to the body
                    t = t | {k: v * .82 for k, v in t.items() if k.startswith(("thigh", "shin"))}
                pose(rig, 1 + f, t, up, aside, eyes=eyes)
                rig[BEHIND] = int(name in ("attack", "heavy") and 0 < f < long)
                for b in (rig.pose.bones["weapon"], rig.pose.bones["blade"]):
                    b.scale = (1, STRETCH.get(name, {}).get(f, 1), 1)  # drawn back it looks shorter, in the blow longer
                    b.keyframe_insert("scale", frame=1 + f)
                rig.keyframe_insert(f'["{BEHIND}"]', frame=1 + f)
        else:
            step = 6 if name == "idle" else 2 if name == "walk" else 1
            for f in range(0, long + 1, step):
                p = 2 * math.pi * f / long
                t, up = idle(p, who) if name == "idle" else gait(p, 1 if name == "walk" else 2, who)
                pose(rig, 1 + f, t, up, (.012 if who == "seer" else .007) * math.sin(p) if name != "run" else 0)  # the weight goes over the standing foot
            for f, e in ((0, 0), (38, 2), (42, 0)) if name == "idle" else ((0, 0),):
                rig[LABEL["eyes"]] = e
                rig.keyframe_insert(f'["{LABEL["eyes"]}"]', frame=1 + f)
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        if name == "run" or curve.data_path in [f'["{LABEL[q]}"]' for q in ("eyes", "brows", "mouth")] + [f'["{q}"]' for q in (BEHIND, LABEL["frame"])]:
                            for k in curve.keyframe_points:
                                k.interpolation = "CONSTANT"
        slot = rig.animation_data.action_slot
        rig.animation_data.action = None
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        times = 1 if name in ("idle", "cast", *COMBAT) else 2 if name == "walk" else 4
        strip = track.strips.new(name, start, a)
        strip.action_slot = slot
        strip.action_frame_start, strip.action_frame_end = 1, 1 + long
        strip.repeat = times
        strip.extrapolation = "NOTHING"
        if name == "walk":  # begins while the one before still ends, and takes over in 6 frames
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
    scene.render.resolution_x, scene.render.resolution_y, scene.render.fps = 1920, 960, 24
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
    body = ["head", "torso", "bare_r", "bare_l", "leg_r", "leg_l"]
    groups = {"1 LIMBS, WOMAN": ("seer", body), "2 LIMBS, MAN": ("ranger", body),
              "3 FACE AND HAIR": ("seer", ["hair", "eye-neutral_0", "eye-half_0", "eye-wide_0", "eye-blink_0", "eye-smile_0", "eye-cast_0", "brow-neutral", "brow-angry", "brow-raised", "brow-sad", "mouth-smile", "mouth-open"]),
              "4 THE SEER": ("seer", ["hood", "cape", "chest", "sleeve_r", "sleeve_l", "fist", "hand_ring", "belt", "skirt", "boot_r", "boot_l", "back", "amulet", "lantern", "astrolabe", "staff"]),
              "5 THE MEN": ("ranger", ["wrap", "shirt", "armour", "pad_r", "pad_l", "arm_spear", "arm_sword", "arm_l", "legging_r", "legging_l", "boot_r", "boot_l", "back", "shield", "spear"])}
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
rigs = [character(who, x, stage) for who, x in zip(DATA["who"], (-2.4, 0, 2.4))]
for r in rigs:
    movements(r, stage)
studio(stage, 7.9, (-.12, 1.2))
for who, r in zip(DATA["who"], rigs):
    words(stage, NAMES[who], r.location.x, -.24)
library = bpy.data.scenes.new("Parts library")
low = shelf(library)
studio(library, max(low[1], -low[0] * 2) + .7, (low[1] / 2, low[0] / 2 + .2))
bpy.context.window.scene = stage
stage.frame_set(1)
if OUT == "--self-test":
    def look(rig):
        who = rig.name.split("_")[0]
        return {o.name.split(" ", 1)[1] for o in bpy.data.objects if o.name.startswith(f"{who} ") and o.type == "MESH" and not o.evaluated_get(bpy.context.evaluated_depsgraph_get()).hide_render}

    def switch(rig, **k):
        for n, v in k.items():
            rig[LABEL[n]] = v
        rig.update_tag()
        bpy.context.view_layer.update()
        return look(rig)
    same = [[(b.name, b.parent.name if b.parent else None, *[round(v, 5) for p in (b.head_local, b.tail_local) for v in p]) for b in r.data.bones] for r in rigs]
    assert same[0] == same[1] == same[2], "the three skeletons are not the same"
    assert {"hood", "cape", "staff", "fist", "astrolabe"} <= look(rigs[0]) and {"wrap", "spear", "shirt"} <= look(rigs[1]) and {"armour", "pad_r", "arm_sword", "shield"} <= look(rigs[2])
    for rig in rigs:
        have = DATA["who"][rig.name.split("_")[0]]["switches"]
        off = switch(rig, **{s: 0 for s in have})
        assert off >= {"head", "bare_r", "bare_l", "leg_r", "leg_l"} and len(off) <= 9, off
        for s in have:
            seen = [off] + [switch(rig, **{s: k}) for k in range(1, have[s][1] + 1)]
            assert all(a != b for i, a in enumerate(seen) for b in seen[:i]), f"{rig.name}: two choices of {s} look the same"
            switch(rig, **{s: 0})
        assert 50 <= len(rig.data.bones) <= 72, len(rig.data.bones)
    far = max(WRIST, key=lambda w: abs(w[1]))
    print("the wrist that bends most:", far)
    assert abs(far[1]) <= 60, sorted({w for w in WRIST if abs(w[1]) > 60})
    assert sum(o.name.startswith("seer socket_") for o in bpy.data.objects) == 26
    worst = max(OFF)
    print("self-test: furthest from a painted point:", sorted(OFF, reverse=True)[:6])
    assert worst[0] < .004
    print("self-test OK:", len(rigs[0].data.bones), "bones, 26 sockets,", [len(v["switches"]) for v in DATA["who"].values()], "switches,", len(MOVES), "movements")
else:
    # for the game: where every socket is in every frame, in body heights from the ground, and what is drawn in which order
    bones = {}
    for r in rigs:
        bones[r.name.split("_")[0]] = {b.name: [b.parent.name if b.parent else None, [round(v, 4) for p in (b.head_local, b.tail_local) for v in (p.x, p.z)]] for b in r.data.bones}
    data = {"skeleton": bones, "unit": "1 = 1166 pixels of the painted bodies; x to the right, y up, angle clockwise in degrees", "view": "front right; mirror it for front left", "frames_a_second": 24, "characters": {},
            "rules": {"blend_frames": {"default": 4, "hit": 2, "down": 2, "into run": 0, "out of run": 0}, "start": "blend from the pose that is on screen, never from the rest", "swap": "a new limb or item keeps movement, time, side and draw order",
                      "on_interrupt": ["hit window off at once", "both hands free", "painted_frame 0: a painted run is cut, never blended", "blend to the new movement", "weapon_behind_head stays as it is until the blend is over, then false"], "hit_window": {n: [BEATS[n][1] - 1, BEATS[n][2] + 2] for n in ("attack", "heavy")}}}
    marks = sorted((m.frame, m.name) for m in stage.timeline_markers)
    for r in rigs:
        who = r.name.split("_")[0]
        data["characters"][who] = {"draw_order": sorted(((v[0], k) for k, v in DATA["who"][who]["pieces"].items())), "moves": {}}
    for i, (start, name) in enumerate(marks):
        for r in rigs:
            data["characters"][r.name.split("_")[0]]["moves"][name] = []
        for f in range(start, marks[i + 1][0] if i + 1 < len(marks) else stage.frame_end + 1):
            stage.frame_set(f)
            now = bpy.context.evaluated_depsgraph_get()
            for r in rigs:
                who = r.name.split("_")[0]
                row = {"root": [round(v, 4) for v in (r.evaluated_get(now).pose.bones["root"].head.x, r.evaluated_get(now).pose.bones["root"].head.z)], "weapon_behind_head": bool(r.evaluated_get(now)[BEHIND]), "painted_frame": int(r.evaluated_get(now)[LABEL["frame"]])}
                for o in r.children:
                    if "socket_" in o.name:
                        m, b = o.evaluated_get(now).matrix_world, r.evaluated_get(now).pose.bones[o.parent_bone]
                        up, rest = b.tail - b.head, r.data.bones[o.parent_bone].tail_local - r.data.bones[o.parent_bone].head_local
                        turn = math.degrees(math.atan2(up.x, up.z) - math.atan2(rest.x, rest.z))
                        row[o.name.split(" ")[1]] = [round(m.translation.x - r.location.x, 4), round(m.translation.z, 4), round((turn + 180) % 360 - 180, 1)]
                data["characters"][who]["moves"][name].append(row)
    Path(OUT).with_name("sockets.json").write_text(json.dumps(data, separators=(",", ":")))
    stage.frame_set(1)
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
