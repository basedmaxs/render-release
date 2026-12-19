// Story layer of "Tegar dan kebun stroberi" (work/PLAN.md): SEMI ONE TAKE, six places, the camera follows the people and the voice.
//   slope   night  Tegar runs through the fog, then shivers at the -5 C post                   (whip)
//   pump    night  Pak walks past the tarp, pushes the lever, sprinklers start; Tegar runs in  (trigger)
//   rows    night  plants turn into ice statues; Tegar nearly cries                           (sky: night -> dawn, MORPH)
//   sunrise dawn   the ice melts: green and fresh                                              (whip)
//   dead    day    the neighbour's field: black                                                (trigger)
//   leaf    day    mechanism: water freezes, latent heat, 0 C, ice blanket, the cell survives
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { actBeats, mergeBeats, figure, follow, front, pickSide } from "./followcam";
import { SLOPE, PUMP, ROWS, SUNRISE, DEAD } from "./choreo";
import { A, FR, S, WP, HEADS, LEVER, SECTION_X, THERMO, V3 } from "./layout";
import type { ModeSpec } from "./modes";
export type { V3 };
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash

export type ShotDef = { id: number; a: number; b: number; light: import("./lights").LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
const byId = (cs: typeof SLOPE, id: string) => cs.find((c) => c.id === id)!;
/** a profile of a walking / acting figure on the side of `toward` (the lens never swings through the set) */
const prof = (spec: typeof SLOPE[0], a: number, word: number, o: { rel?: number; dist: number; h: number; fov: number; lookH: number; lead?: number }, toward: V3) => {
  const fig = figure(spec, a), sg = pickSide(fig, o, word, toward);
  return follow(fig, { ...o, rel: (o.rel ?? 85) * sg, by: "face" });
};

const [a1, a2, a3, a4, a5, a6] = A;
export const LEGS: Leg[] = [
  { place: "slope", scene: "slope", at: S(0), light: "night", sun: [200, 30], fog: 1.6, frames: FR[0], link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-0.9, 1.7, -7.4], [-1.8, 1.0, -18.0], 52) }],                                   // opening wide: Tegar runs out of the fog, toward the lens
      actBeats(a, SLOPE, { after: 30, dur: 50, toward: [6, 0, -12] }),                                       // tracking profile of the run
      [{ word: a + 150, s: view([1.4, 1.7, 0.6], [-1.2, 1.7, -5.2], 42), dur: 36 }],                       // the post: -5 C, Tegar shivers beside it
    ) },
  { place: "pump", scene: "pump", at: S(1), light: "night", sun: [200, 30], fog: 1.5, frames: FR[1], link: { kind: "trigger" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([6.8, 1.7, -3.9], [3.0, 0.6, -7.8], 52) }],                                        // the tarp pile on the ground; Pak walks past it
      [{ word: a + 22, s: prof(byId(PUMP, "pak"), a, a + 22, { dist: 4.2, h: 1.4, fov: 44, lookH: 1.0, lead: 0.6 }, [6, 0, -3]), dur: 30 }],
      actBeats(a, PUMP, { only: ["pak"], after: 90, dur: 36, toward: [6, 0, -3] }),                          // he pushes the lever
      actBeats(a, PUMP, { only: ["tegar"], after: 160, dur: 20, toward: [6, 0, -3] }),                       // Tegar runs in, too late; the spray falls on everything ("Dalam satu jam")
    ) },
  { place: "rows", scene: "rows", at: S(2), light: "night", sun: [200, 30], fog: 1.4, frames: FR[2], link: { kind: "sky", frames: 22, pitch: 72 }, job: "REACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-5.5, 1.3, 2.8], [3.5, 0.5, -3.0], 50) }],                                        // a low look along the rows: the plants grow their ice
      [{ word: a + 55, s: view([0.8, 0.55, 0.4], [2.6, 0.4, -3.0], 34), dur: 40 }],                          // close on a glassy plant
      [{ word: a + 104, s: front(figure(byId(ROWS, "tegar"), a), { dist: 2.4, h: 1.3, fov: 36, lookH: 1.15 }), dur: 30 }],   // "nyaris menangis"
      [{ word: a + 205, s: front(figure(byId(ROWS, "pak"), a), { dist: 3.0, h: 1.45, fov: 38, lookH: 1.35 }), dur: 34 }],     // "oleh pemiliknya sendiri"
      [{ word: a + 250, s: view([-4.0, 2.0, 5.5], [1.0, 0.8, -2.5], 52), dur: 30 }],                         // wide, then the sky takes over
    ) },
  { place: "sunrise", scene: "sunrise", at: S(3), light: "golden", sun: [100, 9], cover: 0.55, fog: 1.2, frames: FR[3], link: { kind: "whip", dir: -1 }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-5.5, 1.0, 4.5], [3.0, 0.5, -3.0], 50) }],
      [{ word: a + 70, s: front(figure(byId(SUNRISE, "tegar"), a), { dist: 2.6, h: 1.35, fov: 38, lookH: 1.3 }), dur: 34 }],   // "tetap hijau segar": amazement
      [{ word: a + 120, s: view([-3.0, 1.1, 4.0], [2.0, 0.5, -2.5], 46), dur: 34 }],
    ) },
  { place: "dead", scene: "dead", at: S(4), light: "day", sun: [150, 24], cover: 0.38, fog: 1.6, frames: FR[4], link: { kind: "trigger", dir: -1 }, job: "REACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-4.5, 1.4, 4.2], [2.5, 0.5, -3.0], 52) }],                                        // the black rows
      [{ word: a + 40, s: front(figure(byId(DEAD, "tetangga"), a), { dist: 2.6, h: 1.4, fov: 38, lookH: 1.3 }), dur: 30 }],
      [{ word: a + 100, s: view([1.0, 0.7, 2.2], [3.0, 0.3, -3.0], 36), dur: 30 }],
    ) },
  { place: "leaf", scene: "leaf", at: S(5), light: "day", sun: [140, 46], cover: 0.6, fog: 0.8, frames: FR[5], job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-6.0, 1.6, 5.5], [0, 0.6, 0], 54) }],                                             // the giant leaf in a tiny world
      [{ word: a + 18, s: view([-4.4, 1.3, 3.6], [-0.4, 0.6, 0.4], 42), dur: 36 }],                        // "air cair membeku": droplets freeze into ice
      [{ word: a + 66, s: view([-2.2, 1.35, 2.6], [0.6, 0.7, 0], 36), dur: 40 }],
      [{ word: a + 111, s: view([3.2, 1.7, 3.8], [0.2, 0.8, 0], 38), dur: 36 }],                            // "panas laten": the warm glow
      [{ word: a + 175, s: view([1.6, 2.2, 2.6], [0.0, 0.8, 0.0], 40), dur: 40 }],
      [{ word: a + 233, s: view([-1.0, 2.0, 8.4], [THERMO[0] + 0.2, 1.9, THERMO[2]], 42), dur: 36 }],        // "tepat di angka nol derajat": the thermometer stays at 0
      [{ word: a + 305, s: view([-1.2, 1.9, 5.4], [THERMO[0] + 0.2, 1.9, THERMO[2]], 42), dur: 40 }],
      [{ word: a + 387, s: view([5.2, 2.4, 6.4], [0, 0.6, 0], 46), dur: 40 }],                               // "selimut pelindung": the blanket over the leaf
      [{ word: a + 483, s: view([SECTION_X, 2.6, 9.6], [SECTION_X, 2.55, 0], 42), dur: 50 }],               // "cairan di dalam sel": the cross-section
      [{ word: a + 555, s: view([SECTION_X + 0.5, 2.5, 8.0], [SECTION_X, 2.55, 0], 40), dur: 50 }],
    ) },
];
export const TAKE = buildTake(LEGS);

// ----------------------------------------------------------------------------- visual modes (docs/visual-modes.md); positions are WORLD coordinates (island offset included)
const H = (p: "pump" | "rows", u: number, v: number): V3 => WP(p, u, 1.0, v);
const spray = (p: "pump" | "rows", a: number, b: number, heads: number[]): ModeSpec[] => heads.map((i) => {
  const [u, v] = HEADS[i], from = H(p, u, v), to = WP(p, u + (i % 2 ? 2.1 : -2.1), 0.15, v + (i % 3 === 0 ? -1.6 : 1.6));
  return { mode: "MICRO_FLOW", kind: "water", a, b, from, to, lines: 6, arc: 0.55, color: "#cfeaff", opacity: 0.85, size: 0.03, speed: 1.2, seed: i + 3 } as ModeSpec;
});
const L = WP("leaf", 0, 0, 0);
const MY_MODES: ModeSpec[] = [
  { mode: "PERCEPTION_FX", kind: "cold", a: a1 + 156, b: a1 + 242, k0: 0.25, k1: 0.6 } as ModeSpec,                                      // -5 C: the cold closes in on Tegar
  ...spray("pump", a2 + 132, a2 + 222, [0, 1, 3, 4, 7]),                                                                                    // the sprinklers start under Pak's push
  ...spray("rows", a3 + 2, a3 + 112, [0, 1, 3, 4, 7]),
  { mode: "MICRO_FLOW", kind: "dust", a: a4 + 6, b: a4 + 176, from: WP("sunrise", 2.5, 0.9, -1.0), box: [9, 1.6, 6], color: "#ffe6a8", opacity: 0.8, size: 0.03, seed: 5 } as ModeSpec,   // warm motes in the first light
  { mode: "MICRO_FLOW", kind: "air", a: a5 + 6, b: a5 + 136, path: [WP("dead", -9, 0.5, 2.5), WP("dead", -2, 0.35, 1.0), WP("dead", 5, 0.4, 0.2), WP("dead", 12, 0.6, -0.6)], lines: 10, color: "#d6e8f6", opacity: 0.8, seed: 2 } as ModeSpec,   // the cold air that "burns" the field
  // the mechanism beat (3-4 modes in a row are allowed)
  { mode: "MICRO_FLOW", kind: "water", a: a6 + 14, b: a6 + 104, from: [L[0] - 2.2, 3.4, 0.2], to: [L[0] - 2.2, 0.55, 0.2], lines: 8, arc: 0.1, color: "#bfe3ff", opacity: 0.9, size: 0.035, speed: 1.0, seed: 4 } as ModeSpec,
  { mode: "MICRO_FLOW", kind: "water", a: a6 + 14, b: a6 + 104, from: [L[0] + 1.4, 3.2, -0.6], to: [L[0] + 1.4, 0.55, -0.6], lines: 8, arc: 0.1, color: "#bfe3ff", opacity: 0.9, size: 0.035, speed: 1.0, seed: 9 } as ModeSpec,
  { mode: "MICRO_FLOW", kind: "gas", a: a6 + 111, b: a6 + 233, from: [L[0] + 0.2, 1.0, 0.1], dir: [0, 1, 0], color: "#ffb347", count: 90, spread: 1.4, size: 0.06, opacity: 0.9, sink: false, seed: 6 } as ModeSpec,   // the warmth, rising out of the freezing water
  { mode: "MICRO_FLOW", kind: "air", a: a6 + 234, b: a6 + 380, path: [[L[0] - 8, 1.7, 3.2], [L[0] - 5.4, 1.5, 1.6], [L[0] - 3.6, 1.7, 0.2], [L[0] - 1.6, 1.3, -0.6], [L[0] + 3.0, 1.4, -0.8]], lines: 12, color: "#cfe6ff", opacity: 0.85, seed: 7 } as ModeSpec,   // -5 C air flowing past the leaf and the thermometer
  { mode: "MICRO_FLOW", kind: "air", a: a6 + 484, b: a6 + 640, path: [[L[0] + SECTION_X - 3.4, 5.3, 0.8], [L[0] + SECTION_X - 1.6, 4.85, 0.8], [L[0] + SECTION_X + 1.6, 4.85, 0.8], [L[0] + SECTION_X + 3.4, 5.4, 0.8]], lines: 10, color: "#cfe6ff", opacity: 0.85, seed: 8 } as ModeSpec,   // the frozen air slides off the ice blanket
  { mode: "MOTION_BLUR", a: a6 + 470, b: a6 + 540, shutter: 0.7 } as ModeSpec,
];
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1747;   // literal on purpose: audio/timeline.py and the CI plan read it from this line (= voice 1726 frames + tail)
if (TAKE.TOTAL !== TOTAL) throw new Error(`legs sum to ${TAKE.TOTAL}, TOTAL says ${TOTAL}`);
export const MODES = [...TAKE.MODES, ...MY_MODES];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, LEVER };
