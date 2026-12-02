"""Bangun semua model 3D -> .glb (web), .blend (sumber), .png (poster).

Cara pakai:
  Dengan Blender      : blender -b -P build_all.py -- [nama_model ...] [--no-render]
  Dengan modul bpy    : python build_all.py [nama_model ...] [--no-render]

Nama model: lihat daftar MODELS di bawah
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import lib  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT_GLB = os.path.join(ROOT, "site", "assets", "models")
OUT_IMG = os.path.join(ROOT, "site", "assets", "img", "models")
OUT_BLEND = os.path.join(HERE, "blend")

MODELS = ["multimeter", "kontaktor", "tor", "tombol", "mcb", "motor3f", "panel_dol",
          "motor1f", "terminal_box", "instalasi_lampu", "relay", "conveyor", "tang_ampere", "elektronika",
          "bengkel", "motor_dc", "pompa"]
# arah kamera poster per model (x, y, z)
VIEWS = {"motor3f": (1.0, -1.4, 0.7), "motor1f": (1.0, -1.4, 0.7), "panel_dol": (0.35, -1.6, 0.35), "multimeter": (0.6, -1.6, 0.6),
         "terminal_box": (0.3, -1.0, 1.4), "instalasi_lampu": (0.25, -1.6, 0.35), "conveyor": (0.8, -1.4, 0.9),
         "elektronika": (0.4, -1.2, 1.1), "relay": (0.8, -1.4, 0.7),
         "bengkel": (0.5, -1.4, 0.9), "motor_dc": (0.6, -1.4, 0.9), "pompa": (0.8, -1.4, 0.7)}


def build(name, render=True):
    lib.reset_scene()
    mod = __import__("m_" + name)
    mod.build()
    if hasattr(mod, "animate"):
        mod.animate()
    lib.export(os.path.join(OUT_GLB, name + ".glb"), os.path.join(OUT_BLEND, name + ".blend"))
    if render:
        lib.render_poster(os.path.join(OUT_IMG, name + ".png"), view=VIEWS.get(name, (1.0, -1.6, 0.8)))


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    render = "--no-render" not in argv
    names = [a for a in argv if not a.startswith("--")] or MODELS
    for n in names:
        print(f"=== {n} ===")
        build(n, render)


if __name__ == "__main__":
    main()
