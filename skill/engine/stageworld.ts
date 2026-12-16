// StageWorld (v18.5): the World class that the new examples (village, hall, temple, bazaar) share, so an example's world.ts is a few lines.
// It is example/kereta/world.ts without the train: update(id, f, camera, scene) poses the camera, aims the shadow-casting sun, sets sky / fog / grade from
// REAL_PRESET[shot.light], switches the coloured lights (ColorRig) and places the cast. Pure function of (id, f).
// Contract with main.js: World.root, World.update(...) -> look target, World.lastSun, World.light, sunOverride, lapse.
// The example supplies: story.ts (FPS, SHOTS, camAt), cast.ts (stage), and a build function that fills the root and returns { rig, tick }.
import * as THREE from "three";
import { FPS, SHOTS, camAt } from "./story";
import { LIGHTS } from "./lights";
import { CHAR } from "./shade";
import { NOINK } from "./ink";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade";
import { overlapLint, CardAt } from "./overlap";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real";
import { Pool, Actor, Fx, HeldRig } from "./cardstage";
import { stage } from "./cast";
import { enrichWorld, RICH, ColorRig } from "./rich";
import type { FxSystem } from "./fx";

const LINT = typeof location !== "undefined" && location.hash.includes("overlap"), LINT_SEEN = new Set<string>();
const rad = (d: number) => (d * Math.PI) / 180;
/** v18.4 coloured fill per light preset: hemisphere sky / ground colours and the colour of the form-light behind the subjects */
const FILL: Record<string, { sky: string; ground: string; hemi: number; rim: string; rimI: number }> = {
  day: { sky: "#5f9dff", ground: "#8fe04f", hemi: 0.28, rim: "#6fe0ff", rimI: 0.9 },
  golden: { sky: "#8b5fe0", ground: "#ff9244", hemi: 0.26, rim: "#ff5aa5", rimI: 1.0 },
  indoor: { sky: "#dcecff", ground: "#b49a78", hemi: 0.2, rim: "#bcd4ff", rimI: 0.5 },
  night: { sky: "#4a5cc0", ground: "#30283a", hemi: 0.3, rim: "#8aa4ff", rimI: 0.8 },
};
/** what an example's build function returns: the coloured-light rig (call rig.apply is done here) and an optional per-frame animation */
export type Built = { rig?: ColorRig; tick?: (id: number, f: number, t: number) => void;
  /** v19 STYLIZED REALISM (engine/fx.ts): smoke / steam / fire of this world; updated here every frame with the camera and the shot's light */ fx?: FxSystem };
export type StageOpts = {
  /** fill `root` with the world (Blockout parts, props, labels, lights) */
  build: (root: THREE.Group, kit: unknown) => Built;
  /** half-width in metres of the sun's shadow box in shot `id` (default 60; a room: about its length) */
  shadowR?: (id: number) => number;
  /** multiplier on the preset's fog density (default 1.4, the outdoor diorama value; a room wants 0.2) */
  fog?: number;
  /** how far the sun sits from the look target (default 150; the shadow camera far plane follows) */
  sunDist?: number;
};

export class StageWorld {
  root = new THREE.Group();
  /** TIMELAPSE (modes.ts timelapseAt, set by main.js each frame): sun [az, el] that replaces ShotDef.sun, and the lapse progress 0..1 for your own drivers */
  sunOverride: [number, number] | null = null; lapse: number | null = null;
  lastSun = new THREE.Vector3(0, 1, 0); light: "day" | "golden" | "indoor" | "night" = "day";
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = []; private held = new HeldRig(this.root);
  private rim = new THREE.DirectionalLight("#bcd4ff", 0);   // cool back light, no shadow: separates forms from the background
  private sun = new THREE.DirectionalLight("#fff1dc", 3); private hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
  private sky = makeSky(); private clouds = makeClouds(); private rfog = realFog(REAL_PRESET.day);
  private built: Built; private o: StageOpts;
  constructor(kit: unknown, o: StageOpts) {
    this.o = o;
    const R = this.root;
    this.built = o.build(R, kit ?? {});
    R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    enrichWorld(R);   // world-space surface detail on every material built so far (cards and effects are created later and stay untouched); #norich = off
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], P = REAL_PRESET[s.light], o = this.o;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    // sun (world-absolute): the shadow box follows the look target
    const sv = this.sunOverride ?? s.sun, az = rad(sv[0]), el = rad(sv[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const D = o.sunDist ?? 150;
    this.sun.position.copy(focus).addScaledVector(sunDir, D); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera, R = o.shadowR ? o.shadowR(id) : 60; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = Math.max(1, D - 130); sc.far = D + 170; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * Math.max(1, R / 20);
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const FL = FILL[s.light]; this.hemi.color.set(FL.sky); this.hemi.groundColor.set(FL.ground); this.hemi.intensity = RICH ? FL.hemi : 0;
    this.lastSun.copy(sunDir); this.light = s.light;
    // rim: from the far side of the sun, low
    this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100)); this.rim.target.position.copy(focus);
    if (RICH) { this.rim.color.set(FL.rim); this.rim.intensity = FL.rimI; } else { this.rim.color.set(s.light === "golden" ? "#ffc9a0" : "#bcd4ff"); this.rim.intensity = s.light === "golden" ? 0.9 : 0.7; }
    this.built.rig?.apply(s.light, t);   // lamps, windows, bulbs for this shot's light preset (engine/rich.ts); everything off with #norich
    setSky(this.sky, P, sunDir, cam.position); setClouds(this.clouds, P, sunDir, cam.position, t);
    this.rfog.color.set(P.fog); this.rfog.density = P.fogDensity * (o.fog ?? 1.4); scene.fog = this.rfog; scene.background = null;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    CARD_K.uGain.value = P.cardGain; setCardLight(P, sunDir);   // v18.9: the figures take the world's light (docs/lighting-match.md)
    this.built.fx?.update(t, cam, { sunDir, sunCol: P.sunCol, sky: FL.sky, ground: FL.ground, name: s.light });   // v19: smoke / fire billboards take this shot's sun and sky
    this.built.tick?.(id, f, t);   // the example's own animation: pure function of (shot, frame)
    // the cast
    const st = stage(id, t, cam.position), used: Actor[] = [];
    st.places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); setPush(a.mat, p.push ?? PUSH_STAND * (p.scale ?? 1));
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); a.mesh.scale.set((p.scale ?? 1) * (p.squash?.[0] ?? 1), (p.scale ?? 1) * (p.squash?.[1] ?? 1), p.scale ?? 1); a.mesh.castShadow = L.actorShadow; used.push(a);
    });
    if (LINT) overlapLint(this.root, st.places.filter((p) => p.geo !== "swing").map((p): CardAt => ({ key: p.key.split("|")[1] ?? p.key, x: p.x, y: p.y, z: p.z, scale: p.scale ?? 1, yaw: p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z) })), LINT_SEEN);   // URL hash #overlap: card-vs-prop lint (overlap.ts)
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
