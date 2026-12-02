"""Model 3D: Stasiun tombol tekan (push button) + lampu indikator.

Berisi tombol EMERGENCY STOP, START (NO, hijau), STOP (NC, merah).
Fungsi `button()` dan `lamp()` dipakai ulang oleh panel DOL.
Klip animasi: tekan_start, tekan_stop, tekan_estop, exploded
Node penting: {prefix}_tutup (tombol, geser +Y saat ditekan; glTF: -Z),
              {prefix}_jembatan (kontak bergerak), {prefix}_nyala (cahaya lampu, skala 0 -> 1)
"""
import math

from lib import (box, clip, cyl, empty, mat, move_clip, palette, sphere, tag, text, tube)

PRESS = 0.004


def contact_block(prefix, parent, loc, kind):
    """Blok kontak di belakang tombol. kind: 'NO' atau 'NC'."""
    p = palette()
    col = mat("blok_no", "#2E9E4F", rough=0.5) if kind == "NO" else mat("blok_nc", "#C8202A", rough=0.5)
    g = empty(prefix + "_blok", loc, parent)
    hb = box(prefix + "_blok_rumah", (0.024, 0.03, 0.026), (0, 0.015, 0), mat("blok_rumah", "#E9EAEC", rough=0.5), bevel=0.001, parent=g)
    tag(hb, f"Blok kontak {kind} " + ("(13-14)" if kind == "NO" else "(11-12)"), shell=True)
    box(prefix + "_blok_warna", (0.0242, 0.006, 0.0262), (0, 0.003, 0), col, parent=g)
    # kontak tetap di belakang (NO: celah; NC: menempel di depan jembatan)
    yb = 0.022
    for x in (-0.007, 0.007):
        box(prefix + f"_kontak_tetap_{x}", (0.004, 0.002, 0.004), (x, yb if kind == "NO" else 0.0135, 0), palette()["copper"], parent=g)
        box(prefix + f"_terminal_{x}", (0.005, 0.004, 0.005), (x, 0.028, 0.0095), p["steel"], parent=g)
    mv = empty(prefix + "_jembatan", (0, 0, 0), g)
    jy = yb - 0.001 - PRESS - 0.001 if kind == "NO" else 0.0155
    box(prefix + "_jembatan_badan", (0.02, 0.0018, 0.004), (0, jy, 0), palette()["copper"], parent=mv)
    box(prefix + "_pendorong", (0.004, jy - 0.002, 0.004), (0, (jy) / 2, 0), mat("blok_pendorong", "#F2B705"), parent=mv)
    t1, t2 = ("13", "14") if kind == "NO" else ("11", "12")
    text(prefix + "_teks_t1", t1, 0.003, (-0.007, 0.03, 0.0135), p["labeldark"], parent=g, face="+Y")
    text(prefix + "_teks_t2", t2, 0.003, (0.007, 0.03, 0.0135), p["labeldark"], parent=g, face="+Y")
    return g, mv


def button(prefix, parent, loc, color, kind, label, caption):
    """Tombol tekan Ø22 mm. loc = titik di permukaan panel (muka menghadap -Y)."""
    p = palette()
    g = empty(prefix, loc, parent)
    tube(prefix + "_bezel", 0.0145, 0.0108, 0.005, (0, -0.0025, 0), p["steel"], axis="Y", verts=40, parent=g)
    cap = empty(prefix + "_tutup", (0, 0, 0), g)
    tag(cyl(prefix + "_tutup_badan", 0.0102, 0.009, (0, -0.0035, 0), color, axis="Y", verts=36, bevel=0.0012, seg=2, parent=cap), label)
    box(prefix + "_plat", (0.036, 0.0012, 0.008), (0, -0.0006, -0.022), p["black"], bevel=0.0006, parent=g)
    text(prefix + "_teks", caption, 0.0042, (0, -0.0013, -0.022), p["label"], parent=g)
    cb, mv = contact_block(prefix, g, (0, 0.004, 0), kind)
    return g, cap, mv


def lamp(prefix, parent, loc, color_hex, label, caption):
    p = palette()
    g = empty(prefix, loc, parent)
    tube(prefix + "_bezel", 0.0145, 0.0108, 0.005, (0, -0.0025, 0), p["steel"], axis="Y", verts=40, parent=g)
    lens_m = mat(prefix.split("_")[-1] + "_lensa_" + color_hex, color_hex, rough=0.15, emit=color_hex, emit_strength=0.25)
    tag(sphere(prefix + "_lensa", 0.0105, (0, -0.003, 0), lens_m, parent=g, scale=(1, 0.55, 1)), label)
    glow_m = mat("nyala_" + color_hex, color_hex, rough=0.2, emit=color_hex, emit_strength=6.0)
    glow = sphere(prefix + "_nyala", 0.0112, (0, -0.0031, 0), glow_m, parent=g, scale=(1, 0.58, 1))
    glow.scale = (0.001, 0.001, 0.001)
    box(prefix + "_plat", (0.036, 0.0012, 0.008), (0, -0.0006, -0.022), p["black"], bevel=0.0006, parent=g)
    text(prefix + "_teks", caption, 0.0042, (0, -0.0013, -0.022), p["label"], parent=g)
    cyl(prefix + "_rumah_lampu", 0.012, 0.03, (0, 0.019, 0), mat("blok_rumah", "#E9EAEC"), axis="Y", parent=g)
    return g, glow


def press_clip(name, cap, mv, kind, latch=False, f0=1):
    keys_cap = [(f0, {"location": (0, 0, 0)}), (f0 + 4, {"location": (0, PRESS, 0)})]
    if latch:
        keys_cap += [(f0 + 40, {"location": (0, PRESS, 0)}), (f0 + 48, {"location": (0, 0, 0)})]
    else:
        keys_cap += [(f0 + 14, {"location": (0, PRESS, 0)}), (f0 + 18, {"location": (0, 0, 0)})]
    clip(name, cap, keys_cap)
    clip(name, mv, keys_cap)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    box_m = mat("kotak_kontrol", "#D5D8DC", rough=0.5)
    root = empty(prefix + "stasiun_tombol", loc, parent)
    tag(root, "Stasiun tombol tekan")
    enc = box(prefix + "kotak", (0.075, 0.06, 0.21), (0, 0.03, 0.105), box_m, bevel=0.004, seg=3, parent=root)
    tag(enc, "Kotak kontrol", shell=True)
    front = empty(prefix + "muka", (0, 0, 0), root)
    # E-stop
    es = empty(prefix + "estop", (0, 0, 0.165), front)
    cyl(prefix + "estop_plat", 0.028, 0.0012, (0, -0.0006, 0), p["yellow"], axis="Y", verts=48, parent=es)
    text(prefix + "estop_teks", "EMERGENCY STOP", 0.0032, (0, -0.0013, -0.0215), p["labeldark"], parent=es)
    tube(prefix + "estop_bezel", 0.0145, 0.0108, 0.005, (0, -0.0035, 0), p["steel"], axis="Y", verts=40, parent=es)
    escap = empty(prefix + "estop_tutup", (0, 0, 0), es)
    cyl(prefix + "estop_batang", 0.008, 0.012, (0, -0.008, 0), p["red"], axis="Y", parent=escap)
    tag(sphere(prefix + "estop_jamur", 0.019, (0, -0.016, 0), p["red"], parent=escap, scale=(1, 0.45, 1)),
        "Tombol darurat (Emergency Stop) – NC, terkunci saat ditekan")
    es_blk, es_mv = contact_block(prefix + "estop", es, (0, 0.004, 0), "NC")

    s2, s2cap, s2mv = button(prefix + "s2", front, (0, 0, 0.105), p["green"], "NO", "Tombol START (NO)", "START")
    s1, s1cap, s1mv = button(prefix + "s1", front, (0, 0, 0.05), p["red"], "NC", "Tombol STOP (NC)", "STOP")
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    press_clip("tekan_start", o[prefix + "s2_tutup"], o[prefix + "s2_jembatan"], "NO")
    press_clip("tekan_stop", o[prefix + "s1_tutup"], o[prefix + "s1_jembatan"], "NC")
    press_clip("tekan_estop", o[prefix + "estop_tutup"], o[prefix + "estop_jembatan"], "NC", latch=True)
    for nm in ("s1", "s2", "estop"):
        move_clip("exploded", o[prefix + nm + "_blok"], (0, 0.07, 0), 1, 30, hold=45)
    move_clip("exploded", o[prefix + "kotak"], (0, 0.16, 0), 1, 30, hold=45)
