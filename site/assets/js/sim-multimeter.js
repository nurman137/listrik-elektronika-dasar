// Multimeter Virtual: pilih mode, jack, dan pasang probe ke titik ukur.
// Mesin perhitungan sederhana untuk papan latihan DC 12 V, stop kontak 220 V~, dan komponen lepas.
import * as THREE from "three";
import { h, angka, beep } from "./site.js";
import { Viewer3D } from "./viewer3d.js";

const $ = (s) => document.querySelector(s);

// posisi selektor (derajat, sama dengan model Blender m_multimeter.py)
const MODE = [
  { id: "OFF", sudut: 0, nama: "OFF" },
  { id: "V~", sudut: 50, nama: "V~ (tegangan AC)" },
  { id: "V=", sudut: 100, nama: "V= (tegangan DC)" },
  { id: "Ω", sudut: 145, nama: "Ω / continuity" },
  { id: "mA", sudut: -100, nama: "mA (arus kecil)" },
  { id: "A", sudut: -50, nama: "A (arus besar)" },
];
const JACK_X = { "10A": -0.03, mA: -0.01, "VΩ": 0.03 };
const R1 = 100, R2 = 200, VBAT = 12;

const st = {
  mode: "OFF", jack: "VΩ", merah: null, hitam: null, aktif: "merah",
  sw: true, j1: true, sekringMA: true, sekring10A: true, peringatan: "",
};

// ------------------------------------------------------------- model ---
const DOMAIN = { A: "dc", B: "dc", B2: "dc", C: "dc", G: "dc", L: "ac", N: "ac", PE: "ac", R3a: "r3", R3b: "r3", KAa: "ka", KAb: "ka", KBa: "kb", KBb: "kb" };
const NAMA_TITIK = { A: "kutub + baterai", B: "setelah saklar", B2: "setelah jumper J1", C: "antara R1 dan R2", G: "kutub − baterai", L: "lubang L (fasa)", N: "lubang N (netral)", PE: "terminal PE", R3a: "ujung R3", R3b: "ujung R3", KAa: "ujung kabel A", KAb: "ujung kabel A", KBa: "ujung kabel B", KBb: "ujung kabel B" };

const pasang = (a, b, x, y) => (a === x && b === y) || (a === y && b === x);
const jackArus = () => st.jack === "mA" || st.jack === "10A";
const sekringOk = () => (st.jack === "mA" ? st.sekringMA : st.jack === "10A" ? st.sekring10A : true);

/** Apakah multimeter tersisip seri pada celah J1 dan menghantarkan arus? */
function sisipSeri() {
  return !st.j1 && pasang(st.merah, st.hitam, "B", "B2") && jackArus() && sekringOk();
}

/** Tegangan node rangkaian DC terhadap G */
function teganganDC() {
  const tersambung = st.sw && (st.j1 || sisipSeri());
  const I = tersambung ? VBAT / (R1 + R2) : 0;
  return {
    I,
    V: { A: VBAT, B: st.sw ? VBAT : 0, B2: tersambung ? VBAT : 0, C: tersambung ? VBAT * R2 / (R1 + R2) : 0, G: 0 },
  };
}

function teganganAC(a, b) {
  const v = { L: 220, N: 0.4, PE: 0 };
  return Math.abs(v[a] - v[b]);
}

/** Hitung tampilan LCD. Mengembalikan {teks, satuan, catatan, bahaya, bunyi} */
function ukur() {
  const { mode, merah: r, hitam: b } = st;
  st.peringatan = "";
  if (mode === "OFF") return { teks: "", satuan: "" };
  const dr = DOMAIN[r], db = DOMAIN[b];
  const lengkap = r && b;
  const sama = lengkap && dr === db;
  const dc = teganganDC();

  // --- bahaya: jack arus dipasang paralel dengan sumber tegangan ---
  const diCelahJ1 = !st.j1 && pasang(r, b, "B", "B2");
  if (lengkap && jackArus() && sama && !diCelahJ1) {
    const beda = dr === "dc" ? Math.abs(dc.V[r] - dc.V[b]) : dr === "ac" ? teganganAC(r, b) : 0;
    if (beda > 0.5) {
      const kunci = st.jack === "mA" ? "sekringMA" : "sekring10A";
      if (st[kunci]) {
        st[kunci] = false;
        st.peringatan = `💥 HUBUNG SINGKAT! Probe merah di jack ${st.jack} (resistansi sangat kecil) dipasang paralel dengan sumber ${angka(beda, 0)} V. Sekring ${st.jack} multimeter PUTUS.${dr === "ac" ? " Pada stop kontak, ini dapat menimbulkan busur api – sangat berbahaya!" : ""}`;
      } else {
        st.peringatan = `Sekring ${st.jack} sudah putus. Ganti sekring dan pindahkan probe merah ke jack VΩ untuk mengukur tegangan.`;
      }
      return { teks: "0.00", satuan: mode === "Ω" ? "Ω" : mode, bahaya: true };
    }
  }
  if (jackArus() && !sekringOk()) st.peringatan = `Sekring jack ${st.jack} putus – pengukuran arus tidak berfungsi. Tekan “Ganti sekring”.`;

  if (mode === "V=" || mode === "V~") {
    if (jackArus()) return { teks: "0.00", satuan: "V", catatan: "Untuk tegangan, probe merah harus di jack VΩ." };
    if (!lengkap) return { teks: "0.00", satuan: mode === "V~" ? "V~" : "V" };
    if (!sama) return { teks: "0.00", satuan: "V", catatan: "Kedua probe berada pada rangkaian yang berbeda." };
    if (dr === "dc") {
      if (mode === "V~") return { teks: "0.00", satuan: "V~", catatan: "Ini rangkaian DC – gunakan V=." };
      const v = dc.V[r] - dc.V[b];
      return { teks: (v < 0 ? "-" : "") + Math.abs(v).toFixed(2), satuan: "V", nilai: v, catatan: v < 0 ? "Tanda minus: polaritas probe terbalik." : "" };
    }
    if (dr === "ac") {
      const v = teganganAC(r, b);
      if (mode === "V=") return { teks: "0.00", satuan: "V", catatan: "Ini tegangan AC – gunakan V~." };
      const jitter = v > 100 ? (Math.random() - 0.5) * 1.6 : 0;
      return { teks: (v + jitter).toFixed(1), satuan: "V~", nilai: v };
    }
    return { teks: "0.00", satuan: "V", catatan: "Komponen lepas tidak bertegangan." };
  }

  if (mode === "Ω") {
    if (jackArus()) return { teks: "0.00", satuan: "Ω", catatan: "Untuk resistansi, probe merah harus di jack VΩ." };
    if (!lengkap) return { teks: "OL", satuan: "Ω" };
    if (!sama) return { teks: "OL", satuan: "Ω" };
    if (dr === "ac") {
      st.peringatan = "⚠ Jangan mengukur resistansi pada stop kontak bertegangan! Mode Ω hanya untuk rangkaian tanpa tegangan.";
      return { teks: "Err", satuan: "Ω", bahaya: true };
    }
    if (dr === "dc") {
      if (st.sw || pasang(r, b, "A", "G")) {
        st.peringatan = "⚠ Rangkaian masih bertegangan (saklar ON atau probe langsung di baterai). Matikan saklar dan jangan mengukur Ω langsung pada sumber.";
        return { teks: (300 + Math.random() * 900).toFixed(0), satuan: "Ω?", bahaya: true, catatan: "Pembacaan tidak stabil dan salah." };
      }
      if (r === "A" || b === "A") return { teks: "OL", satuan: "Ω" };
      const urut = ["B", "B2", "C", "G"];
      const sisi = [st.j1 ? 0.1 : Infinity, R1, R2];
      let i = urut.indexOf(r), j = urut.indexOf(b);
      if (i > j) [i, j] = [j, i];
      let R = 0;
      for (let k = i; k < j; k++) R += sisi[k];
      if (!isFinite(R)) return { teks: "OL", satuan: "Ω" };
      return R < 30 ? { teks: R.toFixed(1), satuan: "Ω", bunyi: true, nilai: R } : { teks: R.toFixed(1), satuan: "Ω", nilai: R };
    }
    if (dr === "r3") return { teks: "468.2", satuan: "Ω", nilai: 468.2, catatan: "R3 = 470 Ω ±5% (kuning-ungu-coklat-emas)." };
    if (dr === "ka") return { teks: "0.3", satuan: "Ω", nilai: 0.3, bunyi: true };
    if (dr === "kb") return { teks: "OL", satuan: "Ω", nilai: Infinity, catatan: "OL = open loop/tak terhingga → kabel putus." };
  }

  if (mode === "mA" || mode === "A") {
    const jackCocok = (mode === "mA" && st.jack === "mA") || (mode === "A" && st.jack === "10A");
    if (!jackArus()) return { teks: "0.00", satuan: mode, catatan: "Untuk arus, pindahkan probe merah ke jack mA atau 10A." };
    if (!jackCocok) return { teks: "0.00", satuan: mode, catatan: `Mode ${mode} memakai jack ${mode === "mA" ? "mA" : "10A"}.` };
    if (!sekringOk()) return { teks: "0.00", satuan: mode };
    if (sisipSeri()) {
      const tanda = st.merah === "B" ? 1 : -1;
      const I = dc.I * tanda;
      return mode === "mA"
        ? { teks: (I * 1000).toFixed(1), satuan: "mA", nilai: I, catatan: tanda < 0 ? "Tanda minus: arus masuk dari probe hitam (probe terbalik)." : "" }
        : { teks: I.toFixed(3), satuan: "A", nilai: I };
    }
    if (lengkap && pasang(r, b, "B", "B2") && st.j1) return { teks: "0.0", satuan: mode, catatan: "Jumper J1 masih terpasang – arus lewat jumper, bukan lewat multimeter. Lepas J1 dulu." };
    return { teks: "0.0", satuan: mode, catatan: lengkap ? "Multimeter harus dipasang SERI: lepas J1 lalu pasang probe di kedua sisi celah." : "" };
  }
  return { teks: "", satuan: "" };
}

// --------------------------------------------------------- tantangan ---
const TUGAS = [
  { id: "bat", teks: "Ukur tegangan baterai (≈ 12 V)", cek: (u) => st.mode === "V=" && pasang(st.merah, st.hitam, "A", "G") && Math.abs(Math.abs(u.nilai) - 12) < 0.1 },
  { id: "r2", teks: "Ukur tegangan pada R2 (antara C dan G)", cek: (u) => st.mode === "V=" && pasang(st.merah, st.hitam, "C", "G") && Math.abs(u.nilai) > 7.9 },
  { id: "r1", teks: "Ukur tegangan pada R1 (antara B2 dan C)", cek: (u) => st.mode === "V=" && pasang(st.merah, st.hitam, "B2", "C") && Math.abs(u.nilai) > 3.9 },
  { id: "arus", teks: "Ukur arus rangkaian (sisipkan multimeter seri di J1)", cek: (u) => (st.mode === "mA" || st.mode === "A") && sisipSeri() && Math.abs(u.nilai) > 0.039 },
  { id: "r3", teks: "Ukur resistansi R3 di meja kerja", cek: (u) => st.mode === "Ω" && DOMAIN[st.merah] === "r3" && DOMAIN[st.hitam] === "r3" },
  { id: "kabel", teks: "Cari kabel yang putus (ukur kabel A dan B dengan mode Ω)", cek: () => tugasKabel.a && tugasKabel.b },
  { id: "ac", teks: "Ukur tegangan stop kontak L–N dengan aman", cek: (u) => st.mode === "V~" && pasang(st.merah, st.hitam, "L", "N") && u.nilai > 200 },
];
const tugasKabel = { a: false, b: false };
const selesai = new Set();

function cekTugas(u) {
  if (st.mode === "Ω" && !jackArus()) {
    if (DOMAIN[st.merah] === "ka" && DOMAIN[st.hitam] === "ka") tugasKabel.a = true;
    if (DOMAIN[st.merah] === "kb" && DOMAIN[st.hitam] === "kb") tugasKabel.b = true;
  }
  for (const t of TUGAS) {
    if (!selesai.has(t.id) && u && t.cek(u)) selesai.add(t.id);
  }
  $("#tugas").innerHTML = "";
  TUGAS.forEach((t) => $("#tugas").append(h("li", { class: selesai.has(t.id) ? "ok" : null }, t.teks)));
  $("#skorTugas").textContent = `${selesai.size}/${TUGAS.length} selesai`;
}

// ------------------------------------------------------------ tampilan ---
let lcdCanvas, lcdTex, viewer;

function gambarLCD(u) {
  if (!lcdCanvas) return;
  const c = lcdCanvas.getContext("2d");
  const W = lcdCanvas.width, H = lcdCanvas.height;
  c.fillStyle = st.mode === "OFF" ? "#8d9a83" : "#c3d1b1";
  c.fillRect(0, 0, W, H);
  if (st.mode !== "OFF") {
    c.fillStyle = "#1d2416";
    c.font = "bold 118px ui-monospace, Menlo, Consolas, monospace";
    c.textAlign = "right";
    c.textBaseline = "middle";
    c.fillText(u.teks, W - 120, H / 2 + 6);
    c.font = "bold 52px ui-monospace, Menlo, Consolas, monospace";
    c.textAlign = "left";
    c.fillText(u.satuan, W - 110, H / 2 + 20);
    c.font = "bold 34px system-ui, sans-serif";
    c.fillText(st.mode === "V~" ? "AC" : st.mode === "V=" ? "DC" : "", 16, 34);
    if (u.bunyi) c.fillText("•)))", 16, H - 22);
    if (u.bahaya) { c.fillText("⚠", W - 60, 34); }
  }
  lcdTex.needsUpdate = true;
}

function render() {
  const u = ukur();
  // LCD HTML
  $("#lcdTeks").textContent = st.mode === "OFF" ? "" : u.teks;
  $("#lcdSatuan").textContent = st.mode === "OFF" ? "OFF" : u.satuan + (u.bunyi ? "  •)))" : "");
  $("#catatan").textContent = u.catatan || "";
  const p = $("#peringatanMM");
  p.hidden = !st.peringatan;
  p.textContent = st.peringatan;
  $("#btnSekring").hidden = st.sekringMA && st.sekring10A;
  beep(!!u.bunyi && st.mode === "Ω");
  // tombol
  document.querySelectorAll("#pilihMode button").forEach((b) => b.classList.toggle("aktif", b.dataset.mode === st.mode));
  document.querySelectorAll("#pilihJack button").forEach((b) => b.classList.toggle("aktif", b.dataset.jack === st.jack));
  document.querySelectorAll("#pilihProbe button").forEach((b) => b.classList.toggle("aktif", b.dataset.probe === st.aktif));
  $("#btnSW").setAttribute("aria-pressed", st.sw);
  $("#btnJ1").setAttribute("aria-pressed", st.j1);
  $("#infoProbe").textContent = `Merah: ${st.merah ? `${st.merah} (${NAMA_TITIK[st.merah]})` : "–"} · Hitam: ${st.hitam ? `${st.hitam} (${NAMA_TITIK[st.hitam]})` : "–"}`;
  // papan SVG
  const papan = $("#papan");
  papan.querySelector("#swBatang").setAttribute("transform", st.sw ? "rotate(0 100 60)" : "rotate(-30 100 60)");
  papan.querySelector("#j1").style.display = st.j1 ? "" : "none";
  papan.querySelectorAll(".titik").forEach((t) => {
    const id = t.dataset.titik;
    t.classList.toggle("merah", st.merah === id);
    t.classList.toggle("hitam", st.hitam === id);
  });
  const dc = teganganDC();
  papan.querySelector("#alirDC").style.display = dc.I > 0 ? "" : "none";
  // 3D
  if (viewer?.siap) {
    const sel = viewer.node("selector");
    const m = MODE.find((x) => x.id === st.mode);
    if (sel) sel.rotation.set(0, 0, -THREE.MathUtils.degToRad(m.sudut));
    const plug = viewer.node("plug_red");
    if (plug) plug.position.x = JACK_X[st.jack];
    gambarLCD(u);
  }
  cekTugas(u);
}

function siap3D() {
  viewer = new Viewer3D($("#mm3d"), {
    src: "assets/models/multimeter.glb", poster: "assets/img/models/multimeter.png", judul: "Multimeter",
    klip: false, label: false, xray: false, lazy: false, view: [0.15, -1, 0.35], zoom: 0.5, target: [0, 0, 0.085],
  });
  viewer.ketika.then(() => {
    lcdCanvas = document.createElement("canvas");
    lcdCanvas.width = 512; lcdCanvas.height = 248;
    lcdTex = new THREE.CanvasTexture(lcdCanvas);
    lcdTex.colorSpace = THREE.SRGBColorSpace;
    lcdTex.flipY = false;
    const lcd = viewer.node("lcd");
    if (lcd) lcd.material = new THREE.MeshBasicMaterial({ map: lcdTex, toneMapped: false });
    viewer.renderer.domElement.addEventListener("click", (e) => {
      if (viewer.pilih(e, ["selector"])) {
        const i = MODE.findIndex((x) => x.id === st.mode);
        st.mode = MODE[(i + 1) % MODE.length].id;
        render();
      }
    });
    render();
  }).catch(() => {});
}

// ------------------------------------------------------------ kendali ---
MODE.forEach((m) => $("#pilihMode").append(h("button", { type: "button", "data-mode": m.id, title: m.nama, onclick: () => { st.mode = m.id; render(); } }, m.id)));
["VΩ", "mA", "10A"].forEach((j) => $("#pilihJack").append(h("button", { type: "button", "data-jack": j, onclick: () => { st.jack = j; render(); } }, j)));
document.querySelectorAll("#pilihProbe button").forEach((b) => b.addEventListener("click", () => { st.aktif = b.dataset.probe; render(); }));
$("#papan").querySelectorAll(".titik").forEach((t) => {
  t.setAttribute("tabindex", "0");
  t.setAttribute("role", "button");
  t.setAttribute("aria-label", `Titik ${t.dataset.titik}: ${NAMA_TITIK[t.dataset.titik]}`);
  const pilihTitik = () => {
    const id = t.dataset.titik;
    const lain = st.aktif === "merah" ? "hitam" : "merah";
    if (st[lain] === id) st[lain] = null;
    st[st.aktif] = id;
    st.aktif = lain;
    render();
  };
  t.addEventListener("click", pilihTitik);
  t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilihTitik(); } });
});
$("#btnLepas").addEventListener("click", () => { st.merah = st.hitam = null; st.aktif = "merah"; render(); });
$("#btnSW").addEventListener("click", () => { st.sw = !st.sw; render(); });
$("#papan").querySelector("#swArea").addEventListener("click", () => { st.sw = !st.sw; render(); });
$("#btnJ1").addEventListener("click", () => { st.j1 = !st.j1; render(); });
$("#btnSekring").addEventListener("click", () => { st.sekringMA = st.sekring10A = true; st.peringatan = ""; render(); });

siap3D();
render();
