// CHOREOGRAPHY of "Bisul Akar Kedelai": what Bu Sari and the extension officer (petugas) DO, frame by frame (engine/action.ts).
// Pure data (no THREE): `node motion.mjs .` loads this file to check that nobody stands still.
// Frames are SHOT-LOCAL. Ground positions [x, z] metres in world A (ladang + pematang; bund top y = 0.28 at z 5.0-6.4).
// Shots 2, 5 and 7 are place shots (teras gubuk, irisan tanah) with nobody in them.
import { actor, Track, XZ } from "./action";

export const SARI_AT: XZ = [0, 5.65], PET_AT: XZ = [-1.45, 5.62];
const PLANT: XZ = [0.55, 4.75], HELD1: XZ = [0.3, 5.15], HELD2: XZ = [-0.78, 5.4], FIELD: XZ = [0.6, 2.0];
const SEAT_SARI = 0.17, SEAT_PET = 0.32;   // metres above the bund top (card base is the floor)

// ---- shot 1 (0-368): Bu Sari drops onto the bund hugging the plant, then yanks it out (f170)
export const S1: Track[] = [
  actor("sari", SARI_AT, { scale: 0.85, face: PLANT, expr: "nervous", dir: [0, -1] })
    .act("handsUp", 10, { face: PLANT, expr: "shock" })
    .sit(SEAT_SARI, { dur: 12, face: PLANT, expr: "shock" })
    .act("reach", 56, { face: PLANT, expr: "nervous", shape: "pulse", rate: 3.2 })            // trembling hug
    .act("reach", 28, { face: PLANT, expr: "nervous", shape: "pulse", rate: 2.6 })
    .act("reach", 64, { face: PLANT, expr: "shock", shape: "pulse", rate: 2.0 })
    .act("reach", 32, { face: HELD1, expr: "shock", shape: "jab", rate: 2.4 })                          // the yank (f170)
    .act("reach", 108, { face: HELD1, expr: "dazed", shape: "pulse", rate: 1.3 })                      // holds the roots
    .act("handsUp", 30, { face: "cam", expr: "shock" })                                      // close-up: tears
    .act("shrug", 28, { face: HELD1, expr: "nervous", rate: 1.8 }),
];

// ---- shot 3 (118): the exam fee worry, the field behind her
export const S3: Track[] = [
  actor("sari", SARI_AT, { scale: 0.85, seated: SEAT_SARI, face: "cam", expr: "nervous" })
    .act("handsUp", 40, { face: "cam", expr: "nervous", rate: 2.2 })
    .act("reach", 40, { face: FIELD, expr: "nervous", shape: "outback" })
    .act("shrug", 38, { face: FIELD, expr: "dazed", rate: 1.6 }),
];

// ---- shot 4 (469): the officer walks up, splits the nodule, smiles, explains
export const S4: Track[] = [
  actor("sari", SARI_AT, { scale: 0.85, seated: SEAT_SARI, face: HELD1, expr: "nervous" })
    .act("shrug", 30, { face: PET_AT, expr: "nervous", rate: 1.8 })
    .act("reach", 70, { face: PET_AT, expr: "nervous", shape: "pulse", rate: 1.8 })
    .act("reach", 46, { face: PET_AT, expr: "dazed", shape: "pulse", rate: 2.2 })                      // hands the plant over
    .act("shrug", 114, { face: PET_AT, expr: "shock", rate: 1.4 })
    .act("handsUp", 70, { face: PET_AT, expr: "relief", rate: 2.0 })
    .act("toFace", 76, { face: PET_AT, expr: "relief_open", shape: "pulse", rate: 1.6 })
    .act("clap", 63, { face: PET_AT, expr: "laugh" }),
  actor("pet", [-5.6, 5.62], { scale: 0.92, dir: [1, 0], expr: "neutral" })
    .walk(PET_AT, { carry: "paper", dur: 141, expr: "neutral" })
    .sit(SEAT_PET, { dur: 10, face: HELD2, expr: "neutral" })
    .act("reach", 40, { face: HELD2, expr: "squint", shape: "outback" })                     // takes the plant
    .act("point", 70, { face: HELD2, expr: "squint", shape: "jab", rate: 1.6 })              // the fingernail
    .act("toFace", 60, { face: "cam", expr: "relief", shape: "pulse", rate: 1.6 })
    .act("shrug", 86, { face: SARI_AT, expr: "relief_open", rate: 1.5 })
    .act("handsUp", 62, { face: SARI_AT, expr: "grin", rate: 1.8 }),
];

// ---- shot 6 (105): Bu Sari nearly faints at the memory
export const S6: Track[] = [
  actor("sari", SARI_AT, { scale: 0.85, seated: SEAT_SARI, face: "cam", expr: "dazed" })
    .act("toFace", 30, { face: "cam", expr: "dazed" })
    .act("reach", 36, { face: HELD3(), expr: "shock", shape: "outback" })
    .act("shrug", 39, { face: HELD3(), expr: "relief", rate: 1.6 }),
];
function HELD3(): XZ { return [0.2, 5.2]; }

// ---- shot 8 (67): relief and joy, golden light
export const S8: Track[] = [
  actor("sari", SARI_AT, { scale: 0.85, face: [1.5, 9.0], expr: "laugh" })
    .act("handsUp", 67, { face: [1.5, 9.0], hops: 2, hopH: 0.1, expr: "laugh", rate: 2.4 }),
  actor("pet", PET_AT, { scale: 0.92, face: SARI_AT, expr: "laugh" })
    .act("clap", 67, { face: SARI_AT, expr: "laugh" }),
];

/** which tracks a shot plays: s2, s5 and s7 are place shots without people */
export const SCENES: Record<string, Track[]> = { s1: S1, s2: [], s3: S3, s4: S4, s5: [], s6: S6, s7: [], s8: S8 };
export const sceneOfShot = (s: { scene: string }) => s.scene;
export const ROLES = ["sari", "pet"] as const;
