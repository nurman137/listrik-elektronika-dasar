// Simulator starter DOL: panel 3D + diagram daya & kontrol yang menyala sesuai jalur arus.
import * as THREE from "three";
import { h, angka } from "./site.js";
import { Viewer3D } from "./viewer3d.js";

const $ = (s) => document.querySelector(s);
const deg = THREE.MathUtils.degToRad;
const IN = 3.5; // arus nominal motor (A)

const st = {
  q1: false, f2: false, start: false, stop: false, overload: false,
  trip: false, heat: 0, k1: false, k1Pos: 0, speed: 0, resetTekan: 0,
};
const lalu = {};

// -------------------------------------------------------------- log ---
const logEl = $("#log");
function log(teks) {
  const t = new Date();
  logEl.prepend(h("p", { html: `<b>${String(t.getMinutes()).padStart(2, "0")}:${String(t.getSeconds()).padStart(2, "0")}</b> ${teks}` }));
}

// --------------------------------------------------------- tantangan ---
const TUGAS = [
  { id: "jalan", teks: "Jalankan motor, lalu lepaskan START – motor tetap berputar (self-holding)." },
  { id: "henti", teks: "Hentikan motor dengan tombol STOP." },
  { id: "q1off", teks: "Coba START ketika Q1 OFF tetapi F2 ON. Apa yang terjadi?" },
  { id: "trip", teks: "Beri beban lebih sampai TOR trip." },
  { id: "reset", teks: "Matikan beban lebih, reset TOR, lalu jalankan motor kembali." },
];
const selesai = new Set();
function tandai(id) {
  if (selesai.has(id)) return;
  selesai.add(id);
  renderTugas();
}
function renderTugas() {
  const ul = $("#tugas");
  ul.innerHTML = "";
  TUGAS.forEach((t) => ul.append(h("li", { class: selesai.has(t.id) ? "ok" : null }, t.teks)));
  $("#skorTugas").textContent = `${selesai.size}/${TUGAS.length}`;
}

// ------------------------------------------------------------ logika ---
function langkah(dt) {
  const motorJalan = st.k1 && st.q1;
  // pemanasan bimetal TOR
  if (motorJalan && st.overload) st.heat = Math.min(1, st.heat + dt / 4);
  else st.heat = Math.max(0, st.heat - dt / 7);
  if (st.heat >= 1 && !st.trip) {
    st.trip = true;
    log("Bimetal F3 melengkung → <b>TOR TRIP</b>: kontak 95-96 membuka (kumparan K1 kehilangan arus, K1 lepas) dan 97-98 menutup (H2 OVERLOAD menyala).");
    tandai("trip");
  }
  const koil = st.f2 && !st.trip && !st.stop && (st.start || st.k1);
  if (koil !== st.k1) {
    st.k1 = koil;
    if (koil) {
      log("Arus mengalir L → F2 → F3 95-96 → S1 (NC) → S2 → <b>kumparan K1 (A1-A2)</b>: K1 menarik. Kontak 13-14 menutup (self-holding), H1 JALAN menyala.");
      if (st.q1) log("Kontak utama K1 menutup → motor start langsung (DOL): arus awal ± 6× arus nominal, lalu turun.");
      else { log("K1 menarik, tetapi <b>Q1 OFF</b> → rangkaian daya terputus, motor tidak berputar."); if (st.f2) tandai("q1off"); }
      if (selesai.has("trip") && !st.trip && !st.overload) tandai("reset");
    } else {
      log(st.trip ? "K1 lepas akibat TOR trip – motor berhenti." : !st.f2 ? "F2 OFF → kumparan K1 kehilangan tegangan, K1 lepas." : "Jalur kumparan terputus → <b>K1 lepas</b>, kontak 13-14 membuka, H1 padam, motor berhenti.");
    }
  }
  // gerak kontaktor & motor
  st.k1Pos += ((st.k1 ? 1 : 0) - st.k1Pos) * Math.min(1, dt * 25);
  const jalan = st.k1 && st.q1;
  st.speed += ((jalan ? 1 : 0) - st.speed) * Math.min(1, dt * (jalan ? 1.1 : 0.45));
  if (st.speed < 0.002 && !jalan) st.speed = 0;
  st.resetTekan = Math.max(0, st.resetTekan - dt * 4);
  st.sudut = ((st.sudut || 0) + st.speed * dt * 540) % 360;
  // tantangan self-holding
  if (st.k1 && !st.start && !st.stop && st.q1) tandai("jalan");
  if (lalu.k1 && !st.k1 && st.stop && selesai.has("jalan")) tandai("henti");
  lalu.k1 = st.k1;
}

function arus() {
  if (!(st.k1 && st.q1)) return 0;
  return IN * (1 + 5 * (1 - st.speed) ** 2) * (st.overload ? 1.45 : 1);
}

// --------------------------------------------------------- diagram ---
function nyalakan(svg, id, on) {
  svg.querySelectorAll(`[data-seg~="${id}"]`).forEach((e) => e.classList.toggle("on", !!on));
}
function kontak(svg, id, tutup) {
  const b = svg.querySelector(`#${id}`);
  if (b) b.setAttribute("transform", tutup ? "" : `rotate(-28 ${b.getAttribute("x1")} ${b.getAttribute("y1")})`);
}

function renderDiagram() {
  const c = $("#kontrol"), p = $("#daya");
  const a9596 = st.f2 && !st.trip;
  const aS1 = a9596 && !st.stop;
  const aS2 = aS1 && st.start;
  const a13 = aS1 && st.k1;
  const koil = st.k1;
  nyalakan(c, "f2", st.f2);
  nyalakan(c, "9596", a9596);
  nyalakan(c, "s1", aS1);
  nyalakan(c, "s2", aS2);
  nyalakan(c, "k13", a13);
  nyalakan(c, "koil", koil);
  nyalakan(c, "h2", st.f2 && st.trip);
  c.querySelector("#koilK1").classList.toggle("on", koil);
  c.querySelector("#lampH1").classList.toggle("on", koil);
  c.querySelector("#lampH2").classList.toggle("on", st.f2 && st.trip);
  kontak(c, "kF2", st.f2);
  kontak(c, "k9596", !st.trip);
  kontak(c, "kS1", !st.stop);
  kontak(c, "kS2", st.start);
  kontak(c, "k1314", st.k1);
  kontak(c, "k9798", st.trip);
  // daya
  nyalakan(p, "q1", st.q1);
  nyalakan(p, "k1", st.q1 && st.k1);
  ["kQ1a", "kQ1b", "kQ1c"].forEach((id) => kontak(p, id, st.q1));
  ["kK1a", "kK1b", "kK1c"].forEach((id) => kontak(p, id, st.k1));
  p.querySelector("#motorM1").classList.toggle("on", st.q1 && st.k1);
  p.querySelector("#rotorM1").setAttribute("transform", `rotate(${st.sudut || 0} 200 228)`);
}

function renderStatus() {
  const I = arus();
  const set = (id, teks, cls) => { const el = $(id); el.querySelector("b").textContent = teks; el.className = cls || ""; };
  set("#stMotor", st.speed > 0.02 ? `BERPUTAR ${angka(1420 * st.speed, 0)} rpm` : "BERHENTI", st.speed > 0.02 ? "on" : "");
  set("#stK1", st.k1 ? "MENARIK" : "LEPAS", st.k1 ? "on" : "");
  set("#stH1", st.k1 && st.f2 ? "MENYALA" : "padam", st.k1 && st.f2 ? "on" : "");
  set("#stH2", st.trip && st.f2 ? "MENYALA" : "padam", st.trip && st.f2 ? "trip" : "");
  set("#stI", `${angka(I, 1)} A`, I > IN * 1.2 ? "trip" : I > 0 ? "on" : "");
  set("#stTOR", st.trip ? "TRIP" : `normal (${Math.round(st.heat * 100)}%)`, st.trip ? "trip" : "");
  $("#panas").style.width = `${st.heat * 100}%`;
  $("#btnQ1").setAttribute("aria-pressed", st.q1);
  $("#btnF2").setAttribute("aria-pressed", st.f2);
  $("#btnOL").setAttribute("aria-pressed", st.overload);
  $("#btnStart").classList.toggle("tekan", st.start);
  $("#btnStop").classList.toggle("tekan", st.stop);
}

// --------------------------------------------------------------- 3D ---
let viewer = null;
const rest = {};
function siap3D() {
  viewer = new Viewer3D($("#dol3d"), {
    src: "assets/models/panel_dol.glb", poster: "assets/img/models/panel_dol.png", judul: "Panel DOL",
    klip: false, xray: false, lazy: false, labelAwal: false, view: [0.4, -1.5, 0.4], zoom: 0.8, target: [0.08, -0.1, -0.1],
  });
  viewer.ketika.then(() => {
    for (const n of ["k1_armatur_grup", "s1_tutup", "s1_jembatan", "s2_tutup", "s2_jembatan", "f3_bendera_trip", "f3_tombol_reset"]) {
      const o = viewer.node(n);
      if (o) rest[n] = o.position.clone();
    }
    const lensa = (nm) => { const o = viewer.node(nm); if (o?.material) { o.material = o.material.clone(); } return o; };
    const l1 = lensa("h1_lensa"), l2 = lensa("h2_lensa");
    viewer.onFrame((dt) => {
      const geser = (n, dz) => { const o = viewer.node(n); if (o && rest[n]) o.position.z = rest[n].z + dz; };
      const tuas = (n, on) => { const o = viewer.node(n); if (o) o.rotation.x += ((on ? deg(-32) : deg(32)) - o.rotation.x) * 0.35; };
      tuas("q1_tuas", st.q1);
      tuas("f2_tuas", st.f2);
      geser("k1_armatur_grup", -0.003 * st.k1Pos);
      geser("s1_tutup", st.stop ? -0.004 : 0); geser("s1_jembatan", st.stop ? -0.004 : 0);
      geser("s2_tutup", st.start ? -0.004 : 0); geser("s2_jembatan", st.start ? -0.004 : 0);
      geser("f3_bendera_trip", st.trip ? 0.0045 : 0);
      geser("f3_tombol_reset", -0.0025 * Math.min(1, st.resetTekan));
      for (let i = 1; i <= 3; i++) { const b = viewer.node(`f3_bimetal_${i}`); if (b) b.rotation.x = deg(9) * st.heat; }
      const h1 = st.k1 && st.f2, h2 = st.trip && st.f2;
      const g1 = viewer.node("h1_nyala"), g2 = viewer.node("h2_nyala");
      if (g1) g1.scale.setScalar(h1 ? 1 : 0.001);
      if (g2) g2.scale.setScalar(h2 ? 1 : 0.001);
      if (l1?.material) l1.material.emissiveIntensity = h1 ? 4 : 0.25;
      if (l2?.material) l2.material.emissiveIntensity = h2 ? 4 : 0.25;
      const rotor = viewer.node("m1_rotor");
      if (rotor) rotor.rotation.x += st.speed * 2 * Math.PI * 1.6 * dt;
    });
    // klik pada objek 3D
    const el = viewer.renderer.domElement;
    let tekan = null;
    el.addEventListener("pointerdown", (e) => {
      const n = viewer.pilih(e, ["s1_tutup", "s2_tutup", "q1_tuas", "f2_tuas", "f3_tombol_reset"]);
      if (!n) return;
      viewer.controls.enabled = false;
      if (n === "s2_tutup") { tekan = "start"; tekanStart(true); }
      else if (n === "s1_tutup") { tekan = "stop"; tekanStop(true); }
      else if (n === "q1_tuas") $("#btnQ1").click();
      else if (n === "f2_tuas") $("#btnF2").click();
      else if (n === "f3_tombol_reset") $("#btnReset").click();
    });
    window.addEventListener("pointerup", () => {
      if (tekan === "start") tekanStart(false);
      if (tekan === "stop") tekanStop(false);
      tekan = null;
      if (viewer.controls) viewer.controls.enabled = true;
    });
  }).catch(() => {});
}

// ------------------------------------------------------------ kendali ---
function tekanStart(on) {
  if (on === st.start) return;
  st.start = on;
  if (on) {
    log("S2 <b>START</b> ditekan.");
    if (!st.f2) log("F2 OFF – rangkaian kontrol tidak bertegangan, tidak terjadi apa-apa.");
    else if (st.trip) log("TOR masih trip – kontak 95-96 terbuka, K1 tidak dapat menarik. Reset TOR dulu.");
  } else if (st.k1) log("S2 dilepas – K1 tetap menarik melalui kontak 13-14 (<b>self-holding</b>).");
  langkah(0); // proses segera agar tekanan singkat tidak terlewat
}
function tekanStop(on) {
  if (on === st.stop) return;
  st.stop = on;
  if (on) log("S1 <b>STOP</b> (NC) ditekan – jalur ke kumparan K1 terputus.");
  langkah(0);
}
function pasangTombol(el, fn) {
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* sintetis */ } fn(true); });
  el.addEventListener("pointerup", () => fn(false));
  el.addEventListener("pointercancel", () => fn(false));
  el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); fn(true); } });
  el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") fn(false); });
}
pasangTombol($("#btnStart"), tekanStart);
pasangTombol($("#btnStop"), tekanStop);
$("#btnQ1").addEventListener("click", () => { st.q1 = !st.q1; log(st.q1 ? "Q1 ON – rangkaian daya siap." : "Q1 OFF – rangkaian daya terputus."); });
$("#btnF2").addEventListener("click", () => { st.f2 = !st.f2; log(st.f2 ? "F2 ON – rangkaian kontrol bertegangan." : "F2 OFF – rangkaian kontrol tidak bertegangan."); });
$("#btnOL").addEventListener("click", () => {
  st.overload = !st.overload;
  log(st.overload ? "Beban lebih: poros motor diberi beban berat (misal conveyor macet). Arus naik ± 1,45× nominal; bimetal TOR mulai memanas." : "Beban kembali normal.");
});
$("#btnReset").addEventListener("click", () => {
  st.resetTekan = 1.5;
  if (!st.trip) { log("Tombol RESET F3 ditekan – TOR tidak sedang trip."); return; }
  if (st.heat > 0.35) { log(`Bimetal masih panas (${Math.round(st.heat * 100)}%). Tunggu dingin, lalu reset.`); return; }
  st.trip = false;
  log("TOR di-<b>reset</b>: 95-96 menutup kembali, H2 padam. Pastikan penyebab beban lebih sudah diatasi sebelum start.");
});
$("#btnUlang").addEventListener("click", () => {
  Object.assign(st, { q1: false, f2: false, start: false, stop: false, overload: false, trip: false, heat: 0, k1: false, speed: 0 });
  log("Simulator diatur ulang.");
});

// -------------------------------------------------------------- loop ---
// logika berjalan dengan pewaktu tetap (tidak bergantung kecepatan render),
// tampilan diperbarui setiap frame
let t0 = performance.now();
setInterval(() => {
  const t = performance.now();
  langkah(Math.min(0.25, (t - t0) / 1000));
  t0 = t;
}, 50);
function loop() {
  renderDiagram();
  renderStatus();
  requestAnimationFrame(loop);
}
renderTugas();
log("Mulai: nyalakan Q1 dan F2, lalu tekan START.");
siap3D();
requestAnimationFrame(loop);
