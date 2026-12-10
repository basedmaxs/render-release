// Shared coordinates of "Rumah panggung dan batu umpak": the grandfather's stilt house, the neighbour's brick house, the cutaway set piece.
// Metres, y up, the yard is y = 0, the house front (veranda, stairs) faces +z. Imported by story.ts, build.ts, cast.ts and choreo.ts (no THREE here).
export type XZ = [number, number];
export const FLOOR = 2.1;                                  // top of the floor beams; the deck is 0.12 above
export const POST_X = [-3, -1, 1, 3], POST_Z = [-2.3, 0, 2.3];
export const HERO: XZ = [3, 2.3];                          // the front-right stone: the one Damar looks at in the morning
export const POST1: XZ = [1, 0];                           // the post Damar inspects
export const NEIGH = { cx: -13, cz: 0, w: 8, d: 7, h: 6.4 };   // brick house, faces +x; its front is x = cx + d / 2
export const NEIGH_FRONT = NEIGH.cx + NEIGH.d / 2;
export const DX = 34;                                      // centre of the cutaway set piece (soil block, stone, post)
export const BENCH_YARD: XZ = [-1.7, 5.7];                 // where the grandfather sits in shot 6
export const BENCH_VER: XZ = [-1.8, 2.95];                 // the bale-bale on the veranda (shot 16)
export const PLACARD: XZ = [4.4, 3.9];
export const DY = 1.7;                                      // the set piece stands on the ground as a 1.7 m high core sample: its top (and the stone) is at y = DY
