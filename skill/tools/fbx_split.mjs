// fbx_split.mjs: cut named objects out of a big FBX (the kit's LowPoly City) into small GLBs.
//   node fbx_split.mjs <file.fbx> list [filter]            list object names with size (m) and triangles
//   node fbx_split.mjs <file.fbx> out <dir> name1 name2 .. one GLB per name (name = exact mesh name or a prefix like "house")
// Options (env): SCALE (default 0.01, the city is in cm), TEXTURE (path to color_512x512.jpg; without it objects are plain grey)
// Each GLB is centred on x/z, stands on y = 0, and carries the kit's one palette texture when TEXTURE is given.
// Needs: npm i three@0.170.0 (same version as kit/diorama-world). Runs in plain Node, no browser.
import fs from 'node:fs';
import path from 'node:path';
import * as T from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';

const [file, cmd, ...rest] = process.argv.slice(2);
if (!file || !cmd) { console.error('usage: fbx_split.mjs <file.fbx> list [filter] | out <dir> <names...>'); process.exit(2); }
const SCALE = Number(process.env.SCALE ?? 0.01);

// Node has no FileReader / document: GLTFExporter and FBXLoader only need these small stand-ins.
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:' + (b.type || 'application/octet-stream') + ';base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };
let palette = null;
if (process.env.TEXTURE) {
  const {default: sharp} = await import('sharp').catch(() => ({default: null}));
  if (!sharp) { console.error('TEXTURE needs: npm i sharp'); process.exit(2); }
  const {data, info} = await sharp(process.env.TEXTURE).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  palette = new T.DataTexture(new Uint8Array(data), info.width, info.height, T.RGBAFormat);
  palette.colorSpace = T.SRGBColorSpace; palette.flipY = true; palette.needsUpdate = true;
}
T.TextureLoader.prototype.load = () => new T.Texture();   // the FBX points at a texture on the author's disk

const buf = fs.readFileSync(file);
const root = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
root.updateMatrixWorld(true);
const meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
const tris = o => { let t = 0; o.traverse(m => { if (m.isMesh) t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return Math.round(t); };

if (cmd === 'list') {
  const f = rest[0] ?? '';
  for (const m of meshes.filter(m => m.name.includes(f))) {
    const s = new T.Box3().setFromObject(m).getSize(new T.Vector3()).multiplyScalar(SCALE);
    console.log(m.name.padEnd(34), [s.x, s.y, s.z].map(v => v.toFixed(2)).join(' x ').padEnd(24), String(tris(m)).padStart(7), 'tris');
  }
} else if (cmd === 'out') {
  const [dir, ...names] = rest; fs.mkdirSync(dir, {recursive: true});
  for (const n of names) {
    const hit = meshes.filter(m => m.name === n); const pick = hit.length ? hit : meshes.filter(m => m.name.startsWith(n)).slice(0, 1);
    if (!pick.length) { console.error('no object named', n); continue; }
    const src = pick[0];
    const geo = src.geometry.clone().applyMatrix4(src.matrixWorld);
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({color: palette ? 0xffffff : 0xcccccc, map: palette, roughness: .85, metalness: 0}));
    mesh.name = src.name; geo.scale(SCALE, SCALE, SCALE);
    geo.computeBoundingBox(); const b = geo.boundingBox;
    geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    const out = await new Promise((ok, no) => new GLTFExporter().parse(mesh, ok, no, {binary: true}));
    const p = path.join(dir, src.name + '.glb'); fs.writeFileSync(p, Buffer.from(out));
    const s = b.getSize(new T.Vector3()); console.log(p, (fs.statSync(p).size / 1024).toFixed(0) + ' KB', [s.x, s.y, s.z].map(v => v.toFixed(2)).join(' x '), 'm', tris(src), 'tris');
  }
}
