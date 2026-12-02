"""Model 3D: MCB (Miniature Circuit Breaker) 1 kutub, dengan isi dalam.

Titik asal: tengah sisi belakang (rel DIN), depan menghadap -Y, tuas ON = ke atas.
Fungsi `pole()` dan `lever()` dipakai ulang oleh panel DOL (MCB 3 kutub).
Klip animasi: trip, matikan, exploded
Node penting: {prefix}tuas (rotasi sumbu X: ON = -30°, OFF = +30°)
"""
import math

from lib import (box, clip, cyl, empty, mat, move_clip, palette, screw, tag, text, tube)

W = 0.0175
ON = math.radians(-32)
OFF = math.radians(32)
ARM_OPEN = math.radians(22)
BI_BEND = math.radians(10)


def pole(prefix, parent, loc, rating="C16", internals=True, labels=True):
    p = palette()
    body_m = mat("mcb_rumah", "#F3F3F1", rough=0.45)
    g = empty(prefix + "kutub", loc, parent)
    rear = box(prefix + "rumah_belakang", (W, 0.045, 0.085), (0, -0.0225, 0), body_m, bevel=0.0012, parent=g)
    tag(rear, "Rumah MCB", shell=True)
    fr = empty(prefix + "rumah_depan", (0, -0.055, 0), g)
    tag(box(prefix + "rumah_depan_badan", (W, 0.02, 0.045), (0, 0, 0), body_m, bevel=0.0012, parent=fr), None, shell=True)
    box(prefix + "celah_tuas", (0.009, 0.001, 0.02), (0, -0.0101, 0.0), p["darkgrey"], parent=fr)
    if labels:
        text(prefix + "teks_rating", rating, 0.0042, (0, -0.0102, -0.0155), p["labeldark"], parent=fr)
        text(prefix + "teks_on", "ON", 0.0024, (0, -0.0102, 0.0155), p["labeldark"], parent=fr)
    box(prefix + "klip_din", (0.016, 0.004, 0.03), (0, 0.0015, 0), p["darkgrey"], parent=g)
    for nm, z in (("1", 0.034), ("2", -0.034)):
        s = screw(prefix + "sekrup_" + nm, (0, -0.0458, z), parent=g, r=0.0028)
        if labels:
            text(prefix + "teks_" + nm, nm, 0.0035, (0, -0.0452, z + (0.0062 if z > 0 else -0.0062)), p["labeldark"], parent=g)
        if nm == "1":
            tag(s, "Terminal masuk")
        else:
            tag(s, "Terminal keluar")
    if internals:
        inner = empty(prefix + "isi_dalam", (0, 0, 0), g)
        coil = tube(prefix + "kumparan_magnet", 0.0048, 0.0026, 0.014, (0, -0.033, 0.012), p["copper"], axis="Z", verts=24, parent=inner)
        tag(coil, "Kumparan magnetik (proteksi hubung singkat)")
        cyl(prefix + "plunger", 0.0024, 0.02, (0, -0.033, 0.012), p["steel"], parent=inner)
        tag(box(prefix + "kontak_tetap", (0.005, 0.004, 0.003), (0, -0.017, 0.031), p["copper"], parent=inner), "Kontak tetap")
        arm = empty(prefix + "lengan_kontak", (0, -0.017, -0.004), inner)
        tag(box(prefix + "lengan_badan", (0.003, 0.003, 0.032), (0, 0, 0.016), p["copper"], parent=arm), "Kontak bergerak")
        box(prefix + "lengan_ujung", (0.005, 0.004, 0.003), (0, 0, 0.0325), mat("perak", "#D9DCE0", metal=1, rough=0.25), parent=arm)
        bi = empty(prefix + "bimetal", (0, -0.008, -0.036), inner)
        tag(box(prefix + "bimetal_a", (0.006, 0.0012, 0.03), (0, -0.0006, 0.015), p["steel"], parent=bi), "Bimetal (proteksi beban lebih)")
        box(prefix + "bimetal_b", (0.006, 0.0012, 0.03), (0, 0.0006, 0.015), p["copper"], parent=bi)
        chute = empty(prefix + "pemadam_busur", (0, -0.006, 0.024), inner)
        for k in range(7):
            pl = box(prefix + f"pemadam_busur_{k}", (0.011, 0.01, 0.0007), (0, 0, k * 0.0019), p["darksteel"], parent=chute)
            if k == 3:
                tag(pl, "Pemadam busur api (arc chute)")
    return g


def lever(prefix, parent, loc, width=0.009, label="Tuas ON/OFF"):
    p = palette()
    lv = empty(prefix + "tuas", loc, parent)
    lv.rotation_euler = (ON, 0, 0)
    tag(box(prefix + "tuas_badan", (width, 0.016, 0.0065), (0, -0.008, 0), mat("mcb_tuas", "#22262B", rough=0.5),
            bevel=0.0012, parent=lv), label)
    box(prefix + "tuas_garis", (min(width, 0.006) * 0.8, 0.0012, 0.0016), (0, -0.0161, 0.0015), mat("tuas_hijau", "#2FB15A"), parent=lv)
    return lv


def build(prefix="", parent=None, loc=(0, 0, 0)):
    root = empty(prefix + "mcb", loc, parent)
    tag(root, "MCB 1 kutub C16")
    g = pole(prefix, root, (0, 0, 0))
    lever(prefix, g, (0, -0.0645, 0.0))
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    lv, arm, bi = o[prefix + "tuas"], o[prefix + "lengan_kontak"], o[prefix + "bimetal"]
    clip("trip", bi, [(1, {"rotation_euler": (0, 0, 0)}), (30, {"rotation_euler": (BI_BEND, 0, 0)}),
                      (60, {"rotation_euler": (BI_BEND, 0, 0)})])
    clip("trip", arm, [(1, {"rotation_euler": (0, 0, 0)}), (30, {"rotation_euler": (0, 0, 0)}),
                       (34, {"rotation_euler": (ARM_OPEN, 0, 0)}), (60, {"rotation_euler": (ARM_OPEN, 0, 0)})])
    clip("trip", lv, [(1, {"rotation_euler": (ON, 0, 0)}), (31, {"rotation_euler": (ON, 0, 0)}),
                      (35, {"rotation_euler": (OFF, 0, 0)}), (60, {"rotation_euler": (OFF, 0, 0)})])
    clip("matikan", lv, [(1, {"rotation_euler": (ON, 0, 0)}), (10, {"rotation_euler": (OFF, 0, 0)}),
                         (24, {"rotation_euler": (OFF, 0, 0)})])
    clip("matikan", arm, [(1, {"rotation_euler": (0, 0, 0)}), (6, {"rotation_euler": (0, 0, 0)}),
                          (10, {"rotation_euler": (ARM_OPEN, 0, 0)}), (24, {"rotation_euler": (ARM_OPEN, 0, 0)})])
    move_clip("exploded", o[prefix + "rumah_depan"], (0, -0.06, 0), 1, 24, hold=45)
    move_clip("exploded", lv, (0, -0.06, 0), 1, 24, hold=45)
    move_clip("exploded", o[prefix + "isi_dalam"], (-0.045, 0, 0), 8, 34, hold=45)
