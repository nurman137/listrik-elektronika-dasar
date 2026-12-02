// Terminal box motor 3 fasa: pasang jumper bintang/segitiga, pilih papan nama, tukar fasa -> amati hasilnya.
import * as THREE from "three";
import { h, angka } from "./site.js";
import { Viewer3D } from "./viewer3d.js";

const $ = (s) => document.querySelector(s);
const VLL = 380;
// posisi terminal pada SVG (baris belakang W2 U2 V2 di atas, depan U1 V1 W1 di bawah)
const POS = { W2: [190, 120], U2: [290, 120], V2: [390, 120], U1: [190, 230], V1: [290, 230], W1: [390, 230] };
const SLOT = {
  "W2-U2": ["W2", "U2"], "U2-V2": ["U2", "V2"], "U1-V1": ["U1", "V1"], "V1-W1": ["V1", "W1"],
  "U1-W2": ["U1", "W2"], "V1-U2": ["V1", "U2"], "W1-V2": ["W1", "V2"],
};
const PAPAN = {
  a: { teks: "Δ/Y 220/380 V · 6,1/3,5 A", vBelitan: 220, inY: 3.5, inD: 6.1 },
  b: { teks: "Δ/Y 380/660 V · 3,5/2,0 A", vBelitan: 380, inY: 2.0, inD: 3.5 },
};
const st = { jumper: new Set(["W2-U2", "U2-V2"]), papan: "a", tukar: false, jalan: false, speed: 0 };

function analisis() {
  // union-find terminal lewat jumper
  const ind = {};
  const cari = (x) => (ind[x] === undefined || ind[x] === x ? (ind[x] = x) : (ind[x] = cari(ind[x])));
  for (const k of st.jumper) { const [a, b] = SLOT[k]; ind[cari(a)] = cari(b); }
  const fasa = { U1: "L1", V1: "L2", W1: "L3" };
  if (st.tukar) { fasa.U1 = "L3"; fasa.W1 = "L1"; }
  // hubung singkat: dua terminal suplai dalam satu grup
  const g = ["U1", "V1", "W1"].map(cari);
  if (new Set(g).size < 3) return { jenis: "pendek", teks: "Hubung singkat antarfasa! Jumper menyatukan dua terminal suplai. MCB/pengaman langsung trip." };
  const Y = st.jumper.size === 2 && st.jumper.has("W2-U2") && st.jumper.has("U2-V2");
  const D = st.jumper.size === 3 && st.jumper.has("U1-W2") && st.jumper.has("V1-U2") && st.jumper.has("W1-V2");
  if (st.jumper.size === 0) return { jenis: "terbuka", teks: "Belitan tidak terhubung (ujung U2 V2 W2 terbuka). Motor tidak mendapat arus, tidak berputar." };
  if (!Y && !D) return { jenis: "salah", teks: "Susunan jumper tidak lengkap/tidak standar. Belitan tidak seimbang: motor berdengung, tidak start normal, dan cepat panas." };
  const p = PAPAN[st.papan];
  const vb = Y ? VLL / Math.sqrt(3) : VLL;
  const rasio = vb / p.vBelitan;
  const arah = st.tukar ? "berlawanan arah jarum jam" : "searah jarum jam";
  if (rasio > 1.3) return { jenis: "lebih", hub: Y ? "Y" : "Δ", vb, teks: `Tegangan belitan ${angka(vb, 0)} V melebihi rating ${p.vBelitan} V (±${angka(rasio, 2)}×). Arus sangat besar → motor panas, TOR trip, belitan bisa terbakar!`, arah };
  if (rasio < 0.75) return { jenis: "kurang", hub: Y ? "Y" : "Δ", vb, teks: `Tegangan belitan hanya ${angka(vb, 0)} V (rating ${p.vBelitan} V). Torsi tinggal ±${angka(rasio * rasio * 100, 0)}% → motor lemah, berat saat berbeban, arus naik.`, arah };
  return { jenis: "ok", hub: Y ? "Y" : "Δ", vb, teks: `Benar! Hubung ${Y ? "bintang (Y)" : "segitiga (Δ)"}: tiap belitan mendapat ${angka(vb, 0)} V sesuai rating. Arus saluran nominal ${angka(Y ? p.inY : p.inD, 1)} A.`, arah };
}

function render() {
  const a = analisis();
  const svg = $("#papanTB");
  let s = `<rect x="130" y="70" width="320" height="210" rx="12" fill="#7a3b12"/>`;
  // kabel suplai
  const sup = st.tukar ? { U1: "L3", V1: "L2", W1: "L1" } : { U1: "L1", V1: "L2", W1: "L3" };
  const warna = { L1: "#7a4a1e", L2: "#1a1a1a", L3: "#8a8d91" };
  for (const t of ["U1", "V1", "W1"]) {
    const [x, y] = POS[t];
    s += `<path d="M${x},${y} V${y + 60} " stroke="${warna[sup[t]]}" stroke-width="7" fill="none"/>`;
    s += `<text x="${x - 9}" y="${y + 80}" font-size="13" font-weight="700">${sup[t]}</text>`;
  }
  // slot jumper
  for (const [k, [p1, p2]] of Object.entries(SLOT)) {
    const [x1, y1] = POS[p1], [x2, y2] = POS[p2];
    const on = st.jumper.has(k);
    s += `<line class="slot" data-k="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? "#c8733a" : "rgba(255,255,255,.28)"}" stroke-width="${on ? 14 : 10}" stroke-linecap="round" stroke-dasharray="${on ? "" : "4 8"}" style="cursor:pointer"><title>${on ? "Lepas" : "Pasang"} jumper ${k}</title></line>`;
  }
  // terminal
  for (const [t, [x, y]] of Object.entries(POS)) {
    s += `<circle cx="${x}" cy="${y}" r="15" fill="#c9a64b" stroke="#8a6d1e" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#8a6d1e"/>`;
    s += `<text x="${x + 18}" y="${y - 14}" font-size="13" font-weight="700" fill="#fff">${t}</text>`;
  }
  s += `<text x="140" y="60" font-size="12" fill="#4a5566">Klik garis putus-putus untuk memasang/melepas plat jumper.</text>`;
  svg.innerHTML = s;
  svg.querySelectorAll(".slot").forEach((l) => l.addEventListener("click", () => {
    const k = l.dataset.k;
    if (st.jumper.has(k)) st.jumper.delete(k); else st.jumper.add(k);
    render();
  }));
  // hasil
  const kotak = $("#hasilTB");
  kotak.className = a.jenis === "ok" ? "catatan" : a.jenis === "pendek" || a.jenis === "lebih" ? "catatan bahaya" : "catatan k3";
  kotak.innerHTML = `<p><b>${{ ok: "✅", pendek: "💥", lebih: "🔥", kurang: "⚠️", terbuka: "⛔", salah: "⚠️" }[a.jenis]} ${a.hub ? "Hubungan " + a.hub + ": " : ""}</b>${a.teks}</p>${a.arah && (a.jenis === "ok" || a.jenis === "kurang" || a.jenis === "lebih") ? `<p>Arah putaran (dilihat dari ujung poros): <b>${a.arah}</b>.</p>` : ""}`;
  $("#infoPapan").textContent = PAPAN[st.papan].teks;
  document.querySelectorAll("#pilihPapan button").forEach((b) => b.classList.toggle("aktif", b.dataset.p === st.papan));
  $("#btnTukar").setAttribute("aria-pressed", st.tukar);
  st.analisis = a;
  // 3D
  if (tb?.siap) {
    const jy = tb.node("jumper_bintang"), jd = tb.node("jumper_segitiga");
    const Y = a.hub === "Y", D = a.hub === "Δ";
    if (jy) { jy.visible = Y; jy.position.y = 0; }
    if (jd) { jd.visible = D; jd.position.y = 0; }
  }
  cekTugas(a);
}

// ---- tantangan ----
const TUGAS = [
  { id: "y", teks: "Papan nama Δ/Y 220/380 V pada jaringan 380 V: pasang hubungan yang benar.", cek: (a) => st.papan === "a" && a.jenis === "ok" },
  { id: "d", teks: "Papan nama Δ/Y 380/660 V pada jaringan 380 V: pasang hubungan yang benar.", cek: (a) => st.papan === "b" && a.jenis === "ok" },
  { id: "salah", teks: "Coba hubungan yang salah untuk papan nama 220/380 V. Apa akibatnya?", cek: (a) => st.papan === "a" && a.jenis === "lebih" },
  { id: "balik", teks: "Balik arah putaran motor tanpa mengubah jumper.", cek: (a) => st.tukar && a.jenis === "ok" },
];
const ok = new Set();
function cekTugas(a) {
  TUGAS.forEach((t) => { if (t.cek(a)) ok.add(t.id); });
  $("#tugas").innerHTML = "";
  TUGAS.forEach((t) => $("#tugas").append(h("li", { class: ok.has(t.id) ? "ok" : null }, t.teks)));
  $("#skor").textContent = `${ok.size}/${TUGAS.length}`;
}

// ---- 3D ----
const tb = new Viewer3D($("#tb3d"), { src: "assets/models/terminal_box.glb", poster: "assets/img/models/terminal_box.png", judul: "Kotak terminal", klip: false, lazy: false, view: [0.25, -0.8, 1.3], zoom: 0.9 });
const motor = new Viewer3D($("#motor3d"), { src: "assets/models/motor3f.glb", poster: "assets/img/models/motor3f.png", judul: "Motor", klip: false, xray: false, lazy: false, view: [1.4, -0.6, 0.4] });
tb.ketika.then(render).catch(() => {});
motor.ketika.then(() => {
  motor.onFrame((dt) => {
    const a = st.analisis || {};
    const target = a.jenis === "ok" ? 1 : a.jenis === "kurang" ? 0.55 : a.jenis === "lebih" ? 1 : 0;
    st.speed += (target - st.speed) * Math.min(1, dt * 1.2);
    const r = motor.node("rotor");
    // searah jarum jam dilihat dari ujung poros (+X) = rotasi negatif terhadap sumbu X
    if (r) r.rotation.x += (st.tukar ? 1 : -1) * st.speed * dt * 2 * Math.PI * 1.5;
  });
}).catch(() => {});

document.querySelectorAll("#pilihPapan button").forEach((b) => b.addEventListener("click", () => { st.papan = b.dataset.p; render(); }));
$("#btnY").addEventListener("click", () => { st.jumper = new Set(["W2-U2", "U2-V2"]); render(); });
$("#btnD").addEventListener("click", () => { st.jumper = new Set(["U1-W2", "V1-U2", "W1-V2"]); render(); });
$("#btnLepas").addEventListener("click", () => { st.jumper = new Set(); render(); });
$("#btnTukar").addEventListener("click", () => { st.tukar = !st.tukar; render(); });
void THREE;
render();
