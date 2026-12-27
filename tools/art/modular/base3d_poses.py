# The first design poses, for the eye: one hand, both hands, a blow, and one step of the run. Read by base3d.py.
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "3D base"
F = {who: Figure(scene, who, x) for who, x in (("seer", -1.75), ("ranger", 0), ("fighter", 1.75))}
START = V((-.30, -.20, .80))  # where the main control rests
to = lambda x, forward, z: V((x, -forward, z)) - START
ranger, seer, fighter = F["ranger"], F["seer"], F["fighter"]
R1 = ranger.hold("r", "item_ctrl"); R2 = ranger.hold("l", "item_ctrl", .26)
S1 = seer.hold("r", "item_ctrl"); S2 = seer.hold("l", "lamp_ctrl"); S3 = seer.hold("l", "item_ctrl", .26)
G1 = fighter.hold("r", "item_ctrl"); G2 = fighter.hold("l", "shield_ctrl")
LAMP = V((.32, -.22, .80))
left = lambda x, forward, z: V((x, -forward, z)) - LAMP
POSES = ["one hand", "both hands: guard", "both hands: blow", "running"]
feet = {0: ((.02, .03), (-.02, -.02)), 1: ((.06, .16), (-.06, -.16)), 2: ((.05, .30), (-.05, -.24)), 3: ((-.02, .34), (.02, -.30))}
for i, name in enumerate(POSES):
    f = 1 + 24 * i
    scene.timeline_markers.new(name, frame=f)
    for who, fig in F.items():
        (lx, lf), (rx, rf) = feet[i]
        low = (0, -.05, -.10, -.03)[i]
        lean = (0, 8, 20, 17)[i]
        twist = (0, -18, 28 if who == "fighter" else 4, -12)[i]  # with both hands on a shaft the front shoulder stays in front
        fig.key(f, "pelvis", (0, -(0, .02, .08, .04)[i], low), rot("X", lean * .4) @ rot("Z", twist * .3))
        fig.key(f, "chest", None, rot("X", lean * .5) @ rot("Z", twist * .7))
        fig.key(f, "head", None, rot("X", -lean * .6) @ rot("Z", -twist * .8))
        for s, (x, fw) in (("l", (lx, lf)), ("r", (rx, rf))):
            lift = .20 if i == 3 and s == "r" else 0
            fig.key(f, f"foot_ctrl_{s}", (x, -fw, lift))
    # spear and staff: main hand on the grip, second hand on the point beside it
    ranger.key(f, "item_ctrl", (to(-.33, .14, .84), to(-.12, .10, .84), to(-.08, .18, .97), to(-.30, .02, .78))[i], (aim((-.04, 0, 1)), aim((.35, -.85, .32)), aim((.10, -1, .02)), aim((.10, -.90, .42)))[i])
    ranger.grip_key(f, {R1: ((0, 1, 0), (0, 0, 1), (0, 0, 1), (0, 0, 1))[i], R2: (None, (0, 0, 1), (0, 0, 1), None)[i]})
    seer.key(f, "item_ctrl", (to(-.33, .14, .84), to(-.12, .10, .84), to(-.08, .18, 1.0), to(-.30, .02, .78))[i], (aim((-.04, 0, 1)), aim((.35, -.70, .60)), aim((.10, -1, .15)), aim((.10, -.80, .60)))[i])
    seer.grip_key(f, {S1: ((0, 1, 0), (0, 0, 1), (0, 0, 1), (0, 0, 1))[i], S2: ((0, 0, 1), None, None, (0, 0, 1))[i], S3: (None, (0, 0, 1), (0, 0, 1), None)[i]})
    seer.key(f, "lamp_ctrl", (left(.36, .16, .80), left(.22, -.02, .70), left(.22, -.02, .70), left(.30, .30, .92))[i])
    fighter.key(f, "item_ctrl", (to(-.32, .08, .86), to(-.24, .20, .92), to(-.02, .42, 1.02), to(-.34, -.16, .80))[i], (aim((-.25, -.35, -.9)), aim((.10, -.55, .83)), aim((.25, -1, .10)), aim((-.05, -.75, -.55)))[i])
    fighter.grip_key(f, {G1: ((0, 0, 1) if i == 0 else (0, 1, .2) if i < 3 else (0, .3, 1)), G2: (-.2, 1, .2)})
    fighter.key(f, "shield_ctrl", (left(.36, .12, .82), left(.22, .32, 1.0), left(.38, .10, .92), left(.30, .32, .98))[i], (rot("Z", -20), rot("Z", -70), rot("Z", -10), rot("Z", -60))[i])
scene.frame_end = 24 * len(POSES)
# light, ground and the game's camera
w = bpy.data.worlds.new("3D base")
w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (.80, .78, .72, 1)
scene.world = w
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy, sun.rotation_euler = 2.6, (math.radians(50), 0, math.radians(25))
scene.collection.objects.link(sun)
cam = bpy.data.objects.new("game camera", bpy.data.cameras.new("game camera"))
cam.data.type, cam.data.ortho_scale = "ORTHO", 5.6
cam.location, cam.rotation_euler = (0, -10, 1.05 + 10 * math.tan(math.radians(6))), (math.radians(84), 0, 0)
scene.collection.objects.link(cam)
scene.camera = cam
scene.render.resolution_x, scene.render.resolution_y = 1600, 800
scene.view_settings.view_transform = "Standard"
scene.frame_set(1)
if OUT.endswith(".blend"):
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(OUT).resolve()), compress=True)
# what the painted figure needs from it: every joint as the game's camera sees it, x to the right, z up, and its depth (small = near)
seen = cam.matrix_world.to_3x3()
flat = lambda p: [round(p.dot(seen.col[0]), 4), round(p.dot(seen.col[1]) - cam.location.dot(seen.col[1]) + 1.05, 4), round(-p.dot(seen.col[2]), 4)]
told, worst = {}, 0
for i, name in enumerate(POSES):
    scene.frame_set(1 + 24 * i)
    now = bpy.context.evaluated_depsgraph_get()
    for who, fig in F.items():
        rig = fig.rig.evaluated_get(now)
        at = lambda b, k=0: rig.matrix_world @ rig.pose.bones[b].head.lerp(rig.pose.bones[b].tail, k) - V((fig.rig.location.x, 0, 0))
        row = {"neck": flat(at("neck")), "crown": flat(at("head", 1)), "hip": flat(at("pelvis")), "chest": flat(at("chest", 1))}
        for s in "rl":
            row |= {f"{n}_{s}": flat(at(f"{b}_{s}", k)) for n, b, k in (("shoulder", "upper_arm", 0), ("elbow", "forearm", 0), ("wrist", "hand", 0), ("fist", "hand", .62), ("hip", "thigh", 0), ("knee", "shin", 0), ("ankle", "foot", 0), ("ball", "foot", 1))}
        row |= {f"item_{n}": flat(at(f"{fig.item}_{n}")) for n in HANDLE[fig.item]}
        row["holds"] = {}
        for n, e in fig.grips.items():
            s, ctrl = n.split()[2], n.split()[1]
            if fig.rig.pose.bones[f"hand_{s}"].constraints[n].influence > .5:
                heart = bpy.data.objects[f"{e.name} heart"].evaluated_get(now).matrix_world.translation - V((fig.rig.location.x, 0, 0))
                off = (at(f"hand_{s}", .62) - heart).length
                worst = max(worst, off)
                assert off < .012, f"{name}, {who}: the {s} fist is {off:.3f} off the handle"
                row["holds"][s] = ctrl
        told[f"{name}|{who}"] = row
    scene.render.filepath = f"{Path(POINTS).parent}/base3d-{i}.png"
    bpy.ops.render.render(write_still=True)
Path(POINTS).write_text(json.dumps(told, indent=0))
print(f"3D base OK: {len(fig.rig.data.bones)} bones, {len(POSES)} poses, fists at most {worst:.4f} off their handles")
