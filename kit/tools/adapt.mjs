// adapt.mjs: ubah model 3D pengguna menjadi prop gaya diorama ricksmatch.
// Aturan yang dipenuhi (lihat docs/diorama.md dan tools/forma/check.mjs di skill):
//   tanpa tekstur (warna cat polos dari rata-rata tekstur asli), metallic 0 (kecuali bahan bernama metal_*),
//   dasar di y = 0, ukuran dalam meter, depan = +z untuk kendaraan, di bawah 60 mesh / 14 material / 20000 segitiga.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { flatten, join, weld, simplify, dedup, prune, getBounds, transformMesh } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import { PNG } from "pngjs";
import jpeg from "jpeg-js";
import { mat4 } from "gl-matrix";
import fs from "fs";

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;

// ---------- warna ----------
const s2l = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const l2s = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const rgb2hsl = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const hsl2rgb = ([h, s, l]) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m]; };
const hex = (rgbS) => "#" + rgbS.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
const fromHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// rata-rata warna tekstur (ruang linear), berbobot alpha
const texAvg = (tex) => {
  try {
    const buf = Buffer.from(tex.getImage()), mime = tex.getMimeType();
    const im = mime === "image/png" ? PNG.sync.read(buf) : jpeg.decode(buf, { useTArray: true });
    const step = Math.max(1, Math.floor((im.width * im.height) / 40000));
    let r = 0, g = 0, b = 0, w = 0;
    for (let p = 0; p < im.width * im.height; p += step) { const a = im.data[p * 4 + 3] / 255; if (a < 0.1) continue; r += s2l(im.data[p * 4] / 255) * a; g += s2l(im.data[p * 4 + 1] / 255) * a; b += s2l(im.data[p * 4 + 2] / 255) * a; w += a; }
    return w ? [r / w, g / w, b / w] : null;
  } catch (e) { return null; }
};

// kategori bahan dari namanya
const kindOf = (n) => {
  if (/head ?light|headlight|sar[ıi] ?[ıi]ş[ıi]k|^fara|farol|front ?light|whitelights?/i.test(n)) return "lamp_head";
  if (/tail ?light|taillight|redlight|rear ?light|brake ?light/i.test(n)) return "lamp_tail";
  if (/bluelights?|siren|flasher/i.test(n)) return "lamp_siren";
  if (/window|glass|^cam(\.|$)|windshield|mirror/i.test(n)) return "window";
  if (/tire|tyre|rubber|carbon/i.test(n)) return "tyre";
  if (/chrome|metal|steel|iron|brass|(^|[^a-z])(rim|rims|disc|caliper|brake ?disc)([^a-z]|$)|brakedisc/i.test(n)) return "metal";
  return "paint";
};

// bounding box dihitung langsung dari posisi vertex (getBounds bisa memakai min/max lama)
const bbox = (root) => {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], v = [0, 0, 0];
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const pos = p.getAttribute("POSITION"); for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); for (let k = 0; k < 3; k++) { if (v[k] < mn[k]) mn[k] = v[k]; if (v[k] > mx[k]) mx[k] = v[k]; } } }
  return { min: mn, max: mx };
};

// ---------- fungsi utama ----------
export async function adapt(o) {
  const doc = await io.read(o.input), root = doc.getRoot(), scene = root.listScenes()[0];

  // 0. ambil hanya node yang dipilih (untuk memecah satu file menjadi beberapa prop)
  if (o.pick) {
    const want = [...scene.traverse ? [] : []];
    let target = null; root.listNodes().forEach((n) => { if (n.getName() === o.pick && !target) target = n; });
    if (!target) throw new Error(`node ${o.pick} tidak ditemukan`);
    const wm = target.getWorldMatrix();
    scene.listChildren().forEach((c) => scene.removeChild(c));
    target.getParentNode()?.removeChild(target);
    target.setMatrix(wm); scene.addChild(target);
    await doc.transform(prune());   // buang mesh, material, dan tekstur milik benda lain
  }

  // 1. bake transform dunia ke dalam vertex
  await doc.transform(flatten());
  const used = new Set();
  for (const n of root.listNodes()) {
    const m = n.getMesh(); if (!m) continue;
    let mesh = m;
    if (used.has(m)) { mesh = m.clone(); n.setMesh(mesh); }
    used.add(mesh);
    transformMesh(mesh, n.getMatrix());
    n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  // 2. bahan baru: warna polos, matte, tanpa tekstur
  const info = new Map(), triOf = new Map();
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const m = p.getMaterial(); const i = p.getIndices(); triOf.set(m, (triOf.get(m) || 0) + (i ? i.getCount() : p.getAttribute("POSITION").getCount()) / 3); }
  for (const m of root.listMaterials()) {
    const f = m.getBaseColorFactor(); let c = [s2l(1), s2l(1), s2l(1)].map((_, i) => f[i]);
    const t = m.getBaseColorTexture(); const avg = t ? texAvg(t) : null; if (avg) c = c.map((v, i) => v * avg[i]);
    const name = m.getName() || "mat", kind = kindOf(name);
    let srgb = c.map(l2s);
    if (kind === "window") srgb = fromHex("#8fc3dc");
    else if (kind === "lamp_head") srgb = fromHex("#fff0b0");
    else if (kind === "lamp_tail") srgb = fromHex("#d92b2b");
    else if (kind === "tyre") srgb = fromHex("#25272d");
    else {
      let [h, s, l] = rgb2hsl(srgb);
      if (s < 0.12 && l > 0.25 && l < 0.75) { h = 215; s = 0.16; }        // abu-abu mati -> abu kebiruan hangat
      else if (s >= 0.12) s = Math.min(1, s * 1.2);                       // warna didorong, tidak dipucatkan
      srgb = hsl2rgb([h, s, l]);
    }
    info.set(m, { kind, srgb, tris: triOf.get(m) || 0, name });
  }

  // 3. kurangi jumlah material dengan menggabungkan warna yang mirip (kategori sama)
  const list = [...info.values()].map((v) => ({ ...v, members: 1 }));
  const budget = o.maxMats ?? 12;
  const target = new Map(); for (const [m, v] of info) target.set(m, v);
  const groups = [...info.entries()].map(([m, v]) => ({ ms: [m], ...v }));
  while (groups.length > budget) {
    let best = null;
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
      const a = groups[i], b = groups[j]; const same = a.kind === b.kind ? 0 : 1.5;
      const d = Math.hypot(a.srgb[0] - b.srgb[0], a.srgb[1] - b.srgb[1], a.srgb[2] - b.srgb[2]) + same;
      if (!best || d < best.d) best = { d, i, j };
    }
    const a = groups[best.i], b = groups[best.j], wa = a.tris + 1, wb = b.tris + 1;
    const keep = a.tris >= b.tris ? a : b;
    groups[best.i] = { ms: [...a.ms, ...b.ms], kind: keep.kind, name: keep.name, tris: a.tris + b.tris, srgb: a.srgb.map((v, k) => (v * wa + b.srgb[k] * wb) / (wa + wb)) };
    groups.splice(best.j, 1);
  }
  if (o.tint) { const big = [...groups].sort((a, b) => b.tris - a.tris)[0]; if (big) { big.srgb = fromHex(o.tint); big.kind = "paint"; } }
  const nm = new Set(), made = new Map();
  groups.forEach((g, gi) => {
    let base = g.kind === "paint" ? `paint_${hex(g.srgb).slice(1)}` : g.kind === "metal" ? `metal_${g.name.replace(/[^a-z0-9]/gi, "").slice(0, 12) || gi}` : g.kind === "window" ? "window_glass" : g.kind === "tyre" ? "tyre_black" : g.kind === "lamp_head" ? "lamp_head" : g.kind === "lamp_tail" ? "lamp_tail" : `lamp_${g.name.replace(/[^a-z0-9]/gi, "").slice(0, 10)}`;
    let n = base, k = 2; while (nm.has(n)) n = `${base}_${k++}`; nm.add(n);
    const nmat = doc.createMaterial(n).setBaseColorFactor([...g.srgb.map(s2l), 1]).setRoughnessFactor(g.kind === "metal" ? 0.6 : g.kind === "window" ? 0.62 : 0.9).setMetallicFactor(g.kind === "metal" ? 0.85 : 0);
    if (g.kind.startsWith("lamp_")) { nmat.setEmissiveFactor(g.srgb.map(s2l).map((v) => v * 0.85)); nmat.setRoughnessFactor(0.6); }
    g.ms.forEach((m) => made.set(m, nmat));
  });
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
    p.setMaterial(made.get(p.getMaterial()));
    for (const a of ["TEXCOORD_0", "TEXCOORD_1", "COLOR_0", "TANGENT"]) p.setAttribute(a, null);
  }
  for (const m of [...info.keys()]) m.dispose();
  for (const t of root.listTextures()) t.dispose();
  for (const e of root.listExtensionsUsed()) e.dispose();

  // 4. gabungkan jadi sedikit mesh, rapikan, sederhanakan
  await doc.transform(join(), weld(), dedup(), prune());
  const triCount = () => root.listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((q, p) => q + (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3, 0), 0);
  let tris = triCount();
  const maxTris = o.maxTris ?? 18000;
  if (tris > maxTris) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: maxTris / tris, error: o.error ?? 0.02 }), prune());

  // 5. orientasi, skala, taruh di tanah
  const sceneNode = root.listScenes()[0];
  const apply = (m) => { for (const n of root.listNodes()) { const mesh = n.getMesh(); if (mesh) transformMesh(mesh, m); } };
  let b = bbox(root), sz = b.max.map((v, i) => v - b.min[i]);
  if (o.kind === "vehicle") {
    if (sz[0] > sz[2]) { const r = mat4.create(); mat4.fromYRotation(r, Math.PI / 2); apply(r); }
    // depan = sisi lampu depan; kalau lampu depan di -z, putar 180 derajat
    let hz = 0, hn = 0, tz = 0, tn = 0;
    for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const nmx = p.getMaterial().getName(); const pos = p.getAttribute("POSITION"); const v = [0, 0, 0]; for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); if (nmx === "lamp_head") { hz += v[2]; hn++; } if (nmx === "lamp_tail") { tz += v[2]; tn++; } } }
    const front = hn ? hz / hn : tn ? -tz / tn : 1;
    if (front < 0) { const r = mat4.create(); mat4.fromYRotation(r, Math.PI); apply(r); o._flipped = true; }
  }
  b = bbox(root); sz = b.max.map((v, i) => v - b.min[i]);
  const ref = o.length ? (o.kind === "vehicle" ? sz[2] : Math.max(sz[0], sz[2])) / o.length : o.height ? sz[1] / o.height : 1;
  const s = 1 / ref, mm = mat4.create(); mat4.fromScaling(mm, [s, s, s]); apply(mm);
  b = bbox(root);
  const t = mat4.create(); mat4.fromTranslation(t, [-(b.min[0] + b.max[0]) / 2, -b.min[1], -(b.min[2] + b.max[2]) / 2]); apply(t);

  // 6. satu node induk bernama sesuai prop; semua node mesh (yang tidak bisa digabung) dipertahankan di bawahnya
  const meshNodes = root.listNodes().filter((n) => n.getMesh());
  scene.listChildren().forEach((c) => scene.removeChild(c));
  const parent = doc.createNode(o.name);
  meshNodes.forEach((n, i) => { n.getParentNode()?.removeChild(n); n.setName(`${o.name}_${i}`); parent.addChild(n); });
  root.listNodes().forEach((n) => { if (n !== parent && !meshNodes.includes(n)) n.dispose(); });
  scene.addChild(parent);
  fs.mkdirSync(o.out.substring(0, o.out.lastIndexOf("/")), { recursive: true });
  await io.write(o.out, doc);
  const fb = bbox(root);
  return { name: o.name, tris: Math.round(triCount()), mats: root.listMaterials().length, size: fb.max.map((v, i) => +(v - fb.min[i]).toFixed(2)), scale: +s.toFixed(4), flipped: !!o._flipped };
}
