// Story layer of the "semitake" scaffold (v25, SEMI ONE TAKE): three places in one continuous take, characters that ACT, a camera that FOLLOWS them.
//   bash tools/setup.sh ~/shorts/take semitake && cd ~/shorts/take && ALLOW_EXAMPLE_CAST=1 node build.mjs . && node motion.mjs .
// A technical scaffold, NOT a story: its subject, words, places and look choices are placeholders. Replace the legs, the choreography (choreo.ts) and the cast (outfits.ts).
//   yard   day      Ana sweeps (seen in profile), Ben walks in, Ana turns to the lens and talks (the lens goes to her FRONT), then Ben talks
//   --- sky link, MORPHING: the lens looks up and the sun slides down while the sky turns from day to golden hour; it comes down into the next place already in that light ---
//   tower  golden   Ana climbs the ladder (seen from behind, the lens rises with her), steps onto the platform, turns and talks
//   --- whip link (hides the change of light) ---
//   road   night    Ben drives a jeep past (the lens rides with him); Ana, by the road, aims and fires three times (over her shoulder)
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS, layersAt(f) (always ONE layer), camAt(id, f), skyAt(f) (the animated sky), MODES (the whip blur).
// A real story has at least 1 place per 10 s (docs/locations.md): these three legs are 22 s, so this scaffold shows the shape, not the count.
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { actBeats, talkBeats, mergeBeats, figure, follow } from "./followcam";
import { YARD, TOWER, ROAD } from "./choreo";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash in this scaffold

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees; at = the island of the place (the camera and the cards are offset by it) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });

export const LEGS: Leg[] = [
  { place: "yard", scene: "yard", at: S(0), light: "day", sun: [200, 45], frames: 240, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([0, 2.4, 9.5], [0.8, 1.0, -3.5], 58) }],                 // the opening: a wide of the yard; Ben walks toward the lens
      actBeats(a, YARD, { after: 96, dur: 60 }),                                   // Ana sweeps: after the wide, the lens glides (60 frames) to a profile and stays with her
      talkBeats(a, YARD),                                                          // Ana talks, then Ben: the lens goes to each FRONT, 24 frames, no cut
    ) },
  { place: "tower", scene: "tower", at: S(1), light: "golden", sun: [200, 14], cover: 0.42, frames: 240, link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      actBeats(a, TOWER),                                                           // the climb: from behind and below, the lens rises with her
      talkBeats(a, TOWER, { dist: 2.6 }),                                           // on the platform: the lens goes round to her front
    ) },
  { place: "road", scene: "road", at: S(2), light: "night", sun: [200, 30], frames: 210, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      actBeats(a, ROAD).map((b) => (b.word === a + 100 ? { ...b, cut: true } : b)),  // the jeep: the lens rides ahead of it; then a CUT ON ACTION to over Ana's shoulder for the shots (budget: 1 cut per 10 s)
    ) },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = TAKE.TOTAL;
export const MODES = [...TAKE.MODES];          // the whip blur (add your own modes here)
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;        // always ONE layer: the swaps are hidden, nothing is cross-faded
export const skyAt = TAKE.skyAt;               // the animated sky of a morphing `sky` link: main.js and world.ts read it through lightingAt() (engine/skymix.ts)
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
