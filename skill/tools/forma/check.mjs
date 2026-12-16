// Style check for Forma props:  node tools/forma/check.mjs [propsDir|file.glb ...]   (default: <kit>/props)
// Reads each .glb (no three.js, no network) and tests it against the DIORAMA rules (docs/diorama.md "What makes it read as a diorama" + "Writing your own props"):
//   FAIL  = the prop will not match the world: fix the .forma and rebuild.   WARN = look at the 4-view PNG and decide.
//   FAIL  textures or images (colours are flat and painted, no photo texture) | metal > 0.05 (matte everything) | more than 60 meshes | no geometry | base not on the ground (min y beyond +-0.1 m)
//   WARN  a non-emissive material glossier than roughness 0.6 (engine/props.ts tidy() lifts it to 0.78 anyway) | more than 14 materials (chunky, few tones) | no saturated accent colour
//         (colour is pushed, never desaturated) | a dull mid-grey that is not stone | size under 0.2 m or over 20 m | more than 20000 triangles | emissive on a material that is not a lamp / lens / window / glass
//   Mistakes made while modelling (each one that got past this file once is a check now; add the next one here the moment it happens):
//   (a part listed twice in add(b, at=[...]) is merged by Forma, so a doubled part is harmless; a part at the WRONG absolute point shows up as FLOATING / GAP / BURIED)
//   FAIL  FLOATING: a group of parts that is not connected (boxes touching within 2 cm) to anything that stands on the ground, e.g. a cart bed with a gap above its wheels, a caster with no fork
//   WARN  GAP: an unconnected part hangs 2-30 cm directly above another (overlapping in plan), i.e. the post / fork / spacer between them is missing (the front caster 16 cm under the cart bed)
//   WARN  BURIED: a whole part below the ground (box() is centred on its move(); cyl(z0=0) sits on the ground)
// Exit code 1 when anything FAILs (build.mjs prints the report and keeps going).
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), kit = path.resolve(here, "../..");

const readGlb = (file) => {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB file");
  let off = 12, json = null, bin = null;
  while (off < b.length) { const len = b.readUInt32LE(off), type = b.readUInt32LE(off + 4), data = b.subarray(off + 8, off + 8 + len); if (type === 0x4e4f534a) json = JSON.parse(data.toString("utf8")); else if (type === 0x004e4942) bin = data; off += 8 + len + ((4 - (len % 4)) % 4); }
  return { json, bin };
};
// 4x4 column-major matrices
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const trs = (n) => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
};
const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const toSrgb = (c) => { c = Math.min(1, Math.max(0, c)); return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255); };
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return { h: 0, s: 0, l }; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, s, l }; };
const LAMP = /lens|lamp|light|window|glass|glow|flame|fire|neon|screen/i;

export const checkGlb = (file) => {
  const { json: J } = readGlb(file), fails = [], warns = [], info = [];
  const nodes = J.nodes || [], meshes = J.meshes || [], acc = J.accessors || [], mats = J.materials || [];
  let tris = 0, meshNodes = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], boxes = [];
  const walk = (i, parent) => {
    const n = nodes[i], m = mul(parent, trs(n));
    if (n.mesh !== undefined) {
      meshNodes++; const bmn = [1e9, 1e9, 1e9], bmx = [-1e9, -1e9, -1e9];
      for (const p of meshes[n.mesh].primitives) {
        const pa = acc[p.attributes.POSITION]; if (!pa || !pa.min || !pa.max) continue;
        for (let k = 0; k < 8; k++) { const q = apply(m, [k & 1 ? pa.max[0] : pa.min[0], k & 2 ? pa.max[1] : pa.min[1], k & 4 ? pa.max[2] : pa.min[2]]); for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], q[a]); mx[a] = Math.max(mx[a], q[a]); bmn[a] = Math.min(bmn[a], q[a]); bmx[a] = Math.max(bmx[a], q[a]); } }
        tris += (p.indices !== undefined ? acc[p.indices].count : pa.count) / 3;
      }
      const nm = n.name || meshes[n.mesh].name || mats[meshes[n.mesh].primitives[0]?.material]?.name || `mesh ${n.mesh}`;
      boxes.push({ nm, mn: bmn, mx: bmx, node: n, m });
    }
    for (const c of n.children || []) walk(c, m);
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const roots = (J.scenes?.[J.scene ?? 0]?.nodes) || nodes.map((_, i) => i).filter((i) => !nodes.some((n) => (n.children || []).includes(i)));
  for (const r of roots) walk(r, I);
  if (!meshNodes) { fails.push("no geometry in the file"); return { file, fails, warns, info }; }
  const size = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];   // glTF is Y-up: x width, y height, z depth
  info.push(`size ${size[0].toFixed(2)} x ${size[1].toFixed(2)} x ${size[2].toFixed(2)} m (w x h x d), ${Math.round(tris)} triangles, ${meshNodes} meshes, ${mats.length} materials`);
  if (J.textures?.length || J.images?.length) fails.push(`${(J.textures || []).length} texture(s) / ${(J.images || []).length} image(s): the diorama is flat painted colour, no textures`);
  if (meshNodes > 60) fails.push(`${meshNodes} meshes (keep a prop under about 60; merge repeated parts)`);
  if (Math.abs(mn[1]) > 0.1) fails.push(`base is at y = ${mn[1].toFixed(2)} m, not on the ground (write the .forma with its base on z = 0; putProp() puts y = 0 on the terrain)`);
  if (Math.max(...size) < 0.2 || Math.max(...size) > 20) warns.push(`largest side ${Math.max(...size).toFixed(2)} m: metres expected (a hand cart is ~2.4 m, a water tower ~12 m)`);
  if (tris > 20000) warns.push(`${Math.round(tris)} triangles: chunky simple shapes read better and render faster (under about 20000)`);
  if (mats.length > 14) warns.push(`${mats.length} materials: a diorama prop has few tones (one lighter, one darker per colour), merge near-identical ones`);
  let accent = 0; const metals = [];
  mats.forEach((m, i) => {
    const p = m.pbrMetallicRoughness || {}, bc = p.baseColorFactor || [1, 1, 1, 1], rgb = bc.slice(0, 3).map(toSrgb), hex = "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join(""), c = hsl(...rgb);
    const em = (m.emissiveFactor || [0, 0, 0]).some((v) => v > 0.05), nm = m.name || `material ${i}`, rough = p.roughnessFactor ?? 1, metal = p.metallicFactor ?? 1;
    if (metal > 0.05 && !/^(metal|steel|iron|brass|chrome)/i.test(nm)) metals.push(nm);   // v18.8: a material NAMED metal_* / steel_* / iron_* / brass_* / chrome_* may be shiny (props.ts tidy() keeps it)
    if (!em && rough < 0.6) warns.push(`"${nm}" roughness ${rough.toFixed(2)}: tidy() will flatten it to 0.78; a gloss is only for gold trim, wheels and lamp glass`);
    if (em && !LAMP.test(nm)) warns.push(`"${nm}" glows but is not named like a lamp / lens / window: only lamp glass should be emissive`);
    if (c.s >= 0.45 && c.l > 0.2 && c.l < 0.8) accent++;
    if (c.s < 0.12 && c.l > 0.25 && c.l < 0.75 && !/stone|base|concrete|gravel|rock|step/i.test(nm)) warns.push(`"${nm}" ${hex} is a dull grey: colour is pushed, pick a warm / saturated tone (palette: DIO in engine/diorama.ts)`);
  });
  if (metals.length) fails.push(`metallic > 0 on ${metals.map((x) => `"${x}"`).join(", ")}: painted parts are matte (metallic 0); real metal parts must be NAMED metal_* / steel_* / iron_* / brass_* / chrome_* in mat(...)`);
  if (mats.length && !accent) warns.push("no saturated accent colour (saturation >= .45): the world's colour is pushed, give the prop one red / blue / green / gold part");
  // ---- modelling mistakes (see the header) ----
  // FLOATING: join boxes that touch (2 cm slack); every joined group must contain a part that stands on the ground (min y <= 5 cm)
  const TOL = 0.02, GROUND = 0.05, par = boxes.map((_, i) => i), find = (a) => (par[a] === a ? a : (par[a] = find(par[a])));
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) if ([0, 1, 2].every((k) => boxes[a].mn[k] <= boxes[b].mx[k] + TOL && boxes[b].mn[k] <= boxes[a].mx[k] + TOL)) par[find(a)] = find(b);
  const groups = new Map(); boxes.forEach((b, i) => { const r = find(i); (groups.get(r) || groups.set(r, []).get(r)).push(b); });
  for (const g of groups.values()) {
    if (g.some((b) => b.mn[1] <= GROUND)) continue;
    const low = Math.min(...g.map((b) => b.mn[1])), names = [...new Set(g.map((b) => b.nm))];
    fails.push(`FLOATING: ${names.slice(0, 6).join(", ")}${names.length > 6 ? ` +${names.length - 6}` : ""} are not connected to anything that stands on the ground (lowest point ${low.toFixed(2)} m): add the frame / axle / fork / post that joins them, or move the part until it touches (gap > ${(TOL * 100).toFixed(0)} cm counts as not touching)`);
  }
  // GAP: two unconnected groups, one directly above the other with a small vertical gap (a caster under a bed with no fork between)
  const gid = boxes.map((_, i) => find(i)), ov = (a, b, k) => Math.min(a.mx[k], b.mx[k]) - Math.max(a.mn[k], b.mn[k]), seenGap = new Set();
  for (let a = 0; a < boxes.length; a++) for (let b = 0; b < boxes.length; b++) {
    if (gid[a] === gid[b]) continue; const lo = boxes[a], hi = boxes[b], gap = hi.mn[1] - lo.mx[1];
    if (gap > TOL && gap <= 0.3 && ov(lo, hi, 0) > 0.05 && ov(lo, hi, 2) > 0.05 && !seenGap.has(`${gid[a]}|${gid[b]}`)) { seenGap.add(`${gid[a]}|${gid[b]}`); warns.push(`GAP: "${hi.nm}" hangs ${(gap * 100).toFixed(0)} cm above "${lo.nm}" with nothing joining them: add the post / fork / axle / spacer that carries it, or close the gap`); }
  }
  // BURIED: a whole part under the ground
  for (const b of boxes) if (b.mx[1] < -0.02) warns.push(`BURIED: "${b.nm}" is entirely below the ground (top at y = ${b.mx[1].toFixed(2)} m): box() is centred on its move(), cyl(..., z0=0) sits on the ground`);
  return { file, fails, warns, info };
};

const args = process.argv.slice(2), files = [];
const targets = args.length ? args : [path.join(kit, "props")];
for (const t of targets) { if (fs.existsSync(t) && fs.statSync(t).isDirectory()) for (const f of fs.readdirSync(t).filter((x) => x.endsWith(".glb")).sort()) files.push(path.join(t, f)); else files.push(t); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const f of files) {
    let r; try { r = checkGlb(f); } catch (e) { console.log(`FAIL ${path.basename(f)}: ${e.message}`); bad++; continue; }
    console.log(`${r.fails.length ? "FAIL" : r.warns.length ? "WARN" : "OK  "} ${path.basename(f)}  ${r.info.join("; ")}`);
    for (const x of r.fails) console.log(`   FAIL ${x}`); for (const x of r.warns) console.log(`   WARN ${x}`);
    if (r.fails.length) bad++;
  }
  if (!files.length) console.log("no .glb files found");
  process.exit(bad ? 1 : 0);
}
