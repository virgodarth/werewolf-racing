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
from mathutils import Quaternion, Vector as V

LAYERS, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
LAYERS = Path(LAYERS).resolve()
DATA = json.loads((LAYERS / "layers.json").read_text())
UNIT, GROUND, MIDDLE = 214.0, 462.0, 178.0  # px a unit; the canvas's ground line and middle
SLOTS = ["head", "shoulders", "chest", "arms", "waist", "legs", "feet", "back", "neck", "main_hand", "off_hand", "belt"]
SWITCHES = SLOTS + ["hair", "sigil", "eyes", "over"]
LABEL = {"head": "Hood", "shoulders": "Shoulders", "chest": "Tunic", "arms": "Arms", "waist": "Waist belt", "legs": "Legs", "feet": "Boots", "back": "Cape", "neck": "Amulet", "main_hand": "Main hand: staff", "off_hand": "Off-hand: astrolabe",
         "belt": "Lantern", "hair": "Hair", "sigil": "Forehead sigil", "eyes": "Eyes", "over": "Hand turned over"}
CHOICES = {"shoulders": "0 none, 1 star mantle, 2 bone pauldrons", "arms": "0 bare, 1 wide sleeves, 2 bracers", "legs": "0 bare, 1 robe skirt, 2 leggings", "eyes": "0 as painted, 1 neutral, 2 blink, 3 casting glow"}
# piece: (order from back to front, bone, shown when). Names in the rules are the switches.
PIECES = {
    "back": (1, "cape", "back"), "hood_back": (2, "head", "head"),
    "foot_l": (4, "foot_l", "not feet"), "shin_l": (5, "shin_l", "legs == 0 or legs == 1 and not feet"), "stocking_l": (5, "shin_l", "feet and legs == 1"), "thigh_l": (6, "thigh_l", "legs == 0"),
    "foot_r": (7, "foot_r", "not feet"), "shin_r": (8, "shin_r", "legs == 0 or legs == 1 and not feet"), "stocking_r": (8, "shin_r", "feet and legs == 1"), "thigh_r": (9, "thigh_r", "legs == 0"),
    "hand_l": (10, "hand_l", "arms != 1 and not off_hand"), "forearm_l": (11, "forearm_l", "arms != 1"), "upper_arm_l": (12, "upper_arm_l", "not (arms == 1 and (chest or shoulders))"), "upper_arm_r": (13, "upper_arm_r", "not (arms == 1 and (chest or shoulders))"),
    "neck": (14, "neck", ""), "seat": (15, "pelvis", "legs != 1"), "trunk": (16, "spine", "not chest"),
    "feet": (17, "feet", "feet"), "legs": (18, "skirt", "legs == 1"), "chest": (19, "spine", "chest"), "sleeve_l": (20, "arm_l", "arms == 1"), "sleeve_r": (21, "arm_r", "arms == 1"),
    "waist": (22, "pelvis", "waist"), "lantern_large": (23, "lantern", "belt"), "shoulders": (24, "spine_02", "shoulders == 1"), "pendant": (25, "spine_02", "neck"),
    "hair": (29, "hair", "hair and not head"), "head": (28, "head", "not hair"), "head_hooded": (30, "head", "hair and head"),
    "skin_neutral": (31, "head", "eyes == 1"), "skin_blink": (31, "head", "eyes == 2"), "skin_cast": (31, "head", "eyes == 3"), "sigil-violet_0": (32, "head", "sigil and not hair and eyes != 3"), "sigil-cast_0": (33, "head", "sigil and eyes == 3 and not hair"),
    "eye-neutral": (34, "head", "eyes == 1"), "eye-blink": (35, "head", "eyes == 2"), "eye-cast": (36, "head", "eyes == 3"),
    "brow-neutral": (37, "head", "eyes == 1"), "brow": (38, "head", "eyes == 3"), "mouth-smile_0": (39, "head", "eyes == 3"), "hood": (40, "head", "head"),
    "forearm_r": (41, "forearm_r", "arms != 1"), "hand_r": (42, "hand_r", "arms != 1 and not main_hand"),
    "astrolabe_large": (43, "arm_l", "arms == 1 and off_hand"), "open_hand": (44, "arm_l", "arms == 1"), "astrolabe_bare": (45, "hand_l", "arms != 1 and off_hand"), "hand_bare": (46, "hand_l", "arms != 1 and off_hand"),
    "aura_staff": (47, "weapon_sleeve", "arms == 1 and main_hand"), "fist_r": (48, "arm_r", "arms == 1"), "staff_bare": (49, "weapon", "arms != 1 and main_hand"), "fist_bare": (50, "hand_r", "arms != 1 and main_hand and not over"), "fist_over": (50, "hand_r", "arms != 1 and main_hand and over"),
    "legging_r": (16.3, "leg_r", "legs == 2"), "legging_l": (16.2, "leg_l", "legs == 2"), "wrap": (16.5, "skirt", "legs == 2"), "bracer_l": (11.5, "forearm_l", "arms == 2"), "bracer_r": (41.5, "forearm_r", "arms == 2"), "pauldrons": (24.5, "spine_02", "shoulders == 2")}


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
    waist, chest, top = hip.lerp(j["neck"], .30), hip.lerp(j["neck"], .62), j["neck"] + V((.02, 0, .62))
    bones = {"root": (None, V((0, 0, 0)), V((0, 0, .12))), "pelvis": ("root", hip, waist), "spine_01": ("pelvis", waist, chest), "spine_02": ("spine_01", chest, j["neck"]),
             "neck": ("spine_02", j["neck"], j["neck"] + V((.008, 0, .07))), "head": ("neck", j["neck"] + V((.008, 0, .07)), top)}
    for s in "rl":
        bones |= {f"clavicle_{s}": ("spine_02", j["neck"] - V((0, 0, .03)), j[f"shoulder_{s}"]), f"upper_arm_{s}": (f"clavicle_{s}", j[f"shoulder_{s}"], j[f"elbow_{s}"]), f"forearm_{s}": (f"upper_arm_{s}", j[f"elbow_{s}"], j[f"wrist_{s}"]),
                  f"hand_{s}": (f"forearm_{s}", j[f"wrist_{s}"], j[f"tip_{s}"]), f"thigh_{s}": ("pelvis", j[f"hip_{s}"], j[f"knee_{s}"]), f"shin_{s}": (f"thigh_{s}", j[f"knee_{s}"], j[f"ankle_{s}"]), f"foot_{s}": (f"shin_{s}", j[f"ankle_{s}"], j[f"toe_{s}"])}
    way = (j["wrist_r"] - j["elbow_r"]).normalized()
    grip = j["wrist_r"] + way * 36 * .478 * (1.12 if body == "male" else 1.0) / UNIT  # the middle of the fist
    n = j["neck"]  # what swings, and the arms in their sleeves, painted raised
    bones |= {"cape_01": ("spine_02", n - V((0, 0, .1)), hip), "cape_02": ("cape_01", hip, hip - V((0, 0, .5))), "hair_01": ("head", n + V((-.12, 0, .18)), n + V((-.16, 0, -.12))), "hair_02": ("hair_01", n + V((-.16, 0, -.12)), n + V((-.18, 0, -.42))),
              "arm_r": ("spine_02", n + V((-.24, 0, -.12)), n + V((-.44, 0, -.38))), "arm_l": ("spine_02", n + V((.20, 0, -.10)), n + V((.46, 0, -.20))), "weapon": ("hand_r", grip, grip + V((0, 0, .2))),
              "weapon_sleeve": ("arm_r", n + V((-.4355 * (1 if body == "female" else 1.18), 0, -.389)), n + V((-.4355 * (1 if body == "female" else 1.18), 0, -.19))), "lantern": ("pelvis", n + V((.17, 0, -.36)), n + V((.25, 0, -.70)))}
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
            rig[LABEL[k]] = 0 if k == "eyes" else 1 if body == "female" else 2
            rig.id_properties_ui(LABEL[k]).update(min=0, max=3 if k == "eyes" else 2, description=CHOICES[k])
        else:
            rig[LABEL[k]] = body == "female" and k != "over" or k not in ("head", "hair", "sigil", "chest", "neck", "off_hand", "belt") and k != "over"
    for name, bone in (("socket_head", "head"), ("socket_back", "spine_02"), ("socket_hand_r", "hand_r"), ("socket_hand_l", "hand_l"), ("socket_belt_l", "lantern"), ("socket_face_eyes", "head")):
        s = bpy.data.objects.new(f"{body} {name}", None)
        s.empty_display_type, s.empty_display_size = "CIRCLE", .03
        where.objects.link(s)
        s.parent, s.parent_type, s.parent_bone = rig, "BONE", bone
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


def weights(o, bone, at):
    """How a point goes with the bones: cloth and hair bend, the rest is stiff."""
    left, right = min(v.co.x for v in o.data.vertices), max(v.co.x for v in o.data.vertices)
    lo, hi = min(v.co.z for v in o.data.vertices), max(v.co.z for v in o.data.vertices)
    out = []
    for v in o.data.vertices:
        down = (hi - v.co.z) / max(hi - lo, 1e-6)
        soft = lambda a, b: min(max((down - a) / (b - a), 0), 1)
        if bone == "spine":
            out.append({"spine_02": 1 - soft(.35, .75), "spine_01": soft(.35, .75)})
        elif bone == "skirt":
            side = min(max((v.co.x - at.x) / .30 + .5, 0), 1)
            k = soft(.10, .95) * .55
            out.append({"pelvis": 1 - k, "thigh_l": k * side, "thigh_r": k * (1 - side)})
        elif bone in ("leg_r", "leg_l"):
            low = soft(.38, .62)
            out.append({f"thigh_{bone[-1]}": 1 - low, f"shin_{bone[-1]}": low})
        elif bone == "cape":
            a, b = soft(.05, .5), soft(.45, 1)
            out.append({"spine_02": 1 - a, "cape_01": a * (1 - b), "cape_02": a * b})
        elif bone == "hair":
            outer = min(max((abs(v.co.x - at.x - .03) - .12) / .14, 0), 1) * soft(.45, .8)
            out.append({"head": 1 - outer, "hair_01": outer * (1 - soft(.7, 1)), "hair_02": outer * soft(.7, 1)})
        elif bone == "feet":
            out.append({"foot_l": 1.0} if v.co.x > left + .45 * (right - left) else {"foot_r": 1.0})  # between the boots
        else:
            out.append({bone: 1.0})
    return out


def character(body, x, scene):
    where = collection(f"Character {body}", scene)
    rig = skeleton(body, scene, where)
    at = (rig.data.bones["thigh_r"].head_local + rig.data.bones["thigh_l"].head_local) / 2
    layers = DATA[body]["layers"]
    parts = collection(f"{body} pieces", scene)
    for name, (order, bone, rule) in PIECES.items():
        files = {"pendant": ["neck_item"], "open_hand": ["hand_l_dressed"]}.get(name, [name] if name in layers else [f"{name}_0", f"{name}_1"])
        for f in files:
            if f not in layers:
                raise SystemExit(f"{body}: no picture for {f}")
            o = card(f"{body} {f}", LAYERS / body / f"{f}.png", layers[f], parts, order, {"skirt": (10, 12), "leg_r": (1, 14), "leg_l": (1, 14), "cape": (10, 12), "hair": (12, 12), "spine": (1, 8), "feet": (24, 1)}.get(bone, (1, 1)))
            for i, w in enumerate(weights(o, bone, at)):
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
        body = sum(turns.get(b, 0) for b in ("root", "pelvis", "spine_01", "spine_02"))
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
    for k, v in switch.items():
        rig[LABEL[k]] = v
        rig.keyframe_insert(f'["{LABEL[k]}"]', frame=frame)


def idle(p):
    s, c = math.sin(p), math.cos(p)
    return {"staff": .8 * s, "spine_01": .8 * s, "spine_02": .8 * s, "head": -1.8 * s, "upper_arm_r": 3 + 2 * s, "upper_arm_l": -2 * s, "forearm_r": 40 + 2 * c, "forearm_l": -2 * c, "arm_r": 1.2 * s, "arm_l": -1.8 * s, "cape_01": 1.5 * c, "cape_02": 2.5 * s, "hair_01": 1.5 * c, "hair_02": 3 * s, "lantern": 3 * s}, .004 * s


def gait(p, big):
    """big: 1 a walk, 2 a run. He faces front right, so forward is to the right and a little down."""
    s, c, run = math.sin(p), math.cos(p), big - 1
    swing = 14 + 8 * run
    knee = lambda q: max(math.cos(q), 0) ** 1.3 * (16 + 26 * run)  # bent while the leg comes forward
    t = {"thigh_r": swing * -s - 3 * run, "thigh_l": swing * s - 3 * run, "shin_r": knee(p), "shin_l": knee(p + math.pi), "foot_r": -.35 * knee(p) + 4 * s, "foot_l": -.35 * knee(p + math.pi) - 4 * s,
         "upper_arm_r": 3 + (8 + 2 * run) * s, "upper_arm_l": -(13 + 9 * run) * s, "forearm_r": 40 + 4 * s, "forearm_l": -12 - 16 * run - 6 * s, "arm_r": (3 + 3 * run) * s, "arm_l": -(3.5 + 3 * run) * s,
         "staff": 3 + 9 * run + 3 * s, "pelvis": 1.2 * s, "spine_01": 1.5 + 3 * run, "spine_02": 1.5 + 3.5 * run - 2.2 * s, "head": -2 - 4.5 * run + 1.2 * s + 1.2 * math.sin(2 * p), "cape_01": 4 + 9 * run + 2.5 * math.sin(2 * p - .8), "cape_02": 7 + 14 * run + 4 * math.sin(2 * p - 1.6),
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
MOVES |= {n: v[0] for n, v in COMBAT.items()}


def movements(rig, scene):
    start = 1
    rig.animation_data_create()
    for name, long in MOVES.items():
        a = bpy.data.actions.new(f"{rig.name.split('_')[0]} {name}")
        a.use_fake_user = True
        rig.animation_data.action = a
        if name == "cast":
            for f, t, eyes in CASTING:
                pose(rig, 1 + f, t, eyes=eyes, over=False)
        elif name in COMBAT:
            for f, t, up, aside, eyes in COMBAT[name][2]:
                pose(rig, 1 + f, {k: v for k, v in t.items() if k != "over"}, up, aside, eyes=eyes, over=bool(t.get("over")))
            grip(rig, long)
        else:
            step = 6 if name == "idle" else 2 if name == "walk" else 1
            for f in range(0, long + 1, step):
                p = 2 * math.pi * f / long
                t, up = idle(p) if name == "idle" else gait(p, 1 if name == "walk" else 2)
                pose(rig, 1 + f, t, up, over=False)
            for f, e in ((0, 0), (38, 2), (42, 0)) if name == "idle" else ((0, 0),):
                rig[LABEL["eyes"]] = e
                rig.keyframe_insert(f'["{LABEL["eyes"]}"]', frame=1 + f)
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        if curve.data_path in (f'["{LABEL["eyes"]}"]', f'["{LABEL["over"]}"]'):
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
        if not scene.timeline_markers.get(name):
            scene.timeline_markers.new(name, frame=start)
            title = words(scene, name.upper(), 0, 2.36, .13)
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
    groups = {"1 LIMBS, WOMAN": ("female", ["head", "neck", "trunk", "seat"] + [f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"]),
              "2 LIMBS, MAN": ("male", ["head", "neck", "trunk", "seat"] + [f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"]),
              "3 FACE AND HAIR": ("female", ["hair", "eye-neutral_0", "eye-blink_0", "eye-cast_0", "brow-neutral_0", "brow_0", "mouth-smile_0", "sigil-violet_0"]),
              "4 EQUIPMENT": ("female", ["hood", "shoulders", "chest", "sleeve_r", "sleeve_l", "waist", "legs", "feet", "back", "pauldrons", "bracer_r", "wrap", "legging_r", "legging_l", "neck_item", "aura_staff", "astrolabe_large", "lantern_large"])}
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
    assert {"head_hooded", "neck_item", "hood", "chest", "aura_staff", "fist_r", "lantern_large"} <= full and not {"trunk", "hand_r", "staff_bare", "hair"} & full, full
    off = switch(**{s: False for s in SLOTS}, hair=False, sigil=False)
    assert off == {"head", "neck", "trunk", "seat"} | {f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"}, off
    for s in SLOTS:
        assert switch(**{s: True}) != off, f"the switch {s} shows nothing"
        switch(**{s: False})
    for s in ("shoulders", "arms", "legs"):
        assert switch(**{s: 2}) != switch(**{s: 1}), f"{s} has no second choice"
        switch(**{s: False})
    held = switch(main_hand=True)
    assert "staff_bare" in held and "hand_r" not in held
    for name, m in ((m.name, m) for m in stage.timeline_markers if m.name not in COMBAT):
        stage.frame_set(m.frame + 5)
        a = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["thigh_r"].matrix.copy()
        stage.frame_set(m.frame + 11)
        b = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["spine_02"].matrix
        assert (b.to_translation() - f.data.bones["spine_02"].head_local).length < .2, name
    far = max(WRIST, key=lambda w: abs(w[2]))
    assert abs(far[2]) <= 45, f"a wrist would bend {far[2]:.0f} degrees: {far}, {sorted({(n, f, round(o)) for n, f, o in WRIST if abs(o) > 45})[:12]}"
    print("self-test OK:", len(SLOTS), "slots switch,", len(MOVES), "movements")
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
