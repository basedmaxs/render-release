// "sets" example (v23): a look-development scaffold, NOT a story. One 100-frame shot per ready-made place (canyon, throne hall, court, storm sea, material swatch,
// station hall, ship deck, galley), each on its own island 5 000 m apart. Use it to look at a set or a PBR material before you build your world:
//   bash tools/setup.sh ~/shorts/lookdev sets && cd ~/shorts/lookdev && node render.mjs stills 50,150,250,350,450,550,650,750 && python3 sheet.py stills stills/sheet.jpg 4
// For a real story copy the set calls from world.ts into your own world and write your own story.ts (docs/story-layer.md).
import { LightName } from "./lights";
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 800;
export const FLASH_AT = 100000;
export const NO_CAST = true;   // a look-development scaffold: places and a camera, no people (tools/motion.mjs skips the character checks; a real story deletes this line and writes src/choreo.ts)
export const LOOKDEV = true;   // a sampler of sets, not a film: tools/motion.mjs does not judge its camera rhythm or its cuts (a real story deletes this line)
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  /** what moves toward the lens in the opening of a new place when no character walks there: checked by node motion.mjs (OPEN) */ approach?: string; /** why a cut may keep the same size and angle (JUMP) */ jump?: string; /** why a cut may cross the line between two people (AXIS) */ axis?: string;
  /** how the film gets into this shot at a place change (engine/transitions.ts; docs/camera.md) */ via?: import("./transitions").Via; /** camera job: PAYOFF / REACTION keep the camera still */ job?: string; hand?: number | false; seed?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", sun: [60, 40], scene: "x", place: "canyon", set: "canyon", at: S(0) },
  { id: 2, a: 100, b: 200, light: "indoor", sun: [60, 40], scene: "x", place: "hall", set: "hall", at: S(1) },
  { id: 3, a: 200, b: 300, light: "day", sun: [200, 45], scene: "x", place: "court", set: "court", at: S(2) },
  { id: 4, a: 300, b: 400, light: "night", sun: [200, 30], scene: "x", place: "sea", set: "sea", at: S(3) },
  { id: 5, a: 400, b: 500, light: "day", sun: [40, 42], scene: "x", place: "swatch", set: "swatch", at: S(4) },
  { id: 6, a: 500, b: 600, light: "day", sun: [200, 50], scene: "x", place: "station", set: "station", at: S(5) },
  { id: 7, a: 600, b: 700, light: "night", sun: [200, 30], scene: "x", place: "deck", set: "deck", at: S(6) },
  { id: 8, a: 700, b: 800, light: "indoor", sun: [200, 30], scene: "x", place: "galley", set: "galley", at: S(7) },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const CAMS: Record<number, { pos: V3; look: V3; fov: number }> = {
  1: { pos: [-70, 4, 6], look: [30, -22, -4], fov: 62 },
  2: { pos: [0, 2.4, 3], look: [0, 3.2, -12], fov: 58 },
  3: { pos: [0, 8.5, 18], look: [0, 3.5, -70], fov: 58 },
  4: { pos: [34, 6, -4], look: [0, 6, -40], fov: 45 },
  5: { pos: [0, 9, 24], look: [0, 1.6, 0], fov: 62 },
  6: { pos: [0, 2.2, 18], look: [0, 6, -80], fov: 60 },
  7: { pos: [2.5, 2.0, 7.5], look: [0, 1.4, -1], fov: 55 },
  8: { pos: [0.5, 1.5, 3.2], look: [0, 1.4, -2], fov: 48 },
};
export const camAt = (id: number, f: number): Cam => { const c = CAMS[id], o = SHOTS[id - 1].at; void f; return { pos: [c.pos[0] + o[0], c.pos[1], c.pos[2] + o[2]], look: [c.look[0] + o[0], c.look[1], c.look[2] + o[2]], fov: c.fov, roll: 0 }; };
