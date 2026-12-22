// Story layer of the "narrator" scaffold: a neutral 10 s skeleton (one place, two shots, two people), only to show the SHAPE of the files.
//   Replace every part of it for the new story: its subject, shots, words, places and look choices are placeholders, never a model to copy.
//   story.ts (this file)  SHOTS = places and light; the CAMERA = one beat per sentence of the voice, each with a JOB and a WHY (engine/narrator.ts, docs/narrator.md)
//   choreo.ts  what each character DOES, frame by frame (shot-local)      cast.ts  outfits + stage()      build.ts / world.ts  the place
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS (id, light), layersAt(f), camAt(id, f), shotAt(f). Contract with tools/motion.mjs: NARRATION.
// A real story has at least 1 place per 10 s (docs/locations.md): this one is 10 s, so one place is enough; yours is longer, so it needs more.
import { LightName } from "./lights";
import { runKeys, Key, V3 } from "./camera";
import { landKeys, rackFocus } from "./landhold";
import { say, describe, NBeat } from "./narrator";
import { follow, figure } from "./followcam";
import { ARRIVE } from "./choreo";
import { xfadeOf, layersFrom, Via } from "./transitions";
export type { V3 };
export const FPS = 30;
export const TOTAL = 300;                  // = round((last word + tail) x 30): here 10 s
export const FLASH_AT = 100000;            // no white flash in this scaffold

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees (0 = toward +z, 90 = toward +x), never behind the lens; dof = bokeh scale 2-6 (optional) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number;
  /** HOW the film gets into this shot from the one before when the place changes (engine/transitions.ts): dissolve, match cut, push-through or follow; docs/camera.md */ via?: Via;
  /** the shot's main job (engine/narrator.ts jobOf()): on a shot made of REACT / PAYOFF beats the camera stays still (no hand-held float); `hand: false` turns the float off, `seed` changes its pattern */ job?: string; hand?: number | false; seed?: number;
  /** what moves toward the lens in the opening of a new place when no character walks there (a car, a crowd): checked by node motion.mjs (OPEN); it must really move in world.ts */ approach?: string;
  /** why this cut at one place may keep the same size and angle (a deliberate match cut): motion.mjs JUMP */ jump?: string;
  /** why this cut may cross the line between the two people (a deliberate axis cross): motion.mjs AXIS */ axis?: string };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 150, light: "day", sun: [52, 27], scene: "arrive", place: "padang", job: "ESTABLISH" },   // two people walk toward the lens along the path
  { id: 2, a: 150, b: TOTAL, light: "day", sun: [52, 27], scene: "talk", place: "padang", job: "PAYOFF" },    // they stop and talk (same place: a new angle and a new size); the shot ends on the payoff
];
/** the cross-fades INTO a shot come from each shot's `via` (dissolve 6 f, push-through 2 f); a match cut and a cut at one place are hard cuts */
export const XFADE: Record<number, number> = xfadeOf(SHOTS);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = layersFrom(SHOTS, XFADE);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export type Cam = { pos: V3; look: V3; fov: number; roll: number; focus?: V3 };

// ---------------------------------------------------------------- the key words (from narrator.json: `key` of each sentence, frames = seconds x 30). The lens lands LEAD (10) frames before each.
export const WORD = { hook: 0, walk: 70, ask: 160, answer: 230 };
const L = (x: number, y: number, z: number): V3 => [x, y, z];

// ---------------------------------------------------------------- the camera: one NBeat per sentence, in the order of the voice (python3 narrate.py writes the plan: work/NARRATION.md)
const B1: NBeat[] = [
  say("ESTABLISH", { word: WORD.hook, why: "where we are: an open field, two people far off on the path", subject: L(0, 1.5, -2), az: 0, dist: 14, h: 1.6, fov: 62 }),
  say("FOLLOW", { word: WORD.walk, why: "Ben is the one who knows the way: the lens walks with him", s: follow(figure(ARRIVE[0], 0), { rel: 40, dist: 11, h: 1.8, fov: 58 }), dur: 75 }),
];
const B2: NBeat[] = [
  say("FOLLOW", { word: WORD.ask, why: "the question passes between them: both in one frame, a new angle", subject: L(0, 1.4, 0.35), az: 50, dist: 4.8, h: 1.5, fov: 36 }),
  say("PAYOFF", { word: WORD.answer, why: "the answer lands: the lens pulls back from the two of them and holds", subject: L(0, 1.4, 0.35), az: 50, dist: 4.8, h: 1.5, fov: 36, pull: 1.25 }),
];
/** what tools/motion.mjs checks against work/narrator.json: every sentence has a beat, every beat a job and a reason (NARRATE, JOB, WHY, JOBRUN, PAYOFF, REVEALHOLD) */
export const NARRATION = [...describe(1, B1, SHOTS[0].a), ...describe(2, B2, SHOTS[1].a)];

const KEYS: Record<number, Key[]> = { 1: landKeys(B1, SHOTS[0].a), 2: landKeys(B2, SHOTS[1].a) };
const FOCUS = { 1: rackFocus(B1, SHOTS[0].a, KEYS[1]), 2: rackFocus(B2, SHOTS[1].a, KEYS[2]) };   // a POINT beat racks the focus onto its object before the word
export const camAt = (id: number, f: number): Cam => { const c = runKeys(KEYS[id], f), fo = FOCUS[id as 1 | 2](f); return fo ? { ...c, focus: fo } : c; };
