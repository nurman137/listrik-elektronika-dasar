"""Model 3D: Thermal Overload Relay (TOR).

Titik asal: tengah sisi atas-belakang. Pin penghubung naik ke terminal bawah kontaktor.
Klip animasi: trip, reset, exploded
Node penting untuk simulator web:
  {prefix}bendera_trip   (geser -Y 0.004 saat trip; glTF: +Z)
  {prefix}bimetal_{1..3} (rotasi sumbu X saat panas)
  {prefix}tombol_reset   (ditekan +Y)
"""
import math

from lib import (box, clip, cyl, empty, mat, move_clip, palette, screw, tag, text)

POLES = (-0.014, 0.0, 0.014)
BEND = math.radians(9)


def build(prefix="", parent=None, loc=(0, 0, 0), label="Thermal overload relay (TOR)"):
    p = palette()
    body_m = mat("tor_rumah", "#2F343B", rough=0.55)
    root = empty(prefix + "tor", loc, parent)
    tag(root, label)

    body = box(prefix + "rumah", (0.045, 0.055, 0.05), (0, -0.0275, -0.025), body_m, bevel=0.0022, parent=root)
    tag(body, "Rumah TOR", shell=True)
    # pin penghubung ke kontaktor
    for i, x in enumerate(POLES):
        pin = box(prefix + f"pin_{i + 1}", (0.004, 0.002, 0.016), (x, -0.058, 0.006), p["copper"], parent=root)
        if i == 0:
            tag(pin, "Pin penghubung ke kontaktor")

    fy = -0.0555  # muka depan
    # terminal bantu 95-96 (NC) & 97-98 (NO)
    for nm, x in (("95", -0.017), ("96", -0.0085), ("97", 0.0085), ("98", 0.017)):
        s = screw(prefix + "sekrup_" + nm, (x, fy - 0.0008, -0.008), parent=root, r=0.0022)
        text(prefix + "teks_" + nm, nm, 0.0026, (x, fy - 0.0002, -0.0135), p["label"], parent=root)
        if nm == "95":
            tag(s, "Kontak bantu NC 95-96")
        if nm == "97":
            tag(s, "Kontak bantu NO 97-98")
    text(prefix + "teks_nc", "NC", 0.0022, (-0.0128, fy - 0.0002, -0.0035), mat("teks_kuning", "#F2B705"), parent=root)
    text(prefix + "teks_no", "NO", 0.0022, (0.0128, fy - 0.0002, -0.0035), mat("teks_kuning", "#F2B705"), parent=root)

    # dial setelan arus
    dial = empty(prefix + "dial", (-0.011, fy, -0.026), root)
    tag(cyl(prefix + "dial_badan", 0.0068, 0.003, (0, -0.0015, 0), p["blue"], axis="Y", verts=32, bevel=0.0005, parent=dial),
        "Dial setelan arus")
    box(prefix + "dial_alur", (0.0105, 0.001, 0.0016), (0, -0.0031, 0), p["label"], parent=dial, rot=(0, math.radians(30), 0))
    for k, a in enumerate((-60, -20, 20, 60)):
        r = math.radians(a)
        box(prefix + f"dial_skala_{k}", (0.0006, 0.0004, 0.0018), (-0.011 + 0.0088 * math.sin(r), fy - 0.0002, -0.026 + 0.0088 * math.cos(r)),
            p["label"], parent=root, rot=(0, r, 0))
    text(prefix + "teks_arus", "2,5–4 A", 0.0026, (-0.011, fy - 0.0002, -0.0382), p["label"], parent=root)

    # tombol reset (biru) & stop/test (merah)
    rst = empty(prefix + "tombol_reset", (0.0075, fy, -0.022), root)
    tag(cyl(prefix + "tombol_reset_badan", 0.0042, 0.004, (0, -0.002, 0), p["blue"], axis="Y", verts=24, bevel=0.0006, parent=rst),
        "Tombol RESET")
    text(prefix + "teks_reset", "RESET", 0.0021, (0.0075, fy - 0.0002, -0.0285), p["label"], parent=root)
    stp = empty(prefix + "tombol_test", (0.0172, fy, -0.022), root)
    tag(cyl(prefix + "tombol_test_badan", 0.0032, 0.003, (0, -0.0015, 0), p["red"], axis="Y", verts=24, bevel=0.0005, parent=stp),
        "Tombol STOP/TEST")
    # jendela bendera trip
    box(prefix + "jendela_trip", (0.012, 0.001, 0.006), (0.0122, fy - 0.0002, -0.035), p["black"], parent=root)
    flag = box(prefix + "bendera_trip", (0.010, 0.004, 0.0045), (0.0122, fy + 0.0026, -0.035),
               mat("bendera_oranye", "#FF7A00", rough=0.35, emit="#FF7A00", emit_strength=0.4), parent=root)
    tag(flag, "Bendera indikator TRIP")
    text(prefix + "teks_trip", "TRIP", 0.0021, (0.0122, fy - 0.0002, -0.0405), p["label"], parent=root)

    # terminal keluar ke motor
    for i, x in enumerate(POLES):
        s = screw(prefix + f"sekrup_T{i + 1}", (x, fy - 0.0008, -0.0455), parent=root, r=0.0026)
        if i == 0:
            tag(s, "Terminal ke motor 2/T1")
    for i, x in enumerate(POLES):
        text(prefix + f"teks_T{i + 1}", f"{2 * i + 2}/T{i + 1}", 0.0022, (x + 0.006, fy - 0.0002, -0.0455), p["label"],
             parent=root)

    # --- bagian dalam: bimetal + pemanas + batang trip ---
    inner = empty(prefix + "isi_dalam", (0, 0, 0), root)
    for i, x in enumerate(POLES):
        bg = empty(prefix + f"bimetal_{i + 1}", (x, -0.026, -0.044), inner)
        b1 = box(prefix + f"bimetal_{i + 1}_a", (0.005, 0.0012, 0.032), (0, -0.0006, 0.016), p["steel"], parent=bg)
        box(prefix + f"bimetal_{i + 1}_b", (0.005, 0.0012, 0.032), (0, 0.0006, 0.016), p["copper"], parent=bg)
        for k in range(6):
            box(prefix + f"pemanas_{i + 1}_{k}", (0.0072, 0.0035, 0.0012), (0, 0, 0.006 + k * 0.004), mat("pemanas", "#B5651D", metal=0.9, rough=0.4),
                parent=bg)
        if i == 0:
            tag(b1, "Bimetal + kawat pemanas")
    bar = box(prefix + "batang_trip", (0.04, 0.003, 0.003), (0, -0.031, -0.011), p["white"], parent=inner)
    tag(bar, "Batang penggerak trip")
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    for i in range(3):
        bg = o[prefix + f"bimetal_{i + 1}"]
        clip("trip", bg, [(1, {"rotation_euler": (0, 0, 0)}), (36, {"rotation_euler": (BEND, 0, 0)}),
                          (60, {"rotation_euler": (BEND, 0, 0)})])
        clip("reset", bg, [(1, {"rotation_euler": (BEND, 0, 0)}), (24, {"rotation_euler": (0, 0, 0)}),
                           (40, {"rotation_euler": (0, 0, 0)})])
    bar = o[prefix + "batang_trip"]
    b0 = tuple(bar.location)
    b1 = (b0[0], b0[1] - 0.004, b0[2])
    clip("trip", bar, [(1, {"location": b0}), (34, {"location": b0}), (38, {"location": b1}), (60, {"location": b1})])
    clip("reset", bar, [(1, {"location": b1}), (28, {"location": b1}), (30, {"location": b0})])
    fl = o[prefix + "bendera_trip"]
    f0 = tuple(fl.location)
    f1 = (f0[0], f0[1] - 0.0045, f0[2])
    clip("trip", fl, [(1, {"location": f0}), (37, {"location": f0}), (40, {"location": f1}), (60, {"location": f1})])
    clip("reset", fl, [(1, {"location": f1}), (28, {"location": f1}), (30, {"location": f0}), (40, {"location": f0})])
    rst = o[prefix + "tombol_reset"]
    r0 = tuple(rst.location)
    clip("reset", rst, [(1, {"location": r0}), (26, {"location": r0}), (29, {"location": (r0[0], r0[1] + 0.0025, r0[2])}),
                        (34, {"location": r0})])
    move_clip("exploded", o[prefix + "isi_dalam"], (0, -0.08, 0), 1, 30, hold=45)
