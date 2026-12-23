// FOLLOW BUILDING BLOCKS (the narrator's FOLLOW and REACT jobs, docs/narrator.md): a camera that stays with a character.
//   - while a character ACTS (sweeps, climbs, drives, shoots, runs ...) the camera tracks it from the side, from behind or over the shoulder: the face need not be visible
//   - the moment a character TALKS (CharSpec.talk) the camera glides to the FRONT of the speaker and frames the face (talkBeats)
// Everything is a pure function of the frame, built on the same CharSpec the choreography uses (choreo.ts), so the camera follows what castAt() draws.
//
//   beats: (a) => mergeBeats(actBeats(a, [ANA]), talkBeats(a, [ANA, BEN]))          // `a` = the first frame of the shot; CharSpec frames are shot-local
//   or by hand: { word: a + 40, s: follow(figure(ANA, a), { rel: 90, dist: 3.2 }) }
//
// Frame conventions: a camera function receives the ABSOLUTE frame; a CharSpec works in shot-local frames; `figure(spec, a)` converts.
// Azimuth: radians around Y, 0 = +z (the same compass as CharSpec.facing and turnTo()).
import type { CamFn, V3 } from "./camera";
import type { Beat } from "./landhold";
import { facingAt, type CharSpec } from "./character";
import { actAt, riseAt, type ActKey, type ActKind } from "./actions";

export type Fig = { pos: V3; /** the way the body points */ face: number; /** the way it moves (= face when it stands) */ heading: number; moving: boolean; speed: number };
export type FigFn = (f: number) => Fig;

const { sin, cos, atan2, PI, hypot, min, max } = Math;
const clamp01 = (x: number) => max(0, min(1, x));
const wrap = (a: number) => atan2(sin(a), cos(a));
const dir = (az: number): V3 => [sin(az), 0, cos(az)];
const rad = (d: number) => (d * PI) / 180;

/** where a character is at a shot-local frame: position (with the height of a climb), the way it faces and whether it moves */
export const figureAt = (s: CharSpec, lf: number): Fig => {
  const p = s.position, w = s.walk;
  let x = p[0], z = p[2], moving = false, heading = facingAt(s, lf), speed = 0;
  if (!w && s.look) heading = atan2(s.look[0] - x, s.look[1] - z);
  if (w) {
    const t = clamp01((lf - w.start) / Math.max(1, w.end - w.start)), dx = w.to[0] - w.from[0], dz = w.to[1] - w.from[1];
    x = w.from[0] + dx * t; z = w.from[1] + dz * t; moving = lf > w.start && lf < w.end;
    const walkHeading = atan2(dx, dz);
    if (lf <= w.end) heading = walkHeading; else if (s.look) heading = atan2(s.look[0] - x, s.look[1] - z); else if (s.facing !== undefined || s.turns?.length) heading = facingAt(s, lf); else heading = walkHeading;
    speed = moving ? hypot(dx, dz) / Math.max(1, w.end - w.start) : 0;
  }
  return { pos: [x, p[1] + riseAt(s.acts, lf), z], face: heading, heading, moving, speed };
};
/** the figure of a CharSpec as a function of the ABSOLUTE frame, for a shot that starts at frame `a` */
export const figure = (s: CharSpec, a: number): FigFn => (f) => figureAt(s, f - a);

/** an angle smoothed over the past: a pure function of the frame (it replays the last `n` frames), so a figure that stops walking and turns does not make the lens jump */
const smoothAngle = (get: (f: number) => number, f: number, n = 36, k = 0.16) => {
  let a = get(f - n);
  for (let g = f - n + 1; g <= f; g++) a += wrap(get(g) - a) * k;
  return a;
};

export type FollowOpt = {
  /** where the lens stands round the figure, DEGREES from the way it faces: 0 = in front (sees the face), 90 / -90 = a profile (the side it faces toward the right / left of the picture), 180 = behind (the back) */ rel?: number;
  /** metres from the figure to the lens (the framing: 2.2 close, 3.2 medium, 5 wide) */ dist?: number;
  /** height of the lens above the figure's feet */ h?: number;
  /** vertical field of view */ fov?: number;
  /** height of the look point above the figure's feet (default 1.15 = the chest) */ lookH?: number;
  /** metres the look point is ahead of the figure in the way it faces: the lens sees where it is going / where it aims */ lead?: number;
  /** the camera trails the figure by this many frames (a held lens that never quite catches up) */ lag?: number;
  /** relative azimuth follows the HEADING (default) or the way the body FACES */ by?: "heading" | "face";
};

/** the lens stays with the figure at a fixed angle round it: tracking, chasing, riding beside. `by: "heading"` keeps the angle to the way it MOVES. */
export const follow = (fig: FigFn, o: FollowOpt = {}): CamFn => (f) => {
  const rel = rad(o.rel ?? 90), dist = o.dist ?? 3.2, h = o.h ?? 1.4, lag = o.lag ?? 0, lookH = o.lookH ?? 1.15, lead = o.lead ?? 0;
  const me = fig(f - lag), az0 = smoothAngle((g) => (o.by === "face" ? fig(g).face : fig(g).heading), f);
  const az = az0 + rel, d = dir(az0);
  const look: V3 = [me.pos[0] + d[0] * lead, me.pos[1] + lookH, me.pos[2] + d[2] * lead], c = dir(az);
  return { pos: [me.pos[0] + c[0] * dist, me.pos[1] + h, me.pos[2] + c[2] * dist], look, fov: o.fov ?? 40 };
};
/** the FRONT of the figure: the lens on the side it faces, a little off axis (`spread` degrees, sign = which side), looking at the face. For talking. */
export const front = (fig: FigFn, o: { dist?: number; h?: number; fov?: number; spread?: number; lookH?: number } = {}): CamFn =>
  follow(fig, { rel: o.spread ?? 18, dist: o.dist ?? 2.2, h: o.h ?? 1.55, fov: o.fov ?? 34, lookH: o.lookH ?? 1.5, by: "face" });
export const profile = (fig: FigFn, o: FollowOpt & { side?: 1 | -1 } = {}): CamFn => follow(fig, { ...o, rel: 90 * (o.side ?? 1), by: "face" });
export const behind = (fig: FigFn, o: FollowOpt = {}): CamFn => follow(fig, { by: "face", ...o, rel: 180 + (o.rel ?? 0) });

/** the angle between the way a figure faces and the direction to a camera at `cam` (radians, 0 = the camera is square in front of it): the FACETALK number */
export const frontAngle = (fig: Fig, cam: V3) => Math.abs(wrap(atan2(cam[0] - fig.pos[0], cam[2] - fig.pos[2]) - fig.face));

// ------------------------------------------------------------------------------------------------------------------------------ beats
/** the default framing of each action: where the lens stands (`rel` degrees from the figure's facing), how far, how high, what it looks at */
export const ACT_CAM: Record<ActKind, FollowOpt & { note: string }> = {
  // the frame is portrait (9:16): its horizontal half-angle is only about 12 degrees at fov 40, so a figure stays in the picture only if the look point stays near it:
  // keep `lead` small for a profile (it moves the look point sideways in the picture) and large only when the lens is behind the figure (the lead then runs into the depth)
  sweep: { rel: 80, dist: 3.4, h: 1.35, fov: 40, lookH: 0.95, note: "a profile at hip height: the whole stroke of the broom" },
  climb: { rel: 165, dist: 3.6, h: 0.9, fov: 46, lookH: 1.3, lead: 0.3, note: "from behind and below, rising with the climber" },
  drive: { rel: 60, dist: 6.5, h: 1.5, fov: 46, lookH: 1.0, lead: 0.4, note: "from the front quarter of the vehicle, ahead of it" },
  shoot: { rel: 190, dist: 3.2, h: 1.6, fov: 42, lookH: 1.45, lead: 3.5, note: "over the shoulder, from behind and to the right: the gun and what it points at (Ana at the left of the picture)" },
  run: { rel: 90, dist: 4.4, h: 1.3, fov: 44, lookH: 1.0, lead: 0.5, note: "a tracking profile, the lens a little ahead" },
  hammer: { rel: 75, dist: 3.2, h: 1.4, fov: 40, lookH: 1.15, note: "a profile: the arc of the blow and what it hits" },
  dig: { rel: 70, dist: 3.2, h: 1.3, fov: 40, lookH: 0.9, note: "a 3/4 profile low enough to see the blade go in" },
  push: { rel: 95, dist: 3.8, h: 1.3, fov: 42, lookH: 1.05, lead: 0.4, note: "a profile: the arms, the lean, the load" },
  carry: { rel: 40, dist: 3.4, h: 1.4, fov: 40, lookH: 1.1, lead: 0.3, note: "a front 3/4 that walks back in front of the carrier" },
  throw: { rel: 90, dist: 3.6, h: 1.4, fov: 42, lookH: 1.2, lead: 0.6, note: "a profile: the windup, the release and where it goes" },
};
/** which SIDE of the figure the lens takes (+1 / -1 times `rel`): the one that puts the lens nearer to `toward` (default: far out on the +z side, the side the opening camera of a shot is on by convention).
 *  Without it a profile can swing to the far side of the scene and the lens flies through the set to get there. Decided once, at frame `f`, so the side never flips during a follow. */
export const pickSide = (fig: FigFn, o: FollowOpt, f: number, toward?: V3): 1 | -1 => {
  const me = fig(f), rel = rad(o.rel ?? 90), dist = o.dist ?? 3.2, t = toward ?? [me.pos[0], 0, me.pos[2] + 1000];
  const at = (sg: number) => [me.pos[0] + sin(me.face + sg * rel) * dist - t[0], me.pos[2] + cos(me.face + sg * rel) * dist - t[2]];
  const d = (v: number[]) => hypot(v[0], v[1]);
  return d(at(1)) <= d(at(-1)) + 1e-9 ? 1 : -1;
};
export const mergeBeats = (...lists: Beat[][]): Beat[] => lists.flat().sort((p, q) => p.word - q.word);

/** one beat per action of every character: the lens lands LEAD frames before the action starts and then FOLLOWS the figure while it acts. `a` = first frame of the shot; override a framing per character id: opt[id][kind] */
export const actBeats = (a: number, chars: CharSpec[], opt: { dur?: number; frames?: Record<string, Partial<Record<ActKind, FollowOpt>>>; only?: string[]; /** the side of the scene the lens stays on (a point): default far out on +z; give the opening camera's side if it is elsewhere */ toward?: V3; /** no beat before this many frames into the shot: the shot opens on a framing of your own (an establishing wide) */ after?: number } = {}): Beat[] => {
  const out: Beat[] = [];
  for (const c of chars) {
    if (opt.only && !opt.only.includes(c.id)) continue;
    for (const k of c.acts ?? []) {
      const fig = figure(c, a), word = a + Math.max(k.from, opt.after ?? 0), fo = { ...ACT_CAM[k.kind], ...(opt.frames?.[c.id]?.[k.kind] ?? {}) }, sg = pickSide(fig, fo, word, opt.toward);
      out.push({ word, s: follow(fig, { ...fo, rel: (fo.rel ?? 90) * sg, by: "face" }), dur: opt.dur ?? 40 });
    }
  }
  return out;
};

/** one beat per TALK window of every character (CharSpec.talk): the lens lands LEAD frames before the first word on the FRONT of the speaker and holds there for the whole window.
 *  A talk window shorter than `min` frames is skipped (a word, a laugh). Two speakers in turn: the lens glides from one face to the other (`dur` frames) and never crosses the line between them. */
export const talkBeats = (a: number, chars: CharSpec[], opt: { dist?: number; h?: number; fov?: number; spread?: number; dur?: number; min?: number; lookH?: number; cutAbove?: number } = {}): Beat[] => {
  const minLen = opt.min ?? 12, cutAbove = opt.cutAbove ?? 1.6, speakers = chars.filter((c) => (c.talk ?? []).length);
  const wins = speakers.flatMap((c) => (c.talk ?? []).filter(([t0, t1]) => t1 - t0 >= minLen).map(([t0]) => ({ c, t0 }))).sort((p, q) => p.t0 - q.t0);
  return wins.map(({ c, t0 }, i) => {
    // the spread leans toward the other speaker's side so the two faces keep their sides on the screen (the axis rule of dialogue)
    const other = speakers.find((o) => o.id !== c.id), sgn = other ? (other.position[0] >= c.position[0] ? -1 : 1) : 1;
    const prev = i > 0 && wins[i - 1].c.id !== c.id ? wins[i - 1].c : null;
    // two faces farther apart than `cutAbove` metres: a glide between them is a swoop in the narrow portrait frame, so the switch is a CUT on the speaker change (budget: 1 per 10 s, lint CUTS)
    const far = prev ? Math.hypot(figureAt(prev, t0).pos[0] - figureAt(c, t0).pos[0], figureAt(prev, t0).pos[2] - figureAt(c, t0).pos[2]) > cutAbove : false;
    return { word: a + t0, s: front(figure(c, a), { dist: opt.dist, h: opt.h, fov: opt.fov, spread: (opt.spread ?? 18) * sgn, lookH: opt.lookH }), dur: opt.dur ?? 18, ...(far ? { cut: true } : {}) } as Beat;
  });
};

/** the actions of every figure that are playing at shot-local frame `lf` (for the lints): [{ who, kind }] */
export const actingAt = (chars: CharSpec[], lf: number) => chars.flatMap((c) => { const h = actAt(c.acts as ActKey[] | undefined, lf); return h ? [{ who: c.id, kind: h.key.kind }] : []; });
