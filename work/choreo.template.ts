// CHOREOGRAPHY of the interior example: what every character DOES, frame by frame (engine/action.ts, docs/staging.md section 6).
// Pure data + pure functions (no THREE): `node tools/motion.mjs .` loads this file to check that nobody stands still.
//
// Frames are SHOT-LOCAL (0 = first frame of the shot), so the same scene can be used by any shot layout. Positions are ground metres [x, z]
// in the room's own coordinates (house 5.4 x 4.4, office 8 x 5.5 shifted by OFFICE_X). Seat height 0.45 m = sofa / office chair.
// A beat starts where the previous one ended; `at:` lands it on a narration word. Walk and run durations come from the speed.
import { actor, Track, XZ } from "./action";

/** the office's x offset in the world (= OFFICE.ox in story.ts; only this file and story.ts have to agree) */
export const OFFICE_X = 40;
const O = (x: number, z: number): XZ => [OFFICE_X + x, z];

// ------------------------------------------------------------------ house, day: the kid wins, runs to mom, hands her the phone
const DOOR: XZ = [5.25, 3.4], SOFA: XZ = [1.55, 0.72], MOM_AT: XZ = [3.45, 3.0], KID_AT: XZ = [2.75, 2.55];
export const HOUSE_DAY: Track[] = [
  actor("mom", DOOR, { scale: 0.78, face: [1.55, 0.72], expr: "smile", dir: [-1, 0] })
    .walk(MOM_AT, { carry: "bag", speed: 1.15, expr: "smile" })               // comes in through the door with the shopping
    .act("lean", 8, { item: "bag", face: SOFA })                              // sets the bag down (a beat, the audit sees the pose change)
    .act(null, 30, { wave: true, face: SOFA, expr: "grin", rate: 2.8 })       // waves at the kid on the sofa: "I'm home"
    .act("shrug", 26, { face: SOFA, expr: "smile", shape: "pulse", rate: 1.4 }) // "what's going on?"
    .act("handsUp", 40, { face: KID_AT, hops: 1, hopH: 0.08, expr: "laugh" })   // he runs up with the phone: she cheers
    .act("clap", 46, { face: KID_AT, expr: "laugh" }),                        // and claps
  actor("kid", SOFA, { seated: 0.45, scale: 0.55, face: DOOR, expr: "grin" })
    .act("hold", 16, { item: "phone", face: DOOR, expr: "grin", shape: "static" })
    .act("handsUp", 34, { face: DOOR, hops: 2, hopH: 0.1, expr: "laugh", shape: "pulse", rate: 2.6 })   // jumps for joy on the sofa
    .rise({ face: DOOR })
    .run(KID_AT, { via: [[2.8, 1.4]], carry: "phone", expr: "laugh" })        // runs around the table to mom
    .act("reach", 44, { item: "phone", face: MOM_AT, expr: "grin" })          // holds the phone up to her
    .act("handsUp", 40, { face: MOM_AT, hops: 2, hopH: 0.1, expr: "laugh" }),
];

// ------------------------------------------------------------------ house, night: clean-up, mom sweeps, the kid hauls a box out
export const HOUSE_NIGHT: Track[] = [
  actor("mom", [4.2, 3.2], { scale: 0.78, dir: [-1, 0], expr: "smile_closed" })
    .act("swing", 46, { item: "broom", face: [3.4, 3.2], expr: "smile_closed", rate: 1.5 })
    .walk([2.6, 3.2], { carry: "broom", speed: 0.8, expr: "smile_closed" })
    .act("swing", 56, { item: "broom", face: [1.6, 3.2], expr: "smile_closed", rate: 1.7 })
    .act("point", 40, { face: [5.2, 3.5], expr: "smile", shape: "jab" }),     // "out through the door!"
  actor("kid", [0.8, 3.95], { scale: 0.55, dir: [1, 0], expr: "neutral" })
    .walk([4.6, 3.95], { carry: "box", speed: 1.5, expr: "neutral" })
    .walk([5.1, 3.5], { carry: "box", speed: 1.0, expr: "relief" })
    .act("reach", 40, { item: "box", face: [5.4, 3.4], expr: "relief" })
    .act("handsUp", 30, { face: "cam", hops: 1, hopH: 0.1, expr: "relief_open" }),
];

// ------------------------------------------------------------------ office, day: the boss brings a paper, the clerk reacts
const CLERK_AT: XZ = O(3.0, 1.55), SCREEN: XZ = O(2.45, 2.2), BOSS_STOP: XZ = O(3.95, 3.1);
export const OFFICE_DAY: Track[] = [
  actor("clerk", CLERK_AT, { seated: 0.45, scale: 0.78, face: O(3.0, 2.2), expr: "smile_closed" })
    .act("type", 92, { face: O(3.0, 2.2), expr: "smile_closed", rate: 3.4 })                  // typing until the boss arrives
    .act("handsUp", 30, { face: BOSS_STOP, expr: "shock", rate: 2.4 })                         // startled
    .act("reach", 28, { item: "paper", face: BOSS_STOP, expr: "nervous" })                    // takes the paper
    .act("shrug", 40, { face: BOSS_STOP, expr: "nervous", rate: 1.6 }),                       // "what is wrong with it?"
  actor("boss", O(1.2, 5.3), { scale: 0.8, dir: [0.7, -0.7], expr: "neutral" })
    .walk(BOSS_STOP, { carry: "paper", speed: 1.35, expr: "stern", via: [O(1.2, 4.0)] })       // comes in through the door with the paper
    .act("reach", 30, { item: "paper", face: CLERK_AT, expr: "stern" })                        // hands it over
    .act("point", 28, { face: SCREEN, expr: "squint", shape: "jab", rate: 1.8 })              // "look at the screen"
    .walk(O(5.0, 4.4), { speed: 1.3, expr: "stern" }),                                         // and strides off toward the door
];

// ------------------------------------------------------------------ office, night: the report is wrong
export const OFFICE_NIGHT: Track[] = [
  actor("clerk", CLERK_AT, { seated: 0.45, scale: 0.78, face: BOSS_STOP, expr: "nervous" })
    .act("handsUp", 24, { face: BOSS_STOP, expr: "shock", rate: 2.6 })
    .rise({ face: BOSS_STOP })
    .run(O(4.15, 2.95), { via: [O(4.15, 1.55)], expr: "nervous" })                              // runs round the desk to the boss
    .act("shrug", 40, { face: O(4.6, 3.4), expr: "nervous" })
    .act("handsUp", 70, { face: O(4.6, 3.4), hops: 3, hopH: 0.06, expr: "nervous", rate: 2.8 }),
  actor("boss", O(4.6, 3.4), { scale: 0.8, face: CLERK_AT, expr: "stern" })
    .act("cross", 20, { face: CLERK_AT, expr: "stern", shape: "static" })
    .walk(O(6.0, 3.8), { speed: 1.3, expr: "squint" })                                           // paces away
    .walk(O(4.9, 3.4), { speed: 1.3, expr: "squint" })                                           // and back
    .act("point", 34, { face: O(4.15, 2.95), expr: "squint", shape: "jab", rate: 1.6 })
    .act("handsUp", 50, { face: O(4.15, 2.95), expr: "squint", rate: 2.0 }),
];

/** scene = place + day / night: the tracks every shot of that scene plays */
export const sceneKey = (place: "house" | "office", night: boolean) => `${place}-${night ? "night" : "day"}`;
export const SCENES: Record<string, Track[]> = { "house-day": HOUSE_DAY, "house-night": HOUSE_NIGHT, "office-day": OFFICE_DAY, "office-night": OFFICE_NIGHT };
/** which scene a shot plays (tools/motion.mjs and cast.ts both call this) */
// A story whose SHOTS have no `place` field (diorama, hall ...): add one, or map your own fields to a key of SCENES here.
export const sceneOfShot = (s: { place?: "house" | "office"; light: string }) => sceneKey(s.place ?? "house", s.light === "night");
/** the outfit of each name in the cast table (cast.ts maps names to outfits) */
export const ROLES = ["mom", "kid", "boss", "clerk"] as const;
