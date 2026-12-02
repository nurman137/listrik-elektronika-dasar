// Osiloskop AC virtual: gelombang sinus 1 fasa / 3 fasa, nilai rms, puncak, periode, dan diagram fasor.
import { h, angka } from "./site.js";

const $ = (s) => document.querySelector(s);
const st = { vrms: 220, f: 50, mode: "1", tdiv: 5, vdiv: 100, jalan: true, fase: 0 };
const WARNA = ["#e0894a", "#f1f5f9", "#9ca3af"]; // L1 coklat, L2 hitam (ditampilkan terang), L3 abu
const NAMA = ["L1", "L2", "L3"];

const cv = $("#layar"), ctx = cv.getContext("2d");
const fv = $("#fasor"), fctx = fv.getContext("2d");

function ukurKanvas(c) {
  const r = c.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(r.width * dpr);
  c.height = Math.round(r.height * dpr);
  return dpr;
}

function gambar() {
  const dpr = ukurKanvas(cv);
  const W = cv.width, H = cv.height;
  ctx.fillStyle = "#06140f";
  ctx.fillRect(0, 0, W, H);
  // grid 10 x 8 div
  ctx.strokeStyle = "rgba(110,231,183,.18)";
  ctx.lineWidth = 1 * dpr;
  for (let i = 0; i <= 10; i++) { const x = (i / 10) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let j = 0; j <= 8; j++) { const y = (j / 8) * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = "rgba(110,231,183,.45)";
  ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
  const vp = st.vrms * Math.SQRT2;
  const tTotal = st.tdiv * 10 / 1000; // detik
  const vSkala = (H / 8) / st.vdiv; // px per volt
  const n = st.mode === "3" ? 3 : 1;
  for (let k = 0; k < n; k++) {
    ctx.strokeStyle = n === 1 ? "#6ee7b7" : WARNA[k];
    ctx.lineWidth = 2.2 * dpr;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) {
      const t = (x / W) * tTotal;
      const v = vp * Math.sin(2 * Math.PI * st.f * t + st.fase - (k * 2 * Math.PI) / 3);
      const y = H / 2 - v * vSkala;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // garis bantu Vpuncak & Vrms (1 fasa)
  if (n === 1) {
    ctx.setLineDash([6 * dpr, 6 * dpr]);
    ctx.strokeStyle = "#fbbf24";
    for (const s of [1, -1]) { const y = H / 2 - s * vp * vSkala; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = "#60a5fa";
    const yr = H / 2 - st.vrms * vSkala;
    ctx.beginPath(); ctx.moveTo(0, yr); ctx.lineTo(W, yr); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `${12 * dpr}px system-ui`;
    ctx.fillStyle = "#fbbf24"; ctx.fillText(`V puncak = ${angka(vp, 1)} V`, 8 * dpr, H / 2 - vp * vSkala - 6 * dpr);
    ctx.fillStyle = "#60a5fa"; ctx.fillText(`V rms = ${angka(st.vrms, 0)} V`, 8 * dpr, yr + 16 * dpr);
  }
  ctx.font = `${12 * dpr}px ui-monospace, monospace`;
  ctx.fillStyle = "#6ee7b7";
  ctx.fillText(`${st.vdiv} V/div   ${st.tdiv} ms/div`, W - 190 * dpr, H - 10 * dpr);
  gambarFasor();
}

function gambarFasor() {
  const dpr = ukurKanvas(fv);
  const W = fv.width, H = fv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.38;
  fctx.fillStyle = "#fff"; fctx.fillRect(0, 0, W, H);
  fctx.strokeStyle = "#d9e0e8"; fctx.lineWidth = dpr;
  fctx.beginPath(); fctx.arc(cx, cy, R, 0, 2 * Math.PI); fctx.stroke();
  fctx.beginPath(); fctx.moveTo(cx - R - 8, cy); fctx.lineTo(cx + R + 8, cy); fctx.moveTo(cx, cy - R - 8); fctx.lineTo(cx, cy + R + 8); fctx.stroke();
  const n = st.mode === "3" ? 3 : 1;
  const warnaF = ["#b45309", "#1b2430", "#6b7280"];
  const ujung = [];
  for (let k = 0; k < n; k++) {
    const a = st.fase - (k * 2 * Math.PI) / 3;
    const x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
    ujung.push([x, y]);
    fctx.strokeStyle = n === 1 ? "#14589e" : warnaF[k];
    fctx.lineWidth = 3 * dpr;
    fctx.beginPath(); fctx.moveTo(cx, cy); fctx.lineTo(x, y); fctx.stroke();
    fctx.fillStyle = fctx.strokeStyle;
    fctx.font = `bold ${12 * dpr}px system-ui`;
    fctx.fillText(n === 1 ? "V" : NAMA[k], x + 4 * dpr, y - 4 * dpr);
    // proyeksi = nilai sesaat
    fctx.setLineDash([3 * dpr, 3 * dpr]); fctx.lineWidth = dpr;
    fctx.beginPath(); fctx.moveTo(x, y); fctx.lineTo(cx, y); fctx.stroke(); fctx.setLineDash([]);
  }
  if (n === 3) { // tegangan antarfasa L1–L2
    fctx.strokeStyle = "#c8202a"; fctx.lineWidth = 2 * dpr; fctx.setLineDash([6 * dpr, 4 * dpr]);
    fctx.beginPath(); fctx.moveTo(ujung[1][0], ujung[1][1]); fctx.lineTo(ujung[0][0], ujung[0][1]); fctx.stroke(); fctx.setLineDash([]);
    fctx.fillStyle = "#c8202a"; fctx.font = `${11 * dpr}px system-ui`;
    fctx.fillText("V L1–L2", (ujung[0][0] + ujung[1][0]) / 2 + 6 * dpr, (ujung[0][1] + ujung[1][1]) / 2);
  }
}

function nilai() {
  const vp = st.vrms * Math.SQRT2;
  $("#nVp").textContent = `${angka(vp, 1)} V`;
  $("#nVpp").textContent = `${angka(2 * vp, 1)} V`;
  $("#nT").textContent = `${angka(1000 / st.f, 2)} ms`;
  $("#nW").textContent = `${angka(2 * Math.PI * st.f, 1)} rad/s`;
  $("#nLL").textContent = st.mode === "3" ? `${angka(st.vrms * Math.sqrt(3), 1)} V` : "–";
  $("#oV").textContent = `${st.vrms} V`;
  $("#oF").textContent = `${st.f} Hz`;
  document.querySelectorAll("#pilihMode button").forEach((b) => b.classList.toggle("aktif", b.dataset.mode === st.mode));
  document.querySelectorAll("#pilihT button").forEach((b) => b.classList.toggle("aktif", Number(b.dataset.t) === st.tdiv));
  document.querySelectorAll("#pilihVd button").forEach((b) => b.classList.toggle("aktif", Number(b.dataset.v) === st.vdiv));
  $("#btnJeda").textContent = st.jalan ? "⏸ Jeda" : "▶ Jalankan";
  cekTugas();
}

const TUGAS = [
  { id: "a", teks: "Atur 220 V rms, 50 Hz. Berapa tegangan puncaknya?", cek: () => st.vrms === 220 && st.f === 50 },
  { id: "b", teks: "Pilih skala sehingga tepat 1 periode (20 ms) memenuhi layar 10 div.", cek: () => st.f === 50 && st.tdiv === 2 },
  { id: "c", teks: "Atur skala tegangan sehingga gelombang 220 V tidak terpotong layar.", cek: () => st.vrms === 220 && st.vdiv * 4 >= 311 },
  { id: "d", teks: "Tampilkan 3 fasa dan baca tegangan antarfasanya.", cek: () => st.mode === "3" && st.vrms === 220 },
  { id: "e", teks: "Ubah frekuensi menjadi 60 Hz (seperti di beberapa negara lain). Berapa periodenya?", cek: () => st.f === 60 },
];
const ok = new Set();
function cekTugas() {
  TUGAS.forEach((t) => { if (t.cek()) ok.add(t.id); });
  $("#tugas").innerHTML = "";
  TUGAS.forEach((t) => $("#tugas").append(h("li", { class: ok.has(t.id) ? "ok" : null }, t.teks)));
  $("#skor").textContent = `${ok.size}/${TUGAS.length}`;
}

$("#sV").addEventListener("input", (e) => { st.vrms = Number(e.target.value); nilai(); gambar(); });
$("#sF").addEventListener("input", (e) => { st.f = Number(e.target.value); nilai(); gambar(); });
document.querySelectorAll("#pilihMode button").forEach((b) => b.addEventListener("click", () => { st.mode = b.dataset.mode; nilai(); gambar(); }));
document.querySelectorAll("#pilihT button").forEach((b) => b.addEventListener("click", () => { st.tdiv = Number(b.dataset.t); nilai(); gambar(); }));
document.querySelectorAll("#pilihVd button").forEach((b) => b.addEventListener("click", () => { st.vdiv = Number(b.dataset.v); nilai(); gambar(); }));
$("#btnJeda").addEventListener("click", () => { st.jalan = !st.jalan; nilai(); });

let t0 = performance.now();
function loop(t) {
  const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
  // fasor berputar diperlambat (1 putaran per 4 detik) agar dapat diamati
  if (st.jalan) { st.fase = (st.fase + dt * 2 * Math.PI / 4) % (2 * Math.PI); gambar(); }
  requestAnimationFrame(loop);
}
window.addEventListener("resize", gambar);
nilai();
gambar();
requestAnimationFrame(loop);
