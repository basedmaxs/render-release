// GURITA: the things of the story that are drawn in code and are pure functions of the frame: the clay jar (kendi), the octopus, a shark, corals, and the paths of the octopus and of the
// rising chain of jars. story.ts (the camera follows them) and world.ts (draws them) read the SAME functions, so the lens is always on the thing.
import * as THREE from "three";
const _M = new Map<string, THREE.MeshStandardMaterial>();
/** matte painted material (cached); local so that choreo.ts / story.ts load in Node without the browser-only modules */
export const paint = (hex: string, rough = 0.88, o: { flat?: boolean } = {}) => { const k = `${hex}|${rough}|${o.flat ? 1 : 0}`; let m = _M.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, flatShading: !!o.flat }); _M.set(k, m); } return m; };
export const rng = (seed: number) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export type V3 = [number, number, number];
/** first frame of every leg (absolute): story.ts builds its legs from these, so the world can tell which part of the story a frame belongs to */
export const LEG = { A: 0, B: 230, C: 390, D: 495, A2: 615, E: 945, F: 1336, G: 1645, END: 1780 } as const;
export const JS = 1.25;   // scale of every jar: 0.8 m tall, so an octopus fits

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/** piecewise smooth path: keys = [frame, point]; holds before the first and after the last */
export const pathAt = (keys: [number, V3][], f: number): V3 => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return mix3(keys[i - 1][1], keys[i][1], sm((f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};

// ------------------------------------------------------------------------------------------------------------ the jar
const OUT: [number, number][] = [[0.001, 0], [0.13, 0], [0.19, 0.03], [0.25, 0.12], [0.28, 0.24], [0.27, 0.34], [0.22, 0.43], [0.14, 0.5], [0.115, 0.56], [0.13, 0.61], [0.155, 0.64]];
const INN: [number, number][] = [[0.14, 0.648], [0.11, 0.64], [0.095, 0.58], [0.1, 0.5], [0.2, 0.42], [0.25, 0.33], [0.255, 0.22], [0.22, 0.1], [0.12, 0.04], [0.001, 0.035]];
/** a clay jar: round belly, narrow neck, a lip. Origin on the ground at the middle of the base, +y up. `cut` removes the front half (phi 0 = +z) to show the inside. `rope`: a cord round the neck. */
export function kendi(o: { cut?: boolean; rope?: boolean; color?: string; s?: number } = {}) {
  const pts = [...OUT, ...INN].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 36, o.cut ? Math.PI / 2 : 0, o.cut ? Math.PI : Math.PI * 2);
  const n = pts.length, col = new Float32Array(geo.attributes.position.count * 3), outer = new THREE.Color(o.color ?? "#b6592f"), inner = new THREE.Color("#4b2517"), c = new THREE.Color();
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const j = i % n, y = geo.attributes.position.getY(i); c.copy(j < OUT.length ? outer : inner);
    if (j < OUT.length) c.offsetHSL(0, 0, (Math.sin(y * 26) * 0.025) - (y < 0.1 ? 0.04 : 0));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.012, 6, 24).rotateX(Math.PI / 2), paint("#7a5a34", 0.9)); band.position.y = 0.55; // a groove painted as a band of rope
  if (o.rope !== false) g.add(band);
  g.scale.setScalar((o.s ?? 1) * JS);
  return g;
}

// ------------------------------------------------------------------------------------------------------------ the octopus
export type Octo = { g: THREE.Group; body: THREE.Group; arms: THREE.Group[][]; eyes: THREE.Mesh[]; mantle: THREE.Mesh };
const NSEG = 7;
export function octopus(skin = "#e0552b"): Octo {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const sk = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.5, emissive: new THREE.Color(skin).multiplyScalar(0.12) }), bell = paint("#f2a678", 0.55), white = paint("#f8f3ea", 0.35), black = paint("#14121a", 0.3);
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), sk); mantle.scale.set(0.15, 0.24, 0.15); mantle.position.set(-0.07, 0.3, 0); mantle.rotation.z = 0.55; mantle.castShadow = true; body.add(mantle);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), sk); head.position.set(0.02, 0.17, 0); head.scale.set(1, 0.95, 1.05); head.castShadow = true; body.add(head);
  const web = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.07, 18), bell); web.position.set(0, 0.07, 0); body.add(web);
  const eyes: THREE.Mesh[] = [];
  for (const z of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), white); e.position.set(0.11, 0.21, z * 0.085); body.add(e); eyes.push(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), black); p.position.set(0.032, 0, z * 0.004); e.add(p);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.047, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), sk); lid.position.set(0, 0.002, 0); lid.rotation.z = -0.25; e.add(lid);
  }
  const arms: THREE.Group[][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, root = new THREE.Group(); root.position.set(Math.cos(a) * 0.075, 0.1, Math.sin(a) * 0.075); root.rotation.y = -a; body.add(root);
    const chain: THREE.Group[] = []; let parent: THREE.Object3D = root;
    for (let k = 0; k < NSEG; k++) {
      const L = 0.092 * Math.pow(0.9, k), r0 = 0.036 * Math.pow(0.86, k), r1 = 0.036 * Math.pow(0.86, k + 1);
      const j = new THREE.Group(); parent.add(j);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 8), k < 3 ? sk : sk); s.rotation.z = -Math.PI / 2; s.position.x = L / 2; s.castShadow = true; j.add(s);
      const nxt = new THREE.Group(); nxt.position.x = L; j.add(nxt); chain.push(j); parent = nxt;
    }
    arms.push(chain);
  }
  return { g, body, arms, eyes, mantle };
}
export type OctoPose = { lift?: number; curl?: number; wave?: number; rate?: number; spread?: number; breathe?: number };
/** arms and breathing as a function of time (seconds): `lift` pitch of the first joint (negative = onto the floor), `curl` bend of every later joint, `wave` amplitude of the travelling ripple */
export function poseOcto(o: Octo, t: number, p: OctoPose = {}) {
  const lift = p.lift ?? -0.5, curl = p.curl ?? 0.1, wave = p.wave ?? 0.25, rate = p.rate ?? 3, sp = p.spread ?? 1, br = p.breathe ?? 1;
  o.arms.forEach((ch, i) => ch.forEach((j, k) => {
    const rip = Math.sin(t * rate - k * 0.85 + i * 1.1) * wave * (0.35 + k * 0.14);
    j.rotation.z = (k === 0 ? lift : curl * (0.6 + k * 0.1)) + rip;
    j.rotation.y = Math.sin(t * rate * 0.6 + i * 0.7 + k * 0.4) * wave * 0.5 * (k > 0 ? 1 : 0);
  }));
  o.body.scale.set(1, 1 + Math.sin(t * 2.2) * 0.025 * br, 1);
  o.mantle.scale.set(0.15 * (1 + Math.sin(t * 2.2 + 1) * 0.04 * br), 0.24, 0.15);
  void sp;
}

// ------------------------------------------------------------------------------------------------------------ a shark (the predator: a dark shape in the blue)
export function shark() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#46606e", roughness: 0.6 }), belly = paint("#cfd9de", 0.6);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); body.scale.set(2.3, 0.55, 0.62); g.add(body);
  const under = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), belly); under.scale.set(2.25, 0.5, 0.6); under.position.y = -0.04; g.add(under);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 14), m); snout.rotation.z = -Math.PI / 2; snout.position.x = 2.5; snout.scale.set(1, 1, 0.9); g.add(snout);
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.95, 4), m); dorsal.position.set(0.2, 0.75, 0); dorsal.rotation.z = -0.35; dorsal.scale.z = 0.25; g.add(dorsal);
  const tail = new THREE.Group(); tail.position.x = -2.2; g.add(tail);
  for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.5, 4), m); f.position.set(-0.45, s * 0.5, 0); f.rotation.z = s * 0.55 + Math.PI / 2 * 0 ; f.rotation.z = s > 0 ? 0.5 : Math.PI - 0.5; f.scale.z = 0.22; tail.add(f); }
  for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 4), m); f.position.set(0.9, -0.38, s * 0.5); f.rotation.x = s * 1.1; f.rotation.z = 0.7; f.scale.y = 1; g.add(f); }
  (g as any).tail = tail;
  return g;
}

// ------------------------------------------------------------------------------------------------------------ corals and weeds
export function coral(seed: number, kind: "branch" | "brain" | "tube" | "fan", color: string, s = 1) {
  const r = rng(seed), g = new THREE.Group(), m = paint(color, 0.7), m2 = paint(new THREE.Color(color).offsetHSL(0.02, 0, 0.1).getStyle(), 0.7);
  if (kind === "branch") {
    const grow = (x: number, y: number, z: number, len: number, ax: number, az: number, d: number) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * (1 - d * 0.15), 0.06 * (1 - d * 0.1), len, 7), d % 2 ? m : m2); c.position.set(x + Math.sin(az) * len / 2, y + Math.cos(ax) * len / 2, z + Math.sin(ax) * len / 2); c.rotation.set(ax, 0, -az); c.castShadow = true; g.add(c);
      if (d < 3) for (let k = 0; k < 2; k++) grow(x + Math.sin(az) * len, y + Math.cos(ax) * len, z + Math.sin(ax) * len, len * 0.72, ax + (r() - 0.5) * 1.1, az + (k ? 0.6 : -0.6) + (r() - 0.5) * 0.4, d + 1);
    };
    for (let k = 0; k < 3; k++) grow((r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2, 0.34, (r() - 0.5) * 0.5, (r() - 0.5) * 0.8, 0);
  } else if (kind === "brain") {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); b.scale.set(1, 0.7, 1); b.castShadow = true; g.add(b);
    for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.045, 0.014, 5, 22, Math.PI * 1.6), m2); t.rotation.x = -Math.PI / 2; t.position.y = 0.3 - i * 0.012; t.rotation.z = i; g.add(t); }
  } else if (kind === "tube") {
    for (let k = 0; k < 7; k++) { const h = 0.4 + r() * 0.7, c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h, 10, 1, true), m); c.position.set((r() - 0.5) * 0.5, h / 2, (r() - 0.5) * 0.5); c.castShadow = true; g.add(c); const top = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10).rotateX(-Math.PI / 2), paint("#3b1d3a", 0.9)); top.position.set(c.position.x, h - 0.01, c.position.z); g.add(top); }
  } else {
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.6, 18, 0, Math.PI), new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide })); f.position.y = 0.05; g.add(f);
    for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.6, 4), m2); v.position.set(0, 0.05 + 0.28, 0.003); v.rotation.z = (i - 2.5) * 0.3; g.add(v); }
    f.position.y = 0.03; g.rotation.y = r() * 6;
  }
  g.scale.setScalar(s); return g;
}
export function seaweed(seed: number, h = 1.8, color = "#3f9b4b") {
  const r = rng(seed), g = new THREE.Group(), blades: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1, h * (0.7 + r() * 0.5), 1, 6), new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL((r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.1), roughness: 0.8, side: THREE.DoubleSide }));
    b.geometry.translate(0, h * 0.4, 0); b.position.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); b.rotation.y = r() * 3; g.add(b); blades.push(b);
  }
  (g as any).sway = (t: number) => blades.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.1 + i * 1.3 + seed) * 0.16; b.rotation.x = Math.sin(t * 0.8 + i) * 0.08; });
  return g;
}
/** a school of small fish orbiting a centre: instanced cones, a pure function of t */
export function school(n: number, seed: number, color = "#ffd24a") {
  const r = rng(seed), mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.26, 5).rotateZ(-Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: new THREE.Color(color).multiplyScalar(0.2) }), n);
  const ph = Array.from({ length: n }, () => ({ a: r() * 6.28, rr: 2 + r() * 3.2, y: (r() - 0.5) * 1.6, sp: 0.35 + r() * 0.2, off: r() * 6 }));
  const d = new THREE.Object3D();
  const tick = (t: number, c: V3) => ph.forEach((p, i) => {
    const a = p.a + t * p.sp; d.position.set(c[0] + Math.cos(a) * p.rr, c[1] + p.y + Math.sin(t * 1.3 + p.off) * 0.15, c[2] + Math.sin(a) * p.rr * 0.7); d.rotation.set(0, -a + Math.PI / 2 * 0 - Math.PI / 2 + Math.PI, Math.sin(t * 6 + p.off) * 0.12); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  });
  return { mesh, tick };
}

// ------------------------------------------------------------------------------------------------------------ kinematics
// place E (the sandy floor, leg-local metres): the rocks with a crevice, the jar lying on its side
export const E_CREVICE: V3 = [0.38, 0.2, -4.35];
export const E_JAR: V3 = [3.2, 0.35, -2.5];
/** the octopus of place E at leg-local frame f: position, heading (yaw), how fast it crawls, whether it is inside the crevice / the jar (hidden), and the pose */
export const octoE = (f: number): { pos: V3; yaw: number; crawl: number; hid: number; mode: "crawl" | "hide" | "jar" | "rise"; } => {
  const keys: [number, V3][] = [[0, [-5.6, 0.2, -0.4]], [25, [-5.0, 0.2, -0.8]], [125, [0.2, 0.2, -3.2]], [150, [0.3, 0.2, -3.8]], [172, E_CREVICE], [214, E_CREVICE], [252, [1.9, 0.2, -2.9]], [300, [2.9, 0.33, -2.5]]];
  const pos = pathAt(keys, f), pv = pathAt(keys, f - 3), dx = pos[0] - pv[0], dz = pos[2] - pv[2], moving = Math.hypot(dx, dz) > 0.002;
  const yaw = moving ? Math.atan2(-dz, dx) : f < 125 ? 0.9 : f > 214 ? 0.1 : Math.PI / 2;
  const hid = f >= 160 && f < 218 ? sm((f - 160) / 14) * (1 - sm((f - 204) / 14)) : f >= 286 ? sm((f - 286) / 14) : 0;
  const mode = f >= 335 ? "rise" : f >= 286 ? "jar" : f >= 160 && f < 218 ? "hide" : "crawl";
  return { pos: f >= 335 ? jarE(f).pos : pos, yaw, crawl: moving ? 1 : 0.2, hid, mode };
};
/** the jar of place E: lies on its side until the rope pulls (frame 330), then stands and rises. rotation z: PI/2 = mouth toward -x */
export const jarE = (f: number): { pos: V3; rotZ: number; slack: number } => {
  const u = sm((f - 326) / 44), up = sm((f - 340) / 51);
  return { pos: [E_JAR[0] + 0.1 * u, lerp(E_JAR[1], 1.25, up) + (f > 360 ? 0 : 0), E_JAR[2]], rotZ: lerp(Math.PI / 2, 0, sm((f - 330) / 34)), slack: 1 - u };
};
/** shark of place E, leg-local frame -> position (crosses the back of the scene) */
export const sharkE = (f: number): V3 => [lerp(-13, 13, clamp01((f - 105) / 135)), 2.6 + Math.sin(f * 0.04) * 0.2, -8.6];

// place F (reef wall): the chain of jars rises along the rope at x = 0, z = 0
export const F_RISE = 0.032;   // metres per frame
export const jarFy = (f: number, i: number) => 1.25 + i * 1.9 + Math.max(0, f) * F_RISE;
