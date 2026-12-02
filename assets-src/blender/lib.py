"""Pustaka pembantu untuk membangun model 3D secara prosedural di Blender.

Konvensi:
- Satuan meter, ukuran mendekati benda nyata.
- Sumbu Z ke atas, sisi depan benda menghadap -Y (tampak depan Blender).
- Setiap klip animasi dibuat sebagai NLA track bernama sama pada semua objek
  yang ikut bergerak, sehingga eksportir glTF menggabungkannya menjadi satu
  animasi (mode NLA_TRACKS).
- Properti kustom "label" -> ditampilkan sebagai label di penampil web.
- Properti kustom "shell" -> rumah/casing yang dapat dibuat tembus pandang.
"""

import math
import os

import bpy  # bpy harus diimpor sebelum bmesh
import bmesh
from mathutils import Matrix, Vector

FPS = 24
_MATS = {}


# ---------------------------------------------------------------- adegan ---

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MATS.clear()
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start = 1
    sc.frame_end = 120
    return sc


def _link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.empty_display_size = 0.01
    o.location = loc
    o.rotation_euler = rot
    _link(o)
    if parent is not None:
        o.parent = parent
    return o


# ------------------------------------------------------------- material ---

def _rgb(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        # sRGB -> linear
        return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in v)
    return tuple(c)


def mat(name, color="#808080", metal=0.0, rough=0.5, emit=None, emit_strength=0.0, alpha=1.0):
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*_rgb(color), 1.0)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if emit is not None:
        bsdf.inputs["Emission Color"].default_value = (*_rgb(emit), 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except AttributeError:
            m.blend_method = "BLEND"
    m.diffuse_color = (*_rgb(color), alpha)
    _MATS[name] = m
    return m


# Palet bersama
def palette():
    return {
        "copper": mat("tembaga", "#C8733A", metal=1.0, rough=0.35),
        "brass": mat("kuningan", "#C9A64B", metal=1.0, rough=0.35),
        "steel": mat("baja", "#B8BCC2", metal=1.0, rough=0.3),
        "darksteel": mat("baja_gelap", "#5A5F66", metal=0.9, rough=0.45),
        "zinc": mat("seng", "#D5D8DC", metal=0.8, rough=0.4),
        "black": mat("plastik_hitam", "#1C1E22", rough=0.55),
        "darkgrey": mat("plastik_abu_gelap", "#3A3F47", rough=0.55),
        "grey": mat("plastik_abu", "#8C929B", rough=0.5),
        "lightgrey": mat("plastik_abu_muda", "#C9CDD2", rough=0.5),
        "white": mat("plastik_putih", "#EEEFEF", rough=0.45),
        "red": mat("plastik_merah", "#C8202A", rough=0.4),
        "green": mat("plastik_hijau", "#1F9A45", rough=0.4),
        "yellow": mat("plastik_kuning", "#F2B705", rough=0.5),
        "blue": mat("plastik_biru", "#1E5AA8", rough=0.45),
        "orange": mat("plastik_oranye", "#F07A12", rough=0.45),
        "pcb": mat("pcb_hijau", "#1D6B3A", rough=0.6),
        "label": mat("teks_putih", "#F4F4F4", rough=0.6),
        "labeldark": mat("teks_hitam", "#111111", rough=0.6),
        # warna kabel PUIL
        "w_L1": mat("kabel_L1_coklat", "#7A4A1E", rough=0.5),
        "w_L2": mat("kabel_L2_hitam", "#1A1A1A", rough=0.5),
        "w_L3": mat("kabel_L3_abu", "#8A8D91", rough=0.5),
        "w_N": mat("kabel_N_biru", "#1F64C8", rough=0.5),
        "w_PE": mat("kabel_PE_hijaukuning", "#9ABF1E", rough=0.5),
        "w_ctrl": mat("kabel_kontrol_merah", "#B3141C", rough=0.5),
    }


# ---------------------------------------------------------------- mesh ---

def _finish(name, bm, material, loc, rot, parent, smooth_angle=0.7, shade="auto"):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    _link(o)
    if material is not None:
        me.materials.append(material)
    if shade == "auto":
        me.shade_smooth()
        me.set_sharp_from_angle(angle=smooth_angle)
    elif shade == "smooth":
        me.shade_smooth()
    o.location = loc
    o.rotation_euler = rot
    if parent is not None:
        o.parent = parent
    return o


def _bevel(bm, width, segments):
    if width and width > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=width,
                        segments=segments, affect="EDGES", profile=0.5,
                        clamp_overlap=True)


def box(name, size, loc=(0, 0, 0), material=None, bevel=0.0, seg=2, parent=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, calc_uvs=True)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    _bevel(bm, bevel, seg)
    return _finish(name, bm, material, loc, rot, parent)


def _axis_rot(axis):
    return {"X": Matrix.Rotation(math.pi / 2, 4, "Y"),
            "Y": Matrix.Rotation(math.pi / 2, 4, "X"),
            "Z": Matrix.Identity(4)}[axis]


def cyl(name, r, depth, loc=(0, 0, 0), material=None, axis="Z", verts=32, bevel=0.0,
        seg=2, parent=None, r2=None, rot=(0, 0, 0)):
    """Silinder (atau kerucut terpancung bila r2 diberikan) sepanjang sumbu axis."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts,
                          radius1=r, radius2=r if r2 is None else r2, depth=depth,
                          calc_uvs=True)
    bmesh.ops.transform(bm, matrix=_axis_rot(axis), verts=bm.verts)
    _bevel(bm, bevel, seg)
    return _finish(name, bm, material, loc, rot, parent)


def tube(name, r_out, r_in, depth, loc=(0, 0, 0), material=None, axis="Z", verts=48,
         parent=None, bevel=0.0, rot=(0, 0, 0)):
    """Tabung berongga."""
    bm = bmesh.new()
    h = depth / 2
    outer_b, outer_t, inner_b, inner_t = [], [], [], []
    for i in range(verts):
        a = 2 * math.pi * i / verts
        c, s = math.cos(a), math.sin(a)
        outer_b.append(bm.verts.new((r_out * c, r_out * s, -h)))
        outer_t.append(bm.verts.new((r_out * c, r_out * s, h)))
        inner_b.append(bm.verts.new((r_in * c, r_in * s, -h)))
        inner_t.append(bm.verts.new((r_in * c, r_in * s, h)))
    for i in range(verts):
        j = (i + 1) % verts
        bm.faces.new((outer_b[i], outer_b[j], outer_t[j], outer_t[i]))
        bm.faces.new((inner_b[j], inner_b[i], inner_t[i], inner_t[j]))
        bm.faces.new((outer_t[i], outer_t[j], inner_t[j], inner_t[i]))
        bm.faces.new((outer_b[j], outer_b[i], inner_b[i], inner_b[j]))
    bm.normal_update()
    bmesh.ops.transform(bm, matrix=_axis_rot(axis), verts=bm.verts)
    _bevel(bm, bevel, 2)
    return _finish(name, bm, material, loc, rot, parent)


def sphere(name, r, loc=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), seg=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r, calc_uvs=True)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    return _finish(name, bm, material, loc, (0, 0, 0), parent, shade="smooth")


def torus(name, R, r, loc=(0, 0, 0), material=None, axis="Z", parent=None, maj=40, mn=12):
    bm = bmesh.new()
    for i in range(maj):
        a = 2 * math.pi * i / maj
        for j in range(mn):
            b = 2 * math.pi * j / mn
            x = (R + r * math.cos(b)) * math.cos(a)
            y = (R + r * math.cos(b)) * math.sin(a)
            z = r * math.sin(b)
            bm.verts.new((x, y, z))
    bm.verts.ensure_lookup_table()
    for i in range(maj):
        for j in range(mn):
            a = i * mn + j
            b = ((i + 1) % maj) * mn + j
            c = ((i + 1) % maj) * mn + (j + 1) % mn
            d = i * mn + (j + 1) % mn
            bm.faces.new((bm.verts[a], bm.verts[b], bm.verts[c], bm.verts[d]))
    bmesh.ops.transform(bm, matrix=_axis_rot(axis), verts=bm.verts)
    return _finish(name, bm, material, loc, (0, 0, 0), parent, shade="smooth")


def plane_xz(name, w, h, loc=(0, 0, 0), material=None, parent=None):
    """Bidang datar menghadap -Y dengan UV penuh (untuk layar/tekstur)."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    v = [bm.verts.new(p) for p in ((-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2))]
    f = bm.faces.new(v)
    for loop, (u, vv) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = (u, vv)
    f.normal_update()
    if f.normal.y > 0:
        f.normal_flip()
    return _finish(name, bm, material, loc, (0, 0, 0), parent, shade="flat")


def text(name, body, size, loc=(0, 0, 0), material=None, parent=None, face="-Y",
         depth=0.0, align="CENTER", valign="CENTER", rot=None):
    """Teks 3D dikonversi menjadi mesh. face: arah hadap teks (-Y, +Z, +X, -X)."""
    cu = bpy.data.curves.new(name + "_crv", type="FONT")
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = valign
    cu.extrude = depth
    cu.resolution_u = 2
    tmp = bpy.data.objects.new(name + "_tmp", cu)
    _link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    me.name = name
    o = bpy.data.objects.new(name, me)
    _link(o)
    if material is not None:
        me.materials.clear()
        me.materials.append(material)
    if rot is None:
        rot = {"-Y": (math.pi / 2, 0, 0), "+Z": (0, 0, 0), "+Y": (math.pi / 2, 0, math.pi),
               "+X": (math.pi / 2, 0, math.pi / 2), "-X": (math.pi / 2, 0, -math.pi / 2)}[face]
    o.rotation_euler = rot
    o.location = loc
    if parent is not None:
        o.parent = parent
    return o


def wire(name, points, radius, material=None, parent=None):
    """Kabel berbentuk polyline dengan tikungan halus."""
    cu = bpy.data.curves.new(name + "_crv", type="CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 2
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    cu.resolution_u = 6
    tmp = bpy.data.objects.new(name + "_tmp", cu)
    _link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    o = bpy.data.objects.new(name, me)
    _link(o)
    me.shade_smooth()
    if material is not None:
        me.materials.clear()
        me.materials.append(material)
    if parent is not None:
        o.parent = parent
    return o


def wire_path(name, pts, radius, material=None, parent=None, corner=0.006):
    """Kabel rapi bersudut (seperti kabel panel): titik-titik sudut dibulatkan sedikit."""
    out = [Vector(pts[0])]
    for i in range(1, len(pts) - 1):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[i + 1])
        a = (p0 - p1)
        b = (p2 - p1)
        ca = min(corner, a.length / 2)
        cb = min(corner, b.length / 2)
        out.append(p1 + a.normalized() * ca)
        out.append(p1 + b.normalized() * cb)
    out.append(Vector(pts[-1]))
    cu = bpy.data.curves.new(name + "_crv", type="CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 1
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(out) - 1)
    for p, v in zip(sp.points, out):
        p.co = (v.x, v.y, v.z, 1)
    tmp = bpy.data.objects.new(name + "_tmp", cu)
    _link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    o = bpy.data.objects.new(name, me)
    _link(o)
    if material is not None:
        me.materials.clear()
        me.materials.append(material)
    if parent is not None:
        o.parent = parent
    return o


def screw(name, loc, parent=None, r=0.0032, axis="Y", material=None):
    """Sekrup terminal: kepala silinder + alur."""
    p = palette()
    head = cyl(name, r, r * 0.8, loc, material or p["steel"], axis=axis, verts=20, bevel=r * 0.15, parent=parent)
    if axis == "Y":
        box(name + "_alur", (r * 1.7, r * 0.5, r * 0.3), (0, -r * 0.3, 0), p["darksteel"], parent=head)
    elif axis == "Z":
        box(name + "_alur", (r * 1.7, r * 0.3, r * 0.5), (0, 0, r * 0.3), p["darksteel"], parent=head)
    return head


def tag(obj, label=None, shell=False):
    if label:
        obj["label"] = label
    if shell:
        obj["shell"] = True
    return obj


# ------------------------------------------------------------- animasi ---

def clip(name, obj, keys, interp="BEZIER"):
    """Buat klip animasi `name` pada objek.

    keys: daftar (frame, {"location": (...), "rotation_euler": (...), "scale": (...)})
    Nilai yang tidak disebut pada suatu key memakai nilai rest (posisi awal).
    """
    rest = {"location": tuple(obj.location), "rotation_euler": tuple(obj.rotation_euler),
            "scale": tuple(obj.scale)}
    used = set()
    for _, props in keys:
        used.update(props.keys())
    prefs = bpy.context.preferences.edit
    old = prefs.keyframe_new_interpolation_type
    prefs.keyframe_new_interpolation_type = interp
    ad = obj.animation_data_create()
    act = bpy.data.actions.new(f"{name}__{obj.name}")
    ad.action = act
    for frame, props in keys:
        for path in used:
            setattr(obj, path, props.get(path, rest[path]))
            obj.keyframe_insert(path, frame=frame)
    prefs.keyframe_new_interpolation_type = old
    track = ad.nla_tracks.new()
    track.name = name
    track.strips.new(name, int(act.frame_range[0]), act)
    track.mute = True
    ad.action = None
    for path, v in rest.items():
        setattr(obj, path, v)
    return act


def offset(v, d):
    return tuple(a + b for a, b in zip(v, d))


def move_clip(name, obj, delta, f0=1, f1=24, hold=None):
    """Klip geser sederhana dari posisi rest sejauh delta."""
    base = tuple(obj.location)
    keys = [(f0, {"location": base}), (f1, {"location": offset(base, delta)})]
    if hold:
        keys.append((hold, {"location": offset(base, delta)}))
    clip(name, obj, keys)


def spin_clip(name, obj, axis=0, frames=48, turns=1, f0=1):
    base = list(obj.rotation_euler)
    end = list(base)
    end[axis] += 2 * math.pi * turns
    clip(name, obj, [(f0, {"rotation_euler": tuple(base)}), (f0 + frames, {"rotation_euler": tuple(end)})],
         interp="LINEAR")


# --------------------------------------------------------------- ekspor ---

def export(path_glb, blend_path=None):
    os.makedirs(os.path.dirname(path_glb), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=path_glb,
        export_format="GLB",
        export_animation_mode="NLA_TRACKS",
        export_extras=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_optimize_animation_size=True,
    )
    if blend_path:
        os.makedirs(os.path.dirname(blend_path), exist_ok=True)
        for tr_obj in bpy.data.objects:
            ad = tr_obj.animation_data
            if ad:
                for t in ad.nla_tracks:
                    t.mute = False
        bpy.ops.wm.save_as_mainfile(filepath=blend_path, compress=True)


def render_poster(path_png, res=(800, 600), samples=48, view=(1.0, -1.6, 0.8), margin=1.15, hide=(), frame=1):
    """Render gambar poster (Cycles CPU, latar transparan)."""
    sc = bpy.context.scene
    objs = [o for o in sc.objects if o.type == "MESH" and o.name not in hide and not o.hide_render]
    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn = Vector(map(min, mn, w))
            mx = Vector(map(max, mx, w))
    center = (mn + mx) / 2
    radius = (mx - mn).length / 2
    cam_data = bpy.data.cameras.new("poster_cam")
    cam_data.lens = 50
    cam = bpy.data.objects.new("poster_cam", cam_data)
    _link(cam)
    d = Vector(view).normalized()
    fov = 2 * math.atan(cam_data.sensor_width / 2 / cam_data.lens) * min(1, res[1] / res[0])
    dist = radius * margin / math.sin(fov / 2)
    cam.location = center + d * dist
    cam.rotation_euler = (center - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    # lampu
    lights = []
    for nm, typ, energy, direction, size in (
            ("key", "AREA", 22, (1.2, -1.5, 2.0), 3),
            ("fill", "AREA", 10, (-1.8, -1.0, 0.6), 4),
            ("rim", "AREA", 18, (-0.5, 2.0, 1.5), 3)):
        ld = bpy.data.lights.new(nm, typ)
        ld.energy = energy * (dist * 1.1) ** 2
        ld.size = size * radius
        lo = bpy.data.objects.new(nm, ld)
        _link(lo)
        lo.location = center + Vector(direction).normalized() * dist * 1.1
        lo.rotation_euler = (center - lo.location).to_track_quat("-Z", "Y").to_euler()
        lights.append(lo)
    world = bpy.data.worlds.new("poster_world")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.82, 0.86, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.25
    sc.world = world
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
    sc.frame_set(frame)
    sc.render.filepath = path_png
    bpy.ops.render.render(write_still=True)
    for lo in lights:
        bpy.data.objects.remove(lo)
    bpy.data.objects.remove(cam)


def join(objs, name=None):
    """Gabungkan beberapa objek mesh menjadi satu (mengurangi jumlah node)."""
    objs = [o for o in objs if o is not None]
    target = objs[0]
    with bpy.context.temp_override(active_object=target, object=target,
                                   selected_objects=objs, selected_editable_objects=objs):
        bpy.ops.object.join()
    if name:
        target.name = name
        target.data.name = name
    return target
