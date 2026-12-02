"""Model 3D: Belt conveyor pendek digerakkan motor 3 fasa (untuk forward–reverse & sequence).

Klip animasi: maju, mundur
Node penting: produk (geser X), roller_penggerak, roller_ujung (rotasi Y), m1_rotor
"""
import math

import m_motor3f
from lib import (box, clip, cyl, empty, mat, palette, tag, text)

L = 0.9


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "conveyor", loc, parent)
    tag(root, "Belt conveyor")
    rangka = mat("rangka_conveyor", "#E0A21B", metal=0.3, rough=0.5)
    for s in (-1, 1):
        box(prefix + f"rel_{s}", (L, 0.012, 0.05), (0, s * 0.11, 0.3), rangka, bevel=0.002, parent=root)
    for x in (-0.38, 0.38):
        for s in (-1, 1):
            box(prefix + f"kaki_{x}_{s}", (0.03, 0.03, 0.29), (x, s * 0.105, 0.145), rangka, parent=root)
        box(prefix + f"palang_{x}", (0.03, 0.22, 0.02), (x, 0, 0.08), rangka, parent=root)
    sabuk = mat("sabuk", "#2A2D31", rough=0.8)
    tag(box(prefix + "sabuk_atas", (L - 0.06, 0.2, 0.006), (0, 0, 0.322), sabuk, parent=root), "Sabuk (belt)")
    box(prefix + "sabuk_bawah", (L - 0.06, 0.2, 0.006), (0, 0, 0.278), sabuk, parent=root)
    for nm, x in (("roller_penggerak", L / 2 - 0.03), ("roller_ujung", -L / 2 + 0.03)):
        r = empty(prefix + nm, (x, 0, 0.3), root)
        tag(cyl(prefix + nm + "_badan", 0.025, 0.2, (0, 0, 0), p["steel"], axis="Y", verts=32, parent=r),
            "Roller penggerak" if "gerak" in nm else "Roller ujung")
        box(prefix + nm + "_garis", (0.004, 0.2, 0.004), (0, 0, 0.0245), p["darksteel"], parent=r)
    produk = empty(prefix + "produk", (0, 0, 0.325), root)
    tag(box(prefix + "produk_badan", (0.12, 0.12, 0.09), (0, 0, 0.045), mat("kardus", "#B9874E", rough=0.85), bevel=0.003, parent=produk),
        "Produk / material")
    # motor penggerak di sisi kanan (diperkecil)
    m = m_motor3f.build(prefix + "m1_", root, (L / 2 - 0.03, -0.26, 0.3))
    m.scale = (0.7, 0.7, 0.7)
    m.rotation_euler = (0, 0, math.pi / 2)
    tag(m, "Motor penggerak M1")
    box(prefix + "dudukan_motor", (0.16, 0.12, 0.227), (L / 2 - 0.03, -0.26, 0.1135), rangka, parent=root)
    cyl(prefix + "kopling", 0.02, 0.1, (L / 2 - 0.03, -0.15, 0.3), p["darksteel"], axis="Y", parent=root)
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    pr = o[prefix + "produk"]
    for nama, arah in (("maju", 1), ("mundur", -1)):
        x0 = -0.3 * arah
        clip(nama, pr, [(1, {"location": (x0, 0, 0.325)}), (72, {"location": (-x0, 0, 0.325)})], interp="LINEAR")
        for nm in ("roller_penggerak", "roller_ujung"):
            clip(nama, o[prefix + nm], [(1, {"rotation_euler": (0, 0, 0)}), (72, {"rotation_euler": (0, arah * 2 * math.pi * 3.8, 0)})], interp="LINEAR")
        clip(nama, o[prefix + "m1_rotor"], [(1, {"rotation_euler": (0, 0, 0)}), (72, {"rotation_euler": (arah * 2 * math.pi * 12, 0, 0)})],
             interp="LINEAR")
