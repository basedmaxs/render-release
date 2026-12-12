// build_cc0_props.mjs: model CC0 di kit/assets/originals/cc0/model  ->  prop gaya diorama di kit/props
// Tidak menyentuh prop lama; hanya menambah/menimpa 7 prop desa dan menggabungkan entrinya ke props/manifest.json.
// Jalankan dari folder ini:  node fetch_cc0.py (sekali, di mesin berinternet) lalu  npm i && npm run build:cc0
// Lalu periksa gaya:         node <skill ricksmatch>/tools/forma/check.mjs ../props
import { adapt } from "./adapt.mjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const C = path.join(here, "../assets/originals/cc0"), OUT = path.join(here, "../props");
const cc0 = JSON.parse(fs.readFileSync(path.join(C, "manifest.json"), "utf8")).assets.filter((a) => a.type === "model");
const slugOf = Object.fromEntries(cc0.map((a) => [a.local, a.slug]));

// local = nama folder di assets/originals/cc0/model ; name = nama prop. Ukuran asli Poly Haven sudah dalam meter, tidak diskalakan ulang.
const jobs = [
  ["ember", "prop_ember"], ["lentera", "prop_lentera"], ["keranjang", "prop_keranjang", "#d9a45b"], ["kendi_pot", "prop_kendi", "#c9582f"],
  ["bangku", "prop_bangku", "#c8863a"], ["peti_kayu", "prop_peti"], ["meja_kecil", "prop_meja", "#c8863a"],
].filter(([local]) => slugOf[local]);   // elemen ke-3 = warna aksen diorama (aturan: satu bagian jenuh), sama dengan palet street_*

const mpath = path.join(OUT, "manifest.json");
const manifest = JSON.parse(fs.readFileSync(mpath, "utf8"));
for (const [local, name, tint] of jobs) {
  const slug = slugOf[local];
  const r = await adapt({ input: path.join(C, "model", local, `${slug}.gltf`), name, kind: "prop", tint, maxMats: 6, maxTris: 6000, out: path.join(OUT, `${name}.glb`) });
  manifest[name] = { file: `${name}.glb`, kind: "prop", size_m: { w: r.size[0], h: r.size[1], d: r.size[2] }, triangles: r.tris, materials: r.mats, source: `polyhaven:${slug}`, license: "CC0" };
  console.log(`${name.padEnd(16)} ${String(r.tris).padStart(6)} tri  ${r.mats} mat  ${r.size.join(" x ")} m`);
}
fs.writeFileSync(mpath, JSON.stringify(manifest, null, 1) + "\n");
console.log(`\n${jobs.length} prop CC0 ditulis ke ${OUT}`);
