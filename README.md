# Lab Listrik Virtual – MS014 Listrik dan Elektronika Dasar

Web pembelajaran mata kuliah **MS014 Listrik dan Elektronika Dasar** (D3 Teknik Mesin, Politeknik Negeri Batam).
Dosen pengampu: Nur Fitria Pujo.

Web statis (HTML/CSS/JavaScript) dengan model **3D buatan Blender** yang dapat diputar, dibongkar, dan dianimasikan,
serta simulator interaktif sebagai pengganti praktik terbatas. Rancangan lengkap: [`docs/rancangan-web.md`](docs/rancangan-web.md).

## Isi web (tahap 1 + 2 + 3)

| Bagian | Keterangan |
|---|---|
| Beranda | Hero 3D motor induksi berputar, pintasan belajar |
| Peta Belajar | Garis waktu 16 pertemuan + progres 5 CPMK (tersimpan di browser) |
| Modul 1–16 | Tujuan, pemantik, materi, animasi 3D, video YouTube terpilih (dimuat saat diklik), simulasi, contoh soal bertahap, kuis (angka acak + pembahasan), worksheet siap cetak, ringkasan. P8 & P16 = kisi-kisi UTS/UAS + tautan mode ujian |
| Lab Virtual (11) | Hukum Ohm · Rangkaian Seri–Paralel · Osiloskop AC · Multimeter Virtual · Wiring Instalasi Lampu · Kode Warna Resistor · Terminal Box Y/Δ · Simulator DOL · Forward–Reverse & Sequence · **Mode Teknisi** (troubleshooting gangguan acak) · **Temukan Bahayanya** (K3 di bengkel 3D) |
| Latihan | Bank soal ± 127 soal (kuis modul + bank tambahan), latihan per pertemuan, **mode ujian berwaktu** UTS/UAS dengan rekap per pertemuan, pembahasan, cetak hasil, riwayat |
| Galeri 3D (17 model) | multimeter, tang ampere, MCB, instalasi lampu, komponen elektronika, relay, kontaktor, TOR, stasiun tombol, motor 3 fasa, motor 1 fasa, pompa air, motor DC, kotak terminal, panel DOL, conveyor, bengkel K3 — dengan tombol **📱 Lihat di AR** (Android/iPhone) |
| Lainnya | K3 Corner, PBL (dikosongkan – diisi dosen setelah sesi), Glosarium, Tentang |

Mode Teknisi dapat memaksa gangguan tertentu untuk demonstrasi di kelas, misalnya `lab/troubleshoot/?gangguan=k13`
(kode: `f2`, `stop`, `start`, `tor`, `coil`, `nkoil`, `k13`, `q1`, `kmain`, `kabelW`).

Video YouTube dipilih dari hasil pencarian dan sudah dicek ketersediaannya (dapat di-embed). Isi video tetap perlu
ditinjau dosen; ganti di `data-modul.js` (field `video`, kunci `yt` = ID video) bila ada yang kurang sesuai.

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
  assets/vendor/model-viewer/  @google/model-viewer 4.4 (Apache-2.0) – hanya dimuat untuk AR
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

Semua teks pertemuan ada di `site/assets/js/data-modul.js` (tujuan, materi, contoh soal, kuis, worksheet, video). Bila judul/slug modul diubah, buat ulang halaman cangkangnya:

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
