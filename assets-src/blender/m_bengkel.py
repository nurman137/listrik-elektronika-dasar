"""Model 3D: Bengkel mini untuk permainan K3 "Temukan Bahayanya".

Objek berawalan `haz_` = sumber bahaya (dicari mahasiswa); berawalan `aman_` = perlengkapan K3.
Satuan meter, skala ruang ± 4 x 3 m.
Klip animasi: bahaya_highlight (setiap bahaya membesar sesaat secara bergiliran)
"""
import math

import bpy

from lib import (box, clip, cyl, empty, mat, palette, sphere, tag, text, torus, wire)


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    root = empty(prefix + "bengkel", loc, parent)
    lantai_m = mat("lantai", "#9BA3AB", rough=0.9)
    dinding_m = mat("dinding_bengkel", "#E8E3D6", rough=0.9)
    box("lantai", (4.2, 3.2, 0.05), (0, 0, -0.025), lantai_m, parent=root)
    box("dinding_belakang", (4.2, 0.08, 2.4), (0, 1.6, 1.2), dinding_m, parent=root)
    box("dinding_kiri", (0.08, 3.2, 2.4), (-2.1, 0, 1.2), dinding_m, parent=root)
    # garis jalur pejalan kaki
    for x in (-0.3, 0.5):
        box(f"garis_jalur_{x}", (0.06, 3.0, 0.004), (x, 0, 0.002), mat("cat_kuning", "#F2C200"), parent=root)
    # meja kerja
    kayu = mat("kayu", "#8B5A2B", rough=0.8)
    box("meja_atas", (1.6, 0.7, 0.05), (-1.1, 1.1, 0.9), kayu, parent=root)
    for x in (-1.8, -0.4):
        for y in (0.8, 1.4):
            box(f"meja_kaki_{x}_{y}", (0.06, 0.06, 0.88), (x, y, 0.44), p["darksteel"], parent=root)
    # mesin bor duduk
    mb = mat("mesin_hijau", "#2E7D5B", metal=0.3, rough=0.5)
    bor = empty("mesin_bor", (-1.5, 1.15, 0.925), root)
    box("bor_dasar", (0.3, 0.4, 0.04), (0, 0, 0.02), mb, parent=bor)
    cyl("bor_tiang", 0.03, 0.75, (0, 0.12, 0.4), p["steel"], parent=bor)
    box("bor_kepala", (0.2, 0.32, 0.18), (0, 0.02, 0.7), mb, bevel=0.02, parent=bor)
    cyl("bor_motor", 0.07, 0.18, (0, 0.18, 0.86), mb, parent=bor)
    cyl("bor_spindel", 0.015, 0.12, (0, -0.08, 0.56), p["steel"], parent=bor)
    # BAHAYA 5: kabel PE bodi mesin lepas (ujung hijau-kuning menggantung)
    haz = empty("haz_tanpa_grounding", (-1.5, 1.15, 0.925), root)
    tag(haz, "Bodi mesin tanpa grounding")
    wire("haz_tanpa_grounding_kabel", [(0.1, 0.2, 0.05), (0.2, 0.15, 0.0), (0.24, 0.0, -0.2), (0.22, -0.1, -0.45)], 0.006, p["w_PE"], parent=haz)
    sphere("haz_tanpa_grounding_ujung", 0.012, (0.22, -0.1, -0.46), p["copper"], parent=haz)
    # panel listrik di dinding
    pn = empty("panel", (1.2, 1.55, 1.3), root)
    box("panel_badan", (0.6, 0.18, 0.8), (0, -0.09, 0), mat("panel_lemari", "#CDD1D4"), parent=pn)
    # BAHAYA 4: pintu panel terbuka, busbar terbuka
    hp = empty("haz_panel_terbuka", (1.2, 1.55, 1.3), root)
    tag(hp, "Panel terbuka, bagian bertegangan terekspos")
    pintu = box("haz_panel_terbuka_pintu", (0.6, 0.02, 0.8), (0.42, -0.5, 0), mat("panel_lemari", "#CDD1D4"), parent=hp)
    pintu.rotation_euler = (0, 0, math.radians(-70))
    for k, c in enumerate(("w_L1", "w_L2", "w_L3")):
        box(f"haz_panel_terbuka_bus_{k}", (0.45, 0.01, 0.02), (0, -0.16, 0.25 - k * 0.07), p["copper"], parent=hp)
    text("rambu_panel", "BAHAYA LISTRIK", 0.04, (0, -0.19, 0.33), mat("teks_merah", "#C8202A"), parent=hp)
    # BAHAYA 3: genangan air di bawah panel dengan kabel roll
    genang = empty("haz_genangan_air", (1.1, 0.7, 0.002), root)
    tag(genang, "Genangan air dekat peralatan listrik")
    gm = mat("air", "#6FA8DC", rough=0.05, alpha=0.6)
    for k, (x, y, r) in enumerate(((0, 0, 0.35), (0.25, 0.1, 0.22), (-0.2, -0.1, 0.2))):
        c = cyl(f"haz_genangan_air_{k}", r, 0.004, (x, y, 0), gm, verts=40, parent=genang)
    # kabel roll (stop kontak) di genangan
    roll = empty("haz_kabel_roll", (1.15, 0.72, 0.004), root)
    tag(roll, "Stop kontak roll di lantai basah")
    cyl("haz_kabel_roll_badan", 0.12, 0.08, (0, 0, 0.04), mat("roll_oranye", "#F07A12"), verts=32, parent=roll)
    cyl("haz_kabel_roll_tutup", 0.13, 0.01, (0, 0, 0.085), p["black"], verts=32, parent=roll)
    # BAHAYA 6: kabel ekstensi melintang di jalur pejalan kaki
    kx = empty("haz_kabel_melintang", (0, 0, 0), root)
    tag(kx, "Kabel melintang di jalur jalan")
    wire("haz_kabel_melintang_kabel", [(1.05, 0.72, 0.02), (0.6, 0.4, 0.02), (0.0, 0.2, 0.02), (-0.7, 0.3, 0.02), (-1.2, 0.8, 0.012)], 0.02,
         mat("kabel_hitam", "#1A1A1A"), parent=kx)
    # BAHAYA 2: stop kontak dinding dengan steker bertumpuk (overload)
    so = empty("haz_steker_bertumpuk", (-0.2, 1.56, 0.45), root)
    tag(so, "Steker bertumpuk – beban lebih")
    box("haz_steker_bertumpuk_plat", (0.12, 0.02, 0.12), (0, 0, 0), mat("kotak_putih", "#F3F3F1"), parent=so)
    for k in range(3):
        b = box(f"haz_steker_bertumpuk_{k}", (0.09, 0.06, 0.09), (0.02 * k, -0.05 - k * 0.06, -0.02 * k), mat("steker_putih", "#FAFAFA"), bevel=0.01, parent=so)
        b.rotation_euler = (0, 0, math.radians(8 * k))
    for k in range(4):
        wire(f"haz_steker_bertumpuk_kabel_{k}", [(0.03 * k - 0.04, -0.2, -0.05), (0.06 * k - 0.1, -0.35, -0.3), (0.1 * k - 0.15, -0.4, -0.44)], 0.005,
             mat("kabel_hitam", "#1A1A1A"), parent=so)
    # BAHAYA 1: kabel terkelupas pada gerinda tangan di meja
    gr = empty("haz_kabel_terkelupas", (-0.7, 1.0, 0.925), root)
    tag(gr, "Kabel terkelupas pada gerinda tangan")
    cyl("haz_kabel_terkelupas_gerinda", 0.035, 0.25, (0, 0, 0.04), mat("gerinda", "#1E5AA8"), axis="X", parent=gr)
    cyl("haz_kabel_terkelupas_piringan", 0.06, 0.01, (0.15, 0, 0.04), p["darksteel"], axis="X", parent=gr)
    wire("haz_kabel_terkelupas_kabel", [(-0.13, 0, 0.04), (-0.25, -0.1, 0.01), (-0.3, -0.3, 0.005)], 0.006, mat("kabel_hitam", "#1A1A1A"), parent=gr)
    for k, c in enumerate((p["w_L1"], p["w_N"])):
        wire(f"haz_kabel_terkelupas_inti_{k}", [(-0.3, -0.3, 0.005), (-0.33 + 0.01 * k, -0.36, 0.006), (-0.36 + 0.02 * k, -0.4, 0.006)], 0.003, c, parent=gr)
    sphere("haz_kabel_terkelupas_tembaga", 0.007, (-0.36, -0.4, 0.006), p["copper"], parent=gr)
    # BAHAYA 7: sekring diganti kawat (kotak sekring lama di dinding kiri)
    sk = empty("haz_sekring_kawat", (-2.05, 0.2, 1.4), root)
    tag(sk, "Sekring diganti kawat (pengaman dilumpuhkan)")
    box("haz_sekring_kawat_kotak", (0.04, 0.25, 0.3), (0.02, 0, 0), mat("bakelit", "#3A2A1E"), parent=sk)
    for k in range(2):
        cyl(f"haz_sekring_kawat_tabung_{k}", 0.025, 0.06, (0.06, -0.06 + 0.12 * k, 0), mat("porselen", "#EDEDED"), axis="X", parent=sk)
        wire(f"haz_sekring_kawat_kawat_{k}", [(0.09, -0.06 + 0.12 * k, 0.03), (0.11, -0.06 + 0.12 * k, 0.0), (0.09, -0.06 + 0.12 * k, -0.03)], 0.002,
             p["copper"], parent=sk)
    # PERLENGKAPAN AMAN
    ap = empty("aman_apar", (-1.95, -0.9, 0), root)
    tag(ap, "APAR (alat pemadam api ringan)")
    cyl("aman_apar_tabung", 0.08, 0.5, (0, 0, 0.3), mat("apar_merah", "#C8202A", rough=0.35), parent=ap)
    cyl("aman_apar_kepala", 0.03, 0.08, (0, 0, 0.59), p["black"], parent=ap)
    box("aman_apar_label", (0.01, 0.1, 0.12), (0.075, 0, 0.3), mat("kotak_putih", "#F3F3F1"), parent=ap)
    lt = empty("aman_loto", (0.3, 1.56, 1.35), root)
    tag(lt, "Stasiun LOTO (gembok & label)")
    box("aman_loto_papan", (0.4, 0.02, 0.4), (0, 0, 0), mat("loto_merah", "#B3141C"), parent=lt)
    text("aman_loto_teks", "LOTO", 0.07, (0, -0.012, 0.12), p["label"], parent=lt)
    for k in range(3):
        box(f"aman_loto_gembok_{k}", (0.05, 0.02, 0.06), (-0.12 + 0.12 * k, -0.02, -0.05), mat("gembok", "#F2C200"), bevel=0.008, parent=lt)
    tag(box("aman_estop", (0.12, 0.08, 0.12), (-1.0, 0.8, 0.98), mat("plastik_kuning", "#F2B705"), parent=root), "Tombol darurat di meja kerja")
    sphere("aman_estop_jamur", 0.035, (-1.0, 0.76, 0.98), p["red"], parent=root, scale=(1, 0.6, 1))
    return root


def animate(prefix=""):
    o = bpy.data.objects
    hz = [ob for ob in o if ob.name.startswith("haz_") and ob.type == "EMPTY"]
    hz.sort(key=lambda x: x.name)
    for k, ob in enumerate(hz):
        f0 = 1 + k * 20
        s = tuple(ob.scale)
        clip("bahaya_highlight", ob, [(1, {"scale": s}), (f0, {"scale": s}), (f0 + 6, {"scale": (1.25, 1.25, 1.25)}), (f0 + 12, {"scale": s}),
                                      (1 + len(hz) * 20, {"scale": s})])
