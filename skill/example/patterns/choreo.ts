// CHOREOGRAPHY TEMPLATE (setup.sh copies this to work/choreo.template.ts; copy it to src/choreo.ts and adapt). A small working example: example/narrator/choreo.ts.
// What every character DOES, frame by frame (engine/character.ts CharSpec, docs/staging.md). Pure data: `node motion.mjs .` loads this file and checks that nobody is frozen.
// Frames are SHOT-LOCAL (0 = first frame of the shot). Positions are ground metres [x, y, z] of the world in build.ts.
// `poses[].at` = the frame a gesture FINISHES: beat(wordFrame) = 4 frames before its word (`python3 acts.py` writes work/acts.md: the verbs of the narration and the pose that draws each).
// Rules: every visible figure acts in the whole shot (a new pose or face about every 1.2-2 s); gaze (`look`) on the thing or the person, never on the lens; a figure that goes somewhere WALKS there.
import { beat } from "./timeline";
import type { CharSpec } from "./character";

const DOOR: [number, number] = [0, 6], DESK: [number, number] = [2, 1], FRIEND: [number, number] = [3, 3];
/** one scene per shot: ShotDef.scene (story.ts) names it. `who` = a name of engine/wardrobe.ts, `wear` = what changes for this story */
export const SCENE_A: CharSpec[] = [
  { id: "ana", who: "woman", wear: { body: "#e0603a" }, position: [0, 0, 6], walk: { from: DOOR, to: FRIEND, start: 0, end: 60 }, facing: 0, startFace: "smile",
    poses: [{ at: beat(66), value: "offer" }, { at: beat(100), value: "shrug" }], faces: [{ word: 66, face: "happy" }, { word: 100, face: "confused" }] },
  { id: "ben", who: "adult", position: [FRIEND[0], 0, FRIEND[1]], look: DOOR, startFace: "neutral",
    poses: [{ at: beat(30), value: "armsUp" }, { at: beat(70), value: "offer" }, { at: beat(105), value: "point" }], faces: [{ word: 30, face: "shocked" }, { word: 70, face: "thinking" }, { word: 105, face: "smug" }] },
];
export const SCENES: Record<string, CharSpec[]> = { a: SCENE_A };
/** which scene a shot plays (tools/motion.mjs and cast.ts both call this); add a `scene` field to ShotDef in story.ts */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
/** the names of the cast table */
export const ROLES = ["ana", "ben"] as const;
