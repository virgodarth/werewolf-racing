"""Pictures of the hands in the poses of Virgo's hand sheet, from the back, the palm and the thumb side. Usage: Blender -b BODIES.blend -P hand_shots.py -- OUT WHO..."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector as V

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hand3d  # noqa: E402

OUT, *WHO = sys.argv[sys.argv.index("--") + 1:]
U, K, W, T, B = 1.955 / 381.5, 8, 60, 44, 6
s = bpy.data.scenes["Base bodies"]
s.render.film_transparent = True
s.render.image_settings.color_mode = "RGBA"
s.render.resolution_x, s.render.resolution_y = W * K, (T + B) * K
cam = s.camera
cam.data.ortho_scale, cam.data.clip_start = W * U, .001
grip = s.objects["woman socket_weapon_grip_r"]
m = bpy.data.materials.new("handle")
m.use_nodes = True
m.node_tree.nodes.clear()
glow, out = m.node_tree.nodes.new("ShaderNodeEmission"), m.node_tree.nodes.new("ShaderNodeOutputMaterial")
glow.inputs[0].default_value = (.30, .20, .12, 1)
m.node_tree.links.new(glow.outputs[0], out.inputs[0])
bpy.ops.mesh.primitive_cylinder_add(radius=hand3d.HANDLE[1] * U, depth=30 * U, vertices=48)
handle = bpy.context.object
handle.data.materials.append(m)
for who in WHO:
    r = s.objects[f"{who}_base"]
    r.animation_data.action = None
    r["View"] = 0
    r.rotation_euler = (0, 0, 0)
    for b in r.pose.bones:
        b.matrix_basis.identity()
    socket = s.objects[f"{who} socket_weapon_grip_r"]
    for pose in hand3d.POSES:
        r["Right hand"] = list(hand3d.POSES).index(pose)
        r.update_tag()
        bpy.context.view_layer.update()
        for o in s.objects:
            if o.type == "MESH":
                o.hide_render = o.name not in (f"{who} hand_r",) and not (o == handle and pose == "grip")
                if o.name.startswith(who) and o.animation_data:
                    for d in list(o.animation_data.drivers):
                        if d.data_path == "hide_render":
                            o.driver_remove("hide_render")
        at = socket.matrix_world  # x across the palm to the fingers, y along the handle, z out of the palm
        handle.matrix_world = at.normalized() @ Matrix.Rotation(-math.pi / 2, 4, "X")
        n = at.normalized().to_3x3()
        lean = Matrix(hand3d.about((0, 1, 0), hand3d.WRIST[pose]).tolist())
        to_thumb, palm = n.col[1], n.col[2]
        ahead = to_thumb.cross(palm) if (at.translation - r.pose.bones["hand_r"].head - r.location).dot(to_thumb.cross(palm)) > 0 else -to_thumb.cross(palm)
        F = Matrix((ahead, to_thumb, palm)).transposed()
        x, y, z = (F @ (lean.transposed() @ V(e)) for e in ((1, 0, 0), (0, 1, 0), (0, 0, 1)))  # the arm of his picture upright, the hand leaning
        wrist = r.matrix_world @ r.pose.bones["hand_r"].head
        for side, right, near in (("back", y, -z), ("palm", y, z), ("thumb", -z, y)):
            # a mirrored view (his back and palm both have the thumb on the right) is the other hand: flip the picture
            up = x
            flip = right.cross(up).dot(near) < 0
            q = Matrix((-right if flip else right, up, near)).transposed()
            cam.rotation_euler = q.to_euler()
            cam.location = wrist + up * ((T - B) / 2 * U) + near * .5
            s.render.filepath = f"{OUT}/{who}-{pose}-{side}.png"
            bpy.ops.render.render(write_still=True)
            if flip:
                im = bpy.data.images.load(s.render.filepath)
                w, h = im.size
                a = np.empty(w * h * 4, np.float32)
                im.pixels.foreach_get(a)
                im.pixels.foreach_set(a.reshape(h, w, 4)[:, ::-1].ravel())
                im.save()
                bpy.data.images.remove(im)
