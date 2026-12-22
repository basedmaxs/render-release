// A cast member, in plain TypeScript: everything the foziscribe <Character> did (poses, faces, walks, acting, nods, talk) as a pure function of
// (spec, shot-local frame, camera) -> what to draw and where. cardstage.ts puts it on a lit card in the diorama; main.js knows nothing of it.
// The person itself is cast2d: person.ts (drawing) over skeleton.ts (3D joints), acting.ts (the body acts out the face and the gesture), face.ts / faces.ts.
import type * as THREE from "three";
import { drawPerson, type Wear } from "./person";
import { emotion, gesture, still, talking, type Motion } from "./acting";
import { FACES } from "./faces";
import { solve, view, type Act, type V } from "./skeleton";
import { WARDROBE, type CastName } from "./wardrobe";
import { POSES, type Pose, type PoseName } from "./poses";
import { actAt, actFx, riseAt, type ActKey } from "./actions";
import { easeBack, easeOut, FACE_LEAD, faceAt, type FaceKey, GESTURE_FRAMES, HEAD_TRAIL, keyed, type Key, lerpClamp } from "./timeline";
import type { Face } from "./face";

export type { CastName, Wear, PoseName, Pose, Key, FaceKey, ActKey };
export const CAST = WARDROBE;

/** A prop in a hand (a real 3D object): `make` builds it once; it rides the hand through every gesture and stays upright. side 1 = screen-right hand. */
export type Held = {
  id: string; make: () => THREE.Object3D; side?: 1 | -1; from?: number; to?: number;
  /** metres, in the card's own axes (x right, y up, z toward the camera) */ offset?: [number, number, number]; rotation?: [number, number, number]; scale?: number;
  /** v25: the prop follows the BODY, not the card: its +z points the way the figure FACES (a rifle that points where the shooter aims, a broom that sweeps in front of the sweeper), whatever the camera does; offset / rotation are then in the body's axes (x = its left-right, z = forward) */ body?: boolean;
};
/** Everything a story says about one character in one scene. Frames are SHOT-LOCAL (0 = first frame of the shot); ground metres [x, y, z]. */
export type CharSpec = {
  /** unique within the scene: the contact shadow and the held props follow it */ id: string;
  /** a name of wardrobe.ts, or a whole Wear */ who: CastName | Wear;
  /** change part of the outfit for this story: { body: "#c0353a", hat: "cap" } */ wear?: Wear;
  position: [number, number, number];
  /** radians around Y: 0 = facing +z, atan2(dx, dz) = facing a point at (dx, dz); see turnTo() */ facing?: number;
  /** v25 TURNS: the body turns to a new `facing` (ignored when `look` is set). Like a pose key it FINISHES on `at` and starts `dur` frames earlier (default 10). A figure that sweeps in profile, then turns to the lens and talks */ turns?: { at: number; facing: number; dur?: number }[];
  /** OR a ground point [x, z] to look at: the figure turns toward it but never further than `turn` radians off the camera, so the face stays readable (3/4, not a profile) */ look?: [number, number];
  /** most the body may turn away from the camera when `look` is set (default 0.9 rad = 52 deg; 1.2 = nearly a profile) */ turn?: number;
  /** world size multiplier: 1 = an adult of 1.7 m */ scale?: number;
  poses?: Key<PoseName | Pose>[]; faces?: FaceKey[]; startFace?: FaceKey["face"];
  walk?: { from: [number, number]; to: [number, number]; start: number; end: number };
  /** word frames to nod on */ nods?: number[];
  /** v25 ACTIONS (engine/actions.ts): sweep, climb, drive, shoot, run, hammer, dig, push, carry, throw. A window of shot-local frames in which the body DOES the thing (hands, spine, legs; a climb also rises); the face need not be visible then */ acts?: ActKey[];
  /** breathing, weight shift, gesture bounce, reaction hops (default true; false = dead still holds) */ alive?: boolean;
  hold?: Held[];
  /** frame ranges while the character speaks: the mouth moves and the body follows the words */ talk?: [number, number][];
  /** size of the acting: 0.6 subtle .. 1 normal .. 1.4 very big */ energy?: number;
  bones?: boolean;
};

/** facing (radians around Y) that points a character standing at `from` [x, z] at the point `to` [x, z] */
/** the facing of a figure at a shot-local frame: `facing`, then every `turns` key in order (the shortest way round) */
export const facingAt = (s: { facing?: number; turns?: { at: number; facing: number; dur?: number }[] }, frame: number): number => {
  let f = s.facing ?? 0;
  for (const k of [...(s.turns ?? [])].sort((a, b) => a.at - b.at)) {
    const dur = k.dur ?? 10;
    if (frame >= k.at) f = k.facing;
    else if (frame > k.at - dur) { f += Math.atan2(Math.sin(k.facing - f), Math.cos(k.facing - f)) * easeOut((frame - (k.at - dur)) / dur); break; }
    else break;
  }
  return f;
};
export const turnTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
/** facing that looks at the camera at [cx, cz]; +-0.55 off it reads as a 3/4 turn */
export const facingCam = turnTo;

export const resolveWear = (who: CastName | Wear): Wear => (typeof who === "string" ? (WARDROBE[who] as Wear) : who);
/** world metres of one drawing unit: an adult (777 units tall) stands 1.7 m, a kid about 1.3 m */
export const UNIT = 1.7 / 777;
/** the foziscribe numbers (acting offsets, strides) were set for a 2.6 m adult */
const K = UNIT / (2.6 / 777);

// Hand gestures [screen left, screen right] for each named pose.
const ARMS: Record<PoseName, [string, string]> = {
  idle: ["hang", "hang"], wave: ["hang", "wave"], point: ["hang", "point"], pointUp: ["hang", "up"], shrug: ["shrug", "shrug"],
  armsUp: ["up", "up"], jump: ["up", "up"], clap: ["clap", "clap"], explain: ["explain", "explain"], bow: ["hang", "hang"], think: ["hang", "cheek"], facepalm: ["hang", "face"], handsOnHips: ["hip", "hip"], present: ["present", "hang"],
  cower: ["cover", "cover"], celebrate: ["up", "wave"], lookUp: ["hang", "hang"], lookDown: ["hang", "hang"], offer: ["hang", "offer"],
  water: ["hang", "present"], holdUp: ["hang", "cheek"], sit: ["knee", "knee"],
};
const nameOf = (v: PoseName | Pose): PoseName => {
  if (typeof v === "string") return v;
  const keys = ["lShoulder", "rShoulder", "lSwing", "rSwing", "lElbow", "rElbow"] as const;
  const dist = (n: PoseName) => keys.reduce((d, k) => d + (POSES[n][k] - v[k]) ** 2, 0);
  return (Object.keys(ARMS) as PoseName[]).reduce((a, b) => (dist(b) < dist(a) ? b : a));
};
const handsAt = (frame: number, keys: Key<PoseName | Pose>[], easing: (t: number) => number): Act["hands"] => {
  let from: PoseName = "idle", to: PoseName = "idle", t = 1;
  for (const k of [...keys].sort((a, b) => a.at - b.at)) {
    const dur = k.dur ?? GESTURE_FRAMES;
    if (frame < k.at - dur) break;
    from = to; to = nameOf(k.value); t = easing(Math.min(1, Math.max(0, (frame - k.at + dur) / dur)));
  }
  return [0, 1].map((i) => ({ from: ARMS[from][i], to: ARMS[to][i], t })) as Act["hands"];
};
/** world position of a hand in a pose (to hand something from one character to another) */
export const handWorld = (who: CastName | Wear, position: [number, number, number], facing: number, pose: PoseName | Pose, side: 1 | -1, scale = 1) => {
  const name = nameOf(pose);
  const sk = solve({ size: resolveWear(who).size ?? "adult", sit: name === "sit", hands: [0, 1].map((i) => ({ from: ARMS[name][i], to: ARMS[name][i], t: 1 })) as Act["hands"] });
  const [x, y, z] = view(sk.hands[side === 1 ? 1 : 0], facing);
  return [position[0] + x * UNIT * scale, position[1] + y * UNIT * scale, position[2] + z * UNIT * scale] as [number, number, number];
};

const bump = (d: number, len: number) => (d >= 0 && d < len ? Math.sin((Math.PI * d) / len) : 0);   // 0 -> 1 -> 0 over `len` frames
const POSE_KEYS = Object.keys(POSES.idle) as (keyof Pose)[];
const poseAt = (frame: number, keys: Key<PoseName | Pose>[], trail = 0, easing = easeOut): Pose => {
  const resolved = keys.map((k) => ({ ...k, value: typeof k.value === "string" ? POSES[k.value] : k.value }));
  const out = {} as Pose;
  for (const p of POSE_KEYS) out[p] = keyed(frame - trail, resolved.map((k) => ({ at: k.at, dur: k.dur, value: k.value[p] })), POSES.idle[p], easing);
  return out;
};
const faceNow = (keys: FaceKey[], start: FaceKey["face"] | undefined, frame: number) => {
  let face = start ?? "neutral", since = 0;
  for (const k of [...keys].sort((x, y) => x.word - y.word)) if (frame >= k.word - FACE_LEAD) { face = k.face; since = k.word - FACE_LEAD; }
  return { name: typeof face === "string" ? face : "neutral", age: frame - since };
};

export const CARDBOX = { W: 760, H: 1100, PAD: 50, SOLE: 975 };
export type HeldAt = { id: string; make: () => THREE.Object3D; x: number; y: number; z: number; yaw: number; rotation: [number, number, number]; scale: number };
export type CastAt = {
  id: string; x: number; y: number; z: number;
  /** ground point under the feet (the contact shadow) */ gx: number; gz: number;
  scale: number; squash: [number, number]; sit: boolean; walking: boolean;
  /** the solved body inputs of this frame (tools/motion.mjs compares them frame to frame) */ act: Act;
  /** everything the drawing depends on: the card cache key */ key: string;
  /** draw into a canvas whose origin is the card's design origin (feet at y = 975) */ draw: (g: CanvasRenderingContext2D) => void;
  held: HeldAt[];
  /** the way the body points in the world (radians around Y, 0 = +z) */ face: number;
  /** how far the body is turned from the camera, radians in -PI..PI: 0 = the front is to the lens, +-PI/2 = a profile, PI = the back (the face is visible below about 0.9) */ yaw: number;
  /** the action that plays now (CharSpec.acts), or null */ acting: string | null;
  /** 0..1 kick of a shot (acts: shoot): the world can flash and shake on it */ recoil: number;
};

const qn = (v: number) => Math.round(v * 400) / 400;
const keyOf = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? qn(v) : v));

/** One character at one SHOT-LOCAL frame, seen from `cam` [x, y, z]. Pure: the same inputs always give the same card. */
export const castAt = (s: CharSpec, frame: number, cam: { x: number; z: number }): CastAt => {
  const { poses = [], faces = [], walk, nods = [], hold = [], talk = [], energy = 1 } = s, alive = s.alive ?? true, position = s.position, facing = s.facing ?? 0, scale = s.scale ?? 1;
  const o = { ...resolveWear(s.who), ...s.wear } as Wear;
  const ease = alive ? easeBack : easeOut;
  const pose = { ...poseAt(frame, poses, 0, ease) }, headPose = { ...poseAt(frame, poses, HEAD_TRAIL, ease) };
  const { blink } = faceAt(frame, faces, s.startFace);
  let lift = 0, squash = 0;
  const seed = position[0] * 7.3 + position[2] * 3.1;
  if (alive) {   // life: a pure function of the frame, offset per character so two people never move in sync
    const T = (frame / 30) * Math.PI * 2, breathe = Math.sin(T / 2.6 + seed), sway = Math.sin(T / 4.1 + seed * 1.7);
    pose.tilt += sway * 0.035; pose.lShoulder += breathe * 0.04; pose.rShoulder += breathe * 0.04;
    pose.lElbow += Math.sin(T / 3.3 + seed) * 0.06; pose.rElbow += Math.sin(T / 2.9 + seed + 1) * 0.06;
    headPose.headZ += Math.sin(T / 4.1 + seed * 1.7 - 0.6) * 0.05; headPose.headY += Math.sin(T / 5.3 + seed) * 0.08; headPose.headX += Math.sin(T / 3.7 + seed) * 0.03;
    for (const k of poses) {   // each gesture: a small dip as it winds up, a stretch as it lands, anticipation 2 frames before the move starts
      const d = frame - k.at, dur = k.dur ?? GESTURE_FRAMES, a = bump(frame - (k.at - dur - 2), 4);
      squash += bump(d + 5, 5) * 0.05 - bump(d, 7) * 0.04;
      pose.crouch += a * 0.03; pose.lShoulder -= a * 0.12; pose.rShoulder -= a * 0.12; headPose.headX += a * 0.06;
    }
    for (const n of nods) { const d = frame - (n - 3); headPose.headX += bump(d, 9) * 0.22; lift -= bump(d, 9) * 0.025; }
  }
  const mood = faceNow(faces, s.startFace, frame), hands = handsAt(frame, poses, ease), motion: Motion = still();
  const speaking = talk.some(([a, b]) => frame >= a && frame < b), offset = frame + Math.abs(position[0] * 17 + position[2] * 11);
  const ah = actAt(s.acts, frame), fx = ah ? actFx(ah.key, frame, ah.w) : null;   // v25: the action of this frame
  if (fx) for (const i of [0, 1] as const) { const cur = hands[i]; hands[i] = { from: cur.t > 0.5 ? cur.to : cur.from, to: fx.hands[i], t: fx.w }; }   // an action takes the hands over (a gesture in the middle of its move hands over from the nearer end)
  if (alive) {
    emotion(motion, mood.name, mood.age, offset);
    let last: Key<PoseName | Pose> | undefined;
    for (const k of [...poses].sort((x, y) => x.at - y.at)) if (frame >= k.at - (k.dur ?? GESTURE_FRAMES)) last = k;
    if (last && !fx) gesture(motion, nameOf(last.value), Math.max(0, frame - last.at), offset, hands[1].t);
    if (speaking) talking(motion, offset);
    motion.lift *= energy; motion.dx *= energy; motion.squash *= energy;
    for (const key of ["lean", "tilt", "crouch", "headX", "headY", "headZ"] as const) motion[key] *= energy;
    motion.hands = motion.hands.map((h) => h.map((v) => v * energy)) as Motion["hands"];
    motion.feet = motion.feet.map((v) => v * energy) as Motion["feet"];
    pose.lean += motion.lean; pose.tilt += motion.tilt; pose.crouch += motion.crouch;
    headPose.headX += motion.headX; headPose.headY += motion.headY; headPose.headZ += motion.headZ;
    lift += motion.lift; squash += motion.squash;
  }
  if (fx) {   // v25 action: its shifts are already multiplied by its fade weight w; the old motion fades out by (1 - w)
    const w = fx.w, mix3 = (a: V, b: V): V => [a[0] * (1 - w) + b[0], a[1] * (1 - w) + b[1], a[2] * (1 - w) + b[2]];
    motion.hands = [mix3(motion.hands[0], fx.handShift[0]), mix3(motion.hands[1], fx.handShift[1])];
    motion.feet = [motion.feet[0] * (1 - w) + fx.feet[0], motion.feet[1] * (1 - w) + fx.feet[1]];
    pose.lean += fx.lean; pose.tilt += fx.tilt; pose.crouch += fx.crouch; headPose.headX += fx.headX; headPose.headY += fx.headY; headPose.headZ += fx.headZ;
    lift += fx.lift; squash += fx.squash; motion.dx += fx.dx;
  }
  // walking: the legs swing with the distance travelled, so the feet never slide
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const aimAt = (px: number, pz: number) => {   // where the body points when it is not walking
    if (!s.look) return facingAt(s, frame);
    const yc = Math.atan2(cam.x - px, cam.z - pz), m = s.turn ?? 0.9, rel = wrap(Math.atan2(s.look[0] - px, s.look[1] - pz) - yc);
    return yc + Math.max(-m, Math.min(m, rel));
  };
  let x = position[0], z = position[2], face = aimAt(position[0], position[2]), walkPhase = 0, walking = false;
  const size = o.size ?? "adult";
  if (walk) {
    const t = Math.min(1, Math.max(0, (frame - walk.start) / (walk.end - walk.start)));
    x = walk.from[0] + (walk.to[0] - walk.from[0]) * t; z = walk.from[1] + (walk.to[1] - walk.from[1]) * t;
    const dist = Math.hypot(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]) * t, stride = (size === "kid" ? 0.62 : 0.9) * K * scale;
    walkPhase = (dist / stride) * Math.PI; walking = frame > walk.start && frame < walk.end;
    const heading = Math.atan2(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]);   // face the way you walk; after arriving, turn to `facing` over 6 frames
    face = frame <= walk.end ? heading : lerpClamp(frame, walk.end, walk.end + 6, heading, heading + wrap(aimAt(walk.to[0], walk.to[1]) - heading), easeOut);
  }
  if (fx?.glide) { walking = false; walkPhase = 0; }   // a figure that drives follows its `walk` as a passenger: the legs do not step
  if (fx && fx.stepRate > 0 && !walk) { walking = true; walkPhase = (frame - ah!.key.from) * fx.stepRate; }   // running on the spot: the action's own clock
  const sit = pose.rHip < -1 || !!(fx?.sit && fx.w > 0.4);
  const named = FACES[mood.name] ?? FACES.neutral, resting = mood.name === "neutral" || mood.name === "smile";
  const shown: Face = { ...named, ...(resting ? o.face : {}) };
  if (speaking) shown.mouth = (["O", "grin", "dash", "laugh", "o"] as const)[Math.floor(offset / 3) % 5];
  const act: Act = { size, sit, lean: pose.lean, tilt: pose.tilt, crouch: sit ? 0 : pose.crouch, walking, step: walkPhase, headX: headPose.headX, headZ: headPose.headZ, headY: headPose.headY,
    breathe: alive ? Math.sin((frame / 30) * Math.PI * 0.77 + seed) : 0, hands, handShift: motion.hands, footLift: motion.feet };
  const sk = solve(act);
  const gx = x, gz = z, px = x + motion.dx * K * scale, py = position[1] + Math.max(0, lift) * K * scale + riseAt(s.acts, frame);
  const yawCam = Math.atan2(cam.x - gx, cam.z - gz), yaw = Math.atan2(Math.sin(face - yawCam), Math.cos(face - yawCam));
  const look = { bones: s.bones, face: shown, blink, yaw, headYaw: headPose.headY, headPitch: headPose.headX, headRoll: headPose.headZ * 0.8, t: offset };
  const key = `C|${s.id}|${keyOf(o)}|${keyOf({ act, look })}`;
  const held: HeldAt[] = [];
  for (const h of hold) {
    if (frame < (h.from ?? -1e9) || frame >= (h.to ?? 1e9)) continue;
    const k = (h.from === undefined ? 1 : lerpClamp(frame, h.from, h.from + 3, 0, 1, easeBack)) * (h.scale ?? 1) * scale;
    const hand = view(sk.hands[(h.side ?? 1) === 1 ? 1 : 0] as V, yaw), off = h.offset ?? [0, 0, 0];   // v25: the hand is placed with the angle between the body and the lens (`yaw`), as the drawing is; the old `face` was right only for a lens on +z
    const lx = hand[0] * UNIT * scale + off[0], ly = hand[1] * UNIT * scale + off[1], lz = Math.max(0.1 * K, hand[2] * UNIT * scale) + off[2];
    const c = Math.cos(yawCam), n = Math.sin(yawCam);   // card-local -> world: the card is turned to the camera
    held.push({ id: `${s.id}/${h.id}`, make: h.make, x: px + lx * c + lz * n, y: py + ly, z: gz - lx * n + lz * c, yaw: h.body ? face : yawCam, rotation: h.rotation ?? [0, 0, 0], scale: k });
  }
  return { id: s.id, x: px, y: py, z: gz, gx, gz, scale, squash: [1 + squash * 0.5, 1 - squash], sit, walking, act, key, held, face, yaw, acting: fx ? fx.kind : null, recoil: fx ? fx.recoil : 0,
    draw: (g) => drawPerson(g, o, sk, look) };
};
