// Geografi dunia "Kutukan Beringin" (tanpa THREE, supaya choreo.ts dan story.ts bisa memakainya di node).
// Satuan meter. Bukit beringin di x = 0 (puncak z = -10), bukit gundul di x = -112, desa dan sumur di timur-selatan, irisan tanah jauh di (150, 90).
export type V3 = [number, number, number];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hill = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number) => {
  const d = Math.hypot((x - cx) / rx, (z - cz) / rz); return d >= 1 ? 0 : h * (0.5 + 0.5 * Math.cos(Math.PI * d)) ** 1.15;
};
/** gulungan kecil di tanah; nol tepat di x = -46 supaya dua potongan medan (rumput dan tanah kering) bertemu tanpa celah */
const roll = (x: number, z: number) => (Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) * 1.0 + Math.sin(x * 0.17) * Math.sin(z * 0.13) * 0.4) * Math.min(1, Math.abs(x + 46) / 14);
const base = (x: number, z: number) => hill(x, z, 0, -10, 46, 40, 13) + hill(x, z, -112, -14, 46, 38, 10) + hill(x, z, 170, -70, 60, 40, 10) + roll(x, z) * 0.6;
export const BENCH = { x: 0, z: 0, r0: 15, r1: 22 };   // teras rata tempat alat berat berdiri
const PY = base(-1, -1);
export const groundY = (x: number, z: number) => {
  const h = base(x, z), d = Math.hypot(x - BENCH.x, z - BENCH.z), k = 1 - smooth(BENCH.r0, BENCH.r1, d);
  return h * (1 - k) + PY * k;
};
// ---- tempat
export const TREE = { x: 0, z: -10 };
export const EXC = { x: -5.5, z: -1.5, yaw: Math.atan2(8.5, 5.5) };     // keruk besi menghadap pohon: +x lokal -> (5.5, -8.5)
export const DOZ = { x: 12, z: 1.5, yaw: Math.atan2(11.5, -12) };      // buldoser menghadap pohon
export const SIGN = { x: -1.4, z: -6.6 };                              // papan "JANGAN DITEBANG" di kaki pohon
export const YARD = { x: 36, z: -4 };                                  // pagar proyek
export const SPRING = { x: 47, z: 20 };                                // mata air desa
export const WELL1 = { x: 78, z: 36 }, WELL2 = { x: 92, z: 30 };
export const BARE = { x: -108, z: -8 };                                // bukit gundul
export const SLAB = { x: 150, z: 90 };                                 // irisan tanah (di bukit mini)
