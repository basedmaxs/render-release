// PLACES (v24.3): one island per place, but only the places a frame needs are built, visible, lit and ticked.
// Before this every `xxxSet(root, rig, at)` was built at boot, every light of every island stayed in the shader (lights are never frustum-culled) and every
// set was ticked and traversed on every frame, whichever place the shot was in. With 6 places that is 6 x the lights, ticks and memory for one picture.
//
//   const places = new Places(this.root, [
//     { name: "canyon", at: S(0), build: canyonSet },          // any (root, rig, at) => SetTick
//     { name: "swatch", at: S(4), build: (root, _rig, at) => { swatch(root, at); } },
//   ], { keep: 2 });
//   // every frame, in World.update():
//   places.show([{ name: shot.place, light: shot.light }], t, cam.position);
//
// What `show()` does, in this order:
//   1. builds a place the first time it is asked for (lazy: a render chunk that never visits a place never builds it; `lazy: false` builds all at boot)
//   2. every place that is not asked for gets `node.visible = false`: a hidden subtree is skipped by the renderer, the shadow pass, N8AO and the ink pass,
//      and its lights leave the shader (an invisible parent hides its lights)
//   3. applies the light preset (ColorRig.apply) and ticks ONLY the visible places; every place has its own ColorRig, so `rig.swap()` only scans its own island
//   4. evicts: when more than `keep` places are built, the ones that were visible longest ago are disposed (geometries and materials; shared PBR texture
//      maps stay in their cache) and rebuilt if the story comes back. Frames are pure functions, so a rebuilt place looks exactly like the first time.
// A place that is built by a Set function must put everything it makes under the `root` it is given (all ready-made sets do).
import * as THREE from "three";
import { ColorRig, enrichWorld } from "./rich";
import type { SetTick } from "./sets";
import type { LightName } from "./lights";

export type V3 = [number, number, number];
export type PlaceDef = { name: string; at: V3; build: (root: THREE.Group, rig: ColorRig, at: V3) => SetTick | void };
export type Show = { name: string; light: LightName };
type Entry = { def: PlaceDef; node: THREE.Group | null; rig: ColorRig | null; tick: SetTick | null; seen: number; builds: number };
export type PlaceStats = { built: string[]; visible: string[]; lights: number; meshes: number; builds: Record<string, number> };

export class Places {
  private map = new Map<string, Entry>(); private clock = 0;
  readonly keep: number;
  constructor(public root: THREE.Group, defs: PlaceDef[], opt: { keep?: number; lazy?: boolean } = {}) {
    this.keep = Math.max(1, opt.keep ?? 2);
    for (const d of defs) { if (this.map.has(d.name)) throw new Error(`Places: the place "${d.name}" is defined twice`); this.map.set(d.name, { def: d, node: null, rig: null, tick: null, seen: -1, builds: 0 }); }
    if (opt.lazy === false) for (const e of this.map.values()) this.build(e);
  }
  has(name: string) { return this.map.has(name); }
  names() { return [...this.map.keys()]; }
  private build(e: Entry) {
    if (e.node) return;
    const node = new THREE.Group(); node.name = `place:${e.def.name}`; node.visible = false; this.root.add(node);
    const rig = new ColorRig(node);                                  // lights of this place live under its node: hidden with it
    e.tick = (e.def.build(node, rig, e.def.at) || null) as SetTick | null; e.node = node; e.rig = rig; e.builds++;
    enrichWorld(node);                                               // materials are patched once (enrichMaterial is a no-op the second time)
  }
  private evict(e: Entry) {
    if (!e.node) return;
    e.node.traverse((o) => {
      const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose();
      for (const mat of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) mat.dispose();   // textures are NOT disposed: pbr() shares them between places
      const im = o as THREE.InstancedMesh; if (im.isInstancedMesh) im.dispose();
    });
    this.root.remove(e.node); e.node = null; e.rig = null; e.tick = null;
  }
  /** show exactly these places for this frame; returns nothing, throws on an unknown name (a typo would otherwise render an empty world) */
  show(want: Show[], t: number, cam: THREE.Vector3) {
    this.clock++;
    for (const w of want) { const e = this.map.get(w.name); if (!e) throw new Error(`Places: unknown place "${w.name}" (known: ${this.names().join(", ")})`); this.build(e); }
    const on = new Set(want.map((w) => w.name));
    for (const [name, e] of this.map) { if (e.node) e.node.visible = on.has(name); if (on.has(name)) e.seen = this.clock; }
    const built = [...this.map.values()].filter((e) => e.node).sort((a, b) => b.seen - a.seen);
    for (const e of built.slice(this.keep)) if (!on.has(e.def.name)) this.evict(e);
    for (const w of want) { const e = this.map.get(w.name)!; e.rig!.apply(w.light, t); e.tick?.tick(t, cam); }
  }
  /** the group of a built place (undefined while it is not built): for noInkFallback and for tests */
  nodeOf(name: string) { return this.map.get(name)?.node ?? undefined; }
  stats(): PlaceStats {
    const built: string[] = [], visible: string[] = [], builds: Record<string, number> = {}; let lights = 0, meshes = 0;
    for (const [n, e] of this.map) { builds[n] = e.builds; if (!e.node) continue; built.push(n); if (e.node.visible) visible.push(n); }
    this.root.traverseVisible((o) => { if ((o as THREE.Light).isLight) lights++; if ((o as THREE.Mesh).isMesh) meshes++; });
    return { built, visible, lights, meshes, builds };
  }
}
