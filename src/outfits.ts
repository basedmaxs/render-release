// Cast of "Rahasia Busa Gula Aren": Nadia (anak), Ibu (perajin gula aren), a night-market buyer. Present-day Indonesian village.
import type { CastName, Wear } from "./character";
export const EXAMPLE_CAST = false;

/** Nadia, about 14: pink shirt, blue skirt, pigtails, a yellow flower in her hair (her one recognisable thing) */
export const NADIA: { who: CastName; wear: Wear } = { who: "siswiSD", wear: { body: "#ef6a8a", skirt: "#3d5a9e", tie: "", hat: "flower", hatColor: "#ffd23f", hair: "pigtails", hairColor: "#2a2230" } };
/** Ibu, the palm-sugar maker: green robe, cream hijab, mustard apron */
export const IBU: { who: CastName; wear: Wear } = { who: "ibuHijab", wear: { body: "#2f9e77", robe: "#1f7a5c", hat: "hijab", hatColor: "#f4ead2", apron: "#d9a441" } };
/** the night-market buyer: blue shirt, straw hat (no pitchfork) */
export const PEMBELI: { who: CastName; wear: Wear } = { who: "farmer", wear: { body: "#4f78b8", hat: "straw", trim: "#c4303a", towel: "#d9443a", right: "" } };
