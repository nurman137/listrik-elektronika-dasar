# Lab Listrik Virtual – MS014 Listrik dan Elektronika Dasar

Web pembelajaran mata kuliah **MS014 Listrik dan Elektronika Dasar** (D3 Teknik Mesin, Politeknik Negeri Batam).
Dosen pengampu: Nur Fitria Pujo.

Web statis (HTML/CSS/JavaScript) dengan model **3D buatan Blender** yang dapat diputar, dibongkar, dan dianimasikan,
serta simulator interaktif sebagai pengganti praktik terbatas. Rancangan lengkap: [`docs/rancangan-web.md`](docs/rancangan-web.md).

## Isi tahap 1

| Bagian | Keterangan |
|---|---|
| Beranda | Hero 3D motor induksi berputar, pintasan belajar |
| Peta Belajar | Garis waktu 16 pertemuan + progres 5 CPMK (tersimpan di browser) |
| Modul 1–16 | Tujuan, pemantik, materi, animasi 3D, video, simulasi, contoh soal bertahap, “di mana dipakai”, kuis (angka acak + pembahasan), worksheet siap cetak, ringkasan. P8 & P16 = kisi-kisi UTS/UAS |
| Lab Virtual | **Lab Hukum Ohm**, **Multimeter Virtual** (3D, LCD hidup, sekring bisa putus), **Simulator DOL** (panel 3D, diagram daya & kontrol menyala, self-holding, overload/reset TOR, log urutan kerja) |
| Galeri 3D | 7 model: multimeter, MCB, kontaktor, TOR, stasiun tombol, motor 3 fasa, panel DOL |
| Lainnya | K3 Corner, PBL (panduan & rubrik draf), Latihan (paket UTS/UAS), Glosarium, Tentang |

## Struktur folder

```
site/                      web yang diterbitkan (GitHub Pages)
  index.html, modul/, lab/, galeri-3d/, k3/, ...
  assets/css/style.css
  assets/js/               site.js (tata letak & progres), data-modul.js (ISI 16 PERTEMUAN),
                           modul-page.js, kuis.js, viewer3d.js, sim-*.js
  assets/models/*.glb      model 3D hasil ekspor Blender
  assets/img/models/*.png  gambar poster hasil render Blender
  assets/vendor/three/     Three.js r187 (MIT)
assets-src/blender/        skrip Python pembuat model (sumber) + blend/*.blend
tools/                     skrip bantu (membuat halaman modul)
docs/                      dokumen rancangan
```

## Menjalankan di komputer sendiri

Web harus dibuka lewat server lokal (bukan klik dua kali file), karena memakai modul JavaScript:

```bash
cd site && python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Mengubah isi materi

Semua teks pertemuan ada di `site/assets/js/data-modul.js` (tujuan, materi, contoh soal, kuis, worksheet, video).
Untuk video, ganti tautan pencarian dengan video pilihan dosen. Bila judul/slug modul diubah, buat ulang halaman cangkangnya:

```bash
node tools/buat-halaman-modul.mjs
```

## Model 3D (Blender)

Setiap model dibuat oleh skrip di `assets-src/blender/m_*.py` (pustaka bersama `lib.py`).
File `.blend` hasilnya ada di `assets-src/blender/blend/` (disimpan dengan Blender 5.3; untuk Blender versi lebih lama, jalankan ulang skripnya – skrip kompatibel dengan Blender 4.2+).

Membangun ulang semua model (.glb + .blend + poster .png):

```bash
cd assets-src/blender
blender -b -P build_all.py
```

Hanya model tertentu, tanpa render poster:

```bash
blender -b -P build_all.py -- kontaktor tor --no-render
```

Konvensi: satuan meter, Z ke atas, sisi depan menghadap −Y; setiap klip animasi adalah NLA track bernama sama
(`exploded`, `coil_on`, `trip`, ...); properti kustom `label` ditampilkan sebagai label di web, `shell` dipakai mode tembus pandang.

## Menerbitkan ke GitHub Pages

Workflow `.github/workflows/pages.yml` menerbitkan folder `site/` setiap ada push ke `main`.
Aktifkan sekali di **Settings → Pages → Source: GitHub Actions**.
