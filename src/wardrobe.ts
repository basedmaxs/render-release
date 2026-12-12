// Wardrobe: outfits that FOLLOW THE STORY THEME and DIFFER FROM VIDEO TO VIDEO.
//
//   const [boss, clerk] = makeCast("office", ["boss", "worker"], videoSeed(STORY_SLUG));
//
// - `theme` picks the clothes that fit the place and job (office = blazer, shirt, tie, trousers; home = cardigan / jacket and shirt;
//   hospital = white coat / scrubs; ...). Pirate gear (tricorn, eyepatch, cutlass, shako, rifle, sword, sash) is ONLY made
//   for theme "pirate"; `checkOutfit()` reports it anywhere else. Same for the Roman kit (galea, crown, armor, cape, toga) and theme "roman" (v17.2).
// - `seed` (from `videoSeed(slug)`, the project folder name) shuffles colours, hair colour, hair cut and head shape, so
//   two videos with the same theme do not look alike. Inside one cast every character gets a different jacket colour and a
//   different head + hair combination (`makeCast`), so viewers tell them apart at a glance.
// - Same seed + same theme + same role = the same outfit in every shot of the film (deterministic).
// Skin stays white and limbs black (toon.ts). Add a theme or a role by adding rows to `LOOKS`.
import { Outfit, HeadShape, HairCut, Build, KID, shade } from "./toon";

export type Theme = "office" | "home" | "school" | "shop" | "cafe" | "hospital" | "street" | "workshop" | "pirate" | "military" | "railway" | "roman";
export type Role = "boss" | "worker" | "adult" | "elder" | "kid" | "teen" | "staff";
export const THEMES: Theme[] = ["office", "home", "school", "shop", "cafe", "hospital", "street", "workshop", "pirate", "military", "railway", "roman"];

// ---------------- seeds ----------------
/** stable number from a string (FNV-1a); use the project folder name so every video gets its own cast */
export const videoSeed = (slug: string | number): number => {
  const s = String(slug); let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
const mulberry32 = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T,>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];

// ---------------- palettes ----------------
const HAIR = ["#1c1c22", "#2b1d18", "#3a2a22", "#5a3b2a", "#7a4a2a", "#a0693a", "#c9a15a", "#8a3b2a"];
const HAIR_OLD = ["#c9c9d0", "#e4e4ea", "#8d8d96"];
const SHAPES: HeadShape[] = ["ref"];   // v17.4: the roman.js head (H/W .94, pointed crown, chin taper) for every character; the seed still adds a small jitter. The v15 "sz*" heads and round / oval / wide / long stay available per outfit.
const CUTS: HairCut[] = ["bowl", "fluffy", "swept", "crop", "tufts", "slick", "buzz", "curly", "sidebald"];   // men / boys
/** v15 women / girls: long, bob, ponytail, top bun, pigtails (the bun needs bare hair, so hat wearers skip it) */
const WOMEN_CUTS: HairCut[] = ["long", "bob", "ponytail", "bun", "pigtails", "long", "bob"];
const WOMEN_HAT_CUTS: HairCut[] = ["long", "bob", "ponytail", "pigtails"];
const GIRL_CUTS: HairCut[] = ["pigtails", "bob", "ponytail", "bun"];
const TIES = ["#d94f70", "#3aa6b5", "#d9a53a", "#7b5ac9", "#f4f1e6", "#c4585a"];
export type Gender = "f" | "m";
const DARK = ["#26272b", "#2b2f3a", "#3b3f52", "#2f3a45", "#4a4f5c"];
const WHITE = "#f4f1e6";

type Look = {
  style: NonNullable<Outfit["style"]>; jacket: string[]; pants: string[]; boots: string[];
  shirt?: string[]; tie?: string[]; bib?: string[]; trim?: string[];
  hat?: string[]; cap?: string[]; build?: Build; hair?: string[];
  /** v15: hat band / rim / ear-cup colours, goggles frame colours, chest emblems (bands), moustache chance, curl chance, monocle chance */
  hatCol?: string[]; goggles?: string[]; emblems?: string[][]; stache?: number; curl?: number; monocle?: number;
};
type Wardrobe = Partial<Record<Role, Look>> & { adult: Look };

const OLIVE = ["#556044", "#4a5260", "#5e5a46", "#4f5a3a"];
const EMB = [["#f2f2f2", "#2f6f6f"], ["#e8c45a", "#2f6f4f"], ["#2a4d9b", "#e8c45a", "#2a4d9b"], ["#c8332f", "#e8c45a"], ["#2b2f3a", "#e8e0d0", "#c8332f"]];   // fictional insignia bands
const LOOKS: Record<Exclude<Theme, "pirate" | "roman">, Wardrobe> = {
  military: {
    boss: { style: "uniform", jacket: ["#4f5a3a", "#3f4a52", "#5a4a3a"], shirt: [WHITE], pants: ["#3a3f35", "#2f3340"], boots: ["#1d1d22"], hat: ["peaked"], cap: ["#4f5a3a", "#2f3a52"], hatCol: ["#14141a", "#d8b84a"], emblems: EMB, stache: 0.6, curl: 0.5, monocle: 0.25, build: "stout" },
    worker: { style: "uniform", jacket: OLIVE, pants: ["#3a3f35", "#2f3340", "#4a4f5c"], boots: ["#1d1d22", "#3a2a22"], hat: ["helmet", "helmet", "headset"], cap: ["#5b6b45", "#4a5260", "#2a2a30"], emblems: EMB, stache: 0.25 },
    adult: { style: "flight", jacket: ["#7a5a3a", "#5a4a3a", "#6a4a30"], shirt: ["#efe6d4"], tie: ["#b3262c", "#e8c45a", "#2f7f86"], pants: ["#4a4f5c", "#3a3f35"], boots: ["#3a2a22"], hat: ["flatcap", "hair"], cap: ["#6a5a48", "#3a3a40"], goggles: ["#8a6a3a", "#4a4a52", "#7a2a2a"], stache: 0.3 },
    elder: { style: "uniform", jacket: ["#4f5a3a", "#3f4a52"], shirt: [WHITE], pants: ["#3a3f35"], boots: ["#1d1d22"], hat: ["hair"], hair: HAIR_OLD, emblems: EMB, stache: 0.8, curl: 0.7, build: "stout" },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#3aa6b5", "#d94f70"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], hat: ["cap"], cap: ["#e2453c", "#2f7f86"], build: "kid" },
  },
  railway: {
    boss: { style: "railway", jacket: ["#2a2f4a", "#3a2a30", "#1f3a2f"], shirt: [WHITE], bib: ["#7a2a34", "#2f4f7a", "#3a5a3a"], tie: ["#b3262c", "#e8c45a"], pants: ["#26272b", "#2b2f3a"], boots: ["#1d1d22"], hat: ["peaked", "tophat"], cap: ["#2a2f4a", "#1f3a2f"], hatCol: ["#14141a", "#d8b84a"], stache: 0.8, curl: 0.8, monocle: 0.2, build: "stout" },
    worker: { style: "railway", jacket: ["#8a2a30", "#2f5f4f", "#3a4f7a", "#6a3a5a"], shirt: [WHITE], bib: ["#2b2f3a", "#e8e0d0"], tie: ["#e8c45a", "#b3262c"], pants: ["#26272b", "#3b3f52"], boots: ["#1d1d22", "#3a2a22"], hat: ["peaked", "flatcap"], cap: ["#2a2f4a", "#14141a", "#6a5a48"], hatCol: ["#14141a", "#d8b84a"], stache: 0.5, curl: 0.5 },
    adult: { style: "overalls", jacket: ["#f4f1e6"], bib: ["#3f4f6f", "#5a4a3a", "#2f5f4f"], pants: DARK, boots: ["#3a2a22"], hat: ["flatcap", "hair"], cap: ["#6a5a48", "#3a3a40"], goggles: ["#8a6a3a"], stache: 0.4 },
    elder: { style: "jacket", jacket: ["#4a4f5c", "#5a4a3a"], shirt: [WHITE], pants: ["#2b2f3a"], boots: ["#1d1d22"], hat: ["hair"], hair: HAIR_OLD, stache: 0.8, curl: 0.7, build: "stout" },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#3aa6b5"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], hat: ["flatcap"], cap: ["#6a5a48", "#2f7f86"], build: "kid" },
  },
  office: {
    boss: { style: "jacket", jacket: ["#2d3142", "#1f3a5f", "#3a3a40", "#4a2f3f"], shirt: [WHITE, "#dfe9f5"], tie: ["#b3262c", "#22304f", "#2f7f86", "#6b3fa0"], pants: ["#26272b", "#2b2f3a"], boots: ["#1d1d22"], build: "stout" },
    worker: { style: "jacket", jacket: ["#4a86c5", "#7e93ab", "#5f9a80", "#b07a52", "#8a73b8", "#c9a24f", "#c4585a"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], tie: ["#22304f", "#b3262c", "#2f7f86"], pants: DARK, boots: ["#3a2a22", "#2a2630"] },
    adult: { style: "jacket", jacket: ["#4a86c5", "#7e93ab", "#5f9a80", "#8a73b8"], shirt: [WHITE], pants: DARK, boots: ["#3a2a22"] },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#3aa6b5", "#d94f70"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], hat: ["cap"], cap: ["#e2453c", "#2f7f86"], build: "kid" },
  },
  home: {
    adult: { style: "jacket", jacket: ["#7b5ac9", "#d96a3a", "#3aa6b5", "#c4585a", "#5f9a80", "#d9a53a"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], pants: ["#3b3f52", "#5a6070", "#4a5a7a"], boots: ["#5a3b2a", "#3a2a22"] },
    boss: { style: "jacket", jacket: ["#8a5a3a", "#4a6a5a", "#6a4a7a"], shirt: [WHITE], pants: DARK, boots: ["#3a2a22"], build: "stout" },
    elder: { style: "jacket", jacket: ["#8a6a4a", "#7a4a5a", "#4a6a7a", "#8a8a5a"], shirt: [WHITE, "#f2e6d8"], pants: ["#4a4f5c", "#5a5048"], boots: ["#5a3b2a"], hair: HAIR_OLD, build: "stout" },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#3aa6b5", "#d94f70", "#7bbf4a"], pants: ["#3b5b9a", "#4a4f5c"], boots: ["#f4f1ea"], hat: ["cap", "hair"], cap: ["#e2453c", "#2f7f86", "#d9a53a"], build: "kid" },
    teen: { style: "jacket", jacket: ["#2f7f86", "#8a3b6a", "#4a6ad9"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], pants: ["#2b2f3a"], boots: ["#f4f1ea"], hat: ["hair"] },
  },
  school: {
    adult: { style: "jacket", jacket: ["#7a5a3a", "#4a6a8a", "#6a7a4a"], shirt: [WHITE], tie: ["#8a3b2a", "#22304f"], pants: DARK, boots: ["#3a2a22"] },
    kid: { style: "jacket", jacket: ["#2f4f8f", "#8f2f3f", "#2f6f4f"], shirt: [WHITE], tie: ["#e8c45a", "#d94f3a"], pants: ["#2b2f3a", "#4a4f5c"], boots: ["#1d1d22", "#f4f1ea"], hat: ["hair"], build: "kid" },
    teen: { style: "jacket", jacket: ["#d94f70", "#3aa6b5", "#f08a2c"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], pants: ["#2b2f3a"], boots: ["#f4f1ea"], hat: ["hair"] },
  },
  shop: {
    adult: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#3f7fcf", "#c4585a", "#5f9a80", "#d9a53a"], pants: DARK, boots: ["#3a2a22"], hat: ["cap", "hair"], cap: ["#3f7fcf", "#c4585a", "#d9a53a"] },
    staff: { style: "overalls", jacket: [WHITE], bib: ["#3f7fcf", "#c4585a", "#5f9a80"], pants: DARK, boots: ["#3a2a22"], hat: ["cap"], cap: ["#3f7fcf", "#c4585a"] },
    boss: { style: "jacket", jacket: ["#3a4a3a", "#4a3a2a"], shirt: [WHITE], tie: ["#b3262c"], pants: DARK, boots: ["#1d1d22"], build: "stout" },
  },
  cafe: {
    adult: { style: "overalls", jacket: ["#f4f1e6"], bib: ["#6a4a2a", "#2f6f5a", "#8a3b2a"], pants: ["#2b2f3a"], boots: ["#3a2a22"], hat: ["hair"] },
    staff: { style: "overalls", jacket: ["#f4f1e6"], bib: ["#6a4a2a", "#2f6f5a", "#8a3b2a"], pants: ["#2b2f3a"], boots: ["#3a2a22"], hat: ["hair"] },
    worker: { style: "jacket", jacket: ["#d9a53a", "#3aa6b5", "#c4585a", "#8a73b8"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], pants: ["#3b3f52"], boots: ["#5a3b2a"] },
  },
  hospital: {
    adult: { style: "jacket", jacket: ["#f4f7fa"], shirt: ["#3aa6b5", "#5f9a80"], pants: ["#3b4a5a", "#2b2f3a"], boots: ["#f4f1ea", "#1d1d22"] },
    boss: { style: "jacket", jacket: ["#f4f7fa"], shirt: ["#2f6fb5"], tie: ["#22304f"], pants: ["#2b2f3a"], boots: ["#1d1d22"], build: "stout" },
    staff: { style: "jacket", jacket: ["#3aa6b5", "#5f9a80", "#4a86c5"], shirt: [WHITE], pants: ["#3aa6b5", "#5f9a80", "#4a86c5"], boots: ["#f4f1ea"] },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#d94f70"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], build: "kid", hat: ["hair"] },
    elder: { style: "jacket", jacket: ["#9ab0c4", "#c4b49a"], shirt: [WHITE], pants: ["#5a6070"], boots: ["#5a3b2a"], hair: HAIR_OLD, build: "stout" },
  },
  street: {
    adult: { style: "jacket", jacket: ["#d96a3a", "#3aa6b5", "#7b5ac9", "#c4585a", "#5f9a80", "#d9a53a", "#4a86c5"], shirt: [WHITE, "#e8eef7", "#f2e6d8"], pants: ["#2b2f3a", "#3b5b9a", "#5a5048"], boots: ["#f4f1ea", "#3a2a22", "#1d1d22"] },
    kid: { style: "overalls", jacket: [WHITE, "#f2e6d8"], bib: ["#f08a2c", "#7bbf4a", "#d94f70"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], hat: ["cap"], cap: ["#e2453c", "#2f7f86"], build: "kid" },
    elder: { style: "jacket", jacket: ["#8a6a4a", "#6a7a8a"], shirt: [WHITE], pants: ["#4a4f5c"], boots: ["#3a2a22"], hair: HAIR_OLD, build: "stout" },
  },
  workshop: {
    adult: { style: "overalls", jacket: ["#d9a53a", "#e8e0d0", "#8aa0b8"], bib: ["#3f7fcf", "#d96a3a", "#5f9a80", "#8a8a90"], pants: ["#3b4a5a", "#5a5048"], boots: ["#3a2a22", "#1d1d22"], hat: ["cap"], cap: ["#d9a53a", "#e2453c", "#3f7fcf"] },
    boss: { style: "jacket", jacket: ["#4a4f5c", "#5a4a3a"], shirt: ["#e8e0d0"], pants: ["#2b2f3a"], boots: ["#1d1d22"], hat: ["cap"], cap: ["#d9a53a"], build: "stout" },
    kid: { style: "overalls", jacket: ["#f08a2c", "#3aa6b5"], bib: ["#3f7fcf"], pants: ["#3b5b9a"], boots: ["#f4f1ea"], hat: ["cap"], cap: ["#e2453c"], build: "kid" },
  },
};

const lookFor = (theme: Exclude<Theme, "pirate" | "roman">, role: Role): Look => {
  const w = LOOKS[theme];
  return w[role] ?? (role === "teen" || role === "staff" ? w.worker : undefined) ?? w.adult;
};

// ---------------- colour helpers ----------------
const rgb = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const dist = (a: string, b: string) => { const A = rgb(a), B = rgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

// ---------------- generation ----------------
const mix32 = (a: number, b: number) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ b) >>> 0;
/** one outfit for (theme, role); `salt` only changes the roll (makeCast uses it to retry when two characters look alike) */
/** `gender` omitted = a coin flip from the seed; "f" gets women's hair (see WOMEN_CUTS), "m" the men's cuts */
export const makeOutfit = (theme: Theme, role: Role, seed: number, salt = 0, gender?: Gender): Outfit => {
  const r = mulberry32(mix32(mix32(seed, videoSeed(theme + "|" + role)), salt));
  const headShape = pick(r, SHAPES), cut = pick(r, CUTS);
  if (theme === "pirate") {
    const kid = role === "kid" || role === "teen", boss = role === "boss";
    const hairC = pick(r, HAIR), hatCol = pick(r, ["#2a2630", "#4a3326", "#22304f", "#3a2a22"]);
    return {
      ...(kid ? KID : {}), style: "pirate", ...(boss ? { build: "stout" as Build } : {}),
      jacket: pick(r, ["#b3262c", "#2f7f86", "#d9a53a", "#6b3fa0", "#2f6f4f", "#8a5a2a"]), shirt: WHITE, trim: pick(r, ["#22304f", "#b3262c", "#2f7f86"]),
      pants: "#2a2630", boots: pick(r, ["#3a2a22", "#5a3b2a"]), hat: "tricorn", hatCol, hair: hairC, hairStyle: pick(r, ["wavy", "curls"] as const),
      ...(kid ? {} : { beard: r() < 0.7 ? hairC : undefined, cutlass: r() < 0.7, eyepatch: boss && r() < 0.6 }), headShape,
    };
  }
  if (theme === "roman") {   // v17.2: Roman-era cast (own designs, ported from the roman-v2 study). staff = legionary, elder = old veteran, boss = king or senator, worker = craftsman, rest = civilians
    const female = gender ? gender === "f" : r() < 0.5, hairC = pick(r, HAIR), sandal = pick(r, ["#7a4a2a", "#5a3b2a", "#3a2a22"]);
    const tunic = pick(r, ["#4f7fb8", "#d9a441", "#5d8a3a", "#a8553c", "#3f6a6f", "#8a5d3b", "#7b5ac9", "#c25a7a"]);
    const base: Outfit = { style: "roman", jacket: tunic, pants: shade(tunic, 0.55), boots: sandal, headShape, gender: female ? "f" : "m" };   // legs: a darker shade of the tunic
    const withHair = (o: Outfit, f: boolean): Outfit => {
      const out: Outfit = { ...o, hat: "hair", hair: hairC };
      if (f) { out.hairCut = pick(r, role === "kid" ? GIRL_CUTS : WOMEN_CUTS); out.hairTie = pick(r, TIES); } else out.hairCut = cut;
      return out;
    };
    const man: Outfit = { ...base, gender: "m" };
    switch (role) {
      case "staff": return { ...man, jacket: pick(r, ["#b8322f", "#a02a2f", "#c0432f"]), cape: pick(r, ["#8f2228", "#6e2430"]), hat: "galea", hatCol: pick(r, ["#d2372f", "#d2372f", "#2f4fa0", "#e8c45a"]), armor: "legion", skirt: true, pants: "#7a3a2c" };
      case "elder": return { ...man, jacket: "#9c4a3c", cape: "#6e3330", hat: "galea_old", armor: "old", skirt: true, beard: "#f4f1ea", brows: "#f4f1ea", build: "stout", pants: "#5a2e2a" };
      case "boss": return r() < 0.5
        ? { ...man, pants: "#4a2a6a", jacket: "#5b2a86", cape: "#b3202c", hat: "crown", fur: true, skirt: true, build: "stout", beard: pick(r, ["#b4642a", "#7a4a2a", "#3a2a22"]), beardScale: 0.62, locks: pick(r, ["#9a5a2a", "#5a3b2a"]) }
        : withHair({ ...man, pants: "#8a8790", skirt: true, jacket: "#f1ead8", toga: pick(r, ["#6b3c8f", "#8f2228", "#2f4fa0"]), build: "stout" }, false);
      case "worker": {
        const capped = r() < 0.6, o = withHair(man, false);
        return { ...o, ...(capped ? { hat: "cap", cap: pick(r, ["#c2733a", "#5b4a8a", "#3f6a6f"]) } : {}), apron: pick(r, ["#d8c9a6", "#c9b48a"]), ...(r() < 0.4 ? { moustache: hairC } : {}) };
      }
      default: {
        const o = withHair(base, female);
        if (role === "kid") return { ...o, build: "kid" };
        return female ? { ...o, dress: pick(r, ["#c25a7a", "#d9a441", "#4f7fb8"]) } : o;
      }
    }
  }
  const L = lookFor(theme, role), hat = pick(r, L.hat ?? ["hair"]);
  const female = gender ? gender === "f" : r() < 0.5;
  const o: Outfit = {
    style: L.style, jacket: pick(r, L.jacket), pants: pick(r, L.pants), boots: pick(r, L.boots),
    hat, hair: pick(r, L.hair ?? HAIR), headShape,
    ...(L.build ? { build: L.build } : {}),
  };
  o.gender = female ? "f" : "m";
  if (female) { o.hairCut = pick(r, role === "kid" ? GIRL_CUTS.filter((c) => hat === "hair" || c !== "bun") : hat === "hair" ? WOMEN_CUTS : WOMEN_HAT_CUTS); o.hairTie = pick(r, TIES); }
  else if (hat === "hair") o.hairCut = cut;
  if (hat !== "hair") o.cap = pick(r, L.cap ?? [o.jacket]);                 // every hat except hair takes its colour from `cap`
  if (hat !== "hair" && L.hatCol) o.hatCol = pick(r, L.hatCol);
  if (L.goggles && r() < 0.85) o.goggles = pick(r, L.goggles);
  if (L.emblems) { o.emblem = pick(r, L.emblems); if (r() < 0.5) o.emblemTri = pick(r, ["#d8b84a", "#2f6f4f", "#2b2f3a"]); }
  if (!female && L.stache && r() < L.stache) { o.moustache = o.hair; o.mustacheCurl = !!L.curl && r() < L.curl; }
  if (L.monocle && r() < L.monocle) o.monocle = true;
  if (L.shirt) o.shirt = pick(r, L.shirt);
  if (L.tie && r() < 0.8) o.scarf = pick(r, L.tie);          // a scarf triangle on the chest reads as a tie on a jacket
  if (L.bib) o.bib = pick(r, L.bib);
  if (L.trim) o.trim = pick(r, L.trim);
  return o;
};

/** a whole cast for one theme: every outfit has its own jacket colour and its own head + hair combination */
/** `genders[i]` (optional) fixes role i as "f" or "m"; leave it out for a random mix */
export const makeCast = (theme: Theme, roles: Role[], seed: number, genders?: (Gender | undefined)[]): Outfit[] => {
  const out: Outfit[] = [];
  roles.forEach((role, i) => {
    let best: Outfit | null = null, bestScore = -1;
    for (let salt = 0; salt < 40; salt++) {
      const o = makeOutfit(theme, role, mix32(seed, i + 1), salt, genders?.[i]);
      const far = Math.min(99, ...out.map((p) => dist(p.jacket, o.jacket)));
      const sameHead = out.some((p) => p.headShape === o.headShape && p.hairCut === o.hairCut && p.hair === o.hair);
      const score = far - (sameHead ? 60 : 0);
      if (score > bestScore) { best = o; bestScore = score; }
      if (far >= 90 && !sameHead) break;
    }
    out.push(best!);
  });
  return out;
};

// ---------------- cache key + theme check ----------------
const keys = new WeakMap<Outfit, string>();
/** stable key of everything that changes the drawing; put it in every sprite cache key so an edited outfit never shows a stale card */
export const outfitKey = (o: Outfit): string => {
  let k = keys.get(o);
  if (k === undefined) { k = videoSeed(JSON.stringify(o, Object.keys(o).sort())).toString(36); keys.set(o, k); }
  return k;
};

const PERIOD_GEAR: (keyof Outfit)[] = ["rifle", "sword", "sash", "eyepatch", "cutlass", "beard"];
const ROMAN_GEAR: (keyof Outfit)[] = ["armor", "cape", "toga", "fur", "skirt", "locks", "brows"];
const MODERN_HATS = ["helmet", "headset", "flatcap", "peaked", "boater", "tophat", "bonnet"];
/** problems of an outfit for the given theme (empty = fine): pirate / soldier gear outside a pirate story, Roman gear outside a roman story, modern clothes in a roman story */
export const checkOutfit = (theme: Theme, o: Outfit): string[] => {
  if (theme === "pirate") return [];
  const roman = theme === "roman";
  const bad: string[] = PERIOD_GEAR.filter((k) => !!o[k] && !(roman && k === "beard")).map(String);
  if (o.style === "pirate") bad.push("style:pirate");
  if (o.hat === "tricorn" || o.hat === "shako" || o.hat === "shako_tall") bad.push(`hat:${o.hat}`);
  if (o.patch === "skull") bad.push("patch:skull");
  if (roman) {
    if (o.hat && MODERN_HATS.includes(o.hat)) bad.push(`hat:${o.hat}`);
    if (o.style && o.style !== "roman") bad.push(`style:${o.style}`);
  } else {
    bad.push(...ROMAN_GEAR.filter((k) => !!o[k]).map(String));
    if (o.hat === "galea" || o.hat === "galea_old" || o.hat === "crown") bad.push(`hat:${o.hat}`);
    if (o.style === "roman") bad.push("style:roman");
  }
  return bad.length ? [`outfit does not fit theme "${theme}": ${bad.join(", ")}`] : [];
};
