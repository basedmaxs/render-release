// RICH layer (v18.4): richer surfaces and coloured light for the DIORAMA look. Nothing is loaded from a file.
//   enrichWorld(root) .... patches every MeshStandardMaterial of the world with world-space procedural detail (no UV needed, works on batches, terrain,
//                          GLB props alike): macro colour patches with a warm / cool hue shift, fine grain, a micro bump (normal perturbation),
//                          roughness variation, grime near the ground. Per KIND of surface (ground | tex | paint | faceted | metal), see KINDS.
//   ColorRig ............. coloured point / spot lights + additive halo sprites + emissive swaps (lamp glass, windows) that switch per light preset
//                          ("day" | "golden" | "indoor" | "night"): lamps that really light the ground, a window glow, a firebox, a headlamp, coloured bulbs.
//   RICH ................. false with the URL hash flag #norich (A/B stills: HASH="#norich" node render.mjs ...)
// Rules (docs/rich.md): keep the painted, matte, toy-like read. Detail is subtle at phone size, never photographic; labels (emissive maps) are never touched.
import * as THREE from "three";
import { LightName } from "./lights";

const HASHF = new Set((typeof location !== "undefined" ? location.hash : "").replace("#", "").split(",").filter(Boolean));
export const RICH = !HASHF.has("norich");

// ---------------- surface detail ----------------
export type Kind = "ground" | "tex" | "paint" | "faceted" | "metal";
type C3 = [number, number, number];
type KindDef = {
  macro: number; macroAmt: number;        // patch size (1/m) and strength of the slow colour variation
  warm: C3; cool: C3; tintMix: number;    // hue shift towards `warm` where the noise is high, `cool` where it is low
  grain: number; grainAmt: number;        // fine speckle (1/m) and its strength
  bump: number; bumpAmt: number;          // micro relief (1/m) and its strength
  rough: number;                          // roughness variation (+-)
  grime: number;                          // 0..1: darken the first 0.9 m above y = 0 (wheels, wall feet, fence bases)
  fade: [number, number];                 // metres: the fine detail fades out between these distances (no shimmer far away)
};
export const KINDS: Record<Kind, KindDef> = {
  ground:  { macro: 0.05, macroAmt: 0.20, warm: [1.14, 1.08, 0.80], cool: [0.84, 0.98, 1.10], tintMix: 0.55, grain: 14, grainAmt: 0.16, bump: 11, bumpAmt: 3.2, rough: 0.06, grime: 0,    fade: [18, 70] },
  tex:     { macro: 0.55, macroAmt: 0.07, warm: [1.08, 1.03, 0.92], cool: [0.94, 0.98, 1.06], tintMix: 0.25, grain: 16, grainAmt: 0.06, bump: 12, bumpAmt: 1.6, rough: 0.08, grime: 0.22, fade: [14, 50] },
  paint:   { macro: 0.40, macroAmt: 0.075, warm: [1.08, 1.02, 0.90], cool: [0.92, 0.97, 1.08], tintMix: 0.22, grain: 15, grainAmt: 0.05, bump: 10, bumpAmt: 1.2, rough: 0.12, grime: 0.26, fade: [14, 55] },
  faceted: { macro: 0.85, macroAmt: 0.22, warm: [1.16, 1.10, 0.74], cool: [0.80, 0.98, 1.06], tintMix: 0.55, grain: 7,  grainAmt: 0.12, bump: 8,  bumpAmt: 1.0, rough: 0.05, grime: 0,    fade: [30, 110] },
  metal:   { macro: 0.60, macroAmt: 0.05, warm: [1.10, 0.96, 0.80], cool: [0.92, 0.98, 1.06], tintMix: 0.22, grain: 12, grainAmt: 0.06, bump: 9,  bumpAmt: 0.5, rough: 0.20, grime: 0.30, fade: [8, 28] },   // thin parts (spokes, rods): keep the relief gentle or it shimmers
};
const f = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const v3 = (c: C3) => `vec3(${f(c[0])}, ${f(c[1])}, ${f(c[2])})`;

const NOISE = /* glsl */ `
varying vec3 vRichPos;
float rH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rN(vec3 x){ vec3 i = floor(x), fr = fract(x); fr = fr * fr * (3.0 - 2.0 * fr);
  return mix(mix(mix(rH(i), rH(i + vec3(1,0,0)), fr.x), mix(rH(i + vec3(0,1,0)), rH(i + vec3(1,1,0)), fr.x), fr.y),
             mix(mix(rH(i + vec3(0,0,1)), rH(i + vec3(1,0,1)), fr.x), mix(rH(i + vec3(0,1,1)), rH(i + vec3(1,1,1)), fr.x), fr.y), fr.z); }
`;

/** patch one MeshStandardMaterial (or Physical). Safe to call twice (second call is a no-op). */
export function enrichMaterial(m: THREE.MeshStandardMaterial, kind: Kind, k: Partial<KindDef> = {}) {
  if (m.userData.richDone) return m;
  m.userData.richDone = true;
  const K: KindDef = { ...KINDS[kind], ...k };
  m.customProgramCacheKey = () => `rich|${kind}|${JSON.stringify(k)}`;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRichPos;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        { vec4 rwp = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
          rwp = instanceMatrix * rwp;
          #endif
          vRichPos = ( modelMatrix * rwp ).xyz; }`);
    const albedo = /* glsl */ `
      float richDist = length( vViewPosition ), richNear = 1.0 - smoothstep( ${f(K.fade[0])}, ${f(K.fade[1])}, richDist );
      float richM = ( rN( vRichPos * ${f(K.macro)} ) * 0.65 + rN( vRichPos * ${f(K.macro * 3.1)} + 7.3 ) * 0.35 ) - 0.5;
      float richG = ( rN( vRichPos * ${f(K.grain)} ) * 0.6 + rN( vRichPos * ${f(K.grain * 2.7)} + 3.1 ) * 0.4 - 0.5 ) * richNear;
      diffuseColor.rgb *= 1.0 + richM * ${f(K.macroAmt)} * 2.0 + richG * ${f(K.grainAmt)} * 2.0;
      diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * ${v3(K.warm)}, smoothstep( 0.0, 0.45, richM ) * ${f(K.tintMix)} );
      diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * ${v3(K.cool)}, smoothstep( 0.0, 0.45, -richM ) * ${f(K.tintMix)} );
      diffuseColor.rgb *= 1.0 - ${f(K.grime)} * ( 1.0 - smoothstep( 0.0, 0.9, vRichPos.y ) ) * step( -0.2, vRichPos.y );`;
    const normal = /* glsl */ `
      {
        vec3 rq = vRichPos;
        float rh0 = rN( rq * ${f(K.bump)} ) * 0.65 + rN( rq * ${f(K.bump * 2.3)} + 1.7 ) * 0.35;
        vec3 rsx = normalize( dFdx( -vViewPosition ) ), rsy = normalize( dFdy( -vViewPosition ) );
        vec3 rr1 = cross( rsy, normal ), rr2 = cross( normal, rsx );
        float rdet = dot( rsx, rr1 ) * faceDirection;
        vec3 rgr = sign( rdet ) * ( dFdx( rh0 ) * rr1 + dFdy( rh0 ) * rr2 );
        normal = normalize( abs( rdet ) * normal - ${f(K.bumpAmt)} * richNear * rgr );
      }`;
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\n" + NOISE)
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + albedo)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n roughnessFactor = clamp( roughnessFactor + richG * ${f(K.rough)} * 2.0, 0.22, 1.0 );`)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + normal);
  };
  m.needsUpdate = true;
  return m;
}

const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** which kind a material is: userData.rich wins (set it on lawn / dirt / fields / ballast), then flat shading = faceted (canopies, rocks), metal, a texture = tex, else paint */
export function kindOf(m: THREE.MeshStandardMaterial): Kind | null {
  if (m.userData.noRich || m.transparent || (m as { isShaderMaterial?: boolean }).isShaderMaterial) return null;
  if (m.userData.rich) return m.userData.rich as Kind;
  if (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return null;     // already patched by someone else (cards, water)
  if (m.emissiveMap || (m.map && lum(m.emissive) > 0.01)) return null;                  // painted faces keep their colour
  if (lum(m.emissive) * m.emissiveIntensity > 0.35) return null;                        // lamp glass, smoke
  if (m.flatShading) return "faceted";
  if (m.metalness > 0.3) return "metal";
  if (m.map) return "tex";
  return "paint";
}
/** patch every standard material under root (call once, after the world is built and before the first render; materials created later are untouched) */
export function enrichWorld(root: THREE.Object3D, off: (m: THREE.MeshStandardMaterial) => boolean = () => false) {
  if (!RICH) return 0;
  let n = 0; const seen = new Set<THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (seen.has(m)) continue; seen.add(m);
      const sm = m as THREE.MeshStandardMaterial; if (!sm.isMeshStandardMaterial || off(sm)) continue;
      const k = kindOf(sm); if (k) { enrichMaterial(sm, k); n++; }
    }
  });
  return n;
}

// ---------------- halos ----------------
let haloTex: THREE.CanvasTexture | null = null;
/** soft round glow, white, alpha falls off like a gaussian: tinted by the sprite colour */
const halo = () => {
  if (haloTex) return haloTex;
  const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d")!, gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  for (let i = 0; i <= 10; i++) { const u = i / 10; gr.addColorStop(u, `rgba(255,255,255,${Math.exp(-u * u * 4.2) * (1 - u * u * u * u)})`); }
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  haloTex = new THREE.CanvasTexture(cv); haloTex.colorSpace = THREE.SRGBColorSpace; return haloTex;
};

// ---------------- coloured lights ----------------
/** per light preset: k = multiplier on the base intensity (0 = off and removed from the shader), color = replaces the base colour in that light */
type Per = Partial<Record<LightName, { k: number; color?: string }>>;
export type RigLight = {
  kind?: "point" | "spot"; pos: [number, number, number]; color: string; intensity: number; range?: number; decay?: number;
  target?: [number, number, number]; angle?: number; penumbra?: number;          // spot
  per: Per;                                                                       // which presets it is on in
  flicker?: number;                                                               // 0..1: slow warm flicker (fires, candles); a pure function of time
  halo?: { size: number; k?: number };                                            // additive sprite at the same position: size in metres
  parent?: THREE.Object3D;                                                        // attach to a moving group (train)
};
type Entry = { spec: RigLight; light: THREE.Light; sprite: THREE.Sprite | null };
/** emissive swap: every material whose emissive colour is `hex` takes `per[light]` = { color, ei } (lamp glass, windows); presets not listed keep the original */
type Swap = { mats: THREE.MeshStandardMaterial[]; orig: { color: THREE.Color; ei: number }[]; per: Partial<Record<LightName, { color: string; ei: number }>> };

export class ColorRig {
  group = new THREE.Group(); private items: Entry[] = []; private swaps: Swap[] = [];
  constructor(private root: THREE.Object3D) { root.add(this.group); }
  add(s: RigLight) {
    let l: THREE.Light;
    if (s.kind === "spot") {
      const sp = new THREE.SpotLight(s.color, s.intensity, s.range ?? 16, s.angle ?? 0.5, s.penumbra ?? 0.8, s.decay ?? 2); sp.target.position.set(...(s.target ?? [s.pos[0] + 10, s.pos[1] - 1, s.pos[2]]));
      (s.parent ?? this.group).add(sp.target); l = sp;
    } else l = new THREE.PointLight(s.color, s.intensity, s.range ?? 10, s.decay ?? 2);
    l.position.set(...s.pos); (s.parent ?? this.group).add(l);
    let sprite: THREE.Sprite | null = null;
    if (s.halo) {
      sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: s.color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      sprite.scale.setScalar(s.halo.size); sprite.position.set(...s.pos); sprite.renderOrder = 5; sprite.userData.noRich = true; (s.parent ?? this.group).add(sprite);
    }
    this.items.push({ spec: s, light: l, sprite }); return l;
  }
  /** a halo with no light behind it (bulbs on a string): cheap */
  addHalo(pos: [number, number, number], color: string, size: number, per: Per, k = 1, parent?: THREE.Object3D) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    sprite.scale.setScalar(size); sprite.position.set(...pos); sprite.renderOrder = 5; sprite.userData.noRich = true; (parent ?? this.group).add(sprite);
    const light = new THREE.Object3D() as unknown as THREE.Light;   // placeholder: no light
    this.items.push({ spec: { pos, color, intensity: 0, per, halo: { size, k } }, light, sprite }); return sprite;
  }
  swap(match: (m: THREE.MeshStandardMaterial) => boolean, per: Swap["per"]) {
    const mats: THREE.MeshStandardMaterial[] = [], seen = new Set<THREE.Material>();
    this.root.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; for (const m of Array.isArray(me.material) ? me.material : [me.material]) { const s = m as THREE.MeshStandardMaterial; if (s.isMeshStandardMaterial && !seen.has(s) && match(s)) { seen.add(s); mats.push(s); } } });
    this.swaps.push({ mats, orig: mats.map((m) => ({ color: m.emissive.clone(), ei: m.emissiveIntensity })), per }); return mats.length;
  }
  /** set everything for this shot's light preset. Lights that are off are hidden, so they cost nothing in the shader. */
  apply(lightName: LightName, t: number) {
    const light = (RICH ? lightName : "none") as LightName;      // #norich: every light hidden, every emissive back to its original
    for (const it of this.items) {
      const p = it.spec.per[light], k = p ? p.k : 0, on = k > 0;
      const fl = it.spec.flicker ? 1 + it.spec.flicker * (0.5 * Math.sin(t * 9.1 + it.spec.pos[0]) + 0.3 * Math.sin(t * 17.3 + 1.7) + 0.2 * Math.sin(t * 31 + it.spec.pos[2])) : 1;
      if (it.spec.intensity > 0) { it.light.visible = on; it.light.intensity = it.spec.intensity * k * fl; if (p?.color) (it.light as THREE.PointLight).color.set(p.color); else (it.light as THREE.PointLight).color.set(it.spec.color); }
      if (it.sprite) { it.sprite.visible = on; (it.sprite.material as THREE.SpriteMaterial).color.set(p?.color ?? it.spec.color).multiplyScalar((it.spec.halo!.k ?? 1) * k * (it.spec.flicker ? fl : 1)); }
    }
    for (const s of this.swaps) { const p = s.per[light]; s.mats.forEach((m, i) => { if (p) { m.emissive.set(p.color); m.emissiveIntensity = p.ei; } else { m.emissive.copy(s.orig[i].color); m.emissiveIntensity = s.orig[i].ei; } }); }
  }
}
