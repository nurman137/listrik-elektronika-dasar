// Wiring instalasi lampu: tarik kabel antarterminal, uji nyala, deteksi kesalahan (saklar di netral,
// hubung singkat, PE tidak tersambung, warna kabel salah). Mode sakelar tunggal dan sakelar tukar.
import { h } from "./site.js";

const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const WARNA = { coklat: "#7a4a1e", biru: "#1f64c8", hijaukuning: "#9abf1e", hitam: "#1a1a1a" };
const NAMA_WARNA = { coklat: "Coklat (L)", biru: "Biru (N)", hijaukuning: "Hijau-kuning (PE)", hitam: "Hitam (L)" };

const TERMINAL = {
  tunggal: {
    L: [120, 90, "L (MCB)"], N: [120, 150, "N"], PE: [120, 210, "PE"],
    "S.a": [285, 318, "a"], "S.b": [345, 318, "b"],
    "Lp.L": [495, 150, "L"], "Lp.N": [555, 150, "N"], "Lp.PE": [590, 100, "PE"],
  },
  tukar: {
    L: [120, 90, "L (MCB)"], N: [120, 150, "N"], PE: [120, 210, "PE"],
    "S1.c": [225, 330, "S1 C"], "S1.1": [290, 285, "S1 ①"], "S1.2": [290, 325, "S1 ②"],
    "S2.c": [445, 330, "S2 C"], "S2.1": [380, 285, "S2 ①"], "S2.2": [380, 325, "S2 ②"],
    "Lp.L": [495, 150, "L"], "Lp.N": [555, 150, "N"], "Lp.PE": [590, 100, "PE"],
  },
};
const CONTOH = {
  tunggal: [["L", "S.a", "coklat"], ["S.b", "Lp.L", "coklat"], ["N", "Lp.N", "biru"], ["PE", "Lp.PE", "hijaukuning"]],
  tukar: [["L", "S1.c", "coklat"], ["S1.1", "S2.1", "coklat"], ["S1.2", "S2.2", "coklat"], ["S2.c", "Lp.L", "coklat"], ["N", "Lp.N", "biru"], ["PE", "Lp.PE", "hijaukuning"]],
};

const st = { mode: "tunggal", kabel: [], warna: "coklat", pilih: null, s: { S: false, S1: 0, S2: 0 }, trip: false, pesan: "" };

// ---------------------------------------------------------- evaluasi ---
function grup(kabel, sw) {
  const ind = {};
  const cari = (x) => (ind[x] === undefined || ind[x] === x ? (ind[x] = x) : (ind[x] = cari(ind[x])));
  const satu = (a, b) => { ind[cari(a)] = cari(b); };
  for (const [a, b] of kabel) satu(a, b);
  if (st.mode === "tunggal") { if (sw.S) satu("S.a", "S.b"); }
  else { satu("S1.c", sw.S1 ? "S1.2" : "S1.1"); satu("S2.c", sw.S2 ? "S2.2" : "S2.1"); }
  return cari;
}
function nyala(sw) {
  const c = grup(st.kabel, sw);
  const pendek = c("L") === c("N") ? "L–N" : c("L") === c("PE") ? "L–PE" : null;
  const normal = c("Lp.L") === c("L") && c("Lp.N") === c("N");
  const terbalik = c("Lp.L") === c("N") && c("Lp.N") === c("L");
  return { pendek, on: !pendek && (normal || terbalik), terbalik, fittingBertegangan: c("Lp.L") === c("L") || c("Lp.N") === c("L"), c };
}
function semuaPosisi() {
  return st.mode === "tunggal" ? [{ S: false }, { S: true }] : [{ S1: 0, S2: 0 }, { S1: 1, S2: 0 }, { S1: 0, S2: 1 }, { S1: 1, S2: 1 }];
}

function periksa() {
  const hasil = [];
  const pos = semuaPosisi();
  const r = pos.map((p) => nyala({ ...st.s, ...p }));
  const ada = (b, teks) => hasil.push([b, teks]);
  ada(!r.some((x) => x.pendek), "Tidak ada hubung singkat pada posisi sakelar mana pun");
  if (st.mode === "tunggal") {
    ada(!r[0].on && r[1].on, "Lampu padam saat sakelar OFF dan menyala saat sakelar ON");
  } else {
    const flip = (a, b) => r[a].on !== r[b].on;
    ada(flip(0, 1) && flip(0, 2) && flip(1, 3) && flip(2, 3), "Setiap sakelar dapat menyalakan/mematikan lampu (sakelar tukar bekerja)");
  }
  const padam = r.filter((x) => !x.on && !x.pendek);
  ada(padam.length > 0 && padam.every((x) => !x.fittingBertegangan), "Saat lampu padam, fitting tidak bertegangan (sakelar memutus fasa L)");
  ada(!r.some((x) => x.terbalik), "Fasa masuk ke kontak tengah fitting, netral ke ulir");
  const c0 = grup(st.kabel, st.mode === "tunggal" ? { S: false } : { S1: 0, S2: 0 });
  ada(c0("Lp.PE") === c0("PE"), "Bodi lampu (PE) tersambung ke penghantar PE");
  // warna kabel: periksa net statis (tanpa sakelar)
  const csTanpaSaklar = (() => {
    const ind = {};
    const cari = (x) => (ind[x] === undefined || ind[x] === x ? (ind[x] = x) : (ind[x] = cari(ind[x])));
    for (const [a, b] of st.kabel) ind[cari(a)] = cari(b);
    return cari;
  })();
  let warnaOk = st.kabel.length > 0;
  for (const [a, , w] of st.kabel) {
    const net = csTanpaSaklar(a);
    const harus = net === csTanpaSaklar("N") ? ["biru"] : net === csTanpaSaklar("PE") ? ["hijaukuning"] : ["coklat", "hitam"];
    if (!harus.includes(w)) warnaOk = false;
  }
  ada(warnaOk, "Warna kabel sesuai PUIL (L coklat/hitam, N biru, PE hijau-kuning)");
  return hasil;
}

// ---------------------------------------------------------- gambar ---
const svg = $("#papanWiring");
function el(tag, attrs, parent = svg) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent.append(e);
  return e;
}
function teks(x, y, t, attrs = {}, parent = svg) { const e = el("text", { x, y, "font-size": 12, ...attrs }, parent); e.textContent = t; return e; }

function render() {
  const T = TERMINAL[st.mode];
  svg.innerHTML = "";
  const r = nyala(st.s);
  if (r.pendek && !st.trip) { st.trip = true; st.pesan = `💥 Hubung singkat ${r.pendek}! MCB trip. Periksa kabel, lalu tekan “Reset MCB”.`; }
  const on = r.on && !st.trip;
  // panel MCB
  el("rect", { x: 20, y: 40, width: 120, height: 200, rx: 10, fill: "#f3f3f1", stroke: "#c9cdd2", "stroke-width": 2 });
  teks(32, 62, "Panel / sumber", { "font-weight": 700 });
  el("rect", { x: 40, y: 75, width: 28, height: 36, rx: 3, fill: st.trip ? "#fde8e8" : "#fff", stroke: "#1b2430" });
  teks(36, 128, st.trip ? "MCB TRIP" : "MCB 6A", { "font-size": 10, fill: st.trip ? "#c8202a" : "#4a5566", "font-weight": 700 });
  el("rect", { x: 40, y: 142, width: 50, height: 14, fill: WARNA.biru }); teks(42, 175, "rel N", { "font-size": 10 });
  el("rect", { x: 40, y: 202, width: 50, height: 14, fill: WARNA.hijaukuning }); teks(42, 235, "rel PE", { "font-size": 10 });
  // lampu
  const g = el("g", {});
  el("circle", { cx: 525, cy: 75, r: 70, fill: "url(#gLampuW)", opacity: on ? 1 : 0 }, g);
  el("rect", { x: 480, y: 120, width: 90, height: 45, rx: 8, fill: "#e7e2d6", stroke: "#8a7a55" }, g);
  el("circle", { cx: 525, cy: 75, r: 34, fill: on ? "#fff6c2" : "#f7f4e8", stroke: "#8a94a3", "stroke-width": 2 }, g);
  teks(470, 192, "Fitting: L = kontak tengah, N = ulir", { "font-size": 10, "font-weight": 700 }, g);
  teks(568, 132, "bodi", { "font-size": 10 });
  el("rect", { x: 570, y: 85, width: 34, height: 30, rx: 4, fill: "#d5d8dc", stroke: "#8a94a3" });
  // sakelar
  if (st.mode === "tunggal") gambarSaklar("S", 260, 250, st.s.S ? "ON" : "OFF", () => { st.s.S = !st.s.S; render(); });
  else {
    gambarSaklar("S1", 210, 250, `posisi ${st.s.S1 ? "②" : "①"}`, () => { st.s.S1 = st.s.S1 ? 0 : 1; render(); });
    gambarSaklar("S2", 370, 250, `posisi ${st.s.S2 ? "②" : "①"}`, () => { st.s.S2 = st.s.S2 ? 0 : 1; render(); });
  }
  // kabel
  for (let i = 0; i < st.kabel.length; i++) {
    const [a, b, w] = st.kabel[i];
    const [x1, y1] = T[a], [x2, y2] = T[b];
    const my = Math.max(y1, y2) + 30;
    const p = el("path", { d: `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`, fill: "none", stroke: WARNA[w], "stroke-width": 5, "stroke-linecap": "round", style: "cursor:pointer" });
    if (w === "hijaukuning") el("path", { d: p.getAttribute("d"), fill: "none", stroke: "#f2c200", "stroke-width": 5, "stroke-dasharray": "8 8", style: "pointer-events:none" });
    const title = el("title", {}, p); title.textContent = "Klik untuk menghapus kabel ini";
    p.addEventListener("click", () => { st.kabel.splice(i, 1); render(); });
  }
  // terminal
  for (const [id, [x, y, label]] of Object.entries(T)) {
    const c = el("circle", { cx: x, cy: y, r: 9, class: "titik" + (st.pilih === id ? " merah" : ""), tabindex: 0, role: "button", "aria-label": `Terminal ${label}` });
    const lx = id.startsWith("S") ? x - 12 : x + 12;
    teks(lx, y + (id.startsWith("S") ? 24 : -12), label, { "font-size": 10, "font-weight": 700 });
    const klik = () => pilihTerminal(id);
    c.addEventListener("click", klik);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klik(); } });
  }
  const defs = el("defs", {});
  defs.innerHTML = `<radialGradient id="gLampuW"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffd84d" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf33" stop-opacity="0"/></radialGradient>`;
  // status
  $("#status").textContent = st.trip ? "MCB TRIP" : on ? "Lampu MENYALA" : "Lampu padam";
  $("#status").className = "lencana " + (st.trip ? "merah" : on ? "hijau" : "abu");
  $("#pesan").hidden = !st.pesan;
  $("#pesan").textContent = st.pesan;
  $("#btnResetMCB").hidden = !st.trip;
  $("#infoPilih").textContent = st.pilih ? `Terminal awal: ${T[st.pilih][2]} – klik terminal tujuan.` : "Klik terminal awal, lalu terminal tujuan untuk memasang kabel.";
  document.querySelectorAll("#pilihWarna button").forEach((b) => b.classList.toggle("aktif", b.dataset.w === st.warna));
  document.querySelectorAll("#pilihModeW button").forEach((b) => b.classList.toggle("aktif", b.dataset.m === st.mode));
}

function gambarSaklar(nama, x, y, ket, onToggle) {
  const g = el("g", { style: "cursor:pointer", role: "button", tabindex: 0, "aria-label": `Sakelar ${nama}, ${ket}. Klik untuk mengubah.` });
  el("rect", { x, y, width: 100, height: 100, rx: 10, fill: "#fff", stroke: "#c9cdd2", "stroke-width": 2 }, g);
  el("rect", { x: x + 32, y: y + 18, width: 36, height: 44, rx: 6, fill: "#fafafa", stroke: "#8a94a3" }, g);
  const up = nama === "S" ? st.s.S : nama === "S1" ? st.s.S1 : st.s.S2;
  el("rect", { x: x + 36, y: up ? y + 22 : y + 40, width: 28, height: 18, rx: 4, fill: "#14589e" }, g);
  teks(x + 8, y - 6, `Sakelar ${nama === "S" ? "tunggal" : nama} – ${ket}`, { "font-size": 11, "font-weight": 700 }, g);
  g.addEventListener("click", onToggle);
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } });
}

function pilihTerminal(id) {
  if (!st.pilih) { st.pilih = id; render(); return; }
  if (st.pilih !== id) {
    const ada = st.kabel.findIndex(([a, b]) => (a === st.pilih && b === id) || (a === id && b === st.pilih));
    if (ada < 0) st.kabel.push([st.pilih, id, st.warna]);
  }
  st.pilih = null;
  render();
}

// ---------------------------------------------------------- kendali ---
document.querySelectorAll("#pilihWarna button").forEach((b) => {
  b.style.borderLeft = `14px solid ${WARNA[b.dataset.w]}`;
  b.addEventListener("click", () => { st.warna = b.dataset.w; render(); });
});
document.querySelectorAll("#pilihModeW button").forEach((b) => b.addEventListener("click", () => {
  st.mode = b.dataset.m; st.kabel = []; st.pilih = null; st.trip = false; st.pesan = ""; $("#hasilPeriksa").innerHTML = ""; render();
}));
$("#btnHapus").addEventListener("click", () => { st.kabel = []; st.pilih = null; st.trip = false; st.pesan = ""; render(); });
$("#btnContoh").addEventListener("click", () => { st.kabel = CONTOH[st.mode].map((x) => [...x]); st.trip = false; st.pesan = ""; render(); });
$("#btnResetMCB").addEventListener("click", () => {
  if (nyala(st.s).pendek) { st.pesan = "Masih ada hubung singkat – MCB akan trip lagi. Perbaiki kabel dulu."; render(); return; }
  st.trip = false; st.pesan = ""; render();
});
$("#btnPeriksa").addEventListener("click", () => {
  const hasil = periksa();
  const ul = $("#hasilPeriksa");
  ul.innerHTML = "";
  hasil.forEach(([ok, t]) => ul.append(h("li", { class: ok ? "ok" : null, style: ok ? "" : "color:#9b1c1c" }, (ok ? "" : "✗ ") + t)));
  const lulus = hasil.every(([ok]) => ok);
  ul.append(h("li", { style: "list-style:none;margin-top:8px;font-weight:700" }, lulus ? "🎉 Instalasi benar dan aman!" : "Perbaiki butir bertanda ✗, lalu periksa lagi."));
});
Object.entries(NAMA_WARNA).forEach(([k, v]) => { const b = document.querySelector(`#pilihWarna button[data-w="${k}"]`); if (b) b.textContent = v; });
render();
