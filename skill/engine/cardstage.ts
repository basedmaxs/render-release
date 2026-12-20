// Character cards (v24): the canvas pool, the lit flat cards (Actor), effect cards (Fx) and stageScene(), which turns a scene's CharSpec list (choreo.ts)
// into cards for one frame. The people are cast2d (character.ts); an example's cast.ts keeps only its stage().
import * as THREE from "three";
import { Pen } from "./toon";
import { fxContact } from "./cardfx";
import { castAt, CARDBOX, UNIT, type CharSpec, type HeldAt } from "./character";
import { FPS } from "./story";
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
/** the card of a person: CARDBOX.W x CARDBOX.H design units (1 unit = UNIT metres at scale 1), feet at design y = CARDBOX.SOLE, so the plane's bottom edge sits 75 units below the ground */
const BODY = (() => { const g = new THREE.PlaneGeometry(CARDBOX.W * UNIT, CARDBOX.H * UNIT); g.translate(0, (CARDBOX.SOLE - (CARDBOX.H / 2 - CARDBOX.PAD)) * UNIT, 0); return g; })();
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
  scale?: number; squash?: [number, number]; yaw?: number; size?: [number, number, number];
  /** depth push toward the camera in metres (cardshade.ts): default 0.3 x scale standing, 0.5 x scale seated; 0 = the figure really stands behind that edge */
  push?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

export type Stage = { places: Place[]; fx: FxPlace[]; held: HeldAt[] };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** card resolution by distance (in heights of the figure): drawing scale k, canvas = CARDBOX.W x CARDBOX.H design units x k */
export const tier = (d: number): [number, number, number] => { const k = d < 3.2 ? 2.0 : d < 6.5 ? 1.4 : 0.8; return [Math.round(CARDBOX.W * k), Math.round(CARDBOX.H * k), k]; };
export const tmp = new THREE.Vector3();
export const contact = (x: number, y: number, z: number, sc = 1): FxPlace => ({ key: "blob|contact|#5b5a72", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5b5a72"), x, y: y + 0.012, z, w: 0.6 * sc, h: 0.45 * sc, flat: true });

/** stage() for a story whose characters are CharSpec lists: SCENES[sceneOfShot(shot)] (choreo.ts) played in SHOT-LOCAL frames, drawn from where the camera is. Every standing figure gets a contact shadow. */
export const stageScene = (id: number, t: number, camPos: THREE.Vector3, shots: { a: number; at?: [number, number, number] }[], scenes: Record<string, CharSpec[]>, sceneOf: (s: any) => string): Stage => {
  const out: Stage = { places: [], fx: [], held: [] }, s = shots[id - 1], lf = Math.round(t * FPS) - s.a;
  // v25: a shot may carry `at` (the island of its place, engine/onetake.ts): the choreography stays in the place's OWN metres, the cards are put on the island
  const off = s.at ?? [0, 0, 0], cam = { x: camPos.x - off[0], y: camPos.y - off[1], z: camPos.z - off[2] };
  for (const spec of scenes[sceneOf(s)] ?? []) {
    const c = castAt(spec, lf, cam), [w, h, k] = tier(Math.hypot(cam.x - c.x, cam.y - (c.y + 1.1 * c.scale), cam.z - c.z) / c.scale);
    out.places.push({ key: c.key, x: c.x + off[0], y: c.y + off[1], z: c.z + off[2], scale: c.scale, squash: c.squash, push: pushOf(c.sit ? "sit" : "stand", c.scale), size: [w, h, k],
      draw: (p) => { const g = p.g; g.save(); g.translate(CARDBOX.PAD + 30, CARDBOX.PAD); c.draw(g); g.restore(); } });
    if (!c.sit) out.fx.push(contact(c.gx + off[0], off[1], c.gz + off[2], c.scale));   // the pool of shade stays on the floor under a hop
    out.held.push(...c.held.map((h) => ({ ...h, x: h.x + off[0], y: h.y + off[1], z: h.z + off[2] })));
  }
  return out;
};

/** the real 3D props that characters hold (CharSpec.hold): built once by their `make`, then moved to the hand every frame; hidden when not held */
export class HeldRig {
  private objs = new Map<string, { g: THREE.Group; o: THREE.Object3D }>();
  constructor(private root: THREE.Object3D) {}
  update(held: HeldAt[]) {
    const seen = new Set<string>();
    for (const h of held) {
      let e = this.objs.get(h.id);
      if (!e) { const g = new THREE.Group(), o = h.make(); g.add(o); this.root.add(g); e = { g, o }; this.objs.set(h.id, e); }
      e.g.visible = true; e.g.position.set(h.x, h.y, h.z); e.g.rotation.set(0, h.yaw, 0); e.o.rotation.set(...h.rotation); e.g.scale.setScalar(Math.max(1e-4, h.scale));
      seen.add(h.id);
    }
    for (const [id, e] of this.objs) if (!seen.has(id)) e.g.visible = false;
  }
}
