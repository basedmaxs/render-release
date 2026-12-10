// CHOREOGRAPHY "Kutukan Beringin Pak Darso": apa yang dilakukan tiap tokoh, frame demi frame (engine/action.ts, docs/staging.md bagian 6).
// Frame di sini LOKAL terhadap shot (0 = frame pertama shot). Posisi = meter tanah [x, z] di dunia (geo.ts).
import { actor, Track, XZ } from "./action";
import { TREE, SIGN, EXC, YARD, WELL1, SPRING, SLAB } from "./geo";

const T: XZ = [TREE.x, TREE.z - 1.2];                 // permukaan batang di sisi kamera
const EXCV: XZ = [EXC.x + 1.5, EXC.z - 2.2];          // ujung bucket keruk besi (tinggi di atas tanah)
const DARSO_AT: XZ = [-3.0, -5.2];                    // tempat Pak Darso menghadang di bawah lengan keruk besi
const WORK: XZ = [YARD.x - 7, TREE.z - 2];            // arah pandang pekerja: ke pohon
const mk = (name: string, p: XZ, scale: number, o: { face?: XZ | "cam"; expr?: any; dir?: XZ } = {}) => actor(name, p, { scale, ...o });

// ------------------------------------------------------------------ s1 (62 f): lereng bukit, alat berat menyala; seorang pekerja lewat jauh
const s1: Track[] = [
  mk("p2", [19.2, -3.2], 0.8, { dir: [1, 0] }).walk([21.2, -3.4], { speed: 1.3, carry: "bag" }).act("shrug", 20, { face: [8, -6], expr: "smug", shape: "jab", rate: 1.8 }),
];
// s3 (65 f): Pak Darso berjalan dari batang ke bawah lengan keruk besi lalu merentangkan tangan
const s3: Track[] = [
  mk("darso", [-1.8, -6.3], 0.82, { dir: [-1, 0.8] }).walk(DARSO_AT, { speed: 1.5, expr: "stern" }).act("handsUp", 33, { face: [EXC.x, EXC.z], expr: "stern", shape: "jab", rate: 1.6 }),
];
// s4 (68 f): bucket lalu wajah, air mata menetes (tongkat diangkat ke arah mesin, lalu menangis)
const s4: Track[] = [
  mk("darso", DARSO_AT, 0.82, { face: [EXC.x, EXC.z], expr: "pained" })
    .act("shrug", 26, { item: "cane", face: [EXC.x, EXC.z], expr: "pained", shape: "jab", rate: 2.0 })
    .act("shrug", 42, { item: "cane", face: [EXC.x, EXC.z], expr: "cry", shape: "pulse", rate: 1.6 }),
];
// s5 (66 f): anak menjulur ke batang, ibunya menariknya mundur ("dilarang menyentuh"), papan di kaki pohon
const s5: Track[] = [
  mk("dimas", [2.5, -5.6], 0.55, { dir: [-0.6, -1] }).walk([1.9, -6.4], { speed: 1.1 }).act("reach", 22, { face: T, expr: "grin", shape: "outback", rate: 1.2 }).act("shrug", 15, { face: [3.0, -5.6], expr: "nervous", shape: "jab", rate: 1.8 }),
  mk("wati", [4.2, -4.9], 0.78, { dir: [-1, -0.8] }).walk([3.2, -5.8], { speed: 1.1 }).act("reach", 18, { face: [1.9, -6.4], expr: "shock", shape: "jab", rate: 2 }).act("point", 15, { face: [SIGN.x, SIGN.z], expr: "stern", shape: "jab", rate: 1.6 }),
];
// s7 (66 f): pekerja mencibir di pagar proyek
const s7: Track[] = [
  mk("p1", [YARD.x - 1.6, YARD.z - 1.2], 0.82, { face: WORK, expr: "laugh" }).act("handsUp", 66, { face: WORK, expr: "laugh", shape: "pulse", rate: 2.4, hops: 2, hopH: 0.08 }),
  mk("p2", [YARD.x + 1.4, YARD.z - 1.5], 0.82, { face: WORK, expr: "smug_grin" }).act("handsUp", 30, { face: WORK, expr: "smug_grin", shape: "pulse", rate: 2.6 }).act("cross", 12, { face: WORK, expr: "smug", shape: "static" }).act("handsUp", 24, { face: WORK, expr: "laugh", shape: "pulse", rate: 2.6 }),
  mk("mandor", [YARD.x + 0.1, YARD.z - 0.4], 0.86, { face: WORK, expr: "smug" }).act("shrug", 36, { face: WORK, expr: "smug", shape: "pulse", rate: 1.8 }).act("point", 30, { face: WORK, expr: "scheme", shape: "jab", rate: 1.6 }),
];
// s8 (74 f): mandor menunjuk garis jalan di denah dan ke pohon, dua pekerja di belakangnya
const s8: Track[] = [
  mk("mandor", [YARD.x + 0.1, YARD.z - 0.4], 0.86, { face: WORK, expr: "squint" }).act("reach", 32, { item: "paper", face: WORK, expr: "squint", shape: "outback", rate: 1.4 }).act("point", 42, { item: "paper", face: WORK, expr: "smug", shape: "jab", rate: 1.7 }),
  mk("p1", [YARD.x - 1.9, YARD.z - 1.0], 0.82, { face: WORK, expr: "laugh" }).act("handsUp", 40, { face: WORK, expr: "laugh", shape: "pulse", rate: 2.2 }).act("shrug", 34, { face: WORK, expr: "smug_grin", shape: "pulse", rate: 2 }),
  mk("p2", [YARD.x + 2.0, YARD.z - 0.9], 0.82, { face: WORK, expr: "smug" }).act("cross", 14, { face: WORK, expr: "smug", shape: "static" }).act("shrug", 30, { face: WORK, expr: "smug", shape: "pulse", rate: 1.8 }).act("handsUp", 30, { face: WORK, expr: "smug_grin", shape: "pulse", rate: 2.2 }),
];
// s9 (68 f): reaksi Pak Darso, diam dan menatap para pekerja
const s9: Track[] = [
  mk("darso", [-1.8, -6.0], 0.82, { face: [YARD.x, YARD.z], expr: "pained" })
    .act("handsUp", 26, { face: [YARD.x, YARD.z], expr: "pained", shape: "pulse", rate: 1.2 })
    .act("shrug", 24, { face: [YARD.x, YARD.z], expr: "stern", shape: "pulse", rate: 1.0 })
    .act("reach", 22, { face: T, expr: "stern", shape: "outback", rate: 1.0 }),
];
// s12 (100 f): ibu dan anak berjalan dari tanah terik ke bawah teduh tajuk
const s12: Track[] = [
  mk("wati", [14.2, -3.2], 0.78, { dir: [-1, -0.4] }).walk([11.8, -4.2], { speed: 1.1, carry: "bag" }).act("handsUp", 30, { face: [14, -3], expr: "relief", shape: "jab", rate: 1.4 }),
  mk("dimas", [15.0, -2.4], 0.55, { dir: [-1, -0.4] }).walk([12.6, -3.3], { speed: 1.1 }).act("handsUp", 30, { face: [14, -3], expr: "relief_open", shape: "pulse", rate: 1.8, hops: 1, hopH: 0.06 }),
];
// s14 (128 f): ibu mengisi jerigen di kolam mata air (irisan tanah), dilihat dari samping
const BASIN: XZ = [SLAB.x + 12.7, SLAB.z + 3.0];
const s14: Track[] = [
  mk("wati", [SLAB.x + 9.7, SLAB.z + 3.0], 0.78, { face: BASIN, expr: "smile" })
    .act("reach", 40, { item: "box", face: BASIN, expr: "smile", shape: "jab", rate: 1.6 })
    .act("shrug", 36, { item: "box", face: BASIN, expr: "relief", shape: "pulse", rate: 1.8 })
    .act("reach", 52, { item: "box", face: BASIN, expr: "smile", shape: "jab", rate: 1.6 }),
];
// s15 (62 f): Pak Darso di bawah lengan keruk besi yang terangkat
const s15: Track[] = [
  mk("darso", DARSO_AT, 0.82, { face: [EXC.x, EXC.z], expr: "shock" }).act("handsUp", 28, { face: [EXC.x, EXC.z], expr: "shock", shape: "pulse", rate: 2.2 }).act("point", 34, { item: "cane", face: [EXC.x, EXC.z], expr: "pained", shape: "jab", rate: 1.6 }),
];
// s16 (120 f): sumur mengering: ibu menimba, timba naik kosong, anak melongok
const W1: XZ = [WELL1.x, WELL1.z];
const s16: Track[] = [
  mk("wati", [WELL1.x - 1.7, WELL1.z + 0.6], 0.78, { face: W1, expr: "neutral" })
    .act("reach", 40, { item: "box", face: W1, expr: "neutral", shape: "outback", rate: 1.2 }).act("handsUp", 34, { face: W1, expr: "shock", shape: "pulse", rate: 1.8 }).act("shrug", 46, { face: W1, expr: "pained", shape: "pulse", rate: 1.5 }),
  mk("dimas", [WELL1.x + 1.5, WELL1.z + 0.9], 0.55, { face: W1, expr: "nervous" })
    .act("point", 40, { face: W1, expr: "nervous", shape: "jab", rate: 1.6 }).act("handsUp", 40, { face: W1, expr: "shock", shape: "pulse", rate: 2.0, hops: 1, hopH: 0.06 }).act("shrug", 40, { face: W1, expr: "pained", shape: "pulse", rate: 1.6 }),
];
// s17 (68 f): sore, Pak Darso mengusap batang, pekerja melepas helm di belakang
const D8: XZ = [1.4, -6.0];
const s17: Track[] = [
  mk("darso", D8, 0.82, { face: T, expr: "relief" }).act("reach", 44, { face: T, expr: "relief", shape: "jab", rate: 1.1 }).act("handsUp", 24, { face: T, expr: "smile_closed", shape: "pulse", rate: 1.4 }),
  mk("p2", [4.2, -4.6], 0.82, { face: D8, expr: "relief" }).act("handsUp", 34, { face: D8, expr: "relief", shape: "pulse", rate: 1.4 }).act("shrug", 34, { face: D8, expr: "relief", shape: "pulse", rate: 1.2 }),
  mk("mandor", [5.2, -3.6], 0.86, { face: D8, expr: "relief" }).act("shrug", 34, { face: D8, expr: "relief", shape: "pulse", rate: 1.1 }).act("handsUp", 34, { face: D8, expr: "nervous", shape: "pulse", rate: 1.2 }),
];
// s18 (82 f): Pak Darso menatap tajuk
const s18: Track[] = [
  mk("darso", D8, 0.82, { face: T, expr: "smile_closed" }).act("reach", 40, { face: T, expr: "smile_closed", shape: "jab", rate: 1.1 }).act("handsUp", 42, { face: T, expr: "relief", shape: "pulse", rate: 1.2 }),
  mk("p2", [4.2, -4.6], 0.82, { face: D8, expr: "relief" }).act("shrug", 40, { face: D8, expr: "relief", shape: "pulse", rate: 1.2 }).act("handsUp", 42, { face: D8, expr: "relief", shape: "pulse", rate: 1.3 }),
];
// s19 (106 f): tarikan mundur, ibu dan anak berjalan menghampiri
const s19: Track[] = [
  mk("darso", D8, 0.82, { face: T, expr: "smile_closed" }).act("reach", 50, { face: T, expr: "smile_closed", shape: "jab", rate: 1.0 }).act("handsUp", 56, { face: T, expr: "relief", shape: "pulse", rate: 1.1 }),
  mk("wati", [6.4, -3.6], 0.78, { dir: [-1, -0.4] }).walk([2.6, -5.6], { speed: 1.0 }).act("handsUp", 20, { face: D8, expr: "smile", shape: "pulse", rate: 1.2 }),
  mk("dimas", [7.4, -3.0], 0.55, { dir: [-1, -0.4] }).walk([3.6, -5.0], { speed: 1.05 }).act("handsUp", 18, { face: D8, expr: "grin", shape: "pulse", rate: 1.6, hops: 1, hopH: 0.06 }),
];

export const SCENES: Record<string, Track[]> = { s1, s2: [], s3, s4, s5, s6: [], s7, s8, s9, s10: [], s11: [], s12, s13: [], s14, s15, s16, s17, s18, s19 };
export const sceneOfShot = (s: { id: number }) => `s${s.id}`;
export const ROLES = ["darso", "mandor", "p1", "p2", "wati", "dimas"] as const;
void EXCV; void SPRING;
