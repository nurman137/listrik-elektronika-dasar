"""Model 3D: Relay elektromekanik 12 V (1 kontak tukar COM/NO/NC), tutup transparan.

Klip animasi: relay_tarik, exploded
Node penting: armatur (rotasi Y)
"""
import math

from lib import (box, clip, cyl, empty, mat, move_clip, palette, tag, text, tube)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "relay", loc, parent)
    tag(root, "Relay 12 V – kontak COM/NO/NC")
    tag(box(prefix + "dasar", (0.03, 0.02, 0.004), (0, 0, 0.002), mat("relay_dasar", "#1C1E22"), bevel=0.0006, parent=root), "Dasar relay")
    tutup = box(prefix + "tutup", (0.031, 0.021, 0.026), (0, 0, 0.017), mat("tutup_bening", "#BFD6EA", rough=0.05, alpha=0.25),
                bevel=0.0012, parent=root)
    tag(tutup, "Tutup transparan", shell=True)
    text(prefix + "teks", "12VDC  10A 250VAC", 0.0018, (0, -0.0106, 0.024), p["labeldark"], parent=root)
    # kumparan
    kp = empty(prefix + "kumparan_grup", (-0.006, 0, 0.004), root)
    tag(tube(prefix + "kumparan", 0.0058, 0.0024, 0.013, (0, 0, 0.0085), p["copper"], verts=28, parent=kp), "Kumparan (coil)")
    cyl(prefix + "inti", 0.0023, 0.016, (0, 0, 0.009), p["darksteel"], parent=kp)
    box(prefix + "yoke", (0.0025, 0.012, 0.018), (-0.0075, 0, 0.009), p["darksteel"], parent=kp)
    # armatur berengsel di atas yoke
    arm = empty(prefix + "armatur", (-0.0135, 0, 0.0195), root)
    tag(box(prefix + "armatur_badan", (0.016, 0.01, 0.0016), (0.008, 0, 0), p["darksteel"], parent=arm), "Armatur")
    box(prefix + "armatur_lengan", (0.012, 0.004, 0.001), (0.021, 0, -0.001), p["steel"], parent=arm)
    tag(box(prefix + "kontak_com", (0.003, 0.005, 0.0016), (0.0265, 0, -0.0015), mat("perak", "#D9DCE0", metal=1, rough=0.25), parent=arm),
        "Kontak bergerak (COM)")
    # kontak tetap NC (atas) dan NO (bawah)
    tag(box(prefix + "kontak_nc", (0.004, 0.005, 0.0016), (0.0135, 0, 0.0198), mat("perak", "#D9DCE0", metal=1, rough=0.25), parent=root),
        "Kontak NC (tertutup saat relay mati)")
    tag(box(prefix + "kontak_no", (0.004, 0.005, 0.0016), (0.0135, 0, 0.0128), mat("perak", "#D9DCE0", metal=1, rough=0.25), parent=root),
        "Kontak NO (tertutup saat relay aktif)")
    box(prefix + "tiang_nc", (0.0015, 0.004, 0.016), (0.0145, 0, 0.012), p["steel"], parent=root)
    box(prefix + "tiang_no", (0.0015, 0.004, 0.009), (0.0115, 0, 0.0085), p["steel"], parent=root)
    # kaki
    for nm, x, y in (("A1", -0.011, -0.006), ("A2", -0.011, 0.006), ("COM", 0.0, 0.0), ("NO", 0.011, -0.006), ("NC", 0.011, 0.006)):
        box(prefix + f"kaki_{nm}", (0.0012, 0.0006, 0.006), (x, y, -0.003), p["steel"], parent=root)
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    a = o[prefix + "armatur"]
    clip("relay_tarik", a, [(1, {"rotation_euler": (0, 0, 0)}), (6, {"rotation_euler": (0, math.radians(11), 0)}),
                            (30, {"rotation_euler": (0, math.radians(11), 0)})])
    move_clip("exploded", o[prefix + "tutup"], (0, 0, 0.04), 1, 24, hold=40)
    move_clip("exploded", o[prefix + "kumparan_grup"], (-0.03, 0, 0), 10, 34, hold=40)
