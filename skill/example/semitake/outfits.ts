// The cast of the "semitake" scaffold: who the characters are. KIT EXAMPLE: write the cast of YOUR story (work/PLAN.md cast table, docs/characters.md),
// then set EXAMPLE_CAST = false: build.mjs / render.mjs stop while it is true. People come from engine/wardrobe.ts (pick the names of your story's era, change pieces with `wear`).
import type { CastName, Wear } from "./character";

/** the cast below is the kit's EXAMPLE cast: write the characters of your own story, then set this to false */
export const EXAMPLE_CAST = true;
if (EXAMPLE_CAST) console.warn("semitake/outfits.ts is still the kit's example cast (ANA, BEN). Write the characters of YOUR story (work/PLAN.md cast table, docs/characters.md), then set EXAMPLE_CAST = false.");

// Two placeholders: write who YOUR people are (one identifying accessory each, a different body colour each).
export const ANA: { who: CastName; wear: Wear } = { who: "woman", wear: { body: "#f08a2c", stripes: "#ffe95c", hat: "hardhat", hatColor: "#f6c21c", hair: "bob" } };
export const BEN: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#2c4a7c", hat: "cap", hatColor: "#1f2f50", buttons: "#e8c14a", moustache: "#3a2a22", belt: "#4a3426" } };
