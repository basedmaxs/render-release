// The parang (machete) of the story: a hand prop (cold steel or glowing red) and the shape the world places on the anvil, in the banana trunk and in the macro stage.
// Authored with +z forward (the blade points where the figure faces), the grip in the middle of the handle, the edge DOWN.
import * as THREE from "three";
import type { Held } from "./character";

export const bladeShape = (len = 0.5, depth = 0.055) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.022 * (depth / 0.055));
  s.lineTo(len * 0.86, 0.03 * (depth / 0.055));
  s.quadraticCurveTo(len * 1.04, 0.03 * (depth / 0.055), len * 1.02, -0.004 * (depth / 0.055));    // the clipped point
  s.quadraticCurveTo(len * 0.94, -depth * 0.78, len * 0.62, -depth * 0.93);                         // the belly
  s.lineTo(0, -depth * 0.62);
  s.closePath();
  return s;
};
/** steel blade geometry, along +z, edge down, thickness along x (centred) */
export const bladeGeom = (len = 0.5, depth = 0.055, thick = 0.008) => {
  const g = new THREE.ExtrudeGeometry(bladeShape(len, depth), { depth: thick, bevelEnabled: false });
  g.translate(0, 0, -thick / 2); g.rotateY(-Math.PI / 2); return g;
};
export const steelMat = (hot = 0) => new THREE.MeshStandardMaterial({
  color: hot > 0 ? "#6a2a1a" : "#b9c0c8", roughness: hot > 0 ? 0.55 : 0.3, metalness: hot > 0 ? 0.3 : 0.85, emissive: hot > 0 ? "#ff5a12" : "#000000", emissiveIntensity: hot > 0 ? 2.4 * hot : 0,
});
/** a whole parang along +z: wooden handle behind the origin, blade in front */
export const parangMesh = (hot = 0, scale = 1) => {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.85 });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.16), wood); handle.position.set(0, 0, -0.06);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.012), new THREE.MeshStandardMaterial({ color: "#3a3a40", roughness: 0.5, metalness: 0.6 })); guard.position.set(0, 0, 0.025);
  const blade = new THREE.Mesh(bladeGeom(0.5, 0.06, 0.008), steelMat(hot)); blade.position.set(0, 0, 0.03);
  g.add(handle, guard, blade); g.scale.setScalar(scale); g.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); return g;
};
/** the parang in a hand (rides the body: its point goes where the figure faces) */
export const parang = (id: string, hot: number, o: { from?: number; to?: number; side?: 1 | -1; scale?: number } = {}): Held => ({
  id, side: o.side ?? 1, from: o.from, to: o.to, body: true, scale: o.scale, offset: [0, 0, 0.02], rotation: [0, 0, 0], make: () => parangMesh(hot),
});
