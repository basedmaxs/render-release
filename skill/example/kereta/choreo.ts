// CHOREOGRAPHY of the "kereta" example: what Ana and Ben DO in every shot (character.ts CharSpec, docs/staging.md).
// Pure data (no THREE calls except the held props of outfits.ts): `node motion.mjs .` loads this file and checks that nobody is frozen.
// Frames are SHOT-LOCAL (0 = first frame of the shot). Positions are ground metres [x, y, z] of the world in build.ts (the track runs along x at z = 0, the dirt path the
// friends walk on is at z = 4). `poses[].at` is the frame a gesture FINISHES (beat(wordFrame) = 4 frames before its word); `faces[].word` is the stressed word's frame.
// A figure that goes somewhere WALKS there (`walk`); one that stays turns toward what the words name (`look`), never toward the lens.
import { beat } from "./timeline";
import type { CharSpec } from "./character";
import { ANA, BEN, mug, coal } from "./outfits";

const TOWER: [number, number] = [55, -17];
export const ROLES = ["ana", "ben"] as const;

// ------------------------------------------------------------------ 1  "Kereta uap itu sebenarnya peminum berat." (169 f): the train rolls in, Ben walks beside it with a mug
export const ROLLS_IN: CharSpec[] = [
  { id: "ben", ...BEN, position: [-9, 0, 4.4], walk: { from: [-9, 4.4], to: [-1, 4.4], start: 0, end: 160 }, facing: Math.PI / 2, startFace: "smile", hold: [mug()],
    poses: [{ at: beat(84), value: "point" }, { at: 118, value: "idle" }], faces: [{ word: 84, face: "happy" }] },                       // "peminum berat": shows it off
  { id: "ana", ...ANA, position: [-13, 0, 4.7], walk: { from: [-13, 4.7], to: [-3, 4.7], start: 0, end: 165 }, facing: Math.PI / 2, startFace: "smile",
    poses: [{ at: beat(70), value: "shrug" }, { at: 110, value: "idle" }], faces: [{ word: 70, face: "confused" }, { word: 120, face: "starstruck" }] },   // hurries after him: "ratusan liter?"
];

// ------------------------------------------------------------------ 2  "Makanya di ujung peron ada menara air. Ana bertanya ..." (177 f)
const BEN2: [number, number] = [41.6, 4.2], ANA2: [number, number] = [40.0, 4.6];
export const WATER_TOWER: CharSpec[] = [
  { id: "ben", ...BEN, position: [BEN2[0], 0, 1.0], walk: { from: [BEN2[0] - 0.6, 1.0], to: BEN2, start: 0, end: 56 }, look: TOWER, startFace: "happy", hold: [mug()],   // steps up from the track, toward the lens
    poses: [{ at: 70, value: "point" }, { at: beat(100), value: "explain" }, { at: beat(128), value: "offer" }, { at: beat(172), value: "shrug" }],
    faces: [{ word: 90, face: "smile" }, { word: 130, face: "smug" }, { word: 170, face: "thinking" }] },
  { id: "ana", ...ANA, position: [ANA2[0], 0, 1.4], walk: { from: [ANA2[0] - 0.6, 1.4], to: ANA2, start: 0, end: 60 }, look: TOWER, startFace: "smile",
    poses: [{ at: 74, value: "offer" }, { at: beat(100), value: "offer" }, { at: beat(118), value: "think" }, { at: beat(150), value: "explain" }, { at: beat(176), value: "shrug" }],
    faces: [{ word: 30, face: "starstruck" }, { word: 90, face: "smile" }, { word: 120, face: "confused" }] },
];

// ------------------------------------------------------------------ 3  "Ternyata, api cuma memanaskan. Yang mendorong roda itu uap ..." (131 f)
const BEN3: [number, number] = [17.5, 3.7], ANA3: [number, number] = [20.3, 3.7], FIREBOX: [number, number] = [17.0, 0], WHEELS: [number, number] = [22.5, 0];
export const FIRE_AND_STEAM: CharSpec[] = [
  { id: "ben", ...BEN, position: [BEN3[0], 0, BEN3[1]], look: FIREBOX, startFace: "happy", hold: [coal()],
    poses: [{ at: beat(30), value: "offer" }, { at: beat(55), value: "explain" }, { at: beat(97), value: "point" }, { at: beat(131), value: "explain" }],
    faces: [{ word: 56, face: "smile" }, { word: 98, face: "smug" }] },
  { id: "ana", ...ANA, position: [ANA3[0], 0, 1.2], walk: { from: [ANA3[0], 1.2], to: ANA3, start: 24, end: 96 }, look: BEN3, startFace: "confused",   // steps up toward the lens
    poses: [{ at: 104, value: "shrug" }, { at: 116, value: "armsUp" }, { at: beat(131), value: "shrug" }],
    faces: [{ word: 46, face: "confused" }, { word: 86, face: "starstruck" }, { word: 125, face: "smile" }] },
];

// ------------------------------------------------------------------ 4  "Satu kilo batu bara hanya sanggup menguapkan sekitar enam kilo air. Jadi airnya habis duluan." (146 f)
const BEN4: [number, number] = [18.0, 3.8], ANA4: [number, number] = [19.6, 3.9], TENDER: [number, number] = [19.5, 0];
export const COAL_AND_WATER: CharSpec[] = [
  { id: "ben", ...BEN, position: [BEN4[0], 0, BEN4[1]], look: ANA4, startFace: "happy", hold: [coal()],
    poses: [{ at: beat(34), value: "offer" }, { at: beat(70), value: "explain" }, { at: beat(110), value: "point" }, { at: beat(146), value: "shrug" }],
    faces: [{ word: 70, face: "smile" }, { word: 112, face: "smug" }, { word: 140, face: "annoyed" }] },
  { id: "ana", ...ANA, position: [ANA4[0], 0, ANA4[1]], look: BEN4, startFace: "smile", hold: [mug()],
    poses: [{ at: beat(30), value: "offer" }, { at: beat(60), value: "offer" }, { at: beat(90), value: "offer" }, { at: beat(146), value: "armsUp" }],
    faces: [{ word: 60, face: "starstruck" }, { word: 92, face: "starstruck" }, { word: 118, face: "shocked" }] },
];

// ------------------------------------------------------------------ 5  "Dan kalau menaranya kosong, keretanya berhenti." (93 f, golden hour)
const BEN5: [number, number] = [35.0, 3.9], ANA5: [number, number] = [33.4, 4.0], LOCO5: [number, number] = [38, 0];
export const STOPS: CharSpec[] = [
  { id: "ben", ...BEN, position: [BEN5[0], 0, 1.6], walk: { from: [BEN5[0], 1.6], to: BEN5, start: 22, end: 74 }, look: LOCO5, startFace: "smile",   // steps back from the rolling train, toward the lens
    poses: [{ at: 86, value: "think" }, { at: 92, value: "shrug" }], faces: [{ word: 40, face: "thinking" }, { word: 78, face: "smile" }] },
  { id: "ana", ...ANA, position: [ANA5[0], 0, 1.8], walk: { from: [ANA5[0], 1.8], to: ANA5, start: 26, end: 80 }, look: LOCO5, startFace: "starstruck",
    poses: [{ at: 88, value: "point" }, { at: 92, value: "armsUp" }], faces: [{ word: 38, face: "starstruck" }, { word: 66, face: "shocked" }, { word: 88, face: "scared" }] },
];

/** scene key -> characters (tools/motion.mjs and cast.ts both read this) */
export const SCENES: Record<string, CharSpec[]> = { "rolls-in": ROLLS_IN, "water-tower": WATER_TOWER, "fire-and-steam": FIRE_AND_STEAM, "coal-and-water": COAL_AND_WATER, "stops": STOPS };
/** which scene a shot plays */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
