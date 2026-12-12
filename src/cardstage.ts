// Character cards shared by the v18.5 examples (village, hall, temple, bazaar): the canvas pool, the lit flat cards (Actor), effect cards (Fx),
// person() / contact() and the blink helper. Same machinery as example/kereta/cast.ts; an example's cast.ts keeps only its cast and its stage().
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxContact, withSeat, Outfit, Expr, FrontOpts } from "./toon";
import { figure, Fig } from "./figure";
import { warnStaging } from "./staging";
import type { Track } from "./action";
import { FPS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed, Theme } from "./wardrobe";
import { STORY_SLUG } from "./slug";
import { withIdle, warnIfFrozen } from "./idle";
import { NOINK } from "./ink";
import { cardShade, cardShadowProxy, blobMaterial, pushOf, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = cardShadowProxy(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));   // v18.9: sun-facing, offset shadow caster
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
  /** depth push toward the camera in metres (cardshade.ts): default 0.3 x scale standing, 0.5 x scale seated; 0 = the figure really stands behind that edge */
  push?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };


export type Stage = { places: Place[]; fx: FxPlace[] };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const q = (v: number, n = 40) => Math.round(v * n) / n;
export const tier = (d: number): [number, number, number] => (d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [480, 800, 0.8]);
/** eyelid 0 open .. 1 shut: 4-frame blinks every 0.5-2.3 s */
export const LID = [0.5, 1, 1, 0.5];
export const lidAt = (t: number, i: number) => { const f = Math.round(t * FPS); let s = Math.round(-60 * hh(i, 9)); for (let n = 0; n < 400 && s <= f; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); } return 0; };
export const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
export const tmp = new THREE.Vector3();
export const person = (cam: THREE.Vector3, key: string, o: Outfit, fo: FrontOpts, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  fo = { rig: true, ...fo };   // v19: arms and legs come from the 3D skeleton (skeleton.ts) unless a story passes rig: false
  fo = withSeat(fo, scale);   // fo.seat is in world metres
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  warnIfFrozen(`stage:${key}`, fo.mode, fo.idle, fo.still);
  return { key: `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, push: pushOf(fo.mode, scale), draw: (p) => bodyFront(p, o, { ...fo, seed }), size: [w, h, k] };
};
export const contact = (x: number, y: number, z: number, sc = 1): FxPlace => ({ key: "blob|contact|#5b5a72", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5b5a72"), x, y: y + 0.012, z, w: 0.6 * sc, h: 0.45 * sc, flat: true });

// ---------------- v20.3: figures that follow a choreography track (choreo.ts) ----------------
/** one figure from figure() (engine/figure.ts): a front / 3/4 / back card, or the side-view walker (bodySide, Place.mirror: the world applies scale.x = -scale) */
export const personFig = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);   // fo.seat is in world metres
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`stage:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`stage:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};
/** name -> outfit, a stable index (blink and idle phase) and a seed (small drawing jitter) of the cast table */
export type Who = Record<string, { o: Outfit; i: number; seed: number; expr?: Expr }>;
/** stage() for a story whose characters follow tracks: SCENES[sceneOfShot(shot)] (choreo.ts) played in SHOT-LOCAL frames, drawn from where the camera is. Every figure gets a contact shadow. */
export const stageScene = (id: number, t: number, camPos: THREE.Vector3, shots: { a: number }[], scenes: Record<string, Track[]>, sceneOf: (s: any) => string, who: Who): Stage => {
  const out: Stage = { places: [], fx: [] }, s = shots[id - 1], lf = Math.round(t * FPS) - s.a;
  for (const tr of scenes[sceneOf(s)] ?? []) {
    const w = who[tr.name], pose = tr.at(lf), fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: w.expr });
    out.places.push(personFig(camPos, tr.name, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, pose.scale));   // the pool of shade stays on the floor under a hop
  }
  return out;
};
