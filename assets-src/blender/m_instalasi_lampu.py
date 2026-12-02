"""Model 3D: Instalasi lampu sederhana – MCB, sakelar tunggal, T-dos, fitting + lampu, dalam papan latihan.

Dinding tembus pandang memperlihatkan pipa dan kabel (L coklat, N biru, PE hijau-kuning).
Klip animasi: nyalakan
Node penting: saklar_tuas (rotasi X), lampu_nyala (skala)
"""
import math

from lib import (box, clip, cyl, empty, mat, palette, sphere, tag, text, tube, wire_path)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "instalasi_lampu", loc, parent)
    tag(root, "Instalasi lampu – sakelar tunggal")
    dinding = box(prefix + "papan_dinding", (0.6, 0.02, 0.42), (0, 0.01, 0.21), mat("dinding", "#EDE8DF", rough=0.8), parent=root)
    tag(dinding, "Papan dinding (tembus pandang untuk melihat kabel)", shell=True)
    # MCB box kecil
    mb = empty(prefix + "kotak_mcb", (-0.22, 0, 0.3), root)
    tag(box(prefix + "kotak_mcb_badan", (0.08, 0.04, 0.1), (0, -0.02, 0), mat("kotak_putih", "#F3F3F1"), bevel=0.004, parent=mb), "Kotak MCB")
    box(prefix + "mcb_mini", (0.018, 0.012, 0.04), (0, -0.046, 0), mat("mcb_rumah", "#F3F3F1"), bevel=0.001, parent=mb)
    box(prefix + "mcb_mini_tuas", (0.008, 0.008, 0.006), (0, -0.054, 0.006), mat("mcb_tuas", "#22262B"), parent=mb)
    text(prefix + "teks_mcb", "MCB 6 A", 0.009, (0, -0.041, -0.035), p["labeldark"], parent=mb)
    # sakelar tunggal (inbouw)
    sk = empty(prefix + "saklar", (0.0, 0, 0.16), root)
    tag(box(prefix + "saklar_plat", (0.08, 0.01, 0.08), (0, -0.005, 0), mat("kotak_putih", "#F3F3F1"), bevel=0.004, seg=3, parent=sk),
        "Sakelar tunggal (memutus kabel fasa L)")
    tuas = empty(prefix + "saklar_tuas", (0, -0.01, 0), sk)
    box(prefix + "saklar_tuas_badan", (0.04, 0.008, 0.05), (0, -0.003, 0), mat("tuas_putih", "#FAFAFA", rough=0.35), bevel=0.003, seg=3,
        parent=tuas)
    box(prefix + "saklar_tanda", (0.006, 0.001, 0.006), (0, -0.0075, 0.016), mat("tanda_oranye", "#F07A12"), parent=tuas)
    tuas.rotation_euler = (math.radians(8), 0, 0)
    # T-dos
    td = empty(prefix + "tdos", (0.0, 0, 0.34), root)
    tag(cyl(prefix + "tdos_badan", 0.03, 0.02, (0, -0.01, 0), mat("tdos_abu", "#B8BCC2"), axis="Y", verts=32, parent=td),
        "Kotak sambung (T-dos)")
    # fitting + lampu di kanan atas
    lp = empty(prefix + "lampu", (0.2, 0, 0.34), root)
    cyl(prefix + "fitting_dasar", 0.035, 0.012, (0, -0.006, 0), mat("kotak_putih", "#F3F3F1"), axis="Y", verts=32, parent=lp)
    tag(cyl(prefix + "fitting", 0.018, 0.04, (0, -0.03, 0), mat("fitting", "#E7E2D6"), axis="Y", verts=24, parent=lp), "Fitting lampu E27")
    kaca = mat("kaca_lampu", "#F7F4E8", rough=0.1, alpha=0.6)
    tag(sphere(prefix + "bohlam", 0.03, (0, -0.075, 0), kaca, parent=lp, scale=(1, 1.15, 1)), "Lampu")
    cyl(prefix + "bohlam_leher", 0.016, 0.02, (0, -0.05, 0), kaca, axis="Y", parent=lp)
    glow = sphere(prefix + "lampu_nyala", 0.027, (0, -0.075, 0), mat("nyala_lampu", "#FFE27A", emit="#FFD54A", emit_strength=8.0),
                  parent=lp, scale=(1, 1.15, 1))
    glow.scale = (0.001, 0.001, 0.001)
    # pipa & kabel di dalam dinding (y=+0.008)
    yy = 0.008
    pipa = mat("pipa", "#D8D8D8", rough=0.6, alpha=0.35)
    for nm, pts in (("pipa_mcb", [(-0.22, yy, 0.3), (-0.22, yy, 0.34), (0, yy, 0.34)]),
                    ("pipa_saklar", [(0, yy, 0.34), (0, yy, 0.16)]),
                    ("pipa_lampu", [(0, yy, 0.34), (0.2, yy, 0.34)])):
        wire_path(prefix + nm, pts, 0.009, pipa, root, corner=0.02)
    off = 0.0035
    wire_path(prefix + "kabel_L_masuk", [(-0.22 - off, yy, 0.3), (-0.22 - off, yy, 0.34 + off), (-off, yy, 0.34 + off), (-off, yy, 0.16)], 0.0018,
              p["w_L1"], root)
    wire_path(prefix + "kabel_L_saklar", [(off, yy, 0.16), (off, yy, 0.34 - off), (0.2, yy, 0.34 - off)], 0.0018, p["w_L1"], root)
    wire_path(prefix + "kabel_N", [(-0.22, yy, 0.3), (-0.22, yy, 0.34), (0.2, yy, 0.34)], 0.0018, p["w_N"], root)
    wire_path(prefix + "kabel_PE", [(-0.22 + off, yy, 0.3), (-0.22 + off, yy, 0.34 - 2 * off), (0.2, yy, 0.34 - 2 * off)], 0.0018, p["w_PE"], root)
    text(prefix + "keterangan", "L = coklat · N = biru · PE = hijau-kuning", 0.012, (0, -0.001, 0.03), p["labeldark"], parent=root)
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    t = o[prefix + "saklar_tuas"]
    clip("nyalakan", t, [(1, {"rotation_euler": (math.radians(8), 0, 0)}), (6, {"rotation_euler": (math.radians(-8), 0, 0)}),
                         (40, {"rotation_euler": (math.radians(-8), 0, 0)})])
    clip("nyalakan", o[prefix + "lampu_nyala"], [(1, {"scale": (0.001,) * 3}), (6, {"scale": (0.001,) * 3}), (7, {"scale": (1, 1, 1)}),
                                                 (40, {"scale": (1, 1, 1)})], interp="CONSTANT")
