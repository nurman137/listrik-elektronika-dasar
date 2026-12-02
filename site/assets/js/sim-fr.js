// Simulator forward–reverse (dengan/tanpa interlock) dan sequence dua motor.
import { h, angka } from "./site.js";
import { Viewer3D } from "./viewer3d.js";

const $ = (s) => document.querySelector(s);
const st = {
  mode: "fr",
  // forward-reverse
  s0: false, s1: false, s2: false, interlock: true, k1: false, k2: false, trip: false, speed: 0,
  // sequence
  q0: false, q1s: false, q2s: false, q3: false, m1: false, m2: false, sp1: 0, sp2: 0,
};
const logEl = $("#log");
function log(t) {
  const d = new Date();
  logEl.prepend(h("p", { html: `<b>${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}</b> ${t}` }));
}

// ------------------------------------------------------------ logika ---
function langkahFR() {
  const k1Lama = st.k1, k2Lama = st.k2;
  for (let i = 0; i < 2; i++) {
    const k1 = !st.trip && !st.s0 && (st.s1 || st.k1) && (!st.interlock || !st.k2);
    const k2 = !st.trip && !st.s0 && (st.s2 || st.k2) && (!st.interlock || !k1);
    st.k1 = k1; st.k2 = k2;
  }
  if (st.k1 && st.k2) {
    st.trip = true; st.k1 = st.k2 = false;
    log("💥 <b>K1 dan K2 aktif bersamaan → L1 dan L3 terhubung langsung (hubung singkat antarfasa)!</b> Q1 trip. Inilah alasan interlock wajib dipasang.");
    tandai("pendek");
  }
  if (st.k1 !== k1Lama) log(st.k1 ? "K1 (MAJU) menarik – kontak NC K1 21-22 di rangkaian K2 membuka (interlock)." : "K1 lepas.");
  if (st.k2 !== k2Lama) log(st.k2 ? "K2 (MUNDUR) menarik – L1 dan L3 ditukar, motor berputar terbalik." : "K2 lepas.");
}
function langkahSeq() {
  const m1Lama = st.m1, m2Lama = st.m2;
  st.m1 = !st.q0 && (st.q1s || st.m1);
  st.m2 = !st.q0 && !st.q3 && st.m1 && (st.q2s || st.m2);
  if (st.m1 !== m1Lama) log(st.m1 ? "K1 menarik: <b>M1 (conveyor hilir/pompa pelumas)</b> jalan. Kontak NO K1 23-24 menutup → rangkaian K2 siap." : "K1 lepas: M1 berhenti → kontak K1 23-24 membuka, M2 ikut berhenti.");
  if (st.m2 !== m2Lama) log(st.m2 ? "K2 menarik: <b>M2 (conveyor hulu/spindel)</b> jalan." : "K2 lepas: M2 berhenti.");
  if (st.m1 && st.m2) tandai("seq");
}

let tLalu = performance.now();
setInterval(() => {
  const t = performance.now(), dt = Math.min(0.25, (t - tLalu) / 1000); tLalu = t;
  if (st.mode === "fr") {
    langkahFR();
    const target = st.k1 ? 1 : st.k2 ? -1 : 0;
    st.speed += (target - st.speed) * Math.min(1, dt * (target ? 1.2 : 0.6));
    if (st.k2 && st.speed < -0.5) tandai("mundur");
    if (st.k1 && st.speed > 0.5) tandai("maju");
  } else {
    langkahSeq();
    st.sp1 += ((st.m1 ? 1 : 0) - st.sp1) * Math.min(1, dt * 1.2);
    st.sp2 += ((st.m2 ? 1 : 0) - st.sp2) * Math.min(1, dt * 1.2);
  }
}, 50);

// ------------------------------------------------------------ tugas ---
const TUGAS = [
  { id: "maju", teks: "Jalankan conveyor MAJU." },
  { id: "tolak", teks: "Saat MAJU berjalan, tekan MUNDUR (interlock aktif). Amati: tidak terjadi apa-apa." },
  { id: "mundur", teks: "Hentikan, lalu jalankan conveyor MUNDUR." },
  { id: "pendek", teks: "Matikan interlock, lalu tekan MAJU dan MUNDUR bersamaan. Apa akibatnya?" },
  { id: "seq", teks: "Sequence: jalankan M2. Bisakah M2 dijalankan sebelum M1?" },
];
const ok = new Set();
function tandai(id) { if (!ok.has(id)) { ok.add(id); renderTugas(); } }
function renderTugas() {
  $("#tugas").innerHTML = "";
  TUGAS.forEach((t) => $("#tugas").append(h("li", { class: ok.has(t.id) ? "ok" : null }, t.teks)));
  $("#skor").textContent = `${ok.size}/${TUGAS.length}`;
}

// ---------------------------------------------------------- diagram ---
function seg(svg, id, on) { svg.querySelectorAll(`[data-seg~="${id}"]`).forEach((e) => e.classList.toggle("on", !!on)); }
function kontak(svg, id, tutup) {
  const b = svg.querySelector(`#${id}`);
  if (b) b.setAttribute("transform", tutup ? "" : `rotate(-28 ${b.getAttribute("x1")} ${b.getAttribute("y1")})`);
}
function renderFR() {
  const c = $("#kontrolFR"), p = $("#dayaFR");
  const a0 = !st.s0 && !st.trip;
  const a1 = a0 && (st.s1 || st.k1);
  const a2 = a0 && (st.s2 || st.k2);
  seg(c, "s0", a0); seg(c, "s1", a0 && st.s1); seg(c, "k13", a0 && st.k1); seg(c, "b1", a1);
  seg(c, "s2", a0 && st.s2); seg(c, "k23", a0 && st.k2); seg(c, "b2", a2);
  seg(c, "c1", st.k1); seg(c, "c2", st.k2);
  kontak(c, "cS0", !st.s0); kontak(c, "cS1", st.s1); kontak(c, "cS2", st.s2);
  kontak(c, "cK1a", st.k1); kontak(c, "cK2a", st.k2);
  kontak(c, "cK2nc", !st.k2); kontak(c, "cK1nc", !st.k1);
  c.querySelectorAll(".ilk").forEach((e) => (e.style.display = st.interlock ? "" : "none"));
  c.querySelectorAll(".jumper-ilk").forEach((e) => (e.style.display = st.interlock ? "none" : ""));
  c.querySelector("#koilK1").classList.toggle("on", st.k1);
  c.querySelector("#koilK2").classList.toggle("on", st.k2);
  seg(p, "q", !st.trip); seg(p, "pk1", st.k1); seg(p, "pk2", st.k2); seg(p, "m", st.k1 || st.k2);
  ["a", "b", "c"].forEach((x) => { kontak(p, `pK1${x}`, st.k1); kontak(p, `pK2${x}`, st.k2); });
  p.querySelector("#motorFR").classList.toggle("on", st.k1 || st.k2);
  $("#stArah").textContent = Math.abs(st.speed) < 0.03 ? "BERHENTI" : st.speed > 0 ? "MAJU →" : "← MUNDUR";
  $("#stArah").className = Math.abs(st.speed) < 0.03 ? "" : "on";
  $("#stK").textContent = `K1 ${st.k1 ? "ON" : "off"} · K2 ${st.k2 ? "ON" : "off"}`;
  $("#stQ").textContent = st.trip ? "TRIP (hubung singkat)" : "ON";
  $("#stQ").className = st.trip ? "trip" : "";
  $("#btnResetQ").hidden = !st.trip;
  $("#btnIlk").setAttribute("aria-pressed", st.interlock);
}
function renderSeq() {
  const c = $("#kontrolSeq");
  const a0 = !st.q0;
  seg(c, "q0", a0); seg(c, "q1", a0 && st.q1s); seg(c, "km1", a0 && st.m1); seg(c, "c1", st.m1);
  seg(c, "k1no", a0 && st.m1); seg(c, "q3", a0 && st.m1 && !st.q3); seg(c, "q2", a0 && st.m1 && !st.q3 && st.q2s); seg(c, "km2", a0 && st.m1 && !st.q3 && st.m2); seg(c, "c2", st.m2);
  kontak(c, "dS0", !st.q0); kontak(c, "dS1", st.q1s); kontak(c, "dK1", st.m1); kontak(c, "dK1no", st.m1);
  kontak(c, "dS3", !st.q3); kontak(c, "dS2", st.q2s); kontak(c, "dK2", st.m2);
  c.querySelector("#koilS1").classList.toggle("on", st.m1);
  c.querySelector("#koilS2").classList.toggle("on", st.m2);
  for (const [id, sp] of [["#rotS1", st.sp1], ["#rotS2", st.sp2]]) {
    const e = $(id); e._a = ((e._a || 0) + sp * 9) % 360; e.setAttribute("transform", `rotate(${e._a} ${e.dataset.cx} ${e.dataset.cy})`);
  }
  $("#stM1").textContent = st.sp1 > 0.03 ? "JALAN" : "berhenti";
  $("#stM2").textContent = st.sp2 > 0.03 ? "JALAN" : "berhenti";
}
function loop() {
  if (st.mode === "fr") renderFR(); else renderSeq();
  requestAnimationFrame(loop);
}

// --------------------------------------------------------------- 3D ---
const v = new Viewer3D($("#conv3d"), { src: "assets/models/conveyor.glb", poster: "assets/img/models/conveyor.png", judul: "Conveyor", klip: false, xray: false, lazy: false, view: [0.7, -1.4, 0.8], zoom: 0.95 });
v.ketika.then(() => {
  const pr = v.node("produk");
  v.onFrame((dt) => {
    const sp = st.mode === "fr" ? st.speed : st.sp1;
    if (pr) {
      pr.position.x += sp * dt * 0.18;
      if (pr.position.x > 0.36) pr.position.x = -0.36;
      if (pr.position.x < -0.36) pr.position.x = 0.36;
    }
    for (const n of ["roller_penggerak", "roller_ujung"]) { const r = v.node(n); if (r) r.rotation.z -= sp * dt * 7.2; }
    const rot = v.node("m1_rotor"); if (rot) rot.rotation.x += sp * dt * 20;
  });
}).catch(() => {});

// ------------------------------------------------------------ kendali ---
function tombol(el, set) {
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); set(true); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(ev, () => set(false));
  el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); set(true); } });
  el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") set(false); });
}
tombol($("#bS0"), (on) => { if (on && !st.s0) log("S0 STOP ditekan."); st.s0 = on; langkahFR(); });
tombol($("#bS1"), (on) => {
  if (on && !st.s1) { log("S1 MAJU ditekan."); if (st.k2 && st.interlock) { log("…K2 masih aktif → NC K2 21-22 terbuka, K1 tidak dapat menarik (interlock bekerja). Tekan STOP dulu."); tandai("tolak"); } }
  st.s1 = on; langkahFR();
});
tombol($("#bS2"), (on) => {
  if (on && !st.s2) { log("S2 MUNDUR ditekan."); if (st.k1 && st.interlock) { log("…K1 masih aktif → NC K1 21-22 terbuka, K2 tidak dapat menarik (interlock bekerja). Tekan STOP dulu."); tandai("tolak"); } }
  st.s2 = on; langkahFR();
});
$("#bBersama").addEventListener("click", () => {
  log("S1 dan S2 ditekan <b>bersamaan</b>.");
  st.s1 = st.s2 = true; langkahFR();
  setTimeout(() => { st.s1 = st.s2 = false; }, 400);
});
$("#btnIlk").addEventListener("click", () => { st.interlock = !st.interlock; log(st.interlock ? "Interlock dipasang kembali." : "⚠ Interlock dilepas (kontak NC 21-22 dijumper) – hanya untuk percobaan simulasi!"); });
$("#btnResetQ").addEventListener("click", () => { st.trip = false; log("Q1 di-reset."); });
tombol($("#qS0"), (on) => { if (on && !st.q0) log("S0 STOP SEMUA ditekan."); st.q0 = on; langkahSeq(); });
tombol($("#qS1"), (on) => { if (on && !st.q1s) log("S1 START M1 ditekan."); st.q1s = on; langkahSeq(); });
tombol($("#qS2"), (on) => {
  if (on && !st.q2s) { log("S2 START M2 ditekan."); if (!st.m1) log("…M1 belum jalan → kontak NO K1 23-24 terbuka, K2 tidak dapat menarik (sequence)."); }
  st.q2s = on; langkahSeq();
});
tombol($("#qS3"), (on) => { if (on && !st.q3) log("S3 STOP M2 ditekan."); st.q3 = on; langkahSeq(); });
document.querySelectorAll("#tab button").forEach((b) => b.addEventListener("click", () => {
  st.mode = b.dataset.mode;
  document.querySelectorAll("#tab button").forEach((x) => x.classList.toggle("aktif", x === b));
  $("#panelFR").hidden = st.mode !== "fr";
  $("#panelSeq").hidden = st.mode !== "seq";
  $("#kontrolFR").style.display = st.mode === "fr" ? "" : "none";
  $("#kontrolSeq").style.display = st.mode === "seq" ? "" : "none";
  log(st.mode === "fr" ? "Mode forward–reverse." : "Mode sequence: M2 hanya dapat dijalankan setelah M1 berjalan.");
}));
$("#kontrolSeq").style.display = "none";
renderTugas();
log("Mode forward–reverse: tekan dan tahan MAJU atau MUNDUR. Tombol STOP menghentikan motor.");
requestAnimationFrame(loop);
void angka;
