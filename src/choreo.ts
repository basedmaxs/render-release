// CHOREOGRAPHY of "Suling Angin Lembah": what every character DOES, frame by frame (engine/action.ts, docs/staging.md section 6).
// Pure data + pure functions (no THREE): `node motion.mjs .` loads this file to check that nobody stands still.
//
// Frames are SHOT-LOCAL (0 = first frame of the shot). Positions are ground metres [x, z] in WORLD coordinates (north = -z).
// The floor height of the two rooms (+0.55 m) is added by cast.ts, so here every seat is "metres above the floor" (bed / bench 0.45).
// Every track below runs exactly as long as its shot (SHOTS[id].b - a): no idle gaps.
import { actor, Track, XZ } from "./action";

// ------------------------------------------------------------------ room A (the uncle's house, night): Rina in the bed on the west wall
const BED: XZ = [-13.05, 3.75], WIN_A: XZ = [-11.6, 2.0], DOOR_A: XZ = [-9.3, 2.0], BAG: XZ = [-12.0, 4.85];
const rinaBed = (...b: ((t: Track) => Track)[]) => b.reduce((t, f) => f(t), actor("rina", BED, { seated: 0.45, scale: 0.74, face: WIN_A, expr: "nervous" }));

// 1 (81 f): she sits up in the dark, a hand to her face, then gasps at the long moan
const S1 = [rinaBed((t) => t.act("reach", 36, { face: WIN_A, expr: "nervous", shape: "outback" }).act("handsUp", 45, { face: WIN_A, expr: "shock", shape: "pulse", rate: 1.5, lo: 0.1, hi: 0.5 }))];
// 3 (89 f): unfamiliar room: she gropes toward her bag, then looks at the door with her hand at her chin
const S3 = [rinaBed((t) => t.act("reach", 44, { face: BAG, expr: "nervous", glance: true }).act("toFace", 45, { face: DOOR_A, expr: "nervous", shape: "pulse", rate: 1.1, lo: 0.5 }))];
// 4 (67 f): the moan again: she flinches, drags the batik blanket up (blanket detail swaps at local frame 30 in cast.ts), then trembles under it
const S4 = [rinaBed((t) => t.act("toFace", 18, { face: WIN_A, expr: "shock", shape: "jab", rate: 1.6, lo: 0.3 }).act("reach", 24, { face: WIN_A, expr: "shock", shape: "outback" }).act("shrug", 25, { face: WIN_A, expr: "nervous", shape: "pulse", rate: 3, lo: 0, hi: 0.35 }))];
// 5 (47 f): eyes over the blanket, trembling
const S5 = [rinaBed((t) => t.act("reach", 22, { face: WIN_A, expr: "shock", shape: "outback" }).act("shrug", 25, { face: WIN_A, expr: "shock", shape: "pulse", rate: 3.2, lo: 0, hi: 0.3 }))];

// ------------------------------------------------------------------ the next morning
// 7 (47 f): the door of the house: she steps out and down the doorstep onto the dike
const S7 = [actor("rina", [-9.3, 2.3], { scale: 0.74, dir: [0, -1], expr: "smile" }).walk([-9.3, 0.9], { dur: 36, expr: "smile" }).act("handsUp", 11, { face: [-9.3, -6], expr: "smile", shape: "jab", rate: 2, lo: 0.3 })];
// 8 (63 f): along the dike (side view), the camera tracks beside her
const S8 = [actor("rina", [-9.3, -3.9], { scale: 0.74, dir: [0, -1], expr: "neutral" }).walk([-9.3, -6.4], { dur: 46, expr: "neutral" }).act("toFace", 17, { face: [-9.3, -20], expr: "neutral", shape: "outback" })];
// 9 (78 f): from behind, the dike leads to the tree with the bamboo on top
const S9 = [actor("rina", [-9.3, -18.4], { scale: 0.74, dir: [0, -1], expr: "neutral" }).walk([-9.3, -20.9], { dur: 58, expr: "neutral" }).act("point", 20, { face: [-9.3, -26], expr: "smile", shape: "jab", rate: 1.7, lo: 0.4 })];
// 10 (53 f): at the tree: she looks around, then shrugs with relief: nothing there
const RIVER: XZ = [-8.8, -27.5];
const S10 = [actor("rina", [-9.3, -21.3], { scale: 0.74, dir: [0, -1], expr: "nervous" })
  .walk([-9.6, -22.3], { dur: 22, expr: "nervous" })
  .act("handsUp", 14, { face: [-11, -25.5], expr: "nervous", shape: "pulse", rate: 2.4, lo: 0, hi: 0.5 })
  .act("shrug", 17, { face: RIVER, expr: "relief", shape: "pulse", rate: 1.2 })];
// 13 (81 f): Pak Tani, already at the tree, talks to Rina and then points at the sign on the trunk; Rina looks, then reads it
const PT: XZ = [-7.5, -23.4], SIGN: XZ = [-9.3, -23.9], RN: XZ = [-10.1, -23.0];
const S13 = [
  actor("taniPak", PT, { scale: 0.78, face: RN, expr: "smile" })
    .act("lean", 33, { item: "cane", face: RN, expr: "smile", shape: "pulse", rate: 1.1, lo: 0.4 })
    .act("point", 48, { face: SIGN, expr: "smile", shape: "jab", rate: 1.0, lo: 0.4 }),
  actor("rina", RN, { scale: 0.74, face: PT, expr: "nervous" })
    .act("toFace", 45, { face: PT, expr: "nervous", shape: "pulse", rate: 1.2, lo: 0.5 })
    .act("point", 36, { face: SIGN, expr: "smile", shape: "jab", rate: 0.9, lo: 0.5 }),
];
// 14 (81 f): he listens to the wind: a hand cupped at the ear, then leans on his cane, smiling
const S14 = [actor("taniPak", PT, { scale: 0.78, face: [-9.3, -26], expr: "smile_closed" })
  .act("toFace", 50, { face: [-9.3, -26], expr: "smile_closed", shape: "pulse", rate: 1.0, lo: 0.5, nod: true })
  .act("lean", 31, { face: [-9.3, -26], item: "cane", expr: "smile", shape: "pulse", rate: 0.8, lo: 0.7 })];

// ------------------------------------------------------------------ room B (Pak Tani's house, night): he sits on the bamboo bench under the west window
const BENCH: XZ = [20.35, -4.6], WIN_B: XZ = [19.0, -4.9];
const tani = () => actor("taniPak", BENCH, { seated: 0.45, scale: 0.78, face: WIN_B, expr: "smile_closed" });
// 16 (70 f): a mug of tea, then a hand to his ear
const S16 = [tani().act("hold", 35, { item: "mug", face: WIN_B, expr: "smile_closed", shape: "pulse", rate: 1.2, lo: 0.6 }).act("toFace", 35, { face: WIN_B, expr: "neutral", shape: "outback" })];
// 17 (121 f): he points at the window ("the pitch tells the wind"), listens with a hand at his ear, sips his tea, satisfied
const S17 = [tani().act("point", 30, { face: WIN_B, expr: "smile", shape: "jab", rate: 1.0, lo: 0.4 })
  .act("toFace", 60, { face: WIN_B, expr: "neutral", shape: "pulse", rate: 0.9, lo: 0.6, nod: true })
  .act("hold", 31, { item: "mug", face: WIN_B, expr: "smile", shape: "pulse", rate: 1.2, lo: 0.6 })];

// ------------------------------------------------------------------ the drying yard (day): rice on mats
// 18 (102 f): Bu Sri rakes the gabah along the west edge of the mats; Paman carries a sack along the east side
const S18 = [
  actor("sri", [12.9, -3.3], { scale: 0.76, face: [14.2, -3.1], expr: "smile_closed" })
    .act("swing", 30, { item: "broom", face: [14.2, -3.1], expr: "smile_closed", rate: 1.6 })
    .walk([12.9, -1.8], { dur: 56, carry: "broom", expr: "smile_closed" })
    .act("swing", 16, { item: "broom", face: [14.2, -1.6], expr: "smile_closed", rate: 1.6 }),
  actor("paman", [18.3, -7.4], { scale: 0.82, dir: [0, 1], expr: "smile" }).walk([18.0, -3.7], { dur: 102, carry: "box", expr: "smile" }),
];

// ------------------------------------------------------------------ the shed (golden hour, wind): everybody ties the roof down
// ropes: x 1.8 / 3.3 / 4.8, anchored at z 11.4 behind the shed; the pullers lean back on the south side (z 12.3). The ropes go taut at global frame 1590 = local 71.
const P_PAMAN: XZ = [1.8, 12.3], P_SRI: XZ = [3.3, 12.3], P_TANI: XZ = [5.2, 12.3], P_RINA: XZ = [4.35, 12.3];
const HAUL = (x: number) => ({ face: [x, 9.5] as XZ, expr: "stern" as const, shape: "cycle" as const, rate: 1.7 });
const TIE = (x: number) => ({ face: [x, 11.2] as XZ, expr: "squint" as const, shape: "pulse" as const, rate: 1.4, lo: 0.2 });
const LOOK: XZ = [-6, 2];
const S20 = [
  actor("paman", [0.0, 13.6], { scale: 0.82, dir: [1, -0.4], expr: "stern" })
    .walk(P_PAMAN, { dur: 36, expr: "stern" }).act("reach", 35, HAUL(1.8)).act("reach", 30, TIE(1.8)).act("point", 14, { face: LOOK, expr: "shock", shape: "jab" }).act("handsUp", 47, { face: "cam", expr: "relief_open", hops: 1, hopH: 0.1 }),
  actor("sri", [4.0, 14.3], { scale: 0.76, dir: [-0.4, -1], expr: "stern" })
    .walk(P_SRI, { dur: 40, expr: "stern" }).act("reach", 31, HAUL(3.3)).act("reach", 30, TIE(3.3)).act("point", 14, { face: LOOK, expr: "shock", shape: "jab" }).act("handsUp", 47, { face: P_PAMAN, expr: "relief_open", hops: 1, hopH: 0.1 }),
  actor("taniPak", [6.9, 13.5], { scale: 0.78, dir: [-1, -0.7], expr: "stern" })
    .walk(P_TANI, { dur: 42, expr: "stern" }).act("reach", 29, HAUL(4.8)).act("reach", 30, TIE(4.8)).act("point", 14, { face: LOOK, expr: "shock", shape: "jab" }).act("handsUp", 47, { face: P_RINA, expr: "relief", hops: 1, hopH: 0.08 }),
  actor("rina", [6.8, 14.4], { scale: 0.74, dir: [-1, -0.8], expr: "stern" })
    .run(P_RINA, { dur: 37, expr: "stern" }).act("reach", 34, HAUL(4.5)).act("reach", 30, TIE(4.5)).act("point", 14, { face: LOOK, expr: "shock", shape: "jab" }).act("handsUp", 47, { face: P_TANI, expr: "laugh", hops: 2, hopH: 0.12 }),
];

/** scene = the tracks every shot of that scene plays; here every framing is its own scene, keyed by the shot id */
export const SCENES: Record<string, Track[]> = {
  "1": S1, "2": [], "3": S3, "4": S4, "5": S5, "6": [], "7": S7, "8": S8, "9": S9, "10": S10, "11": [], "12": [], "13": S13, "14": S14, "15": [], "16": S16, "17": S17, "18": S18, "19": [], "20": S20,
};
export const sceneOfShot = (s: { id: number }) => String(s.id);
/** names used by cast.ts (WHO) */
export const ROLES = ["rina", "taniPak", "paman", "sri"] as const;
/** the shot-local frame where the blanket swaps from lying low to pulled up (shot 4) */
export const BLANKET_UP = 30;
