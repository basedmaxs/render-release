// Story layer: "Pagar kayu dibakar" (Bagas dan Paman). 17 shots, 1586 frames (52.9 s), vertical 1080x1920.
// SHOTS = light, sun, place; CAMS = one move per shot (engine/camera.ts); MODES = visual modes of the mechanism beat (docs/visual-modes.md).
import { LightName } from "./lights";
import { runKeys, move } from "./camera";
import type { ModeSpec } from "./modes";
export const FPS = 30;
export const TOTAL = 1586;
export const FLASH_AT = 100000;
export type V3 = [number, number, number];
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; who: V3; dof?: number };
const W: V3 = [0, 0, 0];
const DAY: [number, number] = [28, 36], GOLD: [number, number] = [38, 13];
const S = (id: number, a: number, b: number, light: LightName, sun: [number, number], dof?: number): ShotDef => ({ id, a, b, light, sun, who: W, dof });
export const SHOTS: ShotDef[] = [
  S(1, 0, 87, "day", DAY), S(2, 87, 182, "day", DAY),
  S(3, 182, 306, "golden", GOLD), S(4, 306, 417, "golden", GOLD), S(5, 417, 542, "golden", GOLD), S(6, 542, 598, "golden", GOLD),
  S(7, 598, 696, "golden", GOLD), S(8, 696, 766, "golden", GOLD), S(9, 766, 855, "golden", GOLD), S(10, 855, 891, "golden", GOLD),
  S(11, 891, 996, "day", [20, 38]), S(12, 996, 1099, "day", [20, 38]), S(13, 1099, 1179, "day", [20, 38]), S(14, 1179, 1268, "day", [20, 38]),
  S(15, 1268, 1389, "day", DAY), S(16, 1389, 1480, "day", DAY), S(17, 1480, 1586, "day", DAY),
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
// world anchors (build.ts): chopping block (-2.4, 3.0), fire pit (2.0, 2.4), crate with the bottle (-1.0, 5.0), pen front (z = -4), lab specimen (26, 6)
type C = { p0: V3; p1: V3; l0: V3; l1: V3; fov: number; fov1?: number };
const CAMS: Record<number, C> = {
  1: { p0: [-0.1, 1.45, 7.0], p1: [-0.9, 1.45, 5.9], l0: [-1.9, 1.15, 3.2], l1: [-2.0, 1.15, 3.2], fov: 46 },
  2: { p0: [-0.2, 1.25, 5.8], p1: [-0.8, 1.2, 5.2], l0: [-1.5, 1.1, 3.7], l1: [-1.5, 1.1, 3.7], fov: 38, fov1: 32 },
  3: { p0: [0.7, 1.6, 13.4], p1: [0.9, 1.6, 12.0], l0: [0.7, 1.2, 3.3], l1: [0.8, 1.2, 3.3], fov: 56 },
  4: { p0: [6.2, 1.5, 6.0], p1: [4.8, 1.45, 5.0], l0: [2.2, 1.0, 2.4], l1: [2.1, 1.0, 2.4], fov: 46 },
  5: { p0: [4.6, 1.0, 7.0], p1: [3.9, 1.1, 6.0], l0: [2.4, 1.1, 2.7], l1: [2.4, 1.3, 2.7], fov: 46 },
  6: { p0: [-0.4, 1.55, 6.4], p1: [-0.9, 1.55, 5.7], l0: [-1.7, 1.5, 3.8], l1: [-1.7, 1.5, 3.8], fov: 28, fov1: 24 },
  7: { p0: [1.0, 1.6, 12.6], p1: [1.2, 1.6, 11.2], l0: [0.9, 1.3, 3.0], l1: [1.1, 1.3, 3.0], fov: 56 },
  8: { p0: [4.6, 1.5, 6.2], p1: [4.2, 1.5, 5.2], l0: [3.0, 1.45, 3.3], l1: [3.0, 1.45, 3.3], fov: 30, fov1: 26 },
  9: { p0: [4.8, 1.2, 6.2], p1: [4.1, 1.15, 5.3], l0: [2.5, 1.0, 3.0], l1: [2.4, 0.95, 3.0], fov: 42, fov1: 36 },
  10: { p0: [2.2, 2.0, 12.2], p1: [2.2, 3.0, 14.2], l0: [2.0, 1.0, 3.2], l1: [2.0, 1.0, 3.2], fov: 54, fov1: 58 },
  11: { p0: [26.0, 1.9, 12.2], p1: [25.4, 2.0, 10.8], l0: [26.0, 1.7, 6.0], l1: [26.0, 1.6, 6.0], fov: 46 },
  12: { p0: [26.9, 1.4, 10.8], p1: [26.4, 1.25, 9.8], l0: [26.0, 0.25, 7.6], l1: [26.0, 0.25, 7.6], fov: 50 },
  13: { p0: [25.7, 1.2, 10.4], p1: [25.9, 1.1, 9.2], l0: [26.0, 1.1, 6.0], l1: [26.0, 1.0, 6.0], fov: 42, fov1: 36 },
  14: { p0: [25.6, 1.7, 12.0], p1: [25.9, 1.5, 11.0], l0: [26.0, 1.3, 6.4], l1: [26.0, 1.0, 6.4], fov: 46 },
  15: { p0: [-4.4, 1.2, 8.8], p1: [-4.9, 1.15, 8.0], l0: [-5.2, 1.1, 4.6], l1: [-5.2, 1.1, 4.6], fov: 54, fov1: 48 },
  16: { p0: [0.3, 1.35, 1.6], p1: [0.15, 1.3, 0.6], l0: [0.0, 1.0, -3.8], l1: [0.0, 0.95, -4.0], fov: 46, fov1: 42 },
  17: { p0: [0.2, 1.8, 3.6], p1: [0.3, 3.0, 9.4], l0: [0.4, 1.1, -5.0], l1: [0.4, 1.1, -5.0], fov: 52, fov1: 56 },
};
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], c = CAMS[id];
  return runKeys([{ f: s.a, s: move({ from: c.p0, to: c.p1, look: c.l0, look1: c.l1, f0: s.a, f1: s.b, fov: c.fov, fov1: c.fov1, ease: "smooth" }) }], f);
};
// visual modes: the mechanism beat (11-14) and the time-lapse of the ending
export const MODES: ModeSpec[] = [
  { mode: "CUTAWAY", a: 894, b: 996, targets: ["specimen", "charShell"], axis: "z", at: 6.0, remove: 1, capColor: "#9b7447", sweep: { from: 7.0, to: 6.0, frames: 36 } },
  { mode: "HIGHLIGHT", a: 1000, b: 1097, target: "pests", color: "#ff4fa3", bgSat: 0.4, bgDim: 0.72, glow: 16, line: 3.5 },
  { mode: "CUTAWAY", a: 1102, b: 1179, targets: ["specimen", "charShell"], axis: "z", at: 6.0, remove: 1, capColor: "#9b7447" },
  ...[25.78, 26.0, 26.22].map((x, i): ModeSpec => ({ mode: "MICRO_FLOW", kind: "water", a: 1182, b: 1268, from: [x, 3.4, 6.48], to: [x, 0.4, 6.48], lines: 5, width: 0.05, color: "#5bbcff", opacity: 1, arc: 0.1, seed: 3 + i }) as ModeSpec),
  { mode: "TIMELAPSE", a: 1482, b: 1586, world: { sun: { az0: -55, az1: 55, elMax: 42, elMin: 14 } } },
] as ModeSpec[];
