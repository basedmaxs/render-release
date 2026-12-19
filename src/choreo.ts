// CHOREOGRAPHY of "Kendi Pak Harun": what everybody DOES in each leg. Frames are LEG-LOCAL (0 = first frame of the leg); positions are ground metres of the place's OWN coordinates
// (the island offset is added by cast.ts). Pak Harun works (carry, tie, pull), the two young fishermen laugh, whisper and gape; the narration is the voice, so nobody talks on screen.
import { beat } from "./timeline";
import type { CharSpec } from "./character";
import { HARUN, RUDI, JOKO, SITI } from "./outfits";
import { ropeCoil, purse, bucketOcto, notes } from "./propsx";

export const ROLES = ["harun", "rudi", "joko", "siti"] as const;

// ------------------------------------------------------------------ A: dermaga, hari pertama (230 f = f0-f229): tawa; Pak Harun membawa tali, berlutut dan mengikat kendi
export const DERMAGA_A: CharSpec[] = [
  { id: "harun", ...HARUN, position: [-1.0, 0, -3.4], facing: 0, startFace: "smile", hold: [ropeCoil()],
    walk: { from: [-1.0, -3.4], to: [0.2, 0.55], start: 0, end: 74 }, turns: [{ at: 80, facing: Math.PI, dur: 12 }],
    acts: [{ kind: "carry", from: 0, to: 70 }, { kind: "dig", from: 82, to: 224, power: 0.7, rate: 1.1 }],
    faces: [{ word: 84, face: "determined" }, { word: 160, face: "smile" }] },
  { id: "rudi", ...RUDI, position: [2.2, 0, 1.5], look: [0.2, 0.5], startFace: "happy", nods: [30, 52, 72],
    poses: [{ at: beat(8), value: "celebrate" }, { at: beat(34), value: "clap" }, { at: beat(64), value: "point" }, { at: beat(118), value: "explain" }, { at: beat(190), value: "shrug" }],
    faces: [{ word: 6, face: "happy" }, { word: 110, face: "smug" }, { word: 196, face: "smile" }] },
  { id: "joko", ...JOKO, position: [3.5, 0, 1.65], look: [0.2, 0.5], startFace: "happy", nods: [100, 150],
    poses: [{ at: beat(14), value: "clap" }, { at: beat(40), value: "celebrate" }, { at: beat(86), value: "shrug" }, { at: beat(132), value: "lookDown" }, { at: beat(196), value: "think" }],
    faces: [{ word: 10, face: "happy" }, { word: 82, face: "sad" }, { word: 132, face: "sad" }] },
];

// ------------------------------------------------------------------ B: dek perahu (160 f = f230-f389): tidak ada kail, tidak ada jaring, tidak ada umpan; kendi kosong
export const PERAHU: CharSpec[] = [
  { id: "harun", ...HARUN, position: [3.3, 0.55, 0.35], look: [2.45, 0.1], startFace: "neutral",
    walk: { from: [3.3, 0.35], to: [0.45, 0.35], start: 0, end: 36 },
    poses: [{ at: beat(12), value: "point" }, { at: beat(44), value: "shrug" }, { at: beat(70), value: "present" }, { at: beat(118), value: "holdUp" }, { at: beat(140), value: "point" }],
    faces: [{ word: 40, face: "smile" }, { word: 120, face: "thinking" }, { word: 150, face: "smile" }] },
];

// ------------------------------------------------------------------ C: warung kopi (105 f = f390-f494): berbisik, dompet kosong
export const WARUNG: CharSpec[] = [
  { id: "rudi", ...RUDI, position: [-0.9, 0, 0.5], look: [0.9, 0.5], startFace: "happy", nods: [24, 44, 70],
    poses: [{ at: beat(30), value: "clap" }, { at: beat(60), value: "celebrate" }, { at: beat(90), value: "think" }],
    faces: [{ word: 20, face: "happy" }, { word: 70, face: "smug" }] },
  { id: "joko", ...JOKO, position: [0.9, 0, 0.5], look: [-0.9, 0.5], startFace: "smug", hold: [purse()],
    poses: [{ at: beat(10), value: "explain" }, { at: beat(36), value: "point" }, { at: beat(56), value: "water" }, { at: beat(92), value: "shrug" }],
    faces: [{ word: 12, face: "smug" }, { word: 56, face: "confused" }] },
];

// ------------------------------------------------------------------ D: laut lepas (120 f = f495-f614): Pak Harun membuang kendi satu per satu (the jars themselves are drawn by world.ts, gurita.ts timing)
export const LAUT: CharSpec[] = [
  { id: "harun", ...HARUN, position: [-0.6, 0.55, 0.3], facing: -Math.PI / 2, startFace: "determined",
    acts: [{ kind: "carry", from: 0, to: 40 }, { kind: "throw", from: 40, to: 112, shots: [53, 71, 89, 105] }],
    faces: [{ word: 60, face: "determined" }] },
];

// ------------------------------------------------------------------ A2: dermaga, keesokan paginya (330 f = f615-f944): tawa berhenti, Pak Harun menarik tali, gurita keluar dari kendi
export const DERMAGA_B: CharSpec[] = [
  { id: "harun", ...HARUN, position: [1.2, 0, 0.35], facing: Math.PI, startFace: "smile", hold: [ropeCoil()],
    poses: [{ at: beat(30), value: "handsOnHips" }, { at: beat(70), value: "present" }],
    acts: [{ kind: "push", from: 84, to: 326, power: 0.85, rate: 0.8 }],
    faces: [{ word: 20, face: "smile" }, { word: 100, face: "determined" }, { word: 230, face: "proud" }] },
  { id: "rudi", ...RUDI, position: [-3.0, 0, 1.5], look: [1.2, 0.4], startFace: "happy", nods: [8],
    poses: [{ at: beat(12), value: "clap" }, { at: beat(48), value: "armsUp" }, { at: beat(110), value: "point" }, { at: beat(150), value: "holdUp" }, { at: beat(188), value: "cower" }, { at: beat(222), value: "jump" }, { at: beat(262), value: "celebrate" }, { at: beat(300), value: "clap" }],
    faces: [{ word: 10, face: "happy" }, { word: 44, face: "shocked" }, { word: 150, face: "scared" }, { word: 214, face: "starstruck" }] },
  { id: "joko", ...JOKO, position: [-1.45, 0, 1.7], look: [1.2, 0.4], startFace: "happy", nods: [10],
    poses: [{ at: beat(14), value: "clap" }, { at: beat(52), value: "cower" }, { at: beat(100), value: "shrug" }, { at: beat(140), value: "holdUp" }, { at: beat(176), value: "think" }, { at: beat(206), value: "cower" }, { at: beat(232), value: "armsUp" }, { at: beat(290), value: "clap" }],
    faces: [{ word: 12, face: "happy" }, { word: 50, face: "shocked" }, { word: 236, face: "starstruck" }] },
];

// ------------------------------------------------------------------ G: pasar ikan (135 f = f1645-f1779): Pak Harun membawa ember gurita, Bu Siti menyodorkan uang
export const PASAR: CharSpec[] = [
  { id: "harun", ...HARUN, position: [-3.6, 0, 1.5], startFace: "proud", hold: [bucketOcto()], look: [-0.1, 0.6],
    walk: { from: [-3.6, 1.5], to: [-0.4, 1.35], start: 6, end: 62 }, acts: [{ kind: "carry", from: 6, to: 66 }],
    poses: [{ at: beat(88), value: "present" }], faces: [{ word: 70, face: "proud" }] },
  { id: "siti", ...SITI, position: [1.2, 0, -0.55], look: [-0.4, 1.3], startFace: "smile", hold: [notes()], nods: [30],
    poses: [{ at: beat(14), value: "clap" }, { at: beat(64), value: "offer" }, { at: beat(106), value: "celebrate" }],
    faces: [{ word: 14, face: "starstruck" }, { word: 66, face: "happy" }, { word: 110, face: "proud" }] },
];

/** scene key -> characters (motion.mjs and cast.ts both read this); the two underwater places have nobody on the screen but the octopus */
export const SCENES: Record<string, CharSpec[]> = { dermagaA: DERMAGA_A, perahu: PERAHU, warung: WARUNG, laut: LAUT, dermagaB: DERMAGA_B, dasar: [], karang: [], pasar: PASAR };
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
