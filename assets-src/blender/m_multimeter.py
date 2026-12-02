"""Model 3D: Multimeter digital.

Klip animasi: selektor_putar, exploded
Node penting untuk simulator web:
  selector  (putar sumbu Y Blender = sumbu -Z glTF)
  lcd       (bidang layar, UV penuh -> diganti CanvasTexture di web)
  plug_red, plug_black (steker probe)
"""
import math

from lib import (box, clip, cyl, empty, mat, move_clip, palette, plane_xz, tag, text,
                 tube, wire)

# Posisi selektor (derajat searah jarum jam dari atas, dilihat dari depan)
SELECTOR = [("OFF", 0), ("V~", 50), ("V=", 100), ("Ω", 145), ("A", -50), ("mA", -100)]
JACKS = [("10A", -0.03, "red"), ("mA", -0.01, "red"), ("COM", 0.01, "black"), ("VΩ", 0.03, "red")]


def build(prefix="", parent=None, loc=(0, 0, 0)):
    p = palette()
    holster_m = mat("multimeter_holster", "#F2B705", rough=0.6)
    face_m = mat("multimeter_muka", "#2B2F36", rough=0.5)
    lcd_m = mat("multimeter_lcd", "#B9C7A8", rough=0.3, emit="#B9C7A8", emit_strength=0.15)
    root = empty(prefix + "multimeter", loc, parent)
    tag(root, "Multimeter digital")

    # --- rumah belakang (holster) ---
    housing = box(prefix + "housing_belakang", (0.094, 0.04, 0.18), (0, 0.004, 0.09), holster_m,
                  bevel=0.012, seg=4, parent=root)
    tag(housing, "Rumah / holster", shell=True)

    # --- panel muka (bergerak saat exploded) ---
    front = empty(prefix + "panel_muka", (0, -0.017, 0), root)
    face = box(prefix + "muka", (0.082, 0.006, 0.168), (0, 0, 0.09), face_m, bevel=0.006, seg=3, parent=front)
    tag(face, "Panel muka")

    # LCD
    box(prefix + "bingkai_lcd", (0.068, 0.004, 0.036), (0, -0.004, 0.148), p["black"], bevel=0.002, parent=front)
    lcd = plane_xz(prefix + "lcd", 0.062, 0.03, (0, -0.0062, 0.148), lcd_m, parent=front)
    tag(lcd, "Layar LCD")

    # Tombol
    for i, nm in enumerate(("HOLD", "SELECT")):
        x = -0.018 + i * 0.036
        b = box(prefix + "tombol_" + nm.lower(), (0.022, 0.006, 0.009), (x, -0.004, 0.118),
                p["darkgrey"], bevel=0.003, seg=3, parent=front)
        text(prefix + "teks_" + nm.lower(), nm, 0.0045, (x, -0.0072, 0.118), p["label"], parent=front)
        if i == 0:
            tag(b, "Tombol HOLD")

    # Dial selektor
    dial_z = 0.072
    cyl(prefix + "dial_dasar", 0.029, 0.002, (0, -0.0035, dial_z), p["darkgrey"], axis="Y", verts=48,
        parent=front)
    for nm, ang in SELECTOR:
        a = math.radians(ang)
        r = 0.0345
        x, z = r * math.sin(a), dial_z + r * math.cos(a)
        if nm == "V=":
            text(prefix + "skala_Vdc", "V", 0.0065, (x - 0.002, -0.0037, z), p["label"], parent=front)
            box(prefix + "skala_dc1", (0.005, 0.0004, 0.0006), (x + 0.0035, -0.0037, z + 0.0012), p["label"], parent=front)
            for k in range(3):
                box(prefix + f"skala_dc2_{k}", (0.0012, 0.0004, 0.0006), (x + 0.0017 + k * 0.0018, -0.0037, z - 0.0005),
                    p["label"], parent=front)
        else:
            text(prefix + "skala_" + nm, nm, 0.0062, (x, -0.0037, z),
                 p["label"] if nm != "OFF" else mat("teks_kuning", "#F2B705"), parent=front)
        # garis penunjuk posisi
        r2 = 0.0265
        tick = box(prefix + "tick_" + nm, (0.0012, 0.0004, 0.004), (r2 * math.sin(a), -0.0047, dial_z + r2 * math.cos(a)),
                   p["label"], parent=front, rot=(0, a, 0))
        tick.rotation_euler = (0, a, 0)
    # simbol continuity di bawah Ω
    a = math.radians(145)
    text(prefix + "skala_bunyi", "•)))", 0.004, (0.0345 * math.sin(a) + 0.0075, -0.0037, dial_z + 0.0345 * math.cos(a) - 0.001),
         p["label"], parent=front)

    sel = empty(prefix + "selector", (0, -0.005, dial_z), front)
    tag(sel, "Sakelar pemilih (selektor)")
    cyl(prefix + "selector_knob", 0.021, 0.009, (0, -0.0045, 0), mat("knob", "#3E444D", rough=0.5),
        axis="Y", verts=40, bevel=0.002, parent=sel)
    box(prefix + "selector_tuas", (0.008, 0.006, 0.044), (0, -0.0105, 0), p["darkgrey"], bevel=0.0035, seg=3, parent=sel)
    box(prefix + "selector_panah", (0.002, 0.001, 0.012), (0, -0.0137, 0.015), mat("teks_kuning", "#F2B705"), parent=sel)

    # Jack
    for nm, x, col in JACKS:
        z = 0.022
        ring = tube(prefix + "jack_" + nm.replace("Ω", "Ohm"), 0.0052, 0.0028, 0.004, (x, -0.0045, z),
                    p["red"] if col == "red" else p["black"], axis="Y", verts=28, parent=front)
        tag(ring, f"Jack {nm}")
        cyl(prefix + "lubang_" + nm.replace("Ω", "Ohm"), 0.0029, 0.003, (x, -0.003, z), p["black"], axis="Y",
            verts=20, parent=front)
        text(prefix + "teks_jack_" + nm.replace("Ω", "Ohm"), nm, 0.0042, (x, -0.0037, z + 0.0095), p["label"], parent=front)
    text(prefix + "teks_merk", "DIGITAL MULTIMETER", 0.0042, (0, -0.0037, 0.169), mat("teks_kuning", "#F2B705"),
         parent=front)

    # --- isi dalam ---
    pcb = box(prefix + "pcb", (0.074, 0.002, 0.16), (0, -0.006, 0.09), p["pcb"], parent=root)
    tag(pcb, "Papan rangkaian (PCB)")
    box(prefix + "ic_utama", (0.016, 0.003, 0.016), (0.0, -0.0085, 0.145), p["black"], parent=root)
    for i in range(5):
        box(prefix + f"resistor_{i}", (0.006, 0.0025, 0.002), (-0.025 + i * 0.012, -0.0085, 0.118), mat("resistor_badan", "#D8C49A"), parent=root)
    fuse = empty(prefix + "sekring_grup", (0, -0.009, 0.04), root)
    for i, x in enumerate((-0.022, 0.022)):
        f = cyl(prefix + f"sekring_{i}", 0.003, 0.022, (x, 0, 0), mat("kaca", "#DDE6EE", rough=0.05, alpha=0.5), axis="X", parent=fuse)
        cyl(prefix + f"sekring_kawat_{i}", 0.0004, 0.022, (x, 0, 0), p["steel"], axis="X", parent=fuse)
        for e in (-1, 1):
            cyl(prefix + f"sekring_tutup_{i}_{e}", 0.0032, 0.004, (x + e * 0.009, 0, 0), p["steel"], axis="X", parent=fuse)
        if i == 0:
            tag(f, "Sekring pelindung (mA & 10A)")
    batt = empty(prefix + "baterai", (0, 0.008, 0.06), root)
    tag(box(prefix + "baterai_badan", (0.026, 0.017, 0.048), (0, 0, 0), mat("baterai", "#2D6CDF", rough=0.4),
            bevel=0.002, parent=batt), "Baterai 9 V")
    for x in (-0.006, 0.006):
        cyl(prefix + f"baterai_kutub_{x}", 0.003, 0.004, (x, 0, 0.026), p["steel"], parent=batt)

    # --- probe & kabel ---
    for nm, x, m in (("red", 0.03, p["red"]), ("black", 0.01, p["black"])):
        plug = empty(prefix + "plug_" + nm, (x, -0.02, 0.022), root)
        tag(plug, "Steker probe " + ("merah (+)" if nm == "red" else "hitam (COM)"))
        cyl(prefix + f"plug_{nm}_badan", 0.0048, 0.016, (0, -0.009, 0), m, axis="Y", verts=24, bevel=0.001, parent=plug)
        cyl(prefix + f"plug_{nm}_ekor", 0.0032, 0.01, (0, -0.02, 0), m, axis="Y", verts=20, parent=plug)
        side = 1 if nm == "red" else -1
        wire(prefix + f"kabel_{nm}", [(0, -0.025, 0), (0, -0.04, -0.008), (side * 0.025, -0.06, -0.0155),
                                     (side * 0.05, -0.07, -0.0165)], 0.0018, m, parent=plug)
        probe = empty(prefix + f"probe_{nm}", (side * 0.05, -0.07, -0.0165), plug,
                      rot=(0, 0, math.radians(-30 if side == 1 else 210)))
        cyl(prefix + f"probe_{nm}_gagang", 0.0045, 0.07, (0.035, 0, 0), m, axis="X", verts=24, bevel=0.001, parent=probe)
        cyl(prefix + f"probe_{nm}_pelindung", 0.0065, 0.003, (0.072, 0, 0), m, axis="X", verts=24, parent=probe)
        cyl(prefix + f"probe_{nm}_ujung", 0.0011, 0.03, (0.088, 0, 0), p["steel"], axis="X", verts=12, parent=probe)

    return root


def animate(prefix=""):
    import bpy
    o = bpy.data.objects
    sel = o[prefix + "selector"]
    keys = [(1, {"rotation_euler": (0, 0, 0)})]
    f = 1
    for _, ang in SELECTOR[1:]:
        f += 14
        keys.append((f, {"rotation_euler": (0, math.radians(ang), 0)}))
        f += 8
        keys.append((f, {"rotation_euler": (0, math.radians(ang), 0)}))
    keys.append((f + 14, {"rotation_euler": (0, 0, 0)}))
    clip("selektor_putar", sel, keys)

    # exploded: panel muka maju, rumah mundur, baterai naik, sekring maju
    move_clip("exploded", o[prefix + "panel_muka"], (0, -0.07, 0), 1, 30, hold=40)
    move_clip("exploded", o[prefix + "housing_belakang"], (0, 0.06, 0), 1, 30, hold=40)
    move_clip("exploded", o[prefix + "baterai"], (0, 0.03, 0.15), 1, 36, hold=40)
    move_clip("exploded", o[prefix + "sekring_grup"], (0, -0.035, -0.035), 1, 36, hold=40)
    for nm in ("red", "black"):
        move_clip("exploded", o[prefix + "plug_" + nm], (0, -0.09, 0), 1, 30, hold=40)
