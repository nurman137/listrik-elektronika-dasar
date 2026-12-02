# Rancangan Web Pembelajaran — MS014 Listrik dan Elektronika Dasar

> Dokumen rancangan (belum ada kode). Acuan: RPS MS014, D3 Teknik Mesin, Politeknik Negeri Batam.
> Pendekatan: **Opsi A — web statis** (HTML/CSS/JS, di-hosting GitHub Pages) dengan **aset 3D dari Blender** dan **animasi bergerak**.

---

## 0. Ringkasan Konsep

**Nama kerja:** *Lab Listrik Virtual — Listrik & Elektronika Dasar untuk Teknik Mesin*

**Tiga prinsip desain**

1. **Lihat → Coba → Uji.** Setiap pertemuan: lihat (materi + animasi 3D), coba (simulasi interaktif), uji (kuis/worksheet).
2. **Pengganti lab yang terbatas.** Objek nyata (multimeter, MCB, kontaktor, motor) dibuat 3D di Blender sehingga bisa diputar, dibongkar (*exploded view*), dan dianimasikan.
3. **Konteks mesin.** Setiap topik dikaitkan dengan peralatan Teknik Mesin: kompresor, pompa, conveyor, mesin bubut, *bench grinder*.

---

## 1. Arsitektur Teknis (garis besar)

| Lapisan | Pilihan | Keterangan |
|---|---|---|
| Hosting | GitHub Pages | Gratis, langsung dari repo ini |
| Halaman | HTML statis (bisa dengan generator statis sederhana) | Satu template untuk 16 modul |
| Viewer 3D sederhana | Three.js (penampil buatan sendiri, `viewer3d.js`) | Putar/zoom model, putar klip animasi, label bagian, tembus pandang. AR (`<model-viewer>`) dipertimbangkan di tahap 3 |
| Simulasi 3D interaktif | Three.js | Untuk yang butuh logika: tombol START menggerakkan kontaktor, motor berputar, dsb. |
| Simulasi 2D | SVG + JavaScript | Rangkaian, grafik sinus, diagram kontrol (ringan, jelas untuk diagram) |
| Video animasi | MP4/WebM hasil render Blender | Animasi berat (medan putar, aliran elektron) + cadangan untuk HP lemah |
| Kuis | JSON per pertemuan, dinilai di browser | Opsional: tombol "kirim ke Google Form" untuk rekap nilai |
| Progres belajar | `localStorage` browser | Tanpa login; tersimpan di perangkat mahasiswa |

### Alur aset Blender → Web

```
Blender (.blend)
  ├─► Ekspor glTF Binary (.glb) + kompresi Draco/Meshopt  → model interaktif & model-viewer
  │     └─ klip animasi (Actions/NLA) ikut terekspor, diberi nama jelas
  ├─► Render animasi → MP4/WebM (720p, loop pendek 5–15 detik) → video penjelas
  └─► Render still → PNG/WebP → poster/thumbnail & gambar materi
```

---

## 2. Sitemap

```
/                                   Beranda
├── /peta-belajar/                  Peta Belajar (16 pertemuan, progres per CPMK)
├── /modul/                         Daftar Modul
│   ├── /modul/01-k3-kelistrikan/
│   ├── /modul/02-hukum-ohm/
│   ├── /modul/03-seri-paralel/
│   ├── /modul/04-alat-ukur/
│   ├── /modul/05-listrik-ac/
│   ├── /modul/06-instalasi-lampu/
│   ├── /modul/07-elektronika-dasar/
│   ├── /modul/08-uts/              (kisi-kisi & latihan UTS)
│   ├── /modul/09-elektromagnetisme/   (usulan isi — lihat catatan)
│   ├── /modul/10-motor-1-fasa/
│   ├── /modul/11-motor-3-fasa/
│   ├── /modul/12-komponen-kontrol/
│   ├── /modul/13-dol-starter/
│   ├── /modul/14-sequence-interlock/
│   ├── /modul/15-troubleshooting-pbl/
│   └── /modul/16-uas/              (kisi-kisi & latihan UAS)
├── /lab/                           Lab Virtual (indeks semua simulator)
│   ├── /lab/ohm/
│   ├── /lab/rangkaian/
│   ├── /lab/multimeter/
│   ├── /lab/osiloskop-ac/
│   ├── /lab/wiring-lampu/
│   ├── /lab/resistor/
│   ├── /lab/motor-3d/
│   ├── /lab/terminal-box/
│   ├── /lab/dol/
│   ├── /lab/forward-reverse/
│   └── /lab/troubleshoot/
├── /galeri-3d/                     Galeri komponen 3D (semua model, bisa AR)
├── /latihan/                       Bank Soal (per topik, UTS, UAS)
├── /pbl/                           Project Based Learning
│   ├── panduan, rubrik, jadwal
│   └── /pbl/galeri/                Hasil modul kelompok
├── /k3/                            K3 Corner
├── /glosarium/                     Istilah & simbol listrik
└── /tentang/                       Tentang mata kuliah, RPS, dosen, pustaka
```

---

## 3. Isi Halaman Umum

### 3.1 Beranda `/`
- **Hero 3D**: animasi loop motor induksi 3 fasa yang perlahan *exploded* (rumah motor terbuka → stator → rotor berputar) lalu menutup kembali.
- Judul, kode MK, dosen pengampu, tombol **"Mulai Belajar"** → Peta Belajar.
- Kartu cepat: *Modul minggu ini*, *Lab Virtual*, *K3 Corner*, *PBL*.
- Strip "Listrik di Teknik Mesin": ikon kompresor, pompa, conveyor, mesin bubut.

### 3.2 Peta Belajar `/peta-belajar/`
- Garis waktu 16 pertemuan (UTS & UAS ditandai).
- Status tiap modul: belum / sedang / selesai (dari `localStorage`, dicentang setelah kuis lulus).
- Indikator 5 CPMK (bar progres), dengan pemetaan:

| CPMK | Pertemuan |
|---|---|
| 1. Konsep dasar & K3 | 1, 2, 5 |
| 2. Rangkaian DC/AC & pengukuran | 2, 3, 4, 5 |
| 3. Komponen & instalasi sederhana | 6, 7 |
| 4. Motor 1/3 fasa & DOL | 9, 10, 11, 13 |
| 5. Kontrol, sequence, troubleshooting | 12, 13, 14, 15 |

### 3.3 Template Halaman Modul (dipakai pertemuan 1–7, 9–15)

| Blok | Isi |
|---|---|
| **Header** | Nomor & judul pertemuan, CPMK terkait, estimasi waktu, ikon K3 bila ada risiko |
| **Tujuan** | Indikator pencapaian (diambil dari RPS) |
| **Pemantik** | Pertanyaan/foto kasus nyata di mesin (mis. "Kenapa kompresor ini tidak mau start?") |
| **Materi** | Teks ringkas per sub-pokok bahasan, gambar render Blender, rumus |
| **Animasi 3D** | Viewer 3D dengan tombol klip animasi + label hotspot |
| **Video** | 1–2 video kurasi YouTube + video render Blender |
| **Simulasi** | Tautan/sematan dari Lab Virtual |
| **Contoh Soal** | Langkah demi langkah, bisa dibuka bertahap ("Tampilkan langkah berikutnya") |
| **Di Mana Dipakai?** | Kaitan ke peralatan Teknik Mesin |
| **Kuis Cepat** | 5–10 soal, umpan balik & pembahasan langsung, angka acak untuk soal hitungan |
| **Worksheet** | PDF unduh + pertanyaan analisis video (bagian dari tugas 20%) |
| **Ringkasan & Navigasi** | Poin kunci, ← sebelumnya / berikutnya → |

### 3.4 Lab Virtual `/lab/`
Kartu simulator dengan thumbnail, tingkat kesulitan, dan modul terkait. Tiap simulator punya: petunjuk singkat, area simulasi (layar penuh), panel nilai/pengukuran, tombol *reset*, dan "Tantangan" (tugas kecil).

### 3.5 Galeri 3D `/galeri-3d/`
Semua model Blender dalam grid. Klik → viewer besar: putar, zoom, *exploded view*, label bagian, tombol **AR** (lihat di meja lewat kamera HP).

### 3.6 Bank Soal `/latihan/`
Filter per topik / CPMK / tingkat. Mode latihan (pembahasan langsung) dan mode simulasi ujian (waktu, skor di akhir). Kisi-kisi UTS (pertemuan 1–7) dan UAS (9–15).

### 3.7 PBL `/pbl/`
Panduan penyusunan modul kelompok, pilihan tema, jadwal & tenggat, rubrik PBL & rubrik presentasi (25% nilai), templat modul, dan **Galeri PBL** untuk hasil kelompok terbaik.

### 3.8 K3 Corner `/k3/`
Selalu ada di menu. Isi: 10 aturan emas, prosedur LOTO (*Lock Out Tag Out*), efek arus pada tubuh (tabel mA), P3K sengatan listrik, kode warna kabel (PUIL), simbol bahaya. Animasi 3D: arus bocor ke bodi motor → mengalir lewat PE → MCB/ELCB trip.

### 3.9 Glosarium `/glosarium/`
Istilah A–Z (Indonesia–Inggris), simbol IEC (sakelar, kontak NO/NC, kumparan kontaktor, TOR, motor), dengan pencarian.

### 3.10 Tentang `/tentang/`
Deskripsi MK, CPMK, komponen penilaian, pustaka, dosen pengampu, unduh RPS.

---

## 4. Isi per Pertemuan

Keterangan kolom aset: **[3D]** model .glb interaktif, **[Anim]** klip animasi di dalam .glb, **[Vid]** video render Blender, **[Sim]** simulasi interaktif.

### Pertemuan 1 — Pendahuluan dan K3 Kelistrikan (CPMK 1)
- **Materi:** kontrak kuliah; peran listrik di mesin & mekatronik; bahaya listrik (sengatan, busur api, kebakaran); proteksi; grounding; pengenalan PUIL.
- **Aset:**
  - [3D] Ruang bengkel mini (meja kerja, panel, mesin bor, kabel).
  - [Anim] `bahaya_highlight` — objek berbahaya berkedip merah satu per satu.
  - [Vid] Arus bocor ke bodi mesin: tanpa grounding (arus lewat tubuh) vs dengan grounding (MCB trip).
  - [Sim] **"Temukan Bahayanya"** — klik 8 sumber bahaya di bengkel 3D.
- **Di mana dipakai:** keselamatan saat merawat mesin bubut/frais.
- **Kuis:** identifikasi bahaya, fungsi grounding, aturan dasar PUIL.

### Pertemuan 2 — Besaran Dasar Listrik dan Hukum Ohm (CPMK 1, 2)
- **Materi:** tegangan, arus, resistansi, daya, energi; Hukum Ohm; contoh sistem sederhana.
- **Aset:**
  - [Vid] Analogi air: tangki (tegangan), debit (arus), pipa menyempit (resistansi) — berdampingan dengan rangkaian listrik.
  - [3D] Baterai + kabel + lampu; [Anim] `aliran_elektron` — partikel bergerak di kabel, kecepatan sesuai arus.
  - [Sim] **Lab Ohm** — slider V dan R → I, P, nyala lampu berubah; segitiga Ohm interaktif.
- **Di mana dipakai:** elemen pemanas, solenoid valve, menghitung energi motor per bulan (kWh → rupiah).
- **Kuis:** hitungan V/I/R/P dengan angka acak.

### Pertemuan 3 — Rangkaian Seri, Paralel, dan Kombinasi (CPMK 2)
- **Materi:** seri, paralel, kombinasi, resistansi ekuivalen, pembagi tegangan & arus.
- **Aset:**
  - [Anim] Tiga lampu seri vs paralel; satu lampu dicabut → efeknya terlihat.
  - [Sim] **Lab Rangkaian** — susun resistor/lampu seri/paralel, nilai tegangan & arus muncul di tiap titik, sakelar bisa diputus.
- **Di mana dipakai:** lampu indikator panel, heater paralel pada mesin moulding.
- **Kuis:** Req, pembagi tegangan, analisis lampu mana paling terang.

### Pertemuan 4 — Alat Ukur Listrik (CPMK 2)
- **Materi:** bagian multimeter; mengukur V, A, Ω, continuity; kesalahan umum; keselamatan.
- **Aset:**
  - [3D] **Multimeter digital** detail (selektor, jack COM/VΩ/mA/10A, layar).
  - [Anim] `selektor_putar`, `probe_colok`, `exploded` (lihat sekring internal).
  - [3D] Tang ampere (clamp meter) + [Anim] rahang membuka & menjepit kabel.
  - [Sim] **Multimeter Virtual** — pilih posisi selektor, colok probe ke titik rangkaian. Salah posisi (mengukur tegangan di mode arus) → animasi sekring putus + peringatan.
- **Di mana dipakai:** memeriksa kumparan motor, kontinuitas kabel mesin.
- **Kuis:** membaca hasil ukur, memilih mode & jack yang benar.

### Pertemuan 5 — Listrik AC dan Instalasi Tegangan Rendah (CPMK 1, 2)
- **Materi:** konsep AC (frekuensi, Vpeak, Vrms); L, N, PE; MCB, fuse, kabel; instalasi tegangan rendah.
- **Aset:**
  - [Vid] Generator sederhana: kumparan berputar dalam magnet → gelombang sinus tergambar.
  - [3D] **MCB** + [Anim] `exploded` & `trip` (bimetal melengkung untuk beban lebih; kumparan magnetik untuk hubung singkat).
  - [3D] Panel distribusi rumah/bengkel (kWh meter, MCB, ELCB/RCBO, rel N & PE).
  - [Sim] **Osiloskop AC** — ubah frekuensi & amplitudo, tampil Vrms.
- **Di mana dipakai:** panel listrik bengkel, pemilihan ukuran MCB untuk mesin.
- **Kuis:** Vrms, fungsi MCB vs fuse vs ELCB, identifikasi warna kabel.

### Pertemuan 6 — Instalasi Lampu dan Sakelar (CPMK 3)
- **Materi:** simbol instalasi; lampu & sakelar (tunggal, seri, tukar); wiring diagram; proteksi & keselamatan.
- **Aset:**
  - [3D] Sakelar tunggal, sakelar tukar, fitting lampu, kotak sambung (T-dos) + [Anim] mekanisme kontak sakelar.
  - [3D] Ruangan dengan instalasi dalam dinding (dinding transparan) + [Anim] lampu menyala mengikuti sakelar.
  - [Sim] **Wiring Lampu** — tarik kabel dari MCB → sakelar → lampu; validasi otomatis (sakelar harus memutus **fasa**, bukan netral).
- **Di mana dipakai:** lampu kerja mesin, lampu tangga bengkel (sakelar tukar).
- **Kuis:** membaca diagram, mencari kesalahan wiring.

### Pertemuan 7 — Komponen Elektronika Dasar (CPMK 3)
- **Materi:** resistor; diode & LED; transistor sebagai saklar; relay dan aplikasinya.
- **Aset:**
  - [3D] Resistor, diode, LED, transistor TO-92, relay (cangkang transparan).
  - [Anim] `relay_tarik` — kumparan menarik armatur, kontak NO menutup.
  - [Sim] **Kode Warna Resistor** (dua arah: warna → nilai, nilai → warna).
  - [Sim] Transistor menggerakkan relay → relay menyalakan motor kecil.
- **Di mana dipakai:** sensor proximity → relay → solenoid pada jig/fixture.
- **Kuis:** kode warna, polaritas diode/LED, fungsi relay.

### Pertemuan 8 — UTS
Halaman kisi-kisi (pertemuan 1–7), latihan soal mode ujian, aturan ujian. Tanpa aset 3D baru.

### Pertemuan 9 — Kemagnetan, Elektromagnetisme & Pengantar Motor Listrik *(disetujui)*
> Di RPS, baris pertemuan 9 hanya berisi "5%". Usulan ini menjembatani komponen (P7) ke motor (P10).
- **Materi:** magnet & medan magnet; elektromagnet; gaya pada penghantar berarus (kaidah tangan kiri); induksi (kaidah tangan kanan); bagian umum motor listrik (stator, rotor, bearing, kipas); membaca nameplate secara umum.
- **Aset:**
  - [Vid] Garis gaya magnet, kumparan berarus menjadi magnet.
  - [3D] Motor DC sederhana + [Anim] `putar` (komutator membalik arus).
  - [3D] Motor listrik umum + [Anim] `exploded` (rumah, stator, rotor, bearing, kipas, terminal box).
- **Di mana dipakai:** hampir semua penggerak mesin.
- **Kuis:** kaidah tangan kiri/kanan, nama bagian motor.

### Pertemuan 10 — Motor Listrik 1 Fasa dan Aplikasinya (CPMK 4)
- **Materi:** starting motor 1 fasa; kapasitor start/run; arah putaran; aplikasi pada pompa, fan, kompresor.
- **Aset:**
  - [3D] Motor kapasitor 1 fasa + [Anim] `exploded`, `saklar_sentrifugal` (melepas kumparan bantu saat putaran naik).
  - [Vid] Mengapa 1 fasa tidak bisa start sendiri, dan bagaimana kapasitor membuat medan putar.
  - [Sim] Tukar sambungan kumparan bantu → arah putaran rotor 3D berbalik.
  - [3D] Pompa air & kompresor kecil (aplikasi).
- **Kuis:** fungsi kapasitor, cara membalik putaran, studi kasus "motor dengung tapi tidak berputar".

### Pertemuan 11 — Motor Induksi 3 Fasa (CPMK 4)
- **Materi:** prinsip medan putar; terminal motor; hubungan star-delta; arah putaran.
- **Aset:**
  - [Vid] **Medan putar**: tiga gelombang sinus 120° → vektor medan berputar → rotor sangkar mengikuti (slip).
  - [3D] Motor induksi 3 fasa + [Anim] `exploded`, `rotor_putar`.
  - [3D] **Terminal box** (U1 V1 W1 / W2 U2 V2) + [Anim] `jumper_star`, `jumper_delta`.
  - [Sim] **Terminal Box** — pasang plat jumper sendiri, sistem mengecek star/delta; tukar 2 fasa → arah putaran berbalik.
  - [3D] Nameplate motor (tekstur realistis) + latihan membaca (kW, V Δ/Y, A, rpm, cos φ, IP).
- **Di mana dipakai:** conveyor, mesin bubut, pompa industri.
- **Kuis:** star vs delta, interpretasi nameplate, menghitung slip.

### Pertemuan 12 — Komponen Kontrol Motor (CPMK 5)
- **Materi:** MCB; push button; magnetic contactor; thermal overload relay (TOR); kontak bantu & self-holding.
- **Aset:**
  - [3D] Push button (NO hijau, NC merah, emergency stop jamur) + [Anim] `tekan`.
  - [3D] **Magnetic contactor** + [Anim] `exploded`, `coil_on` (kumparan menarik, kontak utama & bantu berpindah).
  - [3D] **TOR** + [Anim] `trip` (bimetal melengkung, kontak 95–96 membuka), `reset`.
  - [Sim] **Self-holding** — tekan START → kontaktor 3D menarik dan tetap tertahan; tekan STOP → lepas. Diagram kontrol 2D menyala sinkron dengan model 3D.
- **Kuis:** simbol & nomor terminal (A1-A2, 13-14, 95-96), urutan kerja self-holding.

### Pertemuan 13 — Direct-On-Line (DOL) Starter (CPMK 4, 5)
- **Materi:** power circuit DOL; control circuit DOL; urutan start-stop; fungsi overload & proteksi.
- **Aset:**
  - [3D] **Panel DOL lengkap**: MCB 3 fasa, kontaktor, TOR, push button, lampu indikator, motor.
  - [Anim] `start` (kontaktor menarik, lampu hijau, motor berputar), `stop`, `overload_trip` (TOR trip, lampu merah, motor berhenti).
  - [Sim] **Simulator DOL** — layar terbagi: panel 3D | power & control circuit 2D. Jalur arus aktif menyala. Tombol START, STOP, "Beri beban lebih".
- **Di mana dipakai:** starter pompa, kompresor, mesin bubut.
- **Kuis:** urutan kerja, fungsi tiap komponen, membaca wiring diagram.

### Pertemuan 14 — Sequence dan Interlocking (CPMK 5)
- **Materi:** konsep sequence; electrical interlocking; forward-reverse; sequence dua motor.
- **Aset:**
  - [3D] Conveyor dengan motor + [Anim] `maju`, `mundur`.
  - [Sim] **Forward-Reverse** — dua kontaktor dengan interlock. Mode "Matikan interlock" → tekan F & R bersamaan → animasi percikan hubung singkat & MCB trip (tujuan edukasi).
  - [Sim] **Sequence 2 motor** — conveyor (M2) hanya bisa jalan setelah pompa/hopper (M1) jalan.
- **Di mana dipakai:** conveyor, hoist/crane, mesin dengan pelumasan wajib sebelum spindel.
- **Kuis:** logika interlock, susun urutan sequence, cari kesalahan diagram.

### Pertemuan 15 — Troubleshooting dan PBL (CPMK 5)
- **Materi:** fault finding sistematis (gejala → hipotesis → ukur → perbaiki → uji); analisis gangguan dari wiring diagram; studi kasus; presentasi PBL.
- **Aset:**
  - [Sim] **Mode Teknisi** — sistem memasang gangguan acak pada panel DOL/forward-reverse (kabel lepas, kontak bantu rusak, kumparan putus, TOR trip, sekring putus). Mahasiswa memakai **multimeter virtual** (dari P4) untuk mengukur, lalu memilih diagnosis. Skor: ketepatan diagnosis & jumlah langkah.
  - [Vid] Contoh alur troubleshooting dari awal sampai akhir.
- **PBL:** tautan ke halaman PBL dan galeri.
- **Kuis:** studi kasus gejala → penyebab.

### Pertemuan 16 — UAS
Kisi-kisi (pertemuan 9–15), latihan mode ujian, tantangan Mode Teknisi tingkat sulit.

---

## 5. Daftar Aset Blender

Prioritas: **P1** = tahap 1 (MVP), **P2** = tahap 2, **P3** = tahap 3.

| # | Model | Klip animasi | Dipakai di | Prioritas |
|---|---|---|---|---|
| 1 | Multimeter digital | selektor_putar, probe_colok, exploded | P4, P15, Lab | P1 |
| 2 | Magnetic contactor | coil_on, coil_off, exploded | P12–P15 | P1 |
| 3 | Thermal overload relay | trip, reset, exploded | P12–P15 | P1 |
| 4 | Push button set (start/stop/e-stop) | tekan, lepas | P12–P15 | P1 |
| 5 | MCB 1P & 3P | trip, reset, exploded | P5, P13 | P1 |
| 6 | Motor induksi 3 fasa | rotor_putar, exploded | Beranda, P11, P13 | P1 |
| 7 | Panel DOL (rakitan #2–#6 + lampu) | start, stop, overload_trip | P13, P15 | P1 |
| 8 | Baterai–kabel–lampu | aliran_elektron | P2 | P2 |
| 9 | Clamp meter | rahang_buka, jepit | P4 | P2 |
| 10 | Panel distribusi + ELCB | arus_bocor_trip | P1, P5, K3 | P2 |
| 11 | Sakelar tunggal/tukar, fitting, T-dos | kontak_pindah | P6 | P2 |
| 12 | Terminal box motor 3 fasa | jumper_star, jumper_delta | P11 | P2 |
| 13 | Motor kapasitor 1 fasa | exploded, saklar_sentrifugal | P10 | P2 |
| 14 | Relay 5V/24V | relay_tarik | P7 | P2 |
| 15 | Komponen elektronika (R, D, LED, transistor) | — (statis) | P7 | P2 |
| 16 | Conveyor | maju, mundur | P14 | P2 |
| 17 | Bengkel mini (K3) | bahaya_highlight | P1 | P3 |
| 18 | Motor DC sederhana | putar | P9 | P3 |
| 19 | Pompa air & kompresor | putar | P10 | P3 |

**Video render Blender:** analogi air (P2), generator AC (P5), arus bocor & grounding (P1/K3), medan putar 3 fasa (P11), prinsip motor 1 fasa (P10), garis gaya magnet (P9).

---

## 6. Panduan Produksi Blender

| Aspek | Standar |
|---|---|
| Satuan & skala | Meter, ukuran nyata (kontaktor ±45×80×85 mm) |
| Orientasi | +Y up saat ekspor glTF (otomatis dari Blender) |
| Poligon | Komponen kecil ≤ 20 rb segitiga; rakitan panel ≤ 100 rb |
| Material | Principled BSDF (PBR) — warna, metalik, kekasaran; hindari node rumit (tidak terekspor) |
| Tekstur | Maks 1024 px (2048 untuk nameplate/label), format WebP/KTX2 |
| Teks & label | Logo merek **tidak** dipakai; buat label generik ("CONTACTOR 9A 230V") |
| Animasi | Satu *Action* per klip, nama konsisten (`coil_on`, `exploded`); 24–30 fps; *loop* bila perlu |
| Origin/pivot | Diletakkan pada sumbu putar (tuas selektor, rotor, armatur) |
| Nama objek | Jelas & unik (`btn_start`, `contact_13_14`) — dipakai kode untuk interaksi & hotspot |
| Ekspor | glTF Binary (.glb), *Apply Modifiers*, kompresi Draco/Meshopt; ukuran target ≤ 2 MB per model |
| Render video | Eevee, 1280×720, 24 fps, MP4 (H.264) + WebM, ≤ 5 MB per video |
| Arsip | File `.blend` sumber disimpan di folder terpisah (`assets-src/`), bukan di folder web |

### Konvensi warna kabel (mengikuti PUIL)
L1 **coklat**, L2 **hitam**, L3 **abu-abu**, N **biru**, PE **hijau-kuning**, kabel kontrol: merah/hitam (konsisten di semua model & diagram).

---

## 7. Gaya Visual & Aksesibilitas

- **Palet:** biru tua (utama), kuning-oranye (aksen/peringatan K3), latar terang; mode gelap opsional.
- **Ikon K3:** segitiga kuning petir muncul di modul berisiko.
- **Tipografi:** sans-serif mudah dibaca; rumus dengan penulisan matematika yang rapi.
- **Mobile-first:** viewer 3D bisa disentuh (putar/zoom); di HP lemah otomatis tampil video/gambar sebagai pengganti 3D.
- **Performa:** model 3D dimuat hanya saat discroll ke layar (*lazy load*) dengan gambar poster lebih dulu.
- **Aksesibilitas:** teks alternatif untuk tiap gambar/animasi, subtitle video, warna tidak menjadi satu-satunya penanda (diberi label teks).

---

## 8. Struktur Folder Repo (rencana)

```
listrik-elektronika-dasar/
├── docs/                 dokumen rancangan (file ini)
├── assets-src/           file .blend sumber (tidak dipublikasikan)
├── site/ (atau root)     web yang dipublikasikan
│   ├── modul/  lab/  galeri-3d/  latihan/  pbl/  k3/ ...
│   ├── assets/models/    .glb
│   ├── assets/video/     .mp4/.webm
│   ├── assets/img/       .webp
│   └── data/             kuis & konten (JSON/Markdown)
└── README.md
```

---

## 9. Tahapan Pengerjaan

| Tahap | Isi | Hasil |
|---|---|---|
| **1 — MVP** | Kerangka web, Beranda, Peta Belajar, template modul, isi teks 16 pertemuan, K3 Corner, aset 3D P1 (#1–#7), simulator: Lab Ohm, Multimeter Virtual, Simulator DOL | Web bisa dipakai di kelas |
| **2** | Aset 3D P2, simulator: Rangkaian, Wiring Lampu, Terminal Box, Forward-Reverse, Self-holding; kuis tiap pertemuan; video render | Semua modul interaktif |
| **3** | Mode Teknisi (troubleshooting), Galeri 3D + AR, Bank Soal mode ujian, Galeri PBL, aset P3 | Lengkap |

---

## 9a. Status Pengerjaan

| Tahap | Status |
|---|---|
| 1 | Selesai – kerangka web, 16 modul, 7 model 3D, Lab Ohm, Multimeter Virtual, Simulator DOL |
| 2 | Selesai – 7 model 3D tambahan (motor 1 fasa, kotak terminal, instalasi lampu, relay, conveyor, tang ampere, komponen elektronika); simulator Seri–Paralel, Osiloskop AC, Wiring Lampu, Kode Warna Resistor, Terminal Box Y/Δ, Forward–Reverse & Sequence; video YouTube terpilih di 14 pertemuan. Panel distribusi + ELCB dan video render Blender ditunda. Halaman PBL dikosongkan atas permintaan dosen |
| 3 | Selesai – Mode Teknisi (10 jenis gangguan, analisis nodal), bank soal + mode ujian berwaktu, permainan K3 “Temukan Bahayanya” dengan model bengkel, model motor DC & pompa air, AR di Galeri 3D (model-viewer). Galeri PBL menunggu halaman PBL diisi dosen |

## 10. Hal yang Perlu Dikonfirmasi

1. ~~**Pertemuan 9**~~ — disetujui: "Kemagnetan, Elektromagnetisme & Pengantar Motor Listrik".
2. ~~**Siapa membuat model Blender**~~ — dibuat oleh Claude melalui skrip Python Blender (`assets-src/blender/`).
3. **Rekap nilai kuis** — cukup di browser, atau dikirim ke Google Form/Sheets?
4. **Bahan yang sudah ada** — slide, soal, video yang ingin dimasukkan.
5. **Nama/identitas web** dan apakah logo kampus boleh dipakai.
