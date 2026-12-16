// SEA + CROWD EFFECTS (v23). Small helpers that the reference look needs and the older sets lacked.
//   foamLayer(sea, o)   white foam on a `seaSurface()`: streaks that crawl with the swell, strongest on the crests, plus a fine fizz; one extra draw call that shares the sea geometry
//   spray(o)            a burst of droplets thrown up from a point (breaking wave, bow, impact); pure function of time, no state
//   crowdBob(group, o)  makes an instanced crowd (soldierCrowd, any InstancedMesh) bounce / sway in a vertex shader: 5 000 people cost nothing extra; returns { tick }
//   rainSheet(o)        a soft falling-rain curtain (billboard streak texture) for the camera side of a shot; `rain()` in detail.ts stays for thin streaks
import * as THREE from "three";
import { ctex } from "./paint";

/** tileable foam: wispy streaks and bubbles, white on transparent */
const foamTex = () => ctex("foamTex", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {   // streaks along x, wrapped so the tile is seamless
    const x = r() * 512, y = r() * 512, len = 14 + r() * 90, a = 0.05 + r() * 0.22; g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 0.8 + r() * 2.6;
    for (const dx of [-512, 0, 512]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + len / 2, y + (r() - 0.5) * 8, x + dx + len, y + (r() - 0.5) * 5); g.stroke(); }
  }
  for (let i = 0; i < 2600; i++) {   // bubbles
    const x = r() * 512, y = r() * 512, rad = 0.6 + r() * 2.4; g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.arc(x + dx, y + dy, rad, 0, 6.2832); g.fill(); }
  }
});
export type SeaLike = { mesh: THREE.Mesh };
export function foamLayer(sea: SeaLike, o: { amp?: number; tile?: number; strength?: number; lift?: number } = {}) {
  const A = o.amp ?? 1.7, T = o.tile ?? 14, K = o.strength ?? 1, map = foamTex().clone(); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true;
  const U = { uT: { value: 0 }, uK: { value: K } };
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: true, color: "#f2f8ff", polygonOffset: true, polygonOffsetFactor: -2 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vHt; varying vec2 vWp; uniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>\n  vHt = position.y / ${(A * 2.0).toFixed(2)}; vWp = position.xz;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vHt; varying vec2 vWp; uniform float uT, uK;")
      .replace("#include <map_fragment>", `
  vec2 q = vWp / ${T.toFixed(1)}; vec4 f1 = texture2D(map, q + vec2(uT * 0.020, uT * 0.006)), f2 = texture2D(map, q * 1.7 + vec2(-uT * 0.014, uT * 0.011) + 0.37);
  float crest = smoothstep(0.18, 0.62, vHt), fizz = smoothstep(-0.05, 0.3, vHt) * 0.35;
  float fa = clamp((f1.a * f2.a * 2.2 + f1.a * 0.35) * (crest + fizz) * uK, 0.0, 0.92);
  diffuseColor.a *= fa; diffuseColor.rgb *= 1.0;`);
  };
  const mesh = new THREE.Mesh(sea.mesh.geometry, m); mesh.frustumCulled = false; mesh.position.y = o.lift ?? 0.04; mesh.renderOrder = 2;
  return { mesh, tick: (t: number) => { U.uT.value = t; } };
}

/** droplets thrown from `at`: position of drop i at time t is a ballistic arc that repeats every `life` seconds */
export function spray(o: { at?: [number, number, number]; n?: number; speed?: number; spread?: number; life?: number; size?: number; color?: string; dir?: [number, number, number] } = {}) {
  const n = o.n ?? 400, life = o.life ?? 1.6, at = o.at ?? [0, 0, 0], d = o.dir ?? [0, 1, 0], sp = o.speed ?? 9, spr = o.spread ?? 0.6;
  const seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = Math.abs((Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  const m = new THREE.PointsMaterial({ color: o.color ?? "#eef6ff", size: o.size ?? 0.22, sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false }); const p = new THREE.Points(g, m); p.frustumCulled = false;
  const tick = (t: number) => {
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const a = seed[i * 4], b = seed[i * 4 + 1], c = seed[i * 4 + 2], ph = seed[i * 4 + 3], u = (((t / life + ph) % 1) + 1) % 1, tt = u * life, v = sp * (0.5 + 0.7 * a);
      pos.setXYZ(i, at[0] + (d[0] * v + (b - 0.5) * sp * spr * 2) * tt, at[1] + (d[1] * v + (c - 0.5) * sp * spr) * tt - 4.9 * tt * tt, at[2] + (d[2] * v + (a - 0.5) * sp * spr * 2) * tt);
    }
    pos.needsUpdate = true; m.opacity = 0.8;
  };
  tick(0); return { mesh: p, tick };
}

/** bounce / sway an instanced crowd in the vertex shader. amp in metres, rate in Hz. Walks the group and patches every InstancedMesh material. */
export function crowdBob(group: THREE.Object3D, o: { amp?: number; rate?: number; sway?: number } = {}) {
  const U = { uBt: { value: 0 }, uBa: { value: o.amp ?? 0.12 }, uBr: { value: o.rate ?? 2.2 }, uBs: { value: o.sway ?? 0.05 } };
  group.traverse((ob) => {
    const im = ob as THREE.InstancedMesh; if (!im.isInstancedMesh) return; const m = im.material as THREE.MeshStandardMaterial;
    m.customProgramCacheKey = () => "crowdbob"; m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uBt, uBa, uBr, uBs;").replace("#include <begin_vertex>", `#include <begin_vertex>
#ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
  transformed.y += abs(sin(uBt * uBr * 3.1416 + ph)) * uBa * (0.6 + 0.4 * sin(ph * 3.0));
  transformed.x += sin(uBt * uBr * 1.7 + ph * 0.7) * uBs * transformed.y;
#endif`);
    }; m.needsUpdate = true;
  });
  return { tick: (t: number) => { U.uBt.value = t; } };
}

/** a soft curtain of rain in front of the lens: two crossed streak sheets that follow the camera */
export function rainSheet(o: { w?: number; h?: number; opacity?: number } = {}) {
  const map = ctex("rainSheet", 256, 512, (g, r) => { g.clearRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 512, l = 20 + r() * 60; g.strokeStyle = `rgba(220,232,255,${0.15 + r() * 0.5})`; g.lineWidth = 0.8 + r() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.12, y + l); g.stroke(); } }).clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true;
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, opacity: o.opacity ?? 0.7, depthWrite: false, fog: false }), W = o.w ?? 6, H = o.h ?? 10;
  const grp = new THREE.Group(); for (const [z, sc] of [[-2.2, 1], [-4.5, 1.7]] as [number, number][]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W * sc, H * sc), m.clone()); p.position.z = z; grp.add(p); (p.material as THREE.MeshBasicMaterial).map = map.clone(); (p.material as THREE.MeshBasicMaterial).map!.repeat.set(1.4 * sc, 1.4 * sc); (p.material as THREE.MeshBasicMaterial).map!.needsUpdate = true; }
  return { group: grp, tick: (t: number, cam: THREE.Camera) => { grp.position.copy(cam.position); grp.quaternion.copy(cam.quaternion); grp.children.forEach((c, i) => { const mm = (c as THREE.Mesh).material as THREE.MeshBasicMaterial; mm.map!.offset.set(0.0, -t * (2.4 + i * 1.1)); }); } };
}
