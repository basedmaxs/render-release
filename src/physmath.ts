// Pure maths of the REALISM layer (v18.8): no imports, so `node tools/selftest.mjs` and `node tools/physcheck.mjs` can run it without a browser.
// engine/physics.ts re-exports all of it next to the three.js parts (steel materials, SparkRig).
export const G = 9.81;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** integer hash -> 0..1 (no state, same answer every time) */
export const hash01 = (a: number, b = 0, c = 0, d = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647 + d * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519); h ^= h >>> 13;
  return ((h >>> 0) % 1000003) / 1000003;
};

// ---------------- kinematics ----------------
/** speed (m/s) and acceleration (m/s^2, negative = braking) of x(f) by central differences at frame f; lo / hi keep the samples inside the shot */
export function kin(xAt: (f: number) => number, f: number, o: { fps?: number; lo?: number; hi?: number; h?: number } = {}) {
  const fps = o.fps ?? 30, h = o.h ?? 2, lo = o.lo ?? -1e9, hi = o.hi ?? 1e9;
  const fc = hi - lo > 2 * h ? clamp(f, lo + h, hi - h) : f;       // inside the shot: slide the window in at the ends instead of squashing it (that gave a false acceleration on the first frame)
  const x0 = xAt(fc - h), x1 = xAt(fc), x2 = xAt(fc + h), dt = h / fps;
  return { v: (x2 - x0) / (2 * dt), a: (x2 - 2 * x1 + x0) / (dt * dt) };
}
/** how hard the brakes bite, 0..1: a service stop is about -0.7 .. -1.2 m/s^2; sparks need real friction power, which is proportional to speed, so they fade as the train stops */
export const brakePower = (v: number, a: number) => smooth(0.55, 2.2, -a) * smooth(0.6, 4.5, Math.abs(v));
/** a wheel that rolls without slipping turns by x / r (rad): the angle to put on `userData.spin` objects */
export const rollAngle = (x: number, r: number) => -(x / r);

// ---------------- ballistic flight with bounces ----------------
/** position of a thrown point `age` seconds after leaving p with velocity v; the floor at floorY returns e of the vertical speed and mu of the horizontal one; at most `maxB` bounces */
export function ballistic(p: [number, number, number], v: [number, number, number], age: number, floorY: number, e = 0.38, mu = 0.8, maxB = 3, g = G): [number, number, number] {
  let [x, y, z] = p, [vx, vy, vz] = v, t = age;
  for (let b = 0; b <= maxB; b++) {
    const disc = vy * vy + 2 * g * (y - floorY);
    const tau = disc >= 0 ? (vy + Math.sqrt(disc)) / g : Infinity;     // time until the floor, positive root of y + vy t - g t^2 / 2 = floorY
    if (tau >= t || b === maxB) return [x + vx * t, Math.max(floorY, y + vy * t - 0.5 * g * t * t), z + vz * t];
    x += vx * tau; z += vz * tau; y = floorY; vy = e * (g * tau - vy); vx *= mu; vz *= mu; t -= tau;
    if (vy < 0.35) return [x + vx * t, floorY, z + vz * t];            // rolled out
  }
  return [x, y, z];
}


// ---------------- numbers for tools/physcheck.mjs ----------------
/** limits a viewer's eye knows: a steam train at speed 10-30 m/s, a service brake -0.5..-1.2 m/s^2, an emergency stop -1.5; anything beyond is a toy (fine, but say so in work/PLAN.md) */
export const PHYS_LIMITS = { vMax: 33, decelService: 1.3, decelEmergency: 2.6, accel: 1.2, sparkDecel: 0.55 };   // service stop ~0.5-1.0, a real emergency stop ~1.3-1.5 m/s^2
export function physCheck(name: string, xAt: (f: number) => number, a: number, b: number, fps = 30, rWheel = 0.78) {
  const rows: { f: number; v: number; a: number; omega: number; flags: string[] }[] = [];
  for (let f = a; f < b; f += Math.max(1, Math.round((b - a) / 6))) {
    const k = kin(xAt, f, { fps, lo: a, hi: b - 1, h: 3 }), flags: string[] = [], L = PHYS_LIMITS;
    if (Math.abs(k.v) > L.vMax) flags.push(`speed ${(k.v * 3.6).toFixed(0)} km/h is above a steam train`);
    if (k.a < -L.decelEmergency) flags.push(`braking ${k.a.toFixed(1)} m/s^2 is harder than anything a train does (a real emergency stop is about -1.3 to -1.5): slow the train down or lengthen the shot`);
    else if (k.a < -L.decelService) flags.push(`braking ${k.a.toFixed(1)} m/s^2 is a hard emergency-style stop: sparks and squeal are right for it; keep people off the edge of the platform`);
    if (k.a > L.accel) flags.push(`acceleration ${k.a.toFixed(1)} m/s^2 is above what a locomotive can pull`);
    rows.push({ f, v: k.v, a: k.a, omega: Math.abs(k.v) / rWheel, flags });
  }
  return { name, rows };
}
