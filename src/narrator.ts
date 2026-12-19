// NARRATOR CAMERA (v26): the lens is the narrator's pointing finger. A film with a voiceover is not about what the actors do, it is about what the SENTENCE says:
// every phrase of the script gets one `Cue` = one thing to look at (the target), how big it is in the picture (the size) and from where. The camera lands on it
// LEAD frames before the word and keeps it framed (it tracks a walking target) until the next phrase. Nobody has to "act in the frame": the sentence decides.
//
//   beats: (a) => narrate(a, [
//     { word: 0,   target: [0, 1.2, -2], size: "wide",   note: "the house asleep: the room" },
//     { word: 91,  target: figureOf(ILHAM, a),            size: "medium", note: "Ilham kecil" },
//     { word: 240, target: [TREE_X, 1.4, -2.7],           size: "close",  from: -30, avoid: [figureOf(AYAH, a)], note: "the cut in the bark" },
//   ])
//
// Portrait math (9:16): the horizontal field is only 0.5625 x the vertical one, so a subject W metres wide needs the lens at  dist = W/2 * margin / tan(hhalf).
// `narrate` does that sum for you from `size` (or `width`), for every target at every frame, so nothing is cut off. Several targets are all kept in the picture.
// `avoid` lists figures that must not stand between the lens and the target (a person in front of the thing the sentence is about): the lens steps round them.
// Every cue is registered in MARKS: tools/motion.mjs lints it (NARRFRAME: the target is in the picture and unblocked) instead of the actor-centred ACTFRAME.
import type { CamFn, V3 } from "./camera";
import { ASPECT } from "./camera";
import type { Beat } from "./landhold";
import { LEAD, MOVE } from "./landhold";
import type { FigFn } from "./followcam";

const { sin, cos, tan, atan, hypot, max, min, PI } = Math;
const rad = (d: number) => (d * PI) / 180;
const SIZES = {
  //            fov  width (m): the part of the picture the target's width may fill (portrait, 1 = the whole width)  height (m)
  wide:   { fov: 52, width: 5.0, height: 3.2 },   // a place: the whole room, the path, the garden
  medium: { fov: 42, width: 2.4, height: 2.2 },   // a person or an object group, head to knee
  close:  { fov: 34, width: 1.2, height: 1.2 },   // a face, a hand, one detail of a thing
  insert: { fov: 28, width: 0.5, height: 0.6 },   // an object that fills the frame: a cup, a cut in bark
} as const;
export type NarrSize = keyof typeof SIZES;

/** a point, or a function of the ABSOLUTE frame (a moving thing), or a figure (figure() of followcam.ts) with the height `h` above its feet (default 1.15, the chest) */
export type Target = V3 | ((f: number) => V3) | { fig: FigFn; h?: number };
export type Cue = {
  /** the frame of the word that names the target: the lens LANDS LEAD frames before it (the first cue of a leg lands on `a`) */ word: number;
  /** what the sentence points at; several = all of them stay in the picture */ target: Target | Target[];
  /** how big it is in the picture (default medium) */ size?: NarrSize;
  /** width of the target in metres when `size` does not fit it (a wide tree, two cups 0.9 m apart) */ width?: number;
  /** compass azimuth (degrees, 0 = the lens on the +z side looking toward -z, 90 = on the +x side) of the lens round the target (default 0) */ from?: number;
  /** height of the lens above the target's centre (default 0.2 m: an eye-level look that does not look down on things) */ lift?: number;
  /** figures that must not hide the target: the lens turns away in 15 degree steps (up to 75) until the line is clear */ avoid?: Target[];
  /** radius of an avoided figure in metres (default 0.45: a body with a hat) */ clear?: number;
  /** frames of the move into this cue (default MOVE = 30) */ dur?: number; cut?: boolean;
  /** why: what the sentence says and what this picture shows */ note?: string;
};
/** what the lint sees: the cue in absolute frames, with the same functions the lens uses */
export type Mark = { a: number; b: number; /** frames of the glide into the NEXT cue (the lint does not count them) */ leave: number; word: number; targets: ((f: number) => V3)[]; avoid: ((f: number) => V3)[]; clear: number; cam: CamFn; note?: string; size: NarrSize };
export const MARKS: Mark[] = [];

const asFn = (t: Target): ((f: number) => V3) => (typeof t === "function" ? t : Array.isArray(t) ? () => t : (f) => { const p = t.fig(f).pos; return [p[0], p[1] + (t.h ?? 1.15), p[2]]; });

/** the distance at which a box of `w` x `h` metres fills the picture of a lens with vertical field `fov` (margin 1.15: a little air round it) */
export const fitDist = (w: number, h: number, fov: number, margin = 1.15) => {
  const vh = tan(rad(fov) / 2), hh = vh * ASPECT;
  return max(0.8, (w / 2) * margin / hh, (h / 2) * margin / vh);
};
/** is the segment lens -> target blocked by a body at `p` of radius `r`? (ground plane, the body must be between them) */
export const blocked = (cam: V3, target: V3, p: V3, r = 0.45) => {
  const dx = target[0] - cam[0], dz = target[2] - cam[2], l2 = dx * dx + dz * dz; if (l2 < 1e-6) return false;
  const t = ((p[0] - cam[0]) * dx + (p[2] - cam[2]) * dz) / l2; if (t < 0.05 || t > 0.97) return false;
  return hypot(cam[0] + dx * t - p[0], cam[2] + dz * t - p[2]) < r;
};

const lens = (c: Cue): CamFn => {
  const ts = (Array.isArray(c.target) && c.target.length && typeof c.target[0] !== "number" ? (c.target as Target[]) : [c.target as Target]).map(asFn);
  const av = (c.avoid ?? []).map(asFn), sz = SIZES[c.size ?? "medium"], r = c.clear ?? 0.45;
  return (f) => {
    const ps = ts.map((t) => t(f));
    const lo: V3 = [min(...ps.map((p) => p[0])), min(...ps.map((p) => p[1])), min(...ps.map((p) => p[2]))], hi: V3 = [max(...ps.map((p) => p[0])), max(...ps.map((p) => p[1])), max(...ps.map((p) => p[2]))];
    const mid: V3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const w = max(c.width ?? sz.width, hypot(hi[0] - lo[0], hi[2] - lo[2]) + sz.width * 0.35), h = max(sz.height, hi[1] - lo[1] + sz.height * 0.5);
    const dist = fitDist(w, h, sz.fov), base = c.from ?? 0, a0 = av.map((g) => g(f));
    const at = (deg: number): V3 => [mid[0] + sin(rad(deg)) * dist, mid[1] + (c.lift ?? 0.2), mid[2] + cos(rad(deg)) * dist];
    let az = base;
    if (a0.length) for (const k of [0, 15, -15, 30, -30, 45, -45, 60, -60, 75, -75]) { const p = at(base + k); if (!a0.some((q) => blocked(p, mid, q, r)) && !ps.some((t) => a0.some((q) => blocked(p, t, q, r)))) { az = base + k; break; } }
    return { pos: at(az), look: mid, fov: sz.fov };
  };
};

/** cues -> beats for onetake.ts / landhold.ts `beats: (a) => ...`. Cues are registered in MARKS for the lint. `a` = the first frame of the leg (the first cue lands there); `end` = the last frame of the leg */
export const narrate = (a: number, cues: Cue[], end?: number): Beat[] => {
  const out: Beat[] = [];
  cues.forEach((c, i) => {
    const cam = lens(c), next = cues[i + 1], from = i ? c.word - LEAD : a, to = next ? next.word - LEAD : end ?? from + 120;
    out.push({ word: i ? c.word : a, s: cam, dur: c.dur ?? MOVE, cut: c.cut });
    const ts = (Array.isArray(c.target) && c.target.length && typeof c.target[0] !== "number" ? (c.target as Target[]) : [c.target as Target]).map(asFn);
    MARKS.push({ a: from, b: to, leave: next ? max(15, next.dur ?? MOVE) : 0, word: c.word, targets: ts, avoid: (c.avoid ?? []).map(asFn), clear: c.clear ?? 0.45, cam, note: c.note, size: c.size ?? "medium" });
  });
  return out;
};
