// ACTIONS (v25): full-body things a character DOES, as looping or event-driven motion: sweep, climb, drive, shoot, run, hammer, dig, push, carry, throw.
// Poses (poses.ts) are single gestures that hold; an action is a motion that keeps going for a stretch of frames (an `ActKey` window in CharSpec.acts) and takes over
// the hands, the spine, the legs and, for a climb, the height of the figure. Every action is a PURE function of (key, frame): the same frame always gives the same body.
// During an action the FACE need not be visible: a sweeper is seen from the side, a climber from behind, a driver in profile, a shooter over the shoulder.
// The face comes back when the figure TALKS: the camera moves to the figure's front (engine/followcam.ts talkBeats) and `node motion.mjs .` checks it (FACETALK).
//
//   acts: [{ kind: "sweep", from: 0, to: 90 }, { kind: "shoot", from: 90, to: 150, shots: [110, 128] }]       // frames are SHOT-LOCAL, like poses
//   hold: [broom()]                                                                                         // the real 3D tool (engine/actprops.ts)
//
// Numbers are design units (the adult is 777 tall, 1 unit = 2.2 mm), radians for angles, frames at 30 fps.
import type { V } from "./skeleton";

export type ActKind = "sweep" | "climb" | "drive" | "shoot" | "run" | "hammer" | "dig" | "push" | "carry" | "throw";
export type ActKey = {
  kind: ActKind;
  /** first and last frame (shot-local): the action fades in over `ramp` frames from `from` and out over the last `ramp` frames before `to` */ from: number; to: number;
  /** cycles per second of the loop (sweep 1.1, climb 0.9, drive 0.6, hammer 0.9, dig 0.8, push 1.0); for `run`: strides per second (default 3) */ rate?: number;
  /** size of the motion: 1 normal, 0.6 small, 1.4 big */ power?: number;
  /** climb only: metres of height gained between `from` and `to` (negative = climbing down) */ rise?: number;
  /** frames of the fade in and out (default 8) */ ramp?: number;
  /** shoot, throw: the frames (shot-local) of every shot / release. A shot kicks the body back; a throw winds up 16 frames before its frame */ shots?: number[];
};
export type ActFx = {
  kind: ActKind; w: number;
  /** the hand goals [screen-left, screen-right] (skeleton.ts handGoal names) */ hands: [string, string];
  handShift: [V, V]; lean: number; tilt: number; crouch: number; headX: number; headY: number; headZ: number; feet: [number, number];
  lift: number; dx: number; squash: number;
  /** the body sits (drive) */ sit: boolean;
  /** the figure keeps following `walk` (a car on a road) but its legs do not step */ glide: boolean;
  /** the legs step from the action's own clock when the figure has no `walk` (run): radians of walk phase per frame, 0 = no own clock */ stepRate: number;
  /** 0..1 kick of the last shot: the world can flash and shake on it */ recoil: number;
};

const { sin, cos, abs, max, min, PI, exp } = Math;
const clamp01 = (x: number) => max(0, min(1, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const v = (x = 0, y = 0, z = 0): V => [x, y, z];

export const ACT_DEFAULTS: Record<ActKind, { rate: number; hands: [string, string]; verbs: string }> = {
  sweep: { rate: 1.1, hands: ["low", "mid"], verbs: "sweeps, mops, brushes" },
  climb: { rate: 0.9, hands: ["reachUp", "reachMid"], verbs: "climbs a ladder, a rope, a wall" },
  drive: { rate: 0.6, hands: ["mid", "mid"], verbs: "drives, steers, rides" },
  shoot: { rate: 1, hands: ["aimF", "aimB"], verbs: "shoots, fires, aims" },
  run: { rate: 3, hands: ["hang", "hang"], verbs: "runs, sprints, flees" },
  hammer: { rate: 0.9, hands: ["mid", "mid"], verbs: "hammers, chops, smashes" },
  dig: { rate: 0.8, hands: ["low", "mid"], verbs: "digs, shovels, plants" },
  push: { rate: 1, hands: ["thrust", "thrust"], verbs: "pushes a cart, a door, a boat" },
  carry: { rate: 1, hands: ["carry", "carry"], verbs: "carries a box, a sack, a child" },
  throw: { rate: 1, hands: ["windup", "hang"], verbs: "throws, tosses, hurls" },
};
export const ACT_KINDS = Object.keys(ACT_DEFAULTS) as ActKind[];

/** the action that plays at `frame` (the latest started wins) and its fade weight 0..1; null when none */
export const actAt = (keys: ActKey[] | undefined, frame: number): { key: ActKey; w: number } | null => {
  let best: ActKey | null = null;
  for (const k of keys ?? []) if (frame >= k.from && frame < k.to && (!best || k.from >= best.from)) best = k;
  if (!best) return null;
  const r = max(1, best.ramp ?? 8), w = sm(min((frame - best.from + 1) / r, (best.to - frame) / r));
  return { key: best, w };
};

/** height gained by every climb that has started by `frame` (metres): a finished climb keeps its height, so the figure stays on the platform */
export const riseAt = (keys: ActKey[] | undefined, frame: number): number => {
  let h = 0;
  for (const k of keys ?? []) if (k.kind === "climb" && k.rise && frame >= k.from) h += k.rise * (frame >= k.to ? 1 : sm((frame - k.from) / max(1, k.to - k.from)));
  return h;
};

const blank = (kind: ActKind, w: number): ActFx => ({
  kind, w, hands: ACT_DEFAULTS[kind].hands, handShift: [v(), v()], lean: 0, tilt: 0, crouch: 0, headX: 0, headY: 0, headZ: 0, feet: [0, 0],
  lift: 0, dx: 0, squash: 0, sit: false, glide: false, stepRate: 0, recoil: 0,
});

/** the body of one action at one frame. `w` = fade weight from actAt(); every number below is already multiplied by it */
export const actFx = (key: ActKey, frame: number, w: number): ActFx => {
  const o = blank(key.kind, w), P = key.power ?? 1, rate = key.rate ?? ACT_DEFAULTS[key.kind].rate, age = frame - key.from;
  const ph = (age * rate * 2 * PI) / 30, u = (((age * rate) / 30) % 1 + 1) % 1, k = w * P;
  const shift = (i: 0 | 1, x: number, y: number, z: number) => { o.handShift[i] = [o.handShift[i][0] + x * k, o.handShift[i][1] + y * k, o.handShift[i][2] + z * k]; };
  const both = (x: number, y: number, z: number) => { shift(0, x, y, z); shift(1, x, y, z); };
  switch (key.kind) {
    case "sweep": {   // an elliptical stroke: across the body (seen from the front) and to and fro (seen from the side)
      const s = sin(ph), a = cos(ph);
      both(s * 55, 0, a * 50);
      o.lean = (0.15 + 0.05 * a) * k; o.crouch = 0.05 * k; o.headX = 0.3 * k; o.tilt = s * 0.04 * k;
      o.feet = [abs(sin(ph * 0.5)) * 9 * k, 0]; break;
    }
    case "climb": {   // hand over hand, foot over foot, the body rising rung by rung
      const s = sin(ph);
      shift(0, 0, s * 85, 0); shift(1, 0, -s * 85, 0);
      o.lean = (0.1 + 0.03 * sin(2 * ph)) * k; o.headX = -0.25 * k; o.tilt = s * 0.05 * k; o.crouch = (0.02 + 0.02 * abs(s)) * k;
      o.feet = [max(0, cos(ph)) * 65 * k, max(0, -cos(ph)) * 65 * k];
      break;
    }
    case "drive": {   // seated, both hands on the wheel, small steering and the bumps of the road
      o.sit = true; o.glide = true;
      both(sin(ph * 0.9) * 14, cos(ph * 0.9) * 5, 0);
      o.headY = sin(ph * 0.55) * 0.08 * k; o.lean = -0.02 * k; o.lift = abs(sin(ph * 4.3)) * 0.006 * k; o.squash = sin(ph * 4.3) * 0.006 * k; break;
    }
    case "shoot": {   // aims, and every shot kicks the arms back, the muzzle up and the body away
      both(sin(ph * 0.5) * 3, cos(ph * 0.7) * 3, 0);
      o.crouch = 0.04 * k; o.lean = 0.02 * k;
      let kick = 0; for (const t of key.shots ?? []) { const d = frame - t; if (d >= 0 && d < 16) kick = max(kick, exp(-d / 3.5)); }
      shift(0, 0, kick * 28, -kick * 55); shift(1, 0, kick * 20, -kick * 70);
      o.lean -= kick * 0.1 * k; o.headX -= kick * 0.07 * k; o.squash += kick * 0.03 * k; o.recoil = kick * w; break;
    }
    case "run": {   // leaning forward, knees high, arms pumping; the legs step from the action's clock when the figure has no walk
      const s = sin(ph);
      shift(0, 0, 0, -s * 45); shift(1, 0, 0, s * 45);
      o.lean = 0.22 * k; o.headX = -0.05 * k; o.tilt = s * 0.03 * k;
      o.feet = [max(0, cos(ph)) * 25 * k, max(0, -cos(ph)) * 25 * k]; o.lift = abs(s) * 0.03 * k;
      o.stepRate = (PI * rate) / 30; break;
    }
    case "hammer": {   // raise (slow), strike (fast), rest
      const raise = u < 0.55 ? sm(u / 0.55) : u < 0.7 ? 1 - (u - 0.55) / 0.15 : 0, hit = u >= 0.68 && u < 0.8 ? sin((PI * (u - 0.68)) / 0.12) : 0;
      both(0, raise * 220, -raise * 60);
      o.lean = (0.05 - raise * 0.12 + hit * 0.25) * k; o.crouch = hit * 0.06 * k; o.squash = hit * 0.05 * k; o.headX = (-0.1 * raise + 0.2 * hit) * k; break;
    }
    case "dig": {   // push the blade in, lever it, lift, toss
      const s = sin(ph);
      both(0, -35 * s + 45 * max(0, -s), 30 * s);
      o.lean = (0.16 + 0.18 * s) * k; o.crouch = (0.06 + 0.05 * s) * k; o.headX = 0.25 * k; o.tilt = cos(ph) * 0.05 * k; break;
    }
    case "push": {   // arms straight out, the whole body leaning into it, small steps
      shift(0, 0, 0, sin(ph) * 8); shift(1, 0, 0, -sin(ph) * 8);
      o.lean = 0.3 * k; o.crouch = 0.04 * k; o.feet = [abs(sin(ph)) * 16 * k, abs(cos(ph)) * 16 * k]; o.headX = -0.08 * k; break;
    }
    case "carry": {   // a load in front of the belly, the back leaning away from it
      both(0, sin(ph * 2) * 4, 0);
      o.lean = -0.1 * k; o.crouch = 0.02 * k; o.headX = 0.1 * k; break;
    }
    case "throw": {   // the hand hangs, goes back and up (16 frames), snaps forward and down, then comes to rest: one throw per frame in `shots`
      let d = -99; for (const t of key.shots ?? []) { const dd = frame - t; if (dd >= -16 && (d === -99 || dd < d)) d = dd; }
      const hang: V = [-65, -300, 107], fwd: V = [-52, -105, 283];   // shifts from the "windup" hand goal to hang / to the release point
      let back = 0, f = 0, r = 1;
      if (d >= -16 && d < 0) { back = sm((d + 16) / 14); r = 0; } else if (d >= 0) { f = sm(d / 4); r = sm((d - 6) / 16); }
      const hk = d < 0 ? 1 - back : r, fk = d >= 0 ? f * (1 - r) : 0;   // before the windup d = -99: hang
      shift(1, hang[0] * hk + fwd[0] * fk, hang[1] * hk + fwd[1] * fk, hang[2] * hk + fwd[2] * fk);
      o.lean = (-0.12 * back + 0.25 * f * (1 - r)) * k; o.headX = -0.06 * back * k; o.squash = f * (1 - r) * 0.04 * k; o.tilt = -0.08 * back * k; break;
    }
  }
  return o;
};
