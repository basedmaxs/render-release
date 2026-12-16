// The kereta world (example "kereta"): a toy railway valley. Units = metres, y = 0 is the rail bed, the track runs along x at z = 0, the camera looks north (-z).
// Everything is drawn or modelled in code (engine/diorama.ts) except four hard-surface props made in Forma (props/*.glb, engine/props.ts): no photo, no HDRI.
//   rolling mown hills (stripes follow the slope)  ·  the track + a train (locomotive, tender, two wagons)  ·  a station with a clock
//   two ticket booths  ·  bunting, lamps, flags, fence
//   faceted trees, pines, bushes, flowers, tufts, rocks  ·  far fields and mountains in haze
import * as THREE from "three";
import {
  DIO, Batch, at, terrain, hill, slopeNormal, lawnTex, dirtTex, fieldsTex, texMat, plankTex, paint, natureKit, track, locomotive, tender, wagon, station, ticketBooth,
  picketFence, lampPost, flagPole, blobGeo, GAUGE, bunting,
} from "./diorama";
import { rng } from "./paint";
import { PropKit, putProp } from "./props";
import { ColorRig } from "./rich";
import { SparkRig } from "./physics";
import { FxSystem, SmokePlume, SMOKE, FX_ON } from "./fx";

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** ground height: flat in the track corridor, big hills beside it, a gentle roll everywhere */
export const groundY = (x: number, z: number) => {
  const away = smooth(7, 22, Math.abs(z));                     // 0 in the corridor, 1 well away from the track
  let h = hill(x, z, -26, -52, 46, 40, 24) + hill(x, z, 74, -64, 58, 44, 17) + hill(x, z, -128, -42, 52, 40, 13) + hill(x, z, 158, -34, 50, 40, 11) + hill(x, z, -64, 44, 40, 26, 3.4) + hill(x, z, 46, 52, 44, 28, 4);
  h += (Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) * 1.3 + Math.sin(x * 0.11) * Math.sin(z * 0.09) * 0.5) * (0.25 + 0.75 * away);
  return h * away;
};
const farY = (x: number, z: number) => { const d = Math.max(0, -z - 140); return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (55 + 35 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02)); };

export type WheelSpot = { dx: number; side: 1 | -1; r: number };   // where a wheel touches the rail, relative to the train origin (v18.8: sparks come from here)
export type Handles = { train: THREE.Group; trainWheels: THREE.Object3D[]; wheelSpots: WheelSpot[]; sparks: SparkRig; puffs: THREE.Mesh[]; chimney: THREE.Vector3; flags: THREE.Object3D[]; rig: ColorRig;
  /** v19 STYLIZED REALISM (engine/fx.ts): the chimney smoke as a plume born at the moving chimney; null with #toyfx / #toon (then `puffs` are used) */ fx: FxSystem | null; plume: SmokePlume | null };

export function buildDiorama(root: THREE.Group, props: PropKit = {}): Handles {
  const r = rng(7), kit = natureKit(), pickK = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  // ---------- land ----------
  const lawn = new THREE.MeshStandardMaterial({ map: lawnTex(), roughness: 0.95 }); lawn.userData.rich = "ground";   // v18.4: world-space detail (engine/rich.ts)
  root.add(terrain({ x0: -420, x1: 420, z0: -150, z1: 150, cell: 3.2, h: groundY, tile: [12.8, 10], mat: lawn }));
  const fields = new THREE.MeshStandardMaterial({ map: fieldsTex(), roughness: 1 }); fields.userData.rich = "ground";
  const far = terrain({ x0: -1000, x1: 1000, z0: -520, z1: -146, cell: 14, h: farY, tile: [260, 260], mat: fields }); far.castShadow = false; root.add(far);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5fb03e", roughness: 1 })); sea.position.set(0, -0.6, 500); sea.receiveShadow = true; root.add(sea);
  // dirt path along the track on the camera side + a cart track to the station
  const dirt = new THREE.MeshStandardMaterial({ map: dirtTex(), roughness: 1 }); dirt.userData.rich = "ground"; dirt.map = dirt.map!.clone(); dirt.map.repeat.set(109, 1);   // 240 m / 2.2 m: square texels, so pebbles stay round (v18.4; was 30 = stretched 3.6x) dirt.map.needsUpdate = true;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(240, 2.2).rotateX(-Math.PI / 2), dirt); path.position.set(-10, 0.03, 5.2); path.receiveShadow = true; root.add(path);
  // ---------- rails ----------
  const B = new Batch();
  track(B, -300, 300, 0, () => 0);
  B.build(root);
  // ---------- train (moves in world.ts) ----------
  const train = new THREE.Group(), trainWheels: THREE.Object3D[] = [];
  const loco = locomotive({ body: DIO.green, trim: DIO.gold, rim: DIO.red });
  const tend = tender({ body: DIO.green, rim: DIO.red }); tend.position.x = -5.5;
  const w1 = wagon({ body: DIO.red, load: "#2a2830" }); w1.position.x = -10.2;
  const w2 = wagon({ body: "#e0a21f", load: "#2a2830" }); w2.position.x = -14.5;
  train.add(loco, tend, w1, w2);
  train.traverse((o) => { if (o.userData.spin) trainWheels.push(o); });
  root.add(train);
  // v18.8 REALISM: where each wheel meets the rail (sparks are thrown from there while the brakes bite) and the spark rig (engine/physics.ts, docs/realism.md)
  train.updateMatrixWorld(true);
  const wheelSpots: WheelSpot[] = trainWheels.map((w) => { const p = new THREE.Vector3(); w.getWorldPosition(p); return { dx: p.x - train.position.x, side: (p.z > 0 ? 1 : -1) as 1 | -1, r: w.userData.spin as number }; });
  const sparks = new SparkRig(root, { floorY: 0.3, seed: 11 });
  const chimney = new THREE.Vector3(3.0, 4.9, 0);
  // smoke puffs (animated in world.ts as a pure function of time)
  const puffs: THREE.Mesh[] = [];
  // v19 STYLIZED REALISM: the smoke is a SmokePlume (engine/fx.ts), re-aimed every frame by world.ts (origin = the chimney where it was when the puff left it).
  // #toyfx / #toon keep the v18 toy smoke: opaque cream-white faceted blobs that swell and shrink (no transparency: see-through spheres read as beads)
  let fx: FxSystem | null = null, plume: SmokePlume | null = null;
  if (FX_ON) { fx = new FxSystem(root); plume = new SmokePlume(fx, { tone: SMOKE.coal, n: 40, life: 4.8, origin: () => [0, 5, 0], jet: 2.6, buoy: 0.5, drag: 1.3, r0: 0.55, r1: 2.7, spread: 1.0, seed: 5 }); }
  else {
    const puffM = new THREE.MeshStandardMaterial({ color: "#fbf8ee", roughness: 1, flatShading: true, emissive: "#fff6e6", emissiveIntensity: 0.4 }); puffM.userData.noRich = true;
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(blobGeo(1, 40 + i, 0.16), puffM); m.castShadow = true; m.receiveShadow = false; puffs.push(m); root.add(m); }
  }
  // ---------- station + booths ----------
  const st = station({ wall: "#eab04a", roof: "#c0432f" }); st.position.set(18, 0, -5.8); root.add(st);
  const bA = ticketBooth({ wall: "#2a8a6a", awning: ["#d6342b", "#fffaf0"] }); bA.position.set(44, 0, -7); bA.rotation.y = -0.18; root.add(bA);
  const bB = ticketBooth({ wall: "#c7502f", awning: ["#2a6fd6", "#fffaf0"] }); bB.position.set(50.5, 0, -7.4); bB.rotation.y = -0.22; root.add(bB);
  // ---------- hills: flags on the summits ----------
  const flag = flagPole(DIO.red, 7); flag.position.set(-26, groundY(-26, -52) - 0.2, -52); root.add(flag);
  const flag2 = flagPole("#ffd23f", 6); flag2.position.set(74, groundY(74, -64) - 0.2, -64); root.add(flag2);
  // ---------- fence, lamps, bunting, benches ----------
  const F = new Batch(); picketFence(F, 6, 32, -1.2 - 0.0, () => 0.5); picketFence(F, 36, 58, -3.2, () => 0, "#fbf8ef"); F.build(root);
  for (const x of [8, 18, 28]) { const l = lampPost(3.2); l.position.set(x, 0.5, -2.0); root.add(l); }
  root.add(bunting(new THREE.Vector3(8, 3.6, -2.0), new THREE.Vector3(28, 3.6, -2.0), { sag: 1.0, flag: 0.42, colors: ["#e63946", "#ffd23f", "#2a9d8f", "#3a86ff", "#fffaf0"] }));
  const bench = new THREE.Group(); bench.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 0.6), paint("#8a5a34"))); (bench.children[0] as THREE.Mesh).position.y = 0.55;
  for (const sx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.5), paint("#3a2a1c")); lg.position.set(sx, 0.28, 0); bench.add(lg); }
  bench.position.set(22, 0.5, -3.4); bench.traverse((o) => { o.castShadow = true; }); root.add(bench);
  // ---------- vegetation ----------
  const V = new Batch();
  const tree = (x: number, z: number, h: number, k: string) => V.add(kit[k], at(x, groundY(x, z), z, r() * 6, h / 6));
  const trees = ["tree_1", "tree_2", "tree_3", "tree_4", "tree_5"], pines = ["pine_1", "pine_2", "pine_3", "pine_4", "pine_5"];
  for (let i = 0; i < 150; i++) { const x = -300 + r() * 600, z = -140 + r() * 110; if (Math.abs(z) < 11) continue; const y = groundY(x, z); const k = y > 9 && r() < 0.6 ? pickK(pines) : pickK(trees); tree(x, z, k.startsWith("pine") ? 8 + r() * 6 : 6 + r() * 5, k); }
  for (let i = 0; i < 40; i++) { const x = -150 + r() * 330, z = 14 + r() * 80; if (Math.abs(x + 40) < 9 && z < 16) continue; tree(x, z, 5 + r() * 5, pickK(trees)); }
  for (const [x, z, h] of [[-62, 6.5, 8], [-56, 6, 9], [30, 6.4, 8], [36, 7, 7], [-80, 7.5, 9], [64, 6.8, 8]] as const) tree(x, z, h, pickK(trees));
  for (let i = 0; i < 90; i++) { const x = -160 + r() * 360, z = (r() < 0.5 ? -1 : 1) * (6 + r() * 20); if (Math.abs(z) < 5.2 || (x > 8 && x < 62 && z < 0 && z > -12)) continue; V.add(kit[pickK(["bush", "bush_flowers"])], at(x, groundY(x, z), z, r() * 6, 0.9 + r() * 0.8)); }
  for (let i = 0; i < 260; i++) { const x = -140 + r() * 300, z = (r() < 0.55 ? 1 : -1) * (4.4 + r() * 16); if (Math.abs(z) < 3.0) continue; if (x > 8 && x < 62 && z < 0 && z > -12) continue; const k = pickK(["q_Flower_3_Group", "q_Flower_4_Group", "q_Grass_Common_Tall", "q_Grass_Common_Short", "q_Flower_4_Single"]); V.add(kit[k], at(x, groundY(x, z), z, r() * 6, 0.9 + r())); }
  for (let i = 0; i < 20; i++) { const x = -120 + r() * 260, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 25); V.add(kit.q_Rock_Medium_1, at(x, groundY(x, z) - 0.1, z, r() * 6, 0.7 + r() * 1.2)); }
  for (let i = 0; i < 6; i++) { const x = -90 + r() * 180, z = -(14 + r() * 40); V.add(kit.q_Mushroom_Common, at(x, groundY(x, z), z, 0, 1.2)); }
  V.build(root);
  // ---------- Forma props + a telegraph line (v18.3): the arrangement, three depths ----------
  //  near  : semaphore signals and luggage beside the track (framing objects for the low shots)
  //  mid   : platform hand cart + luggage, a second cart and luggage by the ticket booths, the water tower behind the booths
  //  far   : a telegraph line behind everything (poles every 16 m, sagging wires) that leads the eye along the valley
  const y0 = (x: number, z: number) => groundY(x, z);
  putProp(root, props, "semaphore", 22.5, 0, 3.6, 0.08); putProp(root, props, "semaphore", 5.5, 0, 2.6, 0);
  putProp(root, props, "luggage", 12.6, 0.5, -3.7, 0.15); putProp(root, props, "luggage", 41.2, 0, -4.9, -0.35, 0.9);
  putProp(root, props, "handcart", 27.0, 0.5, -3.9, 0.18); putProp(root, props, "handcart", 47.6, 0, -4.9, -0.55, 0.95);
  putProp(root, props, "water_tower", 55, y0(55, -17) - 0.15, -17, 0.4, 1.15);
  {
    const Pb = new Batch(), Wb = new Batch(), pole = paint("#6e4426", 0.95), wire = paint("#2a2830", 0.7), ins = paint("#dfe8e4", 0.6), PZ = -13.5, SP = 16, X0 = -88, N = 13;
    const xs: number[] = []; for (let i = 0; i < N; i++) { const x = X0 + i * SP; xs.push(x); }
    for (const x of xs) {
      const y = y0(x, PZ); Pb.addGeo(new THREE.BoxGeometry(0.24, 9, 0.24), pole, new THREE.Matrix4().makeTranslation(x, y + 4.4, PZ));
      Pb.addGeo(new THREE.BoxGeometry(0.14, 0.14, 2.4), pole, new THREE.Matrix4().makeTranslation(x, y + 8.2, PZ));
      for (const dz of [-0.95, 0, 0.95]) Pb.addGeo(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 8), ins, new THREE.Matrix4().makeTranslation(x, y + 8.42, PZ + dz));
    }
    for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1]; if (b - a > SP * 1.01) continue;
      for (const dz of [-0.95, 0, 0.95]) { const ya = y0(a, PZ) + 8.52, yb = y0(b, PZ) + 8.52;
        const c = new THREE.CatmullRomCurve3([new THREE.Vector3(a, ya, PZ + dz), new THREE.Vector3((a + b) / 2, (ya + yb) / 2 - 0.7, PZ + dz), new THREE.Vector3(b, yb, PZ + dz)]);
        Wb.addGeo(new THREE.TubeGeometry(c, 10, 0.022, 4), wire); } }
    Pb.build(root); Wb.build(root, { cast: false });
  }
  // ---------- far farms ----------
  const farm = new Batch();
  for (let i = 0; i < 9; i++) { const x = -220 + i * 55 + r() * 30, z = -170 - r() * 60, w = 9 + r() * 6, d = 6 + r() * 3;
    farm.addGeo(new THREE.BoxGeometry(w, 4.5, d), paint(pickK(["#c0432f", "#d9a441", "#f1e6c8"]), 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 2.2, z));
    farm.addGeo(new THREE.ConeGeometry(w * 0.78, 3, 4).rotateY(Math.PI / 4).scale(1, 1, d / w), paint("#8a3a2a", 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 5.9, z)); }
  farm.build(root, { cast: false });

  // ---------- coloured light (v18.4, engine/rich.ts, docs/rich.md) ----------
  // Lamps, windows, a firebox, a headlamp and a string of coloured bulbs, each switched per light preset: off by day (only the firebox and the
  // headlamp glow a little), on at golden hour. Lights that are off are hidden, so shots 1 and 2 pay nothing for the lamps of shot 3.
  const rig = new ColorRig(root), ON = { golden: { k: 1 } }, WARM = "#ffb04a";
  for (const x of [8, 18, 28]) rig.add({ pos: [x, 3.6, -1.7], color: WARM, intensity: 30, range: 11, per: ON, halo: { size: 3.4, k: 0.85 } });                // the three lamp posts
  rig.add({ pos: [18, 2.5, -2.4], color: "#ff9a3a", intensity: 14, range: 9, per: ON });                                                                    // light spilling from the station windows
  const bulbCols = ["#ff3b4a", "#ffd23f", "#2ee6a6", "#3a86ff", "#ff6ad5"], bulbMats = bulbCols.map((c) => Object.assign(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.4 }), { userData: { noRich: true } }));
  const BB = new Batch(), NB = 25;
  for (let i = 0; i < NB; i++) {
    const u = (i + 0.5) / NB, x = 8 + 20 * u, y = 3.3 - 1.0 * 4 * u * (1 - u), z = -1.55;                                                                            // a second string, in front of the bunting
    BB.addGeo(new THREE.SphereGeometry(0.1, 10, 8), bulbMats[i % 5], new THREE.Matrix4().makeTranslation(x, y, z));
    rig.addHalo([x, y, z], bulbCols[i % 5], 0.95, ON, 0.6);
  }
  BB.build(root, { cast: false });
  rig.add({ pos: [12.5, 3.0, -1.2], color: "#35e0c0", intensity: 14, range: 6.5, per: ON });                                                                // teal and magenta bulbs tint the platform
  rig.add({ pos: [24.5, 3.0, -1.2], color: "#ff4fa8", intensity: 14, range: 6.5, per: ON });
  // on the train (moves with it): firebox glow through the cab, headlamp beam
  rig.add({ pos: [-2.0, 1.3, 3.6], color: "#ff6a1e", intensity: 11, range: 7, per: { day: { k: 1 }, golden: { k: 1.2 } }, flicker: 0.35, parent: train });   // 2 m out from the cab flank: a warm wash, not a hot spot
  rig.add({ kind: "spot", pos: [3.7, 3.65, 0], target: [16, 0.4, 0], color: "#fff0c8", intensity: 70, range: 24, angle: 0.34, penumbra: 0.9, per: ON, halo: { size: 2.6, k: 0.8 }, parent: train });
  for (const sz of [-1, 1]) rig.addHalo([-2.0, 2.75, sz * 1.5], "#ffb347", 1.7, ON, 0.7, train);                                                                      // cab windows
  bulbMats.forEach((m, i) => rig.swap((x) => x === m, { golden: { color: bulbCols[i], ei: 6 } }));
  rig.swap((m) => m.emissive.getHex() === new THREE.Color("#ffe19a").getHex(), { golden: { color: "#ffc766", ei: 6 } });          // lamp-post glass
  rig.swap((m) => m.emissive.getHex() === new THREE.Color("#ffe9a0").getHex(), { golden: { color: "#fff0c0", ei: 6 } });          // locomotive headlamp
  rig.swap((m) => m.emissive.getHex() === new THREE.Color("#6fb0e0").getHex(), { golden: { color: "#ffa640", ei: 1.7 } });         // station + booth windows: lit from inside
  rig.swap((m) => m.emissive.getHex() === new THREE.Color("#ffcf70").getHex(), { golden: { color: "#ffb347", ei: 1.5 } });         // cab windows
  void texMat; void plankTex; void GAUGE; void picketFence;
  return { train, trainWheels, wheelSpots, sparks, puffs, chimney, flags: [flag, flag2], rig, fx, plume };
}
