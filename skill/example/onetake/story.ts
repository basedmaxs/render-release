// "onetake" example (v24.3): SIX places in ONE continuous take, no cut, no dissolve. A look-development scaffold, NOT a story:
//   bash tools/setup.sh ~/shorts/take onetake && cd ~/shorts/take && node build.mjs . && node render.mjs stills 100,142,150,158,200 && python3 sheet.py stills stills/sheet.jpg 5
// Six places (canyon, court, hall, sea, deck, galley), five hidden swaps: sky, trigger (pillar), whip, sky, trigger (the other way). Never the same link twice in a row,
// and the camera moves differ from beat to beat. Replace `legs` with the places and beats of your story: each leg = one place, `beats` = move / land / hold (docs/camera.md),
// `link` = how the camera hides the change to the NEXT place (engine/onetake.ts). Only the place a frame is in is built, lit and drawn (engine/places.ts).
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;
export const NO_CAST = true;   // a look-development scaffold: places and a camera, no people (tools/motion.mjs skips the character checks; a real story deletes this line and writes src/choreo.ts)
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; /** the frame the hand-held float counts from: one value for the whole take, so it does not restart at a swap */ hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const L = 150;   // frames per leg (5 s); a real story takes them from the voice timing
const pose = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
const two = (p1: [V3, V3, number], p2: [V3, V3, number]) => (a: number): Beat[] => [{ word: a, s: pose(...p1) }, { word: a + 75, s: pose(...p2), dur: 36 }];
export const LEGS: Leg[] = [
  { place: "canyon", at: S(0), light: "day", sun: [200, 45], frames: L, link: { kind: "sky" }, beats: two([[-4, 6, 27], [40, -30, -5], 60], [[22, 5, 26], [22, -18, -12], 54]) },
  { place: "court", at: S(1), light: "day", sun: [200, 45], frames: L, link: { kind: "trigger" }, beats: two([[0, 8.5, 18], [-10, 3.5, -70], 58], [[0, 8.5, 18], [10, 3.5, -70], 58]) },
  { place: "hall", at: S(2), light: "indoor", sun: [60, 40], frames: L, link: { kind: "whip" }, beats: two([[0, 2.4, 3], [0, 3.2, -12], 58], [[2.5, 2.2, -2], [0, 3.0, -14], 48]) },
  { place: "sea", at: S(3), light: "night", sun: [200, 30], frames: L, link: { kind: "sky" }, beats: two([[18, 7, -22], [0, 6, -40], 45], [[34, 6, -4], [0, 6, -40], 45]) },
  { place: "deck", at: S(4), light: "night", sun: [200, 30], frames: L, link: { kind: "trigger", dir: -1 }, beats: two([[2.5, 2.0, 7.5], [0, 1.4, -1], 55], [[-2.5, 2.2, 6], [0, 1.4, -1], 52]) },
  { place: "galley", at: S(5), light: "indoor", sun: [200, 30], frames: L, beats: two([[0.5, 1.5, 3.2], [0, 1.4, -2], 48], [[0.3, 1.5, 1.7], [0, 1.4, -2], 44]) },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = TAKE.TOTAL;
export const MODES = [...TAKE.MODES];   // the whip blur (add your own modes here)
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;   // always ONE layer: the swaps are hidden, nothing is cross-faded
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
