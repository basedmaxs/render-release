// CHOREOGRAPHY of the "semitake" scaffold: what Ana and Ben DO in every leg (character.ts CharSpec, docs/staging.md). A technical scaffold: replace everything for your story.
// Frames are LEG-LOCAL (0 = first frame of the leg); positions are ground metres in the place's OWN coordinates (the island offset is added by cast.ts / cardstage.ts).
// SEMI ONE TAKE (docs/camera.md "Semi one take"): characters ACT (acts: sweep, climb, drive, shoot ...) and the face need not be visible; when somebody TALKS (talk: [[from, to]])
// the camera goes to the FRONT of the speaker (story.ts: talkBeats) and `node motion.mjs .` checks it (FACETALK). `turns` turns a figure from its action to the lens.
import { beat } from "./timeline";
import type { CharSpec } from "./character";
import { ANA, BEN } from "./outfits";
import { broom, rifle } from "./actprops";

export const ROLES = ["ana", "ben"] as const;

// ------------------------------------------------------------------ yard (240 f): Ana sweeps in profile; Ben walks in; Ana turns to the lens and talks; then Ben
export const YARD: CharSpec[] = [
  { id: "ana", ...ANA, position: [0, 0, -2], facing: Math.PI / 2, turns: [{ at: 124, facing: 0.8, dur: 14 }], startFace: "smile", hold: [broom()],
    acts: [{ kind: "sweep", from: 0, to: 118 }],
    talk: [[134, 184]], poses: [{ at: beat(150), value: "explain" }, { at: beat(176), value: "point" }], faces: [{ word: 134, face: "happy" }, { word: 170, face: "smug" }] },
  { id: "ben", ...BEN, position: [6, 0, -12], walk: { from: [6, -12], to: [2.6, -2.2], start: 10, end: 100 }, facing: -0.8, startFace: "smile", nods: [150, 180],
    talk: [[208, 238]], poses: [{ at: beat(120), value: "think" }, { at: beat(216), value: "shrug" }], faces: [{ word: 120, face: "thinking" }, { word: 210, face: "confused" }] },
];

// ------------------------------------------------------------------ tower (240 f): Ana climbs the ladder (seen from behind), steps onto the platform, turns to the lens and talks
export const TOWER: CharSpec[] = [
  { id: "ana", ...ANA, position: [0, 0, 1.25], facing: Math.PI, startFace: "determined",
    acts: [{ kind: "climb", from: 0, to: 130, rise: 3.9 }],
    walk: { from: [0, 1.25], to: [0, 0.2], start: 132, end: 152 }, turns: [{ at: 166, facing: 0, dur: 14 }],
    talk: [[172, 226]], poses: [{ at: beat(160), value: "armsUp" }, { at: beat(190), value: "point" }, { at: beat(214), value: "present" }],
    faces: [{ word: 156, face: "happy" }, { word: 176, face: "proud" }, { word: 206, face: "smug" }] },
];

// ------------------------------------------------------------------ road (210 f): Ben drives a jeep past (the camera rides with him); Ana, by the road, aims and fires three times
/** where the driver sits in the jeep once it is turned to +x: (x, z) from the jeep's origin (engine/actprops.ts jeep) */
export const SEAT: [number, number] = [-0.15, 0.28];
export const ROAD: CharSpec[] = [
  { id: "ben", ...BEN, position: [-18 + SEAT[0], 0.12, SEAT[1]], walk: { from: [-18 + SEAT[0], SEAT[1]], to: [10 + SEAT[0], SEAT[1]], start: 0, end: 100 }, facing: Math.PI / 2, startFace: "determined",
    acts: [{ kind: "drive", from: 0, to: 210 }], faces: [{ word: 60, face: "smug" }, { word: 150, face: "happy" }] },
  { id: "ana", ...ANA, position: [4, 0, 5], facing: Math.PI, hold: [rifle()], nods: [40, 80], startFace: "determined",
    poses: [{ at: 30, value: "lookUp" }, { at: 78, value: "idle" }], faces: [{ word: 34, face: "thinking" }, { word: 104, face: "angry" }, { word: 180, face: "proud" }],
    acts: [{ kind: "shoot", from: 100, to: 200, shots: [120, 146, 172] }] },
];

/** scene key -> characters (tools/motion.mjs and cast.ts both read this) */
export const SCENES: Record<string, CharSpec[]> = { yard: YARD, tower: TOWER, road: ROAD };
/** which scene a shot plays */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
