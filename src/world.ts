// World of "Setiap Pukul Tiga Pagi": six places on six islands 5 000 m apart (kamar, teras, jalan setapak, dapur, kuliah, kebun karet), each with ground, props and a ring of far hills (never empty),
// plus the cast. update(id, f, camera, scene) poses the camera, aims the sun, draws the sky from lightingAt() (the shot's preset, or the BLEND of two inside the sky morph of a `sky` link)
// and places the cards and the props in the hands. Pure function of (id, f). Only the place of the current shot is built, shown, lit and ticked (engine/places.ts).
import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt, skyAt } from "./story";
import { LIGHTS } from "./lights";
import { CHAR } from "./shade";
import { NOINK } from "./ink";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real";
import { lightingAt } from "./skymix";
import { Places } from "./places";
import { Occluder } from "./occluder";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast";
import { pbr } from "./pbr";
import { paint } from "./diorama";
import { rng } from "./paint";
import { figureAt } from "./followcam";
import { SCENES } from "./choreo";
import { GROOVE, TREE2_X } from "./story";
import { TAP_X } from "./choreo";
import type { ColorRig } from "./rich";

const rad = (d: number) => (d * Math.PI) / 180;
const S = (i: number): [number, number, number] => [i * 5000, 0, 0];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
type P3 = [number, number, number];
export const loadKit = async () => ({});

const FILL: Record<string, { sky: string; ground: string; hemi: number; rim: string; rimI: number }> = {
  day: { sky: "#5f9dff", ground: "#8fe04f", hemi: 0.28, rim: "#6fe0ff", rimI: 0.9 },
  golden: { sky: "#8b5fe0", ground: "#ff9244", hemi: 0.26, rim: "#ff5aa5", rimI: 1.0 },
  indoor: { sky: "#dcecff", ground: "#b49a78", hemi: 0.2, rim: "#bcd4ff", rimI: 0.5 },
  night: { sky: "#4a5cc0", ground: "#30283a", hemi: 0.55, rim: "#8aa4ff", rimI: 0.8 },
};

/** ground + a ring of far hills: the near layer is the ground, the set is what the place adds, the far layer is the hills */
function land(root: THREE.Group, at: P3, ground: THREE.Material, seed: number, hillColor: string) {
  const g = new THREE.Group(); g.position.set(...at); root.add(g);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), ground); plane.receiveShadow = true; g.add(plane);
  const r = rng(seed), m = paint(hillColor, 1);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + r() * 0.2, d = 120 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m); c.scale.set(w, h, w * 0.8); c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d); g.add(c); }
  return g;
}

const bx = (g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, name?: string) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (name) b.name = name; g.add(b); return b;
};
const cyl = (g: THREE.Object3D, rt: number, rb: number, h: number, x: number, y: number, z: number, m: THREE.Material, seg = 16, open = false) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; g.add(c); return c;
};
const glow = (hex: string, ei = 1.6) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: ei, roughness: 0.6 });
/** a room with a back wall (z = -3), a left wall (x = -3) and a right wall (x = 3) that may have a doorway [z0, z1]; the front is open for the lens */
function room(g: THREE.Group, wall: THREE.Material, floor: THREE.Material, o: { h?: number; doorZ?: [number, number] } = {}) {
  const h = o.h ?? 2.8;
  bx(g, 6.4, 0.1, 6.4, 0, -0.04, 0, floor);
  bx(g, 6.3, h, 0.15, 0, h / 2, -3.075, wall); bx(g, 0.15, h, 6.0, -3.075, h / 2, 0, wall);
  if (!o.doorZ) bx(g, 0.15, h, 6.0, 3.075, h / 2, 0, wall);
  else {
    const [z0, z1] = o.doorZ; const a = z0 + 3, b = 3 - z1;
    bx(g, 0.15, h, a, 3.075, h / 2, -3 + a / 2, wall); bx(g, 0.15, h, b, 3.075, h / 2, 3 - b / 2, wall); bx(g, 0.15, h - 2.1, z1 - z0, 3.075, 2.1 + (h - 2.1) / 2, (z0 + z1) / 2, wall);
  }
}
/** a rubber tree: a bark trunk and a flattened canopy of leaves (the canopy group gets `leafName`) */
function rubberTree(g: THREE.Group, x: number, z: number, o: { h?: number; trunk?: THREE.Material; leaf?: THREE.Material; leafName?: string; canopy?: boolean } = {}) {
  const h = o.h ?? 7.5, bark = o.trunk ?? paint("#6e5b49", 0.95), leaf = o.leaf ?? paint("#3f8a3f", 0.9);
  const t = cyl(g, 0.26, 0.31, h, x, h / 2, z, bark, 12);
  if (o.canopy !== false) {
    const c = new THREE.Group(); if (o.leafName) c.name = o.leafName; c.position.set(x, 0, z); g.add(c);
    const r = rng(Math.round(x * 31 + z * 17 + 5));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + r(), d = i ? 0.8 + r() * 0.5 : 0; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), leaf); m.scale.set(1.5 + r() * 0.4, 0.38, 1.2 + r() * 0.4); m.position.set(Math.cos(a) * d, h - 0.4 + r() * 0.8 + (i ? 0 : 0.5), Math.sin(a) * d); m.castShadow = true; c.add(m); }
  }
  return t;
}

export class World {
  root = new THREE.Group();
  /** TIMELAPSE mode hooks (modes.ts): unused here, the sky morph of the take drives the sun */
  sunOverride: [number, number] | null = null; lapse: number | null = null;
  lastSun = new THREE.Vector3(0, 1, 0); light: "day" | "golden" | "indoor" | "night" = "day";
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = []; private held = new HeldRig(this.root);
  private rim = new THREE.DirectionalLight("#bcd4ff", 0);
  readonly sun = new THREE.DirectionalLight("#fff1dc", 3); private hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
  private sky = makeSky(); private clouds = makeClouds(); private rfog = realFog(REAL_PRESET.day); private occ = new Occluder();
  private places: Places;
  /** the father's headlamp: a real spot light that follows his head (intensity 0 when it is off, so the light count never changes) */
  private lamp = new THREE.SpotLight("#fff0b8", 0, 18, 0.6, 0.6, 1.2);
  private cups: { fill: THREE.Mesh; y0: number; level: (f: number) => number }[] = [];
  constructor(_kit?: unknown) {
    const R = this.root;
    this.places = new Places(R, [
      { name: "kamar", at: S(0), build: (root, _rig, at) => this.kamar(root, at) },
      { name: "teras", at: S(1), build: (root, _rig, at) => this.teras(root, at) },
      { name: "jalan", at: S(2), build: (root, _rig, at) => this.jalan(root, at) },
      { name: "dapur", at: S(3), build: (root, _rig, at) => this.dapur(root, at) },
      { name: "kuliah", at: S(4), build: (root, _rig, at) => this.kuliah(root, at) },
      { name: "kebun", at: S(5), build: (root, _rig, at) => this.kebun(root, at) },
    ], { keep: 2 });
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh, this.lamp, this.lamp.target);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
  }
  // ------------------------------------------------------------------ the places
  /** 1. Ilham's bedroom at night: a bed, a wall clock at three, a window with a blue sky, a door on the right */
  private kamar(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("dirt", { tile: 4, tint: "#2c3342", normal: 0.6 }), 51, "#202a46");
    room(g, pbr("plaster", { tile: 3, tint: "#cfc6b4", keep: 0.8 }), pbr("planks", { tile: 2, tint: "#a37d52", normal: 0.8 }), { doorZ: [-1.0, 0.0] });
    const wood = paint("#7a5836", 0.85), cloth = paint("#eae6dc", 0.95);
    bx(g, 1.0, 0.35, 2.0, -1.5, 0.275, -1.9, wood); bx(g, 0.95, 0.14, 1.95, -1.5, 0.52, -1.9, cloth); bx(g, 1.0, 0.85, 0.08, -1.5, 0.72, -2.93, wood);
    bx(g, 0.95, 0.1, 1.2, -1.5, 0.62, -1.5, paint("#5d79b8", 0.95)); bx(g, 0.5, 0.12, 0.32, -1.5, 0.64, -2.6, paint("#fffaf0", 0.9));      // blanket, pillow
    bx(g, 2.0, 0.02, 1.4, 0.2, 0.01, 0.3, paint("#8a4a42", 1));                                                                              // rug
    bx(g, 1.3, 1.4, 0.05, 1.4, 1.6, -2.97, paint("#e8e3d8", 0.8)); bx(g, 1.1, 1.2, 0.03, 1.4, 1.6, -2.94, glow("#243a72", 1.4));              // window frame and the night sky in it
    bx(g, 0.05, 1.2, 0.04, 1.4, 1.6, -2.92, paint("#e8e3d8", 0.8)); bx(g, 1.1, 0.05, 0.04, 1.4, 1.6, -2.92, paint("#e8e3d8", 0.8));
    const clock = cyl(g, 0.22, 0.22, 0.04, -0.3, 2.0, -2.96, paint("#f6f3ea", 0.6), 24); clock.rotation.x = Math.PI / 2;
    bx(g, 0.016, 0.17, 0.012, -0.3, 2.085, -2.93, paint("#222", 0.6)); bx(g, 0.12, 0.016, 0.012, -0.24, 2.0, -2.93, paint("#222", 0.6));      // the hands: three o'clock
    const door = bx(g, 0.05, 2.1, 0.95, 3.0, 1.05, -0.5, paint("#6b4a2e", 0.8));
    bx(g, 0.05, 1.4, 1.3, 2.96, 1.6, 1.4, paint("#e8e3d8", 0.8)); bx(g, 0.03, 1.2, 1.1, 2.93, 1.6, 1.4, glow("#243a72", 1.4));                    // the window on the right wall: the yard, the night
    void door; bx(g, 0.4, 0.5, 0.4, -2.6, 0.25, 0.6, wood);                                                                                    // a toy chest
    const moon = new THREE.PointLight("#8fb0ff", 120, 12, 2); moon.position.set(1.4, 2.0, -2.2); g.add(moon);
    const fillL = new THREE.PointLight("#7f96e0", 60, 12, 2); fillL.position.set(0, 2.5, 3.5); g.add(fillL);
  }
  /** 2. the porch: the open front door with the warm hall behind it */
  private teras(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("dirt", { tile: 4, tint: "#3a3d48", normal: 0.8 }), 52, "#1e2a3e");
    const wall = pbr("plaster", { tile: 3, tint: "#d6cdb8", keep: 0.8 }), deck = pbr("planks", { tile: 2, tint: "#9a7448", normal: 0.8 });
    bx(g, 6.4, 0.1, 4.2, 0, -0.03, -1.0, deck);
    bx(g, 2.4, 3.0, 0.2, -2.1, 1.5, -3.2, wall); bx(g, 2.4, 3.0, 0.2, 2.1, 1.5, -3.2, wall); bx(g, 1.8, 0.9, 0.2, 0, 2.55, -3.2, wall);        // the facade with the doorway
    bx(g, 1.2, 2.1, 0.06, 0, 1.05, -3.45, glow("#ffcf86", 1.4));                                                                               // the lit hall
    bx(g, 6.6, 0.15, 2.4, 0, 3.1, -2.2, pbr("roof_tiles", { tile: 2, tint: "#7a4a3a" }));
    for (const x of [-2.8, 2.8]) cyl(g, 0.07, 0.07, 3.0, x, 1.5, -0.2, paint("#8a6a44", 0.9), 10);
    bx(g, 1.4, 0.45, 0.4, -2.0, 0.22, -2.6, paint("#7a5836", 0.85)); cyl(g, 0.25, 0.2, 0.45, 2.2, 0.22, -2.4, paint("#8a5a34", 0.9));          // a bench, a clay jar
    const hall = new THREE.PointLight("#ffd9a0", 60, 9, 2); hall.position.set(0, 1.6, -2.6); g.add(hall);
  }
  /** 3. the path to the plantation: a dirt track between two rows of rubber trees, in fog */
  private jalan(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("grass", { tile: 4, tint: "#4d6a4a", normal: 0.8 }), 53, "#1a2638");
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 60).rotateX(-Math.PI / 2), pbr("dirt", { tile: 3, tint: "#8c7b66", normal: 1.0 })); path.position.set(0, 0.02, -20); path.receiveShadow = true; g.add(path);
    const r = rng(7);
    for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) rubberTree(g, sx * (3.0 + r() * 1.2), 4 - i * 3.2, { h: 6.5 + r() * 1.5 });
    for (let i = 0; i < 6; i++) { bx(g, 0.1, 1.0, 0.1, -1.5, 0.5, 3 - i * 2.5, paint("#6b4f33", 0.9)); bx(g, 0.1, 1.0, 0.1, 1.5, 0.5, 3 - i * 2.5, paint("#6b4f33", 0.9)); }   // fence posts
  }
  /** 4. the kitchen in the first sun: a table, a stove, a window, the back door */
  private dapur(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("dirt", { tile: 4, tint: "#7a6c58", normal: 0.6 }), 54, "#6f8f5a");
    room(g, pbr("plaster", { tile: 3, tint: "#e3d6bd", keep: 0.8 }), pbr("planks", { tile: 2, tint: "#b58a58", normal: 0.8 }), { doorZ: [-0.3, 0.7] });
    const wood = paint("#8a6238", 0.85);
    bx(g, 1.5, 0.06, 0.9, -1.2, 0.76, -1.4, wood); for (const [x, z] of [[-1.85, -1.8], [-0.55, -1.8], [-1.85, -1.0], [-0.55, -1.0]]) bx(g, 0.06, 0.73, 0.06, x, 0.36, z, wood);
    bx(g, 0.4, 0.04, 0.4, -2.2, 0.45, -0.7, wood); bx(g, 0.4, 0.5, 0.04, -2.2, 0.72, -0.9, wood);                                                // a chair
    bx(g, 0.9, 0.9, 0.6, -2.4, 0.45, -2.65, paint("#4a4f58", 0.5)); cyl(g, 0.17, 0.17, 0.2, -2.4, 1.0, -2.65, paint("#9aa3ad", 0.4));              // stove, pot
    bx(g, 1.6, 0.05, 0.3, -0.4, 1.7, -2.85, wood); for (const x of [-0.9, -0.5, -0.1, 0.3]) cyl(g, 0.07, 0.06, 0.16, x, 1.8, -2.85, paint("#c9a24a", 0.7), 10);   // a shelf of jars
    bx(g, 1.3, 1.4, 0.05, 1.5, 1.6, -2.97, paint("#e8e3d8", 0.8)); bx(g, 1.1, 1.2, 0.03, 1.5, 1.6, -2.94, glow("#ffd9a8", 1.6));                // the window, open to the sunrise
    bx(g, 0.35, 0.12, 0.14, 2.5, 0.06, 0.2, paint("#2b2b2b", 0.9)); bx(g, 0.35, 0.12, 0.14, 2.5, 0.06, 0.5, paint("#2b2b2b", 0.9));                // his boots by the door
    const warm = new THREE.PointLight("#ffc98a", 40, 9, 2); warm.position.set(1.0, 2.2, -1.0); g.add(warm);
  }
  /** 5. a lecture room: a chalkboard with a tree sketched on it, desks, shelves, a window on a dark sky */
  private kuliah(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("dirt", { tile: 4, tint: "#2c3342", normal: 0.6 }), 55, "#202a46");
    room(g, pbr("plaster", { tile: 3, tint: "#c9cfd6", keep: 0.8 }), pbr("plaster", { tile: 2, tint: "#8d8f94", keep: 0.6 }));
    bx(g, 3.4, 1.4, 0.05, -0.3, 1.6, -2.95, paint("#8a6a44", 0.8)); bx(g, 3.2, 1.2, 0.03, -0.3, 1.6, -2.92, paint("#27483d", 0.95));            // the chalkboard
    const chalk = paint("#f0efe8", 0.9); bx(g, 0.05, 0.8, 0.012, -0.3, 1.45, -2.9, chalk); for (const [x, y, w, r] of [[-0.55, 1.95, 0.45, 0.5], [-0.05, 2.0, 0.5, -0.4], [-0.3, 2.1, 0.4, 0]] as const) { const b = bx(g, w, 0.04, 0.012, x, y, -2.9, chalk); b.rotation.z = r; }
    bx(g, 0.05, 1.5, 0.05, 2.97, 1.6, -0.6, paint("#e8e3d8", 0.8)); bx(g, 0.05, 0.05, 1.3, 2.9, 1.6, -0.6, paint("#e8e3d8", 0.8)); bx(g, 0.05, 1.3, 0.05, 2.9, 1.6, -0.6, paint("#e8e3d8", 0.8)); bx(g, 0.03, 1.3, 1.3, 2.94, 1.6, -0.6, glow("#1b2c66", 1.5));                      // the window on the right wall: before dawn
    for (const x of [-1.8, 0.2, 2.0]) { bx(g, 1.2, 0.05, 0.55, x, 0.75, 0.2, paint("#8a6a44", 0.8)); bx(g, 0.05, 0.72, 0.05, x - 0.5, 0.36, 0.0, paint("#555", 0.5)); bx(g, 0.05, 0.72, 0.05, x + 0.5, 0.36, 0.4, paint("#555", 0.5)); }
    bx(g, 0.2, 0.3, 0.15, 0.2, 0.93, 0.2, paint("#222831", 0.4)); bx(g, 0.08, 0.2, 0.08, 0.2, 1.1, 0.12, paint("#9aa3ad", 0.3, { metal: 0.8 }));        // a microscope on the middle desk
    bx(g, 0.1, 2.2, 1.6, -2.9, 1.1, -1.0, paint("#8a6a44", 0.8)); for (let i = 0; i < 4; i++) cyl(g, 0.07, 0.07, 0.2, -2.8, 0.35 + i * 0.5, -1.0 + (i % 2) * 0.4, paint(["#d9a02c", "#7fb2ff", "#7fd99a", "#d97f7f"][i], 0.5), 10);
    const lamp = new THREE.PointLight("#ffe3b0", 70, 10, 2); lamp.position.set(0, 2.4, -1.0); g.add(lamp);
  }
  /** 6. the rubber plantation: the tapped tree (a trunk with latex vessels inside, named "batang"), a second tree, a ring of trees, two cups */
  private kebun(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("grass", { tile: 4, tint: "#5a7a4c", normal: 0.8 }), 56, "#1d2e3c");
    const path = new THREE.Mesh(new THREE.PlaneGeometry(14, 4).rotateX(-Math.PI / 2), pbr("dirt", { tile: 3, tint: "#8c7b66", normal: 1.0 })); path.position.set(0, 0.02, 0.5); path.receiveShadow = true; g.add(path);
    const bark = paint("#6e5b49", 0.95), leaf = paint("#3f8a3f", 0.9);
    // the tapped tree: a closed shell of bark, a pale core and a ring of latex vessels, all in one group "batang" (CUTAWAY clips it, the vessels show)
    const batang = new THREE.Group(); batang.name = "batang"; g.add(batang);
    cyl(batang, 0.27, 0.31, 7.5, TAP_X, 3.75, -3.0, bark, 24); cyl(batang, 0.21, 0.24, 7.4, TAP_X, 3.75, -3.0, paint("#e0cfa4", 0.9), 24);
    const vm = paint("#fff8ea", 0.5); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; cyl(batang, 0.016, 0.016, 7.3, TAP_X + Math.cos(a) * 0.245, 3.75, -3.0 + Math.sin(a) * 0.245, vm, 6); }
    const daun = new THREE.Group(); daun.name = "daun"; g.add(daun);
    const r1 = rng(3); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + r1(), d = i ? 0.9 + r1() * 0.5 : 0; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), leaf); m.scale.set(1.6, 0.4, 1.3); m.position.set(TAP_X + Math.cos(a) * d, 7.0 + r1() * 0.6, -3.0 + Math.sin(a) * d); m.castShadow = true; daun.add(m); }
    rubberTree(g, TREE2_X, -3.0, { trunk: bark, leaf });
    const gr = paint("#2b1d14", 0.95), gl = Math.hypot(GROOVE.x1 - GROOVE.x0, GROOVE.y1 - GROOVE.y0);
    const alur = bx(g, gl, 0.04, 0.05, (GROOVE.x0 + GROOVE.x1) / 2, (GROOVE.y0 + GROOVE.y1) / 2, GROOVE.z, gr, "alur"); alur.rotation.z = Math.atan2(GROOVE.y1 - GROOVE.y0, GROOVE.x1 - GROOVE.x0);
    const alur2 = bx(g, gl, 0.04, 0.05, TREE2_X + (GROOVE.x0 + GROOVE.x1) / 2 - TAP_X, (GROOVE.y0 + GROOVE.y1) / 2, GROOVE.z, gr, "alur2"); alur2.rotation.z = alur.rotation.z;
    const cup = (x: number, level: (f: number) => number) => {
      const y0 = 0.86; cyl(g, 0.075, 0.06, 0.1, x, y0 + 0.05, -2.62, paint("#d9d4c8", 0.6), 14, true);
      const fill = cyl(g, 0.066, 0.058, 0.09, x, y0 + 0.01, -2.62, paint("#fffaf0", 0.35), 14); this.cups.push({ fill, y0: y0 + 0.01, level });
    };
    cup(GROOVE.x1, (f) => (f >= 1375 ? 0.95 : 0.05 + 0.9 * clamp01((f - 1240) / 135)));            // filled while the latex runs
    cup(TREE2_X + GROOVE.x1 - TAP_X, (f) => (f >= 1375 ? 0.45 : 0.04));                           // at noon: about half
    const sky = new THREE.PointLight("#7f96e0", 260, 40, 2); sky.position.set(0, 9, 3); g.add(sky);                                                     // moonlight from above: the canopy is not black
    const r = rng(9);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) { const x = -15 + i * 3.6 + r() * 1.2, z = -8 - row * 5 - r() * 2; if (Math.abs(x) < 3 && row < 1) continue; rubberTree(g, x, z, { h: 6.5 + r() * 2, trunk: bark, leaf }); }
    for (let i = 0; i < 5; i++) rubberTree(g, -8 + i * 4 + r(), 7 + r() * 3, { h: 6.5 + r() * 1.5, trunk: bark, leaf });
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], c = camAt(id, f);
    const LT = lightingAt({ SHOTS, skyAt }, id, f, REAL_PRESET), P = LT.P;   // the preset of the shot, or the blend of two while the lens looks up (sky morph)
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look), az = rad(LT.sun[0]), el = rad(LT.sun[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.position.copy(focus).addScaledVector(sunDir, 150); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50; sc.near = 20; sc.far = 320; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * 3; this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const FL = FILL[s.light]; this.hemi.color.set(FL.sky); this.hemi.groundColor.set(FL.ground); this.hemi.intensity = FL.hemi;
    this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100)); this.rim.target.position.copy(focus); this.rim.color.set(FL.rim); this.rim.intensity = FL.rimI;
    this.lastSun.copy(sunDir); this.light = s.light;
    this.places.show([{ name: s.place, light: s.light }], t, cam.position);
    this.occ.apply(TAKE.occluderAt(f));
    // the father's headlamp: on from the moment he switches it on until daylight; it follows his head and points where he faces
    const ayah = (SCENES[s.scene] ?? []).find((q) => q.id === "ayah"); let on = 0;
    if (ayah && s.light === "night") { const start = s.place === "teras" ? 52 : 0; on = clamp01((f - s.a - start) / 8); }
    if (ayah && on > 0) {
      const fg = figureAt(ayah, f - s.a), hx = s.at[0] + fg.pos[0], hy = fg.pos[1] + 1.55, hz = s.at[2] + fg.pos[2];
      this.lamp.position.set(hx, hy, hz); this.lamp.target.position.set(hx + Math.sin(fg.face) * 6, hy - 1.7, hz + Math.cos(fg.face) * 6);
    }
    this.lamp.intensity = on * 90;
    // the cups of latex fill up with the story
    for (const cp of this.cups) { const lv = Math.max(0.02, cp.level(f)); cp.fill.scale.y = lv; cp.fill.position.y = cp.y0 + 0.045 * (lv - 1) + 0.0; }
    setSky(this.sky, P, sunDir, cam.position); setClouds(this.clouds, P, sunDir, cam.position, t);
    this.rfog.color.set(P.fog); this.rfog.density = P.fogDensity * 1.2; scene.fog = this.rfog; scene.background = null;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    CARD_K.uGain.value = P.cardGain; setCardLight(P, sunDir);
    // the cast
    const st = stage(id, t, cam.position), used: Actor[] = [];
    st.places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); setPush(a.mat, p.push ?? PUSH_STAND * (p.scale ?? 1));
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); a.mesh.scale.set((p.scale ?? 1) * (p.squash?.[0] ?? 1), (p.scale ?? 1) * (p.squash?.[1] ?? 1), p.scale ?? 1); a.mesh.castShadow = L.actorShadow; used.push(a);
    });
    for (let i = st.places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    const fused: Fx[] = [];
    st.fx.forEach((p, i) => { const e = this.fx(i); e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z); e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); e.mesh.scale.set(p.w, p.h, 1); fused.push(e); });
    for (let i = st.fx.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.held.update(st.held);
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
