// v16 CHOREOGRAPHY: every character is a TRACK of timed BEATS (walk, run, act, sit, rise, hop ...). Pure functions of the frame, no THREE, no
// canvas: the same file runs in the browser (cast.ts) and in node (tools/motion.mjs, the "who stands still?" audit).
//
// Why this exists: a card with ONE `gesture` for a whole shot is a still picture with a breathing idle (v15). The story is told by people
// who DO things: they walk to the desk, pick up the paper, hand it over, point at the screen, jump, run out. A track says WHEN each of those
// happens, and `at(f)` returns the full pose of the figure on frame f: where it is, which way it moves, how far its arm is out.
//
//   const KID = actor("kid", [1.5, 0.6], { seated: 0.45, scale: 0.55 })       // starts SITTING on a 0.45 m seat at (x, z)
//     .act("hold", 30, { item: "phone", face: MOM, expr: "grin" })              // 30 frames: looks at the phone... then
//     .act("handsUp", 24, { face: MOM, hops: 2, hopH: 0.12 })                  // jumps up twice cheering at mom ...
//     .rise()                                                                  // stands up (12 f),
//     .run([3.0, 2.4], { carry: "paper", expr: "shock" })                       // runs to her (duration from the speed),
//     .act("reach", 36, { item: "paper", face: MOM })                           // hands her the paper (arm out and back),
//     .walk([2.0, 1.0]);                                                       // and walks off.
//
// Beats chain: each starts where the previous ended (or at `at: frame`, absolute, to land on a narration word; the gap is filled with an
// idle beat that the audit reports). `walk` / `run` get their duration from the speed unless `dur` is given. Sitting / standing is a
// state: `rise()` before walking, `sit(seat)` after.
import type { Gesture, Held, Expr } from "./toon";
import type { IdleAct, Temper } from "./idle";

export type XZ = [number, number];
export type Shape = "static" | "pulse" | "jab" | "outback" | "cycle" | "ping";
export type Mode = "stand" | "sit" | "walk" | "run";

/** the full pose of a figure on one frame (everything the drawing needs; figure.ts turns it into FrontOpts / SideOpts) */
export type Pose = {
  x: number; z: number; /** hop height above the floor, metres */ y: number; scale: number;
  mode: Mode; /** m/s along the ground (0 standing) */ speed: number; /** unit walk direction on the ground */ dir: XZ; /** walk cycle 0..1 (continuous, feet glued) */ phase: number;
  /** seat height in WORLD metres (sit / sitting down), undefined standing */ seat?: number;
  /** the ground point it looks at, or "cam" (a deliberate reaction close-up); undefined = along `dir` */ face?: XZ | "cam";
  gesture?: Gesture; gk: number; item?: Held; /** side-view carry (walking) */ carry?: Held;
  /** FrontOpts.wave -1..1, undefined = no wave */ wave?: number; /** hammer strike 0..1, undefined = no hammer */ hammer?: number; /** side view raised arm 0..1 */ armUp: number;
  expr?: Expr; /** 0/1 mouth toggle for `talk` */ talk: number; look: number; pitch: number; headTilt: number;
  idle: IdleAct; temper: Temper; tag: string; /** beat index in the track, -1 = before the first / after the last */ beat: number;
};

export type ActOpts = {
  /** absolute start frame (default: where the previous beat ended; a later frame leaves an idle gap) */ at?: number;
  /** look / turn toward this ground point [x, z], or "cam" for a reaction close-up (shows the face at the lens) */ face?: XZ | "cam";
  item?: Held; expr?: Expr;
  /** how `gk` moves: static | pulse (smooth up-down) | jab (quick out, settle) | outback (out, hold, back) | cycle (0..1 saw: typing) | ping (0..1..0 triangle) */ shape?: Shape;
  /** cycles per second of the shape (default per gesture, see DEFAULT) */ rate?: number; lo?: number; hi?: number;
  /** hop n times, each `hopH` metres high (default 0.12): jumping for joy, a start, a bump */ hops?: number; hopH?: number;
  /** wave the free hand (no gesture): hello, bye, "over here" */ wave?: boolean; /** swing a hammer (mechanic) */ hammer?: boolean;
  /** mouth toggles while talking; nods / head shakes / glances: face-only life, they do NOT count as body motion in the audit */ talk?: boolean; nod?: boolean; shake?: boolean; glance?: boolean;
  idle?: IdleAct; temper?: Temper; tag?: string;
};
export type WalkOpts = {
  at?: number; /** m/s, default 1.1 walking / 2.6 running */ speed?: number; /** frames (overrides speed) */ dur?: number; /** waypoints between here and `to` */ via?: XZ[];
  carry?: Held; /** raise the free arm and wave / cheer while going */ cheer?: boolean; gesture?: Gesture; item?: Held; expr?: Expr; tag?: string;
};

type Beat = {
  a: number; b: number; kind: "walk" | "act" | "sit" | "rise"; from: XZ; to: XZ; path: XZ[]; len: number; phase0: number; run: boolean; speed: number;
  seated: boolean; seat: number; face?: XZ | "cam"; expr?: Expr; o: ActOpts & WalkOpts; gesture?: Gesture; item?: Held; tag: string;
};

/** natural stride (m) of the v15 walk: 0.44 m per step, 2 steps per cycle (docs: CHANGES.md, v15) */
export const STEP = 0.44;
export const RUN_STRIDE = 1.7;
/** [shape, rate Hz, lo, hi] per gesture: the default way each story action MOVES (a gesture that does not move is a still picture) */
export const DEFAULT: Record<Gesture, [Shape, number, number, number]> = {
  point: ["jab", 1.3, 0.55, 1], reach: ["outback", 0, 0, 1], hold: ["static", 0, 1, 1], type: ["cycle", 3, 0, 1], cross: ["static", 0, 1, 1],
  handsUp: ["pulse", 2.2, 0.5, 1], shrug: ["pulse", 1.1, 0.1, 1], toFace: ["outback", 0, 0, 1], lean: ["static", 0, 1, 1],
  clap: ["ping", 3.2, 0, 1], carry: ["static", 0, 1, 1], swing: ["ping", 1.3, 0, 1],
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n: number) => Math.round(v * n) / n;
const dist = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** trapezoid speed profile: ease in over 14 %, cruise, ease out over 14 % of the time; returns the fraction of the distance covered */
const TRAP = 0.14;
const trap = (u: number) => {
  const x = clamp01(u), v = 1 / (1 - TRAP);          // cruise speed in distance-fractions per unit time
  if (x < TRAP) return (v * x * x) / (2 * TRAP);
  if (x > 1 - TRAP) { const y = 1 - x; return 1 - (v * y * y) / (2 * TRAP); }
  return (v * TRAP) / 2 + v * (x - TRAP);
};

/** the value `gk` takes `t` seconds into a beat of `dur` seconds */
export const animK = (shape: Shape, t: number, dur: number, rate: number, lo: number, hi: number): number => {
  const ph = t * rate, fr = ph - Math.floor(ph);
  switch (shape) {
    case "static": return hi;
    case "pulse": return lo + (hi - lo) * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph));
    case "jab": return lo + (hi - lo) * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 0.6);
    case "outback": { const e = Math.min(0.3 * dur, 0.5), k = smooth(t / e) * smooth((dur - t) / e); return lo + (hi - lo) * k; }
    case "cycle": return fr;
    case "ping": return lo + (hi - lo) * smooth(1 - Math.abs(2 * fr - 1));
  }
};

export class Track {
  beats: Beat[] = [];
  /** the frames this figure exists in (the audit only looks inside); default the whole film */
  span: [number, number] | null = null;
  private pos: XZ; private seated: boolean; private seat: number; private face: XZ | "cam" | undefined; private expr: Expr | undefined; private cum = 0; private dirV: XZ = [0, -1];
  readonly scale: number;
  name: string; private dir0: XZ = [0, -1];
  constructor(name: string, start: XZ, o: { /** seat height (m) = starts seated */ seated?: number; scale?: number; face?: XZ | "cam"; expr?: Expr; dir?: XZ; /** audit: first and last frame it is on screen */ span?: [number, number] } = {}) {
    this.name = name; this.pos = start; this.seated = o.seated !== undefined; this.seat = o.seated ?? 0.45; this.scale = o.scale ?? 1; this.face = o.face; this.expr = o.expr; this.span = o.span ?? null;
    if (o.dir) { this.dirV = o.dir; this.dir0 = o.dir; }
    this.start = start;
  }
  readonly start: XZ;
  /** frame where the last beat ends */
  get end() { return this.beats.length ? this.beats[this.beats.length - 1].b : this.span?.[0] ?? 0; }
  get where(): XZ { return this.pos; }
  /** frames this track is shifted by: `at(f)` plays beat frame f - offset. Beats are written in SHOT-LOCAL frames (frame 0 = first frame of the shot);
   *  `KID.shift(shot.a)` is the same track on the film's absolute frames, for the camera (the camera) */
  offset = 0;
  shift(a: number): Track { const c = Object.create(this) as Track; c.offset = this.offset + a; return c; }
  /** ground position of the figure on frame f, with a height (chest) for the camera: [x, y, z] */
  p3(f: number, h = 1.0): [number, number, number] { const p = this.at(f); return [p.x, p.y + h * this.scale, p.z]; }

  private push(kind: Beat["kind"], a: number, b: number, to: XZ, path: XZ[], run: boolean, speed: number, o: ActOpts & WalkOpts, tag: string, seatedDuring: boolean, gesture?: Gesture, item?: Held) {
    if (a < this.end) console.warn(`action: "${this.name}" beat "${tag}" starts at ${a} before the previous one ends (${this.end})`);
    if (a > this.end && this.beats.length) this.filler(this.end, a);
    else if (a > this.end && !this.beats.length && a > (this.span?.[0] ?? 0)) this.filler(this.span?.[0] ?? 0, a);
    const from = this.pos, len = path.slice(1).reduce((s, p, i) => s + dist(path[i], p), 0);
    if (o.face !== undefined) this.face = o.face;
    if (o.expr !== undefined) this.expr = o.expr;
    const moving = kind === "walk";
    if (moving) this.face = undefined;
    this.beats.push({ a, b, kind, from, to, path, len, phase0: this.cum / (2 * STEP * (run ? RUN_STRIDE : 1)), run, speed, seated: seatedDuring, seat: this.seat, face: this.face, expr: this.expr, o, gesture, item, tag });
    if (moving) { this.cum += len; const d = [to[0] - path[path.length - 2][0], to[1] - path[path.length - 2][1]]; const l = Math.hypot(d[0], d[1]) || 1; this.dirV = [d[0] / l, d[1] / l]; }
    this.pos = to;
  }
  private filler(a: number, b: number) {
    this.beats.push({ a, b, kind: "act", from: this.pos, to: this.pos, path: [this.pos], len: 0, phase0: 0, run: false, speed: 0, seated: this.seated, seat: this.seat, face: this.face, expr: this.expr, o: { idle: "wait" }, tag: "idle (gap)", gesture: undefined });
  }
  /** an action in place for `dur` frames: a gesture that MOVES (see DEFAULT), or null = just listen / wait */
  act(gesture: Gesture | null, dur: number, o: ActOpts = {}): this {
    const a = o.at ?? this.end;
    this.push("act", a, a + Math.max(1, dur), this.pos, [this.pos], false, 0, o, o.tag ?? gesture ?? "wait", this.seated, gesture ?? undefined, o.item);
    return this;
  }
  /** listen / wait / think with the head and weight shifts only (no arm action): use sparingly, the audit counts it as idle */
  idle(dur: number, o: ActOpts = {}): this { return this.act(null, dur, { idle: "listen", ...o }); }
  /** walk to `to` (duration from the speed unless `dur`) */
  walk(to: XZ, o: WalkOpts = {}): this { return this.go(to, false, o); }
  run(to: XZ, o: WalkOpts = {}): this { return this.go(to, true, o); }
  private go(to: XZ, run: boolean, o: WalkOpts): this {
    if (this.seated) { console.warn(`action: "${this.name}" walks while seated: call .rise() first`); this.seated = false; }
    const path = [this.pos, ...(o.via ?? []), to], len = path.slice(1).reduce((s, p, i) => s + dist(path[i], p), 0);
    const v = o.speed ?? (run ? 2.6 : 1.1), dur = o.dur ?? Math.max(6, Math.ceil((len / ((1 - TRAP) * v)) * FPS_DEFAULT));
    const a = o.at ?? this.end;
    this.push("walk", a, a + dur, to, path, run, len / (dur / FPS_DEFAULT), o, o.tag ?? (run ? "run" : "walk"), false, o.gesture, o.item);
    return this;
  }
  /** sit down on a seat of height `seat` metres (default the last one) */
  sit(seat?: number, o: { at?: number; dur?: number; face?: XZ | "cam"; expr?: Expr } = {}): this {
    if (seat !== undefined) this.seat = seat;
    const a = o.at ?? this.end;
    this.push("sit", a, a + (o.dur ?? 12), this.pos, [this.pos], false, 0, o, "sit down", false);
    this.seated = true;
    return this;
  }
  /** stand up from the seat */
  rise(o: { at?: number; dur?: number; face?: XZ | "cam"; expr?: Expr } = {}): this {
    const a = o.at ?? this.end;
    this.push("rise", a, a + (o.dur ?? 12), this.pos, [this.pos], false, 0, o, "stand up", true);
    this.seated = false;
    return this;
  }
  /** hold the last pose idle until frame `f` (the audit reports these as idle gaps: use them only for a figure that is off to the side on purpose) */
  until(f: number): this { if (f > this.end) this.filler(this.end, f); return this; }

  /** the pose on frame f (pure) */
  at(f: number, fps = FPS_DEFAULT): Pose {
    f -= this.offset;
    const B = this.beats;
    const base = (b: Beat | undefined, i: number): Pose => ({ x: this.start[0], z: this.start[1], y: 0, scale: this.scale, mode: this.beats[0]?.seated || (!this.beats.length && this.seated) ? "sit" : "stand", speed: 0, dir: this.dirV, phase: 0,
      seat: this.beats[0]?.seated ? this.beats[0].seat : undefined, face: b?.face, gesture: undefined, gk: 0, armUp: 0, expr: b?.expr, talk: 0, look: 0, pitch: 0, headTilt: 0, idle: "stand", temper: "calm", tag: "idle", beat: i });
    if (!B.length) return base(undefined, -1);
    if (f < B[0].a) { const p = base(B[0], -1); p.face = B[0].face; return p; }
    let i = B.length - 1;
    for (let k = 0; k < B.length; k++) if (f < B[k].b) { i = k; break; }
    const b = B[i], past = f >= b.b, ff = past ? b.b : f;
    const dur = Math.max(1, b.b - b.a), u = clamp01((ff - b.a) / dur), t = (ff - b.a) / fps, tl = dur / fps, o = b.o;
    const p: Pose = { x: b.to[0], z: b.to[1], y: 0, scale: this.scale, mode: b.seated ? "sit" : "stand", speed: 0, dir: this.dirAt(i), phase: 0, face: b.face, expr: b.expr, gk: 0, armUp: 0, talk: 0, look: 0, pitch: 0, headTilt: 0,
      idle: o.idle ?? "stand", temper: o.temper ?? "calm", tag: b.tag, beat: past ? -1 : i };
    if (b.seated) p.seat = b.seat;
    if (b.face && b.face !== "cam" && b.kind !== "walk") { const dx = b.face[0] - b.to[0], dz = b.face[1] - b.to[1], l = Math.hypot(dx, dz); if (l > 0.05) p.dir = [dx / l, dz / l]; }   // a figure that looks at something "heads" that way (cameras: over, close)
    if (past && i === B.length - 1) { p.tag = "idle (end)"; p.idle = "wait"; p.gesture = undefined; p.beat = -1; if (b.kind === "sit") { p.mode = "sit"; p.seat = b.seat; } if (b.kind === "rise") { p.mode = "stand"; p.seat = undefined; } return p; }
    switch (b.kind) {
      case "walk": {
        const d = b.len * trap(u), at = along(b.path, d);
        p.x = at.p[0]; p.z = at.p[1]; p.dir = at.dir; p.mode = b.run ? "run" : "walk"; p.speed = b.speed; p.face = undefined; p.phase = (b.phase0 + d / (2 * STEP * (b.run ? RUN_STRIDE : 1))) % 1;
        p.carry = o.carry; p.gesture = b.gesture; p.item = b.item;
        if (o.carry) { const [g, it] = carryGesture(o.carry); if (!p.gesture) { p.gesture = g; p.item = it; p.gk = 1; } }
        if (o.cheer) p.armUp = 0.7 + 0.3 * Math.sin(2 * Math.PI * 2.5 * t);
        if (b.gesture) { const [sh, rate, lo, hi] = DEFAULT[b.gesture]; p.gk = q(animK(sh, t, tl, rate, lo, hi), 10); }
        p.seat = undefined; p.idle = "stand";
        break;
      }
      case "sit": case "rise": {
        const e = smooth(u), standing = 0.62 * this.scale;               // pelvis height when standing (m)
        p.mode = "sit"; p.seat = b.kind === "sit" ? standing + (b.seat - standing) * e : b.seat + (standing - b.seat) * e;
        if (u >= 1 && b.kind === "rise") { p.mode = "stand"; p.seat = undefined; }
        p.y = 0; p.pitch = 0.3 * Math.sin(Math.PI * u); p.gesture = undefined;
        break;
      }
      default: {   // act in place
        if (b.gesture) {
          const [sh0, rate0, lo0, hi0] = DEFAULT[b.gesture], sh = o.shape ?? sh0, rate = o.rate ?? rate0, lo = o.lo ?? lo0, hi = o.hi ?? hi0;
          p.gesture = b.gesture; p.item = b.item; p.gk = q(animK(sh, t, tl, rate, lo, hi), 10);
        }
        if (o.wave && !b.gesture) p.wave = q(Math.sin(2 * Math.PI * (o.rate ?? 2.6) * t), 8);
        if (o.hammer) p.hammer = q(animK("ping", t, tl, o.rate ?? 2.2, 0, 1), 10);
        if (o.hops) { const n = o.hops, s = (u * n) % 1; p.y = q((o.hopH ?? 0.12) * this.scale * 4 * s * (1 - s), 100); if (!o.temper) p.temper = "lively"; }
        break;
      }
    }
    if (o.talk) p.talk = Math.floor(t * 7.5 + hh(i, 3) * 4) % 3 === 0 ? 0 : 1;
    if (o.nod) p.pitch = q(0.8 * Math.max(0, Math.sin(2 * Math.PI * 1.4 * t)), 4);
    if (o.shake) p.headTilt = q(7 * Math.sin(2 * Math.PI * 2.2 * t), 2);
    if (o.glance) p.look = Math.floor(t / 0.9 + hh(i, 5)) % 2 ? 1 : -1;
    return p;
  }
  private dirAt(i: number): XZ { for (let k = i; k >= 0; k--) { const b = this.beats[k]; if (b.kind === "walk") { const n = b.path.length; const d: XZ = [b.to[0] - b.path[n - 2][0], b.to[1] - b.path[n - 2][1]]; const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; } } return this.dirV0(); }
  private dirV0(): XZ { return this.dir0; }
}
const FPS_DEFAULT = 30;
/** a new character track (named `actor` so it never clashes with camera.ts `track`, the follow-cam) */
export const actor = (name: string, start: XZ, o: ConstructorParameters<typeof Track>[2] = {}) => new Track(name, start, o);

/** which front-view gesture + item draws what a walker carries */
const carryGesture = (c: Held): [Gesture, Held] => c === "box" || c === "paper" ? ["carry", c] : c === "bag" || c === "broom" ? ["lean", c] : ["hold", c];

/** position + direction a distance d along a polyline */
const along = (path: XZ[], d: number): { p: XZ; dir: XZ } => {
  let rest = d;
  for (let i = 1; i < path.length; i++) {
    const L = dist(path[i - 1], path[i]) || 1e-6;
    if (rest <= L || i === path.length - 1) {
      const k = clamp01(rest / L);
      return { p: [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k], dir: [(path[i][0] - path[i - 1][0]) / L, (path[i][1] - path[i - 1][1]) / L] };
    }
    rest -= L;
  }
  return { p: path[path.length - 1], dir: [0, -1] };
};

/** heading of a track on frame f (unit vector on the ground), smoothed over +-8 frames, for cameras that follow */
export const heading = (t: Track, f: number): XZ => {
  const a = t.at(f - 8), b = t.at(f + 8), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
  if (l > 0.02) return [dx / l, dz / l];
  return t.at(f).dir;
};

// ---------------------------------------------------------------- PROP: what does a shot touch? (v17.1, used by tools/motion.mjs, tested by tools/selftest.mjs)
/** gestures that act ON something even without a held item: reach (hand, grab, handle), point (at a thing), type (keys), swing (broom, cloth, brush). Everything else needs an item:
 *  `handsUp`, `clap`, `shrug`, `cross`, `toFace`, `lean`, `hold`, `carry` are the body or the face, not an object (a `toFace` with a pipe / mug has the item). */
export const OBJECT_GESTURES = new Set<string>(["reach", "point", "type", "swing"]);
/** What the beats of `tracks` do inside the shot-local frames a..b-1 (idle gaps are ignored).
 *  touch: contact with an object: a held / carried item, an object gesture (OBJECT_GESTURES), a hammer swing.
 *  body:  the full-body fallback of docs/staging.md section 6 (no object in reach): a walk / run, a hop, sit / rise. Free gestures (handsUp, clap, shrug, wave ...) are neither. */
export const interactions = (tracks: Track[], a: number, b: number): { touch: string[]; body: string[] } => {
  const touch = new Set<string>(), body = new Set<string>();
  for (const t of tracks) for (const bt of t.beats) {
    if (bt.b <= a || bt.a >= b || bt.tag.startsWith("idle")) continue;
    const item = bt.item ?? bt.o.item, carry = bt.o.carry, g = bt.gesture;
    if (item) touch.add(`${g ?? "hold"} + ${item}`);
    if (carry) touch.add(`carry ${carry}`);
    if (g && OBJECT_GESTURES.has(g)) touch.add(g);
    if (bt.o.hammer) touch.add("hammer");
    if (bt.kind === "walk") body.add(bt.run ? "run" : "walk");
    if (bt.kind === "sit" || bt.kind === "rise") body.add(bt.kind);
    if (bt.o.hops) body.add(`hop x${bt.o.hops}`);
  }
  return { touch: [...touch], body: [...body] };
};

// ---------------------------------------------------------------- the audit (used by tools/motion.mjs)
export type AuditRow = { name: string; shot: string; frames: number; activePct: number; longestStill: number; stillAt: number; stillTag: string; travel: number; beats: number };
export type AuditOpts = { fps?: number; /** longest allowed stretch of no BODY change, seconds (default 1.0) */ maxStill?: number; /** minimum share of frames in a body change window, % */ minActive?: number };
/** body signature of a pose: position, mode, arm, hop, seat. Face-only life (talk, nod, glance, expression) is not in it on purpose. */
const sig = (p: Pose) => `${p.mode}|${p.gesture ?? ""}|${p.gk}|${p.item ?? ""}|${p.wave ?? ""}|${p.hammer ?? ""}|${q(p.armUp, 10)}|${q(p.y, 100)}|${p.seat === undefined ? "" : q(p.seat, 100)}|${p.face === "cam" ? "cam" : p.face ? q(p.face[0], 10) + "," + q(p.face[1], 10) : ""}`;
export const audit = (tracks: Track[], ranges: { id: number | string; a: number; b: number }[], total: number, o: AuditOpts = {}) => {
  const fps = o.fps ?? 30, maxStill = o.maxStill ?? 1.0, minActive = o.minActive ?? 80, rows: AuditRow[] = [], problems: string[] = [];
  for (const tr of tracks) {
    const [s0, s1] = tr.span ?? [0, total];
    const act: boolean[] = [], tags: string[] = [];
    let prev: Pose | null = null, travel = 0;
    for (let f = s0; f < s1; f++) {
      const p = tr.at(f, fps); let ch = false;
      if (prev) { const d = Math.hypot(p.x - prev.x, p.z - prev.z); travel += d; ch = d > 0.003 || sig(p) !== sig(prev); }
      act.push(ch); tags.push(p.tag); prev = p;
    }
    for (const r of ranges) {
      const a = Math.max(r.a, s0), b = Math.min(r.b, s1);
      if (b - a < 2) continue;
      let last = a, longest = 0, at = a, n = 0;
      for (let f = a; f < b; f++) { if (act[f - s0]) { if (f - last > longest) { longest = f - last; at = last; } last = f; } if (f - last <= 8) n++; }   // a frame is "alive" when the body changed within the last 8 frames (0.27 s)
      if (b - last > longest) { longest = b - last; at = last; }
      const pct = Math.round((100 * n) / (b - a)), sec = longest / fps;
      const trv = (() => { let d = 0; for (let f = a + 1; f < b; f++) { const p0 = tr.at(f - 1, fps), p1 = tr.at(f, fps); d += Math.hypot(p1.x - p0.x, p1.z - p0.z); } return d; })();
      rows.push({ name: tr.name, shot: String(r.id), frames: b - a, activePct: pct, longestStill: sec, stillAt: at, stillTag: tags[at - s0] ?? "", travel: trv, beats: tr.beats.filter((x) => x.b > a && x.a < b && !x.tag.startsWith("idle")).length });
      if (sec > maxStill) problems.push(`STILL  ${tr.name} in shot ${r.id}: no body movement for ${sec.toFixed(1)} s from frame ${at} (beat "${tags[at - s0]}"). Give it a walk / a gesture that moves / a hop, or cut it from the frame.`);
      else if (pct < minActive) problems.push(`LOW    ${tr.name} in shot ${r.id}: only ${pct} % of the frames move the body (target >= ${minActive} %).`);
    }
    for (const bt of tr.beats) {
      if (bt.kind === "walk") {
        const v = bt.len / ((bt.b - bt.a) / fps);
        if (v > (bt.run ? 4.2 : 1.9)) problems.push(`SPEED  ${tr.name} "${bt.tag}" at frame ${bt.a}: ${v.toFixed(1)} m/s average is too fast for ${bt.run ? "a run" : "a walk"}; the feet would skate (give it more frames).`);
        if (v < 0.35 && bt.len > 0.3) problems.push(`SPEED  ${tr.name} "${bt.tag}" at frame ${bt.a}: only ${v.toFixed(2)} m/s: a crawl; give it fewer frames.`);
      }
    }
  }
  return { rows, problems };
};
