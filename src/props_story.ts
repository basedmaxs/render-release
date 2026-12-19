// Story props held in the hands (real 3D, follow the body): the torch of the komandan and the old farmer's hand cart. Plain THREE primitives, nothing to credit.
import * as THREE from "three";
import type { Held } from "./character";

const mat = (c: string, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
const cast = <T extends THREE.Object3D>(o: T): T => { o.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); return o; };
const cyl = (r: number, h: number, m: THREE.Material, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

/** the torch (obor): a stick with a wrapped, glowing head. The flame itself is a Flame in world.ts that rides on TORCH_TIP. */
export const TORCH_UP = 0.62;          // metres from the grip to the top of the head
export const torch = (from?: number): Held => ({
  id: "torch", side: 1, body: true, from, offset: [0.02, 0.12, 0.3], rotation: [-0.1, 0, 0],
  make: () => cast((() => {
    const g = new THREE.Group(), stick = cyl(0.018, 0.9, mat("#6b4a2c")), head = cyl(0.045, 0.2, mat("#2a1a10", 1)), glow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff7a1c" }));
    head.position.y = 0.46; glow.position.y = 0.58; stick.position.y = 0.05; g.add(stick, head, glow); return g;
  })()),
});

/** a two-wheeled hand cart pushed in front of the figure: the handles at the grip, the bed 0.9 m ahead, a sack and a basket of belongings on it. Ground is 0.9 m under the grip. */
export const handCart = (): Held => ({
  id: "cart", side: 1, body: true, offset: [0, 0.05, 0.12], rotation: [0, 0, 0],
  make: () => cast((() => {
    const g = new THREE.Group(), wood = mat("#7a5632", 0.9), dark = mat("#3a2a1c", 0.9), G = -0.95;
    const bed = box(0.78, 0.07, 1.0, wood); bed.position.set(0, G + 0.6, 0.95);
    for (const s of [-1, 1]) { const side = box(0.04, 0.22, 1.0, wood); side.position.set(s * 0.38, G + 0.72, 0.95); g.add(side); const handle = cyl(0.016, 0.8, dark); handle.rotation.x = Math.PI / 2 - 0.1; handle.position.set(s * 0.3, G + 0.78, 0.35); g.add(handle);
      const wheel = cyl(0.3, 0.05, dark, 18); wheel.rotation.z = Math.PI / 2; wheel.position.set(s * 0.42, G + 0.3, 1.05); g.add(wheel); }
    const sack = box(0.42, 0.34, 0.4, mat("#c9b184", 1)); sack.position.set(-0.1, G + 0.82, 0.8);
    const sack2 = box(0.36, 0.28, 0.36, mat("#b99a6a", 1)); sack2.position.set(0.15, G + 0.78, 1.2);
    const basket = cyl(0.2, 0.2, mat("#a9824a", 1), 14); basket.position.set(0.12, G + 0.86, 0.72);
    g.add(bed, sack, sack2, basket); return g;
  })()),
});
