import * as THREE from "three";
const MIN = 0.03, MIN_AREA = 0.012, MIN_Z = 0.04, MAXSIZE = 6, boxes = new WeakMap();
const inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), c = new THREE.Box3();
const meshBox = (o)=>{
    if (boxes.has(o)) return boxes.get(o);
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    let b = null;
    const skip = !o.visible || o.userData.soft || !mat || mat.userData.push || mat.isShaderMaterial || o.isInstancedMesh || mat.transparent;
    if (!skip) {
        o.updateWorldMatrix(true, false);
        const g = o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        b = g.boundingBox.clone().applyMatrix4(o.matrixWorld);
        const s = b.getSize(v);
        if (Math.max(s.x, s.y, s.z) > MAXSIZE) b = null;
    }
    boxes.set(o, b);
    return b;
};
export function overlapLint(root, cards, warned, out = console.warn) {
    for (const k of cards){
        const hw = 0.32 * k.scale, h = 2.0 * k.scale, hd = 0.12 * k.scale;
        inv.copy(m4.makeRotationY(k.yaw).setPosition(k.x, k.y, k.z)).invert();
        root.traverse((o)=>{
            if (!o.isMesh) return;
            const b = meshBox(o);
            if (!b) return;
            c.makeEmpty();
            for(let i = 0; i < 8; i++)c.expandByPoint(v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(inv));
            const ox = Math.min(hw, c.max.x) - Math.max(-hw, c.min.x), oy = Math.min(h, c.max.y) - Math.max(0, c.min.y), oz = Math.min(hd, c.max.z) - Math.max(-hd, c.min.z);
            if (ox < MIN || oy < MIN || oz < MIN_Z || ox * oy < MIN_AREA) return;
            const id = `${k.key}|${o.uuid}`;
            if (warned.has(id)) return;
            warned.add(id);
            const w = b.getCenter(v), name = o.name || `${o.geometry.type}@(${w.x.toFixed(1)},${w.y.toFixed(1)},${w.z.toFixed(1)})`;
            const toward = c.max.z + hd, away = hd - c.min.z;
            out(`OVERLAP card "${k.key}" is inside ${name} (${ox.toFixed(2)} x ${oy.toFixed(2)} x ${oz.toFixed(2)} m): move the card ${toward.toFixed(2)} m toward the camera (in front of it) or ${away.toFixed(2)} m away from it (behind it), or move the prop; Place.push hides a prop that only grazes the plane; userData.soft = true if sinking in is intended`);
        });
    }
}
