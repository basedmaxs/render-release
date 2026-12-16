// Camera grammar as numbers (v24.1): shot size, move type, azimuth, side of the axis. Pure functions of a camera and a subject: no THREE, no browser.
// tools/motion.mjs calls them on camAt() and the choreography; docs/camera.md has the rules they check:
//   OPEN   a new place opens on a WS / EWS with something moving toward the lens
//   JUMP   two cuts in a row at one place change the size by one step or the angle by 30 deg
//   AXIS   the camera does not cross the line between the two people at a cut, unless the shot says why
//   PUSH   at most 3 push-ins in a row; RHYTHM never the same move type in two shots in a row
//   MIX    the share of each size against the reference (WS 35, MS 30, INSERT 16, MCU 8, EWS 6, CU 3)
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Size = "EWS" | "WS" | "MS" | "MCU" | "CU" | "INSERT";
export type Move = "PUSH" | "PULL" | "ORBIT" | "PAN" | "HOLD";
/** the person (or group) a framing is about: centre and the height of one standing figure, metres */
export type Subject = { center: V3; height: number } | null;

/** share of the film per size in the reference shorts (docs/camera.md) */
export const REF_MIX: Record<Size, number> = { WS: 35, MS: 30, INSERT: 16, MCU: 8, EWS: 6, CU: 3 };
/** size steps for the continuity rule; an INSERT is a different subject, so any change to or from it counts */
export const LEVEL: Record<Size, number> = { EWS: 0, WS: 1, MS: 2, MCU: 3, CU: 4, INSERT: 99 };
/** figure height / frame height: below the first number EWS, then WS, MS, MCU, CU */
export const SIZE_EDGES = [0.1, 0.45, 1.1, 2.0];

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const wrapDeg = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** metres of the world that fit the frame height at the distance of `pt` (fov = vertical, degrees) */
export const frameHeight = (c: Cam, pt: V3) => 2 * len(sub(c.pos, pt)) * Math.tan(rad(c.fov) / 2);

/** Size of a framing. With a subject: how much of the frame a standing figure fills (EWS < 0.10, WS < 0.45, MS < 1.1, MCU < 2.0, CU above).
 *  Without one (a place, an object): INSERT when the frame is under 3.2 m tall, EWS above 30 m, otherwise WS. */
export const sizeOf = (c: Cam, s: Subject): Size => {
  if (s) { const r = s.height / frameHeight(c, s.center); return r < SIZE_EDGES[0] ? "EWS" : r < SIZE_EDGES[1] ? "WS" : r < SIZE_EDGES[2] ? "MS" : r < SIZE_EDGES[3] ? "MCU" : "CU"; }
  const h = frameHeight(c, c.look);
  return h < 3.2 ? "INSERT" : h > 30 ? "EWS" : "WS";
};
export const figureRatio = (c: Cam, s: NonNullable<Subject>) => s.height / frameHeight(c, s.center);

/** where the camera stands round the subject (or round the look point), degrees, 0 = on +z */
export const azimuth = (c: Cam, s: Subject) => { const p = s ? s.center : c.look; return deg(Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2])); };

/** Where a point lands on the picture: x, y in -1..1 (right / up), z = depth in metres; null behind the lens. Portrait 9:16, vertical fov in degrees, roll ignored. */
export const ndc = (c: Cam, p: V3, aspect = 9 / 16) => {
  const f = sub(c.look, c.pos), fl = len(f) || 1, fw: V3 = [f[0] / fl, f[1] / fl, f[2] / fl];
  const rt: V3 = [-fw[2], 0, fw[0]], rl = Math.hypot(rt[0], rt[2]) || 1, r: V3 = [rt[0] / rl, 0, rt[2] / rl];
  const up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]];
  const v = sub(p, c.pos), z = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2];
  if (z < 0.05) return null;
  const t = Math.tan(rad(c.fov) / 2);
  return { x: (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / (z * t * aspect), y: (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / (z * t), z };
};
/** Is the point inside the picture? `margin` > 1 lets a point just outside count. */
export const inFrame = (c: Cam, p: V3, margin = 1, aspect = 9 / 16) => { const q = ndc(c, p, aspect); return !!q && Math.abs(q.x) <= margin && Math.abs(q.y) <= margin; };

/** which side of the line A -> B (ground plane) the camera stands on: +1 / -1, 0 when it is nearly on the line */
export const axisSide = (c: Cam, a: V3, b: V3, eps = 0.5) => {
  const cr = (b[0] - a[0]) * (c.pos[2] - a[2]) - (b[2] - a[2]) * (c.pos[0] - a[0]);
  return Math.abs(cr) < eps ? 0 : Math.sign(cr);
};

/** A cut inside a shot (a key with `cut: true`) is a jump of the lens between two frames: more than 1.2 m of camera plus look point at once. */
export const isCut = (c0: Cam, c1: Cam) => len(sub(c1.pos, c0.pos)) + len(sub(c1.look, c0.look)) > 1.2;

/** The dominant move of a shot, from the camera at every frame (`at(f)`, f in [a, b)) and the subject. Windows of 15 frames (a landing move is 15-30 frames) that hold a cut are skipped.
 *  A window counts when it moves the camera 6 % toward / away from the subject (PUSH / PULL), 8 degrees round it (ORBIT) or 10 % of the frame width sideways (PAN);
 *  the net of all windows counts too (12 % / 15 deg / 25 %), so a slow orbit or push over a whole shot is not lost. The slow creep that holds a framing (0.15 % per frame) stays a HOLD.
 *  Also returns the peak speeds in frame widths per second and in % per second. */
export const moveOf = (at: (f: number) => Cam, _subject: (f: number) => Subject, a: number, b: number, fps = 30) => {
  const W = 15; let best: { move: Move; mag: number } = { move: "HOLD", mag: 0 }, pk = 0, zk = 0, nd = 0, na = 0, np = 0;
  for (let f = a; f + W < b; f += W) {
    const f1 = f + W, c0 = at(f), c1 = at(f1);
    let cut = false; for (let g = f; g < f1; g += 1) if (isCut(at(g), at(g + 1))) { cut = true; break; }
    if (cut) continue;
    if (len(sub(c0.look, c0.pos)) < 1.2 || len(sub(c1.look, c1.pos)) < 1.2) continue;   // the lens is on a surface (a push-through): not a move of the picture
    const s0: Subject = null, s1: Subject = null, p0 = c0.look, p1 = c1.look;   // measured round the look point: the people near it come and go and would make the numbers jump
    const d0 = len(sub(c0.pos, p0)), d1 = len(sub(c1.pos, p1)), dolly = d1 / d0 - 1, az = wrapDeg(azimuth(c1, s1) - azimuth(c0, s0));
    // sideways shift of what the lens looks at, in frame widths: the look point moved across the view direction, at the distance of the look point
    const v0 = sub(c0.look, c0.pos), right: V3 = [v0[2], 0, -v0[0]], rl = len(right) || 1, dl = sub(c1.look, c0.look), fw = (2 * len(v0) * Math.tan(rad(c0.fov) / 2) * 9) / 16;
    const pan = (dl[0] * right[0] + dl[2] * right[2]) / rl / (fw || 1);
    nd += Math.log(d1 / d0); na += az; np += pan;
    const cand: [Move, number][] = [[dolly < 0 ? "PUSH" : "PULL", Math.abs(dolly) / 0.06], ["ORBIT", Math.abs(az) / 8], ["PAN", Math.abs(pan) / 0.1]];
    for (const [m, v] of cand) if (v >= 1 && v > best.mag) best = { move: m, mag: v };
    pk = Math.max(pk, (Math.abs(pan) * fps) / W); zk = Math.max(zk, (Math.abs(dolly) * 100 * fps) / W);
  }
  const net: [Move, number][] = [[nd < 0 ? "PUSH" : "PULL", Math.abs(Math.exp(nd) - 1) / 0.12], ["ORBIT", Math.abs(na) / 15], ["PAN", Math.abs(np) / 0.25]];
  for (const [m, v] of net) if (v >= 1 && v > best.mag) best = { move: m, mag: v };
  return { move: best.move, peakPan: pk, peakZoom: zk };
};

/** The share of film time per size, from (size, frames) pairs */
export const mixOf = (rows: { size: Size; frames: number }[]) => {
  const tot = rows.reduce((s, r) => s + r.frames, 0) || 1, out: Record<Size, number> = { EWS: 0, WS: 0, MS: 0, MCU: 0, CU: 0, INSERT: 0 };
  for (const r of rows) out[r.size] += (100 * r.frames) / tot;
  return out;
};

/** Continuity of two cuts at one place: the size changes by a step (or goes to / from an INSERT) or the camera stands 30 degrees round the subject. */
export const cutChange = (a: { size: Size; az: number }, b: { size: Size; az: number }) => {
  const dl = a.size === "INSERT" || b.size === "INSERT" ? (a.size === b.size ? 0 : 99) : Math.abs(LEVEL[a.size] - LEVEL[b.size]), da = Math.abs(wrapDeg(a.az - b.az));
  return { steps: dl, angle: da, ok: dl >= 1 || da >= 30 };
};

/** the longest run of one move type and the first index where the same type repeats / a fourth push comes */
export const rhythm = (moves: Move[]) => {
  const repeats: number[] = [], pushes: number[] = []; let run = 0;
  moves.forEach((m, i) => { if (i && m === moves[i - 1]) repeats.push(i); run = m === "PUSH" ? run + 1 : 0; if (run > 3) pushes.push(i); });
  return { repeats, pushes };
};
