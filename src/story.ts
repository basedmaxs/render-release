// "Sinta dan lidi ibu": a SEMI ONE TAKE in nine legs and six places (the lane, the vanilla garden (four times), the school gate, the spice market, a forest in Mexico, a kitchen).
// The voiceover is 53.5 s (work/words.json is the clock); every leg boundary is a word boundary of the narration, every place change is hidden by the camera itself:
//   lane      day      f0-181     Sinta shuffles along the fence, head down; Dewi and Budi pass behind her
//   --- sky link, MORPHING (day -> low golden sun: "sebelum matahari naik") ---
//   garden    golden   f181-403   Ibu pokes the pale flower with the lidi (profile, then the insert)
//   --- whip ---
//   gate      day      f403-636   the classmates laugh and mime it; Sinta walks away
//   --- trigger (a gate post wipes the lens) ---
//   market    day      f636-864   the chef pays in banknotes for vanilla pods: "jutaan rupiah", "termahal kedua"
//   --- sky link, MORPHING (market sun -> humid forest sky) ---
//   forest    day      f864-1010  a native bee on the orchid, Mexico
//   --- whip ---
//   garden    golden   f1010-1150 no bee here; the flower opens at dawn
//   --- sky link, MORPHING (dawn -> noon: "satu pagi") ---
//   garden    noon     f1150-1262 the flower wilts at midday
//   --- whip ---
//   garden    morning  f1262-1476 MECHANISM: the lidi lifts the thin flap and brings the pollen (macro insert)
//   --- trigger ---
//   kitchen   indoor   f1476-1627 the jar of vanilla empties; the chef shrugs at "dapur dunia"
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS, layersAt(f) (ONE layer), camAt(id, f), skyAt(f), MODES (the whip blur).
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { mergeBeats, figure, follow, front } from "./followcam";
import { LANE, GARDEN1, GATE } from "./choreo";
type LegX = Leg & { jump?: string };
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees; at = the island of the place (the camera and the cards are offset by it) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
/** the hero flower on the back row of the vines (place-local metres): everything in the garden looks at it */
export const HERO: V3 = [0.35, 1.3, -4.85];

export const LEGS: LegX[] = [
  { place: "lane", scene: "lane", at: S(0), light: "day", sun: [200, 38], cover: 0.55, frames: 181, link: { kind: "sky" }, job: "ACTION", approach: "Dewi and Budi walk along the lane toward the lens and past Sinta",
    beats: (a): Beat[] => [
      { word: a, s: view([0.6, 2.0, 12.5], [0.3, 1.0, 2.0], 56) },                                                                              // the opening wide: a mover (Sinta) and two more pass in the lane
      { word: a + 52, s: follow(figure(LANE[0], a), { rel: -80, dist: 3.6, h: 1.05, fov: 40, lookH: 0.85, lead: 0.2, by: "face" }), dur: 44 },  // MS: Sinta, head down, in profile
      { word: a + 100, s: follow(figure(LANE[0], a), { rel: -35, dist: 2.5, h: 1.1, fov: 34, lookH: 1.0, by: "face" }), dur: 30 },            // the face looking down, coming toward the lens
    ] },
  { place: "garden", scene: "garden1", at: S(1), light: "golden", sun: [100, 6], cover: 0.5, frames: 222, link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-3.2, 1.7, -0.9], [0.1, 1.15, -4.4], 50) },                                                                          // wide, from behind Ibu: the rows of vines
      { word: a + 40, s: follow(figure(GARDEN1[0], a), { rel: 85, dist: 3.4, h: 1.3, fov: 38, lookH: 1.0, by: "face" }), dur: 40 },           // "berdiri berjam-jam": a profile of her at the vines
      { word: a + 117, s: view([-3.0, 1.4, -4.15], [0.2, 1.25, -4.3], 38), dur: 36 },                                                          // "menusuk-nusuk kelopak bunga pucat": the flower and the lidi
      { word: a + 187, s: view([-2.0, 1.35, -4.0], [0.15, 1.25, -4.3], 38), dur: 34 },                                                          // "sebatang lidi kecil": closer
    ] },
  { place: "gate", scene: "gate", at: S(2), light: "day", sun: [210, 45], cover: 0.55, frames: 233, link: { kind: "trigger", frames: 16, speed: 4.5, color: "#8fa8a2" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([0.5, 1.5, 7.0], [0.0, 1.0, 0.3], 44) },                                                                              // the gate: the classmates on the right, Sinta apart on the left
      { word: a + 30, s: view([4.4, 1.3, 3.6], [1.8, 1.2, -0.1], 38), dur: 36 },                                                               // "mengejek": the two laughing
      { word: a + 76, s: front(figure(GATE[0], a), { dist: 2.0, h: 1.4, fov: 32, spread: 20, lookH: 1.3 }), dur: 24 },                         // Dewi, pointing
      { word: a + 127, s: view([0.4, 1.3, 2.7], [2.4, 1.1, 0.3], 34), dur: 24 },                       // Budi mimes the poking
      { word: a + 182, s: follow(figure(GATE[2], a), { rel: 150, dist: 3.2, h: 1.0, fov: 36, lookH: 0.85, lead: 0.5, by: "heading" }), dur: 30 },  // "Sinta tidak pernah tahu": from behind as she walks away
    ] },
  { place: "market", scene: "market", at: S(3), light: "day", sun: [190, 50], cover: 0.55, frames: 228, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([0.0, 1.75, 5.4], [0.0, 1.15, -0.7], 48) },                                                                           // the stall
      { word: a + 34, s: view([0.1, 1.45, 3.3], [0.05, 1.15, -0.2], 40), dur: 26 },                                                            // "jutaan rupiah": the banknotes change hands
      { word: a + 124, s: view([0.2, 1.6, 3.4], [0.2, 1.45, -2.0], 36), dur: 30 },                                                             // "anggrek vanili": the pods and the sign
      { word: a + 178, s: view([-1.2, 2.1, 5.8], [0.2, 1.2, -0.9], 46), dur: 30 },                                                             // "termahal kedua di dunia": back to the whole stall
    ] },
  { place: "forest", scene: "forest", at: S(4), light: "day", sun: [150, 58], cover: 0.62, fog: 1.6, frames: 146, link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([0.0, 1.7, 6.2], [0.2, 2.0, -7.0], 54) },                                                                             // the humid forest of Veracruz, a step pyramid far behind
      { word: a + 77, s: view([1.7, 1.75, -0.3], [0.4, 1.55, -2.3], 28), dur: 30 },                                                            // "lebah alami": the bee and the orchid
    ] },
  { place: "garden", scene: "garden2", at: S(1), light: "golden", sun: [100, 6], cover: 0.5, frames: 140, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([2.8, 1.7, -0.4], [-1.3, 1.3, -4.8], 56) },                                                                           // our garden, no bee: only Ibu far down the row
      { word: a + 56, s: view([1.2, 1.4, -3.3], [0.35, 1.3, -4.8], 28), dur: 30 },                                                             // "Lebih menegangkan lagi": the bud
      { word: a + 95, s: view([0.9, 1.38, -4.0], [0.32, 1.3, -4.85], 22), dur: 30 },                                                           // it opens
    ] },
  { place: "garden", scene: "garden3", at: S(1), light: "day", sun: [170, 72], cover: 0.4, frames: 112, link: { kind: "whip" }, job: "ACTION", jump: "the sky link is time passing: dawn to noon, the same flower",
    beats: (a): Beat[] => [
      { word: a, s: view([-1.3, 1.45, -3.4], [0.35, 1.3, -4.8], 28) },                                                                         // noon sun: the same flower, from its other side
      { word: a + 58, s: view([0.7, 1.34, -4.2], [0.33, 1.27, -4.85], 18), dur: 30 },                                                         // "layu permanen": it droops
    ] },
  { place: "garden", scene: "garden4", at: S(1), light: "day", sun: [110, 26], cover: 0.5, frames: 214, link: { kind: "trigger", frames: 16, speed: 4.5, color: "#9a7650" }, job: "MECHANISM",
    beats: (a): Beat[] => [
      { word: a, s: view([-3.0, 1.6, -0.8], [0.1, 1.2, -4.4], 48) },                                                                           // "sang ibu": a morning, Ibu at the flower
      { word: a + 51, s: view([0.46, 1.34, -4.3], [0.35, 1.3, -4.85], 22), dur: 22 },                                                          // "mengangkat selaput tipis": the macro: the lidi lifts the flap
      { word: a + 128, s: view([0.72, 1.3, -4.45], [0.34, 1.28, -4.85], 20), dur: 30 },                                                        // "mempertemukan serbuk sarinya": the pollen to the stigma
    ] },
  { place: "kitchen", scene: "kitchen", at: S(5), light: "indoor", sun: [200, 30], frames: 151, job: "PAYOFF",
    beats: (a): Beat[] => [
      { word: a, s: view([0.8, 1.45, 3.2], [0.1, 1.1, -0.9], 40) },                                                                            // a restaurant kitchen: the jar of vanilla on the counter
      { word: a + 68, s: view([-0.2, 1.3, 1.4], [-0.5, 1.15, -1.45], 26), dur: 24 },                                                           // "satu pun polong": the pods leave the jar
      { word: a + 94, s: view([0.0, 1.9, 5.2], [0.0, 1.35, -2.0], 50), dur: 30 },                                                              // "dapur dunia": the whole kitchen, the chef shrugs, the jar is empty
    ] },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1627;                     // = round(54.23 s x 30): a literal, because audio/timeline.py reads it from this file; the check below keeps it honest
if (TAKE.TOTAL !== TOTAL) throw new Error(`story.ts: TOTAL ${TOTAL} != the legs add up to ${TAKE.TOTAL}`);
export const MODES = [...TAKE.MODES];          // the whip blur
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;        // always ONE layer: the swaps are hidden, nothing is cross-faded
export const skyAt = TAKE.skyAt;               // the animated sky of a morphing `sky` link
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, mergeBeats };
