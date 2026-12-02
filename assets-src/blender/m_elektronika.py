"""Model 3D: Komponen elektronika dasar di atas breadboard – resistor, diode, LED, transistor, kapasitor.

Statis (tanpa animasi) dengan label untuk tiap komponen.
"""
import math

from lib import (box, cyl, empty, mat, palette, sphere, tag, text)


def kaki(name, pts, parent):
    from lib import wire_path
    return wire_path(name, pts, 0.0004, palette()["steel"], parent, corner=0.001)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "elektronika", loc, parent)
    tag(root, "Komponen elektronika dasar")
    bb = box(prefix + "breadboard", (0.16, 0.055, 0.009), (0, 0, 0.0045), mat("breadboard", "#F4F2EC", rough=0.7), bevel=0.001, parent=root)
    tag(bb, "Breadboard")
    for i in range(30):
        for j in range(8):
            box(prefix + f"lubang_{i}_{j}", (0.0012, 0.0012, 0.0002), (-0.072 + i * 0.00254 * 1.9, -0.02 + j * 0.0055, 0.0091),
                p["darkgrey"], parent=root) if (i % 1 == 0 and j in (0, 1, 6, 7)) else None
    # resistor (kuning-ungu-coklat-emas = 470 Ω)
    rx = -0.055
    tag(cyl(prefix + "resistor", 0.0022, 0.0065, (rx, 0, 0.014), mat("resistor_badan", "#D8C49A"), axis="X", verts=20, bevel=0.0006, parent=root),
        "Resistor 470 Ω (kuning-ungu-coklat-emas)")
    for k, (col, dx) in enumerate((("#F2C200", -0.0022), ("#7C3AED", -0.0008), ("#7A4A1E", 0.0006), ("#C9A64B", 0.0024))):
        cyl(prefix + f"gelang_{k}", 0.00235, 0.0007, (rx + dx, 0, 0.014), mat(f"gelang_{col}", col), axis="X", verts=20, parent=root)
    kaki(prefix + "r_kaki", [(rx - 0.0075, 0, 0.009), (rx - 0.0075, 0, 0.014), (rx + 0.0075, 0, 0.014), (rx + 0.0075, 0, 0.009)], root)
    # diode
    dx = -0.025
    tag(cyl(prefix + "diode", 0.0014, 0.005, (dx, 0, 0.012), p["black"], axis="X", verts=16, parent=root), "Diode 1N4007 (gelang = katoda)")
    cyl(prefix + "diode_gelang", 0.00145, 0.0008, (dx + 0.0018, 0, 0.012), p["steel"], axis="X", verts=16, parent=root)
    kaki(prefix + "d_kaki", [(dx - 0.006, 0, 0.009), (dx - 0.006, 0, 0.012), (dx + 0.006, 0, 0.012), (dx + 0.006, 0, 0.009)], root)
    # LED merah
    lx = 0.0
    led = mat("led_merah", "#E53935", rough=0.1, emit="#FF1744", emit_strength=1.5, alpha=0.85)
    tag(cyl(prefix + "led", 0.0025, 0.005, (lx, 0, 0.016), led, verts=24, parent=root), "LED merah (kaki panjang = anoda +)")
    sphere(prefix + "led_kubah", 0.0025, (lx, 0, 0.0185), led, parent=root)
    cyl(prefix + "led_ring", 0.0029, 0.001, (lx, 0, 0.0135), led, verts=24, parent=root)
    kaki(prefix + "led_a", [(lx - 0.00127, 0, 0.0135), (lx - 0.00127, 0, 0.003)], root)
    kaki(prefix + "led_k", [(lx + 0.00127, 0, 0.0135), (lx + 0.00127, 0, 0.006)], root)
    # transistor TO-92
    tx = 0.025
    tag(cyl(prefix + "transistor", 0.0024, 0.005, (tx, 0, 0.016), p["black"], verts=24, parent=root), "Transistor NPN BC547 (E-B-C)")
    box(prefix + "transistor_datar", (0.0048, 0.0008, 0.005), (tx, -0.002, 0.016), p["black"], parent=root)
    text(prefix + "transistor_teks", "BC547", 0.0012, (tx, -0.0025, 0.017), p["label"], parent=root)
    for k in (-1, 0, 1):
        kaki(prefix + f"t_kaki_{k}", [(tx + k * 0.00127, 0, 0.0135), (tx + k * 0.00254, 0, 0.009)], root)
    # kapasitor elektrolit
    cx = 0.055
    tag(cyl(prefix + "elko", 0.003, 0.009, (cx, 0, 0.0185), mat("elko", "#1E3A8A", rough=0.4), verts=24, bevel=0.0005, parent=root),
        "Kapasitor elektrolit 100 µF (garis = kutub −)")
    box(prefix + "elko_garis", (0.0012, 0.0004, 0.0085), (cx + 0.0022, -0.0022, 0.0185), p["label"], parent=root)
    for k in (-1, 1):
        kaki(prefix + f"c_kaki_{k}", [(cx + k * 0.00125, 0, 0.014), (cx + k * 0.00125, 0, 0.009)], root)
    for nm, x in (("R", rx), ("D", dx), ("LED", lx), ("Q", tx), ("C", cx)):
        text(prefix + f"lbl_{nm}", nm, 0.004, (x, -0.022, 0.0092), p["labeldark"], parent=root, face="+Z")
    return root
