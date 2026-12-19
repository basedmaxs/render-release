// Story layer of "Kayu yang Sengaja Ditenggelamkan" (SEMI ONE TAKE, docs/semitake.md): seven places, one continuous take, characters that act.
// Voice: voice.mp3, 55.66 s, word times from work/words.json (Whisper). TOTAL = 1692 frames (0.7 s tail after the last word).
//   1 bank     golden  Hendra storms to the water's edge, furious              f0-105     --whip-->
//   2 yard     day     Kakak signs a debt note, dozens of logs                f105-258   --trigger-->
//   3 jetty    day     stone-tied logs sink in the brown river, Hendra accuses f258-621   --sky (day -> grey, MORPH)-->
//   4 village  grey    Kakak points at the neighbour's rotten boat            f621-855   --trigger-->
//   5 riverbed murky   MECHANISM: mud and bacteria wash sugar out of the wood f855-1320  --whip-->
//   6 boatyard day     wood lifted out and dried, the hull is built           f1320-1562 --sky (day -> golden, MORPH)-->
//   7 sea      golden  the finished boat rides the swells; payoff on "tahun"  f1562-1692
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash: the take has no time jump after the hook

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees; at = the island of the place (the camera and the cards are offset by it) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
export const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });

export const LEGS: Leg[] = [
  // 1 ---------------------------------------------------------------- bank: the hook, Hendra mid-action at frame 0
  { place: "bank", scene: "bank", at: S(0), light: "golden", sun: [215, 16], cover: 0.5, frames: 105, link: { kind: "whip", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([2.4, 1.5, 5.4], [-0.4, 1.1, -0.4], 52) },                        // wide: he storms away from the water, toward the lens
      { word: a + 52, s: view([1.7, 1.55, 4.7], [0.4, 1.35, 0.9], 38) },                 // "emosinya": the lens lands on his face
    ] },
  // 2 ---------------------------------------------------------------- timber yard: the debt, dozens of logs
  { place: "yard", scene: "yard", at: S(1), light: "day", sun: [30, 42], frames: 153, link: { kind: "trigger", dir: 1, color: "#a8794a" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-1.6, 2.0, 8.6], [0.5, 1.1, -1.5], 54) },                       // ESTABLISH the yard
      { word: a + 21, s: view([0.0, 1.5, 4.0], [0.0, 1.25, 0.4], 44) },                   // INSERT: the debt note between the two men ("puluhan juta rupiah")
      { word: a + 64, s: view([3.9, 1.6, 6.2], [3.9, 1.0, -2.4], 48) },                   // "puluhan batang": the log piles, the worker pushing
      { word: a + 114, s: view([0.8, 1.8, 8.0], [0.8, 1.2, -1.0], 52) },                  // "perahu nelayan": the two men and the worker, wide again
    ] },
  // 3 ---------------------------------------------------------------- jetty: the logs are sunk
  { place: "jetty", scene: "jetty", at: S(2), light: "day", sun: [25, 46], frames: 363, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-5.6, 2.5, 6.8], [1.2, 0.6, -3.0], 54) },                       // ESTABLISH the jetty and the floating logs
      { word: a + 35, s: view([4.2, 1.3, -0.2], [1.8, -0.2, -3.0], 46) },                 // "kayu bagus": INSERT the floating logs
      { word: a + 73, s: view([3.5, 1.1, -1.8], [1.7, 0.0, -3.3], 40) },                  // "diikat pemberat": INSERT the stone tied on a log
      { word: a + 107, s: view([4.4, 2.4, -6.5], [1.6, 0.3, -3.6], 50) },                 // "ditenggelamkan": from over the water, looking down on the worker and the sinking logs
      { word: a + 175, s: view([5.5, 1.6, -1.5], [1.4, 0.9, -3.2], 46) },                 // "keruh": over the brown water, the worker pushing the last logs
      { word: a + 239, s: view([3.0, 1.7, 4.8], [0.6, 1.4, 0.9], 42) },                 // "Hendra menuduh": MS Hendra accusing
      { word: a + 280, s: view([-0.1, 1.5, 2.3], [-0.6, 1.3, -1.3], 36) },                // "sengaja membuang modal": Kakak, silent
      { word: a + 312, s: view([-3.6, 1.9, 6.3], [0.0, 1.0, -0.6], 50) },                 // "membusuk": both on the jetty
    ] },
  // 4 ---------------------------------------------------------------- fishing village: the neighbour's old boat
  { place: "village", scene: "village", at: S(3), light: "day", sun: [20, 36], cover: 0.58, fog: 1.4, frames: 234, link: { kind: "trigger", dir: -1, color: "#a8794a" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-3.6, 1.6, 6.6], [-0.6, 1.3, 1.6], 50) },                       // sky comes down into the village
      { word: a + 29, s: view([-0.9, 1.45, 4.7], [-1.6, 1.35, 2.0], 34) },                // "sang kakak hanya diam": MCU Kakak
      { word: a + 81, s: view([0.8, 1.6, 7.2], [4.2, 0.9, -1.6], 48) },                   // "perahu tua": the lens swings after his arm to the old boat
      { word: a + 124, s: view([4.3, 1.3, 3.7], [4.3, 0.9, -1.1], 34) },                  // "keropos": INSERT the hull and the neighbour tapping it
      { word: a + 185, s: view([1.6, 1.9, 8.4], [3.0, 0.9, -0.6], 52) },                  // "tiga tahun": wide, the whole wreck
    ] },
  // 5 ---------------------------------------------------------------- riverbed: THE MECHANISM (pivot "Ternyata,")
  { place: "riverbed", scene: "riverbed", at: S(4), light: "day", sun: [30, 62], cover: 0.5, frames: 465, link: { kind: "whip", dir: -1 }, job: "MECHANISM",
    beats: (a): Beat[] => [
      { word: a, s: view([-6.0, 1.9, 7.2], [0.0, 0.5, 0.0], 60) },                        // EWS: under the water, the logs on the mud
      { word: a + 37, s: view([-2.6, 1.4, 4.6], [0.0, 0.55, 0.0], 48) },                  // "air sungai"
      { word: a + 53, s: view([0.7, 0.95, 2.6], [0.1, 0.5, 0.0], 36) },                   // "bakteri alami": the log, bacteria around it
      { word: a + 122, s: view([0.2, 2.3, 7.2], [0.0, 0.5, -1.0], 56) },                  // "mesin pencuci biologis": wide, the water washes over everything
      { word: a + 176, s: view([0.3, 0.75, 1.6], [0.0, 0.55, 0.0], 30) },                 // "Secara perlahan": close on the wood, the sap leaves
      { word: a + 266, s: view([-0.5, 0.9, 1.9], [0.1, 0.55, 0.0], 28) },                 // "gula alami dari pori-pori": the sugar streams out
      { word: a + 329, s: view([2.4, 1.1, 4.6], [3.4, 0.4, 0.8], 42) },                   // "Padahal": the rotten plank, the pests
      { word: a + 404, s: view([3.9, 0.8, 2.5], [3.55, 0.33, 1.1], 34) },                  // "kumbang bubuk": the beetle
    ] },
  // 6 ---------------------------------------------------------------- boatyard: lifted, dried, built
  { place: "boatyard", scene: "boatyard", at: S(5), light: "day", sun: [35, 48], frames: 242, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-3.4, 1.8, 7.0], [-2.6, 1.1, -3.5], 54) },                      // "Saat diangkat": the worker brings the logs to the rack
      { word: a + 33, s: view([-2.6, 1.3, 3.4], [-3.8, 1.0, -3.6], 48) },                 // "dikeringkan": the rack in the sun
      { word: a + 69, s: view([-1.0, 1.8, 6.3], [-1.5, 1.0, -3.4], 48) },                 // "kayu yang sempat dianggap membusuk"
      { word: a + 150, s: view([1.9, 1.3, 4.3], [0.4, 0.9, -1.4], 40) },                  // "lambung perahu": the hull, Kakak hammering
      { word: a + 178, s: view([5.2, 1.4, 4.2], [2.0, 0.85, 0.2], 42) },                  // "hambar bagi hama": the beetle leaves the plank
      { word: a + 219, s: view([2.0, 1.2, 2.2], [1.2, 0.9, -0.9], 28) },                  // "tidak mudah retak": the hammer hits, nothing cracks
    ] },
  // 7 ---------------------------------------------------------------- sea: the payoff
  { place: "sea", scene: "sea", at: S(6), light: "golden", sun: [20, 14], cover: 0.5, frames: 130, job: "PAYOFF",
    beats: (a): Beat[] => [
      { word: a, s: view([-12.0, 2.1, 15.0], [0.0, 1.4, 0.0], 52) },                       // EWS: the boat in the swells
      { word: a + 59, s: view([-7.5, 1.2, 9.0], [0.0, 1.5, 0.0], 40) },                   // "ombak": low and close; the payoff lands on "tahun" and holds
    ] },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1692;   // = TAKE.TOTAL (preflight reads the literal; the guard below fails loudly if the legs change)
if (TAKE.TOTAL !== TOTAL) throw new Error(`TOTAL ${TOTAL} != the sum of the legs ${TAKE.TOTAL}`);
/** abs frame of a leg-local frame of leg `i` (0-based) */
const A = [0, 105, 258, 621, 855, 1320, 1562];
const W = (i: number, p: V3): V3 => [S(i)[0] + p[0], p[1], p[2]];
export const MODES = [
  ...TAKE.MODES,
  // 3 jetty: "dibiarkan berbulan-bulan": the sun crosses the sky, months go by
  { mode: "TIMELAPSE", a: 448, b: 494, world: { sun: { az0: 120, az1: 250, elMax: 58, elMin: 20 } } },
  // 4 village: the rotten hull crumbles into powder at "keropos ... bubuk kayu"
  { mode: "MICRO_FLOW", kind: "dust", a: 758, b: 838, from: W(3, [4.6, 0.55, -1.0]), box: [1.8, 1.3, 0.9], color: "#d9b98a", size: 0.035 },
  // 5 riverbed: the bacteria, the wash, the sap and sugar leaving the pores, the beetle
  { mode: "MICRO_FLOW", kind: "dust", a: 906, b: 972, from: W(4, [0.1, 0.65, 0.1]), box: [3.2, 1.3, 2.8], color: "#b6ffcf", size: 0.05 },
  { mode: "MICRO_FLOW", kind: "water", a: 975, b: 1030, from: W(4, [-4.5, 0.9, 2.4]), to: W(4, [4.5, 0.9, -2.4]), lines: 10, arc: 0.25, color: "#cfeee0" },
  { mode: "MICRO_FLOW", kind: "gas", a: 1062, b: 1172, from: W(4, [0.0, 0.62, 0.0]), dir: [0, 1, 0], color: "#ffd54a", count: 110, spread: 0.5, size: 0.045 },
  { mode: "HIGHLIGHT", a: 1259, b: 1306, target: "beetle", color: "#ff9a1f", bgSat: 0.35, bgDim: 0.7, glow: 14, line: 3.2 },
  // 6 boatyard: "dikeringkan": the wood dries in the sun
  { mode: "TIMELAPSE", a: 1353, b: 1400, world: { sun: { az0: 90, az1: 215, elMax: 62, elMin: 24 } } },
] as import("./modes").ModeSpec[];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;        // always ONE layer: the swaps are hidden, nothing is cross-faded
export const skyAt = TAKE.skyAt;               // the animated sky of a morphing `sky` link
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { A as LEG_START };
