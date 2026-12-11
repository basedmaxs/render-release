// v17: shared easing constants (no imports, so camera.ts, the camera and cut checks can all use them).
import type { Ease } from "./camera";
/** Fast-In, Slow-Out: a sharp start (slope 7.5 at t=0) and a soft brake: the speed is highest in the first third. Never linear. */
export const FAST_IN_SLOW_OUT: Ease = [0.12, 0.9, 0.22, 1];
/** the opposite, for a move that builds up (the lens winds up before a whip) */
export const SLOW_IN_FAST_OUT: Ease = [0.7, 0, 1, 0.6];
