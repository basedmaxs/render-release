// CHOREOGRAPHY of "Tegar dan kebun stroberi": what Tegar, Pak Kebun and the neighbour DO in every leg (leg-local frames, the place's own metres).
// Nobody talks (the story is a voice-over): the acts carry the story (run, push), the faces and poses carry the feeling.
import type { CharSpec } from "./character";
import { TEGAR, PAK, TETANGGA } from "./outfits";

export const ROLES = ["tegar", "pak", "tetangga"] as const;

// ---------------------------------------------------------------- 1 slope (250 f): night, fog. Tegar runs down the lane toward the pump and shouts, then stops at the thermometer, shivering (-5 C).
export const SLOPE: CharSpec[] = [
  { id: "tegar", ...TEGAR, position: [-1.8, 0, -18], facing: 0, startFace: "panic",
    walk: { from: [-1.8, -18], to: [-1.8, -5.6], start: 6, end: 122 }, acts: [{ kind: "run", from: 6, to: 122 }],
    faces: [{ word: 44, face: "panic" }, { word: 126, face: "scared" }, { word: 196, face: "sad" }],
    poses: [{ at: 142, value: "cower" }] },
];

// ---------------------------------------------------------------- 2 pump (231 f): Pak walks past the tarp to the lever and pushes it; the sprinklers start; Tegar runs in
export const PUMP: CharSpec[] = [
  { id: "pak", ...PAK, position: [4.6, 0, -7.7], facing: -Math.PI / 2, startFace: "neutral",
    walk: { from: [4.6, -7.7], to: [-0.7, -7.7], start: 8, end: 88 },
    acts: [{ kind: "push", from: 96, to: 160 }],
    turns: [{ at: 184, facing: 1.2, dur: 14 }],
    faces: [{ word: 92, face: "determined" }, { word: 164, face: "smug" }], poses: [{ at: 200, value: "present" }] },
  { id: "tegar", ...TEGAR, position: [11.2, 0, -7.3], facing: -Math.PI / 2, startFace: "panic",
    walk: { from: [11.2, -7.3], to: [1.0, -7.3], start: 150, end: 208 }, acts: [{ kind: "run", from: 150, to: 208 }],
    turns: [{ at: 219, facing: -1.2, dur: 10 }],
    faces: [{ word: 154, face: "panic" }, { word: 212, face: "shocked" }], poses: [{ at: 228, value: "armsUp" }] },
];

// ---------------------------------------------------------------- 3 rows (284 f): the plants turn into ice statues; Tegar walks in, shocked, nearly cries; Pak stands calm behind him
export const ROWS: CharSpec[] = [
  { id: "tegar", ...TEGAR, position: [4.2, 0, -1.4], facing: -1.2, startFace: "shocked",
    walk: { from: [4.2, -1.4], to: [1.6, -1.4], start: 36, end: 100 }, look: [3.0, -3.0], turn: 1.0,
    faces: [{ word: 30, face: "shocked" }, { word: 108, face: "sad" }, { word: 138, face: "crying" }, { word: 220, face: "sad" }],
    poses: [{ at: 112, value: "cower" }, { at: 160, value: "facepalm" }, { at: 236, value: "lookDown" }] },
  { id: "pak", ...PAK, position: [-1.4, 0, -1.4], facing: 0.6, look: [1.6, -1.4], turn: 1.0, startFace: "neutral",
    nods: [60, 150, 230],
    faces: [{ word: 50, face: "neutral" }, { word: 112, face: "thinking" }, { word: 160, face: "neutral" }, { word: 214, face: "determined" }],
    poses: [{ at: 40, value: "handsOnHips" }, { at: 96, value: "think" }, { at: 146, value: "present" }, { at: 196, value: "idle" }, { at: 246, value: "handsOnHips" }] },
];

// ---------------------------------------------------------------- 4 sunrise (187 f): the ice melts, the garden is green; Tegar is amazed, Pak proud
export const SUNRISE: CharSpec[] = [
  { id: "tegar", ...TEGAR, position: [1.2, 0, -1.4], facing: 0, look: [3.0, -3.0], turn: 1.0, startFace: "sad",
    faces: [{ word: 28, face: "confused" }, { word: 66, face: "starstruck" }, { word: 120, face: "happy" }],
    poses: [{ at: 50, value: "lookUp" }, { at: 96, value: "celebrate" }, { at: 150, value: "present" }] },
  { id: "pak", ...PAK, position: [-1.6, 0, -1.4], facing: 0.5, look: [1.2, -1.4], turn: 1.0, startFace: "neutral",
    nods: [34, 58, 100, 128, 160],
    faces: [{ word: 14, face: "neutral" }, { word: 52, face: "smile" }, { word: 96, face: "proud" }, { word: 140, face: "smug" }, { word: 170, face: "happy" }],
    poses: [{ at: 20, value: "lookUp" }, { at: 46, value: "handsOnHips" }, { at: 72, value: "present" }, { at: 98, value: "point" }, { at: 122, value: "handsOnHips" }, { at: 146, value: "present" }, { at: 172, value: "celebrate" }] },
];

// ---------------------------------------------------------------- 5 dead field (143 f): the neighbour looks at his black plants
export const DEAD: CharSpec[] = [
  { id: "tetangga", ...TETANGGA, position: [0.6, 0, -1.4], facing: 0.3, look: [3.0, -3.0], turn: 1.0, startFace: "sad",
    nods: [20, 70],
    faces: [{ word: 12, face: "sad" }, { word: 62, face: "shocked" }, { word: 100, face: "crying" }], poses: [{ at: 28, value: "lookDown" }, { at: 66, value: "point" }, { at: 104, value: "facepalm" }, { at: 134, value: "cower" }] },
];

/** scene key -> characters (tools/motion.mjs and cast.ts both read this) */
export const SCENES: Record<string, CharSpec[]> = { slope: SLOPE, pump: PUMP, rows: ROWS, sunrise: SUNRISE, dead: DEAD, leaf: [] };
/** which scene a shot plays */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
