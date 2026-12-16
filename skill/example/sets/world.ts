// "sets" example world: every ready-made set + a PBR swatch, one island each (see story.ts). Copy the calls you need into your own world.ts.
import * as THREE from "three";
import { FPS, SHOTS, camAt } from "./story";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real";
import { ColorRig } from "./rich";
import { enrichWorld } from "./rich";
import { stationHallSet, shipDeckSet, galleySet } from "./sets2";
import { canyonSet, hallSet, courtSet, stormSea, SetTick } from "./sets";
import { NOINK } from "./ink";
import { pbr, PBR_NAMES } from "./pbr";
const rad = (d: number) => (d * Math.PI) / 180;
export const loadKit = async () => ({});   // a kit set would be: { rock: await loadPbr("rock_wall_08") } then pbrMaps(kit.rock, { tile: 3 })
export class World {
  root = new THREE.Group(); sunOverride: [number, number] | null = null; lapse: number | null = null;
  lastSun = new THREE.Vector3(0, 1, 0); light: "day" | "golden" | "indoor" | "night" = "day";
  sun = new THREE.DirectionalLight("#fff1dc", 3); hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0.3);
  sky = makeSky(); clouds = makeClouds(); rfog = realFog(REAL_PRESET.day); rig: ColorRig; ticks: SetTick[];
  constructor(_kit?: unknown) {
    const R = this.root; this.rig = new ColorRig(R);
    this.ticks = [canyonSet(R, this.rig, SHOTS[0].at), hallSet(R, this.rig, SHOTS[1].at), courtSet(R, this.rig, SHOTS[2].at), stormSea(R, this.rig, SHOTS[3].at)];
    this.swatch(SHOTS[4].at); this.ticks.push(stationHallSet(R, this.rig, SHOTS[5].at), shipDeckSet(R, this.rig, SHOTS[6].at), galleySet(R, this.rig, SHOTS[7].at));
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    enrichWorld(R);
  }
  swatch(at: [number, number, number]) {
    const g = new THREE.Group(); g.position.set(...at); this.root.add(g);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), pbr("grass", { tile: 2.5, macro: 0.4 })); gr.receiveShadow = true; g.add(gr);
    PBR_NAMES.forEach((n, i) => { const x = -9 + (i % 5) * 4.5, z = i < 5 ? -3 : 3; const m = pbr(n, { tile: n === "strata" ? 4 : 1.6 }); const b = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), m); b.position.set(x, 1.8, z); b.castShadow = b.receiveShadow = true; g.add(b); });
    const sp = new THREE.Mesh(new THREE.SphereGeometry(1.4, 48, 32), pbr("cobble", { tile: 1.2 })); sp.position.set(0, 1.4, 8); sp.castShadow = true; g.add(sp);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], P = REAL_PRESET[s.light], c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look), az = rad(s.sun[0]), el = rad(s.sun[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.position.copy(focus).addScaledVector(sunDir, 150); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 20; sc.far = 320; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.05; this.sun.color.set(P.sunCol); this.sun.intensity = s.light === "indoor" ? 0 : P.sunI;
    this.hemi.intensity = s.light === "indoor" ? 0.35 : 0.28; this.lastSun.copy(sunDir); this.light = s.light;
    this.rig.apply(s.light, t); for (const k of this.ticks) k.tick(t, cam.position);
    setSky(this.sky, P, sunDir, cam.position); setClouds(this.clouds, P, sunDir, cam.position, t);
    this.rfog.color.set(P.fog); this.rfog.density = P.fogDensity * 1.0; scene.fog = this.rfog; scene.background = null;
    return focus;
  }
}
