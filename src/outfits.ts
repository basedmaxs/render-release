// The cast of "Reno dan palu kecil": five people, one era (present-day Indonesia, a night train), each with their own body colour and one thing that identifies them.
//   Reno    commuter in a hurry   blue jacket, red tie, glasses
//   Pak Ujang  railway inspector  green uniform, white-banded cap, yellow reflective stripes, moustache; carries the long-handled hammer (a real prop, choreo.ts)
//   Bu Sari colleague at the morning meeting   magenta jacket, hair bun, glasses
//   Nenek   waiting passenger     the wardrobe `grandma` (teal and pink, cane)
//   Bocah   a kid with a bag      the wardrobe `kid` (orange, red cap)
import type { CastName, Wear } from "./character";

/** the kit's example-cast guard: this file is the cast of THIS story */
export const EXAMPLE_CAST = false;

export const RENO: { who: CastName; wear: Wear } = { who: "businessman", wear: { body: "#2f5fa7", legs: "#23304f", lapels: "#d7e2f3", tie: "#d6342b", shades: false, glasses: true, hair: "short", hairColor: "#2a1d16" } };
export const UJANG: { who: CastName; wear: Wear } = { who: "worker", wear: { body: "#2c6e49", stripes: "#ffe95c", hat: "cap", hatColor: "#1d3a2b", trim: "#f4f2ee", belt: "#3a2a22", moustache: "#2b1f18", legs: "#26303a" } };
export const SARI: { who: CastName; wear: Wear } = { who: "woman", wear: { body: "#c2437a", skirt: "#3a3550", hair: "bun", hairColor: "#2a1d16", glasses: true } };
export const NENEK: { who: CastName; wear: Wear } = { who: "grandma", wear: { robe: "#d4709a", body: "#3f9e96" } };
export const BOCAH: { who: CastName; wear: Wear } = { who: "kid", wear: { body: "#f08a24", hat: "cap", hatColor: "#d9443a", legs: "#2e4a82" } };
