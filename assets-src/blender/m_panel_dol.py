"""Model 3D: Panel starter DOL (Direct-On-Line) lengkap + stasiun tombol + motor.

Isi panel: Q1 (MCB 3 kutub), F2 (MCB kontrol), K1 (kontaktor), F3 (TOR), X1 (terminal).
Stasiun tombol: S1 STOP (NC), S2 START (NO), H1 lampu JALAN (hijau), H2 lampu OVERLOAD (kuning).
Motor M1: motor induksi 3 fasa.

Klip animasi: start, stop, overload_trip, reset_tor
Node yang dikendalikan simulator web (nama glTF):
  q1_tuas, f2_tuas            rotasi X  (ON = -32°, OFF = +32°)
  k1_armatur_grup             geser (Blender +Y 0.003 = tertarik)
  s1_tutup, s2_tutup, s1_jembatan, s2_jembatan   geser (Blender +Y 0.004 = ditekan)
  h1_nyala, h2_nyala          skala 0.001 (padam) / 1 (menyala)
  f3_bendera_trip             geser (Blender -Y 0.0045 = trip)
  f3_bimetal_1..3             rotasi X (0 / 9°)
  f3_tombol_reset             geser (Blender +Y 0.0025 = ditekan)
  m1_rotor                    rotasi X (putaran motor)
"""
import math

import bpy

import m_kontaktor
import m_mcb
import m_motor3f
import m_tombol
import m_tor
from lib import (box, clip, cyl, empty, join, mat, palette, screw, tag, text, wire, wire_path)

RAIL_Y = -0.0075
KEEP_LABELS = {}


def duct(name, size, loc, parent):
    g = mat("duct", "#9EA3A8", rough=0.6)
    d = mat("duct_celah", "#5E6368", rough=0.7)
    parts = [box(name, size, loc, g, parent=parent)]
    sx, sy, sz = size
    if sx > sz:
        n = int(sx / 0.014)
        for i in range(n):
            x = loc[0] - sx / 2 + 0.007 + i * 0.014
            for s in (-1, 1):
                parts.append(box(f"{name}_c{i}_{s}", (0.004, 0.0006, sz * 0.32), (x, loc[1] - sy / 2 - 0.0002, loc[2] + s * sz * 0.3),
                                 d, parent=parent))
    else:
        n = int(sz / 0.014)
        for i in range(n):
            z = loc[2] - sz / 2 + 0.007 + i * 0.014
            for s in (-1, 1):
                parts.append(box(f"{name}_c{i}_{s}", (sx * 0.32, 0.0006, 0.004), (loc[0] + s * sx * 0.3, loc[1] - sy / 2 - 0.0002, z),
                                 d, parent=parent))
    return join(parts, name)


def keep(obj, label):
    KEEP_LABELS[obj.name] = label
    obj["label"] = label


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    KEEP_LABELS.clear()
    root = empty("panel_dol", loc, parent)

    # --- lemari panel ---
    enc_m = mat("panel_lemari", "#CDD1D4", rough=0.5)
    plate_m = mat("panel_plat", "#E4E6E8", metal=0.4, rough=0.45)
    enc = [box("lemari_belakang", (0.42, 0.004, 0.56), (0, 0.0075, 0), enc_m, parent=root)]
    for s in (-1, 1):
        enc.append(box(f"lemari_sisi_{s}", (0.006, 0.2, 0.56), (s * 0.207, -0.0925, 0), enc_m, bevel=0.002, parent=root))
        enc.append(box(f"lemari_atasbawah_{s}", (0.42, 0.2, 0.006), (0, -0.0925, s * 0.277), enc_m, bevel=0.002, parent=root))
    lem = join(enc, "lemari")
    keep(lem, "Lemari panel")
    box("plat_dudukan", (0.38, 0.003, 0.52), (0, 0.004, 0), plate_m, parent=root)
    for z in (0.16, 0.0, -0.19):
        box(f"rel_din_{z}", (0.3, 0.0075, 0.035), (0, RAIL_Y / 2 + 0.002, z), p["zinc"], parent=root)
    # duct kabel
    duct("duct_atas", (0.33, 0.04, 0.04), (0.005, -0.02, 0.225), root)
    duct("duct_1", (0.33, 0.04, 0.05), (0.005, -0.02, 0.081), root)
    duct("duct_2", (0.33, 0.04, 0.05), (0.005, -0.02, -0.133), root)
    duct("duct_kiri", (0.03, 0.04, 0.42), (-0.168, -0.02, 0.035), root)

    # --- Q1: MCB 3 kutub ---
    q1 = empty("q1", (-0.1, RAIL_Y, 0.16), root)
    keep(q1, "Q1 – MCB 3 kutub (pengaman rangkaian daya)")
    for k, nm in enumerate("abc"):
        m_mcb.pole(f"q1_{nm}_", q1, ((k - 1) * m_mcb.W, 0, 0), rating="C10", internals=False, labels=(k == 1))
    m_mcb.lever("q1_", q1, (0, -0.0645, 0), width=3 * m_mcb.W - 0.004, label="Tuas Q1")
    text("teks_q1", "Q1", 0.012, (-0.1, -0.041, 0.225), p["labeldark"], parent=root)

    # --- F2: MCB kontrol ---
    f2 = empty("f2", (-0.045, RAIL_Y, 0.16), root)
    keep(f2, "F2 – MCB rangkaian kontrol")
    m_mcb.pole("f2_", f2, (0, 0, 0), rating="C4", internals=False)
    m_mcb.lever("f2_", f2, (0, -0.0645, 0), label="Tuas F2")
    text("teks_f2", "F2", 0.012, (-0.045, -0.041, 0.225), p["labeldark"], parent=root)

    # --- K1 + F3 ---
    k1 = m_kontaktor.build("k1_", root, (-0.06, RAIL_Y, 0.0), label="K1 – Kontaktor magnet")
    keep(k1, "K1 – Kontaktor magnet")
    f3 = m_tor.build("f3_", root, (-0.06, RAIL_Y, -0.047), label="F3 – Thermal overload relay")
    keep(f3, "F3 – Thermal overload relay (TOR)")
    text("teks_k1", "K1", 0.012, (-0.012, -0.03, 0.03), p["labeldark"], parent=root)
    text("teks_f3", "F3", 0.012, (-0.012, -0.03, -0.07), p["labeldark"], parent=root)

    # --- X1: blok terminal ---
    x1 = empty("x1", (-0.1, RAIL_Y, -0.19), root)
    keep(x1, "X1 – Blok terminal (L1 L2 L3 N PE / U V W PE)")
    names = ["L1", "L2", "L3", "N", "PE", "U", "V", "W", "PE"]
    x1_pos = {}
    for i, nm in enumerate(names):
        col = mat("blok_terminal", "#A9AEB4") if nm not in ("N", "PE") else (p["blue"] if nm == "N" else mat("blok_pe", "#8DB71E"))
        x = i * 0.0084 + (0.006 if i >= 5 else 0)
        box(f"x1_{i}", (0.0078, 0.04, 0.046), (x, -0.02, 0), col, bevel=0.0008, parent=x1)
        screw(f"x1_sekrup_{i}_a", (x, -0.0408, 0.013), parent=x1, r=0.0024)
        screw(f"x1_sekrup_{i}_b", (x, -0.0408, -0.013), parent=x1, r=0.0024)
        text(f"x1_teks_{i}", nm, 0.0034, (x, -0.0405, 0), p["labeldark"], parent=x1)
        x1_pos[nm if nm != "PE" or i == 4 else "PE2"] = (-0.1 + x, RAIL_Y - 0.0408, -0.19)
    text("teks_x1", "X1", 0.012, (0.0, -0.03, -0.24), p["labeldark"], parent=root)

    # --- pengawatan daya (ujung kabel dari terminal ke duct) ---
    wcol = [p["w_L1"], p["w_L2"], p["w_L3"]]
    r = 0.0017
    for k in range(3):
        xq = -0.1 + (k - 1) * m_mcb.W
        yq = RAIL_Y - 0.0458
        wire_path(f"kabel_q1_atas_{k}", [(xq, yq - 0.002, 0.194), (xq, yq - 0.012, 0.194), (xq, yq - 0.012, 0.21)], r, wcol[k], root)
        wire_path(f"kabel_q1_bawah_{k}", [(xq, yq - 0.002, 0.126), (xq, yq - 0.012, 0.126), (xq, yq - 0.012, 0.102)], r, wcol[k], root)
        xk = -0.06 + m_kontaktor.POLES[k]
        yk = RAIL_Y - 0.0612
        wire_path(f"kabel_k1_atas_{k}", [(xk, yk - 0.002, 0.037), (xk, yk - 0.01, 0.037), (xk, yk - 0.01, 0.058)], r, wcol[k], root)
        yt = RAIL_Y - 0.0563
        wire_path(f"kabel_f3_bawah_{k}", [(xt := xk, yt - 0.002, -0.0925), (xt, yt - 0.01, -0.0925), (xt, yt - 0.01, -0.11)], r, wcol[k], root)
        for nm, c in ((["L1", "L2", "L3"][k], wcol[k]), (["U", "V", "W"][k], wcol[k])):
            x, y, z = x1_pos[nm]
            wire_path(f"kabel_x1_{nm}", [(x, y - 0.002, z + 0.013), (x, y - 0.008, z + 0.013), (x, y - 0.008, -0.156)], r, c, root)
    for nm, c in (("N", p["w_N"]), ("PE", p["w_PE"]), ("PE2", p["w_PE"])):
        x, y, z = x1_pos[nm]
        wire_path(f"kabel_x1_{nm}", [(x, y - 0.002, z + 0.013), (x, y - 0.008, z + 0.013), (x, y - 0.008, -0.156)], r, c, root)
    # kabel kontrol (merah)
    rc = 0.0011
    xf, yf = -0.045, RAIL_Y - 0.0458
    wire_path("kabel_f2_atas", [(xf, yf - 0.002, 0.194), (xf, yf - 0.01, 0.194), (xf, yf - 0.01, 0.21)], rc, p["w_ctrl"], root)
    wire_path("kabel_f2_bawah", [(xf, yf - 0.002, 0.126), (xf, yf - 0.01, 0.126), (xf, yf - 0.01, 0.102)], rc, p["w_ctrl"], root)
    yfb = RAIL_Y - 0.069 - 0.0098
    for nm, x, z, route in (("A1", -0.0745, 0.014, "up"), ("13", -0.0455, 0.014, "up"),
                            ("A2", -0.0455, -0.014, "right"), ("14", -0.0745, -0.014, "left")):
        if route == "up":
            pts = [(x, yfb - 0.002, z), (x, yfb - 0.007, z), (x, yfb - 0.007, 0.058)]
        elif route == "right":
            pts = [(x, yfb - 0.002, z), (x, yfb - 0.007, z), (-0.03, yfb - 0.007, z), (-0.03, yfb - 0.007, -0.108)]
        else:
            pts = [(x, yfb - 0.002, z), (x, yfb - 0.007, z), (-0.09, yfb - 0.007, z), (-0.09, yfb - 0.007, -0.108)]
        wire_path(f"kabel_k1_{nm}", pts, rc, p["w_ctrl"], root)
    yt = RAIL_Y - 0.0563
    for nm, x in (("95", -0.077), ("96", -0.0685)):
        wire_path(f"kabel_f3_{nm}", [(x, yt - 0.002, -0.055), (x, yt - 0.009, -0.055), (-0.094 + (0.004 if nm == "96" else 0), yt - 0.009, -0.055),
                                     (-0.094 + (0.004 if nm == "96" else 0), yt - 0.009, -0.108)], rc, p["w_ctrl"], root)

    # --- stasiun tombol & lampu ---
    st = empty("stasiun", (0.32, -0.052, 0.0), root)
    keep(st, "Stasiun kontrol: tombol & lampu indikator")
    sb = box("stasiun_kotak", (0.11, 0.06, 0.2), (0, 0.03, 0), mat("kotak_kontrol", "#D5D8DC"), bevel=0.004, seg=3, parent=st)
    tag(sb, None, shell=True)
    g, glow1 = m_tombol.lamp("h1", st, (-0.027, 0, 0.055), "#22C55E", "H1 – Lampu JALAN (motor berputar)", "JALAN")
    keep(bpy.data.objects["h1_lensa"], "H1 – Lampu JALAN")
    g, glow2 = m_tombol.lamp("h2", st, (0.027, 0, 0.055), "#FFB000", "H2 – Lampu OVERLOAD (TOR trip)", "OVERLOAD")
    keep(bpy.data.objects["h2_lensa"], "H2 – Lampu OVERLOAD")
    m_tombol.button("s2", st, (-0.027, 0, -0.03), p["green"], "NO", "S2 – Tombol START (NO)", "START")
    keep(bpy.data.objects["s2_tutup_badan"], "S2 – Tombol START (NO)")
    m_tombol.button("s1", st, (0.027, 0, -0.03), p["red"], "NC", "S1 – Tombol STOP (NC)", "STOP")
    keep(bpy.data.objects["s1_tutup_badan"], "S1 – Tombol STOP (NC)")
    wire("kabel_stasiun", [(0.21, -0.06, -0.12), (0.26, -0.065, -0.14), (0.32, -0.03, -0.12), (0.32, -0.02, -0.1)], 0.005,
         mat("kabel_abu", "#3A3D42", rough=0.6), parent=root)

    # --- motor ---
    m = m_motor3f.build("m1_", root, (0.36, -0.2, -0.43))
    keep(m, "M1 – Motor induksi 3 fasa")
    box("landasan_motor", (0.34, 0.24, 0.03), (0.36, -0.2, -0.543), mat("beton", "#9C9A94", rough=0.9), parent=root)
    gx, gy, gz = 0.36 + 0.064, -0.2 + 0.012, -0.43 + m_motor3f.R + 0.002 + 0.017
    wire("kabel_motor", [(0.0, -0.1, -0.282), (0.0, -0.1, -0.33), (0.08, -0.13, -0.37), (0.3, -0.19, -0.33),
                         (gx + 0.03, gy, gz), (gx, gy, gz)], 0.006, mat("kabel_abu", "#3A3D42"), parent=root)
    cyl("gland_lemari", 0.01, 0.012, (0.0, -0.1, -0.282), p["black"], parent=root)

    # Hapus label komponen dalam agar tampilan panel tidak penuh
    for o in bpy.data.objects:
        if "label" in o.keys() and o.name not in KEEP_LABELS:
            del o["label"]
    return root


Q_ON, Q_OFF = m_mcb.ON, m_mcb.OFF
PRESS = m_tombol.PRESS
TRAVEL = m_kontaktor.TRAVEL
BEND = m_tor.BEND


def _rotor(name, keys):
    o = bpy.data.objects["m1_rotor"]
    clip(name, o, [(f, {"rotation_euler": (2 * math.pi * t, 0, 0)}) for f, t in keys], interp="LINEAR")


def _press(name, nm, f0, hold=10):
    for part in ("_tutup", "_jembatan"):
        o = bpy.data.objects[nm + part]
        clip(name, o, [(f0, {"location": (0, 0, 0)}), (f0 + 4, {"location": (0, PRESS, 0)}),
                       (f0 + hold, {"location": (0, PRESS, 0)}), (f0 + hold + 4, {"location": (0, 0, 0)})])


def _k1(name, keys):
    clip(name, bpy.data.objects["k1_armatur_grup"], [(f, {"location": (0, v * TRAVEL, 0)}) for f, v in keys])


def _glow(name, nm, keys):
    clip(name, bpy.data.objects[nm + "_nyala"], [(f, {"scale": (max(v, 0.001),) * 3}) for f, v in keys], interp="CONSTANT")


def _tor(name, keys_bend, keys_flag):
    for i in range(3):
        clip(name, bpy.data.objects[f"f3_bimetal_{i + 1}"], [(f, {"rotation_euler": (v * BEND, 0, 0)}) for f, v in keys_bend])
    fl = bpy.data.objects["f3_bendera_trip"]
    f0 = tuple(fl.location)
    clip(name, fl, [(f, {"location": (f0[0], f0[1] - 0.0045 * v, f0[2])}) for f, v in keys_flag], interp="LINEAR")


def animate(prefix=""):
    # START: tekan S2 -> K1 menarik -> H1 menyala -> motor berputar
    _press("start", "s2", 1)
    _k1("start", [(1, 0), (6, 0), (9, 1), (96, 1)])
    _glow("start", "h1", [(1, 0), (9, 1), (96, 1)])
    _rotor("start", [(1, 0), (10, 0), (22, 0.3), (34, 1.2), (96, 6.2)])
    # STOP: dari kondisi jalan, tekan S1 -> K1 lepas -> H1 padam -> motor melambat
    _press("stop", "s1", 1)
    _k1("stop", [(1, 1), (5, 1), (8, 0), (80, 0)])
    _glow("stop", "h1", [(1, 1), (8, 0), (80, 0)])
    _rotor("stop", [(1, 0), (8, 0.5), (24, 1.5), (48, 2.2), (70, 2.4), (80, 2.4)])
    # OVERLOAD: bimetal memanas -> TOR trip -> K1 lepas -> H1 padam, H2 menyala
    _tor("overload_trip", [(1, 0), (40, 1), (100, 1)], [(1, 0), (40, 0), (43, 1), (100, 1)])
    _k1("overload_trip", [(1, 1), (43, 1), (46, 0), (100, 0)])
    _glow("overload_trip", "h1", [(1, 1), (46, 0), (100, 0)])
    _glow("overload_trip", "h2", [(1, 0), (44, 1), (100, 1)])
    _rotor("overload_trip", [(1, 0), (46, 4.6), (62, 5.6), (86, 6.2), (100, 6.3)])
    # RESET TOR: bimetal dingin, tekan reset -> bendera kembali, H2 padam
    _tor("reset_tor", [(1, 1), (30, 0), (50, 0)], [(1, 1), (34, 1), (36, 0), (50, 0)])
    rst = bpy.data.objects["f3_tombol_reset"]
    r0 = tuple(rst.location)
    clip("reset_tor", rst, [(1, {"location": r0}), (31, {"location": r0}), (34, {"location": (r0[0], r0[1] + 0.0025, r0[2])}),
                            (40, {"location": r0})])
    _glow("reset_tor", "h2", [(1, 1), (35, 0), (50, 0)])
