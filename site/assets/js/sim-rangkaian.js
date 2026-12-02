// Lab Rangkaian Seri–Paralel: tiga lampu dalam rangkaian seri, paralel, atau kombinasi.
import { h, angka } from "./site.js";

const $ = (s) => document.querySelector(s);
const PREF = 6; // daya nominal lampu (W) untuk skala nyala
const st = { topo: "seri", V: 12, R: [12, 12, 12], lepas: [false, false, false] };

// ---- geometri tiap topologi (viewBox 0 0 560 300) ----
const TOPO = {
  seri: {
    lampu: [[200, 60], [360, 60], [500, 150]],
    seg: [["M60,150 V60 H500 V240 H60 Z", "T"]],
    ket: "Satu jalur: arus sama di semua lampu, tegangan terbagi.",
  },
  paralel: {
    lampu: [[200, 150], [330, 150], [460, 150]],
    seg: [["M60,150 V60 H200 M60,150 V240 H200", "T"], ["M200,60 H330 M200,240 H330", "23"], ["M330,60 H460 M330,240 H460", "3"],
      ["M200,60 V240", "1"], ["M330,60 V240", "2"], ["M460,60 V240", "3"]],
    ket: "Bercabang: tegangan sama di semua lampu, arus terbagi.",
  },
  kombinasi: {
    lampu: [[180, 60], [320, 150], [460, 150]],
    seg: [["M60,150 V60 H320 M60,150 V240 H320", "T"], ["M320,60 V240", "2"], ["M320,60 H460 V240 H320", "3"]],
    ket: "L1 seri dengan (L2 ∥ L3).",
  },
};

function hitung() {
  const { V, R, lepas, topo } = st;
  const I = [0, 0, 0], U = [0, 0, 0];
  let It = 0;
  if (topo === "seri") {
    if (!lepas.some(Boolean)) {
      It = V / (R[0] + R[1] + R[2]);
      for (let i = 0; i < 3; i++) { I[i] = It; U[i] = It * R[i]; }
    } else {
      // lampu yang dilepas: seluruh tegangan muncul di celahnya
    }
  } else if (topo === "paralel") {
    for (let i = 0; i < 3; i++) { if (!lepas[i]) { I[i] = V / R[i]; U[i] = V; } }
    It = I[0] + I[1] + I[2];
  } else {
    const g = (lepas[1] ? 0 : 1 / R[1]) + (lepas[2] ? 0 : 1 / R[2]);
    if (!lepas[0] && g > 0) {
      const R23 = 1 / g;
      It = V / (R[0] + R23);
      U[0] = It * R[0];
      const V23 = It * R23;
      for (const i of [1, 2]) if (!lepas[i]) { U[i] = V23; I[i] = V23 / R[i]; }
      I[0] = It;
    }
  }
  const Rt = It > 0 ? V / It : Infinity;
  return { I, U, It, Rt, P: I.map((x, i) => x * U[i]) };
}

function lampuSVG(i, x, y, r) {
  const n = Math.min(1, r.P[i] / PREF);
  const l = st.lepas[i];
  return `<g class="lampu-klik" data-i="${i}" style="cursor:pointer" role="button" tabindex="0" aria-label="Lampu L${i + 1}: klik untuk ${l ? "memasang" : "melepas"}">
    <circle cx="${x}" cy="${y}" r="56" fill="url(#gL)" opacity="${l ? 0 : n}"/>
    <rect x="${x - 26}" y="${y - 26}" width="52" height="52" fill="#fbfcfe"/>
    <circle cx="${x}" cy="${y}" r="22" fill="${l ? "#eceff3" : "#fff"}" stroke="${l ? "#c8202a" : "#1b2430"}" stroke-width="2.5" stroke-dasharray="${l ? "5 4" : ""}"/>
    ${l ? "" : `<line x1="${x - 15}" y1="${y - 15}" x2="${x + 15}" y2="${y + 15}" stroke="#1b2430" stroke-width="2"/><line x1="${x + 15}" y1="${y - 15}" x2="${x - 15}" y2="${y + 15}" stroke="#1b2430" stroke-width="2"/>`}
    <text x="${x - 9}" y="${y - 30}" font-size="13" font-weight="700">L${i + 1}</text>
    <text x="${y < 100 ? x - 22 : x + 26}" y="${y < 100 ? y + 42 : y + 4}" font-size="11" fill="#14589e">${l ? "dilepas" : `${angka(r.U[i], 2)} V`}</text>
    <text x="${y < 100 ? x - 22 : x + 26}" y="${y < 100 ? y + 56 : y + 18}" font-size="11" fill="#14589e">${l ? "" : `${angka(r.I[i], 3)} A`}</text>
  </g>`;
}

function render() {
  const r = hitung();
  const t = TOPO[st.topo];
  const arus = { T: r.It, 1: r.I[0], 2: r.I[1], 3: r.I[2], 23: r.I[1] + r.I[2] };
  let s = `<defs><radialGradient id="gL"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffd84d" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf33" stop-opacity="0"/></radialGradient></defs>`;
  for (const [d] of t.seg) s += `<path d="${d}" fill="none" stroke="#8a94a3" stroke-width="4"/>`;
  for (const [d, k] of t.seg) {
    const I = arus[k];
    if (I > 0.0005) s += `<path class="alir" d="${d}" fill="none" stroke="#f5a400" stroke-width="4" style="--durasi:${Math.max(0.15, Math.min(5, 0.5 / I))}s"/>`;
  }
  s += `<rect x="38" y="128" width="44" height="44" fill="#fbfcfe"/><line x1="40" y1="140" x2="80" y2="140" stroke="#1b2430" stroke-width="4"/><line x1="50" y1="157" x2="70" y2="157" stroke="#1b2430" stroke-width="8"/>
    <text x="10" y="200" font-size="13" font-weight="700">${angka(st.V, 1)} V</text><text x="86" y="145" font-size="15" font-weight="700">+</text>`;
  t.lampu.forEach(([x, y], i) => (s += lampuSVG(i, x, y, r)));
  s += `<text x="150" y="290" font-size="12" fill="#4a5566">${t.ket} Klik lampu untuk melepas/memasang.</text>`;
  const svg = $("#rangkaian");
  svg.innerHTML = s;
  svg.querySelectorAll(".lampu-klik").forEach((g) => {
    const f = () => { const i = Number(g.dataset.i); st.lepas[i] = !st.lepas[i]; render(); };
    g.addEventListener("click", f);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
  });
  $("#nRt").textContent = isFinite(r.Rt) ? `${angka(r.Rt, 2)} Ω` : "∞ (terbuka)";
  $("#nIt").textContent = `${angka(r.It, 3)} A`;
  $("#nPt").textContent = `${angka(st.V * r.It, 2)} W`;
  $("#nKCL").textContent = st.topo === "seri" ? `V = V1+V2+V3 = ${angka(r.U[0] + r.U[1] + r.U[2], 2)} V` :
    st.topo === "paralel" ? `I = I1+I2+I3 = ${angka(r.I[0] + r.I[1] + r.I[2], 3)} A` : `I1 = I2+I3 = ${angka(r.I[1] + r.I[2], 3)} A`;
  $("#tabel").innerHTML = [0, 1, 2].map((i) => `<tr><td>L${i + 1}</td><td>${st.R[i]}</td><td>${st.lepas[i] ? "–" : angka(r.U[i], 2)}</td><td>${st.lepas[i] ? "–" : angka(r.I[i], 3)}</td><td>${st.lepas[i] ? "–" : angka(r.P[i], 2)}</td></tr>`).join("");
  cek(r);
}

// ---- tantangan ----
const TUGAS = [
  { id: "a", teks: "Rangkaian seri: lepas satu lampu. Apa yang terjadi pada lampu lain?", cek: (r) => st.topo === "seri" && st.lepas.some(Boolean) },
  { id: "b", teks: "Rangkaian paralel: lepas satu lampu. Apakah lampu lain tetap menyala?", cek: (r) => st.topo === "paralel" && st.lepas.filter(Boolean).length === 1 },
  { id: "c", teks: "Paralel, V = 12 V: atur R agar arus total tepat 3 A.", cek: (r) => st.topo === "paralel" && st.V === 12 && Math.abs(r.It - 3) < 0.01 },
  { id: "d", teks: "Seri, ketiga R sama: berapa tegangan tiap lampu bila V = 12 V?", cek: (r) => st.topo === "seri" && st.V === 12 && !st.lepas.some(Boolean) && st.R[0] === st.R[1] && st.R[1] === st.R[2] },
  { id: "e", teks: "Kombinasi: atur agar tegangan L1 sama dengan tegangan L2.", cek: (r) => st.topo === "kombinasi" && r.It > 0 && Math.abs(r.U[0] - r.U[1]) < 0.05 },
];
const ok = new Set();
function cek(r) {
  TUGAS.forEach((t) => { if (t.cek(r)) ok.add(t.id); });
  $("#tugas").innerHTML = "";
  TUGAS.forEach((t) => $("#tugas").append(h("li", { class: ok.has(t.id) ? "ok" : null }, t.teks)));
  $("#skor").textContent = `${ok.size}/${TUGAS.length}`;
}

// ---- kendali ----
document.querySelectorAll("#pilihTopo button").forEach((b) => b.addEventListener("click", () => {
  st.topo = b.dataset.topo; st.lepas = [false, false, false];
  document.querySelectorAll("#pilihTopo button").forEach((x) => x.classList.toggle("aktif", x === b));
  render();
}));
const sV = $("#sV");
sV.addEventListener("input", () => { st.V = Number(sV.value); $("#oV").textContent = `${angka(st.V, 1)} V`; render(); });
[0, 1, 2].forEach((i) => {
  const el = $(`#sR${i}`);
  el.addEventListener("input", () => { st.R[i] = Number(el.value); $(`#oR${i}`).textContent = `${st.R[i]} Ω`; render(); });
});
render();
