// Tata letak bersama (header, navigasi, footer), penyimpan progres, dan fungsi bantu.

export const ROOT = document.body.dataset.root || "./";
export const url = (p) => ROOT + p;

export const MENU = [
  ["", "Beranda"],
  ["peta-belajar/", "Peta Belajar"],
  ["modul/", "Modul"],
  ["lab/", "Lab Virtual"],
  ["galeri-3d/", "Galeri 3D"],
  ["latihan/", "Latihan"],
  ["pbl/", "PBL"],
  ["k3/", "K3 Corner", "k3"],
  ["glosarium/", "Glosarium"],
  ["tentang/", "Tentang"],
];

/** Membuat elemen secara ringkas: h("div", {class: "a"}, "teks", anak) */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) {
    if (k === null || k === undefined || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}

/** Angka dengan koma desimal (format Indonesia). */
export function angka(x, d = 2) {
  if (!isFinite(x)) return "–";
  return Number(x).toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: 0 });
}

// ------------------------------------------------------------ progres ---
const KUNCI = "lab-listrik-ms014-progres";
export const progres = {
  baca() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || { modul: {} }; } catch { return { modul: {} }; }
  },
  simpan(d) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch { /* mode privat */ } },
  modul(no) { return this.baca().modul[no] || {}; },
  setModul(no, data) {
    const d = this.baca();
    d.modul[no] = { ...(d.modul[no] || {}), ...data, waktu: new Date().toISOString() };
    this.simpan(d);
  },
  hapus() { try { localStorage.removeItem(KUNCI); } catch { /* */ } },
};

// ------------------------------------------------------------- layout ---
function aktif(path) {
  const here = location.pathname.replace(/index\.html$/, "");
  const target = new URL(url(path), location.href).pathname;
  if (path === "") return here === target;
  return here.startsWith(target);
}

export function pasangLayout() {
  const skip = h("a", { class: "lewati", href: "#isi" }, "Lewati ke konten");
  const nav = h("nav", { class: "nav", id: "nav-utama", "aria-label": "Navigasi utama" },
    h("ul", {}, MENU.map(([p, t, cls]) => h("li", {},
      h("a", { href: url(p), class: cls || null, "aria-current": aktif(p) ? "page" : null }, t)))));
  const btn = h("button", { class: "tombol-menu", "aria-expanded": "false", "aria-controls": "nav-utama",
    onclick: () => { const b = nav.classList.toggle("buka"); btn.setAttribute("aria-expanded", b); } }, "☰ Menu");
  const header = h("header", { class: "kepala" },
    h("div", { class: "wadah" },
      h("a", { class: "logo", href: url("") },
        h("span", { class: "logo-ikon", "aria-hidden": "true" }, "⚡"),
        h("span", {}, "Lab Listrik Virtual", h("small", {}, "MS014 Listrik & Elektronika Dasar"))),
      btn, nav));
  const footer = h("footer", { class: "kaki" },
    h("div", { class: "wadah" },
      h("div", {},
        h("h4", {}, "Lab Listrik Virtual"),
        h("p", {}, "Media pembelajaran mata kuliah MS014 Listrik dan Elektronika Dasar, D3 Teknik Mesin, Politeknik Negeri Batam.")),
      h("div", {},
        h("h4", {}, "Dosen pengampu"),
        h("p", {}, "Nur Fitria Pujo")),
      h("div", {},
        h("h4", {}, "Keselamatan dulu"),
        h("p", {}, "Simulasi di web ini tidak menggantikan prosedur K3 di bengkel. ", h("a", { href: url("k3/") }, "Baca K3 Corner →")))));
  document.body.prepend(skip, header);
  document.body.append(footer);
  const main = document.querySelector("main");
  if (main && !main.id) main.id = "isi";
}

/** Penanda remah roti (breadcrumb). items: [[path, teks], ...] terakhir tanpa path */
export function remah(items) {
  const nav = h("nav", { class: "remah", "aria-label": "Remah roti" });
  items.forEach(([p, t], i) => {
    if (i) nav.append(" › ");
    nav.append(p !== null ? h("a", { href: url(p) }, t) : h("span", { "aria-current": "page" }, t));
  });
  return nav;
}

/** Bunyi beep sederhana (dipakai multimeter mode continuity). */
let audioCtx = null;
export function beep(on) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (!beep.osc && on) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 2700;
      g.gain.value = 0.04;
      o.connect(g).connect(audioCtx.destination);
      o.start();
      beep.osc = o;
    } else if (beep.osc && !on) {
      beep.osc.stop();
      beep.osc = null;
    }
  } catch { /* tanpa suara */ }
}

if (!document.body.dataset.noLayout) pasangLayout();
