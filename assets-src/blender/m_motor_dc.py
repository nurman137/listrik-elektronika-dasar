"""Model 3D: Motor DC sederhana (peraga) – magnet U/S, kumparan jangkar, komutator belah, sikat, baterai.

Klip animasi: putar (loop)
"""
import math

from lib import (box, cyl, empty, mat, palette, spin_clip, tag, text, tube, wire, wire_path)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "motor_dc", loc, parent)
    tag(root, "Motor DC sederhana")
    box(prefix + "alas", (0.34, 0.2, 0.015), (0, 0, 0.0075), mat("kayu", "#8B5A2B", rough=0.8), bevel=0.003, parent=root)
    mu = mat("magnet_merah", "#C8202A", rough=0.4)
    ms = mat("magnet_biru", "#1E5AA8", rough=0.4)
    for nm, x, m, lbl in (("U", -0.085, mu, "Kutub magnet UTARA"), ("S", 0.085, ms, "Kutub magnet SELATAN")):
        tag(box(prefix + f"magnet_{nm}", (0.04, 0.08, 0.1), (x, 0, 0.075), m, bevel=0.004, parent=root), lbl)
        text(prefix + f"teks_{nm}", nm, 0.03, (x, -0.0405, 0.075), p["label"], parent=root)
    # poros & jangkar
    rot = empty(prefix + "jangkar", (0, 0, 0.075), root)
    cyl(prefix + "poros", 0.003, 0.2, (0, 0, 0), p["steel"], axis="Y", parent=rot)
    kp = mat("kumparan_dc", "#C8733A", metal=0.9, rough=0.35)
    w, hgt = 0.05, 0.055
    tag(wire_path(prefix + "kumparan_jangkar", [(-w, 0.04, 0), (-w, 0.04, hgt / 2), (-w, -0.04, hgt / 2), (w, -0.04, hgt / 2), (w, 0.04, hgt / 2),
                                                 (w, 0.04, -hgt / 2), (w, -0.04, -hgt / 2), (-w, -0.04, -hgt / 2), (-w, 0.04, -hgt / 2), (-w, 0.04, 0)],
                     0.004, kp, rot, corner=0.004), "Kumparan jangkar (berputar)")
    # komutator belah (dua setengah cincin)
    for k, a in enumerate((0, math.pi)):
        seg = tube(prefix + f"komutator_{k}", 0.012, 0.006, 0.02, (0, -0.07, 0), p["copper"], axis="Y", verts=16, parent=rot)
        seg.scale = (1, 1, 0.45)
        seg.location = (0, -0.07, 0.006 if k == 0 else -0.006)
        if k == 0:
            tag(seg, "Komutator belah (membalik arah arus tiap ½ putaran)")
    # sikat & kabel ke baterai
    for s in (-1, 1):
        tag(box(prefix + f"sikat_{s}", (0.008, 0.012, 0.02), (s * 0.017, -0.07, 0.075), mat("karbon", "#2B2B2B"), parent=root),
            "Sikat karbon" if s > 0 else None)
        box(prefix + f"pegas_sikat_{s}", (0.02, 0.004, 0.004), (s * 0.03, -0.07, 0.075), p["steel"], parent=root)
    bat = empty(prefix + "baterai", (0, -0.09, 0.015), root)
    tag(cyl(prefix + "baterai_badan", 0.012, 0.05, (0, 0, 0.012), mat("baterai", "#2D6CDF"), axis="X", parent=bat), "Baterai DC")
    cyl(prefix + "baterai_kutub", 0.004, 0.006, (0.028, 0, 0.012), p["steel"], axis="X", parent=bat)
    text(prefix + "baterai_teks", "+  1,5 V  −", 0.007, (0, -0.0125, 0.012), p["label"], parent=bat)
    wire(prefix + "kabel_plus", [(0.03, -0.09, 0.027), (0.045, -0.08, 0.05), (0.04, -0.07, 0.075)], 0.0018, p["w_ctrl"], parent=root)
    wire(prefix + "kabel_minus", [(-0.03, -0.09, 0.027), (-0.045, -0.08, 0.05), (-0.04, -0.07, 0.075)], 0.0018, p["black"], parent=root)
    for s in (-1, 1):
        box(prefix + f"penyangga_{s}", (0.01, 0.01, 0.075), (0, s * 0.095, 0.0375), p["darksteel"], parent=root)
    return root


def animate(prefix=""):
    import bpy
    spin_clip("putar", bpy.data.objects[prefix + "jangkar"], axis=1, frames=36, turns=1)
