// The cast of "Kayu yang Sengaja Ditenggelamkan": present-day Indonesia, a river and a fishing village (work/PLAN.md cast table).
import type { CastName, Wear } from "./character";

export const EXAMPLE_CAST = false;

type P = { who: CastName; wear: Wear };
/** Hendra, the hot-tempered younger brother: red body, red headband */
export const HENDRA: P = { who: "adult", wear: { body: "#d9443a", hair: "spiky", hairColor: "#2a1d16", hat: "bandana", hatColor: "#f4efe2", legs: "#2e3a52" } };
/** Kakak, the calm older brother: teal body, straw hat, towel on the shoulder */
export const KAKAK: P = { who: "farmer", wear: { body: "#2f7d6b", hat: "straw", trim: "#c4303a", towel: "#f4efe2", right: undefined, moustache: "#2a1d16", legs: "#5a4a38" } };
/** the timber seller: mustard body, peci, glasses */
export const PENJUAL: P = { who: "adult", wear: { body: "#c9a227", hat: "peci", hatColor: "#1f1c24", glasses: true, hair: "short", legs: "#3a3a46" } };
/** the worker (jetty, yard, boatyard): orange body, wrapped head */
export const KULI: P = { who: "worker", wear: { body: "#f08a2c", stripes: "#f4efe2", hat: "bandana", hatColor: "#2f6fb0", belt: "#4a3426", legs: "#4a4a58" } };
/** the neighbour with the old boat: blue body, blue cap */
export const TETANGGA: P = { who: "adult", wear: { body: "#3b7fd6", hat: "cap", hatColor: "#1f3a66", hair: "short", legs: "#6a5a48" } };
