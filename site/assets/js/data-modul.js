// Isi 16 pertemuan MS014 Listrik dan Elektronika Dasar (sesuai RPS).
// Setiap modul dirender oleh modul-page.js dengan template yang sama.
//
// Struktur:
//  no, slug, judul, cpmk[], jenis ("modul" | "ujian"), ringkas, gambar (poster),
//  tujuan[], pemantik, materi[{judul, html}], model[{src, poster, judul, ket, view}],
//  video[{judul, cari, ket}], lab[{href, judul, ket}], contoh[{soal, langkah[], jawab}],
//  dipakai[{alat, ket}], kuis[ {q, opsi[], benar, bahas} | {gen: () => {...}} ],
//  worksheet[], ringkasan[]

const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];
const f = (x, d = 2) => Number(x).toLocaleString("id-ID", { maximumFractionDigits: d });

/** Membuat opsi angka: jawaban benar + pengecoh unik */
function opsiAngka(benar, pengecoh, satuan = "", d = 2) {
  const teks = [benar, ...pengecoh].map((x) => `${f(x, d)}${satuan ? " " + satuan : ""}`);
  const unik = [...new Set(teks)];
  while (unik.length < 4) unik.push(`${f(benar * (unik.length + 1.5), d)}${satuan ? " " + satuan : ""}`);
  return unik.slice(0, 4);
}

const M = (src, judul, ket, view) => ({ src: `assets/models/${src}.glb`, poster: `assets/img/models/${src}.png`, judul, ket, view });

export const CPMK = {
  1: "Menjelaskan konsep dasar kelistrikan serta menerapkan prinsip K3 dan keselamatan kerja kelistrikan pada instalasi listrik tegangan rendah.",
  2: "Menjelaskan, menghitung, menganalisis, dan melakukan pengukuran pada rangkaian listrik DC dan AC sederhana menggunakan alat ukur listrik secara benar dan aman.",
  3: "Mengidentifikasi dan menerapkan komponen listrik dan elektronika sederhana serta memahami instalasi listrik sederhana sesuai fungsi dan prosedur kerja.",
  4: "Menjelaskan prinsip kerja dan aplikasi dasar motor listrik 1 fasa dan 3 fasa serta memahami rangkaian Direct-On-Line (DOL).",
  5: "Membaca, menganalisis, dan melakukan troubleshooting sederhana pada rangkaian kontrol dan sequence yang digunakan pada mesin dan peralatan industri.",
};

export const MODUL = [
  // ------------------------------------------------------------------ 1
  {
    no: 1, slug: "01-k3-kelistrikan", judul: "Pendahuluan dan K3 Kelistrikan", cpmk: [1], jenis: "modul",
    ringkas: "Kontrak kuliah, peran listrik pada mesin, bahaya listrik, proteksi, grounding, dan pengenalan PUIL.",
    gambar: "assets/img/models/mcb.png", k3: true,
    tujuan: [
      "Menjelaskan ruang lingkup mata kuliah dan aturan perkuliahan.",
      "Mengidentifikasi bahaya listrik di bengkel/laboratorium.",
      "Menjelaskan prinsip dasar keselamatan kerja kelistrikan: proteksi, pembumian (grounding), dan PUIL.",
    ],
    pemantik: "Seorang operator menyentuh bodi mesin bor duduk yang kabel dayanya terkelupas dan merasa <b>kesetrum</b>, padahal mesinnya masih berputar normal. Mengapa bodi mesin bisa bertegangan? Pengaman apa yang seharusnya mencegah kejadian ini?",
    materi: [
      { judul: "Kontrak kuliah dan peta mata kuliah", html: `
        <p>Mata kuliah ini terdiri dari 16 pertemuan: pertemuan 1–7 membahas dasar kelistrikan, alat ukur, instalasi, dan komponen; pertemuan 8 UTS; pertemuan 9–15 membahas kemagnetan, motor listrik, rangkaian kontrol, DOL, sequence, dan troubleshooting; pertemuan 16 UAS.</p>
        <div class="tabel-gulir"><table><tr><th>Komponen nilai</th><th>Bobot</th></tr>
        <tr><td>Quiz/latihan teori</td><td>10%</td></tr><tr><td>Tugas terapan/worksheet/analisis video</td><td>20%</td></tr>
        <tr><td>PBL/modul kelompok</td><td>25%</td></tr><tr><td>UTS</td><td>20%</td></tr><tr><td>UAS</td><td>25%</td></tr></table></div>` },
      { judul: "Peran listrik pada mesin dan sistem mekatronik", html: `
        <p>Hampir semua mesin modern memadukan sistem mekanik dan listrik. Lulusan Teknik Mesin perlu memahami listrik agar dapat mengoperasikan, merawat, dan memperbaiki mesin dengan aman.</p>
        <ul><li><b>Penggerak:</b> motor listrik pada mesin bubut, conveyor, pompa, kompresor.</li>
        <li><b>Pemanas:</b> elemen pemanas pada mesin injeksi plastik, oven, solder.</li>
        <li><b>Aktuator:</b> solenoid valve pada sistem pneumatik/hidrolik, rem elektromagnetik.</li>
        <li><b>Kontrol &amp; sensor:</b> tombol, kontaktor, relay, sensor proximity, PLC.</li></ul>` },
      { judul: "Bahaya listrik", html: `
        <p>Bahaya listrik meliputi <b>sengatan listrik</b> (kontak langsung dengan bagian bertegangan, atau kontak tidak langsung melalui bodi yang bocor), <b>busur api</b> (<i>arc flash</i>) saat hubung singkat, <b>kebakaran</b> akibat beban lebih atau sambungan longgar, dan <b>cedera sekunder</b> (jatuh dari tangga karena kaget tersengat).</p>
        <p>Yang mencelakakan tubuh adalah <b>arus</b> yang mengalir melewatinya. Besarnya mengikuti Hukum Ohm: <span class="rumus">I = V / R<sub>tubuh</sub></span>. Resistansi tubuh dapat turun hingga sekitar 1.000 Ω saat kulit basah.</p>
        <div class="tabel-gulir"><table><tr><th>Arus AC 50 Hz melalui tubuh (perkiraan)</th><th>Efek umum</th></tr>
        <tr><td>± 1 mA</td><td>Mulai terasa (kesemutan)</td></tr>
        <tr><td>± 5–10 mA</td><td>Nyeri, masih bisa melepaskan pegangan</td></tr>
        <tr><td>± 10–30 mA</td><td>Otot kejang, sulit melepaskan pegangan (<i>let-go</i>), sulit bernapas</td></tr>
        <tr><td>&gt; 30–50 mA</td><td>Risiko fibrilasi (gangguan irama) jantung</td></tr>
        <tr><td>&gt; 100 mA</td><td>Sangat berbahaya, dapat fatal</td></tr></table></div>
        <p class="keterangan-3d">Nilai bersifat perkiraan; efek juga bergantung pada lama kejadian, jalur arus (misalnya tangan ke kaki), dan kondisi tubuh.</p>` },
      { judul: "Proteksi dan pembumian (grounding)", html: `
        <ul><li><b>Isolasi</b> – selubung kabel dan rumah peralatan mencegah sentuhan langsung.</li>
        <li><b>Pembumian (PE)</b> – bodi logam mesin dihubungkan ke tanah melalui kabel hijau-kuning. Bila terjadi kebocoran, arus mengalir ke tanah sehingga pengaman bekerja dan bodi tidak bertegangan berbahaya.</li>
        <li><b>MCB/sekring</b> – memutus rangkaian saat beban lebih dan hubung singkat (melindungi kabel dan peralatan).</li>
        <li><b>ELCB/RCCB (RCD) 30 mA</b> – mendeteksi selisih arus antara fasa dan netral (arus bocor) dan memutus dalam waktu sangat singkat (melindungi <b>manusia</b>).</li>
        <li><b>LOTO</b> (<i>Lock Out Tag Out</i>) – kunci dan beri label pada sumber listrik sebelum perbaikan.</li>
        <li><b>APD</b> – sepatu safety, sarung tangan isolasi sesuai tegangan, kacamata pelindung.</li></ul>` },
      { judul: "Pengenalan PUIL", html: `
        <p><b>PUIL</b> (Persyaratan Umum Instalasi Listrik) adalah standar nasional (SNI) yang mengatur perancangan, pemasangan, dan pemeriksaan instalasi listrik di Indonesia. RPS mata kuliah ini merujuk PUIL 2011; edisi yang lebih baru adalah PUIL 2020 – gunakan edisi yang ditetapkan program studi.</p>
        <p>Contoh ketentuan yang sering dipakai di bengkel – <b>warna kabel</b>:</p>
        <div class="tabel-gulir"><table><tr><th>Penghantar</th><th>Warna</th></tr>
        <tr><td>Fasa L1 / L2 / L3</td><td>Coklat / Hitam / Abu-abu</td></tr>
        <tr><td>Netral (N)</td><td>Biru</td></tr><tr><td>Proteksi/pembumian (PE)</td><td>Hijau-kuning</td></tr></table></div>` },
    ],
    model: [M("mcb", "MCB 1 kutub", "Klik “Trip” untuk melihat bimetal melengkung dan tuas jatuh ke OFF. Aktifkan “Tembus pandang” untuk melihat isi MCB.")],
    video: [
      { yt: "B-MVoPLvLiY", judul: "Fungsi grounding listrik rumah dan bahaya listrik tanpa grounding", kanal: "Pono Kayo Official", ket: "Gambarkan jalur arus bocor tanpa dan dengan grounding." },
      { yt: "7ewdWXLRmV8", judul: "Cara kerja pengaman listrik arus bocor ELCB", kanal: "KHALIF AnG", ket: "Apa yang dibandingkan ELCB sehingga bisa mendeteksi arus bocor?" },
    ],
    lab: [{ href: "lab/k3-bahaya/", judul: "Temukan Bahayanya", ket: "Cari 8 sumber bahaya listrik di bengkel 3D, pelajari akibat dan pencegahannya." }],
    contoh: [{
      soal: "Seseorang menyentuh bodi mesin yang bocor bertegangan 220 V dengan tangan basah (R<sub>tubuh</sub> ≈ 1.000 Ω). Berapa arus yang mengalir dan apakah berbahaya?",
      langkah: ["Gunakan Hukum Ohm: I = V / R.", "I = 220 V / 1.000 Ω = 0,22 A = 220 mA.", "220 mA jauh di atas 30–50 mA (batas risiko fibrilasi jantung).", "ELCB 30 mA akan mendeteksi arus bocor ini dan memutus sumber dalam waktu sangat singkat."],
      jawab: "Arus ± 220 mA – sangat berbahaya. Grounding + ELCB 30 mA wajib.",
    }],
    dipakai: [
      { alat: "Mesin bubut & frais", ket: "Bodi wajib di-grounding; tombol darurat harus mudah dijangkau." },
      { alat: "Bor tangan & gerinda", ket: "Periksa kabel dan steker sebelum dipakai; jangan dipakai di tempat basah." },
      { alat: "Las listrik", ket: "Kabel masa (ground) terpasang baik; hindari berdiri di lantai basah." },
    ],
    kuis: [
      { q: "Apa fungsi utama kabel pembumian (PE) pada bodi mesin?", opsi: ["Mengalirkan arus bocor ke tanah sehingga pengaman bekerja dan bodi tidak bertegangan berbahaya", "Membawa arus beban utama motor", "Menurunkan tegangan jaringan", "Menghemat pemakaian energi listrik"], benar: 0, bahas: "Kabel PE memberi jalur bagi arus bocor ke tanah sehingga pengaman (MCB/ELCB) bekerja." },
      { q: "Menurut PUIL, warna kabel netral (N) adalah…", opsi: ["Biru", "Hijau-kuning", "Coklat", "Hitam"], benar: 0, bahas: "Netral = biru; PE = hijau-kuning; fasa = coklat/hitam/abu-abu." },
      { q: "Pengaman yang dirancang terutama untuk melindungi MANUSIA dari sengatan akibat arus bocor adalah…", opsi: ["ELCB/RCCB 30 mA", "MCB C16", "Kontaktor", "Thermal overload relay"], benar: 0, bahas: "ELCB/RCCB mendeteksi selisih arus L–N (arus bocor) sekecil 30 mA." },
      { q: "Pada kisaran arus berapa otot biasanya mulai kejang sehingga korban sulit melepaskan pegangan?", opsi: ["± 10–30 mA", "± 0,1 mA", "± 1 mA", "± 5 A"], benar: 0, bahas: "Sekitar 10–30 mA terjadi kejang otot (batas let-go)." },
      { q: "Langkah PERTAMA yang benar sebelum memperbaiki bagian listrik mesin adalah…", opsi: ["Matikan sumber, kunci dan beri label (LOTO), lalu pastikan tidak bertegangan", "Langsung membuka panel agar cepat", "Memakai sarung tangan kain lalu bekerja bertegangan", "Meminta operator tetap menyalakan mesin"], benar: 0, bahas: "Prosedur LOTO dan verifikasi bebas tegangan wajib dilakukan lebih dulu." },
      { gen: () => {
        const V = pilih([50, 110, 220]); const R = pilih([1000, 2000, 5000]); const I = V / R * 1000;
        return { q: `Tegangan sentuh ${V} V, resistansi tubuh ${f(R, 0)} Ω. Berapa arus yang mengalir melalui tubuh?`,
          opsi: opsiAngka(I, [I / 10, I * 10, V / R], "mA", 1), benar: 0, bahas: `I = V/R = ${V}/${R} = ${f(I / 1000, 4)} A = ${f(I, 1)} mA.` };
      } },
    ],
    worksheet: [
      "Amati bengkel/laboratorium kampus. Tuliskan minimal 5 sumber bahaya listrik yang kamu temukan beserta usulan pencegahannya.",
      "Jelaskan perbedaan fungsi MCB dan ELCB/RCCB. Mengapa rumah/bengkel sebaiknya memiliki keduanya?",
      "Analisis video “arus bocor dan grounding”: gambarkan jalur arus bocor (a) tanpa grounding dan (b) dengan grounding.",
      "Tuliskan urutan prosedur LOTO sebelum memperbaiki motor sebuah pompa.",
    ],
    ringkasan: ["Arus melalui tubuh adalah penyebab cedera; I = V/R.", "Grounding + ELCB 30 mA melindungi dari sentuhan tidak langsung.", "MCB/sekring melindungi kabel dan peralatan dari beban lebih & hubung singkat.", "Ikuti PUIL: warna kabel L coklat/hitam/abu, N biru, PE hijau-kuning."],
  },

  // ------------------------------------------------------------------ 2
  {
    no: 2, slug: "02-hukum-ohm", judul: "Besaran Dasar Listrik dan Hukum Ohm", cpmk: [1, 2], jenis: "modul",
    ringkas: "Tegangan, arus, resistansi, daya, energi, Hukum Ohm, dan contoh penerapannya.",
    tujuan: ["Menjelaskan besaran tegangan, arus, resistansi, daya, dan energi beserta satuannya.", "Menjelaskan hubungan V, I, R (Hukum Ohm).", "Menyelesaikan perhitungan dasar kelistrikan pada sistem sederhana."],
    pemantik: "Sebuah elemen pemanas pada mesin injeksi plastik tertulis <b>220 V – 1.000 W</b>. Berapa arus yang ditariknya? Kabel ukuran berapa yang aman? Berapa biaya listriknya bila menyala 8 jam sehari?",
    materi: [
      { judul: "Besaran dasar dan satuan", html: `
        <div class="tabel-gulir"><table><tr><th>Besaran</th><th>Simbol</th><th>Satuan</th><th>Analogi air</th></tr>
        <tr><td>Tegangan (beda potensial)</td><td>V atau U</td><td>volt (V)</td><td>Tekanan/ketinggian air</td></tr>
        <tr><td>Arus</td><td>I</td><td>ampere (A)</td><td>Debit aliran air</td></tr>
        <tr><td>Resistansi (hambatan)</td><td>R</td><td>ohm (Ω)</td><td>Penyempitan pipa</td></tr>
        <tr><td>Daya</td><td>P</td><td>watt (W)</td><td>Kemampuan memutar kincir per detik</td></tr>
        <tr><td>Energi</td><td>W atau E</td><td>joule (J), Wh, kWh</td><td>Jumlah kerja total</td></tr></table></div>
        <p>Awalan satuan: m (mili) = 10<sup>−3</sup>, k (kilo) = 10<sup>3</sup>, M (mega) = 10<sup>6</sup>. Contoh: 250 mA = 0,25 A; 4,7 kΩ = 4.700 Ω.</p>` },
      { judul: "Hukum Ohm", html: `
        <p>Pada penghantar dengan resistansi tetap, arus sebanding dengan tegangan dan berbanding terbalik dengan resistansi:</p>
        <p><span class="rumus">V = I × R</span> &nbsp; <span class="rumus">I = V / R</span> &nbsp; <span class="rumus">R = V / I</span></p>
        <p>Gunakan <b>segitiga Ohm</b>: tutup besaran yang dicari, sisanya menunjukkan rumusnya. Coba di <a data-href="lab/ohm/">Lab Hukum Ohm</a>.</p>` },
      { judul: "Daya dan energi", html: `
        <p><span class="rumus">P = V × I = I² × R = V² / R</span></p>
        <p>Energi adalah daya dikali waktu: <span class="rumus">W = P × t</span>. PLN menagih energi dalam <b>kWh</b> (1 kWh = 1.000 W selama 1 jam).</p>
        <p>Daya yang hilang pada kabel (<i>I²R</i>) berubah menjadi panas. Itulah sebabnya arus besar membutuhkan kabel berpenampang lebih besar.</p>` },
    ],
    model: [],
    video: [
      { yt: "xt8Um5Z0oPA", judul: "Hukum Ohm – konsep tegangan, kuat arus, hambatan", kanal: "Tutorial Sains", ket: "Catat analogi/penjelasan untuk V, I, dan R." },
      { yt: "gfUIa1R39vI", judul: "Cara mencari arus, tegangan, resistansi, dan daya listrik", kanal: "JAGO LISTRIK", ket: "Kerjakan ulang satu contoh soal dari video." },
    ],
    lab: [{ href: "lab/ohm/", judul: "Lab Hukum Ohm", ket: "Atur V dan R, amati arus, daya, dan nyala lampu." }, { href: "lab/rangkaian/", judul: "Lab Rangkaian Seri–Paralel", ket: "Lanjutkan ke tiga lampu seri/paralel." }],
    contoh: [
      { soal: "Solenoid valve 24 V DC memiliki resistansi kumparan 48 Ω. Hitung arus dan dayanya.", langkah: ["I = V / R = 24 / 48 = 0,5 A.", "P = V × I = 24 × 0,5 = 12 W."], jawab: "I = 0,5 A; P = 12 W." },
      { soal: "Elemen pemanas 220 V – 1.000 W menyala 8 jam/hari selama 30 hari. Hitung arus, resistansi, energi, dan biaya (tarif contoh Rp1.444,70/kWh).", langkah: ["I = P / V = 1.000 / 220 ≈ 4,55 A.", "R = V² / P = 220² / 1.000 = 48,4 Ω.", "Energi = 1 kW × 8 jam × 30 = 240 kWh.", "Biaya = 240 × Rp1.444,70 ≈ Rp346.728."], jawab: "I ≈ 4,55 A; R = 48,4 Ω; 240 kWh; ± Rp346.700/bulan." },
    ],
    dipakai: [
      { alat: "Pemanas mesin injeksi plastik", ket: "Menghitung arus untuk memilih kabel dan MCB." },
      { alat: "Solenoid valve pneumatik", ket: "Menghitung arus kumparan untuk memilih relay/output PLC." },
      { alat: "Motor & kompresor", ket: "Menghitung energi dan biaya operasional per bulan." },
    ],
    kuis: [
      { gen: () => { const V = pilih([6, 12, 24, 48]); const R = pilih([4, 6, 8, 12, 24]); const I = V / R;
        return { q: `Sebuah beban ${R} Ω dihubungkan ke sumber ${V} V. Berapa arusnya?`, opsi: opsiAngka(I, [V * R, R / V, I * 2], "A"), benar: 0, bahas: `I = V/R = ${V}/${R} = ${f(I)} A.` }; } },
      { gen: () => { const I = pilih([0.5, 1.5, 2, 2.5]); const R = pilih([10, 20, 48, 100]); const V = I * R;
        return { q: `Arus ${f(I)} A mengalir melalui resistor ${R} Ω. Berapa tegangan pada resistor?`, opsi: opsiAngka(V, [R / I, I / R, V / 2], "V"), benar: 0, bahas: `V = I×R = ${f(I)}×${R} = ${f(V)} V.` }; } },
      { gen: () => { const V = pilih([12, 24, 220]); const I = pilih([0.5, 2, 5]); const P = V * I;
        return { q: `Sebuah beban bekerja pada ${V} V dengan arus ${f(I)} A. Berapa dayanya?`, opsi: opsiAngka(P, [V / I, P / 2, P * 2], "W"), benar: 0, bahas: `P = V×I = ${V}×${f(I)} = ${f(P)} W.` }; } },
      { q: "Jika tegangan tetap dan resistansi beban diperbesar dua kali, maka arus…", opsi: ["Menjadi setengahnya", "Menjadi dua kali", "Tetap", "Menjadi empat kali"], benar: 0, bahas: "I = V/R; R naik 2× → I turun menjadi ½." },
      { q: "1 kWh sama dengan…", opsi: ["Daya 1.000 W selama 1 jam", "Daya 1.000 W selama 1 menit", "Arus 1.000 A selama 1 jam", "Tegangan 1.000 V selama 1 jam"], benar: 0, bahas: "kWh adalah satuan energi: 1 kW × 1 jam (sama juga dengan 100 W selama 10 jam)." },
    ],
    worksheet: ["Buat tabel 5 peralatan di rumah/bengkel: daya (W), tegangan (V), hitung arus (A).", "Hitung biaya listrik bulanan sebuah kompresor 750 W yang menyala 6 jam/hari.", "Dengan Lab Hukum Ohm, isi tabel V–I untuk R = 20 Ω (V = 2, 4, 6, 8, 10 V) dan gambarkan grafiknya. Apa bentuk grafiknya?"],
    ringkasan: ["V = I×R; P = V×I = I²R = V²/R; W = P×t.", "Arus besar → panas kabel besar (I²R) → kabel harus lebih besar.", "Energi listrik ditagih dalam kWh."],
  },

  // ------------------------------------------------------------------ 3
  {
    no: 3, slug: "03-seri-paralel", judul: "Rangkaian Seri, Paralel, dan Kombinasi", cpmk: [2], jenis: "modul",
    ringkas: "Karakteristik rangkaian seri, paralel, kombinasi, dan analisis resistansi ekuivalen.",
    tujuan: ["Menganalisis karakteristik rangkaian seri, paralel, dan kombinasi.", "Menghitung resistansi ekuivalen, tegangan, dan arus tiap komponen.", "Menjelaskan alasan peralatan listrik dipasang paralel."],
    pemantik: "Mengapa jika satu lampu indikator pada panel mesin putus, lampu lain tetap menyala? Bagaimana jika lampu-lampu itu dipasang seri?",
    materi: [
      { judul: "Rangkaian seri", html: `
        <ul><li>Arus <b>sama</b> di semua komponen.</li><li>Tegangan <b>terbagi</b>: V = V₁ + V₂ + …</li>
        <li><span class="rumus">R<sub>t</sub> = R₁ + R₂ + R₃ + …</span></li>
        <li>Pembagi tegangan: <span class="rumus">Vₓ = V × Rₓ / R<sub>t</sub></span></li>
        <li>Jika satu komponen putus, seluruh rangkaian mati.</li></ul>` },
      { judul: "Rangkaian paralel", html: `
        <ul><li>Tegangan <b>sama</b> pada semua cabang.</li><li>Arus <b>terbagi</b>: I = I₁ + I₂ + … (Hukum Kirchhoff arus).</li>
        <li><span class="rumus">1/R<sub>t</sub> = 1/R₁ + 1/R₂ + …</span>; untuk dua resistor <span class="rumus">R<sub>t</sub> = R₁·R₂ / (R₁ + R₂)</span></li>
        <li>R<sub>t</sub> selalu lebih kecil dari resistor terkecil.</li>
        <li>Peralatan rumah/bengkel dipasang paralel agar mendapat tegangan penuh dan bekerja sendiri-sendiri.</li></ul>` },
      { judul: "Rangkaian kombinasi dan Hukum Kirchhoff", html: `
        <p>Sederhanakan bertahap: gabungkan bagian paralel menjadi satu resistor ekuivalen, lalu jumlahkan yang seri. Setelah arus total diketahui, kembali ke rangkaian asli untuk mencari tegangan dan arus tiap komponen.</p>
        <p><b>Hukum Kirchhoff arus (KCL):</b> jumlah arus masuk titik cabang = jumlah arus keluar.<br><b>Hukum Kirchhoff tegangan (KVL):</b> jumlah tegangan pada satu loop tertutup = 0.</p>` },
    ],
    model: [],
    video: [
      { yt: "ixz8OwxvQJA", judul: "Rangkaian seri dan paralel", kanal: "Sumber Belajar", ket: "Apa yang terjadi bila satu lampu dilepas pada seri dan paralel?" },
      { yt: "JgazU-AUKNw", judul: "Hukum Kirchhoff, rangkaian seri dan paralel", kanal: "Fisika PERDANA", ket: "Tuliskan bunyi Hukum Kirchhoff arus dan tegangan." },
    ],
    lab: [{ href: "lab/rangkaian/", judul: "Lab Rangkaian Seri–Paralel", ket: "Tiga lampu seri, paralel, kombinasi: lepas lampu, ukur V dan I tiap lampu." }, { href: "lab/ohm/", judul: "Lab Hukum Ohm", ket: "Tabel pengamatan dan grafik V–I." }],
    contoh: [{ soal: "R₁ = 10 Ω dirangkai seri dengan paralel R₂ = 20 Ω dan R₃ = 20 Ω, sumber 12 V. Hitung R<sub>t</sub>, I total, V₁, V₂₃, I₂.", langkah: ["R₂₃ = 20×20/(20+20) = 10 Ω.", "R<sub>t</sub> = R₁ + R₂₃ = 10 + 10 = 20 Ω.", "I = 12/20 = 0,6 A.", "V₁ = 0,6×10 = 6 V; V₂₃ = 0,6×10 = 6 V.", "I₂ = I₃ = 6/20 = 0,3 A (cek KCL: 0,3 + 0,3 = 0,6 A ✓)."], jawab: "R<sub>t</sub> = 20 Ω; I = 0,6 A; V₁ = 6 V; V₂₃ = 6 V; I₂ = 0,3 A." }],
    dipakai: [{ alat: "Lampu indikator panel", ket: "Dipasang paralel agar satu putus tidak mematikan yang lain." }, { alat: "Heater mesin moulding", ket: "Beberapa heater paralel untuk menambah daya." }, { alat: "Sensor & pembagi tegangan", ket: "Potensiometer sebagai pembagi tegangan untuk pengatur kecepatan." }],
    kuis: [
      { gen: () => { const a = pilih([10, 22, 47, 100]); const b = pilih([15, 33, 68, 150]); const c = pilih([10, 20, 30]);
        return { q: `Tiga resistor ${a} Ω, ${b} Ω, dan ${c} Ω dirangkai SERI. Berapa resistansi totalnya?`, opsi: opsiAngka(a + b + c, [1 / (1 / a + 1 / b + 1 / c), a * b / (a + b), (a + b + c) / 3], "Ω", 1), benar: 0, bahas: `R<sub>t</sub> = ${a} + ${b} + ${c} = ${a + b + c} Ω.` }; } },
      { gen: () => { const [a, b] = pilih([[20, 20], [30, 60], [12, 6], [100, 100], [40, 10]]); const r = a * b / (a + b);
        return { q: `Dua resistor ${a} Ω dan ${b} Ω dirangkai PARALEL. Berapa resistansi ekuivalennya?`, opsi: opsiAngka(r, [a + b, (a + b) / 2, Math.abs(a - b) || 1], "Ω", 1), benar: 0, bahas: `R<sub>t</sub> = ${a}×${b}/(${a}+${b}) = ${f(r, 1)} Ω.` }; } },
      { q: "Pada rangkaian seri, besaran yang SAMA di setiap komponen adalah…", opsi: ["Arus", "Tegangan", "Daya", "Resistansi"], benar: 0, bahas: "Seri: satu jalur, sehingga arusnya sama." },
      { q: "Mengapa stop kontak dan lampu di rumah dipasang paralel?", opsi: ["Agar setiap beban mendapat tegangan penuh dan dapat dinyalakan sendiri-sendiri", "Agar arus total lebih kecil", "Agar resistansi total lebih besar", "Agar hemat kabel"], benar: 0, bahas: "Paralel → tegangan sama (220 V) di setiap cabang." },
      { q: "Arus 3 A masuk ke titik cabang. Satu cabang membawa 1,2 A. Berapa arus pada cabang lainnya (dua cabang)?", opsi: ["1,8 A", "4,2 A", "1,2 A", "3 A"], benar: 0, bahas: "KCL: 3 = 1,2 + I₂ → I₂ = 1,8 A." },
    ],
    worksheet: ["Gambarkan rangkaian 3 lampu seri dan 3 lampu paralel. Jelaskan apa yang terjadi bila lampu tengah dilepas.", "Hitung R<sub>t</sub>, arus total, dan tegangan tiap resistor untuk R₁ = 100 Ω seri dengan (R₂ = 200 Ω ∥ R₃ = 300 Ω), sumber 24 V.", "Sebutkan 3 contoh rangkaian paralel pada mesin di bengkel."],
    ringkasan: ["Seri: I sama, V terbagi, R<sub>t</sub> = ΣR.", "Paralel: V sama, I terbagi, 1/R<sub>t</sub> = Σ1/R.", "Kombinasi: sederhanakan bertahap; cek dengan KCL dan KVL."],
  },

  // ------------------------------------------------------------------ 4
  {
    no: 4, slug: "04-alat-ukur", judul: "Alat Ukur Listrik", cpmk: [2], jenis: "modul", gambar: "assets/img/models/multimeter.png", k3: true,
    ringkas: "Multimeter: bagian, pengukuran tegangan, arus, resistansi, continuity, dan keselamatannya.",
    tujuan: ["Menjelaskan fungsi dan bagian-bagian multimeter.", "Menjelaskan prosedur pengukuran tegangan, arus, resistansi, dan continuity.", "Menginterpretasikan hasil pengukuran dan menghindari kesalahan umum yang berbahaya."],
    pemantik: "Seorang teknisi ingin mengukur tegangan stop kontak, tetapi probe merah masih tertancap di jack <b>10A</b> sisa pengukuran arus sebelumnya. Apa yang akan terjadi?",
    materi: [
      { judul: "Bagian-bagian multimeter digital", html: `
        <ul><li><b>Layar LCD</b> – menampilkan nilai, satuan, dan tanda polaritas (−).</li>
        <li><b>Sakelar pemilih (selektor)</b> – OFF, V~ (tegangan AC), V= (tegangan DC), Ω/continuity, mA, A.</li>
        <li><b>Jack</b> – <b>COM</b> (probe hitam, selalu), <b>VΩ</b> (probe merah untuk tegangan, resistansi, continuity), <b>mA</b> dan <b>10A</b> (probe merah untuk arus).</li>
        <li><b>Probe</b> – merah (+) dan hitam (COM). Pegang di belakang pelindung jari.</li>
        <li><b>Sekring internal</b> – melindungi jalur pengukuran arus.</li></ul>` },
      { judul: "Prosedur pengukuran", html: `
        <div class="tabel-gulir"><table><tr><th>Mengukur</th><th>Selektor</th><th>Jack merah</th><th>Cara pasang</th></tr>
        <tr><td>Tegangan DC</td><td>V=</td><td>VΩ</td><td><b>Paralel</b> dengan komponen/sumber</td></tr>
        <tr><td>Tegangan AC (stop kontak)</td><td>V~</td><td>VΩ</td><td>Paralel; perhatikan kategori CAT alat ukur</td></tr>
        <tr><td>Arus</td><td>mA atau A</td><td>mA / 10A</td><td><b>Seri</b> – rangkaian diputus dan multimeter disisipkan. Mulai dari rentang terbesar.</td></tr>
        <tr><td>Resistansi</td><td>Ω</td><td>VΩ</td><td>Rangkaian <b>tanpa tegangan</b>; sebaiknya komponen dilepas dari rangkaian</td></tr>
        <tr><td>Continuity</td><td>Ω / •)))</td><td>VΩ</td><td>Tanpa tegangan; bunyi “beep” = tersambung (resistansi sangat kecil)</td></tr></table></div>` },
      { judul: "Kesalahan umum dan keselamatan", html: `
        <div class="catatan bahaya"><p><b>Probe merah di jack A/mA lalu diukur ke sumber tegangan</b> = hubung singkat melalui multimeter. Sekring putus, alat rusak, bahkan bisa terjadi busur api.</p></div>
        <ul><li>Mengukur resistansi pada rangkaian bertegangan → pembacaan salah dan alat bisa rusak.</li>
        <li>Salah mode AC/DC → pembacaan mendekati nol atau tidak masuk akal.</li>
        <li>Gunakan alat ukur dengan rating kategori yang sesuai (misal CAT III 600 V untuk panel distribusi).</li>
        <li>Periksa probe dan kabel; jangan memakai probe yang isolasinya rusak.</li>
        <li><b>Tang ampere (clamp meter)</b> mengukur arus AC tanpa memutus rangkaian – cukup menjepit <i>satu</i> penghantar.</li></ul>` },
    ],
    model: [M("multimeter", "Multimeter digital", "Klik “Putar selektor” untuk melihat posisi selektor; “Bongkar” untuk melihat PCB, sekring, dan baterai.", [0.6, -1.6, 0.6]), M("tang_ampere", "Tang ampere (clamp meter)", "Klik “Buka rahang”: rahang menjepit SATU kabel fasa untuk mengukur arus AC tanpa memutus rangkaian.", [0.4, -1.5, 0.5])],
    video: [
      { yt: "pMVZVOn8Kss", judul: "Fungsi dan cara penggunaan multimeter digital", kanal: "IDEGUA", ket: "Catat posisi selektor dan jack untuk setiap pengukuran." },
      { yt: "1oD3yOfpdug", judul: "Cara mengukur arus dan tegangan AC/DC dengan multitester", kanal: "Hadi putra nganjuk", ket: "Bagaimana multimeter dipasang saat mengukur arus?" },
    ],
    lab: [{ href: "lab/multimeter/", judul: "Multimeter Virtual", ket: "Ukur tegangan, arus, resistansi, dan cari kabel putus – tanpa risiko." }],
    contoh: [{ soal: "Multimeter pada mode V= menampilkan “−12,0”. Apa artinya?", langkah: ["Tanda minus menunjukkan polaritas probe terbalik.", "Probe merah menempel pada titik yang potensialnya lebih rendah (kutub −).", "Besarnya tegangan tetap 12,0 V."], jawab: "Tegangan 12 V dengan probe terbalik – tidak berbahaya pada multimeter digital." }],
    dipakai: [{ alat: "Kumparan motor", ket: "Mengukur resistansi belitan untuk mendeteksi belitan putus." }, { alat: "Kabel mesin", ket: "Uji continuity untuk mencari kabel putus." }, { alat: "Panel kontrol", ket: "Mengukur tegangan kontrol 24 V DC / 220 V AC." }],
    kuis: [
      { q: "Untuk mengukur arus, multimeter dipasang secara…", opsi: ["Seri dengan beban (rangkaian diputus)", "Paralel dengan sumber", "Paralel dengan beban", "Di antara fasa dan PE"], benar: 0, bahas: "Ammeter selalu seri agar arus yang diukur melewatinya." },
      { q: "Resistansi suatu komponen harus diukur ketika…", opsi: ["Rangkaian tidak bertegangan", "Rangkaian sedang bekerja", "Probe di jack 10A", "Selektor di posisi V~"], benar: 0, bahas: "Ohmmeter memakai baterainya sendiri; tegangan luar merusak pembacaan dan alat." },
      { q: "Probe merah tertancap di jack 10A lalu diukurkan ke stop kontak 220 V. Akibatnya…", opsi: ["Terjadi hubung singkat melalui multimeter (sekring putus/berbahaya)", "Layar menampilkan 220 V", "Layar menampilkan 0 tanpa akibat apa pun", "Multimeter otomatis pindah mode"], benar: 0, bahas: "Jalur 10A beresistansi sangat kecil → hubung singkat." },
      { q: "Bunyi “beep” pada mode continuity menandakan…", opsi: ["Resistansi sangat kecil – jalur tersambung", "Jalur putus", "Ada tegangan tinggi", "Baterai multimeter lemah"], benar: 0, bahas: "Continuity berbunyi bila resistansi di bawah ambang (puluhan ohm)." },
      { q: "Posisi selektor yang tepat untuk mengukur tegangan stop kontak PLN adalah…", opsi: ["V~", "V=", "Ω", "mA"], benar: 0, bahas: "Listrik PLN adalah tegangan bolak-balik (AC)." },
    ],
    worksheet: ["Gambar multimeter yang ada di laboratorium dan beri keterangan setiap bagiannya.", "Dengan Multimeter Virtual, selesaikan semua tantangan dan catat hasil pengukuran pada tabel.", "Tuliskan 3 kesalahan penggunaan multimeter yang berbahaya dan cara mencegahnya."],
    ringkasan: ["Tegangan: paralel, jack VΩ. Arus: seri, jack mA/10A.", "Resistansi & continuity: tanpa tegangan.", "Selalu cek posisi jack sebelum mengukur tegangan!"],
  },

  // ------------------------------------------------------------------ 5
  {
    no: 5, slug: "05-listrik-ac", judul: "Listrik AC dan Instalasi Tegangan Rendah", cpmk: [1, 2], jenis: "modul", gambar: "assets/img/models/mcb.png",
    ringkas: "Konsep AC, line–neutral–grounding, MCB, fuse, kabel, proteksi, dan instalasi tegangan rendah.",
    tujuan: ["Menjelaskan karakteristik dasar listrik AC (frekuensi, nilai puncak, nilai efektif).", "Menjelaskan fungsi L, N, dan PE.", "Menjelaskan fungsi komponen utama instalasi tegangan rendah: MCB, sekring, ELCB, kabel."],
    pemantik: "Tegangan stop kontak disebut 220 V, tetapi osiloskop menunjukkan puncaknya sekitar 311 V. Mana yang benar?",
    materi: [
      { judul: "Konsep dasar AC", html: `
        <p>Arus bolak-balik (AC) berubah arah secara periodik membentuk gelombang sinus. Di Indonesia frekuensinya <b>50 Hz</b> (periode T = 1/f = 20 ms).</p>
        <p>Nilai yang tertulis (220 V) adalah <b>nilai efektif (rms)</b> – nilai DC yang menghasilkan panas sama. Hubungannya dengan nilai puncak:</p>
        <p><span class="rumus">V<sub>rms</sub> = V<sub>puncak</sub> / √2 ≈ 0,707 × V<sub>puncak</sub></span> → 220 V rms ≈ 311 V puncak.</p>
        <p><b>Sistem 3 fasa:</b> tiga tegangan sinus bergeser 120°. Tegangan fasa–netral 220 V, tegangan fasa–fasa <span class="rumus">V<sub>LL</sub> = √3 × V<sub>LN</sub> ≈ 380 V</span>. (Nilai nominal menurut SNI terbaru 230/400 V.)</p>` },
      { judul: "Line, Neutral, dan Grounding", html: `
        <ul><li><b>L (fasa/line)</b> – penghantar bertegangan terhadap tanah. Berbahaya bila disentuh.</li>
        <li><b>N (netral)</b> – penghantar kembali arus beban, dibumikan di sisi sumber (trafo).</li>
        <li><b>PE (protective earth)</b> – penghantar pengaman ke bodi logam; dalam kondisi normal tidak membawa arus.</li></ul>
        <div class="catatan k3"><p>Netral bukan berarti aman disentuh: bila ada gangguan atau netral putus, N dapat bertegangan.</p></div>` },
      { judul: "Komponen instalasi tegangan rendah", html: `
        <ul><li><b>APP/kWh meter PLN</b> – titik sambungan dan pengukuran energi.</li>
        <li><b>MCB</b> – memutus otomatis saat <b>beban lebih</b> (bimetal, lambat) dan <b>hubung singkat</b> (kumparan magnetik, cepat). Kurva B (3–5×In), C (5–10×In, untuk motor/beban induktif), D (10–20×In).</li>
        <li><b>Sekring (fuse)</b> – elemen lebur, sekali pakai.</li>
        <li><b>ELCB/RCCB</b> – memutus bila arus bocor ≥ 30 mA (proteksi manusia).</li>
        <li><b>Kabel</b> – contoh jenis NYA (inti tunggal dalam pipa), NYM (instalasi dalam gedung), NYY (tanam/luar). Contoh praktik umum: 1,5 mm² untuk penerangan, 2,5 mm² untuk stop kontak; ukuran sebenarnya ditentukan arus beban sesuai PUIL.</li>
        <li><b>PHB (panel hubung bagi)</b> – tempat MCB untuk setiap kelompok beban.</li></ul>` },
    ],
    model: [M("mcb", "MCB 1 kutub", "Bandingkan klip “Trip” (beban lebih: bimetal melengkung) dan “Matikan” (manual). Aktifkan tembus pandang untuk melihat kumparan magnetik dan pemadam busur.")],
    video: [
      { yt: "m8eeIbVUp64", judul: "Mengenal 1 phase dan 3 phase di panel listrik dengan tang ampere", kanal: "Pelatihan Engineering MEP,HVAC", ket: "Berapa tegangan fasa–netral dan fasa–fasa yang terukur?" },
      { yt: "UROowa1q_RI", judul: "Cara kerja MCB saat trip dan bagian-bagiannya", kanal: "Azis Kurniawan", ket: "Bedakan cara kerja bagian termal dan magnetik MCB." },
    ],
    lab: [{ href: "lab/osiloskop/", judul: "Osiloskop AC", ket: "Gelombang 1 & 3 fasa, V puncak, V rms, periode, dan diagram fasor." }],
    contoh: [{ soal: "Hitung tegangan puncak dari 220 V rms dan tegangan fasa–fasa sistem 3 fasa bila V<sub>LN</sub> = 220 V.", langkah: ["V<sub>puncak</sub> = √2 × 220 ≈ 311 V.", "V<sub>LL</sub> = √3 × 220 ≈ 381 V (disebut 380 V)."], jawab: "≈ 311 V puncak; ≈ 380 V antarfasa." }],
    dipakai: [{ alat: "Panel listrik bengkel", ket: "Setiap mesin memiliki MCB tersendiri." }, { alat: "Motor 3 fasa", ket: "Membutuhkan 380 V antarfasa." }, { alat: "Stop kontak mesin portabel", ket: "Wajib dilindungi ELCB 30 mA." }],
    kuis: [
      { q: "Frekuensi listrik PLN di Indonesia adalah…", opsi: ["50 Hz", "60 Hz", "100 Hz", "220 Hz"], benar: 0, bahas: "Indonesia memakai 50 Hz." },
      { gen: () => { const v = pilih([12, 24, 110, 220, 230]); const p = v * Math.SQRT2; return { q: `Tegangan AC ${v} V rms. Berapa tegangan puncaknya?`, opsi: opsiAngka(p, [v / Math.SQRT2, v * 2, v * Math.sqrt(3)], "V", 1), benar: 0, bahas: `V<sub>p</sub> = √2 × ${v} ≈ ${f(p, 1)} V.` }; } },
      { q: "Bagian MCB yang bekerja saat terjadi beban lebih (arus sedikit di atas nominal dalam waktu lama) adalah…", opsi: ["Bimetal (termal)", "Kumparan magnetik", "Pemadam busur", "Tuas"], benar: 0, bahas: "Bimetal memanas dan melengkung perlahan; kumparan magnetik untuk hubung singkat." },
      { q: "ELCB/RCCB memutus rangkaian ketika…", opsi: ["Ada selisih arus antara fasa dan netral (arus bocor)", "Tegangan turun", "Frekuensi berubah", "Lampu padam"], benar: 0, bahas: "RCD membandingkan arus L dan N; selisihnya adalah arus bocor." },
      { q: "Tegangan antarfasa pada sistem 3 fasa dengan tegangan fasa–netral 220 V adalah sekitar…", opsi: ["380 V", "220 V", "440 V", "127 V"], benar: 0, bahas: "V<sub>LL</sub> = √3 × 220 ≈ 380 V." },
    ],
    worksheet: ["Gambar diagram satu garis instalasi rumah: APP → MCB utama → ELCB → MCB cabang (penerangan, stop kontak).", "Jelaskan perbedaan MCB kurva B dan C. Kurva mana yang cocok untuk motor? Mengapa?", "Analisis video cara kerja MCB: jelaskan urutan kejadian saat hubung singkat."],
    ringkasan: ["50 Hz; 220 V rms ≈ 311 V puncak; 3 fasa 380 V.", "L bertegangan, N jalur kembali, PE pengaman.", "MCB: termal (beban lebih) + magnetik (hubung singkat); ELCB: arus bocor."],
  },

  // ------------------------------------------------------------------ 6
  {
    no: 6, slug: "06-instalasi-lampu", judul: "Instalasi Lampu dan Sakelar", cpmk: [3], jenis: "modul", gambar: "assets/img/models/instalasi_lampu.png", k3: true,
    ringkas: "Simbol instalasi, lampu dan sakelar, wiring diagram sederhana, proteksi dan keselamatan instalasi.",
    tujuan: ["Membaca simbol instalasi listrik.", "Membaca dan menjelaskan wiring diagram instalasi lampu sederhana (sakelar tunggal, seri, tukar).", "Menjelaskan urutan kerja dan aspek keselamatan pemasangan instalasi."],
    pemantik: "Lampu kerja di atas mesin bubut sudah dimatikan dari sakelar, tetapi saat mengganti bohlam teknisi tetap tersengat. Kesalahan pemasangan apa yang mungkin terjadi?",
    materi: [
      { judul: "Simbol instalasi", html: `
        <div class="tabel-gulir"><table><tr><th>Komponen</th><th>Keterangan simbol (diagram satu garis)</th></tr>
        <tr><td>Lampu</td><td>Lingkaran dengan tanda silang (⊗)</td></tr>
        <tr><td>Sakelar tunggal</td><td>Lingkaran kecil dengan satu garis miring bertanduk</td></tr>
        <tr><td>Sakelar seri (dua kutub)</td><td>Lingkaran kecil dengan dua garis bertanduk</td></tr>
        <tr><td>Sakelar tukar (hotel)</td><td>Lingkaran kecil dengan garis bertanduk ke dua arah</td></tr>
        <tr><td>Stop kontak</td><td>Setengah lingkaran; dengan garis tambahan bila ber-PE</td></tr>
        <tr><td>MCB/PHB</td><td>Kotak panel dengan tanda pengaman</td></tr></table></div>
        <p>Diagram satu garis menunjukkan letak dan jumlah kabel; <b>diagram pengawatan</b> menunjukkan setiap kabel dan sambungannya.</p>` },
      { judul: "Wiring diagram sakelar tunggal", html: `
        <svg viewBox="0 0 520 210" class="diagram" role="img" aria-label="Diagram pengawatan sakelar tunggal">
          <text x="14" y="38">L</text><text x="14" y="118">N</text><text x="10" y="178">PE</text>
          <line x1="34" y1="34" x2="120" y2="34" stroke="#7a4a1e" stroke-width="4"/><rect x="120" y="20" width="50" height="28" rx="4" class="komp"/><text x="131" y="39">MCB</text>
          <line x1="170" y1="34" x2="250" y2="34" stroke="#7a4a1e" stroke-width="4"/>
          <circle cx="255" cy="34" r="5" class="komp"/><line x1="258" y1="32" x2="292" y2="18" stroke="#1b2430" stroke-width="3"/><circle cx="300" cy="34" r="5" class="komp"/><text x="248" y="64">Sakelar (memutus L)</text>
          <line x1="305" y1="34" x2="400" y2="34" stroke="#7a4a1e" stroke-width="4"/><line x1="400" y1="34" x2="400" y2="80" stroke="#7a4a1e" stroke-width="4"/>
          <circle cx="400" cy="100" r="20" class="komp"/><line x1="386" y1="86" x2="414" y2="114" stroke="#1b2430" stroke-width="2"/><line x1="414" y1="86" x2="386" y2="114" stroke="#1b2430" stroke-width="2"/><text x="428" y="104">Lampu</text>
          <line x1="34" y1="114" x2="120" y2="114" stroke="#1f64c8" stroke-width="4"/><line x1="120" y1="114" x2="120" y2="140" stroke="#1f64c8" stroke-width="4"/><line x1="120" y1="140" x2="400" y2="140" stroke="#1f64c8" stroke-width="4"/><line x1="400" y1="140" x2="400" y2="120" stroke="#1f64c8" stroke-width="4"/>
          <line x1="40" y1="174" x2="440" y2="174" stroke="#9abf1e" stroke-width="4" stroke-dasharray="10 6"/><line x1="440" y1="174" x2="440" y2="118" stroke="#9abf1e" stroke-width="4" stroke-dasharray="10 6"/><text x="300" y="196" class="label-kecil">PE ke bodi armatur logam</text>
        </svg>
        <p>Aturan penting: <b>sakelar harus memutus penghantar fasa (L)</b>, bukan netral. Jika netral yang diputus, fitting lampu tetap bertegangan walaupun lampu padam.</p>` },
      { judul: "Sakelar seri dan sakelar tukar", html: `
        <p><b>Sakelar seri</b> (dua kutub) mengendalikan dua kelompok lampu dari satu titik – misalnya lampu umum dan lampu kerja bengkel.</p>
        <p><b>Sakelar tukar</b> (hotel/tangga) memungkinkan satu lampu dinyalakan dan dimatikan dari dua tempat. Dua sakelar dihubungkan oleh dua kabel “penukar”.</p>
        <div class="tabel-gulir"><table><tr><th>Posisi S1</th><th>Posisi S2</th><th>Lampu</th></tr>
        <tr><td>A</td><td>A</td><td>Menyala</td></tr><tr><td>A</td><td>B</td><td>Padam</td></tr><tr><td>B</td><td>A</td><td>Padam</td></tr><tr><td>B</td><td>B</td><td>Menyala</td></tr></table></div>` },
      { judul: "Urutan kerja dan keselamatan", html: `
        <ol><li>Baca gambar dan siapkan bahan sesuai daftar.</li><li>Matikan MCB, kunci/beri label (LOTO), <b>ukur untuk memastikan tidak bertegangan</b>.</li>
        <li>Pasang pipa, kotak sambung (T-dos), dan tarik kabel sesuai warna PUIL.</li><li>Sambung dengan terminal/konektor yang benar (bukan dililit lakban saja).</li>
        <li>Uji continuity dan isolasi sebelum diberi tegangan.</li><li>Beri tegangan, uji fungsi, rapikan, dan dokumentasikan.</li></ol>` },
    ],
    model: [M("instalasi_lampu", "Instalasi lampu sakelar tunggal", "Klik “Nyalakan”, lalu aktifkan “Tembus pandang” untuk melihat jalur kabel L, N, PE di dalam dinding.", [0.25, -1.6, 0.35])],
    video: [
      { yt: "KpdnmyDqiD0", judul: "Cara memasang saklar tunggal 1 lampu + 1 stop kontak", kanal: "Andi Kristyawan", ket: "Kabel apa yang diputus oleh saklar?" },
      { yt: "f2BIJLL5Op4", judul: "Diagram pemasangan saklar tukar (saklar hotel/lorong)", kanal: "Empri zetrum", ket: "Gambar ulang diagram saklar tukar dari video." },
    ],
    lab: [{ href: "lab/wiring-lampu/", judul: "Wiring Instalasi Lampu", ket: "Pasang kabel sakelar tunggal dan sakelar tukar, lalu periksa otomatis." }],
    contoh: [{ soal: "Dua sakelar tukar mengendalikan satu lampu tangga. Lampu sedang menyala dengan S1 = A dan S2 = A. Apa yang terjadi bila S2 dipindah ke B, lalu S1 dipindah ke B?", langkah: ["S1 = A, S2 = B → jalur terputus → lampu padam.", "S1 = B, S2 = B → jalur tersambung lewat kabel penukar kedua → lampu menyala."], jawab: "Padam, lalu menyala kembali – setiap perpindahan sakelar membalik keadaan lampu." }],
    dipakai: [{ alat: "Lampu kerja mesin", ket: "Lampu 24 V/220 V pada mesin bubut & frais." }, { alat: "Lampu tangga bengkel", ket: "Sakelar tukar di bawah dan di atas tangga." }, { alat: "Penerangan bengkel", ket: "Beberapa kelompok lampu dengan sakelar seri." }],
    kuis: [
      { q: "Sakelar lampu harus dipasang untuk memutus penghantar…", opsi: ["Fasa (L)", "Netral (N)", "PE", "Boleh mana saja"], benar: 0, bahas: "Memutus L membuat fitting tidak bertegangan saat lampu padam." },
      { q: "Sakelar yang memungkinkan satu lampu dikendalikan dari dua tempat adalah…", opsi: ["Sakelar tukar (hotel)", "Sakelar tunggal", "Sakelar seri", "MCB"], benar: 0, bahas: "Sakelar tukar dipakai berpasangan, misalnya lampu tangga." },
      { q: "Bila sakelar dipasang pada netral, maka saat lampu padam…", opsi: ["Fitting lampu tetap bertegangan (berbahaya saat ganti bohlam)", "Lampu tetap menyala", "MCB langsung trip", "Tidak ada perbedaan"], benar: 0, bahas: "Fasa tetap tersambung ke fitting." },
      { q: "Langkah yang wajib dilakukan sebelum menyambung kabel instalasi adalah…", opsi: ["Mematikan MCB dan memastikan tidak bertegangan dengan alat ukur", "Menyalakan semua lampu", "Melepas kabel PE", "Membuka ELCB lalu menyalakannya kembali"], benar: 0, bahas: "Matikan, kunci, beri label, dan verifikasi bebas tegangan." },
      { q: "Diagram yang menunjukkan setiap kabel dan sambungan secara rinci disebut…", opsi: ["Diagram pengawatan (wiring diagram)", "Diagram satu garis", "Denah bangunan", "Diagram blok"], benar: 0, bahas: "Wiring diagram memperlihatkan semua kabel; diagram satu garis lebih ringkas." },
    ],
    worksheet: ["Gambar wiring diagram satu lampu dengan sakelar tunggal dan satu stop kontak ber-PE dari satu MCB.", "Gambar wiring diagram sakelar tukar untuk lampu tangga dan buat tabel kebenarannya.", "Analisis video: catat 3 praktik keselamatan yang dilakukan teknisi dalam video."],
    ringkasan: ["Sakelar memutus fasa.", "Sakelar seri: 2 kelompok lampu; sakelar tukar: 1 lampu dari 2 tempat.", "Selalu LOTO dan ukur sebelum bekerja."],
  },

  // ------------------------------------------------------------------ 7
  {
    no: 7, slug: "07-elektronika-dasar", judul: "Komponen Elektronika Dasar", cpmk: [3], jenis: "modul", gambar: "assets/img/models/relay.png",
    ringkas: "Resistor, diode dan LED, transistor sebagai switch, relay dan aplikasinya pada mesin.",
    tujuan: ["Mengidentifikasi resistor, diode, LED, transistor, dan relay.", "Menjelaskan fungsi dan aplikasi dasar masing-masing komponen.", "Menghitung resistor seri LED dan membaca kode warna resistor."],
    pemantik: "Sensor proximity pada mesin pres hanya mengeluarkan arus beberapa puluh mA, tetapi harus menggerakkan solenoid valve yang butuh arus jauh lebih besar. Komponen apa yang menjembataninya?",
    materi: [
      { judul: "Resistor dan kode warna", html: `
        <p>Resistor membatasi arus dan membagi tegangan. Nilainya ditandai dengan gelang warna:</p>
        <div class="tabel-gulir"><table><tr><th>Warna</th><th>Angka</th><th>Pengali</th></tr>
        <tr><td>Hitam</td><td>0</td><td>×1</td></tr><tr><td>Coklat</td><td>1</td><td>×10</td></tr><tr><td>Merah</td><td>2</td><td>×100</td></tr>
        <tr><td>Oranye</td><td>3</td><td>×1k</td></tr><tr><td>Kuning</td><td>4</td><td>×10k</td></tr><tr><td>Hijau</td><td>5</td><td>×100k</td></tr>
        <tr><td>Biru</td><td>6</td><td>×1M</td></tr><tr><td>Ungu</td><td>7</td><td>–</td></tr><tr><td>Abu-abu</td><td>8</td><td>–</td></tr><tr><td>Putih</td><td>9</td><td>–</td></tr>
        <tr><td>Emas / Perak</td><td>toleransi ±5% / ±10%</td><td>×0,1 / ×0,01</td></tr></table></div>
        <p>Contoh: coklat–hitam–merah–emas = 1, 0, ×100 = 1.000 Ω = 1 kΩ ±5%.</p>` },
      { judul: "Diode dan LED", html: `
        <p><b>Diode</b> mengalirkan arus satu arah (anoda → katoda). Diode silikon mulai menghantar pada ± 0,7 V. Dipakai sebagai penyearah, pelindung polaritas terbalik, dan <b>diode flyback</b> pada kumparan relay.</p>
        <p><b>LED</b> memancarkan cahaya saat dialiri arus maju; tegangan maju ± 1,8–3,3 V tergantung warna. LED wajib diberi resistor seri:</p>
        <p><span class="rumus">R = (V<sub>sumber</sub> − V<sub>LED</sub>) / I<sub>LED</sub></span></p>` },
      { judul: "Transistor sebagai saklar", html: `
        <p>Transistor NPN memiliki kaki basis (B), kolektor (C), dan emitor (E). Arus basis kecil mengendalikan arus kolektor yang lebih besar.</p>
        <ul><li><b>Cut-off</b> (I<sub>B</sub> = 0): transistor seperti saklar terbuka.</li><li><b>Saturasi</b> (I<sub>B</sub> cukup besar): transistor seperti saklar tertutup.</li></ul>
        <p>Contoh: output mikrokontroler/sensor → resistor basis → transistor → kumparan relay.</p>` },
      { judul: "Relay", html: `
        <p>Relay adalah saklar yang digerakkan elektromagnet. Kumparan bertegangan kecil (misal 12/24 V DC) menggerakkan kontak yang dapat memutus beban lebih besar (misal 220 V AC).</p>
        <ul><li><b>COM</b> – kontak bersama; <b>NO</b> (normally open) – tertutup saat kumparan aktif; <b>NC</b> (normally closed) – terbuka saat kumparan aktif.</li>
        <li>Pasang <b>diode flyback</b> paralel terbalik pada kumparan DC untuk meredam tegangan induksi saat kumparan dimatikan.</li></ul>` },
    ],
    model: [M("elektronika", "Komponen elektronika di breadboard", "Aktifkan “Label”: resistor, diode, LED, transistor, kapasitor. Perhatikan tanda polaritas.", [0.4, -1.2, 1.1]), M("relay", "Relay 12 V", "Klik “Tarik relay”: armatur tertarik, kontak COM pindah dari NC ke NO.", [0.8, -1.4, 0.7])],
    video: [
      { yt: "jO3U_0ClGNs", judul: "Cara kerja transistor sebagai sakelar", kanal: "Khusnul Hidayat", ket: "Kapan transistor dalam kondisi cut-off dan saturasi?" },
      { yt: "uZVi2WXWgzY", judul: "Transistor sebagai saklar", kanal: "Tasdik Darmana", ket: "Komponen apa saja yang dipakai dan apa fungsinya?" },
    ],
    lab: [{ href: "lab/resistor/", judul: "Kode Warna Resistor", ket: "Warna ↔ nilai, 4 & 5 gelang, dengan mode latihan." }],
    contoh: [{ soal: "LED merah (V<sub>LED</sub> = 2 V, I = 20 mA) akan dipasang pada sumber 12 V. Hitung resistor serinya.", langkah: ["R = (12 − 2) / 0,02 = 500 Ω.", "Pilih nilai standar terdekat di atasnya: 510 Ω (atau 560 Ω).", "Daya resistor: P = I²R = 0,02² × 510 ≈ 0,2 W → gunakan resistor ¼ W atau ½ W."], jawab: "R ≈ 510 Ω, ¼–½ W." }],
    dipakai: [{ alat: "Sensor proximity → relay", ket: "Menggerakkan solenoid valve pada jig/fixture." }, { alat: "Lampu indikator LED", ket: "Indikator status mesin 24 V." }, { alat: "Penyearah", ket: "Catu daya DC untuk kontrol mesin." }],
    kuis: [
      { gen: () => { const w = ["Hitam", "Coklat", "Merah", "Oranye", "Kuning", "Hijau", "Biru", "Ungu", "Abu-abu", "Putih"]; const a = 1 + Math.floor(Math.random() * 9); const b = Math.floor(Math.random() * 10); const m = pilih([1, 2, 3]);
        const v = (a * 10 + b) * 10 ** m; const t = (x) => x >= 1e6 ? f(x / 1e6) + " MΩ" : x >= 1e3 ? f(x / 1e3) + " kΩ" : f(x) + " Ω";
        const o = [t(v), t(v / 10), t(v * 10), t((b * 10 + a) * 10 ** m)]; return { q: `Resistor bergelang ${w[a]} – ${w[b]} – ${w[m]} – Emas bernilai…`, opsi: [...new Set(o)].length === 4 ? o : [t(v), t(v / 10), t(v * 10), t(v * 100)], benar: 0, bahas: `${a}, ${b}, pengali 10^${m} → ${t(v)} ±5%.` }; } },
      { q: "Fungsi diode flyback yang dipasang paralel pada kumparan relay adalah…", opsi: ["Meredam tegangan induksi saat kumparan dimatikan", "Menambah arus kumparan", "Menyalakan LED", "Menyearahkan AC menjadi DC"], benar: 0, bahas: "Kumparan menghasilkan lonjakan tegangan balik saat arus diputus; diode menyalurkannya." },
      { q: "Mengapa LED harus diberi resistor seri?", opsi: ["Untuk membatasi arus agar LED tidak rusak", "Agar LED berkedip", "Untuk menaikkan tegangan", "Agar warnanya berubah"], benar: 0, bahas: "Tanpa pembatas, arus LED naik sangat besar dan LED terbakar." },
      { q: "Transistor yang dipakai sebagai saklar bekerja pada daerah…", opsi: ["Cut-off dan saturasi", "Aktif linear saja", "Breakdown", "Reverse"], benar: 0, bahas: "Off = cut-off; on = saturasi." },
      { q: "Kontak NO pada relay akan…", opsi: ["Menutup saat kumparan diberi tegangan", "Selalu tertutup", "Membuka saat kumparan diberi tegangan", "Tidak terpengaruh kumparan"], benar: 0, bahas: "Normally Open: terbuka saat normal, menutup saat relay aktif." },
    ],
    worksheet: ["Baca nilai 5 resistor yang tersedia (atau gambar dari dosen) dan cocokkan dengan pengukuran ohmmeter.", "Hitung resistor seri untuk LED hijau (V = 3 V, I = 15 mA) pada sumber 24 V. Berapa dayanya?", "Gambar rangkaian sensor → transistor → relay → solenoid valve, beri keterangan setiap komponen."],
    ringkasan: ["Resistor: kode warna; LED butuh resistor seri.", "Diode: satu arah; flyback untuk kumparan.", "Transistor: saklar elektronik; relay: saklar elektromagnetik."],
  },

  // ------------------------------------------------------------------ 8
  {
    no: 8, slug: "08-uts", judul: "Ujian Tengah Semester (UTS)", cpmk: [1, 2, 3], jenis: "ujian",
    ringkas: "Kisi-kisi dan latihan UTS untuk pertemuan 1–7.",
    kisi: [
      "K3 kelistrikan: efek arus pada tubuh, fungsi grounding, MCB vs ELCB, warna kabel PUIL, LOTO (P1).",
      "Perhitungan Hukum Ohm, daya, energi, dan biaya listrik (P2).",
      "Rangkaian seri, paralel, dan kombinasi; KCL/KVL (P3).",
      "Prosedur dan keselamatan pengukuran dengan multimeter; membaca hasil ukur (P4).",
      "Listrik AC: frekuensi, nilai rms/puncak, 3 fasa, komponen instalasi tegangan rendah (P5).",
      "Membaca wiring diagram instalasi lampu, sakelar tunggal/seri/tukar (P6).",
      "Komponen elektronika: kode warna resistor, LED, diode, transistor, relay (P7).",
    ],
    dariModul: [1, 2, 3, 4, 5, 6, 7],
  },

  // ------------------------------------------------------------------ 9
  {
    no: 9, slug: "09-elektromagnetisme", judul: "Kemagnetan, Elektromagnetisme & Pengantar Motor Listrik", cpmk: [4], jenis: "modul", gambar: "assets/img/models/motor3f.png",
    ringkas: "Magnet dan medan magnet, elektromagnet, gaya Lorentz, induksi elektromagnetik, dan bagian-bagian motor listrik.",
    tujuan: ["Menjelaskan medan magnet dan elektromagnet.", "Menjelaskan gaya pada penghantar berarus (prinsip motor) dan induksi elektromagnetik (prinsip generator).", "Mengidentifikasi bagian-bagian utama motor listrik dan membaca papan nama secara umum."],
    pemantik: "Kontaktor, relay, solenoid valve, rem elektromagnetik, dan motor listrik bekerja dengan satu prinsip yang sama. Prinsip apakah itu?",
    materi: [
      { judul: "Magnet dan medan magnet", html: `
        <p>Magnet memiliki kutub utara (U) dan selatan (S). Garis gaya magnet keluar dari kutub U dan masuk ke kutub S di luar magnet. Kutub sejenis tolak-menolak, berlainan jenis tarik-menarik. Kuat medan dinyatakan dengan kerapatan fluks <b>B</b> (tesla, T).</p>` },
      { judul: "Elektromagnet", html: `
        <p>Kawat berarus menghasilkan medan magnet di sekelilingnya (arah sesuai <b>kaidah genggaman tangan kanan</b>). Bila kawat digulung menjadi kumparan dan diberi <b>inti besi</b>, medannya menjadi jauh lebih kuat – inilah <b>elektromagnet</b>.</p>
        <p>Aplikasi: kumparan kontaktor dan relay, solenoid valve, rem/kopling elektromagnetik, pengangkat magnet (lifting magnet).</p>
        <p>Lihat model kontaktor di bawah: saat kumparan diberi tegangan, armatur (besi bergerak) tertarik ke inti tetap.</p>` },
      { judul: "Gaya Lorentz – prinsip motor", html: `
        <p>Penghantar berarus di dalam medan magnet mengalami gaya: <span class="rumus">F = B × I × L</span> (B dalam T, I dalam A, L panjang penghantar dalam m). Arah gaya mengikuti <b>kaidah tangan kiri Fleming</b>: telunjuk = medan, jari tengah = arus, ibu jari = gaya/gerak.</p>` },
      { judul: "Induksi elektromagnetik – prinsip generator", html: `
        <p>Bila fluks magnet yang melingkupi kumparan <b>berubah</b> (magnet digerakkan atau arus berubah), timbul tegangan induksi (Hukum Faraday). Arahnya mengikuti <b>kaidah tangan kanan Fleming</b>. Prinsip ini dipakai pada generator, transformator, dan juga terjadi di rotor motor induksi.</p>` },
      { judul: "Bagian-bagian motor listrik", html: `
        <div class="tabel-gulir"><table><tr><th>Bagian</th><th>Fungsi</th></tr>
        <tr><td>Stator</td><td>Bagian diam berisi inti laminasi dan belitan; menghasilkan medan magnet</td></tr>
        <tr><td>Rotor</td><td>Bagian berputar yang terhubung ke poros</td></tr>
        <tr><td>Celah udara</td><td>Jarak sempit antara stator dan rotor</td></tr>
        <tr><td>Poros &amp; pasak</td><td>Menyalurkan torsi ke beban (puli, kopling, roda gigi)</td></tr>
        <tr><td>Bantalan (bearing)</td><td>Menumpu poros agar berputar lancar</td></tr>
        <tr><td>Kipas &amp; tudung kipas</td><td>Mendinginkan motor</td></tr>
        <tr><td>Rangka bersirip</td><td>Rumah stator sekaligus pendingin</td></tr>
        <tr><td>Kotak terminal</td><td>Tempat penyambungan kabel suplai</td></tr>
        <tr><td>Papan nama</td><td>Data teknik: daya, tegangan, arus, putaran, frekuensi, cos φ, IP, kelas isolasi</td></tr></table></div>` },
    ],
    model: [
      M("kontaktor", "Kontaktor – contoh elektromagnet", "Klik “Beri tegangan kumparan”, lalu aktifkan tembus pandang untuk melihat armatur tertarik ke inti besi."),
      M("motor_dc", "Motor DC sederhana – prinsip gaya Lorentz", "Klik “Putar”: kumparan jangkar berputar karena gaya pada kawat berarus di antara kutub U–S; komutator membalik arah arus setiap ½ putaran.", [0.6, -1.4, 0.9]),
      M("motor3f", "Motor listrik – bagian-bagiannya", "Klik “Bongkar” untuk melihat stator, rotor, bantalan, dan kipas. Aktifkan “Label” untuk nama bagian.", [1.0, -1.4, 0.7]),
    ],
    video: [
      { yt: "aBBgKMZTTMc", judul: "Kaidah tangan kiri Fleming – arah arus, gaya, medan magnet", kanal: "Anisa Nurul Hidayat", ket: "Peragakan kaidah tangan kiri dan tuliskan arti tiap jari." },
      { yt: "BeYHcg5l_E0", judul: "Kaidah tangan kiri Fleming", kanal: "wahyu wibowo channel", ket: "Hubungkan kaidah ini dengan prinsip kerja motor." },
    ],
    lab: [],
    contoh: [{ soal: "Penghantar sepanjang 0,2 m membawa arus 10 A dalam medan magnet 0,8 T (tegak lurus). Hitung gayanya.", langkah: ["F = B × I × L.", "F = 0,8 × 10 × 0,2 = 1,6 N."], jawab: "F = 1,6 N." }],
    dipakai: [{ alat: "Solenoid valve", ket: "Elektromagnet menggeser spool katup pneumatik/hidrolik." }, { alat: "Rem motor elektromagnetik", ket: "Pada hoist dan conveyor." }, { alat: "Motor penggerak", ket: "Gaya Lorentz memutar rotor." }],
    kuis: [
      { q: "Kaidah yang dipakai untuk menentukan arah gaya pada penghantar berarus dalam medan magnet (prinsip motor) adalah…", opsi: ["Kaidah tangan kiri Fleming", "Kaidah tangan kanan Fleming", "Hukum Ohm", "Hukum Kirchhoff"], benar: 0, bahas: "Tangan kiri = motor; tangan kanan = generator." },
      { q: "Fungsi inti besi pada kumparan elektromagnet adalah…", opsi: ["Memperkuat medan magnet", "Mengurangi arus", "Menyearahkan arus", "Mendinginkan kumparan"], benar: 0, bahas: "Besi memiliki permeabilitas tinggi sehingga fluks jauh lebih besar." },
      { q: "Tegangan induksi timbul pada kumparan jika…", opsi: ["Fluks magnet yang melingkupinya berubah", "Fluks magnet konstan", "Kumparan diberi isolasi", "Kumparan dipanaskan"], benar: 0, bahas: "Hukum Faraday: ggl induksi sebanding laju perubahan fluks." },
      { q: "Bagian motor yang berputar dan terhubung ke poros disebut…", opsi: ["Rotor", "Stator", "Kotak terminal", "Rangka"], benar: 0, bahas: "Stator diam, rotor berputar." },
      { gen: () => { const B = pilih([0.5, 0.8, 1.2]); const I = pilih([5, 10, 20]); const L = pilih([0.1, 0.2, 0.3]); const F = B * I * L;
        return { q: `Penghantar ${f(L)} m membawa arus ${I} A dalam medan ${f(B)} T (tegak lurus). Gaya yang dialami…`, opsi: opsiAngka(F, [B * I / L, I * L / B, F * 10], "N"), benar: 0, bahas: `F = B·I·L = ${f(B)}×${I}×${f(L)} = ${f(F)} N.` }; } },
    ],
    worksheet: ["Gambar garis gaya magnet di sekitar magnet batang dan di sekitar kumparan berarus.", "Sebutkan 5 peralatan di bengkel yang memakai elektromagnet dan jelaskan fungsinya.", "Dengan model 3D motor, tuliskan nama dan fungsi minimal 8 bagian motor."],
    ringkasan: ["Arus listrik menghasilkan medan magnet; inti besi memperkuatnya.", "Motor: F = B·I·L (tangan kiri). Generator: perubahan fluks → tegangan induksi (tangan kanan).", "Motor: stator, rotor, poros, bantalan, kipas, kotak terminal, papan nama."],
  },

  // ------------------------------------------------------------------ 10
  {
    no: 10, slug: "10-motor-1-fasa", judul: "Motor Listrik 1 Fasa dan Aplikasinya", cpmk: [4], jenis: "modul", gambar: "assets/img/models/motor1f.png",
    ringkas: "Starting motor 1 fasa, kapasitor start/run, arah putaran, dan aplikasi pada pompa, fan, kompresor.",
    tujuan: ["Menjelaskan mengapa motor induksi 1 fasa memerlukan sistem starting.", "Menjelaskan fungsi kapasitor start, kapasitor run, dan saklar sentrifugal.", "Menjelaskan cara membalik arah putaran dan aplikasi motor 1 fasa pada peralatan teknik mesin."],
    pemantik: "Pompa air di bengkel hanya <b>berdengung</b> tetapi tidak berputar. Anehnya, bila porosnya diputar dengan tangan, motor langsung jalan. Komponen apa yang kemungkinan rusak?",
    materi: [
      { judul: "Mengapa perlu sistem starting?", html: `
        <p>Satu belitan yang dialiri arus AC 1 fasa hanya menghasilkan medan magnet yang <b>berdenyut</b> (membesar-mengecil), bukan berputar. Akibatnya rotor tidak mendapat torsi awal. Setelah berputar, motor dapat terus berjalan.</p>
        <p>Solusinya: tambahkan <b>belitan bantu</b> yang arusnya digeser fasanya (biasanya dengan kapasitor) sehingga terbentuk medan putar saat start.</p>` },
      { judul: "Jenis motor 1 fasa", html: `
        <div class="tabel-gulir"><table><tr><th>Jenis</th><th>Ciri</th><th>Contoh aplikasi</th></tr>
        <tr><td>Kapasitor start</td><td>Kapasitor start (µF besar) + saklar sentrifugal yang memutus belitan bantu saat putaran ± 70–80% nominal; torsi start besar</td><td>Kompresor, pompa air</td></tr>
        <tr><td>Kapasitor run (PSC)</td><td>Kapasitor kecil terpasang permanen; halus dan efisien, torsi start rendah</td><td>Kipas angin, blower</td></tr>
        <tr><td>Kapasitor start–kapasitor run</td><td>Gabungan keduanya; torsi start besar dan efisien</td><td>Kompresor, mesin perkakas kecil</td></tr>
        <tr><td>Shaded pole</td><td>Kumparan bayangan; sangat sederhana, daya kecil</td><td>Kipas kecil, pendingin</td></tr>
        <tr><td>Motor universal</td><td>Belitan seri, sikat-komutator; bisa AC/DC, putaran tinggi</td><td>Bor tangan, gerinda tangan, blender</td></tr></table></div>` },
      { judul: "Membalik arah putaran", html: `
        <p>Arah putaran motor kapasitor dibalik dengan <b>menukar ujung sambungan belitan bantu</b> (atau belitan utama) – bukan dengan menukar kabel L dan N dari stop kontak.</p>
        <p>Pada motor universal, arah dibalik dengan menukar sambungan sikat (jangkar) terhadap belitan medan.</p>` },
      { judul: "Gangguan umum", html: `
        <ul><li>Berdengung, tidak berputar, tetapi jalan bila didorong → kapasitor start rusak atau saklar sentrifugal tidak menutup.</li>
        <li>Jalan tetapi cepat panas dan MCB trip → saklar sentrifugal tidak membuka (belitan bantu terus aktif) atau bantalan macet.</li>
        <li>Tidak ada respons sama sekali → suplai putus, sekring/MCB, atau belitan utama putus.</li></ul>` },
    ],
    model: [M("motor1f", "Motor 1 fasa kapasitor start", "Klik “Saklar sentrifugal”: saat putaran naik, bobot terlempar keluar dan kontak membuka (belitan bantu terputus). Aktifkan tembus pandang.", [1.0, -1.4, 0.7]), M("pompa", "Aplikasi: pompa air sentrifugal", "Klik “Jalankan pompa”, lalu aktifkan tembus pandang untuk melihat impeler berputar.", [0.8, -1.4, 0.7])],
    video: [
      { yt: "KgcegVMe1-Y", judul: "Motor 1 phase dengan saklar sentrifugal", kanal: "Aroel Electric DIY", ket: "Kapan saklar sentrifugal membuka?" },
      { yt: "ogf9gQ3btqY", judul: "Membalik putaran motor 1 phase", kanal: "Borneo Madhani Electrical", ket: "Sambungan apa yang ditukar untuk membalik putaran?" },
    ],
    lab: [],
    contoh: [{ soal: "Studi kasus: kompresor 1 fasa di bengkel berdengung saat dinyalakan, lalu MCB trip setelah beberapa detik. Tentukan langkah pemeriksaan.", langkah: ["Matikan dan LOTO, buang muatan kapasitor sebelum disentuh.", "Periksa kapasitor start (fisik menggembung? ukur kapasitansi dengan multimeter yang memiliki fitur µF).", "Periksa saklar sentrifugal dan belitan bantu (continuity).", "Putar poros dengan tangan untuk memastikan tidak macet (bantalan, beban mekanik)."], jawab: "Kemungkinan terbesar: kapasitor start rusak; periksa juga saklar sentrifugal dan beban mekanik." }],
    dipakai: [{ alat: "Pompa air", ket: "Motor kapasitor start." }, { alat: "Kompresor kecil", ket: "Torsi start besar dibutuhkan." }, { alat: "Kipas/blower", ket: "Motor PSC atau shaded pole." }, { alat: "Bor & gerinda tangan", ket: "Motor universal." }],
    kuis: [
      { q: "Motor induksi 1 fasa tanpa belitan bantu tidak dapat start sendiri karena…", opsi: ["Medan magnetnya berdenyut, bukan berputar", "Tegangannya terlalu kecil", "Rotornya terlalu berat", "Frekuensinya 50 Hz"], benar: 0, bahas: "Medan berdenyut tidak menghasilkan torsi awal." },
      { q: "Cara yang benar membalik arah putaran motor kapasitor 1 fasa adalah…", opsi: ["Menukar ujung sambungan belitan bantu", "Menukar kabel L dan N di stop kontak", "Mengganti kapasitor dengan yang lebih besar", "Menurunkan tegangan"], benar: 0, bahas: "Membalik hubungan belitan bantu membalik arah medan putar." },
      { q: "Fungsi saklar sentrifugal pada motor kapasitor start adalah…", opsi: ["Memutus belitan bantu dan kapasitor start setelah motor mencapai putaran tertentu", "Menambah kecepatan motor", "Melindungi dari hubung singkat", "Membalik arah putaran"], benar: 0, bahas: "Setelah ± 70–80% putaran, belitan bantu tidak diperlukan lagi." },
      { q: "Motor berdengung, tidak berputar, tetapi langsung jalan bila porosnya didorong. Penyebab paling mungkin…", opsi: ["Kapasitor start rusak", "Bantalan aus", "Tegangan terlalu tinggi", "Kipas patah"], benar: 0, bahas: "Tanpa kapasitor, tidak ada medan putar saat start." },
      { q: "Motor yang umum dipakai pada bor tangan dan gerinda tangan adalah…", opsi: ["Motor universal", "Motor shaded pole", "Motor induksi 3 fasa", "Motor sinkron"], benar: 0, bahas: "Motor universal: putaran tinggi dan torsi besar untuk ukurannya." },
    ],
    worksheet: ["Gambar rangkaian motor kapasitor start: belitan utama, belitan bantu, kapasitor, saklar sentrifugal.", "Identifikasi jenis motor pada 3 peralatan di rumah/bengkel (lihat papan namanya).", "Studi kasus: susun langkah troubleshooting pompa air yang tidak mau berputar."],
    ringkasan: ["1 fasa butuh belitan bantu + kapasitor untuk start.", "Saklar sentrifugal memutus belitan bantu setelah start.", "Balik arah: tukar belitan bantu, bukan L–N."],
  },

  // ------------------------------------------------------------------ 11
  {
    no: 11, slug: "11-motor-3-fasa", judul: "Motor Induksi 3 Fasa", cpmk: [4], jenis: "modul", gambar: "assets/img/models/terminal_box.png",
    ringkas: "Prinsip medan putar, terminal motor, hubungan star-delta, arah putaran, dan membaca nameplate.",
    tujuan: ["Menjelaskan prinsip medan putar dan kerja motor induksi 3 fasa.", "Menjelaskan terminal motor dan hubungan bintang (Y) dan segitiga (Δ).", "Menginterpretasikan papan nama (nameplate) motor."],
    pemantik: "Motor conveyor baru dipasang tetapi berputar <b>terbalik</b>. Teknisi hanya menukar dua kabel dan masalah selesai. Mengapa cara itu berhasil?",
    materi: [
      { judul: "Medan putar", html: `
        <p>Tiga belitan stator yang ditempatkan bergeser 120° dan dialiri arus 3 fasa (bergeser 120° listrik) menghasilkan <b>medan magnet yang berputar</b> dengan kecepatan sinkron:</p>
        <p><span class="rumus">n<sub>s</sub> = 120 × f / p</span> (rpm; f = frekuensi, p = jumlah kutub)</p>
        <p>Medan putar memotong batang rotor sangkar → timbul tegangan dan arus induksi di rotor → gaya Lorentz memutar rotor. Rotor selalu sedikit lebih lambat dari medan; selisihnya disebut <b>slip</b>:</p>
        <p><span class="rumus">s = (n<sub>s</sub> − n<sub>r</sub>) / n<sub>s</sub> × 100%</span></p>` },
      { judul: "Terminal motor dan hubungan Y/Δ", html: `
        <p>Kotak terminal berisi 6 terminal: <b>U1 V1 W1</b> (awal belitan) dan <b>U2 V2 W2</b> (akhir belitan, tersusun W2 U2 V2 agar mudah di-jumper).</p>
        <div class="tabel-gulir"><table><tr><th></th><th>Bintang (Y)</th><th>Segitiga (Δ)</th></tr>
        <tr><td>Jumper</td><td>W2–U2–V2 disatukan</td><td>U1–W2, V1–U2, W1–V2 (tiga jumper vertikal)</td></tr>
        <tr><td>Tegangan per belitan</td><td>V<sub>LL</sub> / √3</td><td>V<sub>LL</sub></td></tr>
        <tr><td>Arus saluran</td><td>= arus belitan</td><td>√3 × arus belitan</td></tr></table></div>
        <p>Papan nama <b>Δ/Y 220/380 V</b> artinya: hubung Δ bila jaringan 220 V antarfasa, hubung <b>Y bila jaringan 380 V</b> (umum di Indonesia). Papan nama <b>Δ/Y 380/660 V</b> (atau 400/690 V) → pada jaringan 380/400 V dihubung Δ (dan dapat memakai starter bintang-segitiga).</p>` },
      { judul: "Arah putaran", html: `<p>Arah putaran dibalik dengan <b>menukar dua dari tiga fasa</b> (misal L1 ↔ L3). Urutan fasa berubah sehingga medan putar berbalik arah. Prinsip ini dipakai pada rangkaian forward–reverse (pertemuan 14).</p>` },
      { judul: "Membaca papan nama", html: `
        <p>Contoh pada model 3D: <i>1,5 kW · 4 kutub · 50 Hz · Δ/Y 220/380 V · 6,1/3,5 A · 1420 rpm · cos φ 0,82 · IP55 · Isolasi F · S1</i></p>
        <ul><li><b>1,5 kW</b> – daya <u>keluaran</u> mekanik pada poros.</li><li><b>6,1/3,5 A</b> – arus nominal pada hubungan Δ/Y → setelan TOR untuk Y pada 380 V ± 3,5 A.</li>
        <li><b>1420 rpm</b> – putaran nominal (n<sub>s</sub> = 1500 rpm → slip ± 5%).</li><li><b>cos φ</b> – faktor daya. <b>IP55</b> – proteksi debu &amp; semprotan air. <b>Isolasi F</b> – batas suhu belitan 155 °C. <b>S1</b> – kerja kontinu.</li></ul>` },
    ],
    model: [M("motor3f", "Motor induksi 3 fasa", "Aktifkan “Label” dan putar model: papan nama ada di sisi depan, kotak terminal di atas (jumper bintang terpasang). Klik “Bongkar” untuk melihat rotor sangkar.", [1.0, -1.4, 0.7]), M("terminal_box", "Kotak terminal: jumper Y dan Δ", "Klik “Pasang bintang” dan “Pasang segitiga” untuk melihat posisi plat jumper.", [0.3, -1.0, 1.4])],
    video: [
      { yt: "Tm6O1LjMmmI", judul: "Medan putar motor induksi 3 fasa", kanal: "Hanny Tumbelaka", ket: "Bagaimana tiga arus fasa membentuk medan putar?" },
      { yt: "1HEulU2cs-Q", judul: "Pengaruh rangkaian bintang-delta pada motor 3 fasa", kanal: "Dipo Link", ket: "Bandingkan arus dan tegangan belitan pada Y dan Δ." },
    ],
    lab: [{ href: "lab/terminal-box/", judul: "Terminal Box Y/Δ", ket: "Pasang jumper sesuai papan nama, lihat akibat salah sambung, balik arah putaran." }],
    contoh: [{ soal: "Motor 4 kutub, 50 Hz, putaran nominal 1420 rpm, 380 V, 3,5 A, cos φ 0,82, daya keluaran 1,5 kW. Hitung n<sub>s</sub>, slip, daya masukan, dan efisiensi.", langkah: ["n<sub>s</sub> = 120 × 50 / 4 = 1500 rpm.", "s = (1500 − 1420)/1500 = 5,3%.", "P<sub>in</sub> = √3 × V × I × cos φ = 1,732 × 380 × 3,5 × 0,82 ≈ 1.889 W.", "η = 1.500 / 1.889 ≈ 79%."], jawab: "n<sub>s</sub> = 1500 rpm; s ≈ 5,3%; P<sub>in</sub> ≈ 1,89 kW; η ≈ 79%." }],
    dipakai: [{ alat: "Conveyor", ket: "Membutuhkan forward–reverse." }, { alat: "Mesin bubut & frais", ket: "Motor spindel dan pompa coolant." }, { alat: "Pompa & kompresor industri", ket: "Motor 3 fasa daya besar." }],
    kuis: [
      { gen: () => { const fr = pilih([50, 60]); const p = pilih([2, 4, 6, 8]); const ns = 120 * fr / p;
        return { q: `Motor induksi ${p} kutub dicatu ${fr} Hz. Kecepatan sinkronnya…`, opsi: opsiAngka(ns, [60 * fr / p, 120 * p / fr, ns * 2], "rpm", 0), benar: 0, bahas: `n<sub>s</sub> = 120×${fr}/${p} = ${ns} rpm.` }; } },
      { gen: () => { const ns = pilih([1500, 3000, 1000]); const nr = ns - pilih([40, 60, 80, 100]); const s = (ns - nr) / ns * 100;
        return { q: `n<sub>s</sub> = ${ns} rpm, putaran rotor ${nr} rpm. Slip motor…`, opsi: opsiAngka(s, [100 - s, (ns - nr) / nr * 1000, s * 10], "%", 1), benar: 0, bahas: `s = (${ns}−${nr})/${ns} = ${f(s, 1)}%.` }; } },
      { q: "Cara membalik arah putaran motor 3 fasa adalah…", opsi: ["Menukar dua dari tiga fasa suplai", "Menukar ketiga fasa sekaligus secara berurutan (L1→L2→L3→L1)", "Mengubah hubungan Y menjadi Δ", "Menukar fasa dengan PE"], benar: 0, bahas: "Menukar dua fasa membalik urutan fasa → medan putar berbalik." },
      { q: "Motor dengan papan nama Δ/Y 220/380 V akan dipasang pada jaringan 380 V antarfasa. Hubungan yang benar…", opsi: ["Bintang (Y)", "Segitiga (Δ)", "Bebas", "Tidak bisa dipakai"], benar: 0, bahas: "Y untuk tegangan yang lebih besar (380 V)." },
      { q: "Motor berputar 2.900 rpm pada 50 Hz. Jumlah kutubnya…", opsi: ["2 kutub", "4 kutub", "6 kutub", "8 kutub"], benar: 0, bahas: "n<sub>s</sub> terdekat di atas 2.900 adalah 3.000 rpm → p = 120×50/3000 = 2." },
    ],
    worksheet: ["Gambar posisi jumper pada kotak terminal untuk hubungan Y dan Δ.", "Catat data papan nama sebuah motor di bengkel dan jelaskan arti setiap data.", "Hitung slip dan efisiensi motor tersebut (jika data cukup)."],
    ringkasan: ["n<sub>s</sub> = 120f/p; slip = (n<sub>s</sub> − n<sub>r</sub>)/n<sub>s</sub>.", "Y: W2-U2-V2 dijumper; Δ: U1-W2, V1-U2, W1-V2.", "Balik putaran: tukar dua fasa."],
  },

  // ------------------------------------------------------------------ 12
  {
    no: 12, slug: "12-komponen-kontrol", judul: "Komponen Kontrol Motor", cpmk: [5], jenis: "modul", gambar: "assets/img/models/kontaktor.png",
    ringkas: "MCB, push button, magnetic contactor, thermal overload relay, auxiliary contact, dan self-holding.",
    tujuan: ["Mengidentifikasi fungsi MCB, push button, kontaktor, TOR, dan lampu indikator.", "Membaca penomoran terminal (A1–A2, 1/L1–2/T1, 13–14, 95–96, 97–98).", "Menjelaskan prinsip self-holding (pengunci)."],
    pemantik: "Mengapa motor conveyor tetap berputar setelah tombol START dilepas, padahal tombol START adalah tombol tekan yang kembali sendiri?",
    materi: [
      { judul: "Push button dan emergency stop", html: `
        <ul><li><b>START</b> – umumnya hijau, kontak <b>NO</b> (13–14).</li>
        <li><b>STOP</b> – umumnya merah, kontak <b>NC</b> (11–12 atau 21–22). Dipakai NC agar bila kabel putus, rangkaian ikut terputus (<i>fail-safe</i>).</li>
        <li><b>Emergency stop</b> – kepala jamur merah dengan latar kuning, kontak NC, <b>terkunci</b> saat ditekan; dilepas dengan diputar/ditarik.</li></ul>` },
      { judul: "Kontaktor magnet", html: `
        <p>Kontaktor adalah saklar elektromagnetik untuk beban daya besar (motor). Bagian utamanya:</p>
        <ul><li><b>Kumparan A1–A2</b> – bila diberi tegangan, armatur tertarik ke inti besi.</li>
        <li><b>Kontak utama</b> 1/L1–2/T1, 3/L2–4/T2, 5/L3–6/T3 – menghubungkan suplai ke motor.</li>
        <li><b>Kontak bantu</b> 13–14 (NO), 21–22 (NC) – untuk rangkaian kontrol (pengunci, interlock, lampu).</li>
        <li>Rating <b>AC-3</b> menunjukkan kemampuan menghidupkan/mematikan motor induksi rotor sangkar.</li></ul>` },
      { judul: "Thermal Overload Relay (TOR)", html: `
        <p>TOR melindungi motor dari <b>beban lebih</b>. Arus motor melewati elemen pemanas di sekitar bimetal; bila arus terlalu besar dalam waktu tertentu, bimetal melengkung dan menggerakkan mekanisme trip.</p>
        <ul><li>Dial disetel ± sama dengan <b>arus nominal motor</b> di papan nama.</li>
        <li>Kontak <b>95–96 (NC)</b> dipasang seri pada rangkaian kumparan kontaktor → saat trip, kontaktor lepas.</li>
        <li>Kontak <b>97–98 (NO)</b> untuk lampu/sinyal overload.</li>
        <li>Tombol <b>RESET</b> ditekan setelah bimetal dingin dan penyebab overload diatasi.</li></ul>
        <div class="catatan"><p>TOR tidak melindungi dari hubung singkat – itu tugas MCB/sekring.</p></div>` },
      { judul: "Self-holding (pengunci)", html: `
        <p>Kontak bantu NO kontaktor (K1 13–14) dipasang <b>paralel</b> dengan tombol START.</p>
        <ol class="langkah-daftar"><li>START ditekan → kumparan K1 mendapat tegangan → K1 menarik.</li><li>Kontak K1 13–14 ikut menutup, menjadi jalur pengganti tombol START.</li>
        <li>START dilepas → arus tetap mengalir lewat 13–14 → K1 tetap menarik (terkunci).</li><li>STOP (NC) ditekan → jalur terputus → K1 lepas → 13–14 membuka → kunci hilang.</li></ol>` },
      { judul: "Lampu indikator (IEC 60204-1)", html: `<p>Merah = bahaya/darurat · Kuning = kondisi tidak normal (misal overload) · Hijau = normal · Biru = wajib tindakan · Putih = netral/informasi. Pada web ini: H1 hijau = motor JALAN, H2 kuning = OVERLOAD.</p>` },
    ],
    model: [
      M("kontaktor", "Kontaktor magnet", "Klik “Beri tegangan kumparan”: indikator di jendela depan masuk. Aktifkan tembus pandang untuk melihat jembatan kontak menutup."),
      M("tor", "Thermal overload relay", "Klik “Trip”: bimetal melengkung, batang trip terdorong, bendera oranye muncul. Lalu klik “Reset”."),
      M("tombol", "Stasiun tombol tekan", "Bandingkan blok kontak NO (START, hijau) dan NC (STOP, merah) dengan tembus pandang."),
    ],
    video: [
      { yt: "duS_viOPU2Q", judul: "Bagian-bagian dan cara kerja TOR (thermal overload relay)", kanal: "AnantaChannel", ket: "Sebutkan bagian TOR dan fungsi kontak 95-96 / 97-98." },
      { yt: "JnUVPKnJ1Xg", judul: "Pemasangan kabel dan cara kerja TOR serta kontaktor self holding", kanal: "Java Yanto", ket: "Tunjukkan kontak self-holding pada video." },
    ],
    lab: [{ href: "lab/dol/", judul: "Simulator DOL", ket: "Rasakan self-holding: tekan START, lepas, lalu STOP." }],
    contoh: [{ soal: "Motor 3,5 A dilindungi TOR dengan rentang 2,5–4 A. Ke mana dial disetel? Apa yang terjadi jika disetel 2,5 A?", langkah: ["Setel dial ± arus nominal: 3,5 A.", "Bila disetel 2,5 A, TOR menganggap arus normal 3,5 A sebagai beban lebih (140%).", "Akibatnya TOR akan sering trip walau motor normal (nuisance trip)."], jawab: "Setel 3,5 A; setelan terlalu rendah menyebabkan trip palsu, terlalu tinggi membuat motor tidak terlindungi." }],
    dipakai: [{ alat: "Panel mesin bubut", ket: "Kontaktor spindel dan pompa coolant." }, { alat: "Kompresor", ket: "TOR melindungi motor saat tekanan/beban berlebih." }, { alat: "Conveyor", ket: "Emergency stop di sepanjang lintasan." }],
    kuis: [
      { q: "Kontak bantu NO pada kontaktor yang umum dipakai untuk self-holding bernomor…", opsi: ["13–14", "95–96", "A1–A2", "1/L1–2/T1"], benar: 0, bahas: "13–14 = kontak bantu NO; 95–96 = NC TOR; A1–A2 = kumparan." },
      { q: "Tombol STOP memakai kontak NC agar…", opsi: ["Bila kabel kontrol putus, motor ikut berhenti (fail-safe)", "Hemat kabel", "Motor berputar lebih cepat", "Dapat mengunci sendiri"], benar: 0, bahas: "Prinsip aman: kegagalan kabel menghasilkan kondisi berhenti." },
      { q: "Dial TOR disetel sebesar…", opsi: ["Arus nominal motor pada papan nama", "Arus start motor", "Arus MCB", "10× arus nominal"], benar: 0, bahas: "TOR melindungi dari arus di atas nominal." },
      { q: "Kontak TOR yang dipasang seri dengan kumparan kontaktor adalah…", opsi: ["95–96 (NC)", "97–98 (NO)", "13–14 (NO)", "A1–A2"], benar: 0, bahas: "Saat trip, 95–96 membuka sehingga kontaktor lepas." },
      { q: "Fungsi self-holding adalah…", opsi: ["Menjaga kontaktor tetap menarik setelah tombol START dilepas", "Melindungi motor dari hubung singkat", "Membalik arah putaran", "Menurunkan arus start"], benar: 0, bahas: "Kontak 13–14 menggantikan peran START setelah dilepas." },
    ],
    worksheet: ["Gambar simbol IEC untuk: kumparan kontaktor, kontak NO, kontak NC, TOR (elemen termal & kontak 95–96), push button NO/NC, lampu.", "Tuliskan urutan kerja self-holding dalam 5 langkah dengan kata-katamu sendiri.", "Amati model 3D kontaktor: sebutkan bagian yang bergerak saat kumparan diberi tegangan."],
    ringkasan: ["START = NO hijau; STOP = NC merah; E-stop = NC terkunci.", "Kontaktor: A1–A2, kontak utama L/T, bantu 13–14 (NO) & 21–22 (NC).", "TOR: setel = I nominal; 95–96 seri dengan kumparan.", "Self-holding: 13–14 paralel dengan START."],
  },

  // ------------------------------------------------------------------ 13
  {
    no: 13, slug: "13-dol-starter", judul: "Direct-On-Line (DOL) Starter", cpmk: [4, 5], jenis: "modul", gambar: "assets/img/models/panel_dol.png", k3: true,
    ringkas: "Power circuit dan control circuit DOL, urutan kerja start-stop, fungsi overload dan proteksi.",
    tujuan: ["Membaca dan menjelaskan power circuit DOL.", "Membaca dan menjelaskan control circuit DOL.", "Menjelaskan urutan kerja start, stop, dan overload beserta aspek K3."],
    pemantik: "Motor pompa 1,5 kW dinyalakan langsung (DOL). Saat start, arusnya bisa 6× arus nominal. Mengapa MCB tidak trip? Mengapa motor besar tidak dianjurkan memakai DOL?",
    materi: [
      { judul: "Apa itu DOL?", html: `<p>Starter DOL menghubungkan motor <b>langsung ke tegangan penuh</b> melalui kontaktor. Sederhana dan murah, tetapi arus start besar (± 5–8 × I<sub>nominal</sub>) dan torsi start mengentak. Umumnya dipakai untuk motor daya kecil (sering disebut hingga sekitar 5,5–7,5 kW, tergantung kemampuan jaringan dan aturan setempat). Motor lebih besar memakai starter bintang-segitiga, soft starter, atau inverter.</p>` },
      { judul: "Rangkaian daya (power circuit)", html: `
        <p><b>L1, L2, L3 → Q1 (MCB 3 kutub) → K1 kontak utama (1-2, 3-4, 5-6) → F3 TOR → U1, V1, W1 motor M1</b>, ditambah PE ke bodi motor.</p>
        <ul><li>Q1 – proteksi hubung singkat kabel & motor (kurva C/D atau MPCB).</li><li>K1 – menyambung/memutus motor.</li><li>F3 – proteksi beban lebih.</li></ul>` },
      { judul: "Rangkaian kontrol (control circuit)", html: `
        <pre class="kartu mono" style="overflow:auto;font-size:.85rem;line-height:1.35">
 L ──F2──F3(95-96)──S1 STOP(NC)──┬──S2 START(NO)──┬──K1 (A1-A2)── N
                                  └──K1 (13-14)────┤
                                                   └──H1 JALAN ─── N
 L ──F2──F3(97-98)──H2 OVERLOAD── N</pre>
        <p>Penomoran komponen mengikuti IEC 81346: <b>Q</b> pengaman/pemutus daya, <b>K</b> kontaktor/relay, <b>F</b> pengaman, <b>S</b> tombol/saklar, <b>H</b> lampu, <b>M</b> motor, <b>X</b> terminal.</p>` },
      { judul: "Urutan kerja", html: `
        <ol class="langkah-daftar"><li>Q1 dan F2 ON. Lampu belum menyala, motor diam.</li><li>S2 START ditekan → arus melalui F2, 95–96, S1, S2 ke kumparan K1 → K1 menarik.</li>
        <li>Kontak utama K1 menutup → motor berputar; K1 13–14 menutup → self-holding; H1 menyala.</li><li>S1 STOP ditekan → kumparan K1 kehilangan tegangan → K1 lepas → motor berhenti, H1 padam.</li>
        <li>Saat beban lebih → bimetal F3 memanas → 95–96 membuka (K1 lepas, motor berhenti) dan 97–98 menutup (H2 menyala).</li><li>Setelah penyebab diatasi dan bimetal dingin → tekan RESET F3 → siap di-start kembali.</li></ol>` },
      { judul: "Aspek K3", html: `<div class="catatan k3"><ul><li>Pastikan PE motor dan panel tersambung.</li><li>Jangan menyetel TOR jauh di atas arus nominal hanya agar “tidak trip”.</li><li>Setelah TOR trip, <b>cari penyebabnya</b> (beban macet, bantalan, fasa hilang) sebelum reset.</li><li>Lakukan pengujian rangkaian kontrol tanpa beban motor terlebih dahulu.</li></ul></div>` },
    ],
    model: [M("panel_dol", "Panel starter DOL", "Coba klip “START motor”, “STOP motor”, “Simulasi overload”, dan “Reset TOR”. Aktifkan “Label” untuk nama komponen.", [0.35, -1.6, 0.35])],
    video: [
      { yt: "FjFEPy7oZsQ", judul: "Belajar membaca wiring diagram kontrol listrik – rangkaian DOL", kanal: "JAGO LISTRIK", ket: "Cocokkan diagram di video dengan diagram modul ini." },
      { yt: "29rrHywDc_w", judul: "Praktik rangkaian DOL motor 3 fasa menggunakan TOR", kanal: "ridwan aliwaryono (SMKN 2 Pamekasan)", ket: "Catat urutan pengawatan dan pengujian yang dilakukan." },
    ],
    lab: [{ href: "lab/dol/", judul: "Simulator DOL", ket: "Operasikan panel, amati jalur arus pada diagram, dan uji overload." }],
    contoh: [{ soal: "Motor 3,5 A, arus start ± 6 × I<sub>n</sub>. Dilindungi MCB 3 kutub C10. Apakah MCB trip saat start?", langkah: ["Arus start ≈ 6 × 3,5 = 21 A.", "MCB kurva C: trip magnetik seketika pada 5–10 × I<sub>n</sub> = 50–100 A.", "21 A < 50 A, dan lamanya start hanya beberapa detik (belum cukup memanaskan bimetal MCB).", "Jadi MCB C10 tidak trip saat start normal."], jawab: "Tidak trip – itulah alasan memilih kurva C untuk motor." }],
    dipakai: [{ alat: "Pompa air & coolant", ket: "DOL paling umum." }, { alat: "Kompresor kecil", ket: "Dengan pressure switch seri pada rangkaian kontrol." }, { alat: "Mesin gergaji/bor duduk", ket: "Ditambah emergency stop." }],
    kuis: [
      { q: "Pada rangkaian kontrol DOL, kontak K1 13–14 dipasang…", opsi: ["Paralel dengan tombol START", "Seri dengan tombol STOP", "Seri dengan kumparan dan TOR 97–98", "Pada rangkaian daya"], benar: 0, bahas: "13–14 paralel START = self-holding." },
      { q: "Saat TOR trip, yang terjadi adalah…", opsi: ["95–96 membuka sehingga K1 lepas dan motor berhenti; 97–98 menutup sehingga lampu overload menyala", "MCB Q1 ikut trip", "Motor berputar terbalik", "Kumparan K1 terbakar"], benar: 0, bahas: "TOR memutus rangkaian kontrol, bukan rangkaian daya secara langsung." },
      { q: "Kabel self-holding (13–14) lepas. Gejala yang muncul…", opsi: ["Motor hanya berputar selama START ditekan (seperti jogging)", "Motor tidak bisa berhenti", "MCB langsung trip", "Lampu overload menyala"], benar: 0, bahas: "Tanpa pengunci, kumparan hanya mendapat arus lewat S2." },
      { q: "Q1 OFF tetapi F2 ON, lalu START ditekan. Akibatnya…", opsi: ["K1 menarik dan H1 menyala, tetapi motor tidak berputar", "Tidak terjadi apa-apa sama sekali", "Motor berputar normal", "TOR langsung trip"], benar: 0, bahas: "Rangkaian kontrol dicatu F2; rangkaian daya terputus di Q1." },
      { q: "Kelemahan utama starter DOL adalah…", opsi: ["Arus start besar (± 5–8 × I nominal)", "Rangkaiannya rumit", "Tidak bisa dihentikan", "Tidak bisa diberi proteksi"], benar: 0, bahas: "Arus start besar menyebabkan tegangan jaringan turun sesaat." },
    ],
    worksheet: ["Gambar ulang power circuit dan control circuit DOL dengan penomoran terminal lengkap.", "Dengan Simulator DOL, catat urutan kejadian (log) saat START, STOP, dan overload.", "Analisis video wiring DOL: temukan minimal 2 perbedaan dengan rangkaian di modul dan jelaskan."],
    ringkasan: ["Daya: L1-L3 → Q1 → K1 → F3 → M1.", "Kontrol: F2 → 95-96 → STOP(NC) → START(NO) ∥ 13-14 → A1-A2.", "TOR trip memutus kontrol; reset setelah penyebab diatasi."],
  },

  // ------------------------------------------------------------------ 14
  {
    no: 14, slug: "14-sequence-interlock", judul: "Sequence dan Interlocking", cpmk: [5], jenis: "modul", gambar: "assets/img/models/conveyor.png",
    ringkas: "Konsep sequence, electrical interlocking, forward-reverse, dan sequence dua beban/motor.",
    tujuan: ["Menjelaskan konsep sequence (urutan kerja) pada rangkaian kontrol.", "Menjelaskan electrical interlocking dan alasan keselamatannya.", "Membaca rangkaian forward–reverse dan sequence dua motor sederhana."],
    pemantik: "Pada conveyor pengangkut, mengapa conveyor <b>hilir</b> harus jalan lebih dulu sebelum conveyor hulu? Dan apa yang terjadi bila kontaktor maju dan mundur aktif bersamaan?",
    materi: [
      { judul: "Sequence (urutan kerja)", html: `
        <p>Sequence memastikan beban bekerja dengan urutan tertentu. Caranya: <b>kontak NO K1</b> dipasang <b>seri</b> pada rangkaian kumparan K2, sehingga K2 hanya dapat aktif bila K1 sudah aktif.</p>
        <pre class="kartu mono" style="overflow:auto;font-size:.85rem;line-height:1.35">
 L ─F─95-96─S0(NC)─┬─S1(NO)─┬──────────── K1 ─ N    (M1: pompa pelumas / conveyor hilir)
                    └─K1 13-14┘
                    ├─K1 23-24 (NO)─┬─S2(NO)─┬─ K2 ─ N   (M2: spindel / conveyor hulu)
                                    └─K2 13-14┘</pre>
        <p>Contoh di mesin: pompa pelumas harus jalan sebelum spindel; conveyor hilir sebelum hulu agar material tidak menumpuk.</p>` },
      { judul: "Interlocking listrik", html: `
        <p>Interlock mencegah dua kontaktor aktif bersamaan. Caranya: <b>kontak NC K2</b> dipasang seri dengan kumparan K1, dan <b>kontak NC K1</b> seri dengan kumparan K2.</p>
        <ul><li><b>Interlock listrik</b> – melalui kontak bantu NC kontaktor.</li><li><b>Interlock tombol</b> – memakai tombol kombinasi NO+NC.</li><li><b>Interlock mekanik</b> – perangkat mekanik di antara dua kontaktor.</li></ul>` },
      { judul: "Forward–reverse", html: `
        <p>Arah motor 3 fasa dibalik dengan menukar dua fasa. K1 (maju) menyambung L1-L2-L3 ke U-V-W; K2 (mundur) menyambung L3-L2-L1 ke U-V-W.</p>
        <div class="catatan bahaya"><p>Tanpa interlock, bila K1 dan K2 menarik bersamaan, L1 dan L3 terhubung langsung → <b>hubung singkat antarfasa</b>, busur api, dan kontaktor rusak.</p></div>
        <pre class="kartu mono" style="overflow:auto;font-size:.85rem;line-height:1.35">
 L ─F─95-96─S0(NC)─┬─S1 MAJU(NO)──┬─K2 21-22(NC)─ K1 ─ N
                    │ K1 13-14 ────┘
                    └─S2 MUNDUR(NO)┬─K1 21-22(NC)─ K2 ─ N
                      K2 13-14 ────┘</pre>` },
      { judul: "Pengantar timer (TDR)", html: `<p>Sequence otomatis memakai <b>timer delay relay</b>: misalnya M2 jalan otomatis 5 detik setelah M1 (timer on-delay). Materi timer akan didalami pada simulator tahap berikutnya.</p>` },
    ],
    model: [M("conveyor", "Conveyor dengan motor penggerak", "Klik “Maju” dan “Mundur” untuk melihat arah gerak conveyor.", [0.8, -1.4, 0.9]), M("kontaktor", "Kontaktor (kontak bantu untuk interlock)", "Interlock memakai kontak NC kontaktor lawannya.")],
    video: [
      { yt: "2Py3-ZdK_dI", judul: "Praktik rangkaian kontrol motor CW/CCW (forward–reverse) interlock", kanal: "MTech Basic", ket: "Tunjukkan letak kontak interlock NC." },
      { yt: "RubOzvpbFng", judul: "Simulasi 2 motor bekerja berurutan (1-2-2-1)", kanal: "mas hud", ket: "Kontak apa yang membuat M2 hanya bisa jalan setelah M1?" },
    ],
    lab: [{ href: "lab/forward-reverse/", judul: "Forward–Reverse & Sequence", ket: "Interlock, hubung singkat bila interlock dilepas, dan sequence dua motor." }],
    contoh: [{ soal: "Pada rangkaian forward–reverse dengan interlock, motor sedang berputar maju. Operator langsung menekan tombol MUNDUR. Apa yang terjadi?", langkah: ["K1 aktif → kontak NC K1 (21–22) di rangkaian K2 terbuka.", "Tombol MUNDUR ditekan, tetapi kumparan K2 tidak mendapat arus karena terhalang NC K1.", "Motor tetap berputar maju. Operator harus menekan STOP lebih dulu, menunggu motor berhenti, lalu menekan MUNDUR."], jawab: "Tidak terjadi apa-apa (aman) – interlock mencegah hubung singkat." }],
    dipakai: [{ alat: "Conveyor", ket: "Forward–reverse dan sequence antarconveyor." }, { alat: "Hoist/crane", ket: "Naik–turun dengan interlock." }, { alat: "Mesin dengan pelumasan", ket: "Pompa pelumas harus jalan sebelum spindel." }],
    kuis: [
      { q: "Tujuan utama interlock pada rangkaian forward–reverse adalah…", opsi: ["Mencegah K1 dan K2 aktif bersamaan sehingga tidak terjadi hubung singkat antarfasa", "Mempercepat putaran motor", "Mengurangi arus start", "Menggantikan TOR"], benar: 0, bahas: "Dua kontaktor aktif bersamaan = L1 dan L3 terhubung langsung." },
      { q: "Arah putaran pada rangkaian forward–reverse dibalik dengan cara…", opsi: ["Kontaktor K2 menukar dua fasa", "Mengubah frekuensi", "Mengubah hubungan Y ke Δ", "Menukar N dan PE"], benar: 0, bahas: "Menukar dua fasa membalik medan putar." },
      { q: "Pada interlock listrik, kontak yang dipasang seri dengan kumparan K1 adalah…", opsi: ["Kontak NC K2", "Kontak NO K2", "Kontak NO K1", "Kontak 97–98 TOR"], benar: 0, bahas: "NC K2 membuka saat K2 aktif sehingga K1 tidak bisa aktif." },
      { q: "Agar M2 hanya bisa jalan setelah M1 jalan, pada rangkaian K2 dipasang…", opsi: ["Kontak NO K1 secara seri", "Kontak NC K1 secara seri", "Kontak NO K1 paralel dengan STOP", "TOR M1 97–98"], benar: 0, bahas: "NO K1 hanya menutup bila K1 aktif." },
      { q: "Interlock yang memakai tombol kombinasi NO+NC disebut…", opsi: ["Interlock tombol", "Interlock mekanik", "Interlock termal", "Self-holding"], benar: 0, bahas: "Menekan satu tombol sekaligus memutus rangkaian lawannya." },
    ],
    worksheet: ["Gambar rangkaian daya dan kontrol forward–reverse dengan interlock listrik dan interlock tombol.", "Rancang rangkaian sequence: pompa pelumas (M1) harus jalan sebelum spindel (M2); STOP M1 juga mematikan M2.", "Analisis video forward–reverse: tunjukkan letak interlock pada video."],
    ringkasan: ["Sequence: NO K1 seri di rangkaian K2.", "Interlock: NC K2 seri di rangkaian K1 dan sebaliknya.", "Forward–reverse: K2 menukar dua fasa; wajib interlock."],
  },

  // ------------------------------------------------------------------ 15
  {
    no: 15, slug: "15-troubleshooting-pbl", judul: "Troubleshooting dan PBL", cpmk: [5], jenis: "modul", gambar: "assets/img/models/panel_dol.png", k3: true,
    ringkas: "Prinsip fault finding sistematis, analisis gangguan dari wiring diagram, studi kasus, dan presentasi PBL.",
    tujuan: ["Menerapkan langkah fault finding sistematis.", "Menganalisis gangguan sederhana pada sistem listrik/kontrol motor berdasarkan wiring diagram.", "Mengomunikasikan hasil PBL secara lisan dan tertulis."],
    pemantik: "Operator melapor: “Mesin tidak mau jalan.” Dari mana kamu memulai pemeriksaan, dan bagaimana caranya agar tidak menebak-nebak?",
    materi: [
      { judul: "Langkah fault finding sistematis", html: `
        <ol class="langkah-daftar"><li><b>Kenali gejala</b> – tanya operator, amati lampu indikator, bunyi, bau, kondisi MCB/TOR.</li>
        <li><b>Pelajari diagram</b> – tentukan bagian rangkaian yang terlibat.</li><li><b>Buat hipotesis</b> – kemungkinan penyebab; gunakan metode <b>bagi dua</b> (<i>half-split</i>) untuk mempersempit.</li>
        <li><b>Ukur dengan aman</b> – ukur tegangan bertahap saat bertegangan (dengan APD & alat ukur CAT sesuai), atau ukur continuity/resistansi setelah LOTO.</li>
        <li><b>Perbaiki penyebab</b>, bukan hanya gejalanya.</li><li><b>Uji &amp; dokumentasikan</b> – catat gejala, penyebab, tindakan.</li></ol>` },
      { judul: "Tabel gejala–penyebab pada starter DOL", html: `
        <div class="tabel-gulir"><table><tr><th>Gejala</th><th>Kemungkinan penyebab</th></tr>
        <tr><td>K1 tidak menarik, tidak ada lampu menyala</td><td>F2 trip/OFF, suplai kontrol tidak ada, netral kontrol putus</td></tr>
        <tr><td>K1 tidak menarik, H2 OVERLOAD menyala</td><td>TOR trip – belum di-reset atau penyebab overload belum diatasi</td></tr>
        <tr><td>K1 tidak menarik, H2 padam, F2 ON</td><td>Kontak STOP rusak/terbuka, START rusak, kumparan K1 putus, kabel lepas</td></tr>
        <tr><td>Motor hanya jalan selama START ditekan</td><td>Kontak/kabel self-holding 13–14 bermasalah</td></tr>
        <tr><td>K1 menarik, H1 menyala, motor diam</td><td>Q1 OFF/trip, kontak utama K1 aus, kabel motor putus</td></tr>
        <tr><td>Motor berdengung, lambat, cepat panas</td><td>Satu fasa hilang (<i>single phasing</i>), bantalan macet, beban berlebih</td></tr>
        <tr><td>TOR sering trip</td><td>Setelan terlalu kecil, beban berlebih, fasa tidak seimbang, ventilasi tertutup</td></tr></table></div>` },
      { judul: "Teknik pengukuran tegangan bertahap", html: `
        <p>Dengan probe hitam di N (rangkaian kontrol 220 V), pindahkan probe merah dari titik ke titik mengikuti jalur arus: setelah F2 → setelah 95–96 → setelah STOP → setelah START (saat ditekan) → A1. Titik pertama yang <b>tidak</b> menunjukkan 220 V berarti gangguan terletak di antara titik itu dan titik sebelumnya.</p>
        <div class="catatan k3"><p>Pengukuran bertegangan hanya boleh dilakukan oleh orang yang kompeten, dengan APD dan alat ukur berkategori sesuai. Bila ragu, matikan dan gunakan uji continuity.</p></div>` },
      { judul: "PBL – modul kelompok", html: `<p>Setiap kelompok menyelesaikan dan mempresentasikan modul bertema Listrik dan Elektronika Dasar. Informasi PBL akan diumumkan dosen pada halaman <a data-href="pbl/">PBL</a>.</p>` },
    ],
    model: [M("panel_dol", "Panel DOL – latihan analisis", "Gunakan label komponen untuk mengikuti jalur arus saat menganalisis gangguan.", [0.35, -1.6, 0.35])],
    video: [
      { yt: "bnV1HqGIG_U", judul: "Motor won’t start? Troubleshoot the control schematic (bahasa Inggris)", kanal: "Factory Breakdown", ket: "Catat urutan titik ukur yang dipakai." },
      { yt: "JlENoVLt2us", judul: "Check contactor and overload relay with multimeter (bahasa Inggris)", kanal: "The Electrical Guy", ket: "Bagaimana menguji kumparan dan kontak NO/NC?" },
    ],
    lab: [{ href: "lab/troubleshoot/", judul: "Mode Teknisi", ket: "Gangguan acak pada starter DOL: ukur tegangan/continuity lalu diagnosis. Skor tersimpan." }, { href: "lab/dol/", judul: "Simulator DOL", ket: "Pelajari perilaku normal sebelum mencari gangguan." }, { href: "lab/forward-reverse/", judul: "Forward–Reverse & Sequence", ket: "Analisis gangguan pada rangkaian interlock." }, { href: "lab/multimeter/", judul: "Multimeter Virtual", ket: "Latihan ukur aman dan mencari kabel putus." }],
    contoh: [{ soal: "Gejala: F2 ON, H2 padam, START ditekan tetapi K1 tidak menarik. Pengukuran ke N: setelah F2 = 220 V, setelah 95–96 = 220 V, setelah STOP = 0 V. Di mana gangguannya?", langkah: ["Tegangan ada sebelum STOP dan hilang setelah STOP.", "Gangguan berada pada tombol STOP (kontak NC tidak menutup) atau kabel di terminalnya.", "Matikan, LOTO, uji continuity kontak STOP. Bila terbuka → ganti blok kontak."], jawab: "Kontak STOP (NC) terbuka/rusak atau kabelnya lepas." }],
    dipakai: [{ alat: "Perawatan mesin produksi", ket: "Mengurangi waktu henti (downtime)." }, { alat: "Laporan perbaikan", ket: "Dokumentasi gejala-penyebab-tindakan." }, { alat: "PBL", ket: "Penyusunan modul dan presentasi kelompok." }],
    kuis: [
      { q: "Langkah pertama troubleshooting yang sistematis adalah…", opsi: ["Mengenali gejala (bertanya ke operator, mengamati indikator)", "Langsung mengganti kontaktor", "Menyetel TOR lebih tinggi", "Membongkar motor"], benar: 0, bahas: "Gejala menentukan bagian rangkaian yang diperiksa." },
      { q: "Motor hanya berputar selama tombol START ditekan. Bagian yang paling mungkin bermasalah…", opsi: ["Kontak/kabel self-holding K1 13–14", "Tombol STOP", "MCB Q1", "Bantalan motor"], benar: 0, bahas: "Tanpa pengunci, K1 hanya aktif saat START ditekan." },
      { q: "K1 menarik dan H1 menyala, tetapi motor tidak berputar. Periksa lebih dulu…", opsi: ["Q1 dan rangkaian daya (kontak utama, kabel motor)", "Tombol START", "Kumparan K1", "Kontak 95–96"], benar: 0, bahas: "Rangkaian kontrol bekerja; masalah di sisi daya." },
      { q: "Gejala motor berdengung, putaran lambat, dan cepat panas sering disebabkan oleh…", opsi: ["Satu fasa hilang (single phasing)", "Lampu indikator putus", "Tombol START macet", "Frekuensi 50 Hz"], benar: 0, bahas: "Motor 3 fasa yang kehilangan satu fasa tidak dapat menghasilkan torsi penuh." },
      { q: "Pengukuran continuity pada kumparan kontaktor dilakukan saat…", opsi: ["Panel dalam keadaan OFF dan terkunci (LOTO)", "Motor sedang berputar", "Tombol START ditekan", "TOR sedang trip"], benar: 0, bahas: "Uji continuity/resistansi selalu tanpa tegangan." },
    ],
    worksheet: ["Buat tabel gejala–hipotesis–pengukuran–hasil untuk 3 studi kasus gangguan DOL dari dosen.", "Gambar diagram kontrol DOL dan tandai titik-titik pengukuran tegangan bertahap.", "Susun laporan singkat perbaikan (format: gejala, penyebab, tindakan, pencegahan)."],
    ringkasan: ["Gejala → diagram → hipotesis → ukur aman → perbaiki → uji & dokumentasi.", "Gunakan tegangan bertahap atau continuity setelah LOTO.", "Perbaiki penyebab, bukan hanya gejala."],
  },

  // ------------------------------------------------------------------ 16
  {
    no: 16, slug: "16-uas", judul: "Ujian Akhir Semester (UAS)", cpmk: [4, 5], jenis: "ujian",
    ringkas: "Kisi-kisi dan latihan UAS untuk pertemuan 9–15.",
    kisi: [
      "Kemagnetan, elektromagnet, gaya Lorentz (F = B·I·L), induksi, dan bagian-bagian motor (P9).",
      "Motor 1 fasa: sistem starting, kapasitor, saklar sentrifugal, membalik arah, gangguan umum (P10).",
      "Motor induksi 3 fasa: n<sub>s</sub>, slip, hubungan Y/Δ, membalik putaran, membaca nameplate (P11).",
      "Komponen kontrol: penomoran terminal, TOR, self-holding (P12).",
      "Starter DOL: power circuit, control circuit, urutan kerja, proteksi (P13).",
      "Sequence, interlocking, forward–reverse (P14).",
      "Troubleshooting sistematis dan analisis gangguan dari diagram (P15).",
    ],
    dariModul: [9, 10, 11, 12, 13, 14, 15],
  },
];

export const cariModul = (no) => MODUL.find((m) => m.no === Number(no));
