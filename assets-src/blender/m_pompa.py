"""Model 3D: Pompa air sentrifugal digerakkan motor 1 fasa (aplikasi Pertemuan 10).

Klip animasi: pompa_jalan (impeler & rotor berputar, aliran air keluar)
"""
import math

import bpy

import m_motor1f
from lib import (box, clip, cyl, empty, mat, palette, sphere, spin_clip, tag, tube, wire)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "pompa", loc, parent)
    tag(root, "Pompa air sentrifugal")
    m = m_motor1f.build(prefix + "m_", root, (-0.08, 0, 0.12))
    tag(m, "Motor 1 fasa kapasitor start")
    box(prefix + "alas", (0.6, 0.26, 0.02), (0.05, 0, 0.01), mat("alas_besi", "#3A3F47"), bevel=0.004, parent=root)
    rumah = mat("rumah_pompa", "#2559A0", metal=0.3, rough=0.4)
    vg = empty(prefix + "rumah_pompa", (0.19, 0, 0.12), root)
    tag(cyl(prefix + "volute", 0.085, 0.07, (0, 0, 0), rumah, axis="X", verts=48, bevel=0.006, parent=vg), "Rumah pompa (volute)", shell=True)
    tag(cyl(prefix + "pipa_isap", 0.03, 0.09, (0.08, 0, 0), rumah, axis="X", verts=32, parent=vg), "Pipa isap (inlet)")
    cyl(prefix + "flens_isap", 0.045, 0.012, (0.125, 0, 0), rumah, axis="X", verts=32, parent=vg)
    tag(cyl(prefix + "pipa_tekan", 0.026, 0.12, (0, 0, 0.12), rumah, verts=32, parent=vg), "Pipa tekan (outlet)")
    cyl(prefix + "flens_tekan", 0.04, 0.012, (0, 0, 0.18), rumah, verts=32, parent=vg)
    box(prefix + "kaki_pompa", (0.08, 0.14, 0.03), (0, 0, -0.09), rumah, parent=vg)
    imp = empty(prefix + "impeler", (0, 0, 0), vg)
    tag(cyl(prefix + "impeler_hub", 0.02, 0.03, (0, 0, 0), mat("perunggu", "#B08D57", metal=1, rough=0.3), axis="X", parent=imp), "Impeler")
    for k in range(6):
        a = k * math.pi / 3
        b = box(prefix + f"sudu_{k}", (0.022, 0.004, 0.06), (0, 0.035 * math.cos(a), 0.035 * math.sin(a)), mat("perunggu", "#B08D57", metal=1, rough=0.3),
                parent=imp)
        b.rotation_euler = (a - math.pi / 2 + 0.4, 0, 0)
    air = mat("air_keluar", "#6FA8DC", rough=0.05, alpha=0.7)
    a = empty(prefix + "aliran_air", (0.19, 0, 0.32), root)
    for k in range(5):
        sphere(prefix + f"tetes_{k}", 0.014, (0, 0, k * 0.035), air, parent=a)
    a.scale = (0.001, 0.001, 0.001)
    return root


def animate(prefix=""):
    o = bpy.data.objects
    spin_clip("pompa_jalan", o[prefix + "m_rotor"], axis=0, frames=24, turns=4)
    spin_clip("pompa_jalan", o[prefix + "impeler"], axis=0, frames=24, turns=4)
    w = o[prefix + "aliran_air"]
    clip("pompa_jalan", w, [(1, {"scale": (0.001,) * 3, "location": (0.19, 0, 0.32)}), (6, {"scale": (1, 1, 1), "location": (0.19, 0, 0.32)}),
                            (25, {"scale": (1, 1, 1), "location": (0.19, 0, 0.36)})], interp="LINEAR")
