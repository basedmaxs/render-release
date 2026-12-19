// Hand props of this story (plain THREE primitives): a long wooden stirring paddle, a bowl of grated coconut, a block of palm sugar.
import * as THREE from "three";
import type { Held } from "./character";
const mat = (c: string, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
const castAll = <T extends THREE.Object3D>(o: T): T => { o.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); return o; };
const cyl = (r: number, h: number, m: THREE.Material, seg = 14) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

/** pengaduk kayu: for `sweep` (same grip as the broom): the blade reaches into the wajan */
export const paddle = (): Held => ({ id: "paddle", side: 1, offset: [0, -0.05, 0], rotation: [-0.32, 0, 0], body: true, make: () => castAll((() => {
  const g = new THREE.Group(), pole = cyl(0.017, 1.45, mat("#9a6e44")); pole.position.y = 0.075;
  const blade = box(0.2, 0.3, 0.035, mat("#b78552")); blade.position.y = -0.6;
  g.add(pole, blade); return g;
})()) });
/** a bowl with a heap of grated coconut, held at the belly (for `carry`) or in the hand before a throw */
export const bowl = (o: { from?: number; to?: number } = {}): Held => ({ id: "bowl", side: 1, from: o.from, to: o.to, offset: [0, 0, 0.1], rotation: [0, 0, 0], body: true, make: () => castAll((() => {
  const g = new THREE.Group(), b = cyl(0.17, 0.07, mat("#7a5230")); const heap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), mat("#f7f0e2", 0.95)); heap.scale.set(1, 0.5, 1); heap.position.y = 0.05;
  g.add(b, heap); return g;
})()) });
/** two blocks of palm sugar in the hand (for holdUp) */
export const gulaBlock = (o: { from?: number; to?: number } = {}): Held => ({ id: "gula", side: 1, from: o.from, to: o.to, offset: [0, 0.05, 0.05], rotation: [0, 0, 0], body: false, make: () => castAll((() => {
  const g = new THREE.Group(), a = cyl(0.1, 0.06, mat("#7b4521", 0.7)), b = cyl(0.1, 0.06, mat("#8a4f26", 0.7)); b.position.y = 0.065; g.add(a, b); return g;
})()) });
