// Mode Teknisi: troubleshooting starter DOL dengan gangguan acak.
// Rangkaian kontrol dihitung dengan analisis nodal (konduktansi), rangkaian daya dengan penelusuran fasa.
import { h, angka, beep } from "./site.js";

const $ = (s) => document.querySelector(s);

// ------------------------------------------------------------ gangguan ---
const GANGGUAN = [
  { id: "f2", nama: "F2 (MCB kontrol) trip / OFF", tingkat: 1 },
  { id: "stop", nama: "Kontak tombol STOP (NC) rusak – selalu terbuka", tingkat: 2 },
  { id: "start", nama: "Tombol START tidak menutup", tingkat: 2 },
  { id: "tor", nama: "TOR F3 trip (95-96 terbuka)", tingkat: 1 },
  { id: "coil", nama: "Kumparan K1 putus", tingkat: 3 },
  { id: "nkoil", nama: "Kabel netral kumparan K1 (A2–N) putus", tingkat: 3 },
  { id: "k13", nama: "Kontak bantu K1 13-14 tidak menutup (self-holding gagal)", tingkat: 2 },
  { id: "q1", nama: "Q1 (MCB daya) trip / OFF", tingkat: 2 },
  { id: "kmain", nama: "Kontak utama K1 fasa L2 aus (tidak menyambung)", tingkat: 3 },
  { id: "kabelW", nama: "Kabel motor fasa W putus", tingkat: 3 },
];
const R_KONTAK = 0.05, R_KABEL = 0.02, R_KOIL = 600, R_LAMPU = 1500, R_BELITAN = 2.4;

const st = {
  g: null, isolator: false, start: false, stop: false, k1: false,
  mode: "V", merah: null, hitam: null, aktif: "merah",
  ukur: 0, salahOhm: 0, salahDiag: 0, skorTotal: 0, kasus: 0, selesai: false,
};

// ------------------------------------------------------------ rangkaian kontrol ---
function sisiKontrol() {
  const g = st.g.id;
  const tutup = (b) => (b ? R_KONTAK : null);
  return [
    ["L", "c1", tutup(g !== "f2")],                 // F2
    ["c1", "c2", tutup(g !== "tor")],               // F3 95-96
    ["c2", "c3", tutup(g !== "stop" && !st.stop)],  // S1 STOP (NC)
    ["c3", "A1", tutup(g !== "start" && st.start)], // S2 START (NO)
    ["c3", "A1", tutup(g !== "k13" && st.k1)],      // K1 13-14
    ["A1", "A2", g === "coil" ? null : R_KOIL, "beban"], // kumparan K1
    ["A2", "N", g === "nkoil" ? null : R_KABEL],    // kabel netral kumparan
    ["A1", "N", R_LAMPU, "beban"],                  // H1 (netral sendiri)
    ["c1", "h2", tutup(g === "tor")],               // F3 97-98
    ["h2", "N", R_LAMPU, "beban"],                  // H2
  ];
}
const NODE_K = ["L", "c1", "c2", "c3", "A1", "A2", "N", "h2"];

/** Selesaikan tegangan node (analisis nodal). tetap: {node: tegangan}. Kembalikan {V: {...}, terhubung: Set} */
function nodal(nodes, sisi, tetap) {
  const idx = Object.fromEntries(nodes.map((n, i) => [n, i]));
  // komponen terhubung
  const adj = nodes.map(() => []);
  for (const [a, b, r] of sisi) if (r !== null) { adj[idx[a]].push(idx[b]); adj[idx[b]].push(idx[a]); }
  const kompo = new Array(nodes.length).fill(-1);
  let c = 0;
  for (let i = 0; i < nodes.length; i++) {
    if (kompo[i] >= 0) continue;
    const q = [i]; kompo[i] = c;
    while (q.length) { const u = q.pop(); for (const v of adj[u]) if (kompo[v] < 0) { kompo[v] = c; q.push(v); } }
    c++;
  }
  const V = {};
  const kompoTetap = new Set(Object.keys(tetap).map((n) => kompo[idx[n]]));
  const bebas = nodes.filter((n) => !(n in tetap) && kompoTetap.has(kompo[idx[n]]));
  const bi = Object.fromEntries(bebas.map((n, i) => [n, i]));
  const m = bebas.length;
  const A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
  for (const [a, b, r] of sisi) {
    if (r === null) continue;
    const g = 1 / r;
    for (const [p, q] of [[a, b], [b, a]]) {
      if (!(p in bi)) continue;
      A[bi[p]][bi[p]] += g;
      if (q in bi) A[bi[p]][bi[q]] -= g; else if (q in tetap) A[bi[p]][m] += g * tetap[q];
    }
  }
  // eliminasi Gauss
  for (let i = 0; i < m; i++) {
    let p = i;
    for (let k = i + 1; k < m; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]];
    if (Math.abs(A[i][i]) < 1e-12) continue;
    for (let k = 0; k < m; k++) {
      if (k === i) continue;
      const f = A[k][i] / A[i][i];
      for (let j = i; j <= m; j++) A[k][j] -= f * A[i][j];
    }
  }
  bebas.forEach((n, i) => (V[n] = Math.abs(A[i][i]) < 1e-12 ? 0 : A[i][m] / A[i][i]));
  Object.assign(V, tetap);
  const terhubung = new Set(nodes.filter((n) => kompoTetap.has(kompo[idx[n]])));
  return { V, terhubung, kompo: (n) => kompo[idx[n]] };
}

function hitungKontrol() {
  // iterasi agar status K1 (self-holding) stabil
  let hasil;
  for (let i = 0; i < 4; i++) {
    hasil = st.isolator ? nodal(NODE_K, sisiKontrol(), { L: 220, N: 0 }) : nodal(NODE_K, sisiKontrol(), { N: 0 });
    const vKoil = Math.abs((hasil.V.A1 || 0) - (hasil.V.A2 || 0));
    const baru = st.isolator && vKoil > 150 && st.g.id !== "coil";
    if (baru === st.k1) break;
    st.k1 = baru;
  }
  return hasil;
}

/** Resistansi antara dua node (injeksi arus 1 A, node b sebagai acuan). */
function resistansi(nodes, sisi, a, b) {
  if (a === b) return 0;
  const r = nodal(nodes, sisi.map(([p, q, x]) => [p, q, x]), { [b]: 0 });
  if (r.kompo(a) !== r.kompo(b)) return Infinity;
  // tambahkan sumber arus: selesaikan ulang dengan V(a) = 1 V lalu hitung arus yang mengalir
  const r2 = nodal(nodes, sisi, { [a]: 1, [b]: 0 });
  let I = 0;
  for (const [p, q, x] of sisi) {
    if (x === null) continue;
    if (p === a) I += (r2.V[a] - (r2.V[q] ?? 0)) / x;
    else if (q === a) I += (r2.V[a] - (r2.V[p] ?? 0)) / x;
  }
  return I > 0 ? 1 / I : Infinity;
}

// ------------------------------------------------------------ rangkaian daya ---
function sisiDaya() {
  const g = st.g.id;
  const s = [];
  for (const k of [1, 2, 3]) {
    s.push([`L${k}`, `q${k}`, g === "q1" ? null : R_KONTAK]);
    s.push([`q${k}`, `t${k}`, st.k1 && !(g === "kmain" && k === 2) ? R_KONTAK : null]);
  }
  s.push(["t1", "u", R_KABEL], ["t2", "v", R_KABEL], ["t3", "w", g === "kabelW" ? null : R_KABEL]);
  s.push(["u", "st", R_BELITAN, "beban"], ["v", "st", R_BELITAN, "beban"], ["w", "st", R_BELITAN, "beban"]);
  return s;
}
const NODE_D = ["L1", "L2", "L3", "q1", "q2", "q3", "t1", "t2", "t3", "u", "v", "w", "st"];

/** Fasa yang mencapai node (melalui kontak/kabel, tanpa melewati belitan). */
function fasaNode() {
  const f = {};
  if (!st.isolator) return f;
  const sisi = sisiDaya().filter(([, , r, jenis]) => r !== null && jenis !== "beban");
  for (const k of [1, 2, 3]) {
    const q = [`L${k}`]; f[`L${k}`] = k;
    while (q.length) {
      const u = q.pop();
      for (const [a, b] of sisi) {
        const v = a === u ? b : b === u ? a : null;
        if (v && !f[v]) { f[v] = k; q.push(v); }
      }
    }
  }
  return f;
}
function kondisiMotor() {
  const f = fasaNode();
  const n = new Set(["u", "v", "w"].map((t) => f[t]).filter(Boolean)).size;
  return n === 3 ? "jalan" : n === 2 ? "dengung" : "diam";
}

// ------------------------------------------------------------ pengukuran ---
const NAMA_TP = {
  L: "L (suplai kontrol)", c1: "setelah F2", c2: "setelah F3 95-96", c3: "setelah S1 STOP", A1: "A1 kumparan K1", A2: "A2 kumparan K1", N: "N (rel netral)", h2: "setelah F3 97-98",
  L1: "L1 masuk", L2: "L2 masuk", L3: "L3 masuk", q1: "Q1 keluar L1", q2: "Q1 keluar L2", q3: "Q1 keluar L3", t1: "K1 keluar T1", t2: "K1 keluar T2", t3: "K1 keluar T3",
  u: "motor U1", v: "motor V1", w: "motor W1",
};
const domain = (n) => (NODE_K.includes(n) ? "k" : "d");

function ukur() {
  const a = st.merah, b = st.hitam;
  if (!a || !b) return { teks: "– – –", satuan: st.mode === "V" ? "V~" : "Ω" };
  if (domain(a) !== domain(b)) return { teks: "– – –", satuan: "", catatan: "Pilih dua titik pada rangkaian yang sama (kontrol atau daya)." };
  if (st.mode === "V") {
    if (!st.isolator) return { teks: "0.0", satuan: "V~", nilai: 0 };
    if (domain(a) === "k") {
      const r = hitungKontrol();
      const va = r.terhubung.has(a) ? r.V[a] : 0, vb = r.terhubung.has(b) ? r.V[b] : 0;
      const v = Math.abs(va - vb);
      return { teks: v.toFixed(1), satuan: "V~", nilai: v, catatan: (!r.terhubung.has(a) || !r.terhubung.has(b)) ? "Salah satu titik tidak terhubung ke sumber (mengambang)." : "" };
    }
    const f = fasaNode();
    const fa = f[a], fb = f[b];
    const v = fa && fb && fa !== fb ? 380 + (Math.random() - 0.5) * 4 : 0;
    return { teks: v.toFixed(1), satuan: "V~", nilai: v, catatan: (!fa || !fb) ? "Titik tidak mendapat fasa (dalam simulasi dibaca ≈ 0 V; di lapangan bisa ada tegangan balik lewat belitan motor)." : "" };
  }
  // ohm
  if (st.isolator) {
    st.salahOhm++;
    return { teks: "Err", satuan: "Ω", bahaya: true, catatan: "⚠ Panel masih bertegangan! Matikan isolator (LOTO) sebelum mengukur resistansi/continuity. (−15 poin)" };
  }
  const R = domain(a) === "k" ? resistansi(NODE_K, sisiKontrol(), a, b) : resistansi(NODE_D, sisiDaya(), a, b);
  if (!isFinite(R) || R > 2e6) return { teks: "OL", satuan: "Ω", nilai: Infinity };
  return { teks: R < 10 ? R.toFixed(2) : R.toFixed(0), satuan: "Ω", nilai: R, bunyi: R < 30 };
}

// ------------------------------------------------------------ tampilan ---
const logEl = $("#log");
function log(t) { logEl.prepend(h("p", { html: t })); }

function renderGejala() {
  const r = hitungKontrol();
  const vH1 = st.isolator ? Math.abs((r.V.A1 || 0) - 0) : 0;
  const vH2 = st.isolator ? Math.abs((r.V.h2 || 0) - 0) : 0;
  const motor = st.isolator ? kondisiMotor() : "diam";
  const set = (id, teks, cls) => { const e = $(id); e.querySelector("b").textContent = teks; e.className = cls || ""; };
  set("#gIso", st.isolator ? "ON (bertegangan)" : "OFF (terkunci)", st.isolator ? "trip" : "on");
  set("#gK1", st.k1 ? "MENARIK" : "lepas", st.k1 ? "on" : "");
  set("#gH1", vH1 > 150 ? "MENYALA" : "padam", vH1 > 150 ? "on" : "");
  set("#gH2", vH2 > 150 ? "MENYALA" : "padam", vH2 > 150 ? "trip" : "");
  set("#gM", motor === "jalan" ? "BERPUTAR" : motor === "dengung" ? "BERDENGUNG, tidak berputar" : "diam", motor === "jalan" ? "on" : motor === "dengung" ? "trip" : "");
}
function render() {
  const u = ukur();
  $("#lcdTeks").textContent = u.teks;
  $("#lcdSatuan").textContent = u.satuan + (u.bunyi ? " •)))" : "");
  $("#catatan").textContent = u.catatan || "";
  beep(!!u.bunyi);
  renderGejala();
  document.querySelectorAll(".tp").forEach((c) => {
    c.classList.toggle("merah", c.dataset.tp === st.merah);
    c.classList.toggle("hitam", c.dataset.tp === st.hitam);
  });
  document.querySelectorAll("#pilihModeT button").forEach((b) => b.classList.toggle("aktif", b.dataset.m === st.mode));
  document.querySelectorAll("#pilihProbeT button").forEach((b) => b.classList.toggle("aktif", b.dataset.p === st.aktif));
  $("#btnIso").setAttribute("aria-pressed", st.isolator);
  $("#infoProbe").textContent = `Merah: ${st.merah ? NAMA_TP[st.merah] : "–"} · Hitam: ${st.hitam ? NAMA_TP[st.hitam] : "–"}`;
  $("#nUkur").textContent = st.ukur;
  $("#nKasus").textContent = st.kasus;
  $("#nSkor").textContent = st.skorTotal;
}

function kasusBaru() {
  const tingkat = Number($("#tingkat").value);
  const pilihan = GANGGUAN.filter((g) => g.tingkat <= tingkat);
  let g;
  // ?gangguan=<id> memilih gangguan tertentu (untuk demonstrasi dosen)
  const paksa = new URLSearchParams(location.search).get("gangguan");
  if (paksa && !st.kasus) g = GANGGUAN.find((x) => x.id === paksa);
  while (!g || (st.g && g.id === st.g.id && pilihan.length > 1)) g = pilihan[Math.floor(Math.random() * pilihan.length)];
  Object.assign(st, { g, isolator: false, start: false, stop: false, k1: false, merah: null, hitam: null, ukur: 0, salahOhm: 0, salahDiag: 0, selesai: false });
  st.kasus++;
  logEl.innerHTML = "";
  log("<b>Laporan operator:</b> “Motor pompa tidak mau jalan / bermasalah. Tolong diperiksa.” Mulailah dengan mengamati gejala (nyalakan isolator, tekan START), lalu ukur.");
  const sel = $("#diagnosa");
  sel.innerHTML = '<option value="">— pilih diagnosis —</option>';
  [...GANGGUAN].sort((a, b) => a.nama.localeCompare(b.nama, "id")).forEach((x) => sel.append(h("option", { value: x.id }, x.nama)));
  $("#hasilDiag").textContent = "";
  render();
}

// ------------------------------------------------------------ kendali ---
document.querySelectorAll(".tp").forEach((c) => {
  c.setAttribute("tabindex", "0");
  c.setAttribute("role", "button");
  c.setAttribute("aria-label", `Titik uji ${NAMA_TP[c.dataset.tp]}`);
  const pilih = () => {
    const id = c.dataset.tp, lain = st.aktif === "merah" ? "hitam" : "merah";
    if (st[lain] === id) st[lain] = null;
    st[st.aktif] = id;
    st.aktif = lain;
    if (st.merah && st.hitam) {
      st.ukur++;
      const u = ukur();
      log(`Ukur ${st.mode === "V" ? "tegangan" : "resistansi"} <b>${NAMA_TP[st.merah]}</b> ↔ <b>${NAMA_TP[st.hitam]}</b>${st.isolator ? " (panel ON" + (st.start ? ", START ditekan" : "") + ")" : " (panel OFF)"}: <b>${u.teks} ${u.satuan}</b>`);
    }
    render();
  };
  c.addEventListener("click", pilih);
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilih(); } });
});
document.querySelectorAll("#pilihModeT button").forEach((b) => b.addEventListener("click", () => { st.mode = b.dataset.m; render(); }));
document.querySelectorAll("#pilihProbeT button").forEach((b) => b.addEventListener("click", () => { st.aktif = b.dataset.p; render(); }));
$("#btnLepasT").addEventListener("click", () => { st.merah = st.hitam = null; st.aktif = "merah"; render(); });
$("#btnIso").addEventListener("click", () => {
  st.isolator = !st.isolator;
  if (!st.isolator) { st.k1 = false; st.start = false; }
  log(st.isolator ? "Isolator utama ON – panel bertegangan. Hati-hati!" : "Isolator utama OFF dan dikunci (LOTO). Aman untuk mengukur resistansi.");
  render();
});
function tahan(el, set) {
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); set(true); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(ev, () => set(false));
  el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); set(true); } });
  el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") set(false); });
}
tahan($("#btnStartT"), (on) => {
  if (on === st.start) return;
  st.start = on;
  hitungKontrol();
  if (on) log(`START ditekan${st.isolator ? "" : " (panel OFF – tidak terjadi apa-apa)"} → K1 ${st.k1 ? "menarik" : "tidak menarik"}, motor ${st.isolator ? kondisiMotor() === "jalan" ? "berputar" : kondisiMotor() === "dengung" ? "berdengung" : "diam" : "diam"}.`);
  else if (st.isolator) log(`START dilepas → K1 ${st.k1 ? "tetap menarik" : "lepas"}.`);
  render();
});
tahan($("#btnStopT"), (on) => { if (on === st.stop) return; st.stop = on; hitungKontrol(); if (on) log("STOP ditekan."); render(); });
$("#btnDiag").addEventListener("click", () => {
  if (st.selesai) return;
  const v = $("#diagnosa").value;
  if (!v) return;
  if (v === st.g.id) {
    const skor = Math.max(10, 100 - st.salahDiag * 25 - st.salahOhm * 15 - Math.max(0, st.ukur - 6) * 4);
    st.skorTotal += skor;
    st.selesai = true;
    $("#hasilDiag").innerHTML = `✅ <b>Tepat!</b> Gangguan: ${st.g.nama}. Skor kasus: <b>${skor}</b> (pengukuran ${st.ukur}, diagnosis salah ${st.salahDiag}, ukur Ω saat bertegangan ${st.salahOhm}).`;
    log(`<b>Diagnosis benar:</b> ${st.g.nama}.`);
  } else {
    st.salahDiag++;
    $("#hasilDiag").innerHTML = "❌ Belum tepat. Lakukan pengukuran lagi untuk mempersempit lokasi gangguan (−25 poin).";
    log(`Diagnosis “${GANGGUAN.find((x) => x.id === v).nama}” belum tepat.`);
  }
  render();
});
$("#btnKasus").addEventListener("click", kasusBaru);
$("#tingkat").addEventListener("change", kasusBaru);
kasusBaru();
void angka;
