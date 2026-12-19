// The pillar of a `trigger` link (engine/onetake.ts): one dark slab that a world keeps and moves to take.occluderAt(f) every frame (hidden when it returns null).
// Unlit and fog-free on purpose: it must look the same on both sides of the swap, whatever light preset each place has, so the swap hides behind it.
//   world.ts:   occ = new Occluder(); root.add(occ.mesh);      in update(): occ.apply(TAKE.occluderAt(f));
import * as THREE from "three";
import type { OccluderSpec } from "./onetake";
import { NOINK } from "./ink";

export class Occluder {
  mesh: THREE.Mesh; private mat: THREE.MeshBasicMaterial;
  constructor() {
    this.mat = new THREE.MeshBasicMaterial({ color: "#0d0c0b", fog: false, toneMapped: false });
    this.mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.mat); this.mesh.name = "occluder"; this.mesh.visible = false; this.mesh.castShadow = false; this.mesh.receiveShadow = false; this.mesh.frustumCulled = false;
    this.mesh.layers.set(NOINK);   // no ink lines, no ambient occlusion halo: a flat shape
  }
  apply(s: OccluderSpec | null) {
    const m = this.mesh; m.visible = !!s; if (!s) return;
    m.position.set(...s.pos); m.rotation.set(0, s.yaw, 0); m.scale.set(s.w, s.h, s.t); this.mat.color.set(s.color);
  }
}
