// Mode ujian berwaktu: soal acak dari kuis modul + bank soal, tanpa umpan balik sampai selesai,
// lalu skor, rekap per pertemuan, pembahasan, dan cetak hasil.
import { h, url } from "./site.js";
import { MODUL } from "./data-modul.js";
import { BANK } from "./bank-soal.js";

const KUNCI = "lab-listrik-ms014-ujian";
const acak = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const PAKET = {
  uts: { nama: "Latihan UTS (P1–P7)", modul: [1, 2, 3, 4, 5, 6, 7] },
  uas: { nama: "Latihan UAS (P9–P15)", modul: [9, 10, 11, 12, 13, 14, 15] },
  semua: { nama: "Semua pertemuan", modul: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
};

export function poolSoal(daftarNo) {
  const pool = [];
  for (const no of daftarNo) {
    const m = MODUL.find((x) => x.no === no);
    for (const s of [...(m.kuis || []), ...(BANK[no] || [])]) pool.push({ no, s });
  }
  return pool;
}

function siapkan({ no, s }) {
  const x = s.gen ? s.gen() : s;
  const benarTeks = x.opsi[x.benar];
  const opsi = acak(x.opsi);
  return { no, q: x.q, opsi, benar: opsi.indexOf(benarTeks), bahas: x.bahas, jawab: null, ragu: false };
}

/** Bagi jumlah soal secara merata ke setiap pertemuan, lalu acak urutannya. */
function pilihSoal(paket, n) {
  const perModul = {};
  for (const it of acak(poolSoal(PAKET[paket].modul))) (perModul[it.no] = perModul[it.no] || []).push(it);
  const hasil = [];
  let putaran = 0;
  while (hasil.length < n && putaran < 50) {
    for (const no of PAKET[paket].modul) {
      const it = perModul[no]?.[putaran];
      if (it && hasil.length < n) hasil.push(it);
    }
    putaran++;
  }
  return acak(hasil).map(siapkan);
}

export function riwayat() { try { return JSON.parse(localStorage.getItem(KUNCI)) || []; } catch { return []; } }
function simpanRiwayat(r) { try { localStorage.setItem(KUNCI, JSON.stringify([r, ...riwayat()].slice(0, 10))); } catch { /* */ } }

export function mulaiUjian(wadah, { paket, jumlah, menit, nama, nim }, onSelesai) {
  const soal = pilihSoal(paket, jumlah);
  let i = 0, sisa = menit * 60, timer = null, selesai = false;
  wadah.innerHTML = "";
  const jam = h("div", { class: "lencana aksen", style: "font-size:1.05rem;padding:6px 14px" });
  const nav = h("div", { class: "pilihan", style: "margin:10px 0" });
  const isi = h("div");
  const bar = h("div", { class: "ujian-atas" },
    h("b", {}, PAKET[paket].nama), jam,
    h("button", { class: "btn kecil aksen", type: "button", onclick: () => { if (confirm(`Kumpulkan sekarang? ${soal.filter((s) => s.jawab === null).length} soal belum dijawab.`)) akhiri(); } }, "Kumpulkan"));
  wadah.append(bar, nav, isi);

  function tampilJam() {
    const m = Math.floor(sisa / 60), s = sisa % 60;
    jam.textContent = `⏱ ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    jam.className = "lencana " + (sisa < 60 ? "merah" : "aksen");
  }
  function tampilNav() {
    nav.innerHTML = "";
    soal.forEach((s, k) => nav.append(h("button", {
      type: "button", class: k === i ? "aktif" : null, title: s.ragu ? "ditandai ragu" : "",
      style: `min-width:42px;${s.jawab !== null && k !== i ? "background:#e3f6e9;border-color:#1f9a45;" : ""}${s.ragu ? "outline:2px dashed #f5a400;" : ""}`,
      onclick: () => { i = k; tampil(); },
    }, k + 1)));
  }
  function tampil() {
    const s = soal[i];
    isi.innerHTML = "";
    isi.append(h("div", { class: "kuis-soal" },
      h("p", { class: "tanya", html: `${i + 1}. ${s.q}` }),
      h("div", { class: "kuis-opsi", role: "radiogroup" }, s.opsi.map((t, k) => h("label", {},
        h("input", { type: "radio", name: "ujian", value: k, checked: s.jawab === k ? true : null, onchange: () => { s.jawab = k; tampilNav(); } }),
        h("span", { html: t })))),
      h("p", { style: "margin-bottom:0" },
        h("button", { type: "button", class: "btn kecil garis", disabled: i === 0 ? true : null, onclick: () => { i--; tampil(); } }, "← Sebelumnya"), " ",
        h("button", { type: "button", class: "btn kecil garis", onclick: () => { s.ragu = !s.ragu; tampilNav(); } }, s.ragu ? "Hapus tanda ragu" : "Tandai ragu"), " ",
        h("button", { type: "button", class: "btn kecil", disabled: i === soal.length - 1 ? true : null, onclick: () => { i++; tampil(); } }, "Berikutnya →"))));
    tampilNav();
  }
  function akhiri() {
    if (selesai) return;
    selesai = true;
    clearInterval(timer);
    const benar = soal.filter((s) => s.jawab === s.benar).length;
    const skor = Math.round((benar / soal.length) * 100);
    const per = {};
    for (const s of soal) { per[s.no] = per[s.no] || [0, 0]; per[s.no][1]++; if (s.jawab === s.benar) per[s.no][0]++; }
    const waktu = menit * 60 - sisa;
    simpanRiwayat({ paket, skor, benar, total: soal.length, waktu, tanggal: new Date().toISOString(), nama, nim });
    wadah.innerHTML = "";
    const lemah = Object.entries(per).filter(([, [b, t]]) => b / t < 0.6).map(([no]) => MODUL.find((m) => m.no === Number(no)));
    wadah.append(
      h("div", { class: "kartu", id: "hasilUjian" },
        h("h2", { style: "margin-top:0" }, `Hasil: ${skor}`),
        h("p", {}, `${PAKET[paket].nama} · ${benar}/${soal.length} benar · waktu ${Math.floor(waktu / 60)} menit ${waktu % 60} detik`),
        nama || nim ? h("p", {}, `Nama: ${nama || "–"} · NIM: ${nim || "–"} · ${new Date().toLocaleString("id-ID")}`) : null,
        h("div", { class: "tabel-gulir" }, h("table", {},
          h("tr", {}, h("th", {}, "Pertemuan"), h("th", {}, "Benar"), h("th", {}, "%")),
          ...Object.entries(per).sort((a, b) => a[0] - b[0]).map(([no, [b, t]]) => h("tr", {},
            h("td", {}, `P${no} – ${MODUL.find((m) => m.no === Number(no)).judul}`), h("td", {}, `${b}/${t}`), h("td", {}, `${Math.round((b / t) * 100)}%`))))),
        lemah.length ? h("p", { class: "catatan k3" }, "Pelajari kembali: ", ...lemah.flatMap((m, k) => [k ? ", " : "", h("a", { href: url(`modul/${m.slug}/`) }, `P${m.no} ${m.judul}`)])) : h("p", { class: "catatan" }, "Bagus! Semua pertemuan ≥ 60%."),
        h("p", { class: "tanpa-cetak" },
          h("button", { class: "btn", type: "button", onclick: () => { document.body.classList.add("cetak-ujian"); window.print(); setTimeout(() => document.body.classList.remove("cetak-ujian"), 500); } }, "🖨 Cetak / simpan PDF"), " ",
          h("button", { class: "btn garis", type: "button", onclick: () => onSelesai && onSelesai() }, "Kembali"))),
      h("h3", {}, "Pembahasan"),
      ...soal.map((s, k) => h("div", { class: "kuis-soal" },
        h("p", { class: "tanya", html: `${k + 1}. ${s.q} <span class="lencana abu">P${s.no}</span>` }),
        h("div", { class: "kuis-opsi" }, s.opsi.map((t, j) => h("label", { class: j === s.benar ? "benar" : j === s.jawab ? "salah" : null },
          h("span", { html: (j === s.jawab ? "➤ " : "") + t })))),
        h("div", { class: "kuis-bahas", html: `${s.jawab === s.benar ? "✅" : s.jawab === null ? "⚠️ Tidak dijawab." : "❌"} ${s.bahas || ""}` }))),
    );
    window.scrollTo({ top: wadah.getBoundingClientRect().top + scrollY - 80 });
  }
  timer = setInterval(() => { sisa--; tampilJam(); if (sisa <= 0) { alert("Waktu habis! Jawaban dikumpulkan otomatis."); akhiri(); } }, 1000);
  tampilJam();
  tampil();
  return { akhiri };
}
