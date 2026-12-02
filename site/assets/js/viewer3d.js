// Penampil model 3D (.glb hasil Blender) berbasis Three.js.
// Fitur: putar/zoom, tombol klip animasi, label bagian, tembus pandang (x-ray),
// layar penuh, muat-saat-terlihat (lazy load) dengan gambar poster.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ROOT, h } from "./site.js";

export const NAMA_KLIP = {
  exploded: "Bongkar (exploded)",
  coil_on: "Beri tegangan kumparan",
  trip: "Trip (beban lebih)",
  reset: "Reset",
  matikan: "Matikan (OFF)",
  selektor_putar: "Putar selektor",
  rotor_putar: "Putar rotor",
  tekan_start: "Tekan START",
  tekan_stop: "Tekan STOP",
  tekan_estop: "Tekan EMERGENCY",
  start: "START motor",
  stop: "STOP motor",
  overload_trip: "Simulasi overload",
  reset_tor: "Reset TOR",
  saklar_sentrifugal: "Saklar sentrifugal",
  pasang_bintang: "Pasang bintang (Y)",
  pasang_segitiga: "Pasang segitiga (Δ)",
  nyalakan: "Nyalakan",
  relay_tarik: "Tarik relay",
  maju: "Maju",
  mundur: "Mundur",
  rahang_buka: "Buka rahang",
  putar: "Putar",
  pompa_jalan: "Jalankan pompa",
  bahaya_highlight: "Sorot bahaya",
};
const KLIP_LOOP = new Set(["rotor_putar"]);
// klip yang diputar sekali lalu kembali sendiri ke awal
const KLIP_SEKALI = new Set(["tekan_start", "tekan_stop", "tekan_estop", "selektor_putar", "start", "stop", "overload_trip", "reset_tor", "trip", "reset", "saklar_sentrifugal", "maju", "mundur", "rahang_buka", "pompa_jalan", "bahaya_highlight"]);
KLIP_LOOP.add("putar");

function webglAda() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

/** Konversi offset sumbu Blender (x, y, z) ke sumbu glTF/three (x, z, -y). */
export const dariBlender = (x, y, z) => new THREE.Vector3(x, z, -y);

export class Viewer3D {
  /**
   * @param {HTMLElement} wadah
   * @param {object} o  {src, poster, judul, klip: true, label: true, xray: true, autoRotate, putarKlip, view:[x,y,z], lazy:true, alat:true}
   */
  constructor(wadah, o = {}) {
    this.wadah = wadah;
    this.o = { klip: true, label: true, xray: true, lazy: true, alat: true, autoRotate: false, ...o };
    this.siap = false;
    this._frame = [];
    this._tampil = true;
    wadah.classList.add("viewer3d");
    if (this.o.poster) {
      this.poster = h("img", { class: "poster", src: ROOT + this.o.poster, alt: this.o.judul ? `Gambar ${this.o.judul}` : "", loading: "lazy" });
      wadah.append(this.poster);
    }
    this.status = h("div", { class: "status" }, "Memuat model 3D…");
    wadah.append(this.status);
    this.ketika = new Promise((res, rej) => { this._res = res; this._rej = rej; });
    if (!webglAda()) {
      this.status.textContent = "Perangkat tidak mendukung 3D (WebGL) – menampilkan gambar.";
      return;
    }
    if (this.o.lazy && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => {
        if (ents.some((e) => e.isIntersecting)) { io.disconnect(); this._mulai(); }
      }, { rootMargin: "200px" });
      io.observe(wadah);
    } else {
      this._mulai();
    }
  }

  async _mulai() {
    const w = this.wadah;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    w.prepend(renderer.domElement);
    renderer.domElement.setAttribute("tabindex", "0");
    renderer.domElement.setAttribute("aria-label", `Model 3D ${this.o.judul || ""}. Seret untuk memutar, gulir atau cubit untuk memperbesar.`);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.6);
    dl.position.set(1, 2, 1.5);
    scene.add(dl);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.001, 50);
    this.camera = camera;
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = !!this.o.autoRotate;
    controls.autoRotateSpeed = 1.2;
    this.controls = controls;

    const ro = new ResizeObserver(() => this._ukur());
    ro.observe(w);
    this._ukur();

    try {
      const gltf = await new GLTFLoader().loadAsync(ROOT + this.o.src);
      this.gltf = gltf;
      this.root = gltf.scene;
      scene.add(this.root);
      this.mixer = new THREE.AnimationMixer(this.root);
      this.klip = Object.fromEntries(gltf.animations.map((a) => [a.name, a]));
      this.root.traverse((n) => { if (n.isMesh) { n.castShadow = false; } });
      this._pasCamera();
      if (this.o.label) this._siapkanLabel();
      if (this.o.alat) this._buatAlat();
      this.status.remove();
      if (this.poster) { this.poster.style.opacity = 0; setTimeout(() => this.poster.remove(), 450); }
      this.siap = true;
      if (this.o.putarKlip) this.mainkan(this.o.putarKlip, { loop: true });
      this._res(this);
    } catch (e) {
      console.error(e);
      this.status.textContent = "Model 3D gagal dimuat.";
      this._rej(e);
      return;
    }

    // hentikan render saat tidak terlihat
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((ents) => { this._tampil = ents.some((e) => e.isIntersecting); }).observe(w);
    }
    let tLalu = performance.now();
    renderer.setAnimationLoop((t) => {
      const dt = Math.max(0, Math.min((t - tLalu) / 1000, 0.05));
      tLalu = t;
      if (!this._tampil && !document.fullscreenElement) return;
      this.mixer.update(dt);
      for (const f of this._frame) f(dt);
      controls.update();
      renderer.render(scene, camera);
      if (this._label) this._perbaruiLabel();
    });
  }

  _ukur() {
    if (!this.renderer) return;
    const r = this.wadah.getBoundingClientRect();
    const wd = Math.max(1, r.width), ht = Math.max(1, r.height);
    this.renderer.setSize(wd, ht, false);
    this.camera.aspect = wd / ht;
    this.camera.updateProjectionMatrix();
  }

  _pasCamera() {
    const box = new THREE.Box3().setFromObject(this.root);
    const center = this.o.target ? dariBlender(...this.o.target) : box.getCenter(new THREE.Vector3());
    const radius = box.getSize(new THREE.Vector3()).length() / 2;
    const v = this.o.view ? dariBlender(...this.o.view).normalize() : new THREE.Vector3(0.55, 0.45, 1).normalize();
    // ukur sebaran sudut-sudut kotak pembatas pada bidang pandang kamera
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), v).normalize();
    const up = new THREE.Vector3().crossVectors(v, right).normalize();
    let hx = 0, hy = 0, hz = 0;
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(center);
      hx = Math.max(hx, Math.abs(c.dot(right)));
      hy = Math.max(hy, Math.abs(c.dot(up)));
      hz = Math.max(hz, c.dot(v));
    }
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2);
    const tanH = tanV * this.camera.aspect;
    const dist = Math.max(hx / tanH, hy / tanV) * (this.o.zoom || 1.12) + hz;
    this.camera.position.copy(center).addScaledVector(v, dist);
    this.camera.near = dist / 100;
    this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(center);
    this.controls.minDistance = radius * 0.2;
    this.controls.maxDistance = dist * 3;
    this.controls.update();
    this._kamAwal = { pos: this.camera.position.clone(), target: this.controls.target.clone() };
  }

  resetKamera() {
    if (!this._kamAwal) return;
    this.camera.position.copy(this._kamAwal.pos);
    this.controls.target.copy(this._kamAwal.target);
    this.controls.update();
  }

  node(nama) { return this.root ? this.root.getObjectByName(nama) : null; }

  /** Tambah fungsi yang dipanggil tiap frame: f(dt) */
  onFrame(f) { this._frame.push(f); }

  /** Putar klip animasi. opsi: {loop, balik} */
  mainkan(nama, { loop = false, balik = false } = {}) {
    const clip = this.klip?.[nama];
    if (!clip) return null;
    const act = this.mixer.clipAction(clip);
    if (loop) {
      act.setLoop(THREE.LoopRepeat, Infinity);
      act.reset().play();
      return act;
    }
    act.setLoop(THREE.LoopOnce, 1);
    act.clampWhenFinished = true;
    act.paused = false;
    if (balik) {
      act.timeScale = -1;
      if (!act.isRunning()) act.time = clip.duration;
      act.play();
    } else {
      act.timeScale = 1;
      act.reset().play();
    }
    return act;
  }

  hentikanSemua() {
    this.mixer?.stopAllAction();
  }

  // ------------------------------------------------------------- alat ---
  _buatAlat() {
    const alat = h("div", { class: "alat" });
    const tombolKlip = {};
    if (this.o.klip) {
      const urut = Object.keys(this.klip).sort((a, b) => (a === "exploded") - (b === "exploded"));
      for (const nama of urut) {
        const b = h("button", { type: "button", title: "Putar animasi", class: this.o.putarKlip === nama ? "aktif" : null }, "▶ " + (NAMA_KLIP[nama] || nama));
        tombolKlip[nama] = b;
        b.addEventListener("click", () => {
          const aktif = b.classList.contains("aktif");
          if (KLIP_LOOP.has(nama)) {
            if (aktif) { this.mixer.clipAction(this.klip[nama]).stop(); b.classList.remove("aktif"); }
            else { this.mainkan(nama, { loop: true }); b.classList.add("aktif"); }
            return;
          }
          if (KLIP_SEKALI.has(nama)) {
            for (const [n, tb] of Object.entries(tombolKlip)) {
              if (n !== nama && KLIP_SEKALI.has(n)) { this.mixer.clipAction(this.klip[n]).stop(); tb.classList.remove("aktif"); }
            }
            this.mainkan(nama);
            b.classList.add("aktif");
            const dur = this.klip[nama].duration * 1000;
            clearTimeout(b._t);
            b._t = setTimeout(() => { this.mixer.clipAction(this.klip[nama]).stop(); b.classList.remove("aktif"); }, dur + 900);
            return;
          }
          // klip bolak-balik (exploded, coil_on, matikan)
          this.mainkan(nama, { balik: aktif });
          b.classList.toggle("aktif", !aktif);
          b.textContent = (aktif ? "▶ " : "◀ ") + (NAMA_KLIP[nama] || nama);
        });
        alat.append(b);
      }
    }
    alat.append(h("span", { class: "pisah" }));
    if (this.o.xray && this._adaShell()) {
      const bx = h("button", { type: "button", title: "Tampilkan bagian dalam" }, "👁 Tembus pandang");
      bx.addEventListener("click", () => { const on = !bx.classList.contains("aktif"); bx.classList.toggle("aktif", on); this.setXray(on); });
      alat.append(bx);
    }
    if (this._label?.length) {
      const bl = h("button", { type: "button", class: this._labelOn ? "aktif" : null }, "🏷 Label");
      bl.addEventListener("click", () => { this._labelOn = !this._labelOn; bl.classList.toggle("aktif", this._labelOn); });
      alat.append(bl);
    }
    const br = h("button", { type: "button", title: "Kembalikan sudut pandang" }, "⟲");
    br.addEventListener("click", () => this.resetKamera());
    alat.append(br);
    if (this.wadah.requestFullscreen) {
      const bf = h("button", { type: "button", title: "Layar penuh" }, "⛶");
      bf.addEventListener("click", () => {
        if (document.fullscreenElement) document.exitFullscreen(); else this.wadah.requestFullscreen();
      });
      alat.append(bf);
    }
    this.wadah.append(alat, h("div", { class: "petunjuk" }, "Seret = putar · Gulir/cubit = zoom"));
    this.alat = alat;
  }

  _adaShell() {
    let ada = false;
    this.root.traverse((n) => { if (n.userData?.shell) ada = true; });
    return ada;
  }

  setXray(on) {
    this.root.traverse((n) => {
      if (!n.userData?.shell) return;
      n.traverse((m) => {
        if (!m.isMesh) return;
        if (!m.userData._matAsli) {
          m.userData._matAsli = m.material;
          const x = m.material.clone();
          x.transparent = true;
          x.opacity = 0.16;
          x.depthWrite = false;
          m.userData._matXray = x;
        }
        m.material = on ? m.userData._matXray : m.userData._matAsli;
      });
    });
  }

  // ------------------------------------------------------------ label ---
  _siapkanLabel() {
    this._label = [];
    this.root.traverse((n) => {
      if (n.userData?.label) {
        const el = h("div", { class: "label3d" }, n.userData.label);
        el.style.display = "none";
        this.wadah.append(el);
        this._label.push({ n, el });
      }
    });
    this._labelOn = !!this.o.labelAwal;
    this._v = new THREE.Vector3();
    this._b = new THREE.Box3();
  }

  _perbaruiLabel() {
    const r = this.wadah.getBoundingClientRect();
    for (const { n, el } of this._label) {
      if (!this._labelOn) { el.style.display = "none"; continue; }
      this._b.setFromObject(n);
      if (this._b.isEmpty()) n.getWorldPosition(this._v); else this._b.getCenter(this._v);
      this._v.project(this.camera);
      if (this._v.z > 1) { el.style.display = "none"; continue; }
      el.style.display = "block";
      el.style.left = ((this._v.x + 1) / 2) * r.width + "px";
      el.style.top = ((1 - this._v.y) / 2) * r.height + "px";
    }
  }

  /** Raycast: kembalikan objek pertama yang namanya (atau nama induknya) ada di daftar. */
  pilih(evt, daftarNama) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const m = new THREE.Vector2(((evt.clientX - r.left) / r.width) * 2 - 1, -((evt.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster();
    rc.setFromCamera(m, this.camera);
    const hits = rc.intersectObject(this.root, true);
    for (const hit of hits) {
      let o = hit.object;
      while (o) {
        if (daftarNama.includes(o.name)) return o.name;
        o = o.parent;
      }
    }
    return null;
  }
}

/** Pasang penampil pada semua elemen [data-model] di halaman. */
export function pasangSemua(scope = document) {
  scope.querySelectorAll("[data-model]").forEach((el) => {
    if (el._viewer) return;
    el._viewer = new Viewer3D(el, {
      src: el.dataset.model,
      poster: el.dataset.poster,
      judul: el.dataset.judul,
      autoRotate: "autorotate" in el.dataset,
      putarKlip: el.dataset.putar,
      labelAwal: "labelawal" in el.dataset,
    });
  });
}
