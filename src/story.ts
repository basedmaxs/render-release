// Story layer of "Reno dan palu kecil" (SEMI ONE TAKE, v25): seven legs, six different places, one continuous camera that hides every place change.
//   0 gerbong   indoor  Reno knocks on the window glass, angry (0-154)           --whip-->
//   1 rapat     day     the meeting that will start without him (154-252)        --trigger-->
//   2 peron     night   Pak Ujang strolls along the train and hammers its wheels (252-650)   --whip (other way)-->
//   3 aula      indoor  hundreds of passengers wait (650-759)                    --trigger (other way)-->
//   4 bogie     night   car three: he stops, taps the wheel, the dull sound; resonance; the hidden crack (759-1444)   --sky-->
//   5 depo      night   the carriage is emptied and pulled away, another one comes (1444-1553)   --whip-->
//   6 gerbong   indoor  Reno sits rigid in the replacement carriage, it dawns on him (1553-1757)
// Contract with main.js / the engine: FPS, TOTAL, FLASH_AT, SHOTS, layersAt(f) (always ONE layer), camAt(id, f), skyAt(f), MODES.
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { actBeats, mergeBeats, figure, follow } from "./followcam";
import { PERON, BOGIE, DEPO, GERBONG2, LEG } from "./choreo";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash

export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
const MOON: [number, number] = [200, 30];
const UJ = (spec: typeof PERON[number], a: number) => figure(spec, a);

export const LEGS: Leg[] = [
  { place: "gerbong", scene: "gerbong", at: S(0), light: "indoor", sun: [200, 40], frames: LEG[1] - LEG[0], link: { kind: "whip", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-0.95, 1.5, 4.3], [0.2, 1.3, -0.4], 50) },                                   // the opening wide: Reno knocks at the window, a kid runs toward the lens
      { word: a + 66, s: view([0.05, 1.55, 1.9], [1.35, 1.55, 0.1], 36), dur: 20 },                    // "kaca jendela": the glass and his hand, close (the wide holds the first second, the kid runs in)
      { word: a + 90, s: view([-0.35, 1.6, 1.95], [0.85, 1.58, 0], 32), dur: 18 },                     // "wajah kesal": he turns, the angry face
      { word: a + 137, s: view([0.25, 1.5, 1.5], [0.85, 1.3, 0.1], 30), dur: 24 },                     // "sepuluh menit": his wrist
    ] },
  { place: "rapat", scene: "rapat", at: S(1), light: "day", sun: [200, 40], frames: LEG[2] - LEG[1], link: { kind: "trigger", dir: 1 }, job: "ESTABLISH",
    beats: (a): Beat[] => [
      { word: a, s: view([-0.4, 1.7, 3.7], [0.3, 1.3, -1.0], 50) },
      { word: a + 46, s: view([0.6, 1.6, 3.2], [0, 2.0, -4.0], 42), dur: 24 },                         // "kota tujuan": the dawn skyline
      { word: a + 67, s: view([-1.8, 1.7, 2.4], [-3.5, 2.1, -0.6], 36), dur: 20 },                     // "rapat": the wall clock
    ] },
  { place: "peron", scene: "peron", at: S(2), light: "night", sun: MOON, frames: LEG[3] - LEG[2], link: { kind: "whip", dir: -1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-2.0, 1.7, 9.0], [-3.8, 1.3, 0.5], 56) },                                     // the side of the train, lit windows; the inspector far at the left
       { word: a + 90, s: follow(UJ(PERON[0], a), { rel: -88, dist: 5.2, h: 1.5, fov: 44, lookH: 1.05, lead: 0.5, by: "face" }), dur: 30 },   // "seorang petugas ... berjalan santai": a tracking profile
       { word: a + 134, s: follow(UJ(PERON[0], a), { rel: -70, dist: 3.4, h: 1.3, fov: 38, lookH: 1.0, lead: 0.7, by: "face" }), dur: 26 },    // closer: his easy stroll
       { word: a + 325, s: view([5.0, 1.0, 4.2], [2.0, 0.8, 1.2], 32), dur: 24 }],                      // "palu kecil bergagang panjang": the hammer and the wheel
      [{ word: a + 196, s: view([-0.9, 1.35, 3.7], [2.2, 1.0, 1.9], 44), dur: 24 }],                    // "memukul-mukul roda": the blows from OUTSIDE the train (a follow-cam would swing inside the carriage when he turns to the wheel)
    ) },
  { place: "aula", scene: "aula", at: S(3), light: "indoor", sun: [200, 40], frames: LEG[4] - LEG[3], link: { kind: "trigger", dir: -1 }, job: "ESTABLISH",
    beats: (a): Beat[] => [
      { word: a, s: view([-4.0, 3.6, 15.0], [-3.0, 1.2, 2.0], 60) },                                   // "Bagi Reno": the concourse from above
      { word: a + 50, s: view([-6.6, 1.5, 8.4], [-10.1, 1.0, 5.0], 40), dur: 26 },                      // "pekerjaan kuno ... membuang waktu": Nenek fans herself
      { word: a + 79, s: view([-1.0, 5.2, 16.0], [2.0, 1.0, -4.0], 62), dur: 26 },                     // "ratusan penumpang": up and out over the crowd
    ] },
  { place: "bogie", scene: "bogie", at: S(4), light: "night", sun: MOON, frames: LEG[5] - LEG[4], link: { kind: "sky" }, job: "MECHANISM",
    beats: (a): Beat[] => [
      { word: a, s: view([-4.6, 1.5, 6.6], [-1.0, 1.0, 0.8], 52) },                                    // "Namun tepat di gerbong ketiga": the wheel and the inspector coming
      { word: a + 59, s: follow(figure(BOGIE[0], a), { rel: -85, dist: 2.7, h: 0.8, fov: 38, lookH: 0.6, by: "face" }), dur: 20 },   // "langkah ... berhenti": his boots stop
      { word: a + 122, s: view([4.6, 1.0, 4.2], [-0.35, 0.85, 1.2], 40), dur: 26 },                      // "Alih-alih berdenting": the hammer meets the wheel
      { word: a + 211, s: view([3.2, 1.0, 3.9], [-0.55, 0.9, 1.45], 44), dur: 24 },                      // "satu roda ... bunyi tumpul": closer to the wheel
      { word: a + 355, s: view([3.0, 0.85, 2.7], [2.4, 0.55, 0.9], 34), dur: 24 },                     // "resonansi suara": the sound wheel, highlighted
      { word: a + 398, s: view([2.6, 0.7, 2.0], [2.4, 0.55, 0.9], 28), dur: 20 },                      // "baja utuh ... bergetar bersih": closer: the rings
      { word: a + 512, s: view([0.05, 0.55, 2.7], [0.05, 0.5, 0.74], 34), dur: 24 },                    // "Suara sumbang ...": face-on to the dull wheel
      { word: a + 620, s: view([0.3, 0.6, 1.4], [0.28, 0.56, 0.75], 24), dur: 24 },                     // "di dalam besi": into the crack
      { word: a + 668, s: view([-0.5, 1.2, 3.4], [-0.5, 0.9, 1.0], 42), dur: 22 },                     // "mata telanjang": back out to the man
    ] },
  { place: "depo", scene: "depo", at: S(5), light: "night", sun: MOON, frames: LEG[6] - LEG[5], link: { kind: "whip", dir: 1 }, job: "ACTION",
    beats: (a): Beat[] => [
      { word: a, s: view([-2.0, 3.2, 12.0], [-6.0, 1.2, 0], 58) },                                     // "Sepuluh menit kemudian": the yard, the carriage, passengers file out
      { word: a + 45, s: view([-6.0, 1.6, 6.5], [-9.5, 1.5, 1.8], 42), dur: 22 },                      // "gerbong itu dikosongkan"
      { word: a + 88, s: view([0.0, 1.9, 9.5], [12.0, 1.8, 0], 48), dur: 22 },                         // "dan diganti": the loco pulls it away
    ] },
  { place: "gerbong", scene: "gerbong2", at: S(0), light: "indoor", sun: [200, 40], frames: 1757 - LEG[6], job: "PAYOFF",
    beats: (a): Beat[] => [
      { word: a, s: view([0.6, 1.35, -1.4], [-1.1, 1.0, 2.9], 48) },
      { word: a + 38, s: view([0.2, 1.25, 0.9], [-1.1, 1.12, 2.9], 34), dur: 24 },                     // "terdiam kaku": three quarters, tight
      { word: a + 92, s: view([-0.2, 1.3, 1.8], [-1.1, 1.15, 2.9], 28), dur: 22 },                     // "ketukan palu kecil": his face
    ] },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1757;   // literal for preflight / audio; must equal TAKE.TOTAL (checked below)
if (TAKE.TOTAL !== TOTAL) throw new Error(`TOTAL ${TOTAL} != take ${TAKE.TOTAL}`);
const W = (p: V3): V3 => [p[0] + 20000, p[1], p[2]];
/** the explainer modes of the pivot (bogie leg, absolute frames): dust at each blow, the sound wheel lit up and ringing, the cross-section with the hairline crack */
export const MODES = [
  ...TAKE.MODES,
  { mode: "MICRO_FLOW", kind: "dust", a: 899, b: 935, from: W([0.0, 0.9, 1.0]), box: [0.5, 0.4, 0.3], color: "#cfc6b6" },
  { mode: "MICRO_FLOW", kind: "dust", a: 1057, b: 1093, from: W([0.0, 0.9, 1.0]), box: [0.5, 0.4, 0.3], color: "#cfc6b6" },
  { mode: "HIGHLIGHT", a: 1111, b: 1178, target: "wheelGood", color: "#37f2ff", bgSat: 0.35, bgDim: 0.7, glow: 14, line: 3 },
  { mode: "MICRO_FLOW", kind: "air", a: 1165, b: 1262, path: Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return W([2.4 + Math.cos(t) * 0.75, 0.5 + Math.sin(t) * 0.75, 0.95]); }), lines: 9, color: "#8ff0ff" },
  { mode: "CUTAWAY", a: 1290, b: 1432, targets: ["wheelBad"], axis: "z", at: 0.74, remove: 1, capColor: "#d3d7de", sweep: { from: 1.1, to: 0.74 } },
  { mode: "MICRO_FLOW", kind: "crack", a: 1318, b: 1426, from: W([0.12, 0.55, 0.742]), normal: [0, 0, 1], len: 0.32, branches: 5, seed: 3, color: "#e8402a" },
] as never[];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
export { DEPO, GERBONG2 };
