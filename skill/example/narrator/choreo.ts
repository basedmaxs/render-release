// CHOREOGRAPHY of the "narrator" scaffold: what Ana and Ben DO in every shot (character.ts CharSpec, docs/staging.md).
// Pure data (no THREE calls except the held props of outfits.ts): `node motion.mjs .` loads this file and checks that nobody is frozen.
// Frames are SHOT-LOCAL (0 = first frame of the shot). Positions are ground metres [x, y, z] of the world in build.ts (the path runs along z at x = 0, the camera looks toward -z).
// `poses[].at` is the frame a gesture FINISHES (beat(wordFrame) = 4 frames before its word); `faces[].word` is the stressed word's frame.
// A figure that goes somewhere WALKS there (`walk`); one that stays turns toward what the words name (`look`), never toward the lens.
import { beat } from "./timeline";
import type { CharSpec } from "./character";
import { ANA, BEN, mug } from "./outfits";

export const ROLES = ["ana", "ben"] as const;

// ------------------------------------------------------------------ 1  (150 f): the two walk toward the lens along the path (z grows toward the camera)
export const ARRIVE: CharSpec[] = [
  { id: "ben", ...BEN, position: [-0.8, 0, -7], walk: { from: [-0.8, -7], to: [-0.8, 1.6], start: 0, end: 140 }, facing: 0, startFace: "smile",
    poses: [{ at: 60, value: "point" }, { at: 100, value: "idle" }], faces: [{ word: 66, face: "happy" }] },
  { id: "ana", ...ANA, position: [0.9, 0, -8], walk: { from: [0.9, -8], to: [0.9, 1.1], start: 0, end: 145 }, facing: 0, startFace: "smile",
    poses: [{ at: 50, value: "shrug" }, { at: 100, value: "idle" }], faces: [{ word: 52, face: "confused" }, { word: 104, face: "starstruck" }] },
];

// ------------------------------------------------------------------ 2  (150 f): they stand and talk, turned toward each other
const BEN2: [number, number] = [-0.45, 0.5], ANA2: [number, number] = [0.5, 0.2];
export const TALK: CharSpec[] = [
  { id: "ben", ...BEN, position: [BEN2[0], 0, BEN2[1]], look: ANA2, startFace: "smile", hold: [mug()],
    poses: [{ at: beat(30), value: "explain" }, { at: beat(75), value: "point" }, { at: beat(120), value: "offer" }],
    faces: [{ word: 30, face: "smile" }, { word: 75, face: "smug" }, { word: 120, face: "happy" }] },
  { id: "ana", ...ANA, position: [ANA2[0], 0, ANA2[1]], look: BEN2, startFace: "confused",
    poses: [{ at: beat(45), value: "offer" }, { at: beat(90), value: "think" }, { at: beat(140), value: "shrug" }],
    faces: [{ word: 45, face: "confused" }, { word: 90, face: "thinking" }, { word: 140, face: "starstruck" }] },
];

/** scene key -> characters (tools/motion.mjs and cast.ts both read this) */
export const SCENES: Record<string, CharSpec[]> = { arrive: ARRIVE, talk: TALK };
/** which scene a shot plays */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
