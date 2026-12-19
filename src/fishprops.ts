// Props of the fish story: things held in a hand (gaff, mallet, steel wire, knife) and the tuna itself. Plain THREE primitives, no files, nothing to credit.
// Held props FOLLOW THE BODY (+z = the way the figure faces), authored like src/actprops.ts: x across the body, y up, +z forward.
import * as THREE from "three";
import type { Held } from "./character";

const mat = (c: string, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
const cast = <T extends THREE.Object3D>(o: T): T => { o.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); return o; };
const cyl = (r: number, h: number, m: THREE.Material, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
type Opt = { id?: string; side?: 1 | -1; from?: number; to?: number; scale?: number };
const held = (o: Opt, id: string, make: () => THREE.Object3D, rotation: [number, number, number] = [0, 0, 0], offset: [number, number, number] = [0, 0, 0]): Held => ({
  id: o.id ?? id, side: o.side ?? 1, from: o.from, to: o.to, scale: o.scale, offset, rotation, body: true, make: () => cast(make()),
});

/** a gaff: a long pole pointing forward with a steel hook at the end: for `push` (pulling a fish in) */
export const gaff = (o: Opt = {}): Held => held(o, "gaff", () => {
  const g = new THREE.Group(), pole = cyl(0.016, 1.7, mat("#8a6a44"), 8); pole.rotation.x = Math.PI / 2; pole.position.z = 0.35;
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 14, Math.PI * 1.25), mat("#b9c2cc", 0.35, 0.8)); hook.position.set(0, -0.06, 1.2); hook.rotation.y = Math.PI / 2;
  g.add(pole, hook); return g;
}, [0.12, 0, 0], [0, -0.02, 0.1]);
/** a small wooden mallet: for `hammer` (the blow that stuns the fish) */
export const mallet = (o: Opt = {}): Held => held(o, "mallet", () => {
  const g = new THREE.Group(), shaft = cyl(0.02, 0.5, mat("#8a6a44"), 8); shaft.position.y = 0.1;
  const head = box(0.07, 0.07, 0.16, mat("#6b4a2a", 0.8)); head.position.y = 0.36;
  g.add(shaft, head); return g;
}, [-0.1, 0, 0]);
/** the steel wire of ikejime: long, thin, pointing forward, a small loop at the grip: for `push` */
export const wire = (o: Opt = {}): Held => held(o, "wire", () => {
  const g = new THREE.Group(), w = cyl(0.006, 1.35, mat("#cfd6de", 0.25, 0.95), 6); w.rotation.x = Math.PI / 2; w.position.z = 0.55;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 14), mat("#cfd6de", 0.25, 0.95)); loop.position.z = -0.12;
  g.add(w, loop); return g;
}, [0.32, 0, 0], [0, -0.03, 0.05]);
/** a long thin sushi knife, the blade forward: for the chef */
export const knife = (o: Opt = {}): Held => held(o, "knife", () => {
  const g = new THREE.Group(), blade = box(0.01, 0.045, 0.42, mat("#dfe5ea", 0.2, 0.95)); blade.position.z = 0.28;
  const handle = box(0.03, 0.035, 0.14, mat("#6b4a2a", 0.8)); handle.position.z = -0.02;
  g.add(blade, handle); return g;
}, [0.15, 0, 0]);
/** a gavel (a small mallet with a round head): for the auctioneer's `hammer` */
export const gavelProp = (o: Opt = {}): Held => held(o, "gavel", () => {
  const g = new THREE.Group(), shaft = cyl(0.014, 0.28, mat("#7a5a3a"), 8); shaft.position.y = 0.04;
  const head = cyl(0.035, 0.1, mat("#4a3426", 0.7), 12); head.rotation.z = Math.PI / 2; head.position.y = 0.2;
  g.add(shaft, head); return g;
}, [-0.1, 0, 0]);

// ------------------------------------------------------------------------------------------------ the tuna
export type Tuna = { group: THREE.Group; mid: THREE.Group; tail: THREE.Group; /** bend the body: a = radians of the swish (0 = straight) */ bend: (a: number) => void };
/** a tuna of length `len` metres, head toward +x, belly down, the origin in the middle of the body. The body is 3 rigid parts (head, middle, tail) so it can swish. */
export function tuna(len = 1.7, o: { back?: string; belly?: string; fin?: string; finlet?: string } = {}): Tuna {
  const back = mat(o.back ?? "#27507c", 0.45, 0.1), belly = mat(o.belly ?? "#dfe6ea", 0.4, 0.1), fin = mat(o.fin ?? "#1d3556", 0.6), finlet = mat(o.finlet ?? "#f2d13a", 0.6);
  const group = new THREE.Group(), L = len;
  const part = (cx: number, rx: number, ry: number, rz: number) => {
    const g = new THREE.Group(); g.position.x = cx;
    const top = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), back), low = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI * 0.58, Math.PI * 0.42), belly);
    for (const m of [top, low]) { m.scale.set(rx, ry, rz); m.castShadow = true; g.add(m); }
    return g;
  };
  const head = part(0.22 * L, 0.27 * L, 0.13 * L, 0.11 * L); group.add(head);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016 * L, 8, 6), mat("#0b0b0b", 0.3)); eye.position.set(0.37 * L, 0.02 * L, 0.085 * L); const eye2 = eye.clone(); eye2.position.z = -0.085 * L; head.add(eye); head.add(eye2);
  const mid = new THREE.Group(); mid.position.x = 0.0; group.add(mid);
  const body = part(-0.1 * L, 0.3 * L, 0.15 * L, 0.12 * L); mid.add(body);
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.05 * L, 0.12 * L, 4), fin); dorsal.position.set(-0.05 * L, 0.17 * L, 0); dorsal.rotation.z = 0.5; dorsal.scale.z = 0.25; mid.add(dorsal);
  const pect = new THREE.Mesh(new THREE.ConeGeometry(0.03 * L, 0.16 * L, 4), fin); pect.position.set(0.1 * L, -0.08 * L, 0.11 * L); pect.rotation.set(0.4, 0, 2.2); pect.scale.y = 0.8; mid.add(pect);
  const pect2 = pect.clone(); pect2.position.z = -0.11 * L; pect2.rotation.set(-0.4, 0, 2.2); mid.add(pect2);
  const tail = new THREE.Group(); tail.position.x = -0.36 * L; mid.add(tail);
  const stalk = part(-0.1 * L, 0.18 * L, 0.06 * L, 0.05 * L); tail.add(stalk);
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.012 * L, 0.03 * L, 4), finlet); f.position.set((-0.02 - i * 0.04) * L, 0.065 * L - i * 0.004 * L, 0); f.rotation.z = Math.PI / 2 + 0.2; tail.add(f); const f2 = f.clone(); f2.position.y *= -1; f2.rotation.z = -Math.PI / 2 - 0.2; tail.add(f2); }
  for (const s of [1, -1]) { const blade = new THREE.Mesh(new THREE.ConeGeometry(0.07 * L, 0.26 * L, 4), fin); blade.position.set(-0.3 * L, s * 0.1 * L, 0); blade.rotation.z = s * 0.5; blade.scale.z = 0.18; tail.add(blade); }
  const bend = (a: number) => { head.rotation.y = -a * 0.25; mid.rotation.y = a * 0.55; tail.rotation.y = a * 0.9; };
  return { group, mid, tail, bend };
}
