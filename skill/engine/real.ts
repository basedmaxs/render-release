// The look layer. Default = DIORAMA: a toy-like, hand-painted 3D world (saturated flat-ish colours, soft sun + blue sky fill, rolling mown hills,
// simple chunky props, in-world signs) built from physically based materials lit by a PROCEDURAL environment. Nothing is downloaded and no photo
// asset is used: every texture, tree and sign is drawn or modelled in code. Characters stay flat bean-head cards.
//   diorama (DEFAULT)         :  MeshStandardMaterial everywhere (matte, painted albedo + derived relief), gradient sky/ground environment -> PMREM,
//                                one shadow sun, Preetham sky + procedural clouds + exponential fog, N8AO (soft), Neutral tone map, finish grade; thin ink on buildings and props only (v20.1).
//   toon  (legacy, hash #toon):  two-tone shader (shade.ts) + ink outline pass (ink.ts) + NEUTRAL tone map + fitted grade
// Everything the look needs lives here so the story layer (world.ts / build.ts / story.ts) only calls a few helpers:
//   REAL / RFLAG ........ mode + hash flags        REAL_PRESET ... per-light numbers (sun, env, exposure, sky, fog, AO, grade)
//   EnvBank ............. procedural env -> PMREM  makeSky / setSky . atmosphere     stdFrom / deriveMaps . materials
//   makeWater ........... river material           ExposureEffect, FinishEffect . the two small post effects
// (REAL is the name of the physically lit look; it now means the diorama look. Paint helpers: paint.ts, diorama.ts.)
import * as THREE from "three";
import { Effect, BlendFunction } from "postprocessing";
import { Sky } from "three/examples/jsm/objects/SkyPreetham.js";
import { LightName } from "./lights";
import { VolSpec } from "./volumetric";

// ---------------- mode + flags (URL hash, same mechanism as before: HASH="#noao,nobloom" node render.mjs ...) ----------------
const HASHF = new Set((typeof location !== "undefined" ? location.hash : "").replace("#", "").split(",").filter(Boolean));
export const REAL = !HASHF.has("toon");
export const RFLAG = {
  ao: !HASHF.has("noao"), bloom: !HASHF.has("nobloom"), env: !HASHF.has("noenv"), grade: !HASHF.has("nograde"),
  hand: !HASHF.has("nohand"),            // v24.2: a very small hand-held float on every shot except PAYOFF / REACTION (engine/handheld.ts); #nohand = locked off
  dof: !HASHF.has("nodof"),              // ON: automatic on close and medium framings (engine/main.js DOF_NEAR)
  vol: !HASHF.has("novol"),              // ON where REAL_PRESET.<light>.vol exists (golden): volumetric sun, engine/volumetric.ts
  cardlight: !HASHF.has("flatcards"),     // v18.9: characters take the world's light (sky / ground ambient, cool shadow tint, local lamps and sparks, a real cast shadow); #flatcards = the old pasted-on cards
  steel: !HASHF.has("toy"),              // v18.8 REALISM: shiny metal (engine/physics.ts steel()); #toy = the old matte toy metals
  phys: !HASHF.has("toy") && !HASHF.has("nophys"),   // v18.8 REALISM: physics effects (sparks, ...); #nophys = shiny metal but no effects
  fx: !HASHF.has("toyfx"),               // v19 STYLIZED REALISM effects (engine/fx.ts): billboard smoke / steam / fire / embers that take the world's light; #toyfx = the old faceted toy smoke and emissive flame blocks
};

// ---------------- per-light numbers ----------------
type C3 = [number, number, number];
/** procedural environment: linear HDR colours of the light that comes from above, from the horizon band and bounced up from the ground (grass bounce = green) */
export type EnvDef = { top: C3; horizon: C3; ground: C3 };
export type RealPreset = {
  env: EnvDef;                           // ambient light + reflections (sky stays the Preetham shader); blue shadows come from here
  envI: number;                          // scene.environmentIntensity
  sunCol: string; sunI: number;          // the one shadow-casting DirectionalLight (world.ts keeps the camera-relative az/el from lights.ts)
  exposure: number; tone: "AGX" | "ACES" | "NEUTRAL";
  sky: { turbidity: number; rayleigh: number; mie: number; mieG: number; k: number; tint: C3 };
  cloud: { cover: number; lit: C3; shade: C3 };   // procedural cloud layer: cover 0.35 (lots) .. 0.7 (few); lit/shade = linear HDR colours
  fog: string; fogDensity: number;       // FogExp2 colour = horizon colour of the sky; density in 1/m
  ao: { radius: number; intensity: number; falloff: number; samples: number };
  bloom: { threshold: number; intensity: number };
  finish: { sat: number; contrast: number; shadow: C3; high: C3; vig: number };  // display-space finish (sRGB units)
  dayK: number;                          // multiplier for daylight fill lamps (Lamp channel "day", see skylight() in room.ts): 1 in a daylit room, 0 otherwise
  lampK: number;                         // multiplier for every Lamp (0 = lamps off, 1 = full): day 0, daylit room ~.35, night 1
  cardGain: number;                      // brightness of the flat character cards (CARD_K.uGain): 1.03 daylight, ~.6 at night
  softbox?: { envK: number; panels: { dir: C3; w: number; h: number; col: string; i: number }[] };   // studio lights baked into the reflection environment (see EnvBank): sharp rectangular highlights on gloss, like Blender area lights
  vol?: VolSpec;                         // volumetric sun (volumetric.ts, v18.2): light shafts through the haze, cut by the sun shadow map. Absent = off, no cost
  room?: boolean;                        // interior preset: docs/interiors.md (small AO radius, weak environment, fog only for the view outside)
};
/** v20.1 ink for the default look: thin dark lines on buildings and props only (objects marked with inked(), ink.ts). Terrain, trees, grass, water and characters get none. */
export const REAL_INK = { selective: true, color: "#0c0a09", strength: 0.9, widthNear: 2.6, widthFar: 1.6, creaseScale: 0.75 };
export const REAL_PRESET: Record<LightName, RealPreset> = {
  // DIORAMA day: cobalt sky overhead, pale horizon, green bounce from the grass, warm white sun. Colours are pushed (finish sat 1.3) the way a toy world is.
  day: {
    env: { top: [0.06, 0.24, 0.80], horizon: [0.58, 0.74, 0.92], ground: [0.12, 0.34, 0.07] }, envI: 0.52,
    sunCol: "#fff0d0", sunI: 4.8,
    exposure: 0.84, tone: "NEUTRAL",
    sky: { turbidity: 2.0, rayleigh: 3.6, mie: 0.003, mieG: 0.8, k: 0.46, tint: [0.92, 1.0, 1.14] },
    cloud: { cover: 0.5, lit: [1.55, 1.52, 1.45], shade: [0.66, 0.74, 0.98] },
    fog: "#bcd6ee", fogDensity: 0.0020,
    ao: { radius: 3.4, intensity: 3.0, falloff: 1.1, samples: 8 },
    bloom: { threshold: 2.2, intensity: 0.22 },
    finish: { sat: 0.86, contrast: 1.18, shadow: [-0.014, 0.0, 0.036], high: [0.014, 0.007, -0.004], vig: 0.14 },
    dayK: 0, lampK: 0, cardGain: 1.03,
  },
  // DIORAMA golden hour: amber haze, purple-blue shadows, long soft shadows.
  golden: {
    env: { top: [0.20, 0.26, 0.62], horizon: [1.0, 0.58, 0.26], ground: [0.50, 0.34, 0.08] }, envI: 0.62,
    sunCol: "#ffb35c", sunI: 7.4,
    exposure: 0.92, tone: "NEUTRAL",
    sky: { turbidity: 8, rayleigh: 2.4, mie: 0.005, mieG: 0.7, k: 0.95, tint: [1.0, 0.8, 0.62] },
    cloud: { cover: 0.5, lit: [2.2, 1.55, 0.95], shade: [0.95, 0.62, 0.45] },
    fog: "#f6c08e", fogDensity: 0.0020,
    ao: { radius: 3.2, intensity: 2.4, falloff: 1.1, samples: 8 },
    bloom: { threshold: 1.7, intensity: 0.5 },                    // v18.4: lamps and bulbs bloom (their emissive is well above 1.5), the sunlit sky does not
    finish: { sat: 1.32, contrast: 1.06, shadow: [-0.022, -0.010, 0.052], high: [0.026, 0.010, -0.016], vig: 0.12 },   // v18.4: split tone, violet-teal shadows against amber lights
    dayK: 0, lampK: 0, cardGain: 1.03,
    vol: { density: 0.0075, height: 8, maxDist: 80, skyDist: 30, steps: 28, gain: 1.5, color: "#ffcf94", g: 0.7, ambient: 0.1, drift: 0.6, patch: 0.5, extinction: 0.2, beam: 0.6, beamScale: 7 },
  },
  indoor: {
    env: { top: [0.55, 0.56, 0.62], horizon: [0.78, 0.72, 0.64], ground: [0.30, 0.25, 0.20] }, envI: 1.0,
    softbox: { envK: 0.9, panels: [
      { dir: [-0.55, 0.75, 0.45], w: 5.0, h: 3.0, col: "#fff4e4", i: 5 },     // key: big soft panel high, front left
      { dir: [0.95, 0.35, -0.35], w: 0.9, h: 6.0, col: "#dfeaff", i: 9 },     // strip light, right back: long vertical highlight
      { dir: [-0.95, 0.3, -0.25], w: 0.9, h: 6.0, col: "#fff0d8", i: 7 },     // strip light, left back
    ] },                     // no GI in a real-time room: the gradient env + skylight() fills carry the daylight bounce
    sunCol: "#fff0d8", sunI: 3.6,
    exposure: 1.0, tone: "NEUTRAL",
    sky: { turbidity: 2.0, rayleigh: 3.2, mie: 0.003, mieG: 0.8, k: 0.4, tint: [1, 1, 1] },
    cloud: { cover: 0.5, lit: [1.5, 1.5, 1.5], shade: [0.62, 0.7, 0.9] },
    fog: "#b9cde3", fogDensity: 0.0008,
    ao: { radius: 1.0, intensity: 3.2, falloff: 0.5, samples: 8 },
    bloom: { threshold: 1.2, intensity: 0.35 },
    finish: { sat: 1.12, contrast: 1.14, shadow: [-0.006, 0.0, 0.012], high: [0.008, 0.004, -0.002], vig: 0.18 },
    dayK: 1, lampK: 0.5, cardGain: 1.0, room: true,
  },
  night: {
    env: { top: [0.03, 0.05, 0.16], horizon: [0.08, 0.10, 0.24], ground: [0.015, 0.02, 0.05] }, envI: 0.7,
    sunCol: "#8aa4ff", sunI: 0.8,                    // moonlight through the windows
    exposure: 1.2, tone: "NEUTRAL",
    sky: { turbidity: 2.0, rayleigh: 1.0, mie: 0.003, mieG: 0.8, k: 0.015, tint: [0.5, 0.65, 1.3] },
    cloud: { cover: 0.55, lit: [0.12, 0.14, 0.25], shade: [0.04, 0.05, 0.1] },
    fog: "#1a2040", fogDensity: 0.0008,
    ao: { radius: 1.0, intensity: 3.2, falloff: 0.5, samples: 8 },
    bloom: { threshold: 1.1, intensity: 0.5 },
    finish: { sat: 1.1, contrast: 1.1, shadow: [-0.006, 0.0, 0.02], high: [0.014, 0.006, -0.004], vig: 0.22 },
    dayK: 0, lampK: 1.0, cardGain: 0.85, room: true,
  },
};

// ---------------- procedural environment (no files): sky / horizon / ground gradient -> PMREM ----------------
/** a big inside-out sphere whose colour goes ground -> horizon -> zenith (linear HDR, scaled by k); the only thing the PMREM generator sees */
function gradientSphere(E: EnvDef, k: number) {
  return new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Vector3(...E.top) }, hor: { value: new THREE.Vector3(...E.horizon) }, bot: { value: new THREE.Vector3(...E.ground) }, k: { value: k } },
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 top, hor, bot; uniform float k; varying vec3 vD;\nvoid main(){ vec3 d = normalize(vD); float u = d.y; vec3 c = u > 0.0 ? mix(hor, top, pow(u, 0.55)) : mix(hor, bot, pow(-u, 0.45)); gl_FragColor = vec4(c * k, 1.0); }",
  }));
}
/** reflection environment = the gradient + (optional) emissive rectangles (HDR colour x i): a studio. Panels sit 8 m from the centre and face it;
 *  dir = direction to the panel centre (unit-ish), w/h = panel size in metres. World-fixed (the gradient has no azimuth, so no rotation is needed). */
function envScene(E: EnvDef, S?: RealPreset["softbox"]) {
  const sc = new THREE.Scene();
  sc.add(gradientSphere(E, S ? S.envK : 1));
  if (S) for (const p of S.panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.col).multiplyScalar(p.i), side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(...p.dir).normalize().multiplyScalar(8); m.lookAt(0, 0, 0); sc.add(m);
  }
  return sc;
}
/** one per renderer (every Slot owns its own WebGL context): PMREM per light preset, built once */
export class EnvBank {
  private pm: THREE.PMREMGenerator; private cache = new Map<string, THREE.Texture>();
  constructor(r: THREE.WebGLRenderer) { this.pm = new THREE.PMREMGenerator(r); }
  apply(scene: THREE.Scene, light: LightName, _sunDir?: THREE.Vector3) {
    const P = REAL_PRESET[light];
    if (!RFLAG.env) { scene.environment = null; return; }
    let t = this.cache.get(light);
    if (!t) { t = this.pm.fromScene(envScene(P.env, P.softbox), 0, 0.1, 100).texture; this.cache.set(light, t); }
    scene.environment = t; scene.environmentIntensity = P.envI; scene.environmentRotation.set(0, 0, 0);
  }
}

// ---------------- sky (Preetham) ----------------
export function makeSky() {
  const s = new Sky(); s.scale.setScalar(1000); s.frustumCulled = false; s.renderOrder = -1;
  // sky brightness (sky.k) + colour tint (sky.tint) knobs: Preetham radiance is much brighter than lit surfaces and washes out under a filmic tone map,
  // and above ~10 deg of sun elevation it has no warmth of its own: golden hour needs the tint
  s.material.uniforms.uSkyK = { value: 1 }; s.material.uniforms.uSkyTint = { value: new THREE.Vector3(1, 1, 1) };
  s.material.fragmentShader = s.material.fragmentShader.replace("varying vec3 vWorldPosition;", "varying vec3 vWorldPosition;\nuniform float uSkyK; uniform vec3 uSkyTint;").replace("gl_FragColor = vec4( retColor, 1.0 );", "gl_FragColor = vec4( retColor * uSkyK * uSkyTint, 1.0 );");
  return s;
}
export function setSky(sky: Sky, P: RealPreset, sunDir: THREE.Vector3, camPos: THREE.Vector3) {
  const u = sky.material.uniforms;
  u.turbidity.value = P.sky.turbidity; u.rayleigh.value = P.sky.rayleigh; u.mieCoefficient.value = P.sky.mie; u.mieDirectionalG.value = P.sky.mieG;
  u.uSkyK.value = P.sky.k; u.uSkyTint.value.set(...P.sky.tint); u.sunPosition.value.copy(sunDir); sky.position.copy(camPos);
}
/** procedural cloud layer on its own dome (fbm on a plane of clouds at altitude, projected from the camera): painted cloud sprites would look
 *  cartoon against a real sky. Deterministic: drifts with the shot time only. */
export function makeClouds() {
  const m = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: new THREE.Vector3(0, 1, 0) }, uLit: { value: new THREE.Vector3(1, 1, 1) }, uShade: { value: new THREE.Vector3(0.6, 0.6, 0.7) }, uCover: { value: 0.5 }, uTime: { value: 0 } },
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `uniform vec3 uSun, uLit, uShade; uniform float uCover, uTime; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vD); if (d.y < 0.015) discard;
        vec2 p = d.xz / (d.y + 0.18) * 6.0 + vec2(uTime * 0.03, uTime * 0.01);
        float n = fbm(p), c = smoothstep(uCover, uCover + 0.22, n);
        float thick = smoothstep(uCover, uCover + 0.5, n);                       // thicker = darker underside
        float lit = clamp(dot(d, uSun) * 0.5 + 0.55, 0.0, 1.0) * (1.0 - 0.45 * thick);
        vec3 col = mix(uShade, uLit, lit);
        gl_FragColor = vec4(col, c * smoothstep(0.015, 0.2, d.y) * 0.96);
      }`,
    side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
  });
  const c = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); c.frustumCulled = false; c.renderOrder = -0.9;
  return c;
}
export function setClouds(c: THREE.Mesh, P: RealPreset, sunDir: THREE.Vector3, camPos: THREE.Vector3, t: number) {
  const u = (c.material as THREE.ShaderMaterial).uniforms;
  u.uSun.value.copy(sunDir); u.uLit.value.set(...P.cloud.lit); u.uShade.value.set(...P.cloud.shade); u.uCover.value = P.cloud.cover; u.uTime.value = t; c.position.copy(camPos);
}
export const realFog = (P: RealPreset, fog?: THREE.FogExp2) => {
  const f = fog ?? new THREE.FogExp2(P.fog, P.fogDensity); f.color.set(P.fog); f.density = P.fogDensity; return f;
};

// ---------------- materials ----------------
const derived = new WeakMap<object, THREE.Texture>();
/** normal map derived from a painted albedo (canvas): luminance = height, Sobel, wrapped so tiles stay seamless. Free relief for every
 *  painted texture of the example world. Capped at 1024 px and normal-only
 *  (roughness is a per-material number): a derived map per painted texture is GPU memory in EVERY Slot (crossfade = 2 contexts). */
export function deriveMaps(albedo: THREE.Texture, o: { bump?: number } = {}) {
  const src = albedo.image as HTMLCanvasElement | HTMLImageElement | ImageBitmap;
  let n = derived.get(src);
  if (!n) {
    const sw = (src as HTMLCanvasElement).width, sh = (src as HTMLCanvasElement).height, k = Math.min(1, 1024 / Math.max(sw, sh));
    const w = Math.max(8, Math.round(sw * k)), h = Math.max(8, Math.round(sh * k));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d", { willReadFrequently: true })!; g.drawImage(src as CanvasImageSource, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data, H = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) H[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    const bump = o.bump ?? 2.2, out = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const xm = (x + w - 1) % w, xp = (x + 1) % w, ym = (y + h - 1) % h, yp = (y + 1) % h;
      const dx = H[y * w + xp] - H[y * w + xm], dy = H[yp * w + x] - H[ym * w + x];   // canvas y points down; GL normal map y points up: +dy
      const nx = -dx * bump, ny = dy * bump, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * w + x) * 4;
      out.data[i] = (nx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; out.data[i + 2] = (nz / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    n = new THREE.CanvasTexture(cv); n.colorSpace = THREE.NoColorSpace; n.anisotropy = 16; derived.set(src, n);
  }
  const c = n.clone(); c.wrapS = albedo.wrapS; c.wrapT = albedo.wrapT; c.repeat.copy(albedo.repeat); c.offset.copy(albedo.offset); c.needsUpdate = true;
  return { normalMap: c };
}
export type PbrOpts = { rough?: number; metal?: number; bump?: number; derive?: boolean; env?: number; coat?: number; coatRough?: number };
/** MeshLambertMaterial-style parameters -> MeshStandardMaterial (the one factory build.ts / world.ts use in the real look) */
export function stdFrom(p: THREE.MeshLambertMaterialParameters, o: PbrOpts = {}) {
  const base = { ...(p as THREE.MeshStandardMaterialParameters), roughness: o.rough ?? 0.85, metalness: o.metal ?? 0 };
  // coat > 0 = glossy lacquer / plastic: a clear second layer on top of the base (MeshPhysicalMaterial)
  const m = o.coat ? new THREE.MeshPhysicalMaterial({ ...base, clearcoat: o.coat, clearcoatRoughness: o.coatRough ?? 0.06 }) : new THREE.MeshStandardMaterial(base);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  if (p.map && o.derive !== false) m.normalMap = deriveMaps(p.map, { bump: o.bump }).normalMap;
  return m;
}
/** metal parts (chains, bolts, saddles): dark iron / steel with reflections of the procedural environment */
export const metal = (color: string, rough = 0.42, metalness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness });

/** river: glossy dielectric that reflects the sky environment; ripples = a scrolling derived normal map (call water.tick(t) per frame) */
export function makeWater(base = "#1d5b6e") {
  const N = 512, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const g = cv.getContext("2d")!, im = g.createImageData(N, N);
  let s = 1234567; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const waves = Array.from({ length: 26 }, () => ({ kx: Math.round((rnd() * 2 - 1) * 14), ky: Math.round((rnd() * 2 - 1) * 14), a: 0.3 + rnd(), p: rnd() * 6.283 }));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0; for (const w of waves) v += w.a * Math.sin(((w.kx * x + w.ky * y) / N) * 6.283 + w.p) / Math.hypot(w.kx, w.ky, 1);
    const k = (y * N + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 128 + v * 38; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const albedo = new THREE.CanvasTexture(cv); albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  const { normalMap } = deriveMaps(albedo, { bump: 5 });
  normalMap.repeat.set(300, 10); normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.07, metalness: 0.0, normalMap, normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: 1.2 });
  return Object.assign(m, { tick: (t: number) => { normalMap.offset.set((t * 0.012) % 1, (t * 0.004) % 1); } });
}

// ---------------- lamps (interiors) ----------------
export type LampOpts = {
  pos: [number, number, number]; color?: string; intensity?: number;     // intensity in candela (a desk lamp ~ 6-10, a ceiling light ~ 15-25)
  channel?: "lamp" | "day";                                  // "day" = a window skylight fill, scaled by dayK instead of lampK
  kind?: "point" | "spot"; target?: [number, number, number]; angle?: number; penumbra?: number; range?: number;
  shadow?: boolean;                                                      // spot only; ONE shadow lamp per shot: shadow maps are expensive on CPU WebGL
  bulb?: number;                                                         // radius of a visible emissive bulb in metres (0 = none)
};
/** a light + optional visible bulb; `tick(P)` scales both by REAL_PRESET[light].lampK so the same lamp is "on, weak" by day and "on, full" at night */
export class Lamp {
  group = new THREE.Group(); light: THREE.PointLight | THREE.SpotLight; bulb: THREE.Mesh | null = null; private base: number;
  /** emissive materials (lamp shades, ceiling panels) that glow with the lamp: same lampK scaling */
  glow: THREE.MeshStandardMaterial[] = []; channel: "lamp" | "day" = "lamp";
  constructor(o: LampOpts) {
    const col = o.color ?? "#ffd9a0"; this.base = o.intensity ?? 8; this.channel = o.channel ?? "lamp";
    if (o.kind === "spot") {
      const l = new THREE.SpotLight(col, this.base, o.range ?? 14, o.angle ?? 0.9, o.penumbra ?? 0.7, 2);
      l.target.position.set(...(o.target ?? [o.pos[0], 0, o.pos[2]])); this.group.add(l.target);
      if (o.shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.camera.near = 0.1; l.shadow.camera.far = o.range ?? 14; }
      this.light = l;
    } else this.light = new THREE.PointLight(col, this.base, o.range ?? 14, 2);
    this.light.position.set(...o.pos); this.group.add(this.light);
    if (o.bulb) {
      this.bulb = new THREE.Mesh(new THREE.SphereGeometry(o.bulb, 16, 10), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: col, emissiveIntensity: 3 }));
      this.bulb.position.set(...o.pos); this.group.add(this.bulb);
    }
  }
  tick(P: RealPreset, k = 1) {
    const kk = this.channel === "day" ? P.dayK : P.lampK; this.light.intensity = this.base * kk * k;
    if (this.bulb) (this.bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + 5 * P.lampK * k;
    for (const m of this.glow) m.emissiveIntensity = 0.5 + 2.5 * P.lampK * k;
  }
}

// ---------------- post effects ----------------
/** linear exposure BEFORE the tone map (put it first in the tail EffectPass) */
export class ExposureEffect extends Effect {
  constructor(e = 1) {
    super("ExposureEffect", "uniform float uExp; void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = vec4(i.rgb * uExp, i.a); }",
      { blendFunction: BlendFunction.NORMAL, uniforms: new Map([["uExp", new THREE.Uniform(e)]]) });
  }
  set exposure(v: number) { this.uniforms.get("uExp")!.value = v; }
}
/** light display-space finish AFTER the tone map: saturation, contrast, split tone, vignette (replaces the fitted toon grade) */
export class FinishEffect extends Effect {
  constructor() {
    super("FinishEffect", /* glsl */ `
uniform float fSat; uniform float fCon; uniform vec3 fShadow; uniform vec3 fHigh; uniform float fVig;
vec3 fEnc(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), c)); }
vec3 fDec(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec3 c = fEnc(inputColor.rgb);
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = vec3(y) + fSat * (c - vec3(y));
  c = (c - 0.5) * fCon + 0.5;
  c += fShadow * (1.0 - smoothstep(0.0, 0.5, y)) + fHigh * smoothstep(0.5, 1.0, y);
  vec2 p = uv * 2.0 - 1.0; c *= 1.0 - fVig * smoothstep(0.35, 1.0, length(p) * 0.70710678);
  outputColor = vec4(fDec(clamp(c, 0.0, 1.0)), inputColor.a);
}`, { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, THREE.Uniform>([
      ["fSat", new THREE.Uniform(1)], ["fCon", new THREE.Uniform(1)], ["fShadow", new THREE.Uniform(new THREE.Vector3())],
      ["fHigh", new THREE.Uniform(new THREE.Vector3())], ["fVig", new THREE.Uniform(0)]]) });
  }
  set(P: RealPreset) {
    const u = this.uniforms, f = P.finish;
    u.get("fSat")!.value = f.sat; u.get("fCon")!.value = f.contrast; u.get("fVig")!.value = f.vig;
    u.get("fShadow")!.value.set(...f.shadow); u.get("fHigh")!.value.set(...f.high);
  }
}
