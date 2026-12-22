// World of the "narrator" scaffold (real look only): a quiet meadow, two shots, day. update(id, f, camera, scene) poses the camera,
// aims the shadow-casting sun, sets sky / fog / grade from REAL_PRESET[shot.light] and places the cast. Pure function of (id, f).
// Contract with main.js: World.root, World.update(...) -> look target, World.lastSun, World.light; loadKit() is optional (this world needs none).
import * as THREE from "three";
import { FPS, SHOTS, camAt } from "./story";
import { LIGHTS } from "./lights";
import { CHAR } from "./shade";
import { NOINK } from "./ink";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade";
import { overlapLint, CardAt } from "./overlap";
const LINT = typeof location !== "undefined" && location.hash.includes("overlap"), LINT_SEEN = new Set<string>();
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast";
import { buildMeadow, Handles } from "./build";
import { enrichWorld, RICH } from "./rich";

const rad = (d: number) => (d * Math.PI) / 180;
/** coloured fill per light preset: hemisphere sky / ground colours (the cool sky and the warm or green bounce), and the colour of the form-light behind the subjects.
 *  The sun stays the key; these colour the SHADOW side. Day: blue sky + grass-green bounce + cyan rim. Golden: violet sky + orange bounce + hot-pink rim. */
const FILL: Record<string, { sky: string; ground: string; hemi: number; rim: string; rimI: number }> = {
  day: { sky: "#5f9dff", ground: "#8fe04f", hemi: 0.28, rim: "#6fe0ff", rimI: 0.9 },
  golden: { sky: "#8b5fe0", ground: "#ff9244", hemi: 0.26, rim: "#ff5aa5", rimI: 1.0 },
  indoor: { sky: "#dcecff", ground: "#b49a78", hemi: 0.2, rim: "#bcd4ff", rimI: 0.5 },
  night: { sky: "#4a5cc0", ground: "#30283a", hemi: 0.3, rim: "#8aa4ff", rimI: 0.8 },
};

export class World {
  root = new THREE.Group();
  /** TIMELAPSE (modes.ts timelapseAt, set by main.js each frame): sun [az, el] that replaces ShotDef.sun, and the lapse progress 0..1 for your own drivers (water, crowd, doors) */
  sunOverride: [number, number] | null = null; lapse: number | null = null;
  lastSun = new THREE.Vector3(0, 1, 0); light: "day" | "golden" | "indoor" | "night" = "day";
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = []; private held = new HeldRig(this.root);
  private rim = new THREE.DirectionalLight("#bcd4ff", 0);   // cool back light, no shadow: separates forms from the background (form light)
  private sun = new THREE.DirectionalLight("#fff1dc", 3); private hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
  private sky = makeSky(); private clouds = makeClouds(); private rfog = realFog(REAL_PRESET.day);
  private h: Handles;
  constructor(_kit?: unknown) {
    const R = this.root;
    this.h = buildMeadow(R);
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    enrichWorld(R);   // world-space surface detail on every material built so far (cards and effects are created later and stay untouched); #norich = off
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], P = REAL_PRESET[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    // sun (world-absolute): the shadow box follows the look target, 120 m wide
    const sv = this.sunOverride ?? s.sun, az = rad(sv[0]), el = rad(sv[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.position.copy(focus).addScaledVector(sunDir, 150); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera, R = 60; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 20; sc.far = 320; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * 3;
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const FL = FILL[s.light]; this.hemi.color.set(FL.sky); this.hemi.groundColor.set(FL.ground); this.hemi.intensity = RICH ? FL.hemi : 0;
    this.lastSun.copy(sunDir); this.light = s.light;
    // rim: from the far side of the sun, low; weaker in golden hour (warm sky) and stronger by day
    this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100)); this.rim.target.position.copy(focus);
    if (RICH) { this.rim.color.set(FL.rim); this.rim.intensity = FL.rimI; } else { this.rim.color.set(s.light === "golden" ? "#ffc9a0" : "#bcd4ff"); this.rim.intensity = s.light === "golden" ? 0.9 : 0.7; }
    this.h.rig.apply(s.light, t);   // lamps for this shot's light preset (engine/rich.ts); everything off with #norich
    setSky(this.sky, P, sunDir, cam.position); setClouds(this.clouds, P, sunDir, cam.position, t);
    this.rfog.color.set(P.fog); this.rfog.density = P.fogDensity * 1.4; scene.fog = this.rfog; scene.background = null;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    CARD_K.uGain.value = P.cardGain; setCardLight(P, sunDir);   // the figures take the world's light (docs/lighting-match.md)
    // everything that moves is a pure function of (shot, frame): here only the flag sways
    for (const fl of this.h.flags) fl.rotation.y = Math.sin(t * 2.2 + fl.position.x) * 0.12;
    // the cast
    const st = stage(id, t, cam.position), used: Actor[] = [];
    st.places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); setPush(a.mat, p.push ?? PUSH_STAND * (p.scale ?? 1));
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); a.mesh.scale.set((p.scale ?? 1) * (p.squash?.[0] ?? 1), (p.scale ?? 1) * (p.squash?.[1] ?? 1), p.scale ?? 1); a.mesh.castShadow = L.actorShadow; used.push(a);
    });
    if (LINT) overlapLint(this.root, st.places.map((p): CardAt => ({ key: p.key.split("|")[1] ?? p.key, x: p.x, y: p.y, z: p.z, scale: p.scale ?? 1, yaw: p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z) })), LINT_SEEN);   // URL hash #overlap: card-vs-prop lint (overlap.ts)
    for (let i = st.places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    const fused: Fx[] = [];
    st.fx.forEach((p, i) => {
      const e = this.fx(i); e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); e.mesh.scale.set(p.w, p.h, 1); fused.push(e);
    });
    for (let i = st.fx.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.held.update(st.held);   // props in the characters' hands (CharSpec.hold)
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
