// Timing of the cast, in frames (30 fps) and in plain TypeScript: no framework. The numbers are the style rules; the helpers are the
// ones the foziscribe Character used, rewritten without Remotion.
import type { Face } from "./face";
import { FACES } from "./faces";

export const GESTURE_FRAMES = 5; // a gesture takes about 5 frames
export const GESTURE_LEAD = 4;   // and finishes 3-5 frames BEFORE its word
export const HEAD_TRAIL = 3;     // the head keeps turning 2-4 frames after the hand stops
export const FACE_LEAD = 2;      // a new face lands about 2 frames before the stressed word
export const DISSOLVE = 6;

export const msToFrame = (ms: number, fps = 30) => Math.round((ms / 1000) * fps);
/** the frame a gesture must FINISH on, for a word that starts at `wordFrame` */
export const beat = (wordFrame: number) => wordFrame - GESTURE_LEAD;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** CSS-style cubic bezier easing y(x) */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  x = clamp01(x);
  if (x === 0 || x === 1) return x;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 8; i++) { const e = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; t -= e / d; }
  return ((ay * t + by) * t + cy) * t;
};
export const easeOut = bezier(0.2, 0.9, 0.3, 1);
export const easeInOut = bezier(0.6, 0, 0.3, 1);
/** a gesture overshoots a little and settles: it lands with snap instead of stopping dead */
export const easeBack = (x: number) => { const s = 1.6, u = clamp01(x) - 1; return u * u * ((s + 1) * u + s) + 1; };

/** linear map of `x` from [a0, a1] to [b0, b1], clamped, then eased */
export const lerpClamp = (x: number, a0: number, a1: number, b0: number, b1: number, easing: (t: number) => number = (t) => t) => b0 + (b1 - b0) * easing(clamp01((x - a0) / (a1 - a0)));

/** A move finishes ON `at` and starts `dur` frames earlier. Before and after it the value holds. */
export type Key<T> = { at: number; value: T; dur?: number };
export const keyed = (frame: number, keys: Key<number>[], base: number, easing: (t: number) => number = easeOut) => {
  let v = base;
  for (const k of keys) {
    const dur = k.dur ?? GESTURE_FRAMES;
    if (frame >= k.at) v = k.value;
    else if (frame > k.at - dur) { v = lerpClamp(frame, k.at - dur, k.at, v, k.value, easing); break; }
    else break;
  }
  return v;
};

/** `word` = the frame of the stressed word; the face lands FACE_LEAD frames before it, through a blink */
export type FaceKey = { word: number; face: string | Face };
const nameOf = (f: string | Face) => (typeof f === "string" ? f : "neutral");
export const faceAt = (frame: number, keys: FaceKey[], start: string | Face = "neutral") => {
  let face: string | Face = start, since = 0, blink = 0;
  for (const k of [...keys].sort((a, b) => a.word - b.word)) {
    const land = k.word - FACE_LEAD;
    if (frame >= land) { face = k.face; since = land; }
    else if (frame === land - 1) blink = 1;
    else if (frame === land - 2) blink = 0.5;
  }
  if (blink === 0) { const p = frame % 100; if (p === 60 || p === 62) blink = 0.5; if (p === 61) blink = 1; }   // an idle blink every 3.3 s: a held face is never a photo
  const resolved: Face = typeof face === "string" ? FACES[face] ?? FACES.neutral : face;
  return { name: nameOf(face), face: resolved, age: frame - since, blink };
};
