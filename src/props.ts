import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RFLAG } from "./real";
import { inked } from "./ink";

// ---------------- Forma props (v18.3) ----------------
// Hard-surface props (water tower, semaphore signal, hand cart, luggage) are modelled in Forma-Pipe (tools/forma/props/*.forma), built to
// props/*.glb by `node tools/forma/build.mjs`, copied to web/props/ by setup.sh and loaded here at start-up from the same folder as the page
// (local file, no network). They are the user's own models. Everything else in the world is still made in code (engine/diorama.ts).
// v23: PBR props keep all their maps (tidy()).
// v22.1: a GLB with a colour map (the kit's LowPoly City palette) keeps it (map: old.map); a flat-colour prop is unchanged.
// A prop that fails to load only prints a warning and is left out: the world still renders.
export const PROP_NAMES = ["water_tower", "semaphore", "handcart", "luggage"] as const;
export type PropKit = Partial<Record<string, THREE.Group>>;

/** painted-matte look for a loaded prop: no metal (except materials named metal_* / steel_* / iron_* / brass_* / chrome_*, v18.8), no mirror, soft shadows both ways. Emissive (lamp lenses) is kept.
 *  v23: a PBR prop keeps its textures. A GLB material with a colour map, normal map, roughness / metalness map or AO map is "textured": every map and its own roughness / metalness are
 *  kept (roughness no lower than 0.25), the material is marked richDone so enrichWorld does not add grain on top of real detail, and the colour space of every map is set. `keepPbr = false`
 *  gives the old painted-matte look for every prop. */
const tidy = (g: THREE.Group, keepPbr = true) => {
  g.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    m.castShadow = true; m.receiveShadow = true;
    const old = m.material as THREE.MeshStandardMaterial;
    const textured = keepPbr && !!(old.map || old.normalMap || old.roughnessMap || old.metalnessMap || old.aoMap);
    if (textured) {
      for (const k of ["map", "emissiveMap"] as const) { const t = old[k]; if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; } }
      for (const k of ["normalMap", "roughnessMap", "metalnessMap", "aoMap"] as const) { const t = old[k]; if (t) { t.anisotropy = 8; t.needsUpdate = true; } }
      old.roughness = Math.max(0.25, old.roughness ?? 0.9); old.userData.richDone = true; old.userData.pbr = true;   // keep it: same material object, all maps intact
      return;
    }
    // v18.8 REALISM: a Forma material whose name starts with metal / steel / iron / brass / chrome stays shiny (metalness up to 1, roughness down to .2); everything else is painted matte as before
    const shiny = RFLAG.steel && /^(metal|steel|iron|brass|chrome)/i.test(old.name || "");
    const mat = new THREE.MeshStandardMaterial({ color: old.color, map: old.map ?? null, roughness: shiny ? Math.max(0.2, old.roughness ?? 0.3) : Math.max(0.78, old.roughness ?? 0.9), metalness: shiny ? Math.min(1, old.metalness ?? 1) : 0, emissive: old.emissive, emissiveIntensity: old.emissiveIntensity ?? 1 });
    m.material = mat;
  });
  return g;
};
export const loadProps = async (names: readonly string[] = PROP_NAMES, base = "./props/", keepPbr = true): Promise<PropKit> => {
  const L = new GLTFLoader(), out: PropKit = {};
  await Promise.all(names.map(async (n) => { try { out[n] = tidy((await L.loadAsync(`${base}${n}.glb`)).scene, keepPbr); } catch (e) { console.warn(`prop ${n}: not loaded (${e})`); } }));
  return out;
};
/** a copy of a prop on the ground at (x, y, z), turned by yaw (rad), scaled by s; null (and nothing added) when the prop did not load */
export const putProp = (root: THREE.Object3D, kit: PropKit, name: string, x: number, y: number, z: number, yaw = 0, s = 1) => {
  const src = kit[name]; if (!src) return null;
  const g = src.clone(true); g.position.set(x, y, z); g.rotation.y = yaw; g.scale.setScalar(s); root.add(g); return inked(g);
};
