// The cast of "Sinta dan lidi ibu": present-day Indonesia (wardrobe.ts: ibuHijab, siswiSD, siswaSD, chef; the trader is an adult with a peci).
// One identifying piece each, a different body colour each (docs/characters.md).
import type { CastName, Wear } from "./character";

export const EXAMPLE_CAST = false;

type Who = { who: CastName; wear: Wear };
/** Sinta: the daughter, white blouse, red skirt and tie, pigtails, a red hair ribbon (trim) */
export const SINTA: Who = { who: "siswiSD", wear: { body: "#f8f8fb", skirt: "#d02f36", tie: "#d02f36", hair: "pigtails", hairColor: "#2a2230", trim: "#d02f36" } };
/** Ibu: the mother, a teal-green blouse and a pale-green hijab, a sand-coloured apron (she works the vines) */
export const IBU: Who = { who: "ibuHijab", wear: { body: "#2f9e77", robe: "#1f7a5c", hat: "hijab", hatColor: "#8fd9b6", apron: "#d9c49a" } };
/** Dewi: a classmate, bob hair, round glasses, a blue skirt */
export const DEWI: Who = { who: "siswiSD", wear: { body: "#e8f0fb", skirt: "#2c5ea8", tie: "#2c5ea8", hair: "bob", hairColor: "#4a2f22", glasses: true } };
/** Budi: a classmate, red cap, navy shorts */
export const BUDI: Who = { who: "siswaSD", wear: { body: "#f3f1e6", hat: "cap", hatColor: "#d02f36", legs: "#2a3a6a", tie: "#d02f36" } };
/** Pak Rempah: the spice trader, a peci, a brown shirt, a sand apron, a moustache */
export const REMPAH: Who = { who: "adult", wear: { body: "#8a5a2a", hat: "peci", hatColor: "#2a2635", apron: "#d9c49a", moustache: "#2a2230", hair: "short" } };
/** the chef: white jacket, tall hat (he buys the vanilla in the market and cooks with it in the last place) */
export const KOKI: Who = { who: "chef", wear: { body: "#f4f2ee", hat: "chef", buttons: "#3a3a46", moustache: "#3a2a22" } };
