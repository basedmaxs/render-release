// The cast of "Fajar dan ikejime": who the characters are (docs/characters.md). Present-day Indonesia, a fishing boat, a fish market, a sushi counter.
// One identifying accessory each, a different body colour each, the same clothes in every leg (choreo.ts spreads these in).
import type { CastName, Wear } from "./character";

export const EXAMPLE_CAST = false;

type Outfit = { who: CastName | Wear; wear?: Wear };

/** Fajar: the guest on the boat. Red cap + orange life vest. */
export const FAJAR: Outfit = { who: { size: "adult", body: "#2f7fb5", legs: "#2b3a55", shoes: "#2a2a30", hair: "short", hairColor: "#2a1e18", hat: "cap", hatColor: "#c8312b", sash: "#f08a2c", buttons: "#f6f1e3" } };
/** Nelayan senior: straw hat, white beard, orange rubber apron. */
export const NEL: Outfit = { who: { size: "adult", body: "#d6a21e", legs: "#3a4a58", shoes: "#2a2a30", skin: "#c98f5b", hair: "none", hat: "straw", hatColor: "#e3cf8e", trim: "#8a5a2c", beard: "#f1f1ec", apron: "#e8731c" } };
/** Juru lelang: purple jacket, brown fedora, a gavel. */
export const JURU: Outfit = { who: { size: "adult", body: "#7d3c98", legs: "#2a2635", shoes: "#2a2a30", hair: "short", hairColor: "#2a1e18", hat: "fedora", hatColor: "#4a3426", tie: "#f4c542" } };
/** Pembeli lelang: grey suit and shades. */
export const PEMBELI: Outfit = { who: { size: "adult", body: "#5d6677", legs: "#2a2a30", shoes: "#2a2a30", hair: "short", hairColor: "#1b1714", lapels: "#f4f2ee", tie: "#c4303a", shades: true } };
/** Pedagang ikan: green shirt, yellow towel on the shoulder, red bandana. */
export const PEDAGANG: Outfit = { who: { size: "adult", body: "#5f9a6e", legs: "#3a4a58", shoes: "#2a2a30", skin: "#b9824f", hair: "none", hat: "bandana", hatColor: "#d94f4f", towel: "#f2d94e", apron: "#3d6fa8" } };
/** Chef sushi: white jacket, tall chef hat, moustache. */
export const CHEF: Outfit = { who: { size: "adult", body: "#f4f2ee", legs: "#3a3a46", shoes: "#2a2a30", skin: "#e8b48a", hair: "none", hat: "chef", buttons: "#3a3a46", moustache: "#3a2a22", apron: "#2f4a5c" } };
