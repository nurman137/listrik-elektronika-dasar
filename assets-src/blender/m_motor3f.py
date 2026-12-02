"""Model 3D: Motor induksi 3 fasa rotor sangkar (squirrel cage), ±1,5 kW.

Poros sejajar sumbu X (ujung penggerak di +X), kipas di -X, kotak terminal di atas,
papan nama menghadap -Y.
Klip animasi: rotor_putar (loop), exploded
Node penting: {prefix}rotor (putar sumbu X), {prefix}tutup_terminal
"""
import math

from lib import (box, clip, cyl, empty, join, mat, move_clip, palette, screw, spin_clip, tag, text, torus, tube)

R = 0.075
L = 0.2


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    paint = mat("motor_cat", "#2559A0", metal=0.2, rough=0.45)
    alu = mat("aluminium", "#C4C9CF", metal=0.9, rough=0.35)
    lam = mat("laminasi", "#4B5057", metal=0.8, rough=0.5)
    root = empty(prefix + "motor3f", loc, parent)
    tag(root, "Motor induksi 3 fasa")

    # --- rangka + sirip ---
    parts = [tube(prefix + "rangka", R, R - 0.006, L, (0, 0, 0), paint, axis="X", verts=64, parent=root)]
    n = 36
    for i in range(n):
        a = 2 * math.pi * i / n
        deg = math.degrees(a) % 360
        if 70 < deg < 110 or 245 < deg < 295 or 160 < deg < 200:
            continue
        y, z = (R + 0.0055) * math.cos(a), (R + 0.0055) * math.sin(a)
        parts.append(box(prefix + f"sirip_{i}", (L - 0.02, 0.011, 0.0026), (0, y, z), paint, parent=root, rot=(a, 0, 0)))
    # kaki
    for s in (-1, 1):
        parts.append(box(prefix + f"kaki_{s}", (0.15, 0.03, 0.01), (0, s * 0.058, -0.098), paint, bevel=0.002, parent=root))
        parts.append(box(prefix + f"kaki_web_{s}", (0.14, 0.012, 0.03), (0, s * 0.05, -0.08), paint, parent=root))
    # landasan papan nama
    parts.append(box(prefix + "landasan_papan", (0.1, 0.012, 0.05), (0, -R + 0.002, 0), paint, parent=root))
    frame = join(parts, prefix + "rangka")
    tag(frame, "Rangka (stator housing) bersirip pendingin", shell=True)

    # baut kaki
    for x in (-0.06, 0.06):
        for s in (-1, 1):
            cyl(prefix + f"baut_kaki_{x}_{s}", 0.005, 0.006, (x, s * 0.064, -0.09), p["darksteel"], verts=6, parent=root)

    # papan nama
    plate = box(prefix + "papan_nama", (0.094, 0.0012, 0.046), (0, -R - 0.0052, 0), alu, bevel=0.0006, parent=root)
    tag(plate, "Papan nama (nameplate)")
    lines = ["MOTOR INDUKSI 3 FASA", "1,5 kW   4 kutub   50 Hz", "Δ/Y  220/380 V   6,1/3,5 A",
             "1420 rpm   cos φ 0,82", "IP55   Isolasi F   S1"]
    for k, ln in enumerate(lines):
        text(prefix + f"papan_teks_{k}", ln, 0.0048 if k == 0 else 0.0044, (0, -R - 0.006, 0.015 - k * 0.0075),
             p["labeldark"], parent=root)

    # tutup ujung (end shield)
    for side, nm in ((1, "DE"), (-1, "NDE")):
        es = empty(prefix + f"tutup_ujung_{nm}", (side * (L / 2 + 0.006), 0, 0), root)
        sh = cyl(prefix + f"tutup_ujung_{nm}_badan", R - 0.002, 0.012, (0, 0, 0), paint, axis="X", verts=64, bevel=0.002, parent=es)
        cyl(prefix + f"tutup_ujung_{nm}_bos", 0.026, 0.012, (side * 0.01, 0, 0), paint, axis="X", verts=40, bevel=0.002, parent=es)
        tag(sh, "Tutup ujung (end shield) " + ("sisi poros" if side > 0 else "sisi kipas"), shell=True)
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            cyl(prefix + f"baut_tutup_{nm}_{k}", 0.004, 0.004, (side * 0.007, 0.062 * math.cos(a), 0.062 * math.sin(a)),
                p["darksteel"], axis="X", verts=6, parent=es)

    # tudung kipas
    fc = empty(prefix + "tudung_kipas", (-(L / 2 + 0.045), 0, 0), root)
    tag(tube(prefix + "tudung_kipas_badan", R - 0.001, R - 0.004, 0.065, (0, 0, 0), paint, axis="X", verts=64, parent=fc),
        "Tudung kipas", shell=True)
    cyl(prefix + "tudung_kipas_ujung", R - 0.001, 0.003, (-0.031, 0, 0), mat("kisi", "#1D2D44", rough=0.6), axis="X", verts=64, parent=fc)
    for k, rr in enumerate((0.018, 0.03, 0.042, 0.054, 0.066)):
        torus(prefix + f"kisi_{k}", rr, 0.0022, (-0.0335, 0, 0), paint, axis="X", parent=fc, maj=48, mn=8)

    # --- isi dalam: stator ---
    st = tube(prefix + "stator", R - 0.006, 0.0425, 0.12, (0, 0, 0), lam, axis="X", verts=64, parent=root)
    tag(st, "Inti stator (pelat laminasi) + belitan")
    for s in (-1, 1):
        w = torus(prefix + f"belitan_{s}", 0.056, 0.009, (s * 0.068, 0, 0), p["copper"], axis="X", parent=root)
        if s > 0:
            tag(w, "Belitan stator (kumparan tembaga)")

    # --- rotor (berputar) ---
    rot = empty(prefix + "rotor", (0, 0, 0), root)
    tag(rot, None)
    shaft = cyl(prefix + "poros", 0.012, 0.33, (0.012, 0, 0), p["steel"], axis="X", verts=32, parent=rot)
    tag(shaft, "Poros (shaft)")
    box(prefix + "pasak", (0.03, 0.004, 0.004), (0.155, 0, 0.0115), p["darksteel"], parent=rot)
    rc = cyl(prefix + "rotor_inti", 0.0405, 0.118, (0, 0, 0), lam, axis="X", verts=48, parent=rot)
    tag(rc, "Rotor sangkar (squirrel cage)")
    bars = []
    for i in range(18):
        a = 2 * math.pi * i / 18
        bars.append(box(prefix + f"batang_rotor_{i}", (0.124, 0.004, 0.004), (0, 0.0402 * math.cos(a), 0.0402 * math.sin(a)),
                        alu, parent=rot, rot=(a, 0, 0)))
    join(bars, prefix + "batang_rotor")
    for s in (-1, 1):
        tube(prefix + f"cincin_ujung_{s}", 0.0415, 0.028, 0.008, (s * 0.064, 0, 0), alu, axis="X", verts=48, parent=rot)
    for s in (-1, 1):
        b = tube(prefix + f"bantalan_{s}", 0.022, 0.012, 0.012, (s * 0.106, 0, 0), p["steel"], axis="X", verts=32, parent=rot)
        if s > 0:
            tag(b, "Bantalan (bearing)")
    fan = empty(prefix + "kipas", (-(L / 2 + 0.04), 0, 0), rot)
    cyl(prefix + "kipas_hub", 0.018, 0.02, (0, 0, 0), mat("kipas_plastik", "#202428"), axis="X", parent=fan)
    blades = []
    for i in range(8):
        a = 2 * math.pi * i / 8
        blades.append(box(prefix + f"bilah_{i}", (0.02, 0.0025, 0.05), (0, 0.04 * math.cos(a), 0.04 * math.sin(a)),
                          mat("kipas_plastik", "#202428"), parent=fan, rot=(a - math.pi / 2, 0, 0)))
    tag(join(blades, prefix + "kipas_bilah"), "Kipas pendingin")

    # --- kotak terminal ---
    tb = empty(prefix + "kotak_terminal", (0, 0, R + 0.002), root)
    walls = [box(prefix + "kt_lantai", (0.1, 0.09, 0.006), (0, 0, 0.003), paint, parent=tb)]
    for s in (-1, 1):
        walls.append(box(prefix + f"kt_dinding_x{s}", (0.005, 0.09, 0.034), (s * 0.0475, 0, 0.017), paint, parent=tb))
        walls.append(box(prefix + f"kt_dinding_y{s}", (0.1, 0.005, 0.034), (0, s * 0.0425, 0.017), paint, parent=tb))
    tag(join(walls, prefix + "kotak_terminal_badan"), "Kotak terminal", shell=True)
    cyl(prefix + "gland", 0.009, 0.016, (0.056, 0.012, 0.017), p["black"], axis="X", parent=tb)
    board = box(prefix + "papan_terminal", (0.072, 0.05, 0.006), (0, 0, 0.009), mat("isolator", "#7A3B12", rough=0.6), parent=tb)
    tag(board, "Papan terminal U1 V1 W1 / W2 U2 V2")
    names_front = ("U1", "V1", "W1")
    names_back = ("W2", "U2", "V2")
    for row, (yy, names) in enumerate(((-0.013, names_front), (0.013, names_back))):
        for k, nm in enumerate(names):
            x = -0.022 + k * 0.022
            cyl(prefix + f"terminal_{nm}", 0.0028, 0.014, (x, yy, 0.019), p["brass"], verts=16, parent=tb)
            cyl(prefix + f"mur_{nm}", 0.0045, 0.003, (x, yy, 0.015), p["brass"], verts=6, parent=tb)
            text(prefix + f"teks_{nm}", nm, 0.0045, (x + 0.0085, yy - 0.0035, 0.0122), p["label"], parent=tb, face="+Z")
    jumper = box(prefix + "jumper_bintang", (0.052, 0.006, 0.0015), (0, 0.013, 0.0175), p["copper"], parent=tb)
    tag(jumper, "Plat jumper hubung bintang (Y)")
    lid = empty(prefix + "tutup_terminal", (0, 0, 0.037), tb)
    tag(box(prefix + "tutup_terminal_badan", (0.104, 0.094, 0.008), (0, 0, 0), paint, bevel=0.002, parent=lid), "Tutup kotak terminal")
    for x in (-0.042, 0.042):
        for y in (-0.037, 0.037):
            screw(prefix + f"sekrup_tutup_{x}_{y}", (x, y, 0.0045), parent=lid, r=0.0028, axis="Z")
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    spin_clip("rotor_putar", o[prefix + "rotor"], axis=0, frames=24, turns=1)
    move_clip("exploded", o[prefix + "tutup_terminal"], (0, 0, 0.08), 1, 18, hold=60)
    move_clip("exploded", o[prefix + "tudung_kipas"], (-0.13, 0, 0), 1, 22, hold=60)
    move_clip("exploded", o[prefix + "tutup_ujung_NDE"], (-0.07, 0, 0), 12, 30, hold=60)
    move_clip("exploded", o[prefix + "tutup_ujung_DE"], (0.12, 0, 0), 12, 30, hold=60)
    move_clip("exploded", o[prefix + "rotor"], (0.26, 0, 0), 26, 52, hold=60)
