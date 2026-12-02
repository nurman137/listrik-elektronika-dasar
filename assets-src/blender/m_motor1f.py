"""Model 3D: Motor induksi 1 fasa kapasitor start (mis. pompa air / kompresor kecil).

Memakai rangka motor3f lalu mengganti kotak terminal dengan rumah kapasitor dan
menambahkan saklar sentrifugal pada rotor.
Klip animasi: rotor_putar (loop), saklar_sentrifugal, exploded
Node penting: {prefix}rotor, {prefix}sentrifugal_bobot_a/b, {prefix}sentrifugal_kontak
"""
import math

import bpy

import m_motor3f
from lib import (box, clip, cyl, empty, mat, move_clip, palette, spin_clip, tag, text, tube)

R = m_motor3f.R


def _hapus(obj):
    for c in list(obj.children):
        _hapus(c)
    bpy.data.objects.remove(obj)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = m_motor3f.build(prefix, parent, loc)
    root.name = prefix + "motor1f"
    tag(root, "Motor induksi 1 fasa kapasitor start")
    o = bpy.data.objects
    # ganti kotak terminal & papan nama
    _hapus(o[prefix + "kotak_terminal"])
    for k in range(5):
        if prefix + f"papan_teks_{k}" in o:
            bpy.data.objects.remove(o[prefix + f"papan_teks_{k}"])
    paint = mat("motor_cat_1f", "#3B7A57", metal=0.2, rough=0.45)
    for ob in o:
        if ob.type == "MESH" and ob.data.materials and ob.data.materials[0].name == "motor_cat":
            ob.data.materials[0] = paint
    lines = ["MOTOR 1 FASA KAPASITOR START", "0,75 kW   220 V   50 Hz", "5,2 A   2850 rpm", "Cs 150 µF   IP44   S1"]
    for k, ln in enumerate(lines):
        text(prefix + f"papan_teks_{k}", ln, 0.0046 if k == 0 else 0.0044, (0, -R - 0.006, 0.013 - k * 0.0085), p["labeldark"], parent=root)

    # rumah kapasitor di atas
    kap = empty(prefix + "kapasitor_grup", (0, 0, R + 0.002), root)
    cover = cyl(prefix + "tutup_kapasitor", 0.032, 0.1, (0, 0, 0.03), paint, axis="X", verts=40, bevel=0.003, parent=kap)
    tag(cover, "Tutup kapasitor", shell=True)
    box(prefix + "dudukan_kapasitor", (0.1, 0.05, 0.012), (0, 0, 0.006), paint, bevel=0.002, parent=kap)
    cs = cyl(prefix + "kapasitor_start", 0.022, 0.07, (0, 0, 0.03), mat("kapasitor_hitam", "#22262B", rough=0.4), axis="X", verts=32,
             bevel=0.002, parent=kap)
    tag(cs, "Kapasitor start (± 150 µF)")
    text(prefix + "teks_kapasitor", "150 µF 250 V~", 0.0045, (0, -0.0225, 0.03), p["label"], parent=kap)
    for s in (-1, 1):
        cyl(prefix + f"kapasitor_terminal_{s}", 0.003, 0.008, (s * 0.038, 0, 0.03), p["brass"], axis="X", parent=kap)
    cyl(prefix + "gland1f", 0.008, 0.014, (0.057, 0, 0.012), p["black"], axis="X", parent=kap)

    # saklar sentrifugal pada rotor (sisi NDE, di dalam)
    rot = o[prefix + "rotor"]
    sg = empty(prefix + "sentrifugal", (-0.084, 0, 0), rot)
    tag(cyl(prefix + "sentrifugal_hub", 0.018, 0.012, (0, 0, 0), mat("sentrifugal_kuning", "#D9A520", metal=0.5, rough=0.4), axis="X",
            parent=sg), "Saklar sentrifugal (bagian berputar)")
    for nm, s in (("a", 1), ("b", -1)):
        w = empty(prefix + f"sentrifugal_bobot_{nm}", (0, 0, s * 0.012), sg)
        box(prefix + f"sentrifugal_bobot_{nm}_badan", (0.01, 0.022, 0.008), (0, 0, s * 0.006), p["darksteel"], bevel=0.001, parent=w)
    plate = empty(prefix + "sentrifugal_kontak", (-0.094, 0, 0.0), root)
    tag(box(prefix + "sentrifugal_kontak_badan", (0.004, 0.05, 0.03), (0, 0, 0.03), p["black"], parent=plate),
        "Kontak saklar sentrifugal (memutus belitan bantu)")
    box(prefix + "sentrifugal_kontak_logam", (0.002, 0.012, 0.006), (0.002, 0, 0.018), p["copper"], parent=plate)
    # belitan bantu (warna berbeda)
    from lib import torus
    torus(prefix + "belitan_bantu", 0.05, 0.005, (0.072, 0, 0), mat("belitan_bantu", "#B8862B", metal=0.9, rough=0.35), axis="X", parent=root)
    return root


def animate(prefix=""):
    o = bpy.data.objects
    spin_clip("rotor_putar", o[prefix + "rotor"], axis=0, frames=12, turns=1)
    # bobot terlempar keluar saat putaran tinggi -> kontak terbuka
    for nm, s in (("a", 1), ("b", -1)):
        w = o[prefix + f"sentrifugal_bobot_{nm}"]
        z0 = tuple(w.location)
        clip("saklar_sentrifugal", w, [(1, {"location": z0}), (30, {"location": z0}), (40, {"location": (z0[0], z0[1], z0[2] + s * 0.012)}),
                                       (70, {"location": (z0[0], z0[1], z0[2] + s * 0.012)})])
    k = o[prefix + "sentrifugal_kontak"]
    k0 = tuple(k.location)
    clip("saklar_sentrifugal", k, [(1, {"rotation_euler": (0, 0, 0)}), (38, {"rotation_euler": (0, 0, 0)}),
                                   (42, {"rotation_euler": (0, math.radians(-12), 0)}), (70, {"rotation_euler": (0, math.radians(-12), 0)})])
    r = o[prefix + "rotor"]
    clip("saklar_sentrifugal", r, [(1, {"rotation_euler": (0, 0, 0)}), (20, {"rotation_euler": (2 * math.pi * 1.5, 0, 0)}),
                                   (70, {"rotation_euler": (2 * math.pi * 12, 0, 0)})], interp="LINEAR")
    move_clip("exploded", o[prefix + "kapasitor_grup"], (0, 0, 0.09), 1, 18, hold=60)
    move_clip("exploded", o[prefix + "tudung_kipas"], (-0.13, 0, 0), 1, 22, hold=60)
    move_clip("exploded", o[prefix + "tutup_ujung_NDE"], (-0.07, 0, 0), 12, 30, hold=60)
    move_clip("exploded", o[prefix + "tutup_ujung_DE"], (0.12, 0, 0), 12, 30, hold=60)
    move_clip("exploded", r, (0.26, 0, 0), 26, 52, hold=60)
    move_clip("exploded", k, (0, 0, 0.12), 26, 44, hold=60)
