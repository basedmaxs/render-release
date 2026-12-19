// The cast of "Langit desa sudah berubah": one era (present-day Indonesian village), no hoodie. Each person: one wardrobe name, one identifying thing, a body colour of their own.
import type { CastName, Wear } from "./character";
import { WARDROBE } from "./wardrobe";

export const EXAMPLE_CAST = false;
type Who = { who: CastName | Wear; wear: Wear };

/** komandan: kepala regu pemadam, orange coat, yellow helmet; the torch is a real 3D prop (props_story.ts), so the drawn lantern is removed */
export const KOMANDAN: Who = { who: { ...WARDROBE.firefighter, body: "#c8501f", hatColor: "#f2c230", stripes: "#f4f2ee", right: undefined }, wear: {} };
/** anto: the angry young man in the sea-blue shirt and the cream cap */
export const ANTO: Who = { who: "adult", wear: { body: "#2c6e91", hat: "cap", hatColor: "#efe6cf", hair: "spiky", hairColor: "#2a1d14", legs: "#2d3b52" } };
/** joko: mustard shirt, black bandana */
export const JOKO: Who = { who: "adult", wear: { body: "#c79a2e", hat: "bandana", hatColor: "#1f1f24", hair: "short", hairColor: "#1b1410", legs: "#3a3226" } };
/** sari: the mother, teal dress, cream hijab */
export const SARI: Who = { who: "ibuHijab", wear: { body: "#2a9d8f", robe: "#1f7a6e", hatColor: "#f1e3c6" } };
/** dika: her son, light green shirt, school bag colour in the cap */
export const DIKA: Who = { who: "siswaSD", wear: { body: "#8cc152", hatColor: "#f4f0e2", tie: "#8cc152", legs: "#3b4a6b" } };
/** pak tani: the old farmer, brown shirt, straw hat, no pitchfork */
export const PAKTANI: Who = { who: { ...WARDROBE.farmer, body: "#8a6a3d", trim: "#8a1f1f", towel: "#d9d3c0", right: undefined }, wear: {} };
