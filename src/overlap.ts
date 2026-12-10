// OVERLAP LINT (opt-in, URL hash #overlap): warns when a figure's card passes through a prop of the scene.
// A card is a flat plane. cardshade.ts pushes its depth toward the camera (Place.push) so a bench, a bicycle or a table edge close to the plane never cuts the
// figure, but the figure still stands INSIDE that prop in space: a prop that crosses the card sideways, or a push that is too small, shows up as a cut. This lints
// the setup instead of waiting for you to see it: each card is a box (a torso wide, the figure's height, +-0.12 m thick, in the card's own frame) tested against the
// bounding box of every ordinary mesh of the scene. Run:  HASH="#overlap" node render.mjs stills 0,60,120 2>&1 | grep OVERLAP
// Set `mesh.userData.soft = true` on a prop a figure may sink into on purpose (a sofa cushion, a beanbag): it is skipped.
// Not tested: floors, walls and meshes larger than 6 m in any axis (the box would hide the real shape), cards, FX, sprites; geometry merged into one big mesh is
// not seen either (name the props or keep them as separate meshes if you want them linted).
import * as THREE from "three";

export type CardAt = { key: string; x: number; y: number; z: number; scale: number; yaw: number };
const MIN = 0.03, MIN_AREA = 0.012, MIN_Z = 0.04, MAXSIZE = 6, boxes = new WeakMap<THREE.Object3D, THREE.Box3 | null>();
const inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), c = new THREE.Box3();

const meshBox = (o: THREE.Mesh): THREE.Box3 | null => {
  if (boxes.has(o)) return boxes.get(o)!;
  const mat = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.Material | undefined;
  let b: THREE.Box3 | null = null;
  const skip = !o.visible || o.userData.soft || !mat || (mat.userData as { push?: unknown }).push || (mat as THREE.Material & { isShaderMaterial?: boolean }).isShaderMaterial || (o as THREE.Mesh & { isInstancedMesh?: boolean }).isInstancedMesh || mat.transparent;
  if (!skip) { o.updateWorldMatrix(true, false); const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); b = g.boundingBox!.clone().applyMatrix4(o.matrixWorld); const s = b.getSize(v); if (Math.max(s.x, s.y, s.z) > MAXSIZE) b = null; }
  boxes.set(o, b); return b;
};

/** Report every (card, prop) pair that overlaps by at least 3 cm (4 cm in depth, 120 cm2 in the card plane) in the card's frame; each pair once. `out` defaults to console.warn. */
export function overlapLint(root: THREE.Object3D, cards: CardAt[], warned: Set<string>, out: (m: string) => void = console.warn) {
  for (const k of cards) {
    const hw = 0.32 * k.scale, h = 2.0 * k.scale, hd = 0.12 * k.scale;
    inv.copy(m4.makeRotationY(k.yaw).setPosition(k.x, k.y, k.z)).invert();
    root.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const b = meshBox(o as THREE.Mesh); if (!b) return;
      c.makeEmpty();
      for (let i = 0; i < 8; i++) c.expandByPoint(v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(inv));
      const ox = Math.min(hw, c.max.x) - Math.max(-hw, c.min.x), oy = Math.min(h, c.max.y) - Math.max(0, c.min.y), oz = Math.min(hd, c.max.z) - Math.max(-hd, c.min.z);
      if (ox < MIN || oy < MIN || oz < MIN_Z || ox * oy < MIN_AREA) return;   // a sliver (a table leg's edge) is not a cut
      const id = `${k.key}|${o.uuid}`; if (warned.has(id)) return; warned.add(id);
      const w = b.getCenter(v), name = o.name || `${(o as THREE.Mesh).geometry.type}@(${w.x.toFixed(1)},${w.y.toFixed(1)},${w.z.toFixed(1)})`;
      // clearing it: slide the card along its local z (it faces +z, the camera) until the card is wholly in front of the prop or wholly behind it
      const toward = c.max.z + hd, away = hd - c.min.z;
      out(`OVERLAP card "${k.key}" is inside ${name} (${ox.toFixed(2)} x ${oy.toFixed(2)} x ${oz.toFixed(2)} m): move the card ${toward.toFixed(2)} m toward the camera (in front of it) or ${away.toFixed(2)} m away from it (behind it), or move the prop; Place.push hides a prop that only grazes the plane; userData.soft = true if sinking in is intended`);
    });
  }
}
