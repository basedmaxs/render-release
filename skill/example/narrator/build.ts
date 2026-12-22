// The world of the "narrator" scaffold: a quiet meadow with a dirt path. Units = metres, y = 0 is the path, the path runs along z at x = 0, the camera looks north (-z).
// Everything is drawn in code (engine/diorama.ts): no photo, no HDRI, no file to load.
//   rolling mown hills far to the north (stripes follow the slope)  ·  a dirt path  ·  faceted trees, pines, bushes, flowers, rocks  ·  a bench, two lamps, a fence, a flag on a hill
//   far fields and farms in haze, and a sea plane under everything so that no shot ever shows a hole
// A real story builds its own places here (docs/locations.md; ready places in engine/sets.ts and sets2.ts, docs/detail.md); keep the three layers (near object, set, far layer).
import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, dirtTex, fieldsTex, paint, natureKit, lampPost, flagPole, picketFence } from "./diorama";
import { rng } from "./paint";
import { ColorRig } from "./rich";

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** ground height: flat around the path, big hills far to the north and the sides, a gentle roll everywhere */
export const groundY = (x: number, z: number) => {
  const away = smooth(12, 34, Math.hypot(x, z + 4));            // 0 near the path, 1 well away from it
  let h = hill(x, z, -30, -58, 46, 40, 22) + hill(x, z, 52, -66, 56, 44, 17) + hill(x, z, -96, -30, 50, 40, 12) + hill(x, z, 110, -24, 50, 40, 10);
  h += (Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) * 1.3 + Math.sin(x * 0.11) * Math.sin(z * 0.09) * 0.5) * (0.25 + 0.75 * away);
  return h * away;
};
const farY = (x: number, z: number) => { const d = Math.max(0, -z - 140); return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (55 + 35 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02)); };

export type Handles = { flags: THREE.Object3D[]; rig: ColorRig };

export function buildMeadow(root: THREE.Group): Handles {
  const r = rng(7), kit = natureKit(), pickK = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  // ---------- land ----------
  const lawn = new THREE.MeshStandardMaterial({ map: lawnTex(), roughness: 0.95 }); lawn.userData.rich = "ground";   // world-space detail (engine/rich.ts)
  root.add(terrain({ x0: -420, x1: 420, z0: -150, z1: 150, cell: 3.2, h: groundY, tile: [12.8, 10], mat: lawn }));
  const fields = new THREE.MeshStandardMaterial({ map: fieldsTex(), roughness: 1 }); fields.userData.rich = "ground";
  const far = terrain({ x0: -1000, x1: 1000, z0: -520, z1: -146, cell: 14, h: farY, tile: [260, 260], mat: fields }); far.castShadow = false; root.add(far);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5fb03e", roughness: 1 })); sea.position.set(0, -0.6, 500); sea.receiveShadow = true; root.add(sea);
  // the dirt path: 2.4 m wide, along z, from far in the north to behind the camera
  const dirt = new THREE.MeshStandardMaterial({ map: dirtTex(), roughness: 1 }); dirt.userData.rich = "ground"; dirt.map = dirt.map!.clone(); dirt.map.wrapS = dirt.map.wrapT = THREE.RepeatWrapping; dirt.map.repeat.set(41, 1);   // 100 m / 2.4 m: square texels, so pebbles stay round
  const path = new THREE.Mesh(new THREE.PlaneGeometry(100, 2.4).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), dirt); path.position.set(0, 0.03, -38); path.receiveShadow = true; root.add(path);   // u runs ALONG the path: ruts and grass fringe follow it
  // ---------- near objects: a bench, two lamps, a fence ----------
  const bench = new THREE.Group(); bench.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 0.6), paint("#8a5a34"))); (bench.children[0] as THREE.Mesh).position.y = 0.55;
  for (const sx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.5), paint("#3a2a1c")); lg.position.set(sx, 0.28, 0); bench.add(lg); }
  bench.position.set(3.4, 0, -3); bench.rotation.y = -Math.PI / 2 + 0.15; bench.traverse((o) => { o.castShadow = true; }); root.add(bench);
  const lamps = [[-3.2, -6], [3.2, -14]] as const;
  for (const [x, z] of lamps) { const l = lampPost(3.2); l.position.set(x, 0, z); root.add(l); }
  const F = new Batch(); picketFence(F, -4, 4, -9, () => 0.5); F.build(root);
  // ---------- flag on the nearest hill ----------
  const flag = flagPole(DIO.red, 7); flag.position.set(-30, groundY(-30, -58) - 0.2, -58); root.add(flag);
  // ---------- vegetation ----------
  const V = new Batch();
  const tree = (x: number, z: number, h: number, k: string) => V.add(kit[k], at(x, groundY(x, z), z, r() * 6, h / 6));
  const trees = ["tree_1", "tree_2", "tree_3", "tree_4", "tree_5"], pines = ["pine_1", "pine_2", "pine_3", "pine_4", "pine_5"];
  for (let i = 0; i < 160; i++) { const x = -200 + r() * 400, z = -140 + r() * 130; if (Math.abs(x) < 5) continue; const y = groundY(x, z); const k = y > 9 && r() < 0.6 ? pickK(pines) : pickK(trees); tree(x, z, k.startsWith("pine") ? 8 + r() * 6 : 6 + r() * 5, k); }
  for (const [x, z, h] of [[-7, -4, 8], [-9.5, -9, 9], [8, -7, 8], [10.5, -16, 9], [-12, 3, 8], [13, 4, 7]] as const) tree(x, z, h, pickK(trees));   // framing trees beside the path
  for (let i = 0; i < 70; i++) { const x = (r() < 0.5 ? -1 : 1) * (3.5 + r() * 40), z = -40 + r() * 52; V.add(kit[pickK(["bush", "bush_flowers"])], at(x, groundY(x, z), z, r() * 6, 0.8 + r() * 0.7)); }
  for (let i = 0; i < 220; i++) { const x = (r() < 0.5 ? -1 : 1) * (2 + r() * 30), z = -40 + r() * 55; if (Math.abs(x) < 2.0) continue; V.add(kit[pickK(["q_Flower_3_Group", "q_Flower_4_Group", "q_Grass_Common_Tall", "q_Grass_Wispy_Tall", "q_Clover_1"])], at(x, groundY(x, z), z, r() * 6, 0.9 + r() * 0.5)); }
  for (let i = 0; i < 16; i++) { const x = (r() < 0.5 ? -1 : 1) * (4 + r() * 60), z = -60 + r() * 70; V.add(kit.q_Rock_Medium_1, at(x, groundY(x, z) - 0.1, z, r() * 6, 0.7 + r() * 1.2)); }
  V.build(root);
  // ---------- far farms (the far layer) ----------
  const farm = new Batch();
  for (let i = 0; i < 9; i++) { const x = -220 + i * 55 + r() * 30, z = -170 - r() * 60, w = 9 + r() * 6, d = 6 + r() * 3;
    farm.addGeo(new THREE.BoxGeometry(w, 4.5, d), paint(pickK(["#c0432f", "#d9a441", "#f1e6c8"]), 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 2.2, z));
    farm.addGeo(new THREE.ConeGeometry(w * 0.78, 3, 4).rotateY(Math.PI / 4).scale(1, 1, d / w), paint("#8a3a2a", 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 5.9, z)); }
  farm.build(root, { cast: false });
  // ---------- coloured light (engine/rich.ts, docs/rich.md): the lamps glow only in a "golden" shot; lights that are off are hidden ----------
  const rig = new ColorRig(root), ON = { golden: { k: 1 } };
  for (const [x, z] of lamps) rig.add({ pos: [x, 3.6, z + 0.3], color: "#ffb04a", intensity: 30, range: 11, per: ON, halo: { size: 3.4, k: 0.85 } });
  return { flags: [flag], rig };
}
