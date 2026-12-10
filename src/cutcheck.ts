// Cut on action: both sides of a cut between two shots must carry movement (used by tools/motion.mjs).
import { Track } from "./action";

export const STILL = 0.15;
export type CutSides = { a: number; b: number; stillA: boolean; stillB: boolean; notes: string[] };
/** body speed between frame g and g + 1 of one track (same units as bodySpeed, but a one-sided difference: it never looks at a frame outside the shot, so frame 0 of a shot is not
 *  compared with the "before the first beat" pose, which would make every pose that appears on frame 0 look like a movement) */
const bodyStep = (t: Track, g: number, fps: number): number => {
  const p0 = t.at(g, fps), p1 = t.at(g + 1, fps);
  return Math.hypot(p1.x - p0.x, p1.z - p0.z) * fps + Math.abs(p1.y - p0.y) * fps * 1.5 + Math.abs((p1.gk ?? 0) - (p0.gk ?? 0)) * fps;
};
const stepIn = (tracks: Track[], a: number, b: number, fps: number) => { let v = 0; for (let g = a; g < b; g++) v = Math.max(v, ...tracks.map((t) => bodyStep(t, g, fps))); return v; };
/** The two sides of a CUT between two shots. Each shot has its own tracks in SHOT-LOCAL frames (choreo.ts), so the cut is: the last `win` frames of A (frames endA - win - 1 .. endA - 1 of A's
 *  tracks) and the first `win` frames of B (frames startB .. startB + win of B's tracks, default 0..5). Both sides must carry movement; a track that is still from its very first frame is
 *  reported on the B side. (v17 only labelled the side that was still first, so a B shot that was still from frame 0 was called "A side" and never flagged.)
 *  A shot with no tracks has no body to check and is not reported. */
export const cutSides = (A: Track[], endA: number, B: Track[], startB = 0, fps = 30, win = 5): CutSides => {
  const a = A.length ? stepIn(A, endA - win - 1, endA - 1, fps) : Infinity, b = B.length ? stepIn(B, startB, startB + win, fps) : Infinity, stillA = a < STILL, stillB = b < STILL, notes: string[] = [];
  if (stillA) notes.push(`A side: no body moves in the last ${win} frames of the shot before the cut (speed ${a.toFixed(2)}): start the move before the cut (the hand already swinging for the handle)`);
  if (stillB) notes.push(`B side: no body moves in the first ${win} frames of the shot after the cut (speed ${b.toFixed(2)}): open the shot inside the move, not on a held pose`);
  return { a, b, stillA, stillB, notes };
};
