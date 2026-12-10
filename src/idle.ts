// Idle motion for every standing or seated card. ONE module, used the same way for `stand` and `sit` figures in every story.
//
// Two layers, on purpose with periods that do not fit each other, so the motion never visibly loops:
//   layer 1  bounce   the body dips and comes back (FrontOpts.idle / SideOpts.idle + idleDepth)
//                     calm   0.4 Hz  dip 1.8 % of the height   <- default
//                     lively 1.2 Hz  dip 1.4 %                 <- only for excited characters (cheering, kids, nervous, startled)
//   layer 2  drift    slow weight shift (upper body tilts +-1.5 deg about the hips) and a head tilt (+-1.5 deg), each with its own
//                     period (about 8-9 s and 6-7 s, never a whole multiple of the bounce period), phase staggered per character
// plus an optional small ACTION so that nobody just "stands": `listen` (head tilted toward the speaker, nods), `wait` (bigger weight
// shifts, glances left / right), `laugh` (the whole body bounces about 3.4 times a second, leaning back, head rocking; pair it with expr "laugh"
// or "smug_grin"), `think` (a hand at the chin, head tilted, eyes still; pair it with expr "deadpan" / "squint"). Real story actions (wave, hammer, walk ...) stay in cast.ts; this is the layer under them.
//
// Usage in cast.ts:   const fo = withIdle({ mode: "stand", expr, blink }, t, i, { temper: "calm", act: "listen", toward: 1 });
//                     const so = withIdleSide({ mode: "stand", expr, blink }, t, i);
// A figure that is meant to be frozen says so explicitly: { still: true }. A stand / sit figure without idle and without `still`
// is reported once in the console by warnIfFrozen() (called from person() in the examples).
import { FrontOpts, SideOpts } from "./toon";

export type Temper = "calm" | "lively";
export type IdleAct = "stand" | "listen" | "wait" | "laugh" | "think";
export type IdleOpts = { temper?: Temper; act?: IdleAct; /** listen: which way the speaker is (-1 left, 1 right) */ toward?: -1 | 1 };

/** hz = bounce rate, depth = dip as a fraction of body height (0.01 ~ 5 px on screen), sway / head = layer-2 amplitude in degrees */
export const TEMPER = {
  calm: { hz: 0.4, depth: 0.018, sway: 1.5, head: 1.5 },
  lively: { hz: 1.2, depth: 0.014, sway: 1.0, head: 1.0 },
} as const;
/** poses per bounce and the degree grid of layer 2: they are part of the sprite cache key, so keep them coarse */
/** the `laugh` act replaces the temper: a fast bounce (the reference shakes its laughing characters at about 3.5 Hz) */
const LAUGH = { hz: 3.4, depth: 0.02, sway: 1.5, head: 1.5 } as const;
export const IDLE_STEPS = 20, DEG_STEP = 0.5;

const TAU = Math.PI * 2;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const snap = (v: number, step: number) => Math.round(v / step) * step;

export type IdlePose = { idle: number; idleDepth: number; tilt: number; headTilt: number; look: number; nod: number; /** head pitch -1 chin up .. 1 chin down, in 0.25 steps (0 for the plain stand act) */ pitch: number };

/** the whole idle pose of character `i` at time `t` (seconds). Pure function of t: safe for frame-parallel rendering. */
export const idlePose = (t: number, i: number, { temper = "calm", act = "stand", toward = 1 }: IdleOpts = {}): IdlePose => {
  const c = act === "laugh" ? LAUGH : TEMPER[temper], T1 = 1 / c.hz;
  // layer 1: bounce phase 0..1, staggered per character
  const idle = Math.round((((t * c.hz + hh(i, 21)) % 1) + 1) % 1 * IDLE_STEPS) / IDLE_STEPS % 1;
  // layer 2: periods = (whole bounces) + 0.30..0.45 of one, so they never line up with the bounce; the head period is ~25 % shorter than the sway period
  const swayP = T1 * (Math.floor(8.3 / T1) + 0.3 + 0.15 * hh(i, 31));
  const headP = T1 * (Math.floor(6.3 / T1) + 0.65 + 0.1 * hh(i, 32));
  const wait = act === "wait", listen = act === "listen";
  let sway = c.sway * (wait ? 1.6 : 1) * Math.sin(TAU * (t / swayP + hh(i, 33)));
  let head = c.head * Math.sin(TAU * (t / headP + hh(i, 35)));
  let look = 0, nod = 0, pitch = 0;
  if (listen) {
    head = toward * 1.5 + 0.5 * head;                       // head leans toward the speaker
    const P = 2.4 + 1.4 * hh(i, 41), k = Math.floor(t / P + hh(i, 42)), u = ((t / P + hh(i, 42)) % 1) * P; // a nod every 2.4-3.8 s
    if (hh(k, 43) < 0.75 && u < 0.45) nod = Math.sin((Math.PI * u) / 0.45);     // 0.45 s nod
    look = toward;                                            // eyes on the speaker
    pitch = 0.9 * nod;                                        // the chin dips with each nod
  } else if (wait) {
    const P = 3.1, k = Math.floor(t / P + hh(i, 51)), u = ((t / P + hh(i, 51)) % 1) * P; // a glance every ~3 s, 0.8 s long, away from where it looked last
    if (hh(k, 52) < 0.65 && u < 0.8) { look = hh(k, 53) < 0.5 ? -1 : 1; pitch = -0.5; }   // a glance away is also a glance up
  }
  if (act === "laugh") {                                   // lean back and rock the head, with a pulse of the body at the bounce rate
    sway = -3 + 0.5 * sway; head = -4 + 5 * Math.sin(TAU * (t * 1.7 + hh(i, 61)));
    nod = 0.5 + 0.5 * Math.sin(TAU * (t * c.hz + hh(i, 62)));
    pitch = -0.6 + 0.4 * Math.sin(TAU * (t * c.hz + hh(i, 63)));   // chin up, shaking with the laugh
  } else if (act === "think") { head = toward * 4 + 0.5 * head; pitch = hh(i, 64) < 0.5 ? -0.5 : 0.5; }   // head cocked; eyes up (pondering) or down (doubt), by character
  return { idle, idleDepth: c.depth, tilt: snap(sway, DEG_STEP), headTilt: snap(head, DEG_STEP), look, nod: snap(nod, 0.2), pitch: snap(pitch, 0.25) };
};

/** FrontOpts + idle for a stand / sit figure. Anything the caller already set (idle, tilt, headTilt, look, wave ...) wins or adds to the drift. */
export const withIdle = (fo: FrontOpts, t: number, i: number, o: IdleOpts = {}): FrontOpts => {
  if (fo.still || (fo.mode !== "stand" && fo.mode !== "sit") || fo.idle !== undefined) return fo;
  const p = idlePose(t, i, o);
  const think = o.act === "think" && !fo.gesture ? { gesture: "toFace" as const, gk: 1 } : {};
  return { ...fo, ...think, idle: p.idle, idleDepth: p.idleDepth, tilt: (fo.tilt ?? 0) + p.tilt, headTilt: (fo.headTilt ?? 0) + p.headTilt, look: fo.look ?? p.look, nod: p.nod, pitch: (fo.pitch ?? 0) + p.pitch, act: o.act ?? "stand" };
};

/** SideOpts + idle (`stand` only; a seated card is always drawn from the front). The weight shift becomes a small lean about the hips. */
export const withIdleSide = (so: SideOpts, t: number, i: number, o: IdleOpts = {}): SideOpts => {
  if (so.still || so.mode !== "stand" || so.idle !== undefined) return so;
  const p = idlePose(t, i, o);
  return { ...so, idle: p.idle, idleDepth: p.idleDepth, sway: (so.sway ?? 0) + p.tilt, nod: p.nod, pitch: (so.pitch ?? 0) + p.pitch };
};

const warned = new Set<string>();
/** call from person(): says once per figure when a stand / sit card would freeze */
export const warnIfFrozen = (key: string, mode: string | undefined, idle: number | undefined, still?: boolean) => {
  if ((mode === "stand" || mode === "sit") && idle === undefined && !still && !warned.has(key)) {
    warned.add(key);
    console.warn(`idle: "${key}" is ${mode} without idle (frozen). Wrap its options in withIdle(...) or set still: true on purpose.`);
  }
};
