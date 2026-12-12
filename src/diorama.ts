// DIORAMA kit (v18): everything a toy-like, hand-painted outdoor world needs, drawn or modelled in code (no GLB, no photo, no HDRI):
//   - painted textures: mown lawn (stripes + clover + tiny flowers), dirt, gravel ballast, planks, roof tiles, plaster
//   - terrain(): a heightfield mesh with world-space UVs, hill(): smooth bump for the height function, so stripes follow the slope
//   - Batch: merges any number of objects into one mesh per material (a whole forest = a handful of draw calls)
//   - natureKit(): chunky faceted trees, pines, bushes, flowers, tufts, rocks, mushrooms (the old Quaternius names "q_..." too, so old stories keep working)
//   - track(), locomotive(), tender(), wagon(), station(), ticketBooth(), picketFence(), lampPost(), flagPole(): the railway diorama props
// Look rules (docs/look.md "Diorama"): saturated flat colours, matte (roughness .85-.95), faceted low-poly canopies, thick simple shapes, a lighter and a darker
// tone of every colour instead of texture detail. The kit puts no words in the world: words reach the viewer through the voice and the captions.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, rng } from "./paint";
import { deriveMaps, RFLAG } from "./real";
import { metalOr, steel } from "./physics";   // v18.8 REALISM: polished steel / brass / lacquer for the railway props (#toy = the old matte metals)
import { inked } from "./ink";   // v20.1: buildings and props get thin ink lines in the default look (ink.ts, docs/outline.md)

// ---------------- palette ----------------
export const DIO = {
  grassA: "#5fbd3f", grassB: "#4fa836", leaf: ["#3f9a35", "#58b43c", "#2f8a3c", "#6bc443"], pine: ["#2c7a45", "#23693b", "#34884a"],
  bark: "#7a4e2c", dirt: "#9a6a43", gravel: "#a39a8c", stone: "#a9a39a", wood: "#b9814d", woodDark: "#7a4e2c",
  red: "#c8312b", green: "#1f6b43", navy: "#1d2f6f", cream: "#f5ecd2", gold: "#e9b83a", black: "#26242b", white: "#fbf8ef", sky: "#8ec5f2",
};

// ---------------- materials (cached) ----------------
const M = new Map<string, THREE.MeshStandardMaterial>();
/** matte painted material; flat = faceted shading (canopies, rocks) */
export const paint = (hex: string, rough = 0.88, o: { flat?: boolean; metal?: number; emissive?: string; ei?: number } = {}) => {
  const k = `${hex}|${rough}|${o.flat ? 1 : 0}|${o.metal ?? 0}|${o.emissive ?? ""}`;
  let m = M.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: o.metal ?? 0, flatShading: !!o.flat, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 1 }); M.set(k, m); }
  return m;
};

// ---------------- painted textures ----------------
// v18.4 RICH: every texture carries two scales of detail (a broad hand-painted variation + a fine layer that only shows close up): blades, clover, pebbles,
// grain, nails, moss, stains, cracks. Colours stay saturated and matte; the fine layer is low-contrast so it reads as richness, not noise at phone size.
const U = (r: () => number, a: number, b: number) => a + r() * (b - a);
const pickOf = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
/** mown lawn, 1024 px = 4 stripes. Map it with terrain({ tile: [4 * stripeWidth, depth] }). Flowers and clover are sparse and flat: they read at phone size, not as noise. */
export const lawnTex = (a = DIO.grassA, b = DIO.grassB) => ctex(`lawn|${a}|${b}`, 1024, 1024, (g, r) => {
  const S = 1024, bands = 4, bw = S / bands;
  for (let i = 0; i < bands; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * bw, 0, bw, S); }
  for (let i = 0; i < 30; i++) {                                        // broad soft hand-painted variation
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 70, 220), light = r() > 0.5, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, light ? "rgba(180,235,110,0.22)" : "rgba(30,110,50,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 9; i++) {                                         // dry, sun-bleached patches and darker damp ones
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 50, 130), dry = i % 3 !== 0, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, dry ? "rgba(214,206,92,0.20)" : "rgba(20,90,70,0.20)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineCap = "round";
  for (let i = 0; i < 1500; i++) {                                      // short blades
    const x = U(r, 0, S), y = U(r, 0, S), l = U(r, 6, 13), light = r() > 0.5;
    g.strokeStyle = light ? "rgba(190,240,120,0.45)" : "rgba(30,110,40,0.4)"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -3, 3), y - l); g.stroke();
  }
  for (let i = 0; i < 4200; i++) {                                      // fine blades: dark root, bright tip, three greens + a few dry straws
    const x = U(r, 0, S), y = U(r, 0, S), l = U(r, 4, 10), c = r(), lean = U(r, -2.5, 2.5);
    const tip = c < 0.12 ? "rgba(226,214,120,0.55)" : c < 0.5 ? "rgba(168,232,100,0.5)" : c < 0.8 ? "rgba(96,190,70,0.45)" : "rgba(24,100,56,0.5)";
    g.lineWidth = 1.3; g.strokeStyle = "rgba(20,80,40,0.35)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + lean * 0.4, y - l * 0.5); g.stroke();
    g.strokeStyle = tip; g.beginPath(); g.moveTo(x + lean * 0.4, y - l * 0.5); g.lineTo(x + lean, y - l); g.stroke();
  }
  for (let i = 0; i < 70; i++) {                                        // clover: three round leaves, lighter, with a pale mark
    const x = U(r, 8, S - 8), y = U(r, 8, S - 8), s = U(r, 3.5, 6), a0 = r() * 6.28;
    for (let k = 0; k < 3; k++) { const aa = a0 + k * 2.094; g.fillStyle = k === 1 ? "rgba(120,214,84,0.85)" : "rgba(92,196,70,0.85)"; g.beginPath(); g.arc(x + Math.cos(aa) * s, y + Math.sin(aa) * s, s, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x, y, s * 0.35, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) {                                        // tiny pebbles and soil specks with a lit top and a dark underside
    const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 2, 4.5); g.fillStyle = "rgba(60,40,24,0.45)"; g.beginPath(); g.ellipse(x + 1, y + 1.4, rx, rx * 0.7, 0, 0, 7); g.fill();
    g.fillStyle = pickOf(r, ["#b9b2a4", "#a69e8f", "#c8bfae", "#9d9484"]); g.beginPath(); g.ellipse(x, y, rx, rx * 0.7, 0, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 3;           // faint stripe edge
  for (let i = 1; i < bands; i++) { g.beginPath(); g.moveTo(i * bw, 0); g.lineTo(i * bw, S); g.stroke(); }
  g.lineWidth = 1.4;                                                     // mower passes: fine lines inside each stripe
  for (let i = 0; i < bands * 5; i++) { const x = i * (S / (bands * 5)) + 6; g.strokeStyle = i % 2 ? "rgba(255,255,230,0.05)" : "rgba(0,50,20,0.05)"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  const flower = (c: string, n: number, rad: number) => { for (let i = 0; i < n; i++) { const x = U(r, 6, S - 6), y = U(r, 6, S - 6); g.fillStyle = c; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(x, y, rad * 0.38, 0, 7); g.fill(); } };
  flower("#fffdf0", 26, 5); flower("#ffd23f", 16, 4.5); flower("#e8453c", 12, 5.5); flower("#f59ab8", 8, 4.5); flower("#a98be8", 8, 4.2);
});
/** patchwork of fields for far terrain (greens, wheat, ploughed brown, a few rows): map it with tile ~ [240, 240] */
export const fieldsTex = () => ctex("fields", 1024, 1024, (g, r) => {
  const cols = ["#6fbf45", "#5aae3b", "#8fcb4a", "#d9c04a", "#e8cf5c", "#b98a4e", "#7fb94a", "#4f9f3a"];
  g.fillStyle = "#62b33f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { const x = U(r, -60, 1024), y = U(r, -60, 1024), w = U(r, 90, 260), h = U(r, 70, 200); g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 3; for (let k = 0; k < 8; k++) { g.beginPath(); if (i % 2) { g.moveTo(x, y + (k + 0.5) * h / 8); g.lineTo(x + w, y + (k + 0.5) * h / 8); } else { g.moveTo(x + (k + 0.5) * w / 8, y); g.lineTo(x + (k + 0.5) * w / 8, y + h); } g.stroke(); } }
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(40,110,50,0.55)"; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 5, 12), 0, 7); g.fill(); }
});
/** packed earth for paths and the platform apron: ruts, pebbles with shadows, dried cracks, grass fringe on both long edges so the path melts into the lawn */
export const dirtTex = (base = DIO.dirt) => ctex(`dirt|${base}`, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) { const x = U(r, 0, 512), y = U(r, 0, 512), rad = U(r, 30, 90); g.fillStyle = r() > 0.5 ? "rgba(255,225,170,0.14)" : "rgba(80,40,20,0.14)"; g.beginPath(); g.ellipse(x, y, rad, rad * 0.6, r() * 3, 0, 7); g.fill(); }
  for (const cy of [150, 360]) {                                         // two wheel ruts along the path (x), darker and a little damp, with a lit ridge beside them
    const gr = g.createLinearGradient(0, cy - 40, 0, cy + 40); gr.addColorStop(0, "rgba(255,230,180,0)"); gr.addColorStop(0.3, "rgba(255,230,180,0.14)"); gr.addColorStop(0.5, "rgba(70,36,18,0.30)"); gr.addColorStop(0.7, "rgba(255,230,180,0.12)"); gr.addColorStop(1, "rgba(255,230,180,0)");
    g.fillStyle = gr; g.fillRect(0, cy - 40, 512, 80);
  }
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,235,200,0.5)" : "rgba(70,40,25,0.45)"; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 512), U(r, 1.5, 4), 0, 7); g.fill(); }
  for (let i = 0; i < 120; i++) {                                        // pebbles: dark underside, lit top, a bright fleck
    const x = U(r, 0, 512), y = U(r, 0, 512), rx = U(r, 3, 8), ry = rx * U(r, 0.6, 0.85);
    g.fillStyle = "rgba(50,28,16,0.5)"; g.beginPath(); g.ellipse(x + 1.5, y + 2, rx, ry, 0, 0, 7); g.fill();
    const c = new THREE.Color(pickOf(r, ["#b9a58a", "#a8957b", "#c9b79c", "#8f7d68", "#b0a08e"])); g.fillStyle = "#" + c.getHexString(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,240,0.35)"; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.3, 0, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(60,32,18,0.30)"; g.lineWidth = 1.6; g.lineCap = "round";   // dried cracks
  for (let i = 0; i < 14; i++) { let x = U(r, 0, 512), y = U(r, 60, 450); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += U(r, 8, 22); y += U(r, -10, 10); g.lineTo(x, y); } g.stroke(); }
  g.lineWidth = 2.2;                                                     // grass fringe on the long edges
  for (let i = 0; i < 520; i++) {
    const top = r() > 0.5, x = U(r, 0, 512), l = U(r, 6, 22), y0 = top ? 0 : 512, dir = top ? 1 : -1, c = r();
    g.strokeStyle = c < 0.4 ? "rgba(84,170,56,0.9)" : c < 0.75 ? "rgba(52,128,44,0.9)" : "rgba(150,210,92,0.85)";
    g.beginPath(); g.moveTo(x, y0 + dir * U(r, -2, 4)); g.lineTo(x + U(r, -4, 4), y0 + dir * l); g.stroke();
  }
});
/** crushed stone bed under the sleepers: stones of five colours, each with a lit rim and a dark underside, plus soot and a few weeds */
export const gravelTex = () => ctex("gravel", 512, 512, (g, r) => {
  g.fillStyle = "#6f675c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3400; i++) {
    const x = U(r, 0, 512), y = U(r, 0, 512), rx = U(r, 2.5, 7), ry = U(r, 2, 5.2), a = r() * 3, v = U(r, 0.6, 1.15), tint = pickOf(r, [[150, 142, 130], [158, 138, 120], [128, 134, 142], [170, 160, 140], [138, 126, 112]]);
    g.fillStyle = "rgba(30,26,22,0.55)"; g.beginPath(); g.ellipse(x + 1, y + 1.6, rx, ry, a, 0, 7); g.fill();
    g.fillStyle = `rgb(${Math.round(tint[0] * v)},${Math.round(tint[1] * v)},${Math.round(tint[2] * v)})`; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill();
    if (r() > 0.5) { g.fillStyle = "rgba(255,250,235,0.28)"; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.5, ry * 0.35, a, 0, 7); g.fill(); }
  }
  for (let i = 0; i < 12; i++) { const x = U(r, 0, 512), y = U(r, 0, 512), rad = U(r, 20, 50), gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(30,24,20,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.lineCap = "round"; g.lineWidth = 2;                                  // a few weeds pushing up between the stones
  for (let i = 0; i < 90; i++) { const x = U(r, 0, 512), y = U(r, 0, 512); g.strokeStyle = r() > 0.5 ? "rgba(96,176,64,0.85)" : "rgba(60,132,52,0.85)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -3, 3), y - U(r, 5, 11)); g.stroke(); }
});
/** painted planks (platform, hut walls, tender boards): colour per call. Grain streaks, knots, nail heads, darker worn ends and edges, a pale scuffed middle */
export const plankTex = (base = DIO.wood, gap = "#6a4224") => ctex(`plank|${base}|${gap}`, 512, 512, (g, r) => {
  const n = 8, h = 512 / n;
  for (let i = 0; i < n; i++) {
    const v = U(r, 0.9, 1.1), c = new THREE.Color(base).multiplyScalar(v); g.fillStyle = "#" + c.getHexString(); g.fillRect(0, i * h, 512, h);
    const gy = g.createLinearGradient(0, i * h, 0, i * h + h); gy.addColorStop(0, "rgba(40,20,8,0.16)"); gy.addColorStop(0.18, "rgba(255,230,190,0.0)"); gy.addColorStop(0.55, "rgba(255,235,200,0.10)"); gy.addColorStop(1, "rgba(40,20,8,0.18)"); g.fillStyle = gy; g.fillRect(0, i * h, 512, h);
    g.strokeStyle = "rgba(60,30,10,0.18)"; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) { const y = i * h + U(r, 6, h - 6); g.beginPath(); g.moveTo(U(r, 0, 100), y); g.bezierCurveTo(150, y + U(r, -3, 3), 300, y + U(r, -3, 3), U(r, 400, 512), y); g.stroke(); }
    g.lineWidth = 1;                                                     // fine grain
    for (let k = 0; k < 26; k++) { const y = i * h + U(r, 4, h - 4), x0 = U(r, 0, 300); g.strokeStyle = r() > 0.4 ? "rgba(70,36,14,0.20)" : "rgba(255,235,200,0.16)"; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + 60, y + U(r, -1.5, 1.5), x0 + 130, y + U(r, -1.5, 1.5), x0 + U(r, 140, 260), y + U(r, -1, 1)); g.stroke(); }
    if (r() > 0.35) { const kx = U(r, 40, 470), ky = i * h + U(r, 12, h - 12); for (let q = 3; q > 0; q--) { g.strokeStyle = `rgba(60,30,12,${0.18 + 0.1 * (3 - q)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(kx, ky, q * 4.5, q * 2.6, 0, 0, 7); g.stroke(); } g.fillStyle = "rgba(50,24,10,0.45)"; g.beginPath(); g.ellipse(kx, ky, 2.5, 1.6, 0, 0, 7); g.fill(); }
    for (const nx of [10, 502]) { g.fillStyle = "rgba(25,14,8,0.6)"; g.beginPath(); g.arc(nx, i * h + h * 0.3, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(nx, i * h + h * 0.7, 2.6, 0, 7); g.fill(); g.fillStyle = "rgba(255,240,210,0.35)"; g.beginPath(); g.arc(nx - 0.8, i * h + h * 0.3 - 0.8, 1, 0, 7); g.fill(); g.beginPath(); g.arc(nx - 0.8, i * h + h * 0.7 - 0.8, 1, 0, 7); g.fill(); }
    const sx = U(r, 0, 380), sw = U(r, 50, 130); g.fillStyle = "rgba(255,235,205,0.10)"; g.fillRect(sx, i * h + h * 0.3, sw, h * 0.4);          // scuffed, sun-bleached stretch
    g.fillStyle = gap; g.fillRect(0, i * h, 512, 4);
  }
});
/** terracotta / slate tiles in rows: a lit top edge and a shaded bottom on every tile, uneven colour, moss in the joints, chips and soot streaks */
export const tileTex = (base: string, dark: string) => ctex(`tile|${base}|${dark}`, 512, 512, (g, r) => {
  g.fillStyle = dark; g.fillRect(0, 0, 512, 512);
  const rows = 8, h = 512 / rows, w = 64;
  for (let y = 0; y < rows; y++) for (let x = -1; x < 9; x++) {
    const c = new THREE.Color(base).multiplyScalar(U(r, 0.88, 1.12)); const tx = x * w + (y % 2 ? w / 2 : 0) + 2, ty = y * h + 2;
    g.fillStyle = "#" + c.getHexString(); g.beginPath(); g.roundRect(tx, ty, w - 4, h - 4, 10); g.fill();
    const gr = g.createLinearGradient(0, ty, 0, ty + h - 4); gr.addColorStop(0, "rgba(255,240,210,0.20)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(30,10,4,0.28)"); g.fillStyle = gr; g.beginPath(); g.roundRect(tx, ty, w - 4, h - 4, 10); g.fill();
    if (r() < 0.16) { g.fillStyle = r() > 0.5 ? "rgba(96,150,70,0.55)" : "rgba(210,200,130,0.35)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(tx + U(r, 6, w - 10), ty + U(r, h * 0.55, h - 8), U(r, 1.5, 4), 0, 7); g.fill(); } }   // moss / lichen
    if (r() < 0.1) { g.fillStyle = "rgba(50,24,14,0.45)"; g.beginPath(); g.moveTo(tx + w - 4, ty + h - 4); g.lineTo(tx + w - 16, ty + h - 4); g.lineTo(tx + w - 4, ty + h - 18); g.fill(); }                  // a chipped corner
  }
  g.lineCap = "round"; g.strokeStyle = "rgba(30,20,20,0.12)"; g.lineWidth = 5;
  for (let i = 0; i < 7; i++) { const x = U(r, 0, 512), y = U(r, 0, 300); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -6, 6), y + U(r, 90, 210)); g.stroke(); }                                         // soot / rain streaks
});
/** flat painted plaster with a soft vertical gradient (brick red, cream, mint ...): rain streaks, hairline cracks, damp at the foot, a patched square */
export const plasterTex = (base: string) => ctex(`plaster|${base}`, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,40,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.beginPath(); g.arc(U(r, 0, 256), U(r, 0, 256), U(r, 3, 12), 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const x = U(r, 0, 256), y = U(r, 0, 80), l = U(r, 60, 170), sg = g.createLinearGradient(0, y, 0, y + l); sg.addColorStop(0, "rgba(40,30,50,0.10)"); sg.addColorStop(1, "rgba(40,30,50,0)"); g.fillStyle = sg; g.fillRect(x, y, U(r, 3, 9), l); }   // rain streaks
  const dg = g.createLinearGradient(0, 190, 0, 256); dg.addColorStop(0, "rgba(40,30,20,0)"); dg.addColorStop(1, "rgba(40,30,20,0.18)"); g.fillStyle = dg; g.fillRect(0, 190, 256, 66);   // damp at the foot
  g.strokeStyle = "rgba(50,34,34,0.28)"; g.lineWidth = 1; g.lineCap = "round";
  for (let i = 0; i < 4; i++) { let x = U(r, 10, 240), y = U(r, 10, 130); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += U(r, -8, 8); y += U(r, 6, 16); g.lineTo(x, y); } g.stroke(); }                 // hairline cracks
  const px = U(r, 20, 190), py = U(r, 30, 150), c = new THREE.Color(base).multiplyScalar(1.07); g.fillStyle = "#" + c.getHexString(); g.fillRect(px, py, 38, 26); g.strokeStyle = "rgba(60,40,40,0.18)"; g.strokeRect(px, py, 38, 26);   // a patched square
});
/** material from a painted texture, with a derived relief (real.ts deriveMaps): tiles on a roof, planks on a platform */
export const texMat = (t: THREE.Texture, rx: number, ry: number, o: { rough?: number; bump?: number } = {}) => {
  const c = t.clone(); c.repeat.set(rx, ry); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ map: c, roughness: o.rough ?? 0.9, metalness: 0 });
  m.normalMap = deriveMaps(c, { bump: o.bump ?? 1.4 }).normalMap; m.normalScale.set(0.6, 0.6);
  return m;
};

// ---------------- terrain ----------------
/** smooth bump for the height function: height h at (cx, cz), half-widths rx / rz (a soft cosine hill, exactly 0 outside) */
export const hill = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number) => {
  const d = Math.hypot((x - cx) / rx, (z - cz) / rz); return d >= 1 ? 0 : h * (0.5 + 0.5 * Math.cos(Math.PI * d)) ** 1.15;
};
export type TerrainOpts = { x0: number; x1: number; z0: number; z1: number; cell?: number; h: (x: number, z: number) => number; tile?: [number, number]; mat?: THREE.Material };
/** heightfield mesh. UV = world metres / tile, so a stripe is the same width everywhere and runs along the slope. Receives and casts shadows. */
export function terrain(o: TerrainOpts) {
  const c = o.cell ?? 2, nx = Math.max(2, Math.round((o.x1 - o.x0) / c)), nz = Math.max(2, Math.round((o.z1 - o.z0) / c));
  const g = new THREE.PlaneGeometry(o.x1 - o.x0, o.z1 - o.z0, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute, t = o.tile ?? [12, 8];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (o.x0 + o.x1) / 2, z = p.getZ(i) + (o.z0 + o.z1) / 2;
    p.setXYZ(i, x, o.h(x, z), z); uv.setXY(i, x / t[0], z / t[1]);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, o.mat ?? Object.assign(new THREE.MeshStandardMaterial({ map: lawnTex(), roughness: 0.95 }), { userData: { rich: "ground" } }));
  m.receiveShadow = true; m.castShadow = true; return m;
}
export const slopeNormal = (h: (x: number, z: number) => number, x: number, z: number, e = 0.5) => new THREE.Vector3(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize();

// ---------------- batching ----------------
/** collect objects (any number of meshes) and build ONE merged mesh per material: use for forests, fences, sleepers, flowers */
export class Batch {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  cast = true;
  add(obj: THREE.Object3D, at: THREE.Matrix4 = new THREE.Matrix4()) {
    obj.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert();
    obj.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed();
      for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(at, new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)));
      const mat = m.material as THREE.Material, l = this.by.get(mat) ?? []; l.push(g); this.by.set(mat, l);
    });
  }
  addGeo(g: THREE.BufferGeometry, mat: THREE.Material, at: THREE.Matrix4 = new THREE.Matrix4()) {
    let c = g.clone(); if (c.index) c = c.toNonIndexed();
    for (const k of Object.keys(c.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") c.deleteAttribute(k);
    c.applyMatrix4(at); const l = this.by.get(mat) ?? []; l.push(c); this.by.set(mat, l);
  }
  build(parent: THREE.Object3D, o: { cast?: boolean; receive?: boolean } = {}) {
    for (const [mat, list] of this.by) {
      const g = mergeGeometries(list, false); if (!g) continue;
      const m = new THREE.Mesh(g, mat); m.castShadow = o.cast ?? this.cast; m.receiveShadow = o.receive ?? true; m.frustumCulled = true; parent.add(m);
    }
    this.by.clear();
  }
}
export const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(s, s, s));

// ---------------- procedural nature ----------------
const hash3 = (x: number, y: number, z: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.19) * 43758.5453; return v - Math.floor(v); };
/** faceted blob: icosahedron (detail 1) with the same jitter on shared corners, so there are no cracks */
export const blobGeo = (r: number, seed: number, jit = 0.14, sy = 1) => {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (hash3(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50), seed) - 0.5) * 2 * jit;
    p.setXYZ(i, x * k, y * k * sy, z * k);
  }
  g.computeVertexNormals(); return g;
};
const put = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; return o; };
/** broad-leaf tree: short trunk + 3-5 faceted canopy blobs; height h, base on y = 0 */
export function roundTree(seed: number, h = 6, leaf?: string) {
  const r = rng(seed * 97 + 3), grp = new THREE.Group(), col = leaf ?? DIO.leaf[Math.floor(r() * DIO.leaf.length)];
  grp.add(put(new THREE.CylinderGeometry(h * 0.045, h * 0.07, h * 0.46, 6), paint(DIO.bark, 0.95), 0, h * 0.23, 0));
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r(), d = i === 0 ? 0 : h * U(r, 0.1, 0.2), rr = h * U(r, 0.2, 0.28), y = h * (0.58 + (i === 0 ? 0.12 : U(r, -0.06, 0.1)));
    const c = new THREE.Color(col).offsetHSL(U(r, -0.015, 0.015), 0, U(r, -0.05, 0.06));
    grp.add(put(blobGeo(rr, seed + i, 0.16, 0.92), paint("#" + c.getHexString(), 0.9, { flat: true }), Math.cos(a) * d, y, Math.sin(a) * d));
  }
  return grp;
}
/** pine: stacked faceted cones */
export function pineTree(seed: number, h = 7) {
  const r = rng(seed * 53 + 9), grp = new THREE.Group(), col = DIO.pine[Math.floor(r() * DIO.pine.length)];
  grp.add(put(new THREE.CylinderGeometry(h * 0.03, h * 0.05, h * 0.3, 6), paint(DIO.bark, 0.95), 0, h * 0.15, 0));
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers, rad = h * (0.26 - t * 0.17), ch = h * 0.32, c = new THREE.Color(col).offsetHSL(0, 0, t * 0.05 - 0.02);
    grp.add(put(new THREE.ConeGeometry(rad, ch, 7), paint("#" + c.getHexString(), 0.9, { flat: true }), 0, h * (0.22 + t * 0.55) + ch / 2, 0, 1, 1, 1, r() * 3));
  }
  return grp;
}
export function bush(seed: number, h = 1.2, flowers?: string) {
  const r = rng(seed * 31 + 5), grp = new THREE.Group(), col = DIO.leaf[Math.floor(r() * DIO.leaf.length)];
  for (let i = 0; i < 3; i++) grp.add(put(blobGeo(h * U(r, 0.34, 0.46), seed + i, 0.18, 0.8), paint(col, 0.9, { flat: true }), (i - 1) * h * 0.38, h * 0.3, U(r, -0.1, 0.1) * h));
  if (flowers) for (let i = 0; i < 9; i++) grp.add(put(new THREE.SphereGeometry(h * 0.06, 6, 5), paint(flowers, 0.8), U(r, -0.6, 0.6) * h, h * U(r, 0.3, 0.7), U(r, -0.3, 0.4) * h));
  return grp;
}
export function flowerGroup(seed: number, col = "#e8453c", n = 4, h = 0.5) {
  const r = rng(seed * 17 + 1), grp = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = U(r, -0.18, 0.18) * h, z = U(r, -0.18, 0.18) * h, hh = h * U(r, 0.7, 1.1);
    grp.add(put(new THREE.CylinderGeometry(h * 0.012, h * 0.012, hh, 4), paint("#3b8a34", 0.9), x, hh / 2, z));
    grp.add(put(new THREE.SphereGeometry(h * 0.075, 7, 5), paint(col, 0.7), x, hh, z, 1, 0.7, 1));
    grp.add(put(new THREE.SphereGeometry(h * 0.03, 5, 4), paint("#ffd23f", 0.7), x, hh + h * 0.03, z));
  }
  return grp;
}
export function tuft(seed: number, h = 0.5, col = "#4fb03a") {
  const r = rng(seed * 13 + 7), grp = new THREE.Group();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + r(), l = h * U(r, 0.6, 1.1), c = new THREE.ConeGeometry(h * 0.07, l, 3); c.translate(0, l / 2, 0); const m = put(c, paint(col, 0.9), Math.cos(a) * h * 0.1, 0, Math.sin(a) * h * 0.1); m.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); grp.add(m); }
  return grp;
}
export function rock(seed: number, h = 1, col = DIO.stone) {
  const r = rng(seed * 41 + 11), grp = new THREE.Group(), g = blobGeo(h * 0.6, seed, 0.28, 0.7);
  grp.add(put(g, paint(col, 0.95, { flat: true }), 0, h * 0.28, 0, U(r, 0.9, 1.3), 1, U(r, 0.8, 1.2), r() * 3)); return grp;
}
export function mushroom(seed: number, h = 0.3, col = "#d6342b") {
  const grp = new THREE.Group();
  grp.add(put(new THREE.CylinderGeometry(h * 0.1, h * 0.14, h * 0.6, 7), paint("#f6ecd6", 0.8), 0, h * 0.3, 0));
  grp.add(put(new THREE.SphereGeometry(h * 0.34, 9, 6, 0, 6.283, 0, 1.6), paint(col, 0.7), 0, h * 0.58, 0));
  for (let i = 0; i < 5; i++) { const a = i * 1.26; grp.add(put(new THREE.SphereGeometry(h * 0.045, 5, 4), paint("#fffaf0", 0.7), Math.cos(a) * h * 0.18, h * (0.74 + (i % 2) * 0.03), Math.sin(a) * h * 0.18)); }
  return grp;
}
/** the nature objects by name; also under the old Quaternius names ("q_CommonTree_1" ...) so stories and examples written for the old kit still find trees */
export function natureKit(): Record<string, THREE.Object3D> {
  const k: Record<string, THREE.Object3D> = {};
  for (let i = 1; i <= 5; i++) { k[`tree_${i}`] = roundTree(i, 6); k[`q_CommonTree_${i}`] = k[`tree_${i}`]; k[`pine_${i}`] = pineTree(i, 7); k[`q_Pine_${i}`] = k[`pine_${i}`]; }
  k.q_TwistedTree_5 = roundTree(21, 6, "#6fbf4a"); k.q_DeadTree_1 = (() => { const g = new THREE.Group(); g.add(put(new THREE.CylinderGeometry(0.1, 0.22, 4, 5), paint("#6a5646"), 0, 2, 0)); g.add(put(new THREE.CylinderGeometry(0.04, 0.09, 2, 4), paint("#6a5646"), 0.7, 3.2, 0).rotateZ(-0.9)); return g; })();
  k.bush = bush(1); k.q_Bush_Common = k.bush; k.bush_flowers = bush(2, 1.2, "#f4d24a"); k.q_Bush_Common_Flowers = k.bush_flowers;
  const cols = ["#e8453c", "#ffd23f", "#f59ab8", "#fffdf0"];
  [["Flower_3_Group", 3], ["Flower_4_Group", 4]].forEach(([n, c], i) => { k[`q_${n}`] = flowerGroup(i + 3, cols[i % 4], c as number); });
  k.q_Flower_4_Single = flowerGroup(7, cols[1], 1); k.q_Flower_3_Single = flowerGroup(8, cols[2], 1);
  for (const [i, n] of ["Grass_Common_Tall", "Grass_Wispy_Tall", "Grass_Common_Short", "Grass_Wispy_Short", "Fern_1", "Clover_1", "Plant_1", "Plant_7_Big"].entries()) k[`q_${n}`] = tuft(i + 1, n.includes("Short") ? 0.35 : 0.6, i % 2 ? "#5cc040" : "#43a33a");
  for (let i = 1; i <= 3; i++) k[`q_Rock_Medium_${i}`] = rock(i, 1);
  for (const [i, n] of ["Pebble_Round_1", "Pebble_Round_3", "Pebble_Square_2", "Pebble_Square_5", "RockPath_Round_Small_1", "RockPath_Round_Small_2", "RockPath_Round_Wide", "RockPath_Square_Small_1", "RockPath_Square_Wide"].entries()) k[`q_${n}`] = rock(30 + i, 0.4, "#b9b2a4");
  k.q_Mushroom_Common = mushroom(1); k.q_Mushroom_Laetiporus = mushroom(2, 0.3, "#f0a030"); k.mushroom = k.q_Mushroom_Common;
  return k;
}
/** story-layer hook: `export const loadKit = () => Promise.resolve(natureKit())` in world.ts */
export const loadNatureKit = () => Promise.resolve(natureKit());

// ---------------- railway ----------------
export const GAUGE = 2.0;
/** straight track along x at depth z: gravel bed, sleepers every 0.9 m, two rails. yAt(x) follows the ground. */
export function track(b: Batch, x0: number, x1: number, z: number, yAt: (x: number) => number = () => 0) {
  const step = 2, bed = new THREE.MeshStandardMaterial({ map: gravelTex(), roughness: 1 }); bed.userData.rich = "ground";
  const sleeperM = paint("#6b4a30", 0.95), railM = paint("#9aa1ab", 0.5, { metal: 0.6 });
  for (let x = x0; x < x1; x += step) {
    const xm = x + step / 2, ya = yAt(x), yb = yAt(x + step), yM = (ya + yb) / 2, len = Math.hypot(step, yb - ya), ang = Math.atan2(yb - ya, step);
    const bg = new THREE.BoxGeometry(len + 0.02, 0.14, 3.7), m = new THREE.Matrix4().compose(new THREE.Vector3(xm, yM + 0.07, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang), new THREE.Vector3(1, 1, 1));
    b.addGeo(bg, bed, m);
    const rq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang), one = new THREE.Vector3(1, 1, 1);
    for (const sz of [-1, 1]) {
      if (!RFLAG.steel) { b.addGeo(new THREE.BoxGeometry(len + 0.02, 0.2, 0.16), railM, new THREE.Matrix4().compose(new THREE.Vector3(xm, yM + 0.34, z + sz * GAUGE / 2), rq, one)); continue; }
      // v18.8: a real rail section: bright worn head (the wheels polish it), thin rusty web, wide rusty foot (see docs/realism.md)
      const rz = z + sz * GAUGE / 2, at3 = (dy: number) => new THREE.Matrix4().compose(new THREE.Vector3(xm, yM + dy, rz), rq, one);
      b.addGeo(new THREE.BoxGeometry(len + 0.02, 0.08, 0.16), steel("rail"), at3(0.40));
      b.addGeo(new THREE.BoxGeometry(len + 0.02, 0.08, 0.07), steel("railFoot"), at3(0.32));
      b.addGeo(new THREE.BoxGeometry(len + 0.02, 0.04, 0.26), steel("railFoot"), at3(0.26));
    }
    for (let s = 0; s < 2; s++) { const sx = x + 0.45 + s * 0.9; b.addGeo(new THREE.BoxGeometry(0.34, 0.16, 2.9), sleeperM, new THREE.Matrix4().makeTranslation(sx, yAt(sx) + 0.22, z)); }
  }
}
const wheel = (r: number, rim: string, hub: string, spokes = 8) => {
  const g = new THREE.Group();
  const tire = put(new THREE.CylinderGeometry(r, r, 0.22, 28), metalOr(paint(rim, 0.5, { metal: 0.2 }), "tire")); tire.rotation.x = Math.PI / 2; g.add(tire);
  const face = put(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.27, 28), metalOr(paint(DIO.black, 0.7), "iron")); face.rotation.x = Math.PI / 2; g.add(face);
  for (let i = 0; i < spokes; i++) { const s = put(new THREE.BoxGeometry(r * 1.62, 0.08, 0.3), RFLAG.steel ? paint(rim, 0.34) : paint(rim, 0.5)); s.rotation.z = (i / spokes) * Math.PI; g.add(s); }
  const h = put(new THREE.CylinderGeometry(r * 0.22, r * 0.22, 0.34, 14), metalOr(paint(hub, 0.4, { metal: 0.5 }), "brass", hub)); h.rotation.x = Math.PI / 2; g.add(h);
  g.userData.spin = r;   // world.ts turns every object with userData.spin by distance / r
  return g;
};
export type LocoOpts = { body?: string; trim?: string; rim?: string; roof?: string };
/** chunky toy steam locomotive. +x = front, y = 0 at the rail head, centred on the middle driver. ~7 m long, 4.5 m to the top of the chimney. Wheels sit on rails at z = +-1 (GAUGE). */
export function locomotive(o: LocoOpts = {}) {
  const body = o.body ?? DIO.green, trim = o.trim ?? DIO.gold, rim = o.rim ?? DIO.red, roof = o.roof ?? "#2d2a33", g = new THREE.Group();
  const Y = 0.44;   // top of the rail
  g.add(put(new THREE.BoxGeometry(6.6, 0.4, 2.5), metalOr(paint(DIO.black, 0.7), "iron"), 0.3, Y + 0.95, 0));                                 // frame
  const boiler = put(new THREE.CylinderGeometry(0.98, 0.98, 4.1, 40), metalOr(paint(body, 0.55), "lacquer", body), 1.3, Y + 2.35, 0); boiler.rotation.z = Math.PI / 2; g.add(boiler);
  for (const bx of [-0.2, 0.9, 2.0]) { const band = put(new THREE.CylinderGeometry(1.01, 1.01, 0.12, 40), metalOr(paint(trim, 0.4, { metal: 0.3 }), "brass", trim), bx + 0.3, Y + 2.35, 0); band.rotation.z = Math.PI / 2; g.add(band); }
  const sb = put(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 40), metalOr(paint(DIO.black, 0.6), "iron"), 3.4, Y + 2.35, 0); sb.rotation.z = Math.PI / 2; g.add(sb);
  const door = put(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 32), metalOr(paint("#3a3842", 0.5), "iron", "#3a3842"), 3.68, Y + 2.35, 0); door.rotation.z = Math.PI / 2; g.add(door);
  const lamp = put(new THREE.SphereGeometry(0.28, 12, 8), paint("#fff3c0", 0.3, { emissive: "#ffe9a0", ei: 0.9 }), 3.62, Y + 3.2, 0); g.add(lamp);
  g.add(put(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 16), metalOr(paint(DIO.black, 0.6), "iron"), 3.0, Y + 3.7, 0));                          // chimney
  g.add(put(new THREE.CylinderGeometry(0.42, 0.22, 0.4, 16), metalOr(paint(DIO.black, 0.6), "iron"), 3.0, Y + 4.3, 0));
  g.add(put(new THREE.SphereGeometry(0.5, 20, 14, 0, 6.283, 0, 1.6), metalOr(paint(trim, 0.35, { metal: 0.5 }), "brass", trim), 1.2, Y + 3.3, 0));        // dome
  g.add(put(new THREE.SphereGeometry(0.34, 16, 10, 0, 6.283, 0, 1.6), metalOr(paint(DIO.red, 0.4), "lacquer", DIO.red), 2.1, Y + 3.3, 0));                    // steam dome 2
  const cab = put(new THREE.BoxGeometry(2.4, 2.7, 2.7), metalOr(paint(body, 0.55), "lacquer", body), -2.0, Y + 2.3, 0); g.add(cab);
  g.add(put(new THREE.BoxGeometry(2.9, 0.2, 3.1), paint(roof, 0.8), -2.0, Y + 3.75, 0));
  g.add(put(new THREE.BoxGeometry(2.45, 0.14, 2.75), metalOr(paint(trim, 0.4), "brass", trim), -2.0, Y + 1.2, 0));
  for (const sz of [-1, 1]) { const w = put(new THREE.BoxGeometry(1.0, 1.0, 0.06), paint("#ffe6a6", 0.3, { emissive: "#ffcf70", ei: 0.25 }), -2.0, Y + 2.7, sz * 1.37); g.add(w); const f = put(new THREE.BoxGeometry(1.14, 1.14, 0.05), paint("#f5ecd2", 0.6), -2.0, Y + 2.7, sz * 1.36); g.add(f); w.position.z += sz * 0.02; }
  const cow = put(new THREE.BoxGeometry(1.2, 0.8, 2.3), metalOr(paint(DIO.black, 0.7), "iron"), 3.9, Y + 0.6, 0); cow.rotation.z = -0.5; g.add(cow);
  for (const [wx, wr] of [[-1.8, 0.78], [-0.2, 0.78], [1.4, 0.78], [3.1, 0.45]] as const) for (const sz of [-1, 1]) { const w = wheel(wr, rim, trim); w.position.set(wx, Y + wr - 0.04 + 0.04, sz * (GAUGE / 2 + 0.1)); g.add(w); }
  const rod = put(new THREE.BoxGeometry(3.4, 0.14, 0.12), metalOr(paint("#b7bcc4", 0.4, { metal: 0.7 }), "rod"), -0.2, Y + 0.85, 1.28); g.add(rod); g.add(rod.clone().translateZ(-2.56));
  g.userData.top = Y + 4.5; return inked(g);
}
export type TenderOpts = { body?: string; trim?: string; rim?: string };
/** coal tender: box with coal heap, wheels. Front (towards the loco) = +x, ~4 m long. */
export function tender(o: TenderOpts = {}) {
  const body = o.body ?? DIO.green, trim = o.trim ?? DIO.gold, rim = o.rim ?? DIO.red, g = new THREE.Group(), Y = 0.44;
  g.add(put(new THREE.BoxGeometry(4.2, 0.4, 2.5), metalOr(paint(DIO.black, 0.7), "iron"), 0, Y + 0.95, 0));
  g.add(put(new THREE.BoxGeometry(4.0, 1.5, 2.6), metalOr(paint(body, 0.55), "lacquer", body), 0, Y + 1.9, 0));
  g.add(put(new THREE.BoxGeometry(4.1, 0.12, 2.7), metalOr(paint(trim, 0.4, { metal: 0.3 }), "brass", trim), 0, Y + 2.7, 0));
  const coal = put(blobGeo(1.5, 5, 0.22, 0.45), paint("#2a2830", 0.95, { flat: true }), 0, Y + 2.85, 0, 1.2, 1, 0.82); g.add(coal);
  for (const wx of [-1.3, 1.3]) for (const sz of [-1, 1]) { const w = wheel(0.62, rim, trim, 6); w.position.set(wx, Y + 0.62, sz * (GAUGE / 2 + 0.1)); g.add(w); }
  return inked(g);
}
/** open coal / goods wagon */
export function wagon(o: { body?: string; load?: string } = {}) {
  const g = new THREE.Group(), Y = 0.44, body = o.body ?? DIO.red;
  g.add(put(new THREE.BoxGeometry(4.2, 0.35, 2.5), metalOr(paint(DIO.black, 0.7), "iron"), 0, Y + 0.95, 0));
  g.add(put(new THREE.BoxGeometry(4.0, 1.2, 2.5), RFLAG.steel ? paint(body, 0.42) : paint(body, 0.6), 0, Y + 1.8, 0));
  if (o.load) g.add(put(blobGeo(1.4, 9, 0.2, 0.4), paint(o.load, 0.9, { flat: true }), 0, Y + 2.5, 0, 1.2, 1, 0.8));
  for (const wx of [-1.3, 1.3]) for (const sz of [-1, 1]) { const w = wheel(0.6, DIO.black, DIO.gold, 6); w.position.set(wx, Y + 0.6, sz * (GAUGE / 2 + 0.1)); g.add(w); }
  return inked(g);
}
const gable = (w: number, d: number, rise: number, over = 0.4, mat: THREE.Material) => {
  const g = new THREE.Group(), len = Math.hypot(w / 2 + over, rise), ang = Math.atan2(rise, w / 2 + over);
  for (const s of [-1, 1]) { const p = put(new THREE.BoxGeometry(len, 0.16, d + over * 1.5), mat, s * (w / 4 + over / 2) * 0.98, rise / 2, 0); p.rotation.z = -s * ang; g.add(p); }
  return g;
};
export type StationOpts = { w?: number; d?: number; h?: number; wall?: string; roof?: string; trim?: string };
/** small station: plaster walls, tiled gable roof, door + windows, a clock, a platform in front (+z). Origin: front of the platform at ground level. */
export function station(o: StationOpts = {}) {
  const W = o.w ?? 10, D = o.d ?? 4.4, H = o.h ?? 3.4, wall = o.wall ?? "#e8a64a", roofC = o.roof ?? "#b8402e", trim = o.trim ?? DIO.cream, g = new THREE.Group();
  g.add(put(new THREE.BoxGeometry(W + 3, 0.5, D + 3.2), texMat(plankTex("#c79a63"), (W + 3) / 3, (D + 3.2) / 3), 0, 0.25, 0));          // platform
  g.add(put(new THREE.BoxGeometry(W + 3, 0.02, 0.35), paint("#fff3a0", 0.6), 0, 0.51, (D + 3.2) / 2 - 0.3));                                 // edge stripe
  const wm = new THREE.MeshStandardMaterial({ map: plasterTex(wall), roughness: 0.95 });
  const body = put(new THREE.BoxGeometry(W, H, D), wm, 0, 0.5 + H / 2, -0.6); g.add(body);
  g.add(put(new THREE.BoxGeometry(W + 0.2, 0.25, D + 0.2), paint(trim, 0.6), 0, 0.62, -0.6));                                                  // plinth
  const roof = gable(D + 1.2, W + 0.8, 1.9, 0.5, texMat(tileTex(roofC, "#7a2a1e"), 6, 3)); roof.rotation.y = Math.PI / 2; roof.position.set(0, 0.5 + H, -0.6); g.add(roof);
  g.add(put(new THREE.BoxGeometry(0.8, 1.6, 0.8), paint("#8a3a2a", 0.9), W * 0.3, 0.5 + H + 1.6, -1.4)); g.add(put(new THREE.BoxGeometry(1.0, 0.18, 1.0), paint("#6a2a1c", 0.9), W * 0.3, 0.5 + H + 2.45, -1.4));
  const fz = -0.6 + D / 2 + 0.03;
  g.add(put(new THREE.BoxGeometry(1.5, 2.1, 0.06), paint("#2f5d8a", 0.7), 0, 0.5 + 1.05, fz));   // door 2.1 m
  for (const sx of [-3.4, -1.9, 1.9, 3.4]) { g.add(put(new THREE.BoxGeometry(1.2, 1.3, 0.06), paint(trim, 0.6), sx, 0.5 + 1.75, fz)); g.add(put(new THREE.BoxGeometry(0.98, 1.08, 0.07), paint("#8fc7ea", 0.25, { emissive: "#6fb0e0", ei: 0.18 }), sx, 0.5 + 1.75, fz + 0.01)); g.add(put(new THREE.BoxGeometry(0.05, 1.08, 0.08), paint(trim, 0.6), sx, 0.5 + 1.75, fz + 0.02)); }
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), faceMat(clockFace(), 0.5)); clock.position.set(W * 0.3, 0.5 + H - 0.5, fz + 0.03); g.add(clock);
  return inked(g);
}
const clockFace = () => { const key = "clock", c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = "#1d2f6f"; g.lineWidth = 14; g.stroke();
  g.lineCap = "round"; g.strokeStyle = "#1d2f6f"; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.stroke(); }
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 150); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; void key; return t; };
/** ticket booth: little hut with a striped awning, a window with a counter. Origin at the ground, front toward +z. */
export function ticketBooth(o: { wall?: string; roof?: string; awning?: [string, string]; trim?: string } = {}) {
  const g = new THREE.Group(), wall = o.wall ?? "#2a8a6a", trim = o.trim ?? DIO.cream;
  g.add(put(new THREE.BoxGeometry(2.6, 2.4, 1.9), new THREE.MeshStandardMaterial({ map: plasterTex(wall), roughness: 0.9 }), 0, 1.2, 0));
  g.add(put(new THREE.BoxGeometry(2.9, 0.18, 2.2), paint(o.roof ?? "#b8402e", 0.8), 0, 2.5, 0));
  g.add(put(new THREE.BoxGeometry(1.5, 0.9, 0.06), paint("#8fc7ea", 0.25, { emissive: "#6fb0e0", ei: 0.2 }), 0, 1.45, 0.97)); g.add(put(new THREE.BoxGeometry(1.7, 0.1, 0.4), paint(trim, 0.6), 0, 0.95, 1.1));
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), faceMat(stripeTex(o.awning ?? ["#d6342b", "#fffaf0"]))); aw.position.set(0, 2.05, 1.3); aw.rotation.x = -0.55; aw.castShadow = true; g.add(aw);
  return inked(g);
}
/** white picket fence along x at z: posts + two rails, merged into the batch */
export function picketFence(b: Batch, x0: number, x1: number, z: number, yAt: (x: number) => number = () => 0, col = "#fbf8ef") {
  const m = paint(col, 0.8);
  for (let x = x0; x <= x1; x += 0.55) { const y = yAt(x); b.addGeo(new THREE.BoxGeometry(0.12, 1.0, 0.06), m, new THREE.Matrix4().makeTranslation(x, y + 0.5, z)); b.addGeo(new THREE.ConeGeometry(0.085, 0.14, 4), m, new THREE.Matrix4().makeTranslation(x, y + 1.06, z)); }
  for (let x = x0; x < x1; x += 2) { const xm = Math.min(x + 2, x1), ya = yAt(x), yb = yAt(xm), len = xm - x, ang = Math.atan2(yb - ya, len); for (const h of [0.3, 0.72]) b.addGeo(new THREE.BoxGeometry(len, 0.08, 0.05), m, new THREE.Matrix4().compose(new THREE.Vector3((x + xm) / 2, (ya + yb) / 2 + h, z - 0.05), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang), new THREE.Vector3(1, 1, 1))); }
}
export function lampPost(h = 3.2) {
  const g = new THREE.Group();
  g.add(put(new THREE.CylinderGeometry(0.06, 0.09, h, 12), metalOr(paint(DIO.black, 0.6), "iron"), 0, h / 2, 0)); g.add(put(new THREE.SphereGeometry(0.24, 12, 8), paint("#fff3c0", 0.3, { emissive: "#ffe19a", ei: 0.8 }), 0, h + 0.1, 0)); g.add(put(new THREE.ConeGeometry(0.34, 0.24, 12), metalOr(paint(DIO.black, 0.6), "iron"), 0, h + 0.4, 0));
  return inked(g);
}
export function flagPole(col = DIO.red, h = 6) {
  const g = new THREE.Group();
  g.add(put(new THREE.CylinderGeometry(0.05, 0.07, h, 8), paint("#e9e2cf", 0.7), 0, h / 2, 0));
  const f = put(new THREE.PlaneGeometry(1.5, 0.9, 6, 2), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide }), 0.75, h - 0.5, 0);
  const p = (f.geometry as THREE.PlaneGeometry).attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3) * 0.1 * (p.getX(i) + 0.75)); (f.geometry as THREE.PlaneGeometry).computeVertexNormals(); g.add(f);
  g.add(put(new THREE.SphereGeometry(0.1, 12, 8), metalOr(paint(DIO.gold, 0.4, { metal: 0.4 }), "brass", DIO.gold), 0, h + 0.05, 0));
  return g;
}

// ---------------- painted faces and bunting (no text) ----------------
/** a painted face keeps its colour in side sun and shade (emissive copy of its own map) */
const faceMat = (tex: THREE.Texture, glow = 0.75) => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glow, roughness: 0.95, metalness: 0 });
/** vertical awning stripes */
const stripeTex = (cols: [string, string]) => {
  const c = document.createElement("canvas"); c.width = 700; c.height = 180; const g = c.getContext("2d")!, n = 18, sw = c.width / n;
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % 2]; g.fillRect(i * sw, 0, sw + 1, c.height); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};
const buntMesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
export type BuntingOpts = { colors?: string[]; flag?: number; gap?: number; sag?: number };
/** triangle flags on a sagging string from a to b (catenary-ish). One merged mesh with vertex colours + the string. */
export function bunting(a: THREE.Vector3, b: THREE.Vector3, o: BuntingOpts = {}) {
  const cols = (o.colors ?? ["#e63946", "#ffd23f", "#2a9d8f", "#3a86ff"]).map((c) => new THREE.Color(c)), fs = o.flag ?? 0.3, gap = o.gap ?? fs * 1.25;
  const len = a.distanceTo(b), n = Math.max(2, Math.floor(len / gap)), sag = o.sag ?? len * 0.07;
  const at = (u: number) => new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u), 0));
  const pos: number[] = [], col: number[] = [], pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) pts.push(at(i / 40));
  const side = new THREE.Vector3().subVectors(b, a).setY(0).normalize(), fwd = new THREE.Vector3().crossVectors(side, new THREE.Vector3(0, 1, 0)).normalize();
  for (let i = 0; i < n; i++) {
    const u0 = (i + 0.5) / n, p = at(u0), q = at(Math.min(1, u0 + (fs * 0.5) / len)), p0 = at(Math.max(0, u0 - (fs * 0.5) / len));
    const c = cols[i % cols.length];
    for (const v of [p0, q, p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0)).addScaledVector(fwd, 0.0)]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    for (const v of [q, p0, p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0))]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }   // back face
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const flags = buntMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), true);
  const string = buntMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 4), new THREE.MeshStandardMaterial({ color: "#3b3228", roughness: 1 }), false);
  const grp = new THREE.Group(); grp.add(flags, string); return grp;
}
