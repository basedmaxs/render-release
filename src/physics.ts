// REALISM layer (v18.8): shiny metal that reflects the sky + real-world physics as pure functions of (shot, frame).
// The world stays the painted diorama; what changes is how METAL behaves and how things MOVE:
//   steel(kind, hex)   polished iron / brass / lacquer / black iron / rail steel (metalness + low roughness, so the sun and the sky glint on it)
//   SparkRig           sparks thrown off a sliding wheel: gravity, bounces, cooling colour white-yellow -> orange -> red, motion streaks, a flickering light
//   kin()/brakePower() speed and acceleration from a position function -> how hard the brakes bite -> how many sparks
//   ballistic()        closed-form flight with bounces (usable for any thrown thing: sparks, pebbles, coins, water drops)
//   physCheck()        numbers for tools/physcheck.mjs (speed, acceleration, rolling-wheel rate)
// Everything is deterministic (hash, no Math.random), so a frame renders the same on every run and on every CI chunk.
// Flags (URL hash): #toy = old matte toy metals and no sparks   #nophys = keep shiny metal, no sparks
import * as THREE from "three";
import { RFLAG } from "./real";
import { G, clamp, hash01, ballistic, kin, brakePower, rollAngle, PHYS_LIMITS, physCheck } from "./physmath";
export { G, hash01, ballistic, kin, brakePower, rollAngle, PHYS_LIMITS, physCheck };   // the pure maths lives in physmath.ts (no three.js, so tools/selftest.mjs and tools/physcheck.mjs run it in plain node)

// ---------------- polished metal ----------------
export type SteelKind = "rail" | "railFoot" | "tire" | "rod" | "brass" | "iron" | "lacquer" | "chrome";
const SC = new Map<string, THREE.Material>();
/** metal materials of the realism look. `hex` is the paint colour for `lacquer` (glossy enamel on the boiler: a clear coat over paint) and the tint for the others.
 *  Roughness .18-.3 is what makes the sun glint travel along a rod while the train rolls; metalness 1 makes it mirror the blue sky and the green ground.
 *  With #toy the caller's own matte material is used instead (see `metalOr`). */
export function steel(kind: SteelKind, hex?: string): THREE.Material {
  const k = `${kind}|${hex ?? ""}`; let m = SC.get(k); if (m) return m;
  const std = (c: string, rough: number, metal: number) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
  switch (kind) {
    case "rail": m = std(hex ?? "#d3d9e2", 0.2, 1); break;                 // the running surface: worn bright by the wheels
    case "railFoot": m = std(hex ?? "#6e4a38", 0.78, 0.45); break;         // web + foot: rust brown, never polished
    case "tire": m = std(hex ?? "#c9cfd9", 0.26, 1); break;                // wheel tread: turned steel
    case "rod": m = std(hex ?? "#c4cad4", 0.3, 1); break;                 // coupling / connecting rods: the brightest metal on the train
    case "brass": m = std(hex ?? "#e9b83a", 0.27, 1); break;               // boiler bands, domes, hubs, bells
    case "iron": m = std(hex ?? "#26252c", 0.42, 0.85); break;             // black iron: smokebox, chimney, frame, cowcatcher (dark but glints)
    case "chrome": m = std(hex ?? "#f2f5fa", 0.1, 1); break;
    case "lacquer": { const p = new THREE.MeshPhysicalMaterial({ color: hex ?? "#1f6b43", roughness: 0.38, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.1 }); m = p; break; }
  }
  m!.userData.steel = kind; SC.set(k, m!); return m!;
}
/** the realism metal, or the old matte toy material when `#toy` is on */
export const metalOr = (toy: THREE.Material, kind: SteelKind, hex?: string): THREE.Material => (RFLAG.steel ? steel(kind, hex) : toy);

// ---------------- sparks ----------------
/** colour of a spark by relative age u (0 = just thrown): white-yellow steel at about 1500 C -> orange -> deep red -> out. HDR (above 1) so the bloom picks it up. */
export function sparkColor(u: number, out = new THREE.Color()) {
  const w: [number, number, number] = [6.0, 5.0, 2.8], o: [number, number, number] = [4.6, 1.8, 0.35], r: [number, number, number] = [1.15, 0.2, 0.05], d: [number, number, number] = [0.2, 0.03, 0.01];
  const mix = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t) as [number, number, number];
  const c = u < 0.18 ? w : u < 0.55 ? mix(w, o, (u - 0.18) / 0.37) : u < 0.85 ? mix(o, r, (u - 0.55) / 0.3) : mix(r, d, clamp((u - 0.85) / 0.15));
  return out.setRGB(c[0], c[1], c[2]);
}
/** one source of sparks: a wheel (or shoe) rubbing a rail. All functions are of absolute time in seconds, so a spark thrown 0.3 s ago is where it fell,
 *  even though the wheel has moved on. `x(ts)` = the wheel's world x at time ts, `v(ts)` = the train's ground speed (m/s, +x), `power(ts)` = 0..1 (brakePower). */
export type SparkEmitter = { x: (ts: number) => number; y: number; z: number; side: 1 | -1; v: (ts: number) => number; power: (ts: number) => number; weight: number };
export type SparkOpts = { slots?: number; cycle?: number; floorY?: number; thick?: number; light?: boolean; seed?: number };
export class SparkRig {
  mesh: THREE.InstancedMesh | null = null; heads: THREE.InstancedMesh | null = null; light: THREE.PointLight;   // mesh = the thin cooling tail, heads = the short white-hot tip
  private K: number; private C: number; private floorY: number; private thick: number; private seed: number; private n = 0;
  private root: THREE.Object3D; private dummy = new THREE.Object3D(); private col = new THREE.Color(); private q = new THREE.Quaternion(); private ax = new THREE.Vector3(1, 0, 0); private dir = new THREE.Vector3();
  constructor(root: THREE.Object3D, o: SparkOpts = {}) {
    this.root = root; this.K = o.slots ?? 34; this.C = o.cycle ?? 0.4; this.floorY = o.floorY ?? 0.3; this.thick = o.thick ?? 0.07; this.seed = o.seed ?? 7;
    this.light = new THREE.PointLight("#ff8a2e", 0, 6, 2); this.light.visible = false; this.light.castShadow = false; root.add(this.light);
  }
  private ensure(n: number) {
    if (this.mesh && this.n === n) return; this.n = n;
    for (const o of [this.mesh, this.heads]) if (o) { this.root.remove(o); o.dispose(); }
    const mk = (th: number) => {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }); m.userData.noRich = true;
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, th, th), m, Math.max(1, n * this.K)); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
      im.setColorAt(0, this.col.setRGB(1, 1, 1)); this.root.add(im); return im;
    };
    this.mesh = mk(this.thick * 0.6); this.heads = mk(this.thick * 1.15);
  }
  /** call every frame from World.update with the absolute time t (s) */
  update(t: number, ems: SparkEmitter[]) {
    if (!RFLAG.phys) { if (this.mesh) this.mesh.visible = false; if (this.heads) this.heads.visible = false; this.light.visible = false; return; }
    this.ensure(ems.length); const M = this.mesh!, Hd = this.heads!, K = this.K, C = this.C, d = this.dummy; M.visible = true; Hd.visible = true;
    let lx = 0, lz = 0, ly = 0, lw = 0, live = 0;
    ems.forEach((e, ei) => {
      for (let k = 0; k < K; k++) {
        const idx = ei * K + k, ph = (k / K) * C, nCyc = Math.floor((t - ph) / C), ts = nCyc * C + ph, age = t - ts;
        const s1 = hash01(this.seed, ei, k, nCyc), s2 = hash01(this.seed + 1, ei, k, nCyc), s3 = hash01(this.seed + 2, ei, k, nCyc), s4 = hash01(this.seed + 3, ei, k, nCyc);
        const life = C * (0.45 + 0.55 * s2), pw = clamp(e.power(ts) * e.weight, 0, 1);
        if (nCyc < 0 || s1 > Math.pow(pw, 0.6) || age > life) { d.position.set(0, -50, 0); d.scale.setScalar(0); d.updateMatrix(); M.setMatrixAt(idx, d.matrix); Hd.setMatrixAt(idx, d.matrix); continue; }
        // thrown off the sliding tread: forward along the track, low and a little outward; speed = a share of the train speed + ejecta 1.5-6.5 m/s (grinding sparks are slow compared with a bullet)
        const v = e.v(ts), el = (4 + 36 * Math.pow(s3, 1.4)) * Math.PI / 180, az = (-22 + 58 * s4) * Math.PI / 180, sp = 0.5 * Math.abs(v) + 1.5 + 5 * s2 * s2, ce = Math.cos(el);
        const vel: [number, number, number] = [sp * ce * Math.cos(az) + 0.65 * v, sp * Math.sin(el), sp * ce * Math.sin(az) * e.side];
        const p0: [number, number, number] = [e.x(ts) - 0.04, e.y, e.z];
        const p = ballistic(p0, vel, age, this.floorY, 0.38, 0.8);
        // the streak is the path travelled during the shutter (1/36 s): head at p, tail behind along the velocity at that instant
        const vy = vel[1] - G * Math.min(age, 1), vx = vel[0], vz = vel[2], spd = Math.hypot(vx, vy, vz), len = clamp(spd * 0.055 + 0.14, 0.2, 1.1), hl = 0.1 + 0.03 * spd / 6, u = age / life;
        this.dir.set(vx, p[1] <= this.floorY + 1e-3 ? 0 : vy, vz).normalize(); this.q.setFromUnitVectors(this.ax, this.dir);
        d.position.set(p[0] - this.dir.x * len / 2, p[1] - this.dir.y * len / 2, p[2] - this.dir.z * len / 2); d.quaternion.copy(this.q);
        d.scale.set(len, 1 - 0.55 * u, 1 - 0.55 * u); d.updateMatrix(); M.setMatrixAt(idx, d.matrix); M.setColorAt(idx, sparkColor(u + 0.12, this.col));    // tail: already cooler than the tip
        d.position.set(p[0] - this.dir.x * hl / 2, p[1] - this.dir.y * hl / 2, p[2] - this.dir.z * hl / 2);                                                       // tip: the hottest part, the first bit of the streak
        d.scale.set(hl, 1 - 0.4 * u, 1 - 0.4 * u); d.updateMatrix(); Hd.setMatrixAt(idx, d.matrix); Hd.setColorAt(idx, sparkColor(Math.max(0, u - 0.2), this.col).multiplyScalar(1.25));
        if (age < 0.12) { lx += p0[0]; ly += p0[1]; lz += p0[2]; lw += pw; live++; }
      }
    });
    M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; Hd.instanceMatrix.needsUpdate = true; if (Hd.instanceColor) Hd.instanceColor.needsUpdate = true;
    // the glow on the ground and the wheels: one light at the weighted centre of the fresh sparks, flicker = a deterministic function of time
    if (live > 0 && lw > 0.4 && this.light) {
      const fl = 0.75 + 0.25 * Math.sin(t * 61) * Math.sin(t * 23 + 1);
      // a small, low, warm glow: sparks are tiny sources. Kept weak and 1 m+ from the paint: a point light close to a green boiler turns it bronze (the docs/rich.md hot-spot rule)
      this.light.visible = true; this.light.position.set(lx / live, ly / live + 0.5, lz / live + 0.9); this.light.intensity = Math.min(5, 0.55 * Math.sqrt(lw)) * fl;
    } else { this.light.visible = false; this.light.intensity = 0; }
  }
}

