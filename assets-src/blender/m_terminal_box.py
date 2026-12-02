"""Model 3D: Kotak terminal motor 3 fasa (diperbesar untuk latihan) dengan plat jumper.

Papan terminal: baris depan U1 V1 W1, baris belakang W2 U2 V2 (dilihat dari depan/atas).
Dua set jumper: bintang (Y) dan segitiga (Δ). Simulator web menampilkan/menyembunyikan
grup `jumper_bintang` dan `jumper_segitiga`.
Klip animasi: pasang_bintang, pasang_segitiga
"""
import math

from lib import (box, clip, cyl, empty, mat, palette, tag, text, wire)

X = (-0.022, 0.0, 0.022)
YF, YB = -0.013, 0.013  # baris depan / belakang


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    paint = mat("motor_cat", "#2559A0", metal=0.2, rough=0.45)
    root = empty(prefix + "terminal_box", loc, parent)
    tag(root, "Kotak terminal motor 3 fasa")
    walls = [box(prefix + "tb_lantai", (0.1, 0.09, 0.006), (0, 0, 0.003), paint, parent=root)]
    for s in (-1, 1):
        walls.append(box(prefix + f"tb_dx{s}", (0.005, 0.09, 0.03), (s * 0.0475, 0, 0.015), paint, parent=root))
    walls.append(box(prefix + "tb_dy", (0.1, 0.005, 0.03), (0, 0.0425, 0.015), paint, parent=root))
    from lib import join
    tag(join(walls, prefix + "tb_rumah"), "Rumah kotak terminal", shell=True)
    tag(box(prefix + "papan", (0.074, 0.052, 0.006), (0, 0, 0.009), mat("isolator", "#7A3B12", rough=0.6), bevel=0.001, parent=root),
        "Papan terminal (isolator)")
    front = ("U1", "V1", "W1")
    back = ("W2", "U2", "V2")
    for row, (yy, names) in enumerate(((YF, front), (YB, back))):
        for k, nm in enumerate(names):
            x = X[k]
            t = cyl(prefix + f"terminal_{nm}", 0.0028, 0.016, (x, yy, 0.02), p["brass"], verts=16, parent=root)
            tag(t, f"Terminal {nm}")
            cyl(prefix + f"mur_{nm}", 0.0046, 0.003, (x, yy, 0.0135), p["brass"], verts=6, parent=root)
            text(prefix + f"teks_{nm}", nm, 0.0048, (x + 0.009, yy - 0.004, 0.0122), p["label"], parent=root, face="+Z")
    # kabel suplai L1 L2 L3 ke U1 V1 W1
    cols = [p["w_L1"], p["w_L2"], p["w_L3"]]
    for k, nm in enumerate(("L1", "L2", "L3")):
        x = X[k]
        wire(prefix + f"kabel_{nm}", [(x, YF, 0.026), (x, YF - 0.012, 0.03), (x, -0.06, 0.03), (x * 1.4, -0.1, 0.02)], 0.0022, cols[k],
             parent=root)
        text(prefix + f"teks_{nm}", nm, 0.006, (x * 1.4, -0.108, 0.02), p["labeldark"], parent=root, face="+Z")
    # jumper bintang: satu plat menyatukan W2-U2-V2
    jy = empty(prefix + "jumper_bintang", (0, 0, 0), root)
    tag(box(prefix + "jumper_bintang_plat", (0.054, 0.007, 0.0016), (0, YB, 0.0245), p["copper"], bevel=0.0004, parent=jy),
        "Jumper hubung bintang (W2-U2-V2)")
    # jumper segitiga: tiga plat vertikal U1-W2, V1-U2, W1-V2
    jd = empty(prefix + "jumper_segitiga", (0, 0, 0), root)
    for k in range(3):
        b = box(prefix + f"jumper_segitiga_{k}", (0.007, 0.033, 0.0016), (X[k], 0, 0.0245), p["copper"], bevel=0.0004, parent=jd)
        if k == 0:
            tag(b, "Jumper hubung segitiga (U1-W2, V1-U2, W1-V2)")
    jd.location = (0, 0, 0.05)  # posisi awal: jumper segitiga terangkat (belum dipasang)
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    jy, jd = o[prefix + "jumper_bintang"], o[prefix + "jumper_segitiga"]
    up = 0.05
    clip("pasang_bintang", jy, [(1, {"location": (0, 0, up)}), (24, {"location": (0, 0, 0)}), (40, {"location": (0, 0, 0)})])
    clip("pasang_bintang", jd, [(1, {"location": (0, 0, 0)}), (16, {"location": (0, 0, up)}), (40, {"location": (0, 0, up)})])
    clip("pasang_segitiga", jd, [(1, {"location": (0, 0, up)}), (24, {"location": (0, 0, 0)}), (40, {"location": (0, 0, 0)})])
    clip("pasang_segitiga", jy, [(1, {"location": (0, 0, 0)}), (16, {"location": (0, 0, up)}), (40, {"location": (0, 0, up)})])
