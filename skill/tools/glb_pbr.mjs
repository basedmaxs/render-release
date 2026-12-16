// glb_pbr.mjs: inspect a GLB and shrink its textures WITHOUT dropping any map (the opposite of the old adapt step that stripped textures).
//   node glb_pbr.mjs <in.glb> list                      materials, which maps each one has (baseColor normal metalRough occlusion emissive), image sizes, triangles
//   node glb_pbr.mjs <in.glb> pack <out.glb> [--max N]  rewrite every image to at most N px (default 1024) as JPEG (opaque maps) or PNG (alpha); all maps, UVs and materials stay
// Pure Node. `pack` needs sharp (npm i sharp). Never changes geometry, materials or the scene graph.
import fs from "node:fs";
const [inp, cmd, ...rest] = process.argv.slice(2);
if (!inp || !["list", "pack"].includes(cmd)) { console.error("usage: glb_pbr.mjs <in.glb> list | pack <out.glb> [--max N]"); process.exit(2); }
const buf = fs.readFileSync(inp);
if (buf.readUInt32LE(0) !== 0x46546c67) { console.error("not a GLB"); process.exit(2); }
const jl = buf.readUInt32LE(12), json = JSON.parse(buf.slice(20, 20 + jl).toString("utf8")), bs = 20 + jl, bl = buf.readUInt32LE(bs), bin = buf.slice(bs + 8, bs + 8 + bl);
const imgBytes = (i) => { const v = json.bufferViews[json.images[i].bufferView]; return bin.slice(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); };
const size = (b) => b.readUInt32BE(0) === 0x89504e47 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : (() => { let o = 2; while (o < b.length) { if (b[o] !== 0xff) { o++; continue; } const m = b[o + 1]; if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)]; o += 2 + b.readUInt16BE(o + 2); } return [0, 0]; })();
const texImg = (t) => (t == null ? null : json.textures[t.index].source);
const MAPS = (m) => ({ baseColor: m.pbrMetallicRoughness?.baseColorTexture, metalRough: m.pbrMetallicRoughness?.metallicRoughnessTexture, normal: m.normalTexture, occlusion: m.occlusionTexture, emissive: m.emissiveTexture });
if (cmd === "list") {
  let tris = 0; for (const me of json.meshes ?? []) for (const p of me.primitives) { const a = p.indices != null ? json.accessors[p.indices].count : json.accessors[p.attributes.POSITION].count; tris += a / 3; }
  console.log(`${(json.materials ?? []).length} materials, ${(json.images ?? []).length} images, ${Math.round(tris)} triangles`);
  (json.materials ?? []).forEach((m, i) => { const mp = MAPS(m), have = Object.entries(mp).filter(([, t]) => t).map(([k, t]) => { const im = texImg(t), sz = json.images[im]?.bufferView != null ? size(imgBytes(im)).join("x") : "uri"; return `${k}(${sz})`; });
    console.log(`  [${i}] ${m.name ?? "material"}: ${have.length ? have.join(" ") : "flat colour only"}  rough ${m.pbrMetallicRoughness?.roughnessFactor ?? 1}  metal ${m.pbrMetallicRoughness?.metallicFactor ?? 1}`); });
} else {
  const out = rest[0], mi = rest.indexOf("--max"), MAX = mi >= 0 ? +rest[mi + 1] : 1024; if (!out) { console.error("need <out.glb>"); process.exit(2); }
  const { default: sharp } = await import("sharp").catch(() => ({ default: null })); if (!sharp) { console.error("pack needs: npm i sharp"); process.exit(2); }
  const newImg = new Map();
  for (let i = 0; i < (json.images ?? []).length; i++) {
    if (json.images[i].bufferView == null) continue; const b = imgBytes(i), [w, h] = size(b), im = sharp(b), md = await im.metadata(), alpha = !!md.hasAlpha && (await im.stats()).channels[3]?.min < 250;
    const sc = Math.min(1, MAX / Math.max(w, h)), r = sc < 1 ? im.resize(Math.round(w * sc), Math.round(h * sc), { kernel: "lanczos3" }) : im;
    newImg.set(i, alpha ? { data: await r.png({ compressionLevel: 9 }).toBuffer(), mime: "image/png" } : { data: await r.jpeg({ quality: 92, mozjpeg: true }).toBuffer(), mime: "image/jpeg" });
  }
  const imgViews = new Map(); (json.images ?? []).forEach((im, i) => { if (im.bufferView != null) imgViews.set(im.bufferView, i); });
  const chunks = []; let off = 0;
  json.bufferViews.forEach((v, k) => { const src = imgViews.has(k) && newImg.has(imgViews.get(k)) ? newImg.get(imgViews.get(k)).data : bin.slice(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } v.byteOffset = off; v.byteLength = src.length; chunks.push(src); off += src.length; if (imgViews.has(k) && newImg.has(imgViews.get(k))) json.images[imgViews.get(k)].mimeType = newImg.get(imgViews.get(k)).mime; });
  const nb = Buffer.concat(chunks), np = (4 - (nb.length % 4)) % 4, binOut = Buffer.concat([nb, Buffer.alloc(np)]); json.buffers[0].byteLength = binOut.length;
  let js = Buffer.from(JSON.stringify(json), "utf8"); const jp = (4 - (js.length % 4)) % 4; js = Buffer.concat([js, Buffer.alloc(jp, 0x20)]);
  const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546c67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + binOut.length, 8);
  const c1 = Buffer.alloc(8); c1.writeUInt32LE(js.length, 0); c1.writeUInt32LE(0x4e4f534a, 4); const c2 = Buffer.alloc(8); c2.writeUInt32LE(binOut.length, 0); c2.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(out, Buffer.concat([hdr, c1, js, c2, binOut])); console.log(`${out}: ${(fs.statSync(inp).size / 1024).toFixed(0)} KB -> ${(fs.statSync(out).size / 1024).toFixed(0)} KB, ${newImg.size} images, max ${MAX}px, all maps kept`);
}
