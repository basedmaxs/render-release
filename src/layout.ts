// Shared layout of "Tegar dan kebun stroberi": islands, legs (frames follow the voice, work/PLAN.md) and the garden grid used by world.ts, choreo.ts and story.ts.
export type V3 = [number, number, number];
export const S = (i: number): V3 => [i * 5000, 0, 0];
export const PLACES = ["slope", "pump", "rows", "sunrise", "dead", "leaf"] as const;
export type PlaceName = (typeof PLACES)[number];
export const PI = (n: PlaceName) => PLACES.indexOf(n);
/** first frame of every leg and its length (sum = 1747 = voice 1726 frames + tail) */
export const A = [0, 250, 481, 765, 952, 1095];
export const FR = [250, 231, 284, 187, 143, 652];
/** the strawberry beds: rows run along u, beds at v = BEDS, walking lanes at v = LANES (metres, in the place's own coordinates) */
export const BEDS = [-6.2, -3.0, 0.2, 3.4];
export const LANES = [-4.6, -1.4, 1.8];
export const U0 = -12, U1 = 14;
/** sprinkler heads (u, v) of the pump and rows places (axis x) */
export const HEADS: [number, number][] = [[-5, -1.4], [4.5, -1.4], [10, -1.4], [-3, 1.8], [3, 1.8], [9, 1.8], [-3, -4.6], [3, -4.6], [9, -4.6]];
/** the world position of a point (x, y, z) of a place */
export const WP = (p: PlaceName, x: number, y: number, z: number): V3 => [S(PI(p))[0] + x, y, z];
/** pump house: lever and tarp */
export const LEVER: V3 = [-1.5, 0, -7.9];
export const TARP: V3 = [2.4, 0, -9.1];
/** slope place: beds run along z, the post with the thermometer stands by the lane */
export const POST: V3 = [-0.8, 0, -5.2];
/** the leaf place */
export const SECTION_X = 14;
export const THERMO: V3 = [-4.2, 0, 0.6];
