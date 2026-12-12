// Look test: seven shots, one per place/angle of engine/sets.ts. Not a story.
import { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 210;
export const FLASH_AT = 100000;
export type V3 = [number, number, number];
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; dof?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 30, light: "day", sun: [60, 38], scene: "canyon-a", dof: 3 },
  { id: 2, a: 30, b: 60, light: "day", sun: [60, 38], scene: "canyon-b", dof: 3 },
  { id: 3, a: 60, b: 90, light: "indoor", sun: [200, 50], scene: "hall-a", dof: 3 },
  { id: 4, a: 90, b: 120, light: "indoor", sun: [200, 50], scene: "hall-b", dof: 4 },
  { id: 5, a: 120, b: 150, light: "day", sun: [30, 45], scene: "court", dof: 3 },
  { id: 6, a: 150, b: 180, light: "night", sun: [250, 35], scene: "sea-a", dof: 3 },
  { id: 7, a: 180, b: TOTAL, light: "night", sun: [250, 35], scene: "sea-b", dof: 3 },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const o = (x: number, p: V3): V3 => [p[0] + x, p[1], p[2]];
const CAM: Record<number, [V3, V3, number]> = {
  1: [[-34, 13, 24], [60, -16, 0], 62],
  2: [[-16, 2.4, 31], [-16, -34, 3], 72],
  3: [[0, 2.0, 9], [0, 3.4, -14], 60],
  4: [[7.4, 2.9, -4.6], [3.0, 2.4, -9.4], 40],
  5: [[0, 7.4, 14.6], [0, 2.2, -40], 72],
  6: [[-34, 7.5, 4], [0, 5.5, -40], 52],
  7: [[-12, 3.0, -22], [2, 6.5, -40], 48],
};
const OFF: Record<number, number> = { 1: 0, 2: 0, 3: 5000, 4: 5000, 5: 10000, 6: 15000, 7: 15000 };
export const camAt = (id: number, f: number): Cam => {
  const [p, l, fov] = CAM[id], s = SHOTS[id - 1], u = (f - s.a) / (s.b - s.a), k = 0.6 * u;   // a creeping push
  const pos: V3 = [p[0] + (l[0] - p[0]) * 0.02 * k * 10, p[1] + (l[1] - p[1]) * 0.02 * k * 10, p[2] + (l[2] - p[2]) * 0.02 * k * 10];
  return { pos: o(OFF[id], pos), look: o(OFF[id], l), fov, roll: 0 };
};
