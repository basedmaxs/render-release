// The cast of "Kendi Pak Harun": one era (Indonesia today), a different body colour each, one identifying accessory each, the same clothes in every shot.
import type { CastName, Wear } from "./character";

export const EXAMPLE_CAST = false;

/** Pak Harun: the old fisherman, teal shirt, straw hat with a red band, a red towel on the shoulder, a grey moustache */
export const HARUN: { who: CastName; wear: Wear } = { who: "farmer", wear: { body: "#2f7f8f", hat: "straw", trim: "#c4303a", towel: "#d9443a", moustache: "#cfcdd6", right: undefined, legs: "#4a4338" } };
/** Rudi: the loud young fisherman, orange shirt, a yellow cap */
export const RUDI: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#e8742c", hat: "cap", hatColor: "#f2c230", hair: "short", legs: "#2e3b52" } };
/** Joko: the whisperer, navy shirt, a pale sash across the chest, curly hair */
export const JOKO: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#27466e", hair: "curly", hairColor: "#2a2230", sash: "#f1e6c8", legs: "#40382f" } };
/** Bu Siti: the fish buyer at the market, purple top, a white apron, a lilac hijab */
export const SITI: { who: CastName; wear: Wear } = { who: "ibuHijab", wear: { body: "#7b5ac9", robe: "#5f3fa8", hatColor: "#b79bf0", apron: "#f4f2ee" } };
