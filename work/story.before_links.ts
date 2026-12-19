// Story layer of "Fajar dan ikejime" (ricksmatch, SEMI ONE TAKE): eight legs in six places, one continuous take.
//   dek-pagi    golden   Fajar turns away, the tuna is gaffed aboard, the fisherman stuns it and runs a steel wire down its spine; Fajar protests
//   --- sky link (the dawn sky brightens to day) ---
//   lelang-ikan day      "daging ikan mahal": the tuna auction, gavel
//   --- whip ---
//   dek-pagi    golden   the fisherman explains ikejime
//   --- trigger ---
//   dek-siang   day      another boat, noon: a tuna left to thrash on a hot steel deck
//   --- whip ---
//   dalam-ikan  indoor   inside the muscle: the panic burns the energy into lactic acid
//   --- trigger ---
//   pasar-ikan  day      soft, sour, smelly fish; Fajar pinches his nose
//   --- whip ---
//   dalam-ikan  indoor   the nerve path is cut, the convulsion stops, the energy stays and turns into savoury compounds
//   --- trigger ---
//   dapur-sushi golden   firm, sweet, fresh for days: the chef cuts the tuna
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS, layersAt(f) (always ONE layer), camAt(id, f), skyAt(f), MODES.
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { actBeats, mergeBeats, figure, follow } from "./followcam";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash

export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });

/** first frame of each leg (the swap frame of its link); the legs follow the words of the voice (work/match.md) */
export const LEG_A = { dek1: 0, lelang: 492, dek2: 592, siang: 826, dalam1: 950, pasar: 1080, dalam2: 1243, sushi: 1560 } as const;

export const LEGS: Leg[] = [
  { place: "dek-pagi", scene: "dek1", at: S(0), light: "golden", sun: [55, 11], cover: 0.45, frames: 492, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0.5, 1.9, 6.2], [0.6, 1.1, -0.4], 54) },                       // the opening: Fajar backs away at the left, the fisherman at the boom, the tuna hanging over the side
      { word: a + 70, s: view([-0.5, 1.6, 3.5], [-0.7, 1.4, 0.8], 38), dur: 45 },         // Fajar's face as he looks away ("mual")
      { word: a + 136, s: view([0.3, 1.7, 6.2], [1.1, 1.0, -1.2], 50), dur: 50 },         // the tuna swings in over the rail and lands
      { word: a + 208, s: view([1.7, 1.35, 3.4], [1.35, 0.6, -0.2], 44), dur: 40 },       // the fisherman and the mallet
      { word: a + 295, s: view([1.3, 1.8, 3.3], [1.1, 0.7, -0.2], 48), dur: 40 },          // the wire down the spine
      { word: a + 440, s: view([0.1, 1.8, 6.0], [0.3, 1.2, 0.2], 48), dur: 44 },          // Fajar turns back and protests
    ]) },
  { place: "lelang-ikan", scene: "lelang", at: S(1), light: "day", sun: [35, 48], frames: 100, link: { kind: "whip", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0, 2.3, 8.5], [0, 1.2, -0.8], 54) },
      { word: a + 50, s: view([0.0, 1.6, 3.9], [0, 1.2, -0.5], 40), dur: 40 },            // the auctioneer and his gavel
    ]) },
  { place: "dek-pagi", scene: "dek2", at: S(0), light: "golden", sun: [55, 11], cover: 0.45, frames: 234, link: { kind: "trigger", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0.3, 1.9, 6.4], [0.3, 1.1, 0.0], 52) },
      { word: a + 100, s: view([1.2, 1.6, 3.0], [1.35, 1.3, -0.7], 38), dur: 45 },        // the fisherman explains
      { word: a + 200, s: view([-0.5, 1.6, 3.3], [-0.7, 1.4, 0.9], 38), dur: 45 },        // Fajar understands
    ]) },
  { place: "dek-siang", scene: "siang", at: S(2), light: "day", sun: [20, 72], cover: 0.35, frames: 124, link: { kind: "whip", dir: -1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([2.4, 1.8, 5.8], [0, 0.4, 0], 50) },                             // the tuna thrashing on the hot steel deck
      { word: a + 70, s: view([-1.5, 0.9, 2.8], [0, 0.3, 0], 44), dur: 40 },              // low and close: gasping
    ]) },
  { place: "dalam-ikan", scene: "dalam1", at: S(3), light: "indoor", sun: [200, 40], frames: 130, link: { kind: "trigger", dir: -1 }, job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0, 0.8, 7.0], [0, 0, 0], 54) },                                 // inside the muscle: the fibres panic
      { word: a + 60, s: view([0.8, 0.5, 5.0], [-0.2, 0, 0], 46), dur: 45 },              // the energy burns, the acid appears
    ]) },
  { place: "pasar-ikan", scene: "pasar", at: S(4), light: "day", sun: [25, 52], frames: 163, link: { kind: "whip", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0.2, 2.1, 8.0], [0, 1.1, -0.4], 54) },
      { word: a + 30, s: view([0.4, 1.3, 3.8], [0.3, 0.8, -0.4], 44), dur: 40 },          // the soft fish on the stall
      { word: a + 125, s: view([-0.3, 1.55, 3.5], [-0.5, 1.4, 0.9], 38), dur: 40 },       // Fajar pinches his nose
    ]) },
  { place: "dalam-ikan", scene: "dalam2", at: S(3), light: "indoor", sun: [200, 40], frames: 317, link: { kind: "trigger", dir: 1 }, job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0.2, 0.3, 7.4], [0, 0, 0], 52) },                               // the spine and its glowing nerve
      { word: a + 70, s: view([1.4, 0.4, 4.8], [0.8, 0, 0], 44), dur: 45 },               // the nerve is cut: the sparks stop
      { word: a + 160, s: view([-1.2, 0.5, 5.2], [-0.4, 0, 0], 44), dur: 45 },            // the energy stays
      { word: a + 240, s: view([0.0, 0.6, 4.4], [0, 0, 0], 42), dur: 45 },                // it turns savoury
    ]) },
  { place: "dapur-sushi", scene: "sushi", at: S(5), light: "indoor", sun: [30, 40], frames: 122, job: "PAYOFF",
    beats: (a): Beat[] => mergeBeats([
      { word: a, s: view([0.2, 1.9, 6.8], [0, 1.0, -0.4], 52) },
      { word: a + 30, s: view([0.1, 1.5, 3.2], [0, 1.0, -0.9], 40), dur: 45 },            // the chef and the firm red slice
    ]) },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1682;                     // literal on purpose: audio/timeline.py and the CI plan read it with a regex; the check below keeps it equal to the legs
if (TOTAL !== TAKE.TOTAL) throw new Error(`TOTAL ${TOTAL} does not match the legs (${TAKE.TOTAL})`);
export const MODES = [...TAKE.MODES];          // the whip blur (add your own modes here)
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;        // always ONE layer: the swaps are hidden, nothing is cross-faded
export const skyAt = TAKE.skyAt;               // the animated sky of a morphing `sky` link
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, actBeats };
