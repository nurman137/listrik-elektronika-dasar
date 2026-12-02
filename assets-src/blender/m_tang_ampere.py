"""Model 3D: Tang ampere (clamp meter) digital.

Klip animasi: rahang_buka (rahang membuka, menjepit satu kabel, menutup)
Node penting: rahang (rotasi Y), lcd
"""
import math

from lib import (box, clip, cyl, empty, mat, palette, plane_xz, tag, text, tube, wire)


def _busur(name, R, r, a0, a1, loc, material, parent):
    """Rahang setengah lingkaran (bidang XZ, menghadap -Y)."""
    import bmesh
    import bpy
    from lib import _finish
    bm = bmesh.new()
    seg = 24
    ring = []
    for i in range(seg + 1):
        a = math.radians(a0 + (a1 - a0) * i / seg)
        sl = []
        for j in range(8):
            b = 2 * math.pi * j / 8
            rr = R + r * math.cos(b)
            sl.append(bm.verts.new((rr * math.cos(a), r * 1.4 * math.sin(b), rr * math.sin(a))))
        ring.append(sl)
    for i in range(seg):
        for j in range(8):
            k = (j + 1) % 8
            bm.faces.new((ring[i][j], ring[i + 1][j], ring[i + 1][k], ring[i][k]))
    bm.faces.new(list(reversed(ring[0])))
    bm.faces.new(ring[-1])
    return _finish(name, bm, material, loc, (0, 0, 0), parent, shade="smooth")


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    body_m = mat("tang_badan", "#D32F2F", rough=0.55)
    root = empty(prefix + "tang_ampere", loc, parent)
    tag(root, "Tang ampere (clamp meter)")
    tag(box(prefix + "badan", (0.07, 0.035, 0.16), (0, 0, 0.08), body_m, bevel=0.01, seg=4, parent=root), "Badan")
    box(prefix + "muka", (0.058, 0.004, 0.11), (0, -0.0175, 0.07), mat("multimeter_muka", "#2B2F36"), bevel=0.004, parent=root)
    plane_xz(prefix + "lcd", 0.044, 0.022, (0, -0.0198, 0.105), mat("multimeter_lcd", "#B9C7A8", emit="#B9C7A8", emit_strength=0.15), parent=root)
    text(prefix + "lcd_teks", "3.52 A", 0.011, (0.002, -0.0202, 0.103), mat("teks_lcd", "#1D2416"), parent=root)
    tag(cyl(prefix + "selektor", 0.015, 0.006, (0, -0.021, 0.06), mat("knob", "#3E444D"), axis="Y", verts=32, parent=root), "Selektor (A~, V~, Ω)")
    text(prefix + "teks_a", "A~", 0.007, (-0.022, -0.0202, 0.077), p["label"], parent=root)
    # rahang tetap & bergerak
    jaw_m = mat("rahang", "#1C1E22", rough=0.5)
    _busur(prefix + "rahang_tetap", 0.026, 0.007, 180, 270, (0, 0, 0.185), jaw_m, root)
    tag(_busur(prefix + "rahang_tetap2", 0.026, 0.007, 270, 360, (0, 0, 0.185), jaw_m, root), "Rahang (inti trafo arus)")
    rh = empty(prefix + "rahang", (0.026, 0, 0.185), root)
    _busur(prefix + "rahang_gerak", 0.026, 0.007, 0, 180, (-0.026, 0, 0), jaw_m, rh)
    tag(box(prefix + "pelatuk", (0.012, 0.02, 0.03), (0.04, 0, 0.13), jaw_m, bevel=0.003, parent=root), "Pelatuk pembuka rahang")
    # satu kabel fasa yang dijepit
    tag(cyl(prefix + "kabel_fasa", 0.0055, 0.2, (0, 0, 0.185), p["w_L1"], axis="Y", verts=20, parent=root), "Kabel fasa (cukup SATU kabel)")
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    rh = o[prefix + "rahang"]
    clip("rahang_buka", rh, [(1, {"rotation_euler": (0, 0, 0)}), (12, {"rotation_euler": (0, math.radians(-45), 0)}),
                              (24, {"rotation_euler": (0, math.radians(-45), 0)}), (36, {"rotation_euler": (0, 0, 0)}),
                              (48, {"rotation_euler": (0, 0, 0)})])
