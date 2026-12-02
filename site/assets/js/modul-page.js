// Merender satu halaman modul dari data-modul.js. Halaman memakai <body data-modul="N">.
import { h, url, remah, progres } from "./site.js";
import { MODUL, CPMK, cariModul } from "./data-modul.js";
import { renderKuis } from "./kuis.js";
import { Viewer3D } from "./viewer3d.js";

const no = Number(document.body.dataset.modul);
const m = cariModul(no);
const app = document.getElementById("app");

function blok(id, ikon, judul, ...isi) {
  return h("section", { class: "blok", id, "aria-labelledby": id + "-j" },
    h("h2", { id: id + "-j" }, h("span", { class: "ikon", "aria-hidden": "true" }, ikon), judul), ...isi);
}

/** Ubah tautan data-href (relatif terhadap akar situs) menjadi href yang benar */
function perbaikiTautan(el) {
  el.querySelectorAll("[data-href]").forEach((a) => a.setAttribute("href", url(a.dataset.href)));
  return el;
}

function navigasi() {
  const i = MODUL.indexOf(m);
  const prev = MODUL[i - 1], next = MODUL[i + 1];
  return h("nav", { class: "navigasi-modul", "aria-label": "Navigasi antarpertemuan" },
    prev ? h("a", { class: "btn garis", href: url(`modul/${prev.slug}/`) }, `← P${prev.no}: ${prev.judul}`) : h("span"),
    next ? h("a", { class: "btn", href: url(`modul/${next.slug}/`) }, `P${next.no}: ${next.judul} →`) : h("span"));
}

function kepala() {
  const p = progres.modul(no);
  return h("div", { class: "modul-kepala" },
    h("div", { class: "wadah" },
      remah([["", "Beranda"], ["modul/", "Modul"], [null, `Pertemuan ${no}`]]),
      h("div", { class: "info" },
        h("span", { class: "lencana aksen" }, `Pertemuan ${no}`),
        ...m.cpmk.map((c) => h("span", { class: "lencana", title: CPMK[c] }, `CPMK ${c}`)),
        m.jenis === "modul" ? h("span", { class: "lencana" }, "4 sesi (1 teori + 2 terapan)") : null,
        m.k3 ? h("span", { class: "lencana aksen" }, "⚡ Perhatikan K3") : null,
        p.selesai ? h("span", { class: "lencana", style: "background:#1f9a45" }, `✔ Selesai (skor ${p.skor})`) : null),
      h("h1", {}, m.judul),
      h("p", {}, m.ringkas)));
}

function halamanUjian() {
  document.title = `P${no} – ${m.judul} | Lab Listrik Virtual`;
  const modulTerkait = m.dariModul.map(cariModul);
  app.append(kepala(), h("div", { class: "wadah", style: "margin-top:24px" },
    h("section", { class: "blok" },
      h("h2", {}, "📋 Kisi-kisi"),
      h("ul", {}, m.kisi.map((k) => h("li", { html: k }))),
      h("div", { class: "catatan" }, h("p", {}, "Bentuk ujian: tertulis dan/atau analisis kasus sesuai capaian pembelajaran (lihat RPS). Bawa alat tulis dan kalkulator.")),
      h("p", {}, h("a", { class: "btn aksen", href: url("latihan/#ujian") }, "⏱ Coba mode ujian berwaktu →"))),
    h("section", { class: "blok" },
      h("h2", {}, "📝 Latihan dari setiap pertemuan"),
      h("p", {}, "Kerjakan kembali kuis setiap pertemuan. Soal hitungan memakai angka acak, jadi kamu bisa berlatih berulang kali."),
      h("div", { class: "grid grid-3" }, modulTerkait.map((x) => {
        const p = progres.modul(x.no);
        return h("a", { class: "kartu fitur-kartu", href: url(`modul/${x.slug}/#kuis`) },
          h("span", { class: "lencana" }, `P${x.no}`), " ",
          p.selesai ? h("span", { class: "lencana hijau" }, `✔ ${p.skor}`) : h("span", { class: "lencana abu" }, "belum"),
          h("h3", {}, x.judul), h("p", {}, "Buka kuis →"));
      }))),
    navigasi()));
}

function halamanModul() {
  document.title = `P${no} – ${m.judul} | Lab Listrik Virtual`;
  const bagian = [];
  const tambah = (id, judul, el) => { if (el) { bagian.push([id, judul]); return el; } return null; };

  const tujuan = tambah("tujuan", "Tujuan", blok("tujuan", "🎯", "Tujuan pembelajaran",
    h("p", {}, "Setelah mempelajari pertemuan ini, mahasiswa mampu:"),
    h("ul", {}, m.tujuan.map((t) => h("li", {}, t)))));

  const pemantik = tambah("pemantik", "Pemantik", (() => {
    const b = blok("pemantik", "💡", "Pemantik", h("p", { html: m.pemantik }), h("p", { class: "keterangan-3d" }, "Simpan jawaban sementaramu, lalu cocokkan setelah mempelajari materi."));
    b.classList.add("pemantik");
    return b;
  })());

  const materi = tambah("materi", "Materi", perbaikiTautan(blok("materi", "📘", "Materi",
    ...m.materi.map((s) => h("div", {}, h("h3", {}, s.judul), h("div", { html: s.html }))))));

  let anim = null;
  if (m.model?.length) {
    anim = tambah("animasi", "Animasi 3D", blok("animasi", "🧊", "Animasi 3D",
      h("p", {}, "Model dibuat di Blender. Seret untuk memutar, gulir/cubit untuk zoom, dan gunakan tombol di bagian bawah untuk memutar animasi."),
      ...m.model.map((md) => {
        const w = h("div", {});
        const box = h("figure", { style: "margin:0 0 18px" }, h("h3", {}, md.judul), w, h("figcaption", { class: "keterangan-3d" }, md.ket));
        new Viewer3D(w, { src: md.src, poster: md.poster, judul: md.judul, view: md.view });
        return box;
      })));
  }

  const video = tambah("video", "Video", m.video?.length ? blok("video", "🎬", "Video pembelajaran",
    h("p", {}, "Tonton video berikut lalu jawab pertanyaan pemandu (bagian dari worksheet/analisis video)."),
    h("div", { class: "grid grid-2" }, m.video.map((v) => {
      const bingkai = h("button", { class: "yt-muka", type: "button", "aria-label": `Putar video: ${v.judul}`,
        style: `background-image:url(https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg)` }, h("span", { class: "yt-play", "aria-hidden": "true" }, "▶"));
      bingkai.addEventListener("click", () => {
        bingkai.replaceWith(h("iframe", { class: "yt-frame", src: `https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`,
          title: v.judul, allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture", allowfullscreen: true, loading: "lazy" }));
      });
      return h("div", { class: "kartu", style: "padding:12px" }, bingkai,
        h("b", { style: "display:block;margin-top:8px" }, v.judul),
        h("small", { class: "keterangan-3d" }, `Kanal: ${v.kanal} · `, h("a", { href: `https://www.youtube.com/watch?v=${v.yt}`, target: "_blank", rel: "noopener" }, "buka di YouTube ↗")),
        h("p", { style: "margin:.4em 0 0" }, h("b", {}, "Pertanyaan pemandu: "), v.ket));
    }))) : null);

  const lab = tambah("lab", "Lab Virtual", m.lab?.length ? blok("lab", "🧪", "Simulasi / Lab Virtual",
    h("div", { class: "grid grid-2" }, m.lab.map((l) => h("a", { class: "kartu fitur-kartu", href: url(l.href) },
      h("h3", {}, l.judul + " →"), h("p", {}, l.ket))))) : null);

  const contoh = tambah("contoh", "Contoh Soal", m.contoh?.length ? blok("contoh", "✏️", "Contoh soal",
    ...m.contoh.map((c, i) => {
      const ol = h("ol", { class: "langkah-daftar" }, c.langkah.map((l, k) => h("li", { html: l, hidden: k > 0 })));
      const jawab = h("p", { hidden: true, html: `<b>Jawaban:</b> ${c.jawab}` });
      const btn = h("button", { class: "btn kecil garis", type: "button" }, "Tampilkan langkah berikutnya");
      btn.addEventListener("click", () => {
        const sembunyi = ol.querySelector("li[hidden]");
        if (sembunyi) sembunyi.hidden = false;
        if (!ol.querySelector("li[hidden]")) { jawab.hidden = false; btn.remove(); }
      });
      return h("div", {}, h("h3", {}, `Contoh ${i + 1}`), h("p", { html: c.soal }), ol, jawab, btn);
    })) : null);

  const dipakai = tambah("dipakai", "Di Mana Dipakai?", m.dipakai?.length ? blok("dipakai", "🏭", "Di mana dipakai di Teknik Mesin?",
    h("div", { class: "dipakai" }, m.dipakai.map((d) => h("div", {}, h("b", {}, d.alat), h("br"), d.ket)))) : null);

  const kuisWadah = h("div");
  const kuis = tambah("kuis", "Kuis Cepat", blok("kuis", "✅", "Kuis cepat",
    h("p", {}, "Nilai ≥ 70 menandai modul ini selesai di Peta Belajar (tersimpan di perangkat ini)."), kuisWadah));
  renderKuis(kuisWadah, m.kuis, { noModul: no });

  const ws = tambah("worksheet", "Worksheet", blok("worksheet", "📄", "Worksheet / tugas terapan",
    h("p", {}, `Worksheet Pertemuan ${no} – ${m.judul}. Nama: ____________________ NIM: ____________`),
    h("ol", {}, m.worksheet.map((w) => h("li", {}, h("span", { html: w }), h("div", { class: "ws-isian" })))),
    h("button", { class: "btn kecil garis tanpa-cetak", type: "button", onclick: () => {
      document.body.classList.add("cetak-ws");
      window.print();
      setTimeout(() => document.body.classList.remove("cetak-ws"), 500);
    } }, "🖨 Cetak / simpan PDF worksheet")));

  const ring = tambah("ringkasan", "Ringkasan", blok("ringkasan", "📌", "Ringkasan",
    h("ul", {}, m.ringkasan.map((r) => h("li", { html: r })))));

  const toc = h("aside", { class: "daftar-isi", "aria-label": "Daftar isi" },
    h("div", { class: "kartu", style: "padding:10px" },
      h("b", { style: "display:block;padding:4px 10px" }, "Isi pertemuan"),
      h("ol", {}, bagian.map(([id, t]) => h("li", {}, h("a", { href: `#${id}` }, t))))));

  const konten = h("div", {}, tujuan, pemantik, materi, anim, video, lab, contoh, dipakai, kuis, ws, ring, navigasi());
  app.append(kepala(), h("div", { class: "wadah" }, h("div", { class: "tata-modul" }, toc, konten)));

  // tandai bagian aktif di daftar isi
  if ("IntersectionObserver" in window) {
    const links = Object.fromEntries([...toc.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        Object.values(links).forEach((a) => a.classList.remove("aktif"));
        links[e.target.id]?.classList.add("aktif");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    bagian.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
  if (!progres.modul(no).dibuka) progres.setModul(no, { dibuka: true });
  if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 50);
}

if (!m) {
  app.append(h("div", { class: "wadah" }, h("h1", {}, "Modul tidak ditemukan"), h("a", { href: url("modul/") }, "Kembali ke daftar modul")));
} else if (m.jenis === "ujian") {
  halamanUjian();
} else {
  halamanModul();
}
