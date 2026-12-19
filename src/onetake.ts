// ONE TAKE (v24.3): six places, no visible cut. The camera never stops: each place change is HIDDEN by something the camera itself does, so the film reads as one
// continuous take with beats. Nothing is cross-faded and no second render slot is used (a slot costs a second renderer: about 2x the time and +0.8 GB measured).
// The film is a list of LEGS (one place each). A leg's camera is `beats` (landhold.ts: move, land, hold). Between two legs a LINK takes over the last `n` frames of the
// leg before and the first `m` frames of the leg after; on the swap frame S (= the first frame of the next leg) the world changes under the cover:
//   { kind: "sky" }      TILT UP into the sky, swap, TILT DOWN into the next place. The sky is the same in every place (same sun, same light preset, same direction), so the swap is
//                        pixel-identical. Needs the same `light` and `sun` in both legs (lint SKYSAME), and the lens high enough that no ground is in the frame (SKYCOVER).
//   { kind: "whip" }     WHIP PAN: the lens turns faster and faster (A), the swap happens at the peak speed (>= 12 deg per frame: consecutive frames share no picture), and the lens
//                        lands in B. MOTION_BLUR specs for both halves come out of `take.MODES`: put them in story.ts `MODES`. Hides a change of light preset.
//   { kind: "trigger" }  The camera TRACKS SIDEWAYS past a trigger: a dark pillar (engine/occluder.ts) wipes across the lens, fills the frame for a few frames, and leaves
//                        in the next place with the same sideways speed. The pillar sits at the same place in the picture on both sides of the swap, so it is the one thing both worlds share.
//                        Hides a change of light preset.
// SKY MORPH (v25): a `sky` link no longer needs the same light and sun in both legs. When the legs differ (day -> golden, clear -> overcast, noon -> night) the SKY ITSELF is animated while the lens
// looks up: the sun slides, the colours, clouds, exposure and finish blend from A's look to B's (`skyAt(f)` -> engine/skymix.ts), and the swap happens inside that window, where nothing
// but sky is in the picture. The viewer sees time pass in the sky and the lens comes down into the next place already in its light. Needs `skyAt` to be used by world.ts and main.js (lightingAt).
// SEMI ONE TAKE: legs follow characters (engine/followcam.ts); a hard cut INSIDE a leg (a `cut: true` beat) is allowed on action, at most one per 10 s (lint CUTS); never a dissolve.
// Everything is a pure function of the frame (frame-parallel render stays valid). `buildTake` returns what story.ts exports: SHOTS, camAt, layersAt (always ONE layer),
// MODES (the whip blur), occluderAt(f), swaps, segments; `lintTake` is what `node motion.mjs .` runs (docs/camera.md "One take").
import { Cam, CamFn, Key, V3, glide, runKeys } from "./camera";
import { Beat, LEAD, landKeys, rackFocus } from "./landhold";
import { moveOf } from "./camlint";
import type { LightName } from "./lights";

export type Link =
  | { kind: "sky"; /** pitch of the lens at the swap, degrees up (default 68; 72 when the sky morphs) */ pitch?: number; /** frames of the tilt on each side (default 16; 20 when the sky morphs) */ frames?: number; /** metres the lens rises while it tilts up (default 1.2) */ rise?: number;
      /** animate the sky from A's light / sun / weather to B's while the lens looks up (default: on when the two legs differ, off when they are identical) */ morph?: boolean }
  | { kind: "whip"; /** +1 / -1: the direction of the turn (default 1) */ dir?: 1 | -1; /** degrees turned on each side of the swap (default 90) */ sweep?: number; /** frames on each side (default 8) */ frames?: number }
  | { kind: "trigger"; /** +1 / -1: the lens tracks to its right / left (default 1) */ dir?: 1 | -1; /** m/s of the sideways track at the swap (default 3.3) */ speed?: number; /** metres from the lens to the pillar (default 0.9) */ dist?: number; /** width of the pillar in metres (default 1.4) */ width?: number; /** frames on each side (default 24) */ frames?: number; color?: string };
export type Leg = {
  place: string; at: V3; light: LightName; sun: [number, number]; frames: number;
  /** the beats of this leg, in the place's OWN coordinates (no island offset): `a` = the first frame of the leg. Word frames are absolute: a + 60 = 2 s into the leg */
  beats: (a: number) => Beat[];
  /** how this leg hands over to the NEXT one (not on the last leg) */ link?: Link;
  scene?: string; job?: string; hand?: number | false; approach?: string; dof?: number;
  /** weather: cloud cover of the sky of this leg (REAL_PRESET cloud.cover: 0.35 overcast .. 0.7 a few clouds); the sky morph blends it */ cover?: number;
  /** weather: multiplier of the fog density of this leg (1 = the preset) */ fog?: number;
};
export type OccluderSpec = { pos: V3; yaw: number; w: number; h: number; t: number; color: string };
export type Swap = { f: number; kind: Link["kind"]; from: string; to: string; n: number; m: number; /** a sky link whose sky is animated from A to B */ morph?: boolean };
/** the state of the animated sky at a frame inside a morph window (see skyAt): how far it has travelled from A's look to B's */
export type SkyState = { a: LightName; b: LightName; /** 0 = A's sky .. 1 = B's sky */ k: number; /** the sun [azimuth, elevation] in between */ sun: [number, number]; cover: [number | undefined, number | undefined]; fog: [number, number] };
export type Segment = { a: number; b: number; leg: number; kind: "beat" | "link"; name?: string };

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const dirOf = (c: { pos: V3; look: V3 }): V3 => norm(sub(c.look, c.pos));
export const headingOf = (d: V3) => Math.atan2(d[0], d[2]);                                   // 0 = looking along +z, the same compass as the sun azimuth in world.ts
const fromHeading = (psi: number, pitch = 0): V3 => [Math.sin(psi) * Math.cos(pitch), Math.sin(pitch), Math.cos(psi) * Math.cos(pitch)];
const rotY = (v: V3, phi: number): V3 => [v[0] * Math.cos(phi) + v[2] * Math.sin(phi), v[1], -v[0] * Math.sin(phi) + v[2] * Math.cos(phi)];
const slerp = (a: V3, b: V3, u: number): V3 => {
  const d = Math.max(-1, Math.min(1, dot(a, b))), th = Math.acos(d);
  if (th < 1e-4) return norm(add(mul(a, 1 - u), mul(b, u)));
  const s = Math.sin(th); return add(mul(a, Math.sin((1 - u) * th) / s), mul(b, Math.sin(u * th) / s));
};
const LOOK = 40;   // metres from the lens to the look point of a link camera: far, so the automatic depth of field stays off and no "close framing" is detected

// cubic Hermite basis: the sideways track arrives at the swap with a given speed (trigger)
const h00 = (u: number) => 2 * u ** 3 - 3 * u ** 2 + 1, h10 = (u: number) => u ** 3 - 2 * u ** 2 + u, h01 = (u: number) => -2 * u ** 3 + 3 * u ** 2, h11 = (u: number) => u ** 3 - u ** 2;

export const LINK_DEFAULTS = { sky: { frames: 16, pitch: 68, rise: 1.2 }, whip: { frames: 8, sweep: 90 }, trigger: { frames: 24, speed: 3.3, dist: 0.9, width: 1.4, color: "#0d0c0b", pillarH: 3.4, depth: 0.35, dA: 2.0, dB: 1.6 } };
/** does the sky of a `sky` link have to change between the two legs? (light, sun, cloud cover or fog differ) */
export const skyDiffers = (a: Leg, b: Leg) => a.light !== b.light || Math.abs(a.sun[0] - b.sun[0]) > 0.5 || Math.abs(a.sun[1] - b.sun[1]) > 0.5 || (a.cover ?? -1) !== (b.cover ?? -1) || (a.fog ?? 1) !== (b.fog ?? 1);
const morphOf = (l: Link, a: Leg, b: Leg) => l.kind === "sky" && (l.morph ?? skyDiffers(a, b));
const framesOf = (l: Link, a?: Leg, b?: Leg) => l.frames ?? (l.kind === "sky" && a && b && morphOf(l, a, b) ? 20 : LINK_DEFAULTS[l.kind].frames);

export function buildTake(legs: Leg[], o: { from?: number; seed?: number } = {}) {
  const FROM = o.from ?? 0, SEED = o.seed ?? 7919;
  type L = { leg: Leg; a: number; b: number; keys: Key[]; base: (f: number) => Cam; focus: (f: number) => V3 | undefined; beats: Beat[]; nOut: number; mIn: number; exit?: (f: number) => Cam; entry?: (f: number) => Cam; occOut?: OccluderSpec; occIn?: OccluderSpec };
  const I: L[] = []; let a = FROM;
  legs.forEach((leg, i) => {
    const beats = leg.beats(a), keys = landKeys(beats, a), base = (f: number): Cam => runKeys(keys, f), focus = rackFocus(beats, a, keys);
    I.push({ leg, a, b: a + leg.frames, keys, base, focus, beats, nOut: leg.link ? framesOf(leg.link, leg, legs[i + 1]) : 0, mIn: i > 0 && legs[i - 1].link ? framesOf(legs[i - 1].link!, legs[i - 1], leg) : 0 });
    a += leg.frames;
  });
  const TOTAL = a;

  // ---- the camera of every link: the last n frames of A (exit) and the first m frames of B (entry), both in the places' own coordinates ----
  const full = (c: Partial<Cam> & { pos: V3; look: V3 }, base: Cam): Cam => ({ pos: c.pos, look: c.look, fov: c.fov ?? base.fov, roll: c.roll ?? base.roll });
  for (let i = 0; i < I.length - 1; i++) {
    const A = I[i], B = I[i + 1], link = A.leg.link;
    if (!link) continue;
    const n = A.nOut, m = B.mIn, S = A.b, f0 = S - n;
    if (link.kind === "sky") {
      const D = { ...LINK_DEFAULTS.sky, ...(morphOf(link, A.leg, B.leg) ? { pitch: 72 } : {}), ...link }, c0 = A.base(f0), psi = headingOf(dirOf(c0)), skyDir = fromHeading(psi, rad(D.pitch)), fovS = A.base(S - 1).fov;
      A.exit = (f) => { const c = A.base(f), u = glide((f - f0) / Math.max(1, n - 1)), pos = add(c.pos, [0, D.rise * u, 0]), d = slerp(dirOf(c), skyDir, u); return full({ pos, look: add(pos, mul(d, LOOK)) }, c); };
      B.entry = (f) => { const c = B.base(f), u = glide((f - B.a) / Math.max(1, m - 1)), pos = add(c.pos, [0, D.rise * (1 - u), 0]), d = slerp(skyDir, dirOf(c), u); return full({ pos, look: add(pos, mul(d, LOOK)), fov: lerp(fovS, c.fov, u) }, c); };
    } else if (link.kind === "whip") {
      const D = { ...LINK_DEFAULTS.whip, dir: 1 as 1 | -1, ...link }, sw = rad(D.sweep) * D.dir;
      A.exit = (f) => { const c = A.base(f), u = clamp01((f - f0) / Math.max(1, n - 1)), d = rotY(dirOf(c), sw * u * u); return full({ pos: c.pos, look: add(c.pos, mul(d, LOOK)) }, c); };
      B.entry = (f) => { const c = B.base(f), u = clamp01((f - B.a) / Math.max(1, m - 1)), d = rotY(dirOf(c), -sw * (1 - u) * (1 - u)); return full({ pos: c.pos, look: add(c.pos, mul(d, LOOK)) }, c); };
    } else {
      const D = { ...LINK_DEFAULTS.trigger, dir: 1 as 1 | -1, ...link }, vEnd = D.speed / 30, s = D.dir;
      // A: slide sideways (Hermite: from rest, arriving at the swap with speed vEnd), turn to look square at the pillar
      const c0 = A.base(f0), nA = fromHeading(headingOf(dirOf(c0))), dA = mul([nA[2], 0, -nA[0]], s), TA = Math.max(1, n - 1);
      const xA = (u: number) => -D.dA * h00(u) + vEnd * TA * h11(u);
      A.exit = (f) => { const c = A.base(f), u = clamp01((f - f0) / TA), pos = add(c.pos, mul(dA, xA(u) + D.dA)), d = slerp(dirOf(c), nA, glide(Math.min(1, (f - f0) / (0.5 * TA)))); return full({ pos, look: add(pos, mul(d, LOOK)) }, c); };
      const posS = add(A.base(S - 1).pos, mul(dA, D.dA)), fovS = A.base(S - 1).fov;
      A.occOut = { pos: add(posS, mul(nA, D.dist)), yaw: headingOf(nA), w: D.width, h: D.pillarH, t: D.depth, color: D.color };
      // B: the same speed, sliding on and settling into B's own camera; the pillar leaves
      const cB0 = B.base(B.a), nB = fromHeading(headingOf(dirOf(cB0))), dB = mul([nB[2], 0, -nB[0]], s), TB = Math.max(1, m - 1);
      const xB = (u: number) => D.dB * h01(u) + vEnd * TB * h10(u);
      B.entry = (f) => { const c = B.base(f), u = clamp01((f - B.a) / TB), pos = add(c.pos, mul(dB, xB(u) - D.dB)), d = slerp(nB, dirOf(c), glide((u - 0.45) / 0.55)); return full({ pos, look: add(pos, mul(d, LOOK)), fov: lerp(fovS, c.fov, glide(u)) }, c); };
      const posB = sub(cB0.pos, mul(dB, D.dB));
      B.occIn = { pos: add(posB, mul(nB, D.dist)), yaw: headingOf(nB), w: D.width, h: D.pillarH, t: D.depth, color: D.color };
    }
  }
  const legCam = (i: number) => (f: number): Cam => { const L = I[i]; if (L.entry && f < L.a + L.mIn) return L.entry(f); if (L.exit && f >= L.b - L.nOut) return L.exit(f); return L.base(f); };
  const idOfFrame = (f: number) => { for (let i = 0; i < I.length; i++) if (f >= I[i].a && f < I[i].b) return i; return f < FROM ? 0 : I.length - 1; };

  // ---- SKY MORPH: the frames in which nothing but sky is in the picture (the bottom of the frame at least MORPH_MARGIN degrees above the horizon), round the swap of a morphing sky link
  const MORPH_MARGIN = 6;
  const bottomElev = (f: number) => { const c = legCam(idOfFrame(f))(f), d = dirOf(c); return deg(Math.asin(Math.max(-1, Math.min(1, d[1])))) - c.fov / 2; };
  type Win = { S: number; f0: number; f1: number; a: Leg; b: Leg };
  const wins: Win[] = [];
  I.forEach((L, i) => {
    const link = L.leg.link; if (!link || i + 1 >= I.length || !morphOf(link, L.leg, I[i + 1].leg)) return;
    const S = L.b; let f0 = S, f1 = S;
    for (let f = S - 1; f >= S - L.nOut; f--) { if (bottomElev(f) >= MORPH_MARGIN) f0 = f; else break; }
    for (let f = S; f < S + I[i + 1].mIn; f++) { if (bottomElev(f) >= MORPH_MARGIN) f1 = f + 1; else break; }
    wins.push({ S, f0, f1, a: L.leg, b: I[i + 1].leg });
  });
  /** the animated sky at frame f, or null outside a morph window (before it the sky is A's own, after it B's own). Used by lightingAt() (engine/skymix.ts): sky, clouds, sun, exposure and finish blend by `k` */
  const skyAt = (f: number): SkyState | null => {
    for (const w of wins) if (f >= w.f0 && f < w.f1) {
      const u = glide((f - w.f0) / Math.max(1, w.f1 - w.f0 - 1)), da = ((((w.b.sun[0] - w.a.sun[0]) % 360) + 540) % 360) - 180;
      return { a: w.a.light, b: w.b.light, k: u, sun: [w.a.sun[0] + da * u, lerp(w.a.sun[1], w.b.sun[1], u)], cover: [w.a.cover, w.b.cover], fog: [w.a.fog ?? 1, w.b.fog ?? 1] };
    }
    return null;
  };

  const SHOTS = I.map((L, i) => {
    const prev = i > 0 ? legs[i - 1].link : undefined;
    const via = prev ? (prev.kind === "sky" ? { kind: "sky" as const, pitch: prev.pitch ?? LINK_DEFAULTS.sky.pitch } : prev.kind === "whip" ? { kind: "whip" as const, dir: prev.dir ?? 1 } : { kind: "trigger" as const, dir: prev.dir ?? 1 }) : undefined;
    return { id: i + 1, a: L.a, b: L.b, light: L.leg.light, sun: L.leg.sun, cover: L.leg.cover, fog: L.leg.fog, scene: L.leg.scene ?? L.leg.place, place: L.leg.place, set: L.leg.place, at: L.leg.at, via, job: L.leg.job, hand: L.leg.hand, dof: L.leg.dof, approach: L.leg.approach, jump: (L.leg as { jump?: string }).jump, seed: SEED, hand0: FROM };
  });
  const camAt = (id: number, f: number): Cam => {
    const L = I[id - 1], c = legCam(id - 1)(f), fo = L.focus(f);
    return { pos: add(c.pos, L.leg.at), look: add(c.look, L.leg.at), fov: c.fov, roll: c.roll, ...(fo ? { focus: add(fo, L.leg.at) } : {}) };
  };
  /** the pillar of a trigger link at frame f (world coordinates), or null */
  const occluderAt = (f: number): OccluderSpec | null => {
    const i = idOfFrame(f), L = I[i], ofs = (s: OccluderSpec): OccluderSpec => ({ ...s, pos: add(s.pos, L.leg.at) });
    if (L.occOut && f >= L.b - L.nOut) return ofs(L.occOut);
    if (L.occIn && f < L.a + L.mIn) return ofs(L.occIn);
    return null;
  };
  // in/out 1: modes.ts ramps a spec in and out over 8 frames by default, which would take the blur away exactly on the frames next to the swap; max: whips are far longer streaks than the 140 px default
  const MODES: { mode: "MOTION_BLUR"; a: number; b: number; shutter: number; in: number; out: number; max: number }[] = [];
  const swaps: Swap[] = [];
  const segments: Segment[] = [];
  I.forEach((L, i) => {
    const link = L.leg.link;
    if (link) { swaps.push({ f: L.b, kind: link.kind, from: L.leg.place, to: legs[i + 1].place, n: L.nOut, m: I[i + 1].mIn, morph: morphOf(link, L.leg, legs[i + 1]) }); if (link.kind === "whip") { const bl = { mode: "MOTION_BLUR" as const, shutter: 0.9, in: 1, out: 1, max: 420 }; MODES.push({ ...bl, a: L.b - L.nOut, b: L.b }, { ...bl, a: L.b, b: L.b + I[i + 1].mIn }); } }
    const s0 = L.mIn ? L.a + L.mIn : L.a, s1 = L.nOut ? L.b - L.nOut : L.b;
    if (L.mIn) segments.push({ a: L.a, b: L.a + L.mIn, leg: i, kind: "link", name: legs[i - 1].link!.kind });
    L.keys.forEach((k, j) => { if (j === 0 || k.cut) return; const x0 = Math.max(s0, k.f), x1 = Math.min(s1, k.f + (k.dur ?? 24)); if (x1 - x0 >= 6) segments.push({ a: x0, b: x1, leg: i, kind: "beat" }); });
    if (L.nOut) segments.push({ a: L.b - L.nOut, b: L.b, leg: i, kind: "link", name: link!.kind });
  });
  segments.sort((p, q) => p.a - q.a);
  /** ONE layer, always: a hidden swap needs no cross-fade and no second render slot */
  const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: idOfFrame(f) + 1, alpha: 1 }];
  /** the frames of the hard cuts INSIDE legs (`cut: true` beats; a semi one take allows a few, on action: lint CUTS) */
  const cuts = I.flatMap((L) => L.beats.filter((b, j) => j > 0 && b.cut).map((b) => b.word - LEAD));
  return { SHOTS, camAt, layersAt, occluderAt, MODES, swaps, segments, TOTAL, FROM, legs, idOfFrame, skyAt, wins, cuts };
}
export type Take = ReturnType<typeof buildTake>;

// ------------------------------------------------------------------------------------------------------------------------------------------------ lint
/** share of the frame (9 x 9 rays) that the pillar hides: the rays that hit its front face (the face turned to the lens) */
export const coverOf = (c: { pos: V3; look: V3; fov: number }, s: OccluderSpec): number => {
  const f = dirOf(c), r = norm([f[2], 0, -f[0]] as V3), u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];   // right (horizontal) and up of the lens
  const n: V3 = [Math.sin(s.yaw), 0, Math.cos(s.yaw)], side: V3 = [n[2], 0, -n[0]], face = sub(s.pos, mul(n, s.t / 2)), t = Math.tan(rad(c.fov) / 2); let hit = 0, all = 0;
  for (let ix = -4; ix <= 4; ix++) for (let iy = -4; iy <= 4; iy++) {
    all++; const ray = norm(add(add(f, mul(r, (ix / 4) * t * (9 / 16))), mul(u, (iy / 4) * t))), den = dot(ray, n); if (den <= 1e-6) continue;
    const k = dot(sub(face, c.pos), n) / den; if (k <= 0) continue; const p = add(c.pos, mul(ray, k)), q = sub(p, face);
    if (Math.abs(dot(q, side)) <= s.w / 2 && p[1] >= s.pos[1] - s.h / 2 && p[1] <= s.pos[1] + s.h / 2) hit++;
  }
  return hit / all;
};
export type Finding = { code: string; msg: string; fail: boolean };
/** the checks of a take. `S` = story.ts exports ({ SHOTS, camAt, MODES? }); returns findings (the caller prints them and counts the failures) */
export function lintTake(take: Take, S: { MODES?: { mode: string; a: number; b: number }[] } = {}, fps = 30): Finding[] {
  const out: Finding[] = [], F = (code: string, msg: string, fail = true) => out.push({ code, msg, fail });
  const cam = (f: number) => take.camAt(take.idOfFrame(f) + 1, f);
  const prevKind: string[] = [];
  take.swaps.forEach((s, k) => {
    const fa = s.f - 1, fb = s.f, A = cam(fa), B = cam(fb), la = take.legs[take.idOfFrame(fa)], lb = take.legs[take.idOfFrame(fb)], where = `${s.from} -> ${s.to} (frame ${s.f})`;
    if (s.n < 6 || s.m < 6) F("LINKLEN", `${where}: the ${s.kind} link takes only ${s.n} + ${s.m} frames: 6 or more on each side`);
    if (la.frames < s.n + 24 || lb.frames < s.m + 24) F("LINKLEN", `${where}: a leg must hold its link plus 24 frames of its own camera (${la.place}: ${la.frames}, ${lb.place}: ${lb.frames})`);
    if (s.kind === "sky") {
      const dA = dirOf(A), dB = dirOf(B), ang = deg(Math.acos(Math.max(-1, Math.min(1, dot(dA, dB))))), pitch = deg(Math.asin(dA[1]));
      if (ang > 1.0 || Math.abs(A.fov - B.fov) > 1.0) F("SKYMATCH", `${where}: the lens differs by ${ang.toFixed(1)} deg / ${Math.abs(A.fov - B.fov).toFixed(1)} fov across the swap: the sky would pop`);
      if (!s.morph && (la.light !== lb.light || Math.abs(la.sun[0] - lb.sun[0]) > 0.5 || Math.abs(la.sun[1] - lb.sun[1]) > 0.5)) F("SKYSAME", `${where}: this sky link has \`morph: false\` but the legs differ (${la.light} ${la.sun} vs ${lb.light} ${lb.sun}): drop \`morph: false\` and the sky is animated from one to the other, or use a whip or a trigger`);
      if (s.morph) {
        const w = take.wins.find((x) => x.S === s.f);
        if (!w || w.f1 - w.f0 < 8) F("SKYMORPH", `${where}: the sky is on its own for only ${w ? w.f1 - w.f0 : 0} frames (8 or more): tilt higher (\`pitch\` 72-80) or longer (\`frames\` 20-30) so the sky has time to change`);
        else if (!(w.f0 <= fa && w.f1 > fb)) F("SKYMORPH", `${where}: the swap (frames ${fa}-${fb}) is not inside the sky-only window (${w.f0}-${w.f1 - 1}): the ground would show the change of light`);
      } else if (pitch - A.fov / 2 < 25) F("SKYCOVER", `${where}: the lens is ${pitch.toFixed(0)} deg up with fov ${A.fov}: the bottom of the frame is ${(pitch - A.fov / 2).toFixed(0)} deg above the horizon (need 25+) or ground, towers and roofs are in the picture at the swap`);
    } else if (s.kind === "whip") {
      const w = (f: number) => { const x = dirOf(cam(f)), y = dirOf(cam(f + 1)); return deg(Math.acos(Math.max(-1, Math.min(1, dot(x, y))))); };
      const wa = w(fa - 1), wb = w(fb);   // degrees per frame just before and just after the swap
      if (Math.min(wa, wb) < 12) F("WHIPSPEED", `${where}: the lens turns ${wa.toFixed(1)} / ${wb.toFixed(1)} deg per frame at the swap (12 or more: below that consecutive frames still share a picture and the swap shows)`);
      if (Math.abs(wa - wb) / Math.max(wa, wb, 1e-6) > 0.3) F("WHIPSPEED", `${where}: the speed of the turn changes ${wa.toFixed(1)} -> ${wb.toFixed(1)} deg per frame across the swap (30 % at most)`);
      const blur = (S.MODES ?? []).filter((m) => m.mode === "MOTION_BLUR"), has = (f: number) => blur.some((m) => f >= m.a && f <= m.b);
      if (!has(fa) || !has(fb)) F("WHIPBLUR", `${where}: no MOTION_BLUR on the frames around the swap: put ...TAKE.MODES in story.ts MODES`);
    } else {
      const oa = take.occluderAt(fa), ob = take.occluderAt(fb);
      if (!oa || !ob) F("TRIGGER", `${where}: no pillar at the swap`);
      else {
        const ca = coverOf(A, oa), cb = coverOf(B, ob);
        if (ca < 0.999 || cb < 0.999) F("TRIGGER", `${where}: the pillar hides ${(ca * 100).toFixed(0)} % of the frame before the swap and ${(cb * 100).toFixed(0)} % after it (100 %: widen it, slow the track, or start the swap later)`);
        const side = (c: { pos: V3; look: V3 }, c2: { pos: V3; look: V3 }) => { const d = dirOf(c), r = norm([d[2], 0, -d[0]]); return dot(sub(c2.pos, c.pos), r); };   // sideways travel per frame, in the lens's own right-hand direction
        const va = side(cam(fa - 1), A), vb = side(B, cam(fb + 1));
        if (Math.sign(va) !== Math.sign(vb) || Math.abs(va - vb) / Math.max(Math.abs(va), Math.abs(vb), 1e-6) > 0.3) F("TRIGGER", `${where}: the sideways speed changes ${(va * fps).toFixed(1)} -> ${(vb * fps).toFixed(1)} m/s across the swap (30 % at most)`);
      }
    }
    prevKind.push(s.kind + (s.kind === "sky" ? "" : `:${(take.SHOTS[k + 1].via as { dir?: number } | undefined)?.dir ?? 1}`));
    if (k > 0 && take.swaps[k - 1].kind === s.kind && prevKind[k - 1] === prevKind[k]) F("LINKRUN", `${where}: the same link (${s.kind}) twice in a row: alternate sky, whip and trigger (or change the direction)`);
  });
  // movement runs: no 3 in a row of the same class (beats and links together), so the take never settles into one gesture
  const cls: string[] = [];
  for (const sg of take.segments) {
    if (sg.kind === "link") { cls.push(`LINK:${sg.name}`); continue; }
    const id = sg.leg + 1, mv = moveOf((f) => take.camAt(id, f) as never, () => null, sg.a, sg.b, fps).move;
    cls.push(mv);
  }
  let run = 1; for (let i = 1; i < cls.length; i++) { run = cls[i] === cls[i - 1] && cls[i] !== "HOLD" ? run + 1 : 1; if (run >= 3) F("MOVERUN", `three ${cls[i]} moves in a row (segments ending at frames ${take.segments[i - 2].b}, ${take.segments[i - 1].b}, ${take.segments[i].b}): change one of them (push / pull / orbit / pan / track)`); }
  // semi one take: hard cuts inside a leg are allowed on action, a few
  const maxCuts = Math.max(1, Math.floor(take.TOTAL / fps / 10));
  if (take.cuts.length > maxCuts) F("CUTS", `${take.cuts.length} hard cuts inside legs (frames ${take.cuts.join(", ")}); a semi one take allows ${maxCuts} (1 per 10 s of film): glide the camera instead (follow / talkBeats), or merge the beats`);
  if (take.legs.length - 1 !== take.swaps.length) F("LINKS", `${take.legs.length} legs need ${take.legs.length - 1} links, found ${take.swaps.length}: give every leg but the last a \`link\``);
  return out;
}
