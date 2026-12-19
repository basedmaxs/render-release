// THE SIX PLACES of "Sinta dan lidi ibu", built from THREE primitives, painted PBR sets and the kit's nature pieces (no files).
//   laneSet     village lane along the garden fence (bamboo fence, banana clumps, the back of the house)
//   gardenSet   the vanilla garden: two rows of vines on living posts, the HERO flower (opens, wilts, is pollinated in the macro insert)
//   gateSet     school gate with pillars, a roadside stall, trees
//   marketSet   spice stall: sacks, baskets, scales, hanging pods, a board with the word VANILI
//   forestSet   a humid forest in Veracruz, a step pyramid far away, an orchid and a native bee
//   kitchenSet  a restaurant kitchen, the jar of vanilla whose pods leave one by one
// Everything that moves is a pure function of the frame (tick(t) with f = t * 30), so frame-parallel render stays valid.
import * as THREE from "three";
import { pbr } from "./pbr";
import { Batch, paint, blobGeo, roundTree, bush, tuft, DIO } from "./diorama";
import { rng } from "./paint";
import { signBoard, plate } from "./labels";
import type { SetTick } from "./sets";
import type { ColorRig } from "./rich";

export type P3 = [number, number, number];
const FPS = 30;
export const HERO: P3 = [0.35, 1.3, -4.85];
const TAU = Math.PI * 2;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };
const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => put(mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, ry);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 10) => put(mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m), x, y, z);
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

/** ground + a ring of far hills (three layers, never empty) */
export function land(root: THREE.Group, at: P3, ground: THREE.Material, seed: number, hillColor: string, size = 260) {
  const g = new THREE.Group(); g.position.set(...at); root.add(g);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), ground); plane.receiveShadow = true; g.add(plane);
  const r = rng(seed), m = paint(hillColor, 1);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + r() * 0.2, d = 120 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m); c.scale.set(w, h, w * 0.8); c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d); g.add(c); }
  return g;
}

// ------------------------------------------------------------------------------------------------------------ the vanilla flower
/** the bloom of the hero flower at the ABSOLUTE frame f: open 0 (bud) .. 1, wilt 0 .. 1 (noon). */
export const bloomAt = (f: number) => {
  if (f < 1000) return { open: 1, wilt: 0 };                       // the lane / first garden: the pale flower Ibu pokes at dawn
  if (f < 1060) return { open: 0, wilt: 0 };                       // after the bee: a bud
  if (f < 1202) return { open: sm((f - 1060) / 55), wilt: 0 };     // opens at dawn
  if (f < 1262) return { open: 1, wilt: sm((f - 1202) / 52) };     // wilts at noon
  return { open: 1, wilt: 0 };                                     // "before noon": Ibu is in time
};
export type Flower = { group: THREE.Group; set: (open: number, wilt: number) => void; flap: THREE.Group; column: THREE.Mesh };
export function flower(s = 1): Flower {
  const group = new THREE.Group();
  const petalM = new THREE.MeshStandardMaterial({ color: "#ecea9c", roughness: 0.65, side: THREE.DoubleSide });
  const lipM = new THREE.MeshStandardMaterial({ color: "#f6efb4", roughness: 0.6, side: THREE.DoubleSide });
  const petals: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const pv = new THREE.Group(); pv.rotation.order = "ZYX"; pv.rotation.z = (i / 5) * TAU;
    const p = mesh(new THREE.SphereGeometry(1, 10, 6), petalM, true, false); p.scale.set(0.014 * s, 0.05 * s, 0.0035 * s); p.position.set(0, 0.05 * s, 0); pv.add(p); group.add(pv); petals.push(pv);
  }
  const lip = mesh(new THREE.CylinderGeometry(0.024 * s, 0.009 * s, 0.055 * s, 12, 1, true).rotateX(Math.PI / 2), lipM, true, false); lip.position.z = 0.028 * s; group.add(lip);
  const throat = mesh(new THREE.CircleGeometry(0.011 * s, 10), paint("#e8b830", 0.6), false, false); throat.position.z = 0.012 * s; group.add(throat);
  const column = mesh(new THREE.CylinderGeometry(0.0055 * s, 0.0055 * s, 0.05 * s, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f6f2d0", roughness: 0.6 }), true, false); column.position.z = 0.028 * s; group.add(column);
  const flap = new THREE.Group(); flap.position.set(0, 0.0045 * s, 0.054 * s);    // the thin flap (rostellum) over the stigma: hinged at its lower edge
  const fl = mesh(new THREE.BoxGeometry(0.014 * s, 0.0035 * s, 0.014 * s), new THREE.MeshStandardMaterial({ color: "#fffbe2", roughness: 0.5 }), false, false); fl.position.set(0, 0.0015 * s, 0.007 * s); flap.add(fl); group.add(flap);
  const set = (open: number, wilt: number) => {
    const th = wilt > 0 ? lerp(0.2, -1.35, Math.pow(wilt, 0.7)) : lerp(1.35, 0.2, open);
    for (const pv of petals) pv.rotation.x = th;
    petalM.color.set(wilt > 0 ? new THREE.Color("#ecea9c").lerp(new THREE.Color("#7a4f22"), Math.pow(wilt, 0.55)) : "#ecea9c");
    lipM.color.set(wilt > 0 ? new THREE.Color("#f6efb4").lerp(new THREE.Color("#8a5a2a"), Math.pow(wilt, 0.55)) : "#f6efb4");
    group.scale.setScalar(wilt > 0 ? lerp(1, 0.82, wilt) : lerp(0.55, 1, open));
    group.rotation.x = wilt > 0 ? lerp(0, 0.7, wilt) : 0;
  };
  set(1, 0); return { group, set, flap, column };
}

// ------------------------------------------------------------------------------------------------------------ small kit
function vineRow(g: THREE.Group, z: number, x0: number, x1: number, seed: number, density: number, clear?: P3) {
  const r = rng(seed), B = new Batch(), post = paint("#7a5a3a", 0.9), rope = paint("#4a3a2a", 0.9), lA = paint("#2f7a3c", 0.7), lB = paint("#3f9a45", 0.7), stem = paint("#4f7a3a", 0.8), bud = paint("#efe9a8", 0.7);
  const leaf = new THREE.SphereGeometry(1, 6, 4), cylG = new THREE.CylinderGeometry(1, 1, 1, 6);
  for (let x = x0; x <= x1 + 0.01; x += 1.5) B.addGeo(cylG, post, M4(x, 0.95, z, 0, 0, 0, 0.06, 1.9, 0.06));
  for (const y of [1.0, 1.62]) B.addGeo(cylG, rope, M4((x0 + x1) / 2, y, z, 0, 0, Math.PI / 2, 0.012, x1 - x0, 0.012));
  const n = Math.round((x1 - x0) * 26 * density);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = 0.75 + r() * 1.15;
    if (clear && Math.hypot(x - clear[0], y - clear[1]) < 0.3 && z < clear[2]) continue;
    B.addGeo(leaf, r() < 0.5 ? lA : lB, M4(x, y, z + (r() - 0.5) * 0.28, (r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 1.2, 0.1 + r() * 0.06, 0.028, 0.06 + r() * 0.03));
    if (r() < 0.12) B.addGeo(cylG, stem, M4(x, y - 0.15, z, 0, 0, 0, 0.006, 0.3, 0.006));      // a hanging shoot
    if (r() < 0.04) B.addGeo(new THREE.SphereGeometry(1, 6, 5), bud, M4(x, y - 0.05, z + 0.12, 0, 0, 0, 0.022, 0.03, 0.022));   // a far-away pale bud
  }
  B.build(g);
}
function banana(seed: number, h = 3.4) {
  const r = rng(seed), g = new THREE.Group(), trunk = paint("#8aa05a", 0.9), leafM = new THREE.MeshStandardMaterial({ color: "#4fa83c", roughness: 0.75, side: THREE.DoubleSide });
  g.add(cyl(0.16, 0.2, h * 0.8, trunk, 0, h * 0.4, 0, 8));
  for (let i = 0; i < 7; i++) { const l = mesh(new THREE.BoxGeometry(0.7, 0.02, 2.6), leafM, true, false); const a = (i / 7) * TAU + r(); l.position.set(Math.sin(a) * 1.0, h * 0.8 + 0.2, Math.cos(a) * 1.0); l.rotation.set(0.5 + r() * 0.2, a, 0); g.add(l); }
  return g;
}
function bambooFence(g: THREE.Group, z: number, x0: number, x1: number) {
  const B = new Batch(), m = paint("#b9a060", 0.9), cylG = new THREE.CylinderGeometry(1, 1, 1, 6);
  for (let x = x0; x <= x1; x += 0.22) B.addGeo(cylG, m, M4(x, 0.62, z, 0, 0, (x * 7) % 0.04, 0.022, 1.24 + ((x * 13) % 0.2), 0.022));
  for (const y of [0.35, 0.95]) B.addGeo(cylG, paint("#8a7040", 0.9), M4((x0 + x1) / 2, y, z + 0.04, 0, 0, Math.PI / 2, 0.025, x1 - x0, 0.025));
  B.build(g);
}
const house = (g: THREE.Group, z: number) => {
  g.add(box(26, 3.2, 0.4, pbr("planks", { tile: 1.6, tint: "#c9a77a", normal: 1.0 }), 0, 1.6, z));
  const roof = mesh(new THREE.BoxGeometry(27, 0.25, 6), pbr("roof_tiles", { tile: 2, tint: "#b5603a", keep: 0.6 })); roof.position.set(0, 3.75, z - 1.8); roof.rotation.x = 0.5; g.add(roof);
  g.add(box(1.0, 2.1, 0.12, paint("#6a4a2a", 0.85), -3.5, 1.05, z + 0.25)); g.add(box(1.6, 1.0, 0.1, paint("#9ec4d8", 0.3), 3.8, 1.8, z + 0.24));
};

// ------------------------------------------------------------------------------------------------------------ 1. lane
export function laneSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  void rig; const g = land(root, at, pbr("dirt", { tile: 3, tint: "#b79d78", normal: 1.0 }), 11, "#5f8a4f");
  const verge = mesh(new THREE.PlaneGeometry(260, 7).rotateX(-Math.PI / 2), pbr("grass", { tile: 3, tint: "#a9c878", normal: 0.8 }), false, true); verge.position.set(0, 0.015, -3.5); g.add(verge);   // the garden side
  const lane = mesh(new THREE.PlaneGeometry(260, 4.6).rotateX(-Math.PI / 2), pbr("sand", { tile: 2.6, tint: "#cdb48a", normal: 0.9 }), false, true); lane.position.set(0, 0.02, 3.0); g.add(lane);
  bambooFence(g, -0.5, -14, 14);
  vineRow(g, -4.5, -12, 12, 5, 0.8); vineRow(g, -7.0, -12, 12, 6, 0.9);
  house(g, -12);
  for (const [x, z, s] of [[-8, -9, 1], [7, -9.5, 1.1], [11, 0.3, 0.9], [-11, 1.0, 1.0]] as const) { const b = banana(Math.round(x + 40), 3.2 * s); b.position.set(x, 0, z); g.add(b); }
  for (let i = 0; i < 6; i++) { const t = roundTree(i + 3, 8 + (i % 3)); t.position.set(-30 + i * 12, 0, -30 - (i % 2) * 8); g.add(t); }
  const gr = rng(9); for (let i = 0; i < 40; i++) { const tf = tuft(i + 1, 0.4); tf.position.set((gr() - 0.5) * 24, 0, 5.4 + gr() * 3); g.add(tf); }
  return { tick: () => undefined };
}

// ------------------------------------------------------------------------------------------------------------ 2. garden
export function gardenSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  void rig; const g = land(root, at, pbr("dirt", { tile: 2.6, tint: "#8f7352", normal: 1.1 }), 23, "#4f7f45");
  const mulch = mesh(new THREE.PlaneGeometry(26, 2.4).rotateX(-Math.PI / 2), pbr("dirt", { tile: 1.4, tint: "#6e5638", normal: 1.2 }), false, true); mulch.position.set(0, 0.012, -3.5); g.add(mulch);
  vineRow(g, -5.2, -7, 7, 31, 1.0, HERO); vineRow(g, -1.7, -7, 7, 41, 0.7); vineRow(g, -8.4, -7, 7, 51, 0.9); vineRow(g, 1.2, -7, 7, 61, 0.7);
  house(g, -13);
  for (let i = 0; i < 6; i++) { const t = roundTree(i + 11, 9 + (i % 3)); t.position.set(-26 + i * 11, 0, -26 - (i % 2) * 7); g.add(t); }
  // the hero flower hangs on a short stem in front of the back row; a few clusters of the same flower along the row (always open, far away)
  const hero = flower(1); hero.group.position.set(...HERO); g.add(hero.group);
  g.add(cyl(0.004, 0.004, 0.36, paint("#5f8a3a", 0.8), HERO[0], HERO[1] + 0.05, HERO[2] - 0.17, 5).rotateX(Math.PI / 2));
  const clusters: Flower[] = [];
  for (const [x, y, z] of [[-1.2, 1.45, -5.0], [1.7, 1.2, -5.05], [-2.6, 1.3, -5.0], [3.1, 1.5, -5.0], [-0.5, 0.95, -1.6]] as const) { const fl = flower(0.8); fl.group.position.set(x, y, z + 0.12); fl.group.rotation.y = (x * 0.3); g.add(fl.group); clusters.push(fl); }
  // the macro insert (leg garden4): the lidi, the pollen
  const lidiM = mesh(new THREE.CylinderGeometry(0.0028, 0.0016, 1, 8), paint("#d8c27a", 0.6), false, false); const stick = new THREE.Group(); stick.add(lidiM); g.add(stick);
  const pollen = mesh(new THREE.SphereGeometry(0.0055, 8, 6), new THREE.MeshStandardMaterial({ color: "#ffd23a", emissive: "#ffb000", emissiveIntensity: 0.5, roughness: 0.5 }), false, false); g.add(pollen);
  const A = new THREE.Vector3(HERO[0], HERO[1] + 0.026, HERO[2] + 0.034), ST = new THREE.Vector3(HERO[0], HERO[1] + 0.0055, HERO[2] + 0.046);   // the anther (pollen) and the stigma under the flap
  const H = new THREE.Vector3(HERO[0] + 1.1, HERO[1] - 0.25, HERO[2] + 1.5);                                                                          // where the lidi comes from: off-frame, Ibu's hand
  const tipAt = (f: number) => {
    const rest = new THREE.Vector3(HERO[0] + 0.38, HERO[1] - 0.08, HERO[2] + 0.42), flapP = new THREE.Vector3(HERO[0] + 0.012, HERO[1] + 0.004, HERO[2] + 0.07);
    const lift = flapP.clone().add(new THREE.Vector3(0, 0.03, 0.01)), pick = A.clone().add(new THREE.Vector3(0.004, 0.004, 0.014)), back = rest.clone().lerp(A, 0.35);
    if (f < 1311) return rest.clone();
    if (f < 1340) return rest.clone().lerp(flapP, sm((f - 1311) / 29));
    if (f < 1375) return flapP.clone().lerp(lift, sm((f - 1340) / 35));
    if (f < 1397) return lift.clone().lerp(pick, sm((f - 1375) / 22));
    if (f < 1437) return pick.clone().lerp(ST.clone().add(new THREE.Vector3(0.002, 0.003, 0.012)), sm((f - 1397) / 40));
    if (f < 1476) return ST.clone().add(new THREE.Vector3(0.002, 0.003, 0.012)).lerp(back, sm((f - 1445) / 31));
    return back;
  };
  const flapAt = (f: number) => (f < 1340 ? 0 : f < 1375 ? sm((f - 1340) / 35) * 1.15 : f < 1437 ? 1.15 : f < 1456 ? 1.15 * (1 - sm((f - 1437) / 19)) : 0);
  return {
    tick: (t) => {
      const f = t * FPS, b = bloomAt(f); hero.set(b.open, b.wilt);
      for (const c of clusters) c.set(1, 0);
      const mac = f >= 1262 && f < 1476; stick.visible = mac; pollen.visible = mac && f < 1456;
      hero.flap.rotation.x = -flapAt(f);
      if (mac) {
        const tip = tipAt(f), dir = tip.clone().sub(H), len = dir.length() + 0.12;
        stick.position.copy(H).addScaledVector(dir.clone().normalize(), len / 2); stick.scale.set(1, len, 1); stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        const carry = f >= 1397 ? sm((f - 1397) / 40) : 0; pollen.position.copy(A).lerp(ST, carry); if (f >= 1397) pollen.position.lerp(tip, 0.0);
        (hero.column.material as THREE.MeshStandardMaterial).emissive.set(f >= 1456 ? "#7dff9a" : "#000000"); (hero.column.material as THREE.MeshStandardMaterial).emissiveIntensity = f >= 1456 ? 0.35 * sm((f - 1456) / 10) : 0;
      }
    },
  };
}

// ------------------------------------------------------------------------------------------------------------ 3. school gate
export function gateSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  void rig; const g = land(root, at, pbr("cobble", { tile: 2.4, tint: "#d9ccb4", normal: 1.0 }), 17, "#5f8a4f");
  const wall = pbr("plaster", { tile: 2, tint: "#f3ecd8", keep: 0.8 }), red = paint("#c4303a", 0.7), iron = paint("#2e3038", 0.5, { metal: 0.5 });
  g.add(box(12, 1.7, 0.3, wall, -7.6, 0.85, -1.2)); g.add(box(12, 1.7, 0.3, wall, 9.6, 0.85, -1.2));            // the wall on both sides of the gate
  for (const x of [-1.5, 3.5]) { g.add(box(0.7, 2.7, 0.7, wall, x, 1.35, -1.2)); g.add(box(0.85, 0.2, 0.85, red, x, 2.8, -1.2)); g.add(box(0.76, 0.35, 0.76, red, x, 0.18, -1.2)); }
  g.add(box(4.6, 0.3, 0.5, red, 1.0, 2.75, -1.2));                                                             // a lintel over the gate
  for (const x of [-1.15, 0.05, 1.25, 2.45, 3.15]) g.add(box(0.05, 1.5, 0.05, iron, x, 0.8, -1.0));             // the open gate: bars
  const pl = plate("SDN 1", { w: 1.5, h: 0.5, style: { bg: "#f4f0e0", fg: "#c4303a", trim: "#c4303a" } }); pl.position.set(1.0, 2.75, -0.93); g.add(pl);
  g.add(box(26, 5, 0.3, wall, 1, 4.2, -9));                                                                   // the school building behind
  g.add(box(26, 0.4, 3, paint("#b5603a", 0.9), 1, 6.9, -9));
  for (let i = 0; i < 6; i++) g.add(box(1.5, 1.4, 0.1, paint("#9ec4d8", 0.3), -8 + i * 3.6, 3.2, -8.8));
  // a roadside stall (warung) on the left, trees on the right
  const wr = new THREE.Group(); wr.position.set(-9.5, 0, 3.2); g.add(wr);
  wr.add(box(2.4, 1.0, 1.0, pbr("planks", { tile: 1.2, tint: "#a9824f" }), 0, 0.5, 0)); wr.add(box(2.8, 0.1, 1.5, paint("#3b6aa8", 0.8), 0, 2.3, 0)); for (const sx of [-1.3, 1.3]) wr.add(box(0.08, 2.3, 0.08, paint("#6a4a2a", 0.9), sx, 1.15, 0.6));
  for (let i = 0; i < 5; i++) wr.add(cyl(0.12, 0.12, 0.3, paint(["#d9443a", "#f2c230", "#3b7fd6", "#4fb03a", "#f08a2c"][i], 0.6), -0.9 + i * 0.45, 1.15, 0.1, 8));
  for (const [x, z, h] of [[8, 4.5, 8], [12, 1.0, 9], [-14, -3, 8], [14, -4, 10]] as const) { const t = roundTree(Math.round(x + 7), h); t.position.set(x, 0, z); g.add(t); }
  return { tick: () => undefined };
}

// ------------------------------------------------------------------------------------------------------------ 4. spice market
export function marketSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  void rig; const g = land(root, at, pbr("cobble", { tile: 2.2, tint: "#cdbd9f", normal: 1.1 }), 29, "#6a8a5a");
  const wood = pbr("planks", { tile: 1.0, tint: "#d9ad78", normal: 0.8 });
  g.add(box(2.9, 0.1, 1.0, wood, 0, 0.85, -0.2));                                                             // the counter top
  for (const sx of [-1.35, 1.35]) g.add(box(0.12, 0.85, 0.9, wood, sx, 0.42, -0.2)); g.add(box(2.7, 0.7, 0.06, wood, 0, 0.45, 0.28));
  const back = box(7, 3.4, 0.3, pbr("plaster", { tile: 2, tint: "#e8d6b0", keep: 0.8 }), 0, 1.7, -2.4); g.add(back);
  { const aw = box(6.4, 0.08, 2.2, paint("#c4503a", 0.8), 0, 2.9, -1.2); aw.castShadow = false; g.add(aw); }
  for (const sx of [-3.0, 3.0]) g.add(box(0.12, 2.9, 0.12, paint("#6a4a2a", 0.9), sx, 1.45, 0.4));
  const sb = signBoard("VANILI", { w: 1.7, h: 0.6, height: 1.55, posts: false, style: { bg: "#f6ecd0", fg: "#3a2216", trim: "#7a4a22" } }); sb.position.set(0.2, 0, -2.2); g.add(sb);
  // sacks, baskets of spice, scales, the hanging pods and the table bundle
  const sack = paint("#c9b08a", 0.95), spice = ["#c8343a", "#e0a020", "#7a4a22", "#8a2a1a", "#d8c8a0"];
  for (let i = 0; i < 4; i++) { const s = mesh(blobGeo(0.38, 40 + i, 0.12, 0.9), sack); s.position.set(-2.6 + (i % 2) * 0.7, 0.34, -1.6 + (i >> 1) * 0.7); g.add(s); }
  for (let i = 0; i < 5; i++) { g.add(cyl(0.2, 0.17, 0.2, paint("#b98a55", 0.9), 1.9 + (i % 3) * 0.5, 0.1, -1.7 + (i >> 1) * 0.5, 12)); const c = mesh(blobGeo(0.19, 70 + i, 0.1, 0.5), paint(spice[i], 0.85)); c.position.set(1.9 + (i % 3) * 0.5, 0.22, -1.7 + (i >> 1) * 0.5); g.add(c); }
  const sc = new THREE.Group(); sc.position.set(-0.9, 0.9, 0.0); g.add(sc);
  sc.add(cyl(0.02, 0.02, 0.5, paint("#8a6a3a", 0.5, { metal: 0.4 }), 0, 0.25, 0)); sc.add(box(0.7, 0.025, 0.025, paint("#8a6a3a", 0.5, { metal: 0.4 }), 0, 0.5, 0));
  for (const sx of [-0.33, 0.33]) sc.add(cyl(0.14, 0.12, 0.025, paint("#c9a24a", 0.4, { metal: 0.6 }), sx, 0.26 + (sx > 0 ? 0 : 0.0), 0, 14));
  const podM = paint("#2a160d", 0.55);
  const B = new Batch(), podG = new THREE.CylinderGeometry(0.009, 0.006, 0.3, 6);
  for (let i = 0; i < 18; i++) B.addGeo(podG, podM, M4(0.9 + (i % 6) * 0.04, 0.91 + (i >> 1) * 0.003, 0.05 + (i % 3) * 0.02, Math.PI / 2, 0, ((i % 6) - 3) * 0.06, 1, 1, 1));   // the bundle on the counter
  for (const hx of [0.6, 1.2, 1.7]) { for (let i = 0; i < 12; i++) B.addGeo(podG, paint(i % 2 ? "#2a160d" : "#3a2216", 0.55), M4(hx + (i - 6) * 0.012, 2.35, -0.9 + (i % 3) * 0.02, 0, 0, (i - 6) * 0.03, 1.1, 1.8, 1.1)); }
  B.build(g);
  for (const hx of [0.6, 1.2, 1.7]) g.add(cyl(0.006, 0.006, 0.45, paint("#6a4a2a", 0.9), hx, 2.75, -0.9, 5));   // the cords
  for (const [x, z, h] of [[-9, -6, 8], [10, -7, 9], [-14, 3, 8]] as const) { const t = roundTree(Math.round(x + 30), h); t.position.set(x, 0, z); g.add(t); }
  return { tick: () => undefined };
}

// ------------------------------------------------------------------------------------------------------------ 5. forest in Mexico
export const ORCHID: P3 = [0.4, 1.5, -2.3];
export function forestSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  void rig; const g = land(root, at, pbr("grass", { tile: 3, tint: "#7aa456", normal: 1.0 }), 43, "#2f6a48");
  const r = rng(5);
  for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 6 + r() * 34, x = Math.sin(a) * d, z = -Math.abs(Math.cos(a)) * d - 3; if (Math.abs(x) < 9 && z > -16) continue; const t = roundTree(i + 20, 10 + r() * 6, i % 3 ? "#3a8a45" : "#4aa84e"); t.position.set(x, 0, z); g.add(t); }
  const trunk = pbr("dirt", { tile: 1, tint: "#8a6444", normal: 1.2 }); g.add(cyl(0.3, 0.38, 7, trunk, ORCHID[0] + 0.1, 3.5, ORCHID[2] - 0.5, 10));    // the host tree of the vine
  const vm = paint("#2f7a3c", 0.7); for (let i = 0; i < 16; i++) { const l = mesh(new THREE.SphereGeometry(1, 6, 4), vm); l.scale.set(0.16, 0.03, 0.09); l.position.set(ORCHID[0] + (r() - 0.5) * 1.1, ORCHID[1] - 0.6 + r() * 1.3, ORCHID[2] - 0.22 + r() * 0.06); l.rotation.set(r(), r() * TAU, r()); g.add(l); }
  const fl = flower(2.0); fl.group.position.set(...ORCHID); g.add(fl.group);
  for (let i = 0; i < 18; i++) { const b = bush(i + 4, 1.1); b.position.set((r() - 0.5) * 14, 0, 1 - r() * 6); g.add(b); const tf = tuft(i + 1, 0.6, "#3f9a45"); tf.position.set((r() - 0.5) * 10, 0, 2 - r() * 4); g.add(tf); }
  // a step pyramid far behind the trees, in the haze
  const st = pbr("stone_blocks", { tile: 4, tint: "#bdb59c", keep: 0.7 });
  for (let i = 0; i < 6; i++) g.add(box(46 - i * 7, 5, 46 - i * 7, st, -4, 2.5 + i * 5, -120)); g.add(box(8, 5, 8, st, -4, 33, -120));
  // the native bee: a yellow-and-black body, white wings; the path orbits the orchid, lands on it and works
  const bee = new THREE.Group(), by = paint("#f3c623", 0.6), bk = paint("#1c1816", 0.7);
  const body = mesh(new THREE.SphereGeometry(1, 10, 8), by, false, false); body.scale.set(0.028, 0.026, 0.042); bee.add(body);
  for (const z of [-0.008, 0.016]) { const s = mesh(new THREE.TorusGeometry(0.026, 0.006, 5, 12), bk, false, false); s.position.z = z; bee.add(s); }
  const head = mesh(new THREE.SphereGeometry(0.017, 8, 6), bk, false, false); head.position.z = 0.046; bee.add(head);
  const wm = new THREE.MeshStandardMaterial({ color: "#f4f8ff", transparent: true, opacity: 0.7, roughness: 0.2, side: THREE.DoubleSide }), wings: THREE.Mesh[] = [];
  for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(1, 8, 5), wm, false, false); w.scale.set(0.055, 0.004, 0.022); w.position.set(s * 0.04, 0.025, 0); bee.add(w); wings.push(w); }
  g.add(bee);
  const beeAt = (f: number): THREE.Vector3 => {
    const land_ = new THREE.Vector3(ORCHID[0], ORCHID[1] + 0.02, ORCHID[2] + 0.16);
    if (f >= 976) return land_.clone().add(new THREE.Vector3(Math.sin(f * 0.9) * 0.004, Math.sin(f * 1.3) * 0.004, 0));
    const u = cl((f - 900) / 76), a = (f - 900) * 0.11, rr = lerp(1.3, 0.1, sm(u));
    return land_.clone().add(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a * 0.7) * 0.18 * rr + 0.12 * (1 - u), Math.sin(a) * rr * 0.8 + 0.2 * (1 - u)));
  };
  return {
    tick: (t) => {
      const f = t * FPS; fl.set(1, 0); const p = beeAt(f), q = beeAt(f + 2); bee.position.copy(p);
      if (f < 976) bee.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); else bee.rotation.y = Math.PI;
      const fl_ = f < 976 ? 0.9 : 0.35; for (const [i, w] of wings.entries()) w.rotation.z = (i ? -1 : 1) * Math.sin(f * 2.4) * fl_;
    },
  };
}

// ------------------------------------------------------------------------------------------------------------ 6. restaurant kitchen
export const JAR: P3 = [-0.5, 0.92, -1.45];
export function kitchenSet(root: THREE.Group, rig: ColorRig, at: P3): SetTick {
  const g = new THREE.Group(); g.position.set(...at); root.add(g);
  const floor = pbr("plaster", { tile: 0.8, tint: "#a89f8a", keep: 0.4, normal: 0.6 }), wall = pbr("plaster", { tile: 1.2, tint: "#c8bfa6", keep: 0.5, normal: 0.5 }), steel = pbr("metal_plate", { tile: 1.4, tint: "#9aa2a8", normal: 0.4 });
  const fl = mesh(new THREE.PlaneGeometry(16, 14).rotateX(-Math.PI / 2), floor, false, true); fl.position.set(0, 0, -1); g.add(fl);
  g.add(box(16, 4, 0.3, wall, 0, 2, -7.2)); g.add(box(0.3, 4, 14, wall, -8, 2, -1)); g.add(box(0.3, 4, 14, wall, 8, 2, -1)); g.add(box(16, 0.3, 14, paint("#b9b09a", 0.9), 0, 4.1, -1));
  const tile = mesh(new THREE.PlaneGeometry(16, 1.3), paint("#4f8aa0", 0.4), false, true); tile.position.set(0, 1.6, -7.04); g.add(tile);
  g.add(box(3.6, 0.92, 0.95, steel, 0, 0.46, -1.45)); g.add(box(3.7, 0.05, 1.05, paint("#b9c0c6", 0.35, { metal: 0.6 }), 0, 0.945, -1.45));      // the steel counter, its top at 0.97
  g.add(box(5.0, 0.07, 0.45, paint("#8a6a3a", 0.8), 2.6, 1.9, -6.9));                                                                            // a shelf on the back wall
  for (let i = 0; i < 6; i++) g.add(cyl(0.16, 0.16, 0.34, paint(["#c8343a", "#e0a020", "#d8c8a0", "#7a4a22", "#4fb03a", "#f2f0e8"][i], 0.6), 0.6 + i * 0.7, 2.1, -6.9, 14));
  for (let i = 0; i < 5; i++) { const pot = cyl(0.2 + (i % 2) * 0.04, 0.17, 0.26, paint("#b4bcc2", 0.35, { metal: 0.7 }), -4.5 + i * 0.7, 2.9, -6.8, 14); g.add(pot); g.add(cyl(0.004, 0.004, 0.6, paint("#3a3a3a", 0.8), -4.5 + i * 0.7, 3.5, -6.8, 4)); }
  g.add(box(2.2, 0.9, 0.9, paint("#2e3238", 0.5, { metal: 0.4 }), -5.3, 0.45, -6.4));                                                           // the stove
  const cake = new THREE.Group(); cake.position.set(0.9, 0.97, -1.4); cake.add(cyl(0.2, 0.2, 0.1, paint("#f4e6b8", 0.8), 0, 0.05, 0, 20)); cake.add(cyl(0.16, 0.16, 0.09, paint("#fbf6e4", 0.7), 0, 0.145, 0, 20)); g.add(cake);
  // the jar of vanilla: glass, a plate with the word, ten pods that leave one by one
  const jar = new THREE.Group(); jar.position.set(...JAR); g.add(jar);
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe6ee", transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.0, side: THREE.DoubleSide, depthWrite: false });
  jar.add(put(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 20, 1, true), glass, false, false), 0, 0.17, 0)); jar.add(cyl(0.145, 0.145, 0.03, paint("#8a6a3a", 0.5), 0, 0.355, 0, 20)); jar.add(cyl(0.14, 0.14, 0.02, glass, 0, 0.01, 0, 20));
  const lb = plate("VANILI", { w: 0.2, h: 0.09, style: { bg: "#f4e6b8", fg: "#3a2216", trim: "#8a6a3a" } }); lb.position.set(0, 0.17, 0.145); jar.add(lb);
  const pods: THREE.Mesh[] = [], pm = paint("#2a160d", 0.55);
  for (let i = 0; i < 10; i++) { const p = mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.29, 6), pm, false, false); const a = (i / 10) * TAU; p.position.set(Math.cos(a) * 0.06, 0.16, Math.sin(a) * 0.06); p.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); jar.add(p); pods.push(p); }
  for (const [x, z] of [[-2.2, -1.5], [2.0, -2.5], [3.2, -1.0]] as const) rig.add({ pos: [at[0] + x, at[1] + 3.4, at[2] + z], color: "#ffe6c4", intensity: 38, range: 14, per: { indoor: { k: 1 } } });
  rig.add({ pos: [at[0] + 0.5, at[1] + 2.4, at[2] + 3.0], color: "#ffe0b8", intensity: 24, range: 12, per: { indoor: { k: 1 } } });
  return { tick: (t) => { const f = t * FPS; pods.forEach((p, i) => { const u = cl((f - (1486 + i * 6)) / 8); p.scale.setScalar(Math.max(0.0001, 1 - sm(u))); p.visible = u < 1; }); } };
}
export { DIO };
