// Kode warna resistor dua arah + mode latihan.
import { h, angka } from "./site.js";

const $ = (s) => document.querySelector(s);
const WARNA = [
  { n: "Hitam", c: "#111111", d: 0, m: 1 },
  { n: "Coklat", c: "#7a4a1e", d: 1, m: 10, t: 1 },
  { n: "Merah", c: "#c8202a", d: 2, m: 100, t: 2 },
  { n: "Oranye", c: "#f07a12", d: 3, m: 1e3 },
  { n: "Kuning", c: "#f2c200", d: 4, m: 1e4 },
  { n: "Hijau", c: "#1f9a45", d: 5, m: 1e5, t: 0.5 },
  { n: "Biru", c: "#1e5aa8", d: 6, m: 1e6, t: 0.25 },
  { n: "Ungu", c: "#7c3aed", d: 7, t: 0.1 },
  { n: "Abu-abu", c: "#8a8d91", d: 8 },
  { n: "Putih", c: "#f8fafc", d: 9 },
  { n: "Emas", c: "#c9a64b", m: 0.1, t: 5 },
  { n: "Perak", c: "#b8bcc2", m: 0.01, t: 10 },
];
const byN = Object.fromEntries(WARNA.map((w) => [w.n, w]));
const st = { gelang: 4, pilih: ["Coklat", "Hitam", "Merah", "Emas"], soal: null };

const fmt = (x) => x >= 1e6 ? `${angka(x / 1e6, 3)} MΩ` : x >= 1e3 ? `${angka(x / 1e3, 3)} kΩ` : `${angka(x, 2)} Ω`;

function nilaiDari(pilih) {
  const nd = pilih.length === 4 ? 2 : 3;
  let v = 0;
  for (let i = 0; i < nd; i++) { const w = byN[pilih[i]]; if (w.d === undefined) return null; v = v * 10 + w.d; }
  const m = byN[pilih[nd]].m;
  if (m === undefined) return null;
  const tol = byN[pilih[nd + 1]].t;
  return { R: v * m, tol };
}

function gambarResistor(svg, pilih) {
  const n = pilih.length;
  const xs = n === 4 ? [120, 150, 180, 250] : [112, 138, 164, 190, 250];
  let s = `<line x1="10" y1="60" x2="350" y2="60" stroke="#9aa0a8" stroke-width="5"/>
    <path d="M90,30 Q90,22 100,22 H130 Q140,30 150,30 H210 Q220,30 230,22 H260 Q270,22 270,30 V90 Q270,98 260,98 H230 Q220,90 210,90 H150 Q140,90 130,98 H100 Q90,98 90,90 Z" fill="#e5d3a8" stroke="#8a7a55" stroke-width="2"/>`;
  pilih.forEach((p, i) => { s += `<rect x="${xs[i] - 7}" y="${i === n - 1 ? 22 : 30}" width="14" height="${i === n - 1 ? 76 : 60}" fill="${byN[p].c}" stroke="rgba(0,0,0,.25)"/>`; });
  svg.innerHTML = s;
}

// ---- mode warna -> nilai ----
function renderPilih() {
  const wadah = $("#gelangPilih");
  wadah.innerHTML = "";
  const peran = st.gelang === 4 ? ["Angka 1", "Angka 2", "Pengali", "Toleransi"] : ["Angka 1", "Angka 2", "Angka 3", "Pengali", "Toleransi"];
  peran.forEach((nama, i) => {
    const boleh = WARNA.filter((w) => (nama.startsWith("Angka") ? w.d !== undefined && !(i === 0 && w.d === 0) : nama === "Pengali" ? w.m !== undefined : w.t !== undefined));
    if (!boleh.find((w) => w.n === st.pilih[i])) st.pilih[i] = boleh[0].n;
    const row = h("div", { class: "pilihan", style: "align-items:center;margin-bottom:6px" }, h("b", { style: "width:90px" }, nama));
    boleh.forEach((w) => row.append(h("button", {
      type: "button", title: w.n, class: st.pilih[i] === w.n ? "aktif" : null,
      style: `width:30px;height:30px;padding:0;background:${w.c};border:3px solid ${st.pilih[i] === w.n ? "#14589e" : "#d9e0e8"}`,
      onclick: () => { st.pilih[i] = w.n; renderPilih(); },
    }, "")));
    wadah.append(row);
  });
  gambarResistor($("#resistor"), st.pilih);
  const r = nilaiDari(st.pilih);
  $("#hasil").innerHTML = r ? `<b>${fmt(r.R)}</b> ± ${angka(r.tol, 2)}% &nbsp;→ rentang ${fmt(r.R * (1 - r.tol / 100))} s.d. ${fmt(r.R * (1 + r.tol / 100))}` : "–";
  $("#urutan").textContent = st.pilih.join(" – ");
}

// ---- mode nilai -> warna ----
function warnaDari(R, gelang) {
  const nd = gelang === 4 ? 2 : 3;
  if (!(R > 0)) return null;
  let e = Math.floor(Math.log10(R)) - (nd - 1);
  let sig = Math.round(R / 10 ** e);
  if (sig >= 10 ** nd) { sig /= 10; e += 1; }
  const m = WARNA.find((w) => w.m !== undefined && Math.abs(Math.log10(w.m) - e) < 1e-9);
  if (!m) return null;
  const digits = String(sig).padStart(nd, "0").split("").map(Number);
  return [...digits.map((d) => WARNA.find((w) => w.d === d).n), m.n, gelang === 4 ? "Emas" : "Coklat"];
}
$("#inNilai").addEventListener("input", () => {
  const txt = $("#inNilai").value.trim().toLowerCase().replace(",", ".");
  const k = txt.endsWith("m") ? 1e6 : txt.endsWith("k") ? 1e3 : 1;
  const R = parseFloat(txt) * k;
  const w = warnaDari(R, st.gelang);
  if (!w) { $("#hasil2").textContent = "Masukkan nilai, mis. 470, 4.7k, 1M"; $("#resistor2").innerHTML = ""; return; }
  gambarResistor($("#resistor2"), w);
  $("#hasil2").textContent = w.join(" – ");
});

// ---- latihan ----
let benar = 0, total = 0;
function soalBaru() {
  const d1 = 1 + Math.floor(Math.random() * 9), d2 = Math.floor(Math.random() * 10);
  const m = [1, 10, 100, 1e3, 1e4, 1e5][Math.floor(Math.random() * 6)];
  const p = [WARNA[d1].n, WARNA[d2].n, WARNA.find((w) => w.m === m).n, "Emas"];
  st.soal = { R: (d1 * 10 + d2) * m, p };
  gambarResistor($("#resistor3"), p);
  $("#jawab").value = "";
  $("#umpan").textContent = "";
}
$("#btnCek").addEventListener("click", () => {
  const txt = $("#jawab").value.trim().toLowerCase().replace(",", ".");
  const k = txt.endsWith("m") ? 1e6 : txt.endsWith("k") ? 1e3 : 1;
  const R = parseFloat(txt) * k;
  total++;
  if (Math.abs(R - st.soal.R) < st.soal.R * 1e-6) { benar++; $("#umpan").innerHTML = `✅ Benar: ${fmt(st.soal.R)}`; setTimeout(soalBaru, 1200); }
  else $("#umpan").innerHTML = `❌ Belum tepat. Gelang: ${st.soal.p.join(" – ")} → ${fmt(st.soal.R)}`;
  $("#skorLatihan").textContent = `${benar}/${total}`;
});
$("#jawab").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#btnCek").click(); });
$("#btnSoal").addEventListener("click", soalBaru);

document.querySelectorAll("#pilihGelang button").forEach((b) => b.addEventListener("click", () => {
  st.gelang = Number(b.dataset.g);
  st.pilih = st.gelang === 4 ? ["Coklat", "Hitam", "Merah", "Emas"] : ["Coklat", "Hitam", "Hitam", "Coklat", "Coklat"];
  document.querySelectorAll("#pilihGelang button").forEach((x) => x.classList.toggle("aktif", x === b));
  renderPilih();
  $("#inNilai").dispatchEvent(new Event("input"));
}));

renderPilih();
soalBaru();
$("#inNilai").value = "4.7k";
$("#inNilai").dispatchEvent(new Event("input"));
