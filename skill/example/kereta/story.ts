// Story layer of the "kereta" example: the whole current method on a 24 s story ("Kenapa kereta uap selalu mampir ke menara air?").
//   Technical scaffold only: replace every part of it for the new story.
//   story.ts (this file)  SHOTS = places and light; CAMERA = move, land, hold (engine/landhold.ts): every beat names the word it serves
//   choreo.ts  what each character DOES, frame by frame (shot-local)      cast.ts  outfits + stage()      build.ts / world.ts  the valley and the train
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS (id, light), layersAt(f), camAt(id, f), shotAt(f).
import { LightName } from "./lights";
import { runKeys, orbit, track, Key, CamFn, V3 } from "./camera";
import { landKeys, rackFocus, Beat } from "./landhold";
import { matchCut, pushInto, pullFrom, xfadeOf, layersFrom, Via } from "./transitions";
export type { V3 };
export const FPS = 30;
export const TOTAL = 716;                 // = round((last word 23.16 s + 0.7 s tail) x 30)
export const FLASH_AT = 100000;           // no white flash in this example

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees (0 = toward +z, 90 = toward +x), never behind the lens; dof = bokeh scale 2-6 (optional) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number;
  /** HOW the film gets into this shot from the one before when the place changes (engine/transitions.ts): dissolve, match cut, push-through or follow; docs/camera.md */ via?: Via;
  /** the camera's job (docs/staging.md): on PAYOFF and REACTION shots the camera stays still (no hand-held float); `hand: false` turns the float off for one shot, `seed` changes its pattern */ job?: string; hand?: number | false; seed?: number;
  /** what moves toward the lens in the opening of a new place when no character walks there (a train, a car, a crowd): checked by node motion.mjs (OPEN); it must really move in world.ts */ approach?: string;
  /** why this cut at one place may keep the same size and angle (a deliberate match cut): motion.mjs JUMP */ jump?: string;
  /** why this cut may cross the line between the two people (a deliberate axis cross): motion.mjs AXIS */ axis?: string };
// anchor points of the transitions (world metres): the tank of the water tower (prop at 55, -17, scale 1.15: tank centre 6.62 m up the GLB), the boiler of the locomotive
// (train origin + [1.3, 2.79, 0]; the train stands at x = 20 when shot 3 starts), the lit window of the cab on the camera side (train origin - 2.0, 3.14, +1.37; x = 25 in shot 4)
export const TANK: V3 = [55, 7.36, -17], BOILER: V3 = [21.3, 2.79, 0], CAB_A: V3 = [23.0, 3.14, 1.37];
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 169, light: "day", sun: [52, 27], scene: "rolls-in", place: "rel", job: "ACTION" },        // the train rolls in beside the two friends
  { id: 2, a: 169, b: 346, light: "day", sun: [52, 27], scene: "water-tower", place: "menara", job: "ESTABLISH", via: { kind: "dissolve", frames: 6 } },    // the water tower, the question
  { id: 3, a: 346, b: 477, light: "day", sun: [52, 27], scene: "fire-and-steam", place: "lokomotif", job: "MECHANISM", via: { kind: "match", a: TANK, b: BOILER } }, // "Ternyata": the mechanism (match cut: the tank of the tower -> the boiler of the loco)
  { id: 4, a: 477, b: 623, light: "day", sun: [52, 27], scene: "coal-and-water", place: "lokomotif", job: "INSERT" }, // one kilo of coal, six kilos of water
  { id: 5, a: 623, b: TOTAL, light: "golden", sun: [250, 10], scene: "stops", place: "menara", job: "PAYOFF", via: { kind: "push", a: CAB_A, b: (f) => [trainX(5, f) - 2.0, 3.14, 1.37] } },    // the empty tower: the train stops (push-through into the lit cab window and out of it; PAYOFF: the camera is still)
];
/** the cross-fades INTO a shot come from each shot's `via` (dissolve 6 f, push-through 2 f); a match cut and a cut at one place are hard cuts */
export const XFADE: Record<number, number> = xfadeOf(SHOTS);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = layersFrom(SHOTS, XFADE);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export type Cam = { pos: V3; look: V3; fov: number; roll: number; focus?: V3 };

/** The train as a pure function of (shot, frame), in metres and seconds (real kinematics: `node physcheck.mjs .` prints speed and braking per shot).
 *  1: rolls in from 8 m/s (29 km/h), braking at -1.1 m/s2   2: waits at the platform   3: creeps at 1 m/s   4: stands   5: stops from 5 m/s at -1.9 m/s2 (sparks).
 *  free = true does not clamp to the shot, so sparks thrown a moment before the shot starts still come from where the wheel really was. */
export const trainX = (id: number, f: number, free = false) => {
  const s = SHOTS[id - 1], T = (s.b - s.a) / FPS, t0 = (f - s.a) / FPS, tau = free ? t0 : Math.min(T, Math.max(0, t0));
  return id === 1 ? -16 + 8 * tau - 0.55 * tau * tau : id === 2 ? 20 : id === 3 ? 20 + 1.0 * tau : id === 4 ? 25 : 33.4 + 5 * Math.min(tau, 2.63) - 0.95 * Math.min(tau, 2.63) ** 2;
};
export const PHYS = [{ name: "kereta (lokomotif)", x: (id: number, f: number) => trainX(id, f), wheelR: 0.78 }];
/** 0 = standing, 1 = rolling: drives the smoke drift */
export const trainMoving = (id: number) => (id === 1 ? 1 : id === 3 ? 0.35 : id === 5 ? 0.6 : 0.1);

// ---------------------------------------------------------------- the words (from words.json, frames = seconds x 30). The camera lands LEAD (10) frames before each.
export const WORD = { hook: 0, liters: 68, tower: 179, ana: 254, why: 313, ternyata: 356, steam: 411, kilo: 487, gone: 587, empty: 633, stops: 670 };
/** where the story stands (metres): the friends on the dirt path beside the track (z = 4), the water tower at the east end, the loco's firebox side */
export const TOWER: V3 = [55, 4.5, -17];
const L = (x: number, y: number, z: number): V3 => [x, y, z];
const view = (pos: V3, look: V3, fov: number): CamFn => () => ({ pos, look, fov });

// ---------------------------------------------------------------- camera: one key list per shot (docs/camera.md)
// ---- camera: one list of beats per shot (landhold.ts); each beat names the word it serves. `focus` racks the depth of field onto the object the narration names.
const B1: Beat[] = [
  { word: WORD.hook, s: view(L(-2, 1.6, 10.5), L(-9, 1.6, 1.5), 62) },                                                       // WS (opens the place): Ben and Ana walk toward the lens, the train behind them
  { word: WORD.liters, s: view(L(-3.4, 1.5, 8.3), L(-8, 1.6, 2.2), 56), dur: 40 },                                                  // PUSH: in toward Ben as the loco rolls past: what it drinks
];
const B2: Beat[] = [
  { word: WORD.tower, s: view(L(47, 2.7, 16), L(44.5, 1.5, 0), 64) },                                                        // WS (opens the place): the platform and the tower, the friends walk up from the track toward the lens
  { word: WORD.ana, s: view(L(46.5, 1.9, 11), L(41, 1.4, 3.2), 44), dur: 70 },                                               // PUSH: in to the two friends
  { word: WORD.why, s: view(L(50, 1.8, 2.0), TANK, 34), dur: 45, focus: TANK, rack: 14 },                                    // Ana asks "why?": the lens tilts up to the tank and the focus racks from the friends to it; the cut to shot 3 matches this frame
];
const B3: Beat[] = [
  { word: WORD.ternyata, s: matchCut(() => camAt(2, SHOTS[1].b - 1), TANK, BOILER) },                                         // MATCH CUT: the boiler sits where the tank sat, same size, same angle
  { word: WORD.steam, s: orbit({ center: L(21, 1.3, 0), radius: 11, h: 1.9, a0: 8, a1: 46, f0: 380, f1: 477, lookH: 0.6, fov: 46 }), dur: 30 },   // ORBIT: the steam that drives the wheels
];
const B4: Beat[] = [
  { word: WORD.kilo, s: view(L(21.4, 1.05, 7.6), L(18.8, 1.0, 3.85), 36) },                                                  // INSERT: the lump of coal, the mug of water
  { word: WORD.gone, s: view(L(19.5, 1.5, 9.4), L(18.8, 1.3, 3.9), 46), dur: 40 },                                           // PULL: back to the two of them, "habis duluan"
];
const B5: Beat[] = [
  { word: WORD.empty, s: view(L(29.5, 2.2, 8.0), L(35.5, 1.8, 1.5), 52) },                                                  // WS (opens the place): the tower is empty, Ben and Ana step back from the track toward the lens
  { word: WORD.stops, s: view(L(30.5, 1.3, 8.5), L(36.5, 1.4, 2.5), 48), dur: 15 },                                          // PUSH: it stops (sparks)
];
const K2 = landKeys(B2, SHOTS[1].a), K4 = landKeys(B4, SHOTS[3].a), K5 = landKeys(B5, SHOTS[4].a);
const CAB_B = (f: number): V3 => [trainX(5, f) - 2.0, 3.14, 1.37];                    // the same window, 8 m further along the track, lit by the golden sun
const KEYS: Record<number, Key[]> = {
  1: landKeys(B1),
  2: K2,
  3: landKeys(B3, SHOTS[2].a),
  // PUSH-THROUGH out of shot 4: the last 30 frames push into the lit cab window until it fills the frame (a cut key: the move is the pushInto itself)
  4: [...K4, { f: SHOTS[3].b - 33, cut: true, s: pushInto({ from: (f) => runKeys(K4, f), target: CAB_A, f0: SHOTS[3].b - 33, f1: SHOTS[3].b - 2, end: 0.2 }) }],
  // ... and into shot 5: it starts on the same window and pulls away from it into the wide shot
  5: [{ ...K5[0], s: pullFrom({ surface: CAB_B, to: K5[0].s, f0: SHOTS[4].a, f1: SHOTS[4].a + 30, start: 0.2 }) }, K5[1]],
};
/** rack focus per shot (landhold.ts rackFocus): the world point that is sharp, where it is not the look point */
const FOCUS: Record<number, (f: number) => V3 | undefined> = { 2: rackFocus(B2, SHOTS[1].a, K2) };
export const camAt = (id: number, f: number): Cam => { const c = runKeys(KEYS[id], f), fp = FOCUS[id]?.(f); return fp ? { ...c, focus: fp } : c; };
