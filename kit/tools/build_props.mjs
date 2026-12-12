// build_props.mjs: aset mentah di kit/assets/originals  ->  prop siap pakai di kit/props (+ manifest.json)
// Jalankan dari folder ini:  npm i && npm run build
// Lalu periksa gaya:         node <skill ricksmatch>/tools/forma/check.mjs ../props
import { adapt } from "./adapt.mjs";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const O = path.join(here, "../assets/originals"), W = path.join(here, ".work"), OUT = path.join(here, "../props");
fs.mkdirSync(W, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });

// 1. FBX -> GLB (FBX2glTF), zip Sketchfab -> folder
const fbx2 = path.join(here, "node_modules/fbx2gltf/bin/Linux/FBX2glTF");
if (fs.existsSync(fbx2)) fs.chmodSync(fbx2, 0o755);
for (const f of ["Cop", "NormalCar1", "NormalCar2", "SUV", "SportsCar", "SportsCar2"]) {
  execSync(`"${fbx2}" --binary --input "${O}/${f}.fbx" --output "${W}/${f}.glb"`, { stdio: "ignore" });
}
for (const z of ["street_props", "motorcycle_-_custom_bike_jawa_low-poly"]) execSync(`unzip -q -o "${O}/${z}.zip" -d "${W}/${z}"`);

// 2. daftar pekerjaan. tint = warna aksen diorama untuk bagian terbesar (tekstur foto diganti warna cat polos)
const MINE = "aset milik pengguna", CCBY = "CC-BY-4.0";
const SP = `${W}/street_props/scene.gltf`, MOTO = `${W}/motorcycle_-_custom_bike_jawa_low-poly/scene.gltf`;
const jobs = [
  ...[["Cop", "car_police", 4.6], ["NormalCar1", "car_sedan_blue", 4.6], ["NormalCar2", "car_hatch_lightblue", 4.0], ["SUV", "car_suv_white", 4.8], ["SportsCar", "car_sports_orange", 4.5], ["SportsCar2", "car_sports_white", 4.5]]
    .map(([s, name, length]) => ({ input: `${W}/${s}.glb`, name, kind: "vehicle", length, maxMats: 10, maxTris: 6000, source: `${s}.fbx`, license: "belum dikonfirmasi" })),
  { input: `${O}/sedan.glb`, name: "car_gt_sedan", kind: "vehicle", length: 4.6, maxMats: 12, maxTris: 15000, source: "sedan.glb", license: "belum dikonfirmasi" },
  { input: MOTO, name: "moto_jawa", kind: "vehicle", length: 2.1, maxMats: 12, maxTris: 12000, source: "motorcycle_-_custom_bike_jawa_low-poly.zip", license: CCBY, credit: "moto" },
  { input: `${O}/fort_royale.glb`, name: "set_fort_royale", kind: "set", maxMats: 14, maxTris: 18500, error: 0.03, source: "fort_royale.glb", license: "belum dikonfirmasi" },
  ...[["cone", "street_cone", "#f0761c"], ["crate", "street_crate", "#c8863a"], ["carton_", "street_carton", "#d9a45b"], ["trash_bin", "street_trashbin", "#2f8f5b"], ["bin", "street_bin", "#2d6fc4"],
      ["rioad_bloc", "street_roadblock_a", "#d9342b"], ["road_block", "street_roadblock_b", "#e9833a"], ["barrier_1", "street_barrier_a", "#f0b72c"], ["barrier_2", "street_barrier_b", "#e9833a"],
      ["bench", "street_bench", "#c8863a"], ["Oil_Tank", "street_oiltank", "#c8312b"], ["cement_car", "street_cart", "#e9b83a"], ["metal", "street_fence", "#2a8d8f"]]
    .map(([pick, name, tint]) => ({ input: SP, pick, name, tint, kind: "prop", maxMats: 6, maxTris: 8000, source: "street_props.zip", license: CCBY, credit: "street" })),
];

// 3. jalankan
const manifest = {};
for (const j of jobs) {
  const r = await adapt({ ...j, out: path.join(OUT, `${j.name}.glb`) });
  manifest[j.name] = { file: `${j.name}.glb`, kind: j.kind, size_m: { w: r.size[0], h: r.size[1], d: r.size[2] }, triangles: r.tris, materials: r.mats, front: j.kind === "vehicle" ? "+z" : undefined, source: j.source, license: j.license, credit_required: j.credit ? true : undefined };
  console.log(`${j.name.padEnd(22)} ${String(r.tris).padStart(6)} tri  ${r.mats} mat  ${r.size.join(" x ")} m`);
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`\n${jobs.length} prop ditulis ke ${OUT}`);
