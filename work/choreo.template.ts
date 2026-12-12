// CHOREOGRAPHY TEMPLATE (setup.sh copies this to work/choreo.template.ts; copy it to src/choreo.ts and adapt). Finished examples: example/kereta/choreo.ts and the other examples.
// What every character DOES, frame by frame (engine/action.ts, docs/staging.md section 6). Pure data and pure functions (no THREE): `node motion.mjs .` loads this file
// and checks that nobody stands still. Frames are SHOT-LOCAL (0 = first frame of the shot). Positions are ground metres [x, z] of the world in build.ts.
// A beat starts where the previous one ends; `at: frame` lands one on a narration word (`python3 acts.py` writes work/acts.md: the verbs of the narration and the beat that draws each).
// Rules: every visible figure has beats for the whole shot; at least 2 beats per shot (anticipation, peak, follow-through); gaze (`face`) on the thing or the person, never on the lens;
// one object touched per shot (item, reach, point, type, swing); a figure that goes somewhere WALKS there.
import { actor, Track, XZ } from "./action";

const DOOR: XZ = [0, 6], DESK: XZ = [2, 1], FRIEND: XZ = [3, 3];
/** one scene per shot: ShotDef.scene (story.ts) names it */
export const SCENE_A: Track[] = [
  actor("ana", DOOR, { scale: 0.85, dir: [0, -1], expr: "smile" })
    .walk(FRIEND, { carry: "paper", speed: 1.3 })                                        // comes in with the paper
    .act("reach", 36, { item: "paper", face: FRIEND, expr: "grin", shape: "outback" })    // hands it over
    .act("shrug", 30, { face: FRIEND, expr: "smile", rate: 1.8 }),                        // "what now?"
  actor("ben", FRIEND, { scale: 0.8, face: DOOR, expr: "neutral" })
    .act("handsUp", 30, { face: DOOR, expr: "shock", rate: 2.2 })                         // startled
    .act("reach", 36, { item: "paper", face: DOOR, expr: "nervous", shape: "outback" })   // takes the paper
    .act("point", 40, { face: DESK, expr: "squint", shape: "jab", rate: 1.7 }),           // "look at the screen"
];
export const SCENES: Record<string, Track[]> = { a: SCENE_A };
/** which scene a shot plays (tools/motion.mjs and cast.ts both call this); add a `scene` field to ShotDef in story.ts */
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
/** the outfit of each name in the cast table (cast.ts maps names to outfits) */
export const ROLES = ["ana", "ben"] as const;
