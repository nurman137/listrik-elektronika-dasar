// Bank soal tambahan untuk mode ujian (melengkapi kuis tiap modul di data-modul.js).
// Format sama dengan kuis: {q, opsi[], benar, bahas} — opsi diacak saat ditampilkan.

const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];
const f = (x, d = 2) => Number(x).toLocaleString("id-ID", { maximumFractionDigits: d });

export const BANK = {
  1: [
    { q: "Sentuhan TIDAK LANGSUNG terjadi ketika seseorang menyentuh…", opsi: ["Bodi logam peralatan yang menjadi bertegangan karena isolasi rusak", "Kabel fasa yang terkelupas", "Terminal L pada stop kontak", "Kabel netral di panel"], benar: 0, bahas: "Sentuhan tidak langsung: bagian yang normalnya tidak bertegangan menjadi bertegangan karena gangguan." },
    { q: "Batas tegangan ekstra rendah (ELV) AC yang umumnya dianggap aman pada kondisi kering adalah…", opsi: ["≤ 50 V", "≤ 220 V", "≤ 380 V", "≤ 1.000 V"], benar: 0, bahas: "Tegangan ekstra rendah AC umumnya ≤ 50 V." },
    { q: "Arc flash (busur api) paling mungkin terjadi saat…", opsi: ["Hubung singkat di panel bertegangan", "Mengganti lampu yang padam", "Mengukur resistansi kabel lepas", "Membaca papan nama motor"], benar: 0, bahas: "Hubung singkat melepaskan energi besar sebagai busur api." },
    { q: "Gembok dan label pada prosedur LOTO dipasang oleh…", opsi: ["Orang yang akan melakukan pekerjaan", "Operator shift berikutnya", "Siapa saja yang lewat", "Petugas PLN"], benar: 0, bahas: "Setiap pekerja memasang gemboknya sendiri dan melepasnya sendiri setelah selesai." },
  ],
  2: [
    { gen: () => { const P = pilih([500, 1000, 2000]); const V = 220; const I = P / V; return { q: `Pemanas ${P} W bekerja pada ${V} V. Arus yang ditarik…`, opsi: [`${f(I)} A`, `${f(V / P)} A`, `${f(P * V)} A`, `${f(I * 2)} A`], benar: 0, bahas: `I = P/V = ${P}/${V} ≈ ${f(I)} A.` }; } },
    { gen: () => { const P = pilih([0.5, 0.75, 1.5]); const t = pilih([4, 6, 8]); const E = P * t * 30; return { q: `Kompresor ${f(P)} kW menyala ${t} jam/hari selama 30 hari. Energi yang dipakai…`, opsi: [`${f(E)} kWh`, `${f(P * t)} kWh`, `${f(E * 1000)} kWh`, `${f(E / 30 / 24)} kWh`], benar: 0, bahas: `E = ${f(P)} kW × ${t} jam × 30 = ${f(E)} kWh.` }; } },
    { q: "Satuan resistansi listrik adalah…", opsi: ["ohm (Ω)", "ampere (A)", "watt (W)", "volt (V)"], benar: 0, bahas: "Resistansi diukur dalam ohm." },
    { q: "Jika arus pada kabel naik 2 kali, rugi daya (panas) pada kabel menjadi…", opsi: ["4 kali", "2 kali", "Tetap", "½ kali"], benar: 0, bahas: "P = I²R → arus 2× menghasilkan daya 4×." },
  ],
  3: [
    { gen: () => { const V = pilih([12, 24]); const [a, b] = pilih([[4, 8], [10, 20], [6, 18]]); const v2 = V * b / (a + b); return { q: `Pembagi tegangan: R1 = ${a} Ω dan R2 = ${b} Ω seri pada ${V} V. Tegangan pada R2…`, opsi: [`${f(v2)} V`, `${f(V - v2)} V`, `${f(V)} V`, `${f(V / 2)} V`], benar: 0, bahas: `V2 = V·R2/(R1+R2) = ${V}·${b}/${a + b} = ${f(v2)} V.` }; } },
    { q: "Tiga lampu identik dirangkai paralel pada 12 V. Tegangan setiap lampu…", opsi: ["12 V", "4 V", "36 V", "6 V"], benar: 0, bahas: "Pada paralel, tegangan tiap cabang sama dengan sumber." },
    { q: "Resistansi total rangkaian paralel selalu…", opsi: ["Lebih kecil dari resistor terkecil", "Lebih besar dari resistor terbesar", "Sama dengan jumlah semua resistor", "Sama dengan rata-rata resistor"], benar: 0, bahas: "Menambah cabang paralel menambah jalur arus → R total turun." },
    { q: "Hukum Kirchhoff tegangan (KVL) menyatakan bahwa dalam satu loop tertutup…", opsi: ["Jumlah aljabar tegangan sama dengan nol", "Jumlah arus masuk sama dengan arus keluar", "Tegangan sama di semua komponen", "Arus sama di semua cabang"], benar: 0, bahas: "KVL: ΣV = 0 pada loop tertutup." },
  ],
  4: [
    { q: "Untuk mengukur arus AC motor tanpa memutus kabel, alat yang tepat adalah…", opsi: ["Tang ampere (clamp meter)", "Ohmmeter", "Osiloskop tanpa probe arus", "Test pen"], benar: 0, bahas: "Clamp meter menjepit satu penghantar dan mengukur medan magnetnya." },
    { q: "Tang ampere menunjukkan hampir 0 A walaupun beban menyala. Kemungkinan penyebabnya…", opsi: ["Menjepit kabel L dan N sekaligus", "Beban terlalu besar", "Baterai multimeter penuh", "Selektor di posisi A~"], benar: 0, bahas: "Arus L dan N berlawanan arah sehingga medannya saling meniadakan." },
    { q: "Saat mengukur tegangan yang besarnya belum diketahui dengan multimeter manual-range, pilih rentang…", opsi: ["Terbesar terlebih dahulu", "Terkecil terlebih dahulu", "Rentang ohm", "Rentang mA"], benar: 0, bahas: "Mulai dari rentang terbesar agar alat tidak kelebihan beban." },
    { q: "Pembacaan “OL” pada mode ohm berarti…", opsi: ["Resistansi sangat besar / rangkaian terbuka", "Resistansi nol", "Baterai lemah", "Tegangan AC terdeteksi"], benar: 0, bahas: "OL = over limit / open loop." },
  ],
  5: [
    { gen: () => { const fr = pilih([50, 60]); return { q: `Periode gelombang AC ${fr} Hz adalah…`, opsi: [`${f(1000 / fr)} ms`, `${f(fr / 1000)} ms`, `${fr} ms`, `${f(2000 / fr)} ms`], benar: 0, bahas: `T = 1/f = 1/${fr} s = ${f(1000 / fr)} ms.` }; } },
    { q: "MCB kurva C cocok untuk beban motor karena…", opsi: ["Trip magnetiknya 5–10 × In sehingga tidak trip oleh arus start normal", "Trip pada arus sangat kecil", "Tidak memiliki proteksi termal", "Hanya untuk arus DC"], benar: 0, bahas: "Arus start motor tinggi tetapi singkat; kurva C mentoleransinya." },
    { q: "Kabel NYM umumnya dipakai untuk…", opsi: ["Instalasi dalam gedung (di atas/dalam tembok)", "Ditanam langsung dalam tanah tanpa pelindung", "Kabel probe multimeter", "Kabel data"], benar: 0, bahas: "NYM: berselubung PVC untuk instalasi dalam gedung; NYY untuk tanah/luar." },
    { q: "Selisih arus fasa dan netral sebesar 40 mA pada stop kontak dengan RCCB 30 mA akan…", opsi: ["Membuat RCCB trip", "Tidak berpengaruh", "Membuat MCB trip termal", "Menaikkan tegangan"], benar: 0, bahas: "40 mA > 30 mA → RCCB memutus." },
  ],
  6: [
    { q: "Pada sakelar tukar, dua kabel yang menghubungkan kedua sakelar disebut…", opsi: ["Kabel penukar (traveller)", "Kabel netral", "Kabel PE", "Kabel suplai"], benar: 0, bahas: "Dua kabel penukar menghubungkan terminal ① dan ② kedua sakelar." },
    { q: "Kotak sambung tempat percabangan kabel instalasi disebut…", opsi: ["T-dos", "MCB", "Fitting", "Inbouw dos sakelar saja"], benar: 0, bahas: "T-dos/kotak cabang dipakai untuk menyambung kabel." },
    { q: "Pada fitting lampu, kabel fasa sebaiknya dihubungkan ke…", opsi: ["Kontak tengah (dasar) fitting", "Ulir fitting", "Bodi armatur", "Terminal PE"], benar: 0, bahas: "Ulir mudah tersentuh saat mengganti lampu, jadi fasa ke kontak tengah." },
    { q: "Sebelum instalasi baru diberi tegangan, sebaiknya dilakukan…", opsi: ["Uji continuity dan uji isolasi", "Langsung menyalakan MCB", "Melepas kabel PE", "Mengganti MCB dengan sekring kawat"], benar: 0, bahas: "Pengujian memastikan tidak ada hubung singkat/kesalahan sambung." },
  ],
  7: [
    { gen: () => { const vs = pilih([5, 12, 24]); const vf = pilih([2, 3]); const i = pilih([10, 20]); const R = (vs - vf) / (i / 1000); return { q: `LED (V<sub>f</sub> = ${vf} V, I = ${i} mA) pada sumber ${vs} V membutuhkan resistor seri sebesar…`, opsi: [`${f(R, 0)} Ω`, `${f(vs / (i / 1000), 0)} Ω`, `${f(vf / (i / 1000), 0)} Ω`, `${f(R / 10, 0)} Ω`], benar: 0, bahas: `R = (${vs} − ${vf}) / ${i / 1000} = ${f(R, 0)} Ω.` }; } },
    { q: "Diode silikon mulai menghantar arus maju pada tegangan sekitar…", opsi: ["0,7 V", "0,1 V", "5 V", "12 V"], benar: 0, bahas: "Tegangan maju diode silikon ± 0,6–0,7 V." },
    { q: "Pada LED baru, kaki yang lebih panjang adalah…", opsi: ["Anoda (+)", "Katoda (−)", "Basis", "Gate"], benar: 0, bahas: "Kaki panjang = anoda." },
    { q: "Kaki transistor bipolar adalah…", opsi: ["Basis, kolektor, emitor", "Anoda, katoda, gate", "Drain, source, gate saja", "COM, NO, NC"], benar: 0, bahas: "Transistor BJT: B, C, E." },
  ],
  9: [
    { q: "Garis gaya magnet di luar magnet batang mengalir dari…", opsi: ["Kutub utara ke kutub selatan", "Kutub selatan ke kutub utara", "Tengah magnet ke ujung", "Tidak memiliki arah"], benar: 0, bahas: "Di luar magnet: U → S." },
    { q: "Prinsip kerja generator dan transformator didasarkan pada…", opsi: ["Induksi elektromagnetik (Hukum Faraday)", "Hukum Ohm", "Gaya gravitasi", "Efek fotolistrik"], benar: 0, bahas: "Perubahan fluks menimbulkan tegangan induksi." },
    { q: "Inti stator motor dibuat dari pelat-pelat tipis (laminasi) untuk…", opsi: ["Mengurangi rugi arus pusar (eddy current)", "Menambah berat motor", "Memudahkan pengecatan", "Menaikkan putaran"], benar: 0, bahas: "Laminasi memperkecil arus pusar sehingga panas berkurang." },
    { q: "Fungsi bantalan (bearing) pada motor adalah…", opsi: ["Menumpu poros agar berputar lancar", "Menghasilkan medan magnet", "Mendinginkan belitan", "Memutus arus saat beban lebih"], benar: 0, bahas: "Bearing menumpu poros dan mengurangi gesekan." },
  ],
  10: [
    { q: "Motor kapasitor run (PSC) memiliki ciri…", opsi: ["Kapasitor terpasang permanen, halus, torsi start rendah", "Tanpa kapasitor", "Memakai sikat dan komutator", "Hanya untuk arus DC"], benar: 0, bahas: "PSC: kapasitor kecil permanen, umum pada kipas." },
    { q: "Jika saklar sentrifugal macet tertutup terus, akibatnya…", opsi: ["Belitan bantu terus dialiri arus sehingga panas dan bisa terbakar", "Motor tidak bisa start", "Motor berputar terbalik", "Kapasitor tidak terpakai"], benar: 0, bahas: "Belitan bantu dirancang hanya untuk start." },
    { q: "Sebelum menyentuh terminal kapasitor motor yang baru dimatikan, teknisi harus…", opsi: ["Membuang muatan kapasitor dengan aman", "Langsung menyentuh dengan tangan", "Menyalakan motor sekali lagi", "Membalik arah putaran"], benar: 0, bahas: "Kapasitor dapat menyimpan muatan berbahaya." },
    { q: "Motor 1 fasa pada pompa air rumah biasanya bekerja pada tegangan…", opsi: ["220 V", "380 V", "12 V", "24 V"], benar: 0, bahas: "Instalasi rumah memakai 220/230 V satu fasa." },
  ],
  11: [
    { q: "Pada hubungan segitiga (Δ), arus saluran sama dengan…", opsi: ["√3 × arus belitan", "Arus belitan", "Arus belitan / √3", "3 × arus belitan"], benar: 0, bahas: "Δ: I_saluran = √3 · I_fasa." },
    { q: "Pada hubungan bintang (Y) dengan V antarfasa 380 V, tegangan tiap belitan…", opsi: ["≈ 220 V", "380 V", "660 V", "127 V"], benar: 0, bahas: "V_belitan = 380/√3 ≈ 220 V." },
    { q: "Kode IP55 pada papan nama menunjukkan…", opsi: ["Tingkat perlindungan terhadap debu dan air", "Daya motor", "Kelas isolasi", "Jumlah kutub"], benar: 0, bahas: "IP = Ingress Protection." },
    { gen: () => { const V = 380, I = pilih([3.5, 6, 10]), pf = pilih([0.8, 0.85]); const P = Math.sqrt(3) * V * I * pf; return { q: `Motor 3 fasa: 380 V, ${f(I)} A, cos φ ${f(pf)}. Daya masukan listriknya ≈`, opsi: [`${f(P / 1000)} kW`, `${f(V * I * pf / 1000)} kW`, `${f(3 * V * I * pf / 1000)} kW`, `${f(V * I / 1000)} kW`], benar: 0, bahas: `P = √3·V·I·cos φ = 1,732×380×${f(I)}×${f(pf)} ≈ ${f(P / 1000)} kW.` }; } },
  ],
  12: [
    { q: "Rating AC-3 pada kontaktor menunjukkan kemampuan untuk…", opsi: ["Menghidupkan dan mematikan motor induksi rotor sangkar", "Beban resistif saja", "Arus DC", "Lampu indikator"], benar: 0, bahas: "Kategori pemakaian AC-3 khusus motor induksi rotor sangkar." },
    { q: "Tombol Emergency Stop berbeda dari tombol STOP biasa karena…", opsi: ["Terkunci saat ditekan dan harus dilepas manual", "Berwarna hijau", "Memakai kontak NO", "Hanya untuk menyalakan mesin"], benar: 0, bahas: "E-stop: jamur merah, NC, latching." },
    { q: "Setelah TOR trip, sebelum menekan RESET teknisi harus…", opsi: ["Mencari dan mengatasi penyebab beban lebih", "Menyetel TOR ke nilai maksimum", "Menjumper kontak 95-96", "Langsung start berulang kali"], benar: 0, bahas: "Reset tanpa mengatasi penyebab dapat merusak motor." },
    { q: "Lampu indikator kuning menurut IEC 60204-1 menandakan…", opsi: ["Kondisi tidak normal", "Kondisi normal", "Keadaan darurat", "Wajib tindakan"], benar: 0, bahas: "Kuning = abnormal (mis. overload)." },
  ],
  13: [
    { gen: () => { const I = pilih([3.5, 5, 8]); const k = pilih([5, 6, 7]); return { q: `Motor dengan arus nominal ${f(I)} A distart DOL. Arus start sekitar ${k}×. Besar arus start ≈`, opsi: [`${f(I * k)} A`, `${f(I / k)} A`, `${f(I)} A`, `${f(I * k * 3)} A`], benar: 0, bahas: `I_start ≈ ${k} × ${f(I)} = ${f(I * k)} A.` }; } },
    { q: "Pada rangkaian DOL, MCB F2 berfungsi melindungi…", opsi: ["Rangkaian kontrol", "Belitan motor dari beban lebih", "Kontak utama kontaktor", "Kabel motor"], benar: 0, bahas: "F2 = pengaman rangkaian kontrol; F3 (TOR) untuk beban lebih motor." },
    { q: "Lampu H1 (JALAN) pada DOL biasanya dipasang…", opsi: ["Paralel dengan kumparan K1 (atau lewat kontak bantu NO K1)", "Seri dengan tombol STOP", "Pada rangkaian daya", "Seri dengan TOR 97-98"], benar: 0, bahas: "H1 menyala bersamaan dengan aktifnya K1." },
    { q: "Huruf identifikasi “M” pada diagram kontrol menurut IEC 81346 berarti…", opsi: ["Motor", "MCB", "Meter", "Mikrokontroler"], benar: 0, bahas: "Q = pengaman daya, K = kontaktor, F = pengaman, S = tombol, H = lampu, M = motor." },
  ],
  14: [
    { q: "Pada forward–reverse, jika operator menekan MUNDUR saat motor berputar MAJU (dengan interlock), maka…", opsi: ["Tidak terjadi apa-apa sampai STOP ditekan", "Motor langsung berbalik", "Terjadi hubung singkat", "TOR langsung trip"], benar: 0, bahas: "Kontak NC K1 di rangkaian K2 terbuka." },
    { q: "Interlock mekanik pada dua kontaktor berfungsi…", opsi: ["Mencegah kedua kontaktor menutup bersamaan secara fisik", "Mempercepat motor", "Menggantikan MCB", "Mengatur arus start"], benar: 0, bahas: "Interlock mekanik adalah lapisan pengaman tambahan." },
    { q: "Pada sequence conveyor, conveyor hilir dijalankan lebih dulu agar…", opsi: ["Material tidak menumpuk di sambungan conveyor", "Hemat listrik", "Motor lebih dingin", "Tidak perlu TOR"], benar: 0, bahas: "Material dari hulu harus dapat langsung diteruskan." },
    { q: "Timer on-delay (TDR) pada sequence otomatis menyebabkan…", opsi: ["Kontak berubah setelah waktu tunda sejak kumparan timer diberi tegangan", "Kontak berubah seketika", "Motor berputar terbalik", "Kontaktor tidak bisa lepas"], benar: 0, bahas: "On-delay: tunda saat energize." },
  ],
  15: [
    { q: "Metode “bagi dua” (half-split) dalam troubleshooting berarti…", opsi: ["Mengukur di tengah jalur rangkaian untuk mempersempit lokasi gangguan", "Mengganti separuh komponen", "Membagi tim menjadi dua", "Mengukur dua kali di titik yang sama"], benar: 0, bahas: "Setiap pengukuran membagi daerah kemungkinan menjadi setengah." },
    { q: "Dengan probe hitam di N, tegangan 220 V terbaca setelah F2 tetapi 0 V setelah kontak 95-96. Gangguan ada di…", opsi: ["Kontak TOR 95-96 (atau kabelnya)", "Kumparan K1", "Tombol START", "Motor"], benar: 0, bahas: "Tegangan hilang di antara dua titik itu." },
    { q: "Lampu H1 menyala saat START ditekan tetapi K1 tidak menarik. Kemungkinan…", opsi: ["Kumparan K1 putus atau netral kumparan putus", "Tombol STOP rusak", "F2 trip", "Q1 trip"], benar: 0, bahas: "H1 menyala berarti A1 bertegangan; masalah di kumparan/jalur netralnya." },
    { q: "Dokumentasi hasil perbaikan sebaiknya berisi…", opsi: ["Gejala, penyebab, tindakan, dan saran pencegahan", "Hanya nama teknisi", "Hanya waktu selesai", "Tidak perlu dokumentasi"], benar: 0, bahas: "Dokumentasi membantu analisis kerusakan berulang." },
  ],
};
