import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RFLAG } from "./real.js";
import { inked } from "./ink.js";
export const PROP_NAMES = [
    "water_tower",
    "semaphore",
    "handcart",
    "luggage"
];
const tidy = (g, keepPbr = true)=>{
    g.traverse((o)=>{
        const m = o;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = true;
        const old = m.material;
        const textured = keepPbr && !!(old.map || old.normalMap || old.roughnessMap || old.metalnessMap || old.aoMap);
        if (textured) {
            for (const k of [
                "map",
                "emissiveMap"
            ]){
                const t = old[k];
                if (t) {
                    t.colorSpace = THREE.SRGBColorSpace;
                    t.anisotropy = 8;
                    t.needsUpdate = true;
                }
            }
            for (const k of [
                "normalMap",
                "roughnessMap",
                "metalnessMap",
                "aoMap"
            ]){
                const t = old[k];
                if (t) {
                    t.anisotropy = 8;
                    t.needsUpdate = true;
                }
            }
            old.roughness = Math.max(0.25, old.roughness ?? 0.9);
            old.userData.richDone = true;
            old.userData.pbr = true;
            return;
        }
        const shiny = RFLAG.steel && /^(metal|steel|iron|brass|chrome)/i.test(old.name || "");
        const mat = new THREE.MeshStandardMaterial({
            color: old.color,
            map: old.map ?? null,
            roughness: shiny ? Math.max(0.2, old.roughness ?? 0.3) : Math.max(0.78, old.roughness ?? 0.9),
            metalness: shiny ? Math.min(1, old.metalness ?? 1) : 0,
            emissive: old.emissive,
            emissiveIntensity: old.emissiveIntensity ?? 1
        });
        m.material = mat;
    });
    return g;
};
export const loadProps = async (names = PROP_NAMES, base = "./props/", keepPbr = true)=>{
    const L = new GLTFLoader(), out = {};
    await Promise.all(names.map(async (n)=>{
        try {
            out[n] = tidy((await L.loadAsync(`${base}${n}.glb`)).scene, keepPbr);
        } catch (e) {
            console.warn(`prop ${n}: not loaded (${e})`);
        }
    }));
    return out;
};
export const putProp = (root, kit, name, x, y, z, yaw = 0, s = 1)=>{
    const src = kit[name];
    if (!src) return null;
    const g = src.clone(true);
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    g.scale.setScalar(s);
    root.add(g);
    return inked(g);
};
