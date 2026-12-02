// Membuat ulang halaman cangkang site/modul/<slug>/index.html dari data-modul.js.
// Jalankan setelah menambah/mengubah judul atau slug modul:  node tools/buat-halaman-modul.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const { MODUL } = await import(join(root, "assets/js/data-modul.js"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

for (const m of MODUL) {
  const dir = join(root, "modul", m.slug);
  mkdirSync(dir, { recursive: true });
  const judul = `P${m.no} – ${m.judul}`;
  writeFileSync(join(dir, "index.html"), `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul)} | Lab Listrik Virtual</title>
<meta name="description" content="${esc(m.ringkas)}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>">
<link rel="stylesheet" href="../../assets/css/style.css">
<script type="importmap">{"imports":{"three":"../../assets/vendor/three/three.module.js","three/addons/":"../../assets/vendor/three/addons/"}}</script>
<script type="module" src="../../assets/js/site.js"></script>
<script type="module" src="../../assets/js/modul-page.js"></script>
</head>
<body data-root="../../" data-modul="${m.no}">
<main id="app"><noscript><div class="wadah"><h1>${esc(judul)}</h1><p>Halaman ini membutuhkan JavaScript.</p></div></noscript></main>
</body>
</html>
`);
  console.log("ditulis", `modul/${m.slug}/index.html`);
}
