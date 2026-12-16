// Place changes (v24.2): the presets that keep five of them in one film from being five dissolves. A shot's `via` says how the film gets INTO it from the shot before:
//   { kind: "dissolve", frames? }   a 6-8 frame cross-fade (the default for a place or time change)
//   { kind: "match", a, b }         MATCH CUT: a hard cut where the last frame of A and the first frame of B show the same shape in the same place on screen: object a (in A) -> object b (in B)
//   { kind: "push", a, b, frames? } PUSH-THROUGH: A pushes into the surface `a` until it fills the frame, B starts on the surface `b` and pulls away from it: a 2-frame overlap on the swap
//   { kind: "sky" | "whip" | "trigger" }  (v24.3) the camera hides the swap: tilt into the sky, whip pan, or a pillar wiping past the lens. Built by buildTake() in engine/onetake.ts, not by hand
//   { kind: "follow" }              the camera FOLLOWS something out of one place into the next: both shots use the SAME camera function (track()), the cut is invisible
// `matchCut`, `pushInto` and `pullFrom` build the camera moves; `layersFrom` turns the `via` of the shots into the layers main.js blends. tools/motion.mjs checks all four (docs/camera.md).
import { Cam, CamFn, Ease, Shot, V3, easeFn } from "./camera";

export type P = V3 | ((f: number) => V3);
export type Via = { kind: "dissolve"; frames?: number } | { kind: "match"; a: V3; b: V3 } | { kind: "push"; a: P; b: P; frames?: number } | { kind: "follow" }
  // v24.3 one take (engine/onetake.ts): hidden swaps, ONE render slot, no cross-fade (xfadeOf ignores them)
  | { kind: "sky"; pitch?: number } | { kind: "whip"; dir?: 1 | -1 } | { kind: "trigger"; dir?: 1 | -1 };
export const DISSOLVE_FRAMES = 6, PUSH_OVERLAP = 2;

const at = (p: P, f: number): V3 => (typeof p === "function" ? p(f) : p);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** MATCH CUT. The camera of B: object `b` appears where object `a` did in the last frame of A (`prev()` = A's last camera, a function so the story can ask for it late),
 *  at the same size and the same angle: the camera is moved by the offset between the two objects. If that would put it under `minY` (ground), the camera stays at `minY`
 *  and the fov is narrowed or widened so the object keeps its size. */
export const matchCut = (prev: () => Cam, a: V3, b: V3, o: { minY?: number } = {}): CamFn => () => {
  const c = prev(), off = sub(c.pos, a), look = add(b, sub(c.look, a));
  let pos = add(b, off), fov = c.fov;
  const minY = o.minY ?? 1.0;
  if (pos[1] < minY) { const d0 = len(off); pos = [pos[0], minY, pos[2]]; fov = (2 * Math.atan((Math.tan((c.fov * Math.PI) / 360) * len(sub(pos, b))) / d0) * 180) / Math.PI; }
  return { pos, look, fov, roll: c.roll } as Shot;
};

/** PUSH-THROUGH, out of A: from camera `from`, from frame f0 to f1 the lens goes to `end` metres (default 0.15) in front of the surface point `target`, so the surface fills the frame. Eases in (it speeds up into the surface). */
export const pushInto = (o: { from: CamFn; target: P; f0: number; f1: number; end?: number; ease?: Ease }): CamFn => (f) => {
  const c0 = o.from(Math.min(f, o.f0)), t = at(o.target, f), u = easeFn(o.ease ?? "in")(clamp01((f - o.f0) / Math.max(1, o.f1 - o.f0)));
  const d = sub(t, c0.pos), l = len(d) || 1, near: V3 = sub(t, [(d[0] / l) * (o.end ?? 0.15), (d[1] / l) * (o.end ?? 0.15), (d[2] / l) * (o.end ?? 0.15)]);
  return { ...c0, pos: lerp3(c0.pos, near, u), look: lerp3(c0.look, t, u) };
};
/** PUSH-THROUGH, into B: the lens starts `start` metres (default 0.15) from the surface point `surface` and, from f0 to f1, pulls away to the camera `to`. Eases out. */
export const pullFrom = (o: { surface: P; to: CamFn; f0: number; f1: number; start?: number; ease?: Ease }): CamFn => (f) => {
  const end = o.to(f), t = at(o.surface, f), u = easeFn(o.ease ?? "out")(clamp01((f - o.f0) / Math.max(1, o.f1 - o.f0)));
  const d = sub(t, o.to(o.f1).pos), l = len(d) || 1, s = o.start ?? 0.15, near: V3 = sub(t, [(d[0] / l) * s, (d[1] / l) * s, (d[2] / l) * s]);
  return { ...end, pos: lerp3(near, end.pos, u), look: lerp3(t, end.look, u) };
};

/** frames of cross-fade INTO each shot: dissolve = `frames` (6), push = 2, match / follow / a cut = none. The same numbers the old hand-written XFADE table held. */
export const xfadeOf = (shots: { id: number; via?: Via }[]): Record<number, number> => {
  const out: Record<number, number> = {};
  for (const s of shots) if (s.via?.kind === "dissolve") out[s.id] = s.via.frames ?? DISSOLVE_FRAMES; else if (s.via?.kind === "push") out[s.id] = s.via.frames ?? PUSH_OVERLAP;
  return out;
};
/** `layersAt` for story.ts: the shot at frame f, and the shot before it under a cross-fade centred on the cut */
export const layersFrom = (shots: { id: number; a: number; b: number }[], xfade: Record<number, number>) => (f: number): { id: number; alpha: number }[] => {
  for (const s of shots) { const x = xfade[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: (shots.find((s) => f >= s.a && f < s.b) ?? shots[shots.length - 1]).id, alpha: 1 }];
};
