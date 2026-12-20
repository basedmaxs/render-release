// Story layer of the "starter" scaffold: a neutral 10 s skeleton (one place, two shots, two people), only to show the SHAPE of the files.
//   Replace every part of it for the new story: its subject, shots, words, places and look choices are placeholders, never a model to copy.
//   story.ts (this file)  SHOTS = places and light; CAMERA = move, land, hold (engine/landhold.ts): every beat names the word it serves
//   choreo.ts  what each character DOES, frame by frame (shot-local)      cast.ts  outfits + stage()      build.ts / world.ts  the place
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS (id, light), layersAt(f), camAt(id, f), shotAt(f).
// A real story has at least 1 place per 10 s (docs/locations.md): this one is 10 s, so one place is enough; yours is longer, so it needs more.
import { LightName } from "./lights";
import { runKeys, Key, CamFn, V3 } from "./camera";
import { landKeys, Beat } from "./landhold";
import { xfadeOf, layersFrom, Via } from "./transitions";
export type { V3 };
export const FPS = 30;
export const TOTAL = 300;                  // = round((last word + tail) x 30): here 10 s
export const FLASH_AT = 100000;            // no white flash in this scaffold

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees (0 = toward +z, 90 = toward +x), never behind the lens; dof = bokeh scale 2-6 (optional) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number;
  /** HOW the film gets into this shot from the one before when the place changes (engine/transitions.ts): dissolve, match cut, push-through or follow; docs/camera.md */ via?: Via;
  /** the camera's job (docs/staging.md): on PAYOFF and REACTION shots the camera stays still (no hand-held float); `hand: false` turns the float off for one shot, `seed` changes its pattern */ job?: string; hand?: number | false; seed?: number;
  /** what moves toward the lens in the opening of a new place when no character walks there (a car, a crowd): checked by node motion.mjs (OPEN); it must really move in world.ts */ approach?: string;
  /** why this cut at one place may keep the same size and angle (a deliberate match cut): motion.mjs JUMP */ jump?: string;
  /** why this cut may cross the line between the two people (a deliberate axis cross): motion.mjs AXIS */ axis?: string };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 150, light: "day", sun: [52, 27], scene: "arrive", place: "padang", job: "ESTABLISH" },   // two people walk toward the lens along the path
  { id: 2, a: 150, b: TOTAL, light: "day", sun: [52, 27], scene: "talk", place: "padang", job: "ACTION" },     // they stop and talk (same place: a new angle and a new size)
];
/** the cross-fades INTO a shot come from each shot's `via` (dissolve 6 f, push-through 2 f); a match cut and a cut at one place are hard cuts */
export const XFADE: Record<number, number> = xfadeOf(SHOTS);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = layersFrom(SHOTS, XFADE);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export type Cam = { pos: V3; look: V3; fov: number; roll: number; focus?: V3 };

// ---------------------------------------------------------------- the words (from words.json, frames = seconds x 30). The camera lands LEAD (10) frames before each.
export const WORD = { hook: 0, point: 70, ask: 160, answer: 230 };
const L = (x: number, y: number, z: number): V3 => [x, y, z];
const view = (pos: V3, look: V3, fov: number): CamFn => () => ({ pos, look, fov });

// ---------------------------------------------------------------- camera: one list of beats per shot (landhold.ts); each beat names the word it serves
const B1: Beat[] = [
  { word: WORD.hook, s: view(L(0, 1.6, 12), L(0, 1.5, -2), 62) },                // WS (opens the place): the two walk toward the lens
  { word: WORD.point, s: view(L(0.5, 1.55, 10.8), L(0, 1.5, -1), 60), dur: 75 },   // PUSH: a slow move in toward them
];
const B2: Beat[] = [
  { word: WORD.ask, s: view(L(3.0, 1.5, 4.8), L(0, 1.45, 0.35), 36) },             // MS from the side: a new angle (more than 30 degrees) and a new size
  { word: WORD.answer, s: view(L(3.0, 1.5, 4.8), L(-0.2, 1.5, 0.35), 36), dur: 60 },  // PAN: the look point slides to the speaker
];
const KEYS: Record<number, Key[]> = { 1: landKeys(B1), 2: landKeys(B2, SHOTS[1].a) };
export const camAt = (id: number, f: number): Cam => runKeys(KEYS[id], f);
