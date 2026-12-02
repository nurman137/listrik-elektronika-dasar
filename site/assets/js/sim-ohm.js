// Lab Hukum Ohm: atur V dan R, amati I, P, aliran arus, dan nyala lampu.
import { h, angka } from "./site.js";

const $ = (s) => document.querySelector(s);
const st = { V: 12, R: 24, on: true, beban: "lampu" };
const RATING = 25; // W

const svg = $("#rangkaian");
const elV = $("#sV"), elR = $("#sR");
const outV = $("#oV"), outR = $("#oR");

function hitung() {
  const I = st.on ? st.V / st.R : 0;
  return { I, P: st.V * I };
}

function render() {
  const { I, P } = hitung();
  outV.textContent = `${angka(st.V, 1)} V`;
  outR.textContent = `${angka(st.R, 0)} Ω`;
  $("#nI").textContent = I >= 1 ? `${angka(I, 3)} A` : `${angka(I * 1000, 1)} mA`;
  $("#nP").textContent = `${angka(P, 2)} W`;
  $("#nV").textContent = `${angka(st.on ? st.V : 0, 1)} V`;
  $("#nR").textContent = `${angka(st.R, 0)} Ω`;
  // meter dalam gambar
  svg.querySelector("#tA").textContent = I >= 1 ? `${angka(I, 2)} A` : `${angka(I * 1000, 0)} mA`;
  svg.querySelector("#tVm").textContent = `${angka(st.on ? st.V : 0, 1)} V`;
  // aliran arus (kecepatan sebanding arus)
  const alir = svg.querySelector("#alir");
  if (I > 0.0005) {
    alir.style.display = "";
    alir.style.setProperty("--durasi", `${Math.max(0.12, Math.min(6, 0.6 / I))}s`);
  } else alir.style.display = "none";
  // saklar
  svg.querySelector("#saklarBatang").setAttribute("transform", st.on ? "rotate(0 190 60)" : "rotate(-28 190 60)");
  // beban
  const nyala = Math.min(1, P / RATING);
  svg.querySelector("#glow").setAttribute("opacity", st.beban === "resistor" ? 0 : nyala);
  svg.querySelector("#glow").setAttribute("fill", st.beban === "pemanas" ? "url(#gPanas)" : "url(#gLampu)");
  svg.querySelectorAll("[data-beban]").forEach((g) => (g.style.display = g.dataset.beban === st.beban ? "" : "none"));
  const warn = $("#peringatan");
  warn.hidden = P <= RATING;
  warn.textContent = `⚠ Daya ${angka(P, 1)} W melebihi rating beban ${RATING} W – dalam kenyataan beban akan panas berlebih atau putus. Turunkan V atau naikkan R.`;
  cekTantangan(I, P);
}

// ---- segitiga Ohm ----
const RUMUS = { V: "V = I × R", I: "I = V ÷ R", R: "R = V ÷ I" };
document.querySelectorAll(".segitiga button").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".segitiga button").forEach((x) => x.classList.toggle("aktif", x === b));
  $("#rumusOhm").textContent = RUMUS[b.dataset.cari];
}));

// ---- tantangan ----
const pilih = (a) => a[Math.floor(Math.random() * a.length)];
let tantangan = [];
function buatTantangan() {
  const R1 = pilih([12, 24, 48]);
  const I1 = pilih([0.25, 0.5]);
  const P2 = pilih([6, 12]);
  const V3 = pilih([6, 12, 18]);
  const R3 = pilih([30, 60, 120]);
  tantangan = [
    { teks: `Atur R = ${R1} Ω, lalu cari V agar arus tepat ${angka(I1)} A.`, cek: (I) => st.R === R1 && Math.abs(I - I1) < 0.005 },
    { teks: `Atur V = 12 V, lalu cari R agar daya ${P2} W.`, cek: (I, P) => st.V === 12 && Math.abs(P - P2) < 0.05 },
    { teks: `Dengan V = ${V3} V dan R = ${R3} Ω, matikan saklar. Berapa arusnya sekarang?`, cek: (I) => st.V === V3 && st.R === R3 && !st.on && I === 0 },
  ];
  const ul = $("#daftarTantangan");
  ul.innerHTML = "";
  tantangan.forEach((t) => { t.el = h("li", {}, t.teks); ul.append(t.el); });
}
function cekTantangan(I, P) {
  tantangan.forEach((t) => { if (!t.ok && t.cek(I, P)) { t.ok = true; t.el.classList.add("ok"); } });
}
$("#btnTantangan").addEventListener("click", buatTantangan);

// ---- tabel pengamatan & grafik V–I ----
const data = [];
function gambarGrafik() {
  const g = $("#grafik");
  const W = 320, H = 200, pad = 34;
  const maxV = 24, maxI = Math.max(0.1, ...data.map((d) => d.I)) * 1.1;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  s += `<line x1="${pad}" y1="${H - pad}" x2="${W - 8}" y2="${H - pad}" stroke="#1b2430"/><line x1="${pad}" y1="8" x2="${pad}" y2="${H - pad}" stroke="#1b2430"/>`;
  s += `<text x="${W - 40}" y="${H - 10}" font-size="11">V (volt)</text><text x="4" y="16" font-size="11">I (A)</text>`;
  for (let k = 0; k <= 4; k++) {
    const x = pad + (k / 4) * (W - pad - 8);
    s += `<text x="${x - 6}" y="${H - pad + 14}" font-size="10" fill="#4a5566">${k * 6}</text>`;
    const y = H - pad - (k / 4) * (H - pad - 8);
    s += `<text x="2" y="${y + 3}" font-size="10" fill="#4a5566">${angka((maxI * k) / 4, 2)}</text>`;
  }
  const warna = ["#14589e", "#c8202a", "#1f9a45", "#b45309", "#7c3aed"];
  const perR = {};
  data.forEach((d) => (perR[d.R] = perR[d.R] || []).push(d));
  Object.entries(perR).forEach(([R, arr], i) => {
    arr.sort((a, b) => a.V - b.V);
    const pts = arr.map((d) => [pad + (d.V / maxV) * (W - pad - 8), H - pad - (d.I / maxI) * (H - pad - 8)]);
    if (pts.length > 1) s += `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${warna[i % 5]}" stroke-width="2"/>`;
    pts.forEach(([x, y]) => (s += `<circle cx="${x}" cy="${y}" r="3.5" fill="${warna[i % 5]}"/>`));
    s += `<text x="${W - 70}" y="${18 + i * 14}" font-size="11" fill="${warna[i % 5]}">R = ${R} Ω</text>`;
  });
  g.innerHTML = s;
}
$("#btnCatat").addEventListener("click", () => {
  const { I, P } = hitung();
  data.push({ V: st.V, R: st.R, I, P });
  $("#tabelData").append(h("tr", {}, h("td", {}, data.length), h("td", {}, angka(st.V, 1)), h("td", {}, st.R), h("td", {}, angka(I, 3)), h("td", {}, angka(P, 2))));
  gambarGrafik();
});
$("#btnHapus").addEventListener("click", () => { data.length = 0; $("#tabelData").innerHTML = ""; gambarGrafik(); });

// ---- kendali ----
elV.addEventListener("input", () => { st.V = Number(elV.value); render(); });
elR.addEventListener("input", () => { st.R = Number(elR.value); render(); });
$("#btnSaklar").addEventListener("click", (e) => { st.on = !st.on; e.currentTarget.setAttribute("aria-pressed", st.on); render(); });
svg.querySelector("#saklarArea").addEventListener("click", () => $("#btnSaklar").click());
document.querySelectorAll("#pilihBeban button").forEach((b) => b.addEventListener("click", () => {
  st.beban = b.dataset.beban;
  document.querySelectorAll("#pilihBeban button").forEach((x) => x.classList.toggle("aktif", x === b));
  render();
}));

buatTantangan();
gambarGrafik();
render();
