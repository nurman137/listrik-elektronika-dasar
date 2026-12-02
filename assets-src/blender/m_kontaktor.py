"""Model 3D: Magnetic contactor (kontaktor magnet) 3 kutub + 1 kontak bantu NO.

Titik asal: tengah sisi belakang (menempel rel DIN), depan menghadap -Y.
Klip animasi: coil_on, exploded
Node penting untuk simulator web:
  {prefix}armatur_grup  (geser +Y 0.003 m saat kumparan bertegangan; glTF: -Z)
"""
from lib import (box, clip, cyl, empty, mat, move_clip, palette, screw, tag, text, tube)

POLES = (-0.014, 0.0, 0.014)
TRAVEL = 0.003


def build(prefix="", parent=None, loc=(0, 0, 0), label="Kontaktor magnet"):
    p = palette()
    housing_m = mat("kontaktor_rumah", "#9AA1AA", rough=0.55)
    front_m = mat("kontaktor_muka", "#646B74", rough=0.5)
    carrier_m = mat("kontaktor_pembawa", "#E3C34A", rough=0.5)
    root = empty(prefix + "kontaktor", loc, parent)
    tag(root, label)

    body = box(prefix + "rumah", (0.045, 0.06, 0.09), (0, -0.03, 0), housing_m, bevel=0.0025, seg=2, parent=root)
    tag(body, "Rumah kontaktor", shell=True)
    # klip rel DIN
    box(prefix + "klip_din", (0.04, 0.004, 0.05), (0, 0.0015, 0), p["darkgrey"], parent=root)

    # Blok muka (tutup depan)
    fb = empty(prefix + "blok_muka", (0, -0.069, 0), root)
    front = box(prefix + "blok_muka_badan", (0.04, 0.018, 0.048), (0, 0, 0), front_m, bevel=0.002, parent=fb)
    tag(front, "Tutup depan", shell=True)
    # bingkai jendela indikator
    for nm, sz, pos in (("a", (0.018, 0.0012, 0.0015), (0, -0.0095, 0.0085)),
                        ("b", (0.018, 0.0012, 0.0015), (0, -0.0095, -0.0085)),
                        ("c", (0.0015, 0.0012, 0.018), (-0.0083, -0.0095, 0)),
                        ("d", (0.0015, 0.0012, 0.018), (0.0083, -0.0095, 0))):
        box(prefix + "jendela_" + nm, sz, pos, p["black"], parent=fb)
    # terminal kumparan & kontak bantu di blok muka
    for nm, x, z in (("A1", -0.0145, 0.014), ("13", 0.0145, 0.014), ("A2", 0.0145, -0.014), ("14", -0.0145, -0.014)):
        s = screw(prefix + "sekrup_" + nm, (x, -0.0098, z), parent=fb, r=0.0026)
        tag(s, {"A1": "Terminal kumparan A1", "A2": "Terminal kumparan A2",
                "13": "Kontak bantu NO 13", "14": "Kontak bantu NO 14"}[nm])
        text(prefix + "teks_" + nm, nm, 0.0034, (x, -0.0093, z + (0.0058 if z > 0 else -0.0058)), p["label"], parent=fb)
    text(prefix + "teks_rating", "AC-3 4kW", 0.0024, (0, -0.0093, -0.0125), p["label"], parent=fb)

    # Terminal utama
    for i, x in enumerate(POLES):
        top = screw(prefix + f"sekrup_L{i + 1}", (x, -0.0612, 0.037), parent=root)
        bot = screw(prefix + f"sekrup_T{i + 1}", (x, -0.0612, -0.037), parent=root)
        text(prefix + f"teks_L{i + 1}", f"{2 * i + 1}/L{i + 1}", 0.0028, (x, -0.0605, 0.0305), p["labeldark"], parent=root)
        text(prefix + f"teks_T{i + 1}", f"{2 * i + 2}/T{i + 1}", 0.0028, (x, -0.0605, -0.0305), p["labeldark"], parent=root)
        if i == 0:
            tag(top, "Terminal masuk (sisi jala-jala) 1/L1")
            tag(bot, "Terminal keluar (ke motor) 2/T1")

    # --- sistem magnet ---
    core = box(prefix + "inti_tetap", (0.036, 0.008, 0.03), (0, -0.006, -0.018), p["darksteel"], bevel=0.0008, parent=root)
    tag(core, "Inti besi tetap")
    coil = empty(prefix + "kumparan_grup", (0, -0.016, -0.018), root)
    c = tube(prefix + "kumparan", 0.0125, 0.006, 0.011, (0, 0, 0), p["copper"], axis="Y", verts=32, parent=coil)
    tag(c, "Kumparan (coil)")
    tube(prefix + "kumparan_bobin", 0.0135, 0.0055, 0.0012, (0, -0.0062, 0), p["black"], axis="Y", parent=coil)
    tube(prefix + "kumparan_bobin2", 0.0135, 0.0055, 0.0012, (0, 0.0062, 0), p["black"], axis="Y", parent=coil)

    # --- bagian bergerak ---
    mv = empty(prefix + "armatur_grup", (0, 0, 0), root)
    tag(mv, None)
    arm = box(prefix + "armatur", (0.036, 0.008, 0.03), (0, -0.029, -0.018), p["darksteel"], bevel=0.0008, parent=mv)
    tag(arm, "Armatur (inti bergerak)")
    box(prefix + "pembawa", (0.042, 0.014, 0.01), (0, -0.04, 0.0), carrier_m, bevel=0.001, parent=mv)
    box(prefix + "pembawa_tiang", (0.01, 0.01, 0.02), (0, -0.035, -0.008), carrier_m, parent=mv)
    box(prefix + "indikator_batang", (0.008, 0.03, 0.006), (0, -0.062, 0), carrier_m, parent=mv)
    ind = box(prefix + "indikator", (0.014, 0.003, 0.014), (0, -0.0775, 0), carrier_m, bevel=0.0008, parent=mv)
    tag(ind, "Indikator posisi kontak")
    for i, x in enumerate(POLES):
        b = box(prefix + f"jembatan_{i + 1}", (0.0045, 0.002, 0.032), (x, -0.0495, 0), p["copper"], bevel=0.0004, parent=mv)
        box(prefix + f"jembatan_pegas_{i + 1}", (0.002, 0.003, 0.004), (x, -0.047, 0), p["steel"], parent=mv)
        if i == 0:
            tag(b, "Kontak bergerak (jembatan)")
    # kontak tetap
    for i, x in enumerate(POLES):
        for zz, nm in ((0.012, "atas"), (-0.012, "bawah")):
            k = box(prefix + f"kontak_tetap_{i + 1}_{nm}", (0.005, 0.004, 0.006), (x, -0.0435, zz), p["copper"], parent=root)
            if i == 0 and nm == "atas":
                tag(k, "Kontak tetap")
            box(prefix + f"kontak_rel_{i + 1}_{nm}", (0.003, 0.016, 0.003), (x, -0.050, zz + (0.02 if zz > 0 else -0.02)),
                p["copper"], parent=root)
    # pegas pembalik
    for x in (-0.017, 0.017):
        tube(prefix + f"pegas_{x}", 0.0025, 0.0018, 0.008, (x, -0.022, -0.018), p["steel"], axis="Y", verts=16, parent=root)
    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    mv = o[prefix + "armatur_grup"]
    clip("coil_on", mv, [(1, {"location": (0, 0, 0)}), (8, {"location": (0, TRAVEL, 0)}),
                         (30, {"location": (0, TRAVEL, 0)})])
    move_clip("exploded", o[prefix + "blok_muka"], (0, -0.12, 0), 1, 24, hold=48)
    move_clip("exploded", mv, (0, -0.075, 0), 6, 32, hold=48)
    move_clip("exploded", o[prefix + "kumparan_grup"], (0, -0.04, 0), 10, 36, hold=48)
