// Permainan K3 "Temukan Bahayanya": klik sumber bahaya listrik pada bengkel 3D.
import * as THREE from "three";
import { h } from "./site.js";
import { Viewer3D } from "./viewer3d.js";

const $ = (s) => document.querySelector(s);
const BAHAYA = {
  haz_kabel_terkelupas: ["Kabel gerinda terkelupas", "Inti kabel terbuka dapat tersentuh → sengatan langsung.", "Jangan dipakai; ganti kabel utuh oleh orang kompeten, periksa alat sebelum digunakan."],
  haz_steker_bertumpuk: ["Steker bertumpuk pada satu stop kontak", "Arus total melebihi rating stop kontak → panas, meleleh, kebakaran.", "Gunakan stop kontak sesuai beban; jangan menumpuk adaptor."],
  haz_genangan_air: ["Genangan air dekat peralatan listrik", "Air menurunkan resistansi tubuh dan dapat menghantarkan arus bocor.", "Keringkan lantai, pindahkan peralatan, gunakan ELCB/RCCB 30 mA."],
  haz_kabel_roll: ["Stop kontak roll di lantai basah", "Air masuk ke stop kontak → hubung singkat dan arus bocor ke lantai.", "Letakkan roll di tempat kering dan tinggi, gunakan jenis tahan air bila perlu."],
  haz_panel_terbuka: ["Pintu panel terbuka, busbar terekspos", "Bagian bertegangan dapat tersentuh; risiko busur api.", "Tutup dan kunci panel; hanya orang berwenang yang boleh membuka."],
  haz_tanpa_grounding: ["Kabel PE mesin bor terlepas", "Bila terjadi kebocoran, bodi mesin bertegangan dan pengaman tidak bekerja.", "Sambungkan kembali PE, ukur continuity grounding secara berkala."],
  haz_kabel_melintang: ["Kabel melintang di jalur jalan", "Tersandung → jatuh; kabel terinjak/terlindas rusak isolasinya.", "Arahkan kabel di tepi, gunakan pelindung kabel (cable cover)."],
  haz_sekring_kawat: ["Sekring diganti kawat tembaga", "Pengaman tidak putus saat hubung singkat → kabel terbakar.", "Ganti dengan sekring/MCB sesuai rating; jangan pernah menjembatani pengaman."],
};
const AMAN = {
  aman_apar: "APAR – alat pemadam api ringan (untuk kebakaran listrik gunakan jenis CO₂/powder).",
  aman_loto: "Stasiun LOTO – gembok dan label untuk mengunci sumber energi saat perbaikan.",
  aman_estop: "Tombol darurat (Emergency Stop) yang mudah dijangkau.",
};
const ID = [...Object.keys(BAHAYA), ...Object.keys(AMAN)].sort((a, b) => b.length - a.length);
const ketemu = new Set();
let salah = 0, mulai = Date.now(), selesai = false;

function cocok(nama) { return ID.find((id) => nama === id || nama.startsWith(id + "_")); }

function render() {
  $("#skorB").textContent = `${ketemu.size}/${Object.keys(BAHAYA).length}`;
  const ul = $("#daftarB");
  ul.innerHTML = "";
  for (const [id, [judul, akibat, cegah]] of Object.entries(BAHAYA)) {
    ul.append(ketemu.has(id)
      ? h("li", { class: "ok" }, h("b", {}, judul), h("br"), h("small", {}, `Akibat: ${akibat}`), h("br"), h("small", {}, `Pencegahan: ${cegah}`))
      : h("li", { style: "color:#8a94a3" }, "? Belum ditemukan"));
  }
  if (ketemu.size === Object.keys(BAHAYA).length && !selesai) {
    selesai = true;
    const dtk = Math.round((Date.now() - mulai) / 1000);
    $("#pesanB").innerHTML = `🎉 Semua bahaya ditemukan dalam ${Math.floor(dtk / 60)} menit ${dtk % 60} detik dengan ${salah} klik meleset.`;
  }
}

const v = new Viewer3D($("#bengkel3d"), { src: "assets/models/bengkel.glb", poster: "assets/img/models/bengkel.png", judul: "Bengkel", klip: false, xray: false, label: false, lazy: false, view: [0.5, -1.4, 0.9], zoom: 0.95 });
const sorot = [];
window.__bengkel = v; // untuk pengujian otomatis
v.ketika.then(() => {
  let turun = null;
  const el = v.renderer.domElement;
  el.addEventListener("pointerdown", (e) => { turun = [e.clientX, e.clientY]; });
  el.addEventListener("pointerup", (e) => {
    if (!turun || Math.hypot(e.clientX - turun[0], e.clientY - turun[1]) > 6) return; // abaikan seret kamera
    const r = el.getBoundingClientRect();
    const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(m, v.camera);
    const hit = rc.intersectObject(v.root, true)[0];
    let id = null;
    for (let o = hit?.object; o && !id; o = o.parent) id = cocok(o.name);
    if (!id) { salah++; $("#pesanB").textContent = "Bukan sumber bahaya listrik. Teliti lagi!"; return; }
    if (AMAN[id]) { $("#pesanB").innerHTML = `✅ Ini justru perlengkapan K3: ${AMAN[id]}`; return; }
    if (!ketemu.has(id)) {
      ketemu.add(id);
      $("#pesanB").innerHTML = `⚠️ <b>${BAHAYA[id][0]}</b> – ${BAHAYA[id][1]}`;
      const node = v.root.getObjectByName(id);
      if (node) {
        const box = new THREE.Box3().setFromObject(node);
        const helper = new THREE.Box3Helper(box, 0xc8202a);
        v.scene.add(helper); sorot.push(helper);
      }
      render();
    } else $("#pesanB").textContent = "Bahaya ini sudah ditemukan.";
  });
  v.onFrame(() => { const t = performance.now() / 300; sorot.forEach((s) => (s.material.opacity = 0.6 + 0.4 * Math.sin(t))); });
}).catch(() => {});

$("#btnUlangB").addEventListener("click", () => { ketemu.clear(); salah = 0; selesai = false; mulai = Date.now(); sorot.forEach((s) => v.scene.remove(s)); sorot.length = 0; $("#pesanB").textContent = ""; render(); });
$("#btnPetunjuk").addEventListener("click", () => {
  const sisa = Object.keys(BAHAYA).filter((k) => !ketemu.has(k));
  if (!sisa.length) return;
  const id = sisa[Math.floor(Math.random() * sisa.length)];
  const lokasi = { haz_kabel_terkelupas: "di atas meja kerja", haz_steker_bertumpuk: "di dinding belakang, dekat lantai", haz_genangan_air: "di lantai dekat panel",
    haz_kabel_roll: "di lantai dekat panel", haz_panel_terbuka: "di dinding belakang kanan", haz_tanpa_grounding: "di mesin bor", haz_kabel_melintang: "di jalur pejalan kaki (garis kuning)",
    haz_sekring_kawat: "di dinding kiri" }[id];
  $("#pesanB").textContent = `Petunjuk: periksa ${lokasi}.`;
  salah++;
});
render();
