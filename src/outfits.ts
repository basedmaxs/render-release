// The cast of "Tegar dan kebun stroberi" (work/PLAN.md): three people, present-day Indonesia, the same clothes in every leg.
import type { CastName, Wear } from "./character";
export const EXAMPLE_CAST = false;
/** Tegar: young farmhand. Orange padded jacket + blue knitted beanie + a pale scarf. */
export const TEGAR: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#f08a2c", legs: "#2d3a55", skin: "#b9774a", shoes: "#2a211c", hair: "short", hairColor: "#1d1512", hat: "beanie", hatColor: "#2b5fb0", towel: "#efe9d6" } };
/** Pak Kebun: the calm owner. Dark green coat + straw hat (caping) + moustache + a lantern in his hand. */
export const PAK: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#2f6b4a", legs: "#4a3a2a", skin: "#a86a40", shoes: "#2a211c", hat: "straw", trim: "#e0b84a", moustache: "#2a1e18", belt: "#4a3426", right: "lantern" } };
/** the neighbour: purple padded vest + dark cap + short beard. */
export const TETANGGA: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#8a4a8a", legs: "#3b3a44", skin: "#c58a5c", shoes: "#2a211c", hair: "short", hairColor: "#2a2220", hat: "cap", hatColor: "#3a3a40", beard: "#3a3028" } };
