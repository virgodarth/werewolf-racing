"""Lays Virgo's paintings of a moved shoulder (pose_sheet.py) on the left arm and armpit of a base body; the right side is its mirror image.
Usage: Blender -b BODIES.blend -P pose3d.py -- POSES_FOLDER OUT.npz WHO POSE SIDE   (POSE: up, back or rest)
First the pose he drew (arm, collar bone, turn of the body, size of the picture), then every point of the skin looks for its place in his painting."""
import math
import os
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Quaternion

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grid import agree, blur, flow, smaller  # noqa: E402

FOLDER, OUT, WHO, POSE, SIDE_ = sys.argv[sys.argv.index("--") + 1:]
U = 1.955 / 381.5
data = np.load(Path(FOLDER) / "poses.npz")
skin, cloth, low = (data[f"{WHO}|{POSE}|{SIDE_}|{k}"] for k in ("skin", "cloth", "low"))
H, W = skin.shape
line = 2.0 * .8  # half his line on this picture
scene = bpy.data.scenes["Base bodies"]
rig = scene.objects[f"{WHO}_base"]
for o in list(scene.objects):
    if o != rig and o.type != "CAMERA" and not (o.parent == rig and o.type == "MESH" and " of the " not in o.name and o.name.split(" ")[1] in ("torso", "arm_l", "arm_r", "hand_l")):
        bpy.data.objects.remove(o)
rig.animation_data.action = None
rig["View"], rig["Left hand"], rig["Right hand"] = 0, 1.0 if POSE == "up" else 0.0, 0.0
rig.location, rig.rotation_euler = (0, 0, 0), (0, 0, 0)
parts = {o.name.split(" ")[1]: o for o in rig.children}
for o in parts.values():
    for m in o.modifiers:
        if m.type == "SOLIDIFY":
            for path in ("show_viewport", "show_render"):
                m.driver_remove(path)
            m.show_viewport = False
order = ["torso", "arm_l", "hand_l", "arm_r"]
quads, start, count = [], {}, 0
for n in order:
    me = parts[n].data
    quads.append(np.array([(list(f.vertices) + [f.vertices[2]])[:4] for f in me.polygons]) + count)
    start[n] = (count, count + len(me.vertices))
    count += len(me.vertices)
quads = np.concatenate(quads)
hem = np.empty(len(parts["torso"].data.vertices), np.float32)
parts["torso"].data.attributes["cloth"].data.foreach_get("value", hem)
rest = np.empty(len(hem) * 3, np.float32)
parts["torso"].data.vertices.foreach_get("co", rest)
rest = rest.reshape(-1, 3)
kind = np.zeros(count, int)  # 1 the skin of the moved arm, 2 shirt, 3 other
kind[start["torso"][0]:start["torso"][1]] = np.where(hem > .5, 2, np.where(rest[:, 0] > .1, 1, 3))
kind[start["arm_l"][0]:start["hand_l"][1]], kind[start["arm_r"][0]:] = 1, 3
SIDE, AHEAD, UP = (1, 0, 0), (0, -1, 0), (0, 0, 1)
yaw = {("up", "front"): 0, ("up", "back"): 180, ("back", "front"): -30, ("back", "back"): 145, ("rest", "front"): 0, ("rest", "back"): 180}[POSE, SIDE_]
size = 2 * 2.1  # points of the picture for one pixel of the body
ys, xs = np.nonzero(cloth)
KNOBS = [("size", None, size, .2), ("x", None, float(np.median(xs)), 14), ("y", None, float(ys.min()), 14), ("yaw", None, yaw, 9), ("spine_02", SIDE, 0, 5), ("spine_02", UP, 0, 8), ("longer", None, 1.12, .1)]
KNOBS += [("clavicle_l", AHEAD, 25, 12), ("upperarm_l", AHEAD, 88, 18), ("upperarm_l", SIDE, 0, 16), ("lowerarm_l", AHEAD, 26, 18), ("lowerarm_l", SIDE, 0, 14), ("hand_l", AHEAD, 14, 12), ("upperarm_l", "own", -40, 20), ("hand_l", "own", -50, 20)] if POSE == "up" else [
    ("clavicle_l", AHEAD, 0, 6), ("upperarm_l", AHEAD, 0, 10), ("upperarm_l", SIDE, 0, 12), ("lowerarm_l", AHEAD, 0, 12), ("lowerarm_l", SIDE, 0, 12)] if POSE == "rest" else [
    ("clavicle_l", AHEAD, 4, 8), ("upperarm_l", AHEAD, 14, 14), ("upperarm_l", SIDE, 38, 16), ("lowerarm_l", AHEAD, 0, 12), ("lowerarm_l", SIDE, -8, 14), ("upperarm_r", SIDE, 0, 14), ("upperarm_r", AHEAD, 0, 10)]


def body(x):
    """The skin in the pose of the knobs."""
    turns = {}
    for (b, axis, _, _), k in zip(KNOBS, x):
        if axis:
            pose = rig.pose.bones[b]
            way = (pose.bone.tail_local - pose.bone.head_local) if axis == "own" else axis
            turns[b] = turns.get(b, Quaternion()) @ Quaternion(way, math.radians(k)) if axis == "own" else Quaternion(axis, math.radians(k)) @ turns.get(b, Quaternion())
    for b, q in turns.items():
        pose = rig.pose.bones[b]
        r = pose.bone.matrix_local.to_quaternion()
        pose.rotation_quaternion = r.inverted() @ q @ r
    rig.update_tag()
    bpy.context.view_layer.update()
    now = bpy.context.evaluated_depsgraph_get()
    got = []
    for n in order:
        me = parts[n].evaluated_get(now).data
        p = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get("co", p)
        got.append(p.reshape(-1, 3))
    return np.concatenate(got)


def flat(p, x):
    c, s = math.cos(math.radians(x[3])), math.sin(math.radians(x[3]))
    e = np.stack([(p[:, 0] * c - p[:, 1] * s) / U * x[0] + x[1], x[2] + ((381.5 - 134) - p[:, 2] / U) * x[0]], 1)
    a, b = start["arm_l"][0], start["hand_l"][1]  # he draws the moved arm a little longer than the standard one
    root = np.array(rig.pose.bones["upperarm_l"].head)
    root = np.array([(root[0] * c - root[1] * s) / U * x[0] + x[1], x[2] + ((381.5 - 134) - root[2] / U) * x[0]])
    e[a:b] = root + (e[a:b] - root) * x[6]
    return e, p[:, 0] * s + p[:, 1] * c


SPREAD = np.array([((i + .5) / 6, (j + .5) / 6) for i in range(6) for j in range(6)])
SHARE = np.stack([(1 - SPREAD[:, 0]) * (1 - SPREAD[:, 1]), SPREAD[:, 0] * (1 - SPREAD[:, 1]), SPREAD[:, 0] * SPREAD[:, 1], (1 - SPREAD[:, 0]) * SPREAD[:, 1]], 1)
FACE = np.array([np.bincount(kind[q]).argmax() for q in quads])


def picture(e, deep, step=1):
    """What is seen in the picture: 0 paper, else the kind of skin; and how near it is."""
    q = np.einsum("fvc,sv->fsc", e[quads[::step]], SHARE).reshape(-1, 2).astype(int)
    z = np.einsum("fv,sv->fs", deep[quads[::step]], SHARE).ravel()
    k = np.repeat(FACE[::step], len(SHARE))
    ok = (q[:, 0] >= 0) & (q[:, 0] < W) & (q[:, 1] >= 0) & (q[:, 1] < H)
    q, z, k = q[ok], z[ok], k[ok]
    i = np.argsort(-z, kind="stable")
    m, near = np.zeros((H, W), int), np.full((H, W), 9.0)
    m[q[i, 1], q[i, 0]], near[q[i, 1], q[i, 0]] = k[i], z[i]
    m[int(low):] = 0
    return m, near


inside, shirt = smaller(skin, line), smaller(cloth, line)


def solid(m):
    q = m.copy()
    q[1:-1, 1:-1] |= (m[:-2, 1:-1] & m[2:, 1:-1]) | (m[1:-1, :-2] & m[1:-1, 2:])
    return q


def score(x):
    m, _ = picture(*flat(body(x), x))
    return .62 * agree(solid(m == 1), inside) + .38 * agree(solid(m == 2), shirt) - .0015 * sum(((v - k[2]) / k[3]) ** 2 for k, v in zip(KNOBS, x))


x = np.array([k[2] for k in KNOBS], float)
now = first = score(x)
for step in (1.0, .5, .5, .25, .12):
    for i, (_, _, begin, reach) in enumerate(KNOBS):
        for sign in (1, -1):
            for _ in range(3):
                y = x.copy()
                y[i] += sign * step * reach
                if abs(y[i] - begin) > reach * 4 or (v := score(y)) <= now:
                    break
                x, now = y, v
p = body(x)
e, deep = flat(p, x)
seen_, near = picture(e, deep)
stance = agree(solid(seen_ == 1), inside), agree(solid(seen_ == 2), shirt)
link = np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)])
link = link[link[:, 0] != link[:, 1]]
ties = np.maximum(np.bincount(link.ravel(), minlength=count), 1)[:, None]


def together(a, times):
    for _ in range(times):
        a = a * .4 + np.stack([np.bincount(link[:, 0], a[link[:, 1], i], count) + np.bincount(link[:, 1], a[link[:, 0], i], count) for i in range(a.shape[1])], 1) / ties * .6
    return a


moved, best = np.zeros((count, 2)), (0, None)
for go in range(26):  # every point looks for its place in his painting
    m, _ = picture(e + moved, deep)
    d, fits = flow(solid(m == 1), inside, e + moved, *((8, 24) if go < 14 else (4, 14)), 4)
    if fits > best[0]:
        best = (fits, moved.copy())
    moved = together(moved + .6 * d, 4 if go < 14 else 2)
fits, moved = best
e = e + moved
n = np.cross(p[quads[:, 2]] - p[quads[:, 0]], p[quads[:, 3]] - p[quads[:, 1]])
normal = np.zeros_like(p)
for k in range(4):
    np.add.at(normal, quads[:, k], n)
normal /= np.maximum(np.linalg.norm(normal, axis=1), 1e-12)[:, None]
c, s = math.cos(math.radians(x[3])), math.sin(math.radians(x[3]))
facing = -(normal[:, 0] * s + normal[:, 1] * c)
i = np.clip(e.astype(int), 0, [W - 1, H - 1])
_, near = picture(e, deep)
free = deep < near[i[:, 1], i[:, 0]] + 5 * U
weight = np.clip((facing - .02) / .25, 0, 1) * free * (kind == 1) * (e[:, 1] < low - 8)
weight = np.clip(together(weight[:, None], 2)[:, 0], 0, 1) * (kind == 1)
got = {"knobs": x, "names": np.array([f"{k[0]} {k[1]}" for k in KNOBS]), "fits": np.array([*stance, fits])}
for n_ in ("torso", "arm_l", "hand_l"):
    a, b = start[n_]
    got[n_] = np.stack([e[a:b, 0] / W, 1 - e[a:b, 1] / H, weight[a:b]], 1).astype(np.float32)
np.savez_compressed(OUT, **got)
show = np.full((H, W, 4), 1, np.float32)
m, _ = picture(*flat(p, x))
for k, tone in ((1, (.95, .7, .6)), (2, (.5, .55, .4)), (3, (.8, .8, .8))):
    show[solid(m == k), :3] = tone
edge_ = inside & ~smaller(inside, 1.5) | shirt & ~smaller(shirt, 1.5)
show[edge_, :3] = (.1, .2, .9)
im = bpy.data.images.new("check", W, H)
im.pixels.foreach_set(show[::-1].ravel())
im.filepath_raw, im.file_format = OUT.replace(".npz", "-check.png"), "PNG"
im.save()
print(f"POSE {WHO} {POSE} {SIDE_}: start {first:.2f}, arm {stance[0] * 100:.0f} %, shirt {stance[1] * 100:.0f} %, painting on the skin {fits * 100:.1f} %;", " ".join(f"{k[0]}:{v:.0f}" for k, v in zip(KNOBS, x)), flush=True)
