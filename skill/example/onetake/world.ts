// "onetake" example world: six places on six islands 5 000 m apart, one pillar for the trigger links. Only the place of the current shot is built, shown, lit and ticked (engine/places.ts).
import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt } from "./story";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real";
import { Places } from "./places";
import { Occluder } from "./occluder";
import { shipDeckSet, galleySet } from "./sets2";
import { canyonSet, hallSet, courtSet, stormSea } from "./sets";
import { NOINK } from "./ink";
const rad = (d: number) => (d * Math.PI) / 180;
const S = (i: number): [number, number, number] => [i * 5000, 0, 0];
export const loadKit = async () => ({});
export class World {
  root = new THREE.Group(); sunOverride: [number, number] | null = null; lapse: number | null = null;
  lastSun = new THREE.Vector3(0, 1, 0); light: "day" | "golden" | "indoor" | "night" = "day";
  sun = new THREE.DirectionalLight("#fff1dc", 3); hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0.3);
  sky = makeSky(); clouds = makeClouds(); rfog = realFog(REAL_PRESET.day); places: Places; occ = new Occluder();
  constructor(_kit?: unknown) {
    const R = this.root;
    this.places = new Places(R, [
      { name: "canyon", at: S(0), build: canyonSet }, { name: "court", at: S(1), build: courtSet }, { name: "hall", at: S(2), build: hallSet },
      { name: "sea", at: S(3), build: stormSea }, { name: "deck", at: S(4), build: shipDeckSet }, { name: "galley", at: S(5), build: galleySet },
    ], { keep: 2 });
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.occ.mesh);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], P = REAL_PRESET[s.light], c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look), az = rad(s.sun[0]), el = rad(s.sun[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.position.copy(focus).addScaledVector(sunDir, 150); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 20; sc.far = 320; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.05; this.sun.color.set(P.sunCol); this.sun.intensity = s.light === "indoor" ? 0 : P.sunI;
    this.hemi.intensity = s.light === "indoor" ? 0.35 : 0.28; this.lastSun.copy(sunDir); this.light = s.light;
    this.places.show([{ name: s.place, light: s.light }], t, cam.position);
    this.occ.apply(TAKE.occluderAt(f));
    setSky(this.sky, P, sunDir, cam.position); setClouds(this.clouds, P, sunDir, cam.position, t);
    this.rfog.color.set(P.fog); this.rfog.density = P.fogDensity * 1.0; scene.fog = this.rfog; scene.background = null;
    return focus;
  }
}
