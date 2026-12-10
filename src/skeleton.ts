// v19 SKELETON: a real 3D skeleton under every card character (pure functions, no THREE, no canvas).
//
// Why: before v19 the arms and legs of a card were hand-placed 2D point triples per gesture / walk phase. Now every frame the pose is solved in 3D
// (hips, knees, ankles, shoulders, elbows, wrists; two-bone IK with a pole vector), turned by the figure's yaw toward the camera and projected onto
// the card. The limbs therefore turn, foreshorten, overlap and plant their feet like real joints do, in every view (front, 3/4, side, back).
//
// Units: head heights (HH, the card's head height). Local frame: x = screen right when the figure faces the lens, y = up from the sole,
// z = the direction the figure faces. Yaw 0 = faces the lens, +PI/2 = faces screen right, PI = back to the lens.
// Attachment: the torso and head stay 2D shapes drawn by toon.ts; the skeleton only supplies OFFSETS from the shoulder / hip anchors that toon.ts
// already computes, so a limb is always glued to the body it belongs to.
export type V3 = [number, number, number];
export type P2 = [number, number];

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** two-bone IK: root -> mid -> end with bone lengths l1, l2; the mid joint bends toward `pole`. Returns [mid, end] (end is clamped to the reach). */
export const ik2 = (root: V3, target: V3, l1: number, l2: number, pole: V3): [V3, V3] => {
  let d = sub(target, root), dist = len(d);
  const maxD = (l1 + l2) * 0.998, minD = Math.abs(l1 - l2) + 0.02;
  if (dist > maxD) { d = mul(d, maxD / dist); dist = maxD; } else if (dist < minD) { d = mul(norm(d), minD); dist = minD; }
  const dir = norm(d), a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let pv = sub(pole, mul(dir, dot(pole, dir)));
  if (len(pv) < 1e-4) pv = sub([0, 0, -1], mul(dir, dot([0, 0, -1], dir)));
  pv = norm(pv);
  return [add(root, add(mul(dir, a), mul(pv, h))), add(root, d)];
};

export type RigBuild = { legs: number; torso: number; tw: number };
export type RigGesture = "point" | "reach" | "hold" | "type" | "cross" | "handsUp" | "shrug" | "toFace" | "lean" | "clap" | "carry" | "swing";
export type RigIn = {
  build: RigBuild;
  /** "stand" | "sit" | "march" (walk / run) | "stroll"; anything else is not solved (toon.ts keeps its own drawing) */
  mode: string;
  phase?: number; /** > 80 = running */ lift?: number;
  /** figure yaw toward the lens, radians (0 front, +PI/2 faces screen right, PI back) */ yaw: number;
  /** acting side on screen at yaw 0: +1 right, -1 left */ side?: -1 | 1;
  gesture?: RigGesture; gk?: number; item?: string; wave?: number;
  /** pelvis height above the sole in HH as drawn (includes the idle dip and the walk bob, so the feet stay planted); undefined = computed here */ pelvisH?: number;
  /** sit: pelvis height above the sole in HH (undefined = the compact seat) */ seatH?: number;
  /** camera looks down by this many radians (feet read as standing ON the ground) */ camPitch?: number;
  /** arm swing amplitude multiplier while walking (1 = natural) */ swing?: number;
  /** foot stride override in HH (side view foreshortening: stride * cos) */ stride?: number;
};
export type Limb = { side: -1 | 1; /** offsets from the anchor (hip / shoulder), HH, screen y DOWN */ pts: P2[]; /** depth toward the lens (+ = nearer) of the end joint */ depth: number;
  front: boolean; held?: boolean; late?: boolean; /** foot: toe offset from the ankle */ toe?: P2; heel?: P2 };
export type RigOut = { legs: Limb[]; arms: Limb[]; pelvisDy: number };

const proj = (v: V3, yaw: number, pitch: number): { x: number; y: number; d: number } => {
  const c = Math.cos(yaw), s = Math.sin(yaw), x = v[0] * c + v[2] * s, d = -v[0] * s + v[2] * c;
  return { x, y: v[1] * Math.cos(pitch) - d * Math.sin(pitch), d };
};
// screen offset of joint `j` relative to its anchor joint `a`, y down
const rel = (j: V3, a: V3, yaw: number, pitch: number): P2 => { const pj = proj(j, yaw, pitch), pa = proj(a, yaw, pitch); return [pj.x - pa.x, -(pj.y - pa.y)]; };

/** solve the skeleton of one figure for one frame */
export const solveRig = (r: RigIn): RigOut | null => {
  const walk = r.mode === "march" || r.mode === "stroll", sit = r.mode === "sit", stand = r.mode === "stand";
  if (!walk && !sit && !stand) return null;
  const { yaw } = r, pitch = r.camPitch ?? 0.14, L = r.build.legs, Tt = r.build.torso, two = Math.PI * 2;
  const run = (r.lift ?? 60) > 80, strollK = r.mode === "stroll" ? 0.55 : 1;
  const hipHalf = 0.16, shHalf = 0.85 * ((r.build.tw + 0.1) / 2), shY = L + Tt - 0.12, pelvis0 = L + 0.12;
  const legL = 0.503 * (L + 0.08), armL1 = 0.47, armL2 = 0.5;
  const phase = r.phase ?? 0;
  const S = (r.stride ?? (run ? 0.46 : 0.3)) * strollK, lifting = (run ? 0.45 : 0.22) * strollK, bob = walk ? (run ? 0.05 : 0.028) * strollK : 0;
  let pelvisY = pelvis0 - (walk ? bob * Math.cos(2 * two * phase) : 0);
  if (r.pelvisH !== undefined) pelvisY = r.pelvisH;
  if (sit && r.seatH !== undefined) pelvisY = r.seatH;
  const sides: (-1 | 1)[] = [-1, 1];

  // ---------- legs ----------
  const legs: Limb[] = sides.map((s) => {
    const hip: V3 = [s * hipHalf, pelvisY, 0];
    let knee: V3, ankle: V3, toeDir: V3 = [s * 0.11, 0, 0.1];
    if (sit) {
      const kx = hip[0] + s * 0.3, kz = 0.46, ky = Math.max(0.2, pelvisY - 0.02);
      knee = [kx, ky, kz]; ankle = [kx + s * 0.05, 0.04, kz + 0.06]; toeDir = [s * 0.04, 0, 0.15];
    } else {
      let az = 0, ay = 0.04;
      if (walk) {
        const u = (phase + (s < 0 ? 0 : 0.5)) % 1;
        if (u < 0.5) az = S * (1 - 4 * u);
        else { const t = (u - 0.5) * 2; az = -S + 2 * S * (0.5 - 0.5 * Math.cos(Math.PI * t)); ay += lifting * Math.sin(Math.PI * t); }
      }
      ankle = [s * 0.23, ay, az];
      [knee, ankle] = ik2(hip, ankle, legL, legL, norm([s * 0.2, 0.05, 1]));
    }
    const heel = rel(ankle, ankle, yaw, pitch), toeP = rel(add(ankle, toeDir), ankle, yaw, pitch);
    return { side: s, pts: [[0, 0], rel(knee, hip, yaw, pitch), rel(ankle, hip, yaw, pitch)], depth: proj(ankle, yaw, pitch).d, front: false, toe: toeP, heel };
  });

  // ---------- arms ----------
  const act: -1 | 1 = r.side ?? 1, k = clamp(r.gk ?? 0, 0, 1), g = r.gesture;
  const shoulder = (s: number): V3 => [s * shHalf, shY, 0];
  const chest = shY - 0.3, belly = pelvis0 + 0.28;
  // pole presets: elbow back-and-out (hanging), elbow down (forward reach), elbow out (raised)
  const POLE_HANG = (s: number): V3 => norm([s * 0.35, -0.5, -0.6]), POLE_DOWN = (s: number): V3 => norm([s * 0.3, -1, -0.1]), POLE_OUT = (s: number): V3 => norm([s * 0.9, -0.1, -0.2]);
  const arm = (s: -1 | 1, wr: V3, pole: V3, over: Partial<Limb> = {}): Limb => {
    const sh = shoulder(s), [el, wrist] = ik2(sh, wr, armL1, armL2, pole);
    const dwr = proj(wrist, yaw, pitch).d, nearFront = Math.abs(Math.sin(yaw)) > 0.25 && dwr > 0.14;
    return { side: s, pts: [[0, 0], rel(el, sh, yaw, pitch), rel(wrist, sh, yaw, pitch)], depth: dwr, front: nearFront, ...over };
  };
  const hang = (s: -1 | 1, swingZ = 0): Limb => {
    const sh = shoulder(s), lat = 0.16 + (run ? 0.02 : 0), l = run ? 0.72 : 0.9;
    const y = -Math.sqrt(Math.max(0.04, l * l - lat * lat - swingZ * swingZ));
    return arm(s, add(sh, [s * lat, y, swingZ]), POLE_HANG(s));
  };
  const swingOf = (s: -1 | 1) => { if (!walk) return 0; const u = (phase + (s < 0 ? 0 : 0.5)) % 1; return -(run ? 0.5 : 0.3) * (r.swing ?? 1) * strollK * Math.cos(two * u); };
  const rest = (s: -1 | 1) => hang(s, swingOf(s));
  const A = -act as -1 | 1;   // the passive arm
  let arms: Limb[];
  const ts = act;
  switch (g) {
    case "point": {   // arm out toward where the figure looks (forward and to the side), slightly raised
      const sh = shoulder(ts), reach = 0.2 + 0.74 * k;
      arms = [rest(A), arm(ts, add(sh, [ts * 0.55 * reach, 0.28 * k - 0.62 * (1 - k), 0.6 * reach]), POLE_DOWN(ts), { front: false })]; break;
    }
    case "reach": {
      const sh = shoulder(ts), reach = 0.35 + 0.6 * k;
      arms = [rest(A), arm(ts, add(sh, [ts * 0.15, -0.28 + 0.1 * k, 0.45 * reach + 0.2]), POLE_DOWN(ts), { front: true, held: true })]; break;
    }
    case "hold":
      arms = [rest(A), arm(ts, [ts * 0.1, chest - 0.18, 0.34], POLE_DOWN(ts), { front: true, held: true })]; break;
    case "type": {
      const w = 0.04 * Math.sin(two * k);
      arms = sides.map((s) => arm(s, [s * (0.16 + w), (sit ? pelvisY + 0.2 : belly) , 0.38], POLE_DOWN(s), { front: true })); break;
    }
    case "toFace": {
      const hand = lerp3([ts * 0.3, chest + 0.15, 0.3], [ts * 0.07, shY + 0.18 + (r.item === "pipe" ? 0.02 : -0.02), 0.34], k);
      arms = [rest(A), arm(ts, hand, POLE_DOWN(ts), { front: true, held: true, late: true })]; break;
    }
    case "lean":
      arms = [rest(A), arm(ts, [ts * 0.5, belly - 0.1, 0.12], POLE_HANG(ts), { front: true, held: true })]; break;
    case "cross":
      arms = sides.map((s) => arm(s, [-s * 0.2, chest - (s > 0 ? 0 : 0.08), 0.3], POLE_DOWN(s), { front: true })); break;
    case "handsUp":
      arms = sides.map((s) => arm(s, add(shoulder(s), [s * (0.2 + 0.1 * k), -0.7 + 1.5 * k, 0.1 + 0.12 * k]), k > 0.35 ? POLE_OUT(s) : POLE_HANG(s), { front: false })); break;
    case "shrug":
      arms = sides.map((s) => arm(s, add(shoulder(s), [s * (0.34 + 0.12 * k), -0.45 + 0.3 * k, 0.18 + 0.16 * k]), POLE_HANG(s), { front: false })); break;
    case "clap":
      arms = sides.map((s) => arm(s, [s * (0.04 + 0.38 * (1 - k)), chest - 0.02, 0.32], POLE_DOWN(s), { front: true })); break;
    case "carry":
      arms = [arm(A, [-A * 0.12 - A * 0.0, chest - 0.35, 0.36], POLE_DOWN(A), { front: true }), arm(ts, [ts * 0.12, chest - 0.35, 0.38], POLE_DOWN(ts), { front: true, held: true })]; break;
    case "swing": {
      const sh = shoulder(ts);
      arms = [rest(A), arm(ts, add(sh, [ts * (0.62 - 0.95 * k), -0.62 + 0.1 * k, 0.3 + 0.25 * k]), POLE_DOWN(ts), { front: true, held: true })]; break;
    }
    default:
      if (r.wave !== undefined && !sit) {
        const w = r.wave, sh = shoulder(ts);
        arms = [rest(A), arm(ts, add(sh, [ts * (0.32 + 0.1 * w), 0.55 + 0.08 * Math.abs(w), 0.15]), POLE_OUT(ts), { front: false })];
      } else if (sit) {
        arms = sides.map((s) => arm(s, add([s * (hipHalf + 0.1), pelvisY + 0.05, 0.12], [0, 0, 0]), POLE_HANG(s)));
      } else arms = sides.map((s) => rest(s));
  }
  return { legs, arms, pelvisDy: pelvis0 - pelvisY };
};
