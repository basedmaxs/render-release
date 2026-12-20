// World of the "semitake" scaffold: three small places on three islands 5 000 m apart (yard, tower, road), each with ground, props and a ring of far hills (three layers, never empty),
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
import { lookoutTower, jeep } from "./actprops";
import { figureAt } from "./followcam";
import { ROAD, SEAT } from "./choreo";
import type { ColorRig } from "./rich";

const rad = (d: number) => (d * Math.PI) / 180;
const S = (i: number): [number, number, number] => [i * 5000, 0, 0];
type P3 = [number, number, number];
export const loadKit = async () => ({});

const FILL: Record<string, { sky: string; ground: string; hemi: number; rim: string; rimI: number }> = {
  day: { sky: "#5f9dff", ground: "#8fe04f", hemi: 0.28, rim: "#6fe0ff", rimI: 0.9 },
  golden: { sky: "#8b5fe0", ground: "#ff9244", hemi: 0.26, rim: "#ff5aa5", rimI: 1.0 },
  indoor: { sky: "#dcecff", ground: "#b49a78", hemi: 0.2, rim: "#bcd4ff", rimI: 0.5 },
  night: { sky: "#4a5cc0", ground: "#30283a", hemi: 0.3, rim: "#8aa4ff", rimI: 0.8 },
};

/** ground + a ring of far hills: the near layer is the ground, the set is what the place adds, the far layer is the hills */
function land(root: THREE.Group, at: P3, ground: THREE.Material, seed: number, hillColor: string) {
  const g = new THREE.Group(); g.position.set(...at); root.add(g);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), ground); plane.receiveShadow = true; g.add(plane);
  const r = rng(seed), m = paint(hillColor, 1);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + r() * 0.2, d = 120 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m); c.scale.set(w, h, w * 0.8); c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d); g.add(c); }
  return g;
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
  private places: Places; private jeep: THREE.Group | null = null;
  constructor(_kit?: unknown) {
    const R = this.root;
    this.places = new Places(R, [
      { name: "yard", at: S(0), build: (root, _rig, at) => this.yard(root, at) },
      { name: "tower", at: S(1), build: (root, _rig, at) => this.tower(root, at) },
      { name: "road", at: S(2), build: (root, rig, at) => this.road(root, rig, at) },
    ], { keep: 2 });
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
  }
  // ------------------------------------------------------------------ the places
  private yard(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("cobble", { tile: 3.2, tint: "#e9dfcf", normal: 1.1 }), 11, "#6f8f5a");
    const wall = pbr("stone_blocks", { tile: 3, tint: "#e6dccb", keep: 0.7 });
    for (const [x, z, w, d] of [[0, -16, 34, 0.8], [-17, -8, 0.8, 16], [17, -8, 0.8, 16]] as const) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), wall); b.position.set(x, 1.1, z); b.castShadow = b.receiveShadow = true; g.add(b); }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 0.9, 16), paint("#8a5a34", 0.9)); barrel.position.set(-3.4, 0.45, -3.2); barrel.castShadow = true; g.add(barrel);
    for (let i = 0; i < 9; i++) { const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6).rotateX(-Math.PI / 2), paint("#b8742c", 1)); leaf.position.set(-2 + i * 0.5 + Math.sin(i * 7) * 0.2, 0.01, -1.4 + Math.cos(i * 5) * 0.8); g.add(leaf); }   // the leaves she sweeps
  }
  private tower(root: THREE.Group, at: P3) {
    const g = land(root, at, pbr("grass", { tile: 4, tint: "#c9d7a6", normal: 0.8 }), 23, "#5d7a52");
    const t = lookoutTower(); g.add(t);
  }
  private road(root: THREE.Group, rig: ColorRig, at: P3) {
    void rig;
    const g = land(root, at, pbr("dirt", { tile: 4, tint: "#bfae95", normal: 1.0 }), 37, "#3f4f45");
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(120, 5).rotateX(-Math.PI / 2), pbr("sand", { tile: 3, tint: "#d8c8a4", normal: 0.8 })); strip.position.set(0, 0.02, 0); strip.receiveShadow = true; g.add(strip);
    const j = jeep(); j.rotation.y = Math.PI / 2; g.add(j); this.jeep = j;
    const post = paint("#6b4f33", 0.9), disc = paint("#e8e1d2", 0.8);
    for (const x of [1, 4, 7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), post); p.position.set(x, 0.8, -8); g.add(p); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 20).rotateX(Math.PI / 2), disc); d.position.set(x, 1.5, -7.92); g.add(d); }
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
    // the jeep follows its driver (the same path as the choreography)
    if (this.jeep && s.place === "road") { const d = ROAD.find((r) => r.id === "ben")!, p = figureAt(d, f - s.a).pos; this.jeep.position.set(p[0] - SEAT[0], 0, p[2] - SEAT[1]); }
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
