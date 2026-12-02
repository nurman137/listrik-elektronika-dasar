// Kuis cepat: pilihan ganda dengan pembahasan langsung, soal hitungan berangka acak.
import { h, progres } from "./site.js";

const acak = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function siapkan(soal) {
  const s = soal.gen ? soal.gen() : soal;
  const benarTeks = s.opsi[s.benar];
  const opsi = acak(s.opsi);
  return { q: s.q, opsi, benar: opsi.indexOf(benarTeks), bahas: s.bahas };
}

/**
 * Render kuis ke dalam wadah.
 * @param {HTMLElement} wadah
 * @param {Array} daftar  soal (lihat data-modul.js)
 * @param {object} o {noModul, lulus: 70}
 */
export function renderKuis(wadah, daftar, o = {}) {
  const lulus = o.lulus ?? 70;
  wadah.innerHTML = "";
  const set = daftar.map(siapkan);
  const form = h("form", { class: "kuis", onsubmit: (e) => e.preventDefault() });
  set.forEach((s, i) => {
    const nama = `kuis-${o.noModul || "x"}-${i}`;
    const opsiEl = h("div", { class: "kuis-opsi", role: "radiogroup" },
      s.opsi.map((t, k) => h("label", {}, h("input", { type: "radio", name: nama, value: k }), h("span", { html: t }))));
    form.append(h("div", { class: "kuis-soal" },
      h("p", { class: "tanya", html: `${i + 1}. ${s.q}` }), opsiEl,
      h("div", { class: "kuis-bahas", hidden: true, html: "" })));
  });
  const hasil = h("p", { class: "kuis-skor", role: "status", "aria-live": "polite" });
  const btnCek = h("button", { class: "btn", type: "button" }, "Periksa jawaban");
  const btnUlang = h("button", { class: "btn garis", type: "button", onclick: () => renderKuis(wadah, daftar, o) }, "↻ Soal baru");
  btnCek.addEventListener("click", () => {
    let benar = 0;
    form.querySelectorAll(".kuis-soal").forEach((el, i) => {
      const s = set[i];
      const pilih = el.querySelector("input:checked");
      el.querySelectorAll("label").forEach((lb, k) => {
        lb.classList.toggle("benar", k === s.benar);
        lb.classList.toggle("salah", pilih && Number(pilih.value) === k && k !== s.benar);
      });
      const ok = pilih && Number(pilih.value) === s.benar;
      if (ok) benar++;
      const bahas = el.querySelector(".kuis-bahas");
      bahas.hidden = false;
      bahas.innerHTML = `${ok ? "✅ Benar." : pilih ? "❌ Kurang tepat." : "⚠️ Belum dijawab."} ${s.bahas || ""}`;
    });
    const skor = Math.round((benar / set.length) * 100);
    hasil.textContent = `Skor: ${skor} (${benar}/${set.length} benar) – ${skor >= lulus ? "LULUS 🎉 modul ditandai selesai." : `belum mencapai ${lulus}. Pelajari pembahasan lalu coba soal baru.`}`;
    if (o.noModul) {
      const lama = progres.modul(o.noModul);
      progres.setModul(o.noModul, { skor: Math.max(skor, lama.skor || 0), selesai: lama.selesai || skor >= lulus });
    }
  });
  wadah.append(form, h("div", { class: "navigasi-modul" }, h("div", {}, btnCek, " ", btnUlang)), hasil);
}
