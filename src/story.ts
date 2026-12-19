// Story layer of "Kendi Pak Harun" (SEMI ONE TAKE, v25): eight legs in seven places, one continuous take. The camera follows what happens: Pak Harun as he works, the two young
// fishermen as they laugh and stop, the octopus as it crawls into the jar, the jar as the rope lifts it. Every place change is hidden by the camera (whip / trigger / sky).
//   A  dermaga     f0-229     day      tawa; Pak Harun mengikat kendi ke tali tambang             --whip-->
//   B  perahu      f230-389   day      tidak ada kail, jaring, umpan                              --trigger-->
//   C  warung      f390-494   day      berbisik, dompet kosong                                    --whip-->
//   D  laut        f495-614   day      kendi dibuang ke laut                                      --sky (the sky MORPHS to next dawn)-->
//   A' dermaga     f615-944   golden   keesokan paginya: tawa berhenti, tali ditarik, gurita       --trigger-->
//   E  dasar laut  f945-1335  underwater  gurita mencari celah, hiu lewat, masuk kendi             --whip-->
//   F  terumbu     f1336-1644 underwater  cengkeraman di dalam kendi (cutaway), karang utuh       --trigger-->
//   G  pasar ikan  f1645-1779 day      harga tertinggi
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { mergeBeats, figure, follow, profile, FigFn } from "./followcam";
import { DERMAGA_A, DERMAGA_B, PERAHU, WARUNG, LAUT, PASAR } from "./choreo";
import { LEG, octoE, jarFy } from "./gurita";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;

export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
const b = (word: number, s: Beat["s"], extra: Partial<Beat> = {}): Beat => ({ word, s, dur: 20, ...extra });   // 20-frame glides: a framing is held about a second before the next move

// the octopus of place E as a figure the lens can follow (leg-local metres)
const octoFig = (a: number): FigFn => (f) => {
  const o = octoE(f - a), p = octoE(f - a + 8).pos, q = octoE(f - a - 8).pos, dx = p[0] - q[0], dz = p[2] - q[2], moving = Math.hypot(dx, dz) > 0.02;
  const h = moving ? Math.atan2(dx, dz) : 1.2;
  return { pos: o.pos, face: h, heading: h, moving, speed: 0 };
};
// the first jar of the rising chain in place F
const yJ = (f: number) => jarFy(f - LEG.F, 0) + 0.4;
const rise = (dx: number, dy: number, dz: number, lx: number, ly: number, lz: number, fov: number) => (f: number) => ({ pos: [dx, yJ(f) + dy, dz] as V3, look: [lx, yJ(f) + ly, lz] as V3, fov });

export const LEGS: Leg[] = [
  // A: the dock, morning. Pak Harun carries a coil of rope toward the row of jars while Rudi and Joko roar with laughter; then he kneels and ties
  { place: "dermaga", scene: "dermagaA", at: S(0), light: "day", sun: [110, 30], cover: 0.55, frames: LEG.B - LEG.A, link: { kind: "whip" }, job: "ESTABLISH",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([0.5, 1.55, 8.8], [0.5, 1.15, -0.6], 50)),                                                                // the opening wide: Harun walks in toward the lens, the two laugh on the right
      b(a + 50, view([2.85, 1.55, 5.4], [2.85, 1.3, 1.55], 36)),                                                           // Rudi and Joko roar
      b(a + 100, view([1.9, 1.55, 9.0], [1.9, 1.35, 1.2], 46)),                                                             // Harun at work, the two look on
      b(a + 148, profile(figure(DERMAGA_A[0], a), { dist: 5.2, h: 1.4, fov: 42, lookH: 0.9, side: 1 })),                  // Harun kneels and ties
      b(a + 192, view([0.6, 2.0, 7.4], [0.2, 0.4, 0.2], 52)),                                                             // the whole row along the rope
    ]) },
  // B: Pak Harun's boat at the dock: no hook, no net, no bait
  { place: "perahu", scene: "perahu", at: S(1), light: "day", sun: [35, 46], frames: LEG.C - LEG.B, link: { kind: "trigger" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([2.3, 1.55, 2.9], [2.45, 1.15, -0.3], 34)),                                                                // the bare hook board
      b(a + 68, view([-2.2, 1.6, 3.2], [-2.35, 1.3, 0], 36)),                                                              // the empty net frame
      b(a + 123, view([-0.5, 2.35, 1.15], [-0.5, 1.0, 0.55], 30)),                                                         // INSERT: into the empty jar
    ]) },
  // C: the coffee stall: two whisperers
  { place: "warung", scene: "warung", at: S(2), light: "day", sun: [25, 42], frames: LEG.D - LEG.C, link: { kind: "whip", dir: -1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([0, 1.65, 4.8], [0, 1.25, 0.4], 44)),
      b(a + 50, view([1.6, 1.5, 3.0], [0.9, 1.25, 0.5], 32)),                                                              // the empty purse tipped over
    ]) },
  // D: open sea: jars thrown over the stern one after another; the lens looks up into a sky that turns to dawn
  { place: "laut", scene: "laut", at: S(3), light: "day", sun: [40, 56], cover: 0.6, frames: LEG.A2 - LEG.D, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([-1.4, 2.2, 6.4], [-1.0, 0.6, 0.3], 52)),
      b(a + 60, view([2.8, 2.0, 2.2], [-4.0, 0.4, -0.4], 50)),                                                             // over Harun's shoulder: the throws, the jars flying out and sinking
    ]) },
  // A': the dock, next morning, low gold sun: the laughter stops; the rope is pulled; the octopus comes out
  { place: "dermaga", scene: "dermagaB", at: S(0), light: "golden", sun: [95, 9], cover: 0.45, frames: LEG.E - LEG.A2, link: { kind: "trigger", dir: -1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([-2.0, 1.5, 4.4], [-2.1, 1.4, 1.5], 34)),
      b(a + 50, view([-2.85, 1.55, 3.3], [-3.0, 1.45, 1.5], 30)),                                                          // the face of Rudi when the laughter dies
      b(a + 91, profile(figure(DERMAGA_B[0], a), { dist: 4.8, h: 1.7, fov: 44, lookH: 0.7, lead: 0.3, side: 1 })),         // Harun pulls; the jars come over the edge toward him
      b(a + 218, view([-2.3, 1.45, 3.6], [0.9, 0.55, -0.2], 56)),                                                          // the octopus climbs out, Harun beside it
      b(a + 262, view([0.2, 1.7, 5.4], [0.0, 0.5, -0.3], 46)),                                                             // the whole catch
      b(a + 305, view([-0.95, 1.8, 8.5], [-0.95, 1.1, 1.0], 60)),                                                          // everybody, stunned
    ]) },
  // E: the sandy sea floor: the octopus looks for a dark narrow gap, a shark passes, a jar lies like a cave
  { place: "dasar", scene: "dasar", at: S(4), light: "day", sun: [200, 70], cover: 0.5, frames: LEG.F - LEG.E, link: { kind: "whip" }, job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([-1.4, 1.5, 3.4], [-1.0, 0.5, -2.6], 55)),                                                                 // the sea floor, the octopus crawls in from the left
      b(a + 52, follow(octoFig(a), { rel: 70, dist: 3.4, h: 0.9, fov: 46, lookH: 0.25, by: "heading", lead: 0.3 })),       // follow it
      b(a + 92, view([0.5, 0.8, -0.9], [0.38, 0.45, -4.4], 40)),                                                           // the dark narrow crevice
      b(a + 147, view([-2.0, 1.0, -0.6], [2.6, 1.9, -8.6], 52)),                                                           // the predator passes
      b(a + 213, view([0.3, 0.9, 0.6], [2.6, 0.3, -2.4], 50)),                                                             // the jar lying like a cave
      b(a + 276, view([1.0, 0.55, -1.2], [2.8, 0.3, -2.5], 34)),                                                           // it slips in
      b(a + 323, view([4.9, 2.3, 1.0], [3.4, 0.8, -2.5], 46)),                                                             // the rope comes down
      b(a + 362, view([5.1, 1.3, 0.2], [3.4, 0.9, -2.5], 40)),                                                             // the jar lifts off the sand
    ]) },
  // F: the reef wall: inside the rising jar (cutaway), the grip; then the whole reef, untouched
  { place: "karang", scene: "karang", at: S(5), light: "day", sun: [200, 70], cover: 0.5, frames: LEG.G - LEG.F, link: { kind: "trigger" }, job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats([
      b(a, rise(0.3, 0.2, 3.4, 0, 0.05, 0, 40)),                                                                           // the jar rises, cut open: the octopus is inside
      b(a + 51, rise(0.2, 0.25, 1.55, 0, 0.25, 0, 30)),                                                                    // the octopus
      b(a + 92, rise(-0.35, 0.3, 1.05, 0, 0.2, -0.1, 28)),                                                                 // arms hold the wall
      b(a + 140, rise(0.5, 0.7, 1.7, 0, 0.3, 0, 34)),                                                                      // the wall, the mouth: it does not flee
      b(a + 196, rise(3.0, 0.3, 4.6, 0, -0.6, -2.0, 52)),                                                                  // the reef, untouched
      b(a + 252, rise(-3.0, 0.6, 5.0, 0, -0.3, -2.0, 50)),                                                                 // no bait, no cost
      b(a + 288, rise(1.4, -0.5, 4.8, 0, 3.5, 0, 54)),                                                                     // up to the light
    ]) },
  // G: the fish market: the catch, the best price
  { place: "pasar", scene: "pasar", at: S(6), light: "day", sun: [30, 46], cover: 0.6, frames: LEG.END - LEG.G, job: "PAYOFF",
    beats: (a): Beat[] => mergeBeats([
      b(a, view([-1.0, 2.1, 7.6], [-1.0, 1.0, -0.4], 56)),
      b(a + 55, profile(figure(PASAR[0], a), { dist: 5.0, h: 1.4, fov: 44, lookH: 1.0, side: -1 })),
      b(a + 95, view([0.5, 1.6, 6.0], [0.5, 1.2, 0.3], 44)),                                                            // Bu Siti, the notes: 'tertinggi'
    ]) },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1780;   // = round(58.64 s x 30) + tail; TAKE.TOTAL is checked against it below
if (TAKE.TOTAL !== TOTAL) throw new Error(`legs sum to ${TAKE.TOTAL}, TOTAL is ${TOTAL}`);
export const MODES = [...TAKE.MODES];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
