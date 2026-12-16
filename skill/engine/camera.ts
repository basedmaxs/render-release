// Camera kit: free 3D camera moves (orbit, path, crane, track, dolly zoom), the push-in / glide grammar of the references, impact kicks,
// and one preset per camera JOB (docs/staging.md section 2, docs/camera.md).
//
// A camera is a pure function of the frame: `(f) => { pos, look, fov?, roll? }`, so any frame renders on its own (frame-parallel render).
// Conventions: world metres, y up. Compass `az` in degrees: 0 = the camera stands on the +z side of its subject and looks toward -z,
// 90 = on the +x side (same as scaleCam in modes.ts). `fov` is the VERTICAL field of view in degrees (the frame is 9:16, so the
// horizontal field is 0.5625 x as wide). `roll` is in radians (world.ts applies cam.rotateZ(roll)).
//
//   const keys: Key[] = [
//     { f: 0,  s: establish({ subject: [1.9, 0.95, 1.5], az: 55, dist: 3.6, h: 1.5, fov: 60, f0: 0 }) },
//     { f: 40, dur: 24, s: insert({ object: [1.55, 0.8, 0.6], dist: 1.4, f0: 40 }) },        // glide to a close shot of the object
//     { f: 70, cut: true, s: reaction({ face: [3.2, 1.45, 2.7], f0: 70 }) },                 // hard cut
//   ];
//   export const camAt = (id, f) => withKicks(runKeys(keys, f), f, KICKS);
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number;
  /** RACK FOCUS (landhold.ts rackFocus): the world point the lens is focused on when it is not the look point; main.js reads it from camAt() for the depth of field */ focus?: V3 };
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export type CamFn = (f: number) => Shot;
export type Ease = "linear" | "smooth" | "in" | "out" | "inout" | [number, number, number, number];
/** a key: the camera glides to `s(f)` over `dur` frames (default 24) STARTING at frame `f` (to centre the move on a beat, set f = beat - dur/2), or cuts on frame `f` when `cut` */
export type Key = { f: number; dur?: number; cut?: boolean; ease?: Ease; s: CamFn };

const rad = (d: number) => (d * Math.PI) / 180;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
/** portrait frame: horizontal field = ASPECT x vertical field */
export const ASPECT = 9 / 16;

// ---------------------------------------------------------------- easing
/** reference ease: symmetric smootherstep (attack = release, about 10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
/** CSS / Blender style cubic bezier ease through (0,0) (x1,y1) (x2,y2) (1,1) */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => (u: number) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t, Y = (t: number) => ((ay * t + by) * t + cy) * t, dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  let t = u;
  for (let i = 0; i < 8; i++) { const e = X(t) - u; if (Math.abs(e) < 1e-6) break; const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
  if (t < 0 || t > 1 || Math.abs(X(t) - u) > 1e-4) { let lo = 0, hi = 1; t = u; for (let i = 0; i < 30; i++) { if (X(t) < u) lo = t; else hi = t; t = (lo + hi) / 2; } }
  return Y(t);
};
const EASES = { linear: (u: number) => u, smooth: glide, in: bezier(0.42, 0, 1, 1), out: bezier(0, 0, 0.58, 1), inout: bezier(0.42, 0, 0.58, 1) };
export const easeFn = (e: Ease = "smooth") => (Array.isArray(e) ? bezier(e[0], e[1], e[2], e[3]) : EASES[e]);
/** progress 0..1 of frames f0..f1 through an ease */
const prog = (f: number, f0: number, f1: number, e: Ease) => easeFn(e)(clamp01((f - f0) / Math.max(1, f1 - f0)));

// ---------------------------------------------------------------- keys
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: lerp3(a.pos, b.pos, k), look: lerp3(a.look, b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll, b.roll, k) });
/** the camera at frame f: the first key is the opening framing, each later key glides in (or cuts) */
export const runKeys = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), prog(f, k.f, k.f + (k.dur ?? 24), k.ease ?? "smooth"));
  }
  return cur;
};
/** frame at which the current key's move has finished (pick billboard views per key, not per frame, to avoid flicker) */
export const keyEnd = (keys: Key[], f: number) => {
  let e = 0;
  for (const k of keys) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

/** The camera a figure should pick its VIEW from on frame f (v24: the cast turns CONTINUOUSLY (real skeleton yaw), so a view no longer flips and `stage()` can simply be given the picture camera; `viewCam` stays for a story that wants a steadier camera for the cards).
 *  A card cannot turn smoothly: front / 3/4 / side / back are different drawings, so a view flips when the lens crosses a threshold (figure.ts VIEW_*). During a slow glide that is fine,
 *  the lens really is passing the figure. During a SNAP glide (punch 7 f, lock 10 f: `dur` <= `snap`) the timing is wrong: FAST_IN_SLOW_OUT has done 90 % of the move by frame 4, so a flip
 *  at frame 6 lands on an almost still image, where it is easiest to see. Here the view looks `lead` frames (default 4) ahead of the picture during a snap glide, which moves each flip
 *  into the fast part, under the blur. Measured over 144 simulated scenarios (3 figures x 8 setup angles x punch / lock x 3 start frames, no render): the number of flips is the same
 *  (65 / 53 / 24 / 2 cases with 0 / 1 / 2 / 3 flips before, 61 / 54 / 28 / 1 after), flips in the slow tail (frame >= 4) go 36 -> 0, and the camera is at 97 % of its peak speed at a flip
 *  instead of 19 %. Slow glides, hard cuts and holds: the camera of frame f itself (nothing changes). Looking ahead rather than holding the END view keeps the pose and the camera
 *  consistent for a walker (an end camera paired with an earlier pose gave an extra flip). */
export const viewCam = (keys: Key[], f: number, o: { snap?: number; lead?: number } = {}): Cam => {
  let k: Key | undefined;
  for (let i = 1; i < keys.length; i++) if (f >= keys[i].f) k = keys[i]; else break;
  const dur = k?.dur ?? 24;
  if (!k || k.cut || dur > (o.snap ?? 10) || f - k.f >= dur) return runKeys(keys, f);
  return runKeys(keys, Math.min(f + (o.lead ?? 4), k.f + dur));
};

// ---------------------------------------------------------------- the reference grammar (moved here from the bridge example)
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
export const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: the camera slides toward the look point by factor k (use pushK) */
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (the camera stays put, for lenses next to walls): tan(fov/2) shrinks by k */
export const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
export const rolled = (s: CamFn, roll: number): CamFn => (f) => ({ ...s(f), roll });

// ---------------------------------------------------------------- free 3D moves
export type OrbitO = {
  center: V3; radius: number; /** lens height (world y) */ h: number; a0: number; a1: number; f0: number; f1: number;
  /** look at center.y + lookH */ lookH?: number; fov?: number; /** end radius / height / roll (default = start) */ r1?: number; h1?: number; roll?: number; roll1?: number;
  fov1?: number; ease?: Ease;
};
/** circle (or spiral) around `center` from compass a0 to a1 degrees between f0 and f1; holds the ends outside that range */
export const orbit = (o: OrbitO): CamFn => (f) => {
  const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), a = rad(lerp(o.a0, o.a1, u)), r = lerp(o.radius, o.r1 ?? o.radius, u), c = o.center;
  return { pos: [c[0] + Math.sin(a) * r, lerp(o.h, o.h1 ?? o.h, u), c[2] + Math.cos(a) * r], look: [c[0], c[1] + (o.lookH ?? 0), c[2]],
    fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u), roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u) };
};

/** Catmull-Rom spline through `pts` (u 0..1; keep the points about evenly spaced for an even speed) */
export const spline = (pts: V3[], u: number): V3 => {
  const n = pts.length - 1;
  if (n <= 0) return pts[0];
  const x = clamp01(u) * n, i = Math.min(Math.floor(x), n - 1), t = x - i;
  const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n)];
  const c = (k: number) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
  return [c(0), c(1), c(2)];
};
export type PathO = { pts: V3[]; /** a fixed point, a second spline, or a function of the frame */ look: V3 | V3[] | ((f: number) => V3);
  f0: number; f1: number; fov?: number; fov1?: number; roll?: number; roll1?: number; ease?: Ease };
/** fly along a spline (fly-through, crane arcs, doorway moves) while looking at a point, a second spline or a moving target */
export const path = (o: PathO): CamFn => (f) => {
  const u = prog(f, o.f0, o.f1, o.ease ?? "inout");
  const look = typeof o.look === "function" ? o.look(f) : Array.isArray(o.look[0]) ? spline(o.look as V3[], u) : (o.look as V3);
  return { pos: spline(o.pts, u), look, fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u), roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u) };
};
/** straight move between two lens positions (truck, boom, pedestal) with the look point eased from `look` to `look1` */
export const move = (o: { from: V3; to: V3; look: V3; look1?: V3; f0: number; f1: number; fov?: number; fov1?: number; roll?: number; roll1?: number; ease?: Ease }): CamFn => (f) => {
  const u = prog(f, o.f0, o.f1, o.ease ?? "inout");
  return { pos: lerp3(o.from, o.to, u), look: lerp3(o.look, o.look1 ?? o.look, u), fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u), roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u) };
};
/** pan / tilt: the lens stays put and the look point eases from `look` to `look1` (retarget to the actor, the target, the next object) */
export const pan = (o: { pos: V3; look: V3; look1: V3; f0: number; f1: number; fov?: number; fov1?: number; roll?: number; ease?: Ease }) =>
  move({ from: o.pos, to: o.pos, look: o.look, look1: o.look1, f0: o.f0, f1: o.f1, fov: o.fov, fov1: o.fov1, roll: o.roll, ease: o.ease });
/** reveal: pull away from `look` along the line from -> look to `toDist` while the fov widens from `fov` to `fov1` (shows what the subject stood in) */
export const reveal = (o: { look: V3; from: V3; toDist: number; fov?: number; fov1?: number; f0: number; f1: number; roll?: number; ease?: Ease }): CamFn => {
  const v = sub3(o.from, o.look), d0 = len3(v), dir: V3 = [v[0] / d0, v[1] / d0, v[2] / d0];
  return (f) => {
    const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), d = lerp(d0, o.toDist, u);
    return { pos: add3(o.look, [dir[0] * d, dir[1] * d, dir[2] * d]), look: o.look, fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u), roll: o.roll ?? 0 };
  };
};
/** crane / boom: the lens rises (dy > 0) or sinks while it keeps looking at `look` */
export const crane = (o: { pos: V3; dy: number; look: V3; f0: number; f1: number; fov?: number; roll?: number; ease?: Ease }) =>
  move({ from: o.pos, to: [o.pos[0], o.pos[1] + o.dy, o.pos[2]], look: o.look, f0: o.f0, f1: o.f1, fov: o.fov, roll: o.roll, ease: o.ease });
/** follow a moving subject (a falling lift cabin, a walker): the lens keeps `offset` from it (world-space vector or a function of the
 *  frame) and looks at target + lookOffset; `lag` frames of delay make the lens trail the subject a little */
export const track = (o: { target: (f: number) => V3; offset: V3 | ((f: number) => V3); lookOffset?: V3; lag?: number; fov?: number; roll?: number }): CamFn => (f) => {
  const t = o.target(f), tl = o.target(f - (o.lag ?? 0)), off = typeof o.offset === "function" ? o.offset(f) : o.offset;
  return { pos: add3(tl, off), look: add3(t, o.lookOffset ?? [0, 0, 0]), fov: o.fov ?? 40, roll: o.roll ?? 0 };
};
/** dolly zoom (the Vertigo effect): the lens moves along the line `from` -> `look` to distance `toDist` while the fov changes so that
 *  the subject at `look` keeps its size and the background stretches or squeezes. Use 18-40 frames, fov 30-60. */
export const dollyZoom = (o: { look: V3; from: V3; toDist: number; fov: number; f0: number; f1: number; roll?: number; ease?: Ease }): CamFn => {
  const v = sub3(o.from, o.look), d0 = len3(v), dir: V3 = [v[0] / d0, v[1] / d0, v[2] / d0];
  return (f) => {
    const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), d = lerp(d0, o.toDist, u);
    return { pos: add3(o.look, [dir[0] * d, dir[1] * d, dir[2] * d]), look: o.look,
      fov: Math.max(8, Math.min(100, (360 / Math.PI) * Math.atan((Math.tan((o.fov * Math.PI) / 360) * d0) / d))), roll: o.roll ?? 0 };
  };
};

// ---------------------------------------------------------------- impact kicks (reference v14)
/** [frame, amplitude]: the image offset flips sign every frame (about 3 px at 720p per unit), decays over 7 f, roll +-0.23 deg per unit */
export type Kick = [number, number];
export const kickAmp = (f: number, kicks: Kick[]) => {
  let a = 0;
  for (const [f0, g] of kicks) { const n = Math.floor(f - f0 + 1e-6); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
/** apply the kicks of frame f to a camera (call last in camAt) */
export const withKicks = (c: Cam, f: number, kicks: Kick[]): Cam => {
  const a = kickAmp(f, kicks);
  if (!a) return c;
  const d = sub3(c.look, c.pos), L = len3(d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------------------------------------------------------- keep the lens inside a room
export type Box = { min: V3; max: V3 };
const warnedBox = new Set<string>();
/** clamp the lens into the room box (walls are the sight-line limit indoors) and say once per shot when a move left it */
export const keepInside = (c: Cam, box: Box, label = "", margin = 0.15): Cam => {
  const p: V3 = [0, 1, 2].map((i) => Math.max(box.min[i] + margin, Math.min(box.max[i] - margin, c.pos[i]))) as V3;
  if (p[0] !== c.pos[0] || p[1] !== c.pos[1] || p[2] !== c.pos[2]) {
    if (!warnedBox.has(label)) { warnedBox.add(label); console.warn(`camera: "${label}" left the room (${c.pos.map((v) => v.toFixed(2)).join(", ")}); clamped. Move the path inside or hide the wall.`); }
    return { ...c, pos: p };
  }
  return c;
};

// ---------------------------------------------------------------- presets: one per camera job (docs/staging.md)
const at = (c: V3, az: number, d: number, y: number): V3 => [c[0] + Math.sin(rad(az)) * d, y, c[2] + Math.cos(rad(az)) * d];
type P = { f0?: number; push?: number; roll?: number };

/** ESTABLISH: the place and who is in it. Wide, 3/4 angle (az 30-60, never square to the wall), slow push-in. subject = the middle of the interest */
export const establish = (o: P & { subject: V3; az?: number; dist?: number; h?: number; fov?: number }): CamFn => (f) =>
  dolly(at(o.subject, o.az ?? 40, o.dist ?? 6, o.h ?? o.subject[1] + 0.4), o.subject, pushK(f, o.f0 ?? 0, o.push ?? 0.0025), { fov: o.fov ?? 44, roll: o.roll ?? 0 });

/** ACTION: the thing being DONE and what it is done to, in one frame. The lens stands beside the line actor -> target (side -1 or 1),
 *  far enough that both fit the narrow portrait frame (`dist` default is computed; pass `maxDist` in a small room). Points = chest height. */
export const action = (o: P & { actor: V3; target: V3; side?: -1 | 1; dist?: number; maxDist?: number; h?: number; fov?: number }): CamFn => {
  const fov = o.fov ?? 40, mid: V3 = [(o.actor[0] + o.target[0]) / 2, (o.actor[1] + o.target[1]) / 2, (o.actor[2] + o.target[2]) / 2];
  const dx = o.target[0] - o.actor[0], dz = o.target[2] - o.actor[2], sep = Math.hypot(dx, dz) || 1, s = o.side ?? 1;
  const fit = (sep * 1.35) / (2 * Math.tan((fov * Math.PI) / 360) * ASPECT);
  const d = o.dist ?? Math.min(Math.max(fit, 2.2), o.maxDist ?? 99);
  const pos: V3 = [mid[0] + (dz / sep) * s * d, o.h ?? mid[1] + 0.1, mid[2] - (dx / sep) * s * d];
  return (f) => dolly(pos, mid, pushK(f, o.f0 ?? 0, o.push ?? 0.002), { fov, roll: o.roll ?? 0 });
};

/** INSERT: the object the sentence names. Close, fov 34-36, lands 8-15 frames before the word (LEAD in landhold.ts) (put it in a gliding key of 18-40 f) */
export const insert = (o: P & { object: V3; dist?: number; az?: number; h?: number; fov?: number }): CamFn => (f) =>
  dolly(at(o.object, o.az ?? 25, o.dist ?? 1.6, o.h ?? o.object[1] + 0.25), o.object, pushK(f, o.f0 ?? 0, o.push ?? 0.0025), { fov: o.fov ?? 36, roll: o.roll ?? 0 });

/** REACTION: a face, close-up at face height, a few degrees off axis. The only place a frontal card is allowed (reaction: true) */
export const reaction = (o: P & { face: V3; az?: number; dist?: number; fov?: number }): CamFn => (f) =>
  dolly(at(o.face, o.az ?? 8, o.dist ?? 1.7, o.face[1]), o.face, pushK(f, o.f0 ?? 0, o.push ?? 0.003), { fov: o.fov ?? 34, roll: o.roll ?? 0 });

/** MECHANISM: frame the mechanism, not the people: a slow arc (`sweep` degrees from `a0`) that tightens 10 % while it goes. Pair it with a visual mode */
export const mechanism = (o: { center: V3; radius: number; h: number; f0: number; f1: number; a0?: number; sweep?: number; lookH?: number; fov?: number; roll?: number }): CamFn =>
  orbit({ center: o.center, radius: o.radius, r1: o.radius * 0.9, h: o.h, a0: o.a0 ?? -15, a1: (o.a0 ?? -15) + (o.sweep ?? 30), f0: o.f0, f1: o.f1,
    lookH: o.lookH, fov: o.fov ?? 42, roll: o.roll ?? 0, ease: "inout" });

/** PAYOFF: the consequence. The lens pulls back (`pull` x the distance) while the horizon rolls to `roll` radians (about 0.07 = 4 deg); pair with a kick */
export const payoff = (o: { subject: V3; az?: number; dist?: number; h?: number; f0: number; f1: number; pull?: number; roll?: number; fov?: number }): CamFn =>
  orbit({ center: o.subject, radius: o.dist ?? 4, r1: (o.dist ?? 4) * (o.pull ?? 1.35), h: o.h ?? o.subject[1] + 0.4, a0: o.az ?? 20, a1: o.az ?? 20, f0: o.f0, f1: o.f1,
    fov: o.fov ?? 44, roll: 0, roll1: o.roll ?? 0.07, ease: "inout" });

/** LOW: worm's-eye view. The lens sits near the floor (`h` default 0.3 m) and looks UP at the subject (a point at chest height), wide lens: the figure
 *  towers, the ceiling / sky fills the top of the frame, a foot or a prop can sit in the lower third out of focus. For a threat, a boast, a hero beat. */
export const low = (o: P & { subject: V3; az?: number; dist?: number; h?: number; fov?: number }): CamFn => (f) =>
  dolly(at(o.subject, o.az ?? 28, o.dist ?? 2.4, o.h ?? 0.3), o.subject, pushK(f, o.f0 ?? 0, o.push ?? 0.002), { fov: o.fov ?? 52, roll: o.roll ?? 0 });

/** CLOSEUP: a face filling the frame (the reference holds a huge head for the whole beat and lets the expression carry it). 3/4 view (az 15-30),
 *  slow push. Same job as reaction() with a tighter lens: dist 1.0, fov 28 (the reference uses 20-30 for faces). */
export const closeup = (o: P & { face: V3; az?: number; dist?: number; fov?: number }): CamFn => (f) =>
  dolly(at(o.face, o.az ?? 20, o.dist ?? 1.0, o.face[1]), o.face, pushK(f, o.f0 ?? 0, o.push ?? 0.003), { fov: o.fov ?? 28, roll: o.roll ?? 0 });

// ---------------------------------------------------------------- WHIP (the bridge between two takes)
/** ease of a whip: almost nothing for the first third, then a hard throw, then a quick settle: the speed curve is a bell, peak at the middle */
export const WHIP_EASE: Ease = [0.7, 0, 0.3, 1];
export type WhipBlur = { mode: "MOTION_BLUR"; a: number; b: number; shutter: number };
/** A whip: the camera swings from the current framing to `to` in `dur` frames (8-18, default 12; the reference's whips last 9-17).
 *  Returns the camera key AND the MOTION_BLUR spec that goes with it (a few frames wider than the key, so the blur ramps in and out):
 *      const w = whip({ f: 410, to: insert({ object: desk, f0: 410 }) });   keys.push(w.key);   MODES.push(w.blur);
 *  Chain whips as the bridge between takes: take A ends mid-action, the whip throws the lens at the next place, take B starts already moving. */
export const whip = (o: { f: number; to: CamFn; dur?: number; shutter?: number }): { key: Key; blur: WhipBlur } => {
  const dur = Math.max(8, Math.min(18, Math.round(o.dur ?? 12)));
  return { key: { f: o.f, dur, ease: WHIP_EASE, s: o.to }, blur: { mode: "MOTION_BLUR", a: o.f - 5, b: o.f + dur + 6, shutter: o.shutter ?? 0.9 } };
};

/** the same framing with the lens swung `deg` degrees about the vertical axis through the camera (the picture slides sideways) and rolled `roll` rad */
export const yawed = (s: CamFn, deg: number, roll = 0): CamFn => (f) => {
  const c = s(f), d = sub3(c.look, c.pos), a = rad(deg), cs = Math.cos(a), sn = Math.sin(a);
  return { ...c, look: [c.pos[0] + d[0] * cs + d[2] * sn, c.look[1], c.pos[2] - d[0] * sn + d[2] * cs], roll: (c.roll ?? 0) + roll };
};
