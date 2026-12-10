// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), capsule (pill) torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { solveRig, RigOut } from "./skeleton";
export const INK = "#120c18"; // v15: near-black cool ink (Segment Zero study)
export const SKIN = "#ffffff"; // NEW: base skin is plain white
/** NEW: legs and arms are black and a bit thicker (LIMB_K = width multiplier, 1 = old) */
export const LIMB = "#0b090d";
/** leg stroke colour: the outfit's trousers (`pants`), nudged toward ink so thin strokes keep their weight; `far` = the leg behind, darker (side view) */
export const legColor = (o: { pants: string }, far = false) => mix(o.pants, "#0b090d", far ? 0.4 : 0.15);
export const LIMB_K = 1.25;
/** v19 SHAPE (optional, off = 1): arms are thicker than legs (the reference: thick dark arms hugging the bean, thin leg lines) and the hands are bigger round fists */
export const ARM_K = 1, HAND_K = 1;
/** v19 SHAPE (optional, off = 0): the head sits this much (head heights) INTO the top of the torso, like the reference (no neck, the chin overlaps the body) */
export const HEAD_SINK = 0;
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.82, 0.78, 0.78];   // v17.4: warm-neutral cel shadow on white skin (was lilac [0.78, 0.75, 0.9] = #c7bfe6, v15); same darkness, no purple
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // (hats)
/** NEW: stronger body gradation: far-side colour ratio, fraction of the torso that stays flat, and the shade laid over the clothing details */
const SH_BODY: C3 = [0.56, 0.56, 0.7];
const BODY_FLAT = 0.06, BODY_OVER = 0.22;
/** v15 style: hard-edged cel crescent (fraction of R), its alpha, rim light, outline width in u, thick/thin ratio */
/** v17.3: ow 6.4 -> 4.2 (standard line, ~1/3 thinner; reference character line = 3.7-5 u). soft = 1: head, hair and hat shading is a soft
 *  penumbra instead of a hard-edged crescent (0 = the v15 hard cel). softDepth = widest reach of the soft shade (fraction of R), softA = its peak alpha. */
/** v19 LOOK (stage 2): `gloss` 0..1 = glassy highlight streak on the lit side of every filled shape (jacket, hat, hair) + a faint bounce streak on the far side (0 = off);
 *  `ow` below is the outline width (5.4 u, was 4.2: the reference line is bolder and survives the downscale to a phone screen). */
export const LOOK = { gloss: 1, bounce: 0.6, /** the default jacket frame (shirt strip, lapels, stitching, buttons, hem band): OFF since v19.6, the body is a smooth bean; true = the old frame */ jacketFrame: false };
export const V15 = { cel: 0.2, celA: 0.88, rim: 0.05, rimA: 0.2, ow: 5.4, k: 0.3, soft: 1, softDepth: 0.5, softA: 0.62 };
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** NEW detailed clothing: jacket (shirt strip, lapels, cravat, gold buttons, stitching, hem), hoodie (hood, strings, pocket), overalls (straps, bib, pocket) */
  style?: "jacket" | "hoodie" | "overalls" | "pirate" | "uniform" | "railway" | "flight" | "roman" | "plain"; shirt?: string; scarf?: string; bib?: string; hem?: string; trim?: string; patch?: "hand" | "skull" | null;
  /** NEW defined hair (with hat: "hair"): wavy = side locks hanging past the ears, curls = stacked rolls at the sides; strands + pointed fringe + gloss on both */
  hairStyle?: "wavy" | "curls";
  /** NEW pirate kit: hat "tricorn" (hatCol), beard colour, eyepatch (left eye), cutlass at the hip, style "pirate" (striped shirt, open coat, belt + buckle) */
  hatCol?: string; beard?: string; eyepatch?: boolean; cutlass?: boolean;
  /** NEW head silhouette preset (see HEAD_SHAPES); undefined = the measured reference head. The seed still adds a small per-character jitter. */
  headShape?: HeadShape;
  /** NEW hair cut for hat: "hair" (needs `hair` colour): bowl | fluffy | swept | crop | tufts (see hairCutDraw). Overrides hairStyle. */
  hairCut?: HairCut;
  /** NEW (reference study): round glasses, frame colour (e.g. "#1d1d22"); drawn over the eyes in front, 3/4 and profile views */
  glasses?: string;
  /** NEW: pinstripe colour over the jacket / dress shirt (thin vertical lines, e.g. "#e9e6dc" on a navy jacket) */
  stripe?: string;
  /** v15: chest patch drawn as horizontal bands (e.g. a flag: ["#f2f2f2","#d33a35"]) with an optional left triangle colour */
  emblem?: string[]; emblemTri?: string;
  /** v15 accessories: aviator goggles pushed up on the forehead (frame colour), a gold monocle, handlebar curls on the moustache */
  goggles?: string; monocle?: boolean; mustacheCurl?: boolean;
  /** v15: "f" = women's hair (long / bob / ponytail / bun / pigtails); hairTie = colour of the hair tie / bun band */
  gender?: "f" | "m"; hairTie?: string;
  /** v17.2 Roman kit (theme "roman", style "roman"): hats "galea" (crest colour = hatCol) / "galea_old" / "crown"; `armor` = plate segments over the tunic (+ shoulder plates, leather strips when `skirt`);
   *  `cape` behind the body (over it from the back); `toga` diagonal sash; `apron`; `fur` ermine collar + front; `skirt` = tunic skirt / pteruges; `locks` = hair at the sides of a crown;
   *  `brows` = brow colour (white for an old man); `beardScale` = beard length (1 = full, 0.62 = short). Spear / shield / scepter are held items (`Held`). */
  armor?: "legion" | "old"; cape?: string; toga?: string; apron?: string; fur?: boolean; skirt?: boolean; locks?: string; brows?: string; beardScale?: number;
  /** v17.4 STORY DETAILS: names of detail layers written for THIS story (registerDetail, docs/outfit-design.md): the way roman.js built the galea / crown / apron, for any story.
   *  Drawn through Pen in every view (front, 3/4, back, side). The names are part of the sprite cache key. */
  details?: string[];
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, SKIN, SKIN, SKIN]; // NEW: all white (indexes kept so cast.ts still works)

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  /** NEW head turn for accessories: points near the centre line move `sh` toward the facing side, fading to 0 at +-R (the skull edge stays put) */
  yaw: { cx: number; sh: number; R: number } | null = null;
  /** NEW head pitch for the face: points near the face centre column move `sh` DOWN (+) or UP (-), fading to 0 at +-R (the skull edge stays put) */
  pitch: { cx: number; sh: number; R: number } | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (this.yaw) { const e = (x - this.yaw.cx) / this.yaw.R; x += this.yaw.sh * Math.max(0, 1 - e * e); }
    if (this.pitch) { const e = (x - this.pitch.cx) / this.pitch.R; y += this.pitch.sh * Math.max(0, 1 - e * e); }
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    if (V15.soft > 0) {
      // v17.3 natural form shade: the light sits `0.3 R` toward the sun, the ramp has many eased stops (no Mach band, no flat patch,
      // no hard edge), then a very soft penumbra on top. Colour: base -> shadow, the very far edge picks up a little bounce light.
      const [gx, gy] = this.P(cx + Math.cos(light) * 0.3 * R, cy + Math.sin(light) * 0.3 * R);
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, 1.62 * R);
      const S = (t: number) => t * t * (3 - 2 * t);
      const stops = 24;
      for (let i = 0; i <= stops; i++) {
        const t = i / stops, k = S(clamp((t - 0.34) / 0.62, 0, 1)) * 0.62;      // flat core to 0.34, ease to 62 % shade at the far edge
        const bounce = 1 - 0.04 * S(clamp((t - 0.86) / 0.14, 0, 1));              // tiny lift on the last edge (reflected light)
        gr.addColorStop(t, mix(base, shadow, k * bounce));
      }
      this.path(pts, true); g.fillStyle = gr; g.fill();
      this.cel(pts, shadow, light, R);
      this.gloss(pts, light, R);
      return;
    }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
    this.cel(pts, shadow, light, R);
    this.gloss(pts, light, R);
  }
  /** v15: hard-edged cel crescent on the side away from the light (+ a thin rim light on the lit edge), clipped to the shape.
   *  crescent = shape minus the same shape shifted `d` toward the light; the shape is shifted in design space, so rot / yaw / pitch still apply. */
  cel(pts: P2[], shadow: string, light: number, R: number, depth = V15.cel, alpha = V15.celA, rim = true) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), d = depth * R, r = V15.rim * R;
    const sh = (k: number): P2[] => pts.map(([x, y]) => [x + dx * k, y + dy * k] as P2);
    const hole = (k: number) => { g.beginPath(); g.rect(-4000, -4000, 8000, 8000); sh(k).forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    if (V15.soft > 0 && depth === V15.cel && alpha === V15.celA) {
      // v17.3: a stack of crescents with growing depth and a small alpha each = one smooth penumbra (no ctx.filter needed, so it is
      // identical in every browser). Total alpha at the far edge = softA, it ramps up over 0 .. softDepth R.
      const N = 48, a1 = 1 - Math.pow(1 - V15.softA, 1 / N);
      g.save(); this.path(pts, true); g.clip();
      for (let i = 0; i < N; i++) {
        const t = (i + 1) / N, k = V15.softDepth * R * (0.1 + 0.9 * Math.pow(t, 1.25));
        g.globalAlpha = a1; g.fillStyle = shadow; hole(k); g.fill("evenodd");
      }
      g.globalAlpha = V15.rimA * 0.6; g.fillStyle = "#ffffff"; hole(-r * 1.6); g.fill("evenodd");   // faint, wider rim light
      g.restore();
      return;
    }
    g.save(); this.path(pts, true); g.clip();
    g.globalAlpha = alpha; g.fillStyle = shadow; hole(d); g.fill("evenodd");
    if (rim) { g.globalAlpha = V15.rimA; g.fillStyle = "#ffffff"; hole(-r); g.fill("evenodd"); }
    g.restore();
  }
  /** v19 glassy highlight: a tapered white streak just inside the contour on the side facing the light, a short second dash under it, and a faint cool bounce streak on the far side.
   *  Drawn after the fill and the cel shade; `R` = size of the shape (half width), `k` scales the strength per shape. */
  gloss(pts: P2[], light: number, R: number, k = 1) {
    if (!LOOK.gloss || k <= 0 || pts.length < 8) return;
    const n = pts.length, g = this.g;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const wOf = (q: P2) => Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - light);
    const run = (test: (w: number) => boolean, inset: number) => {
      let s0 = -1;
      for (let i = 0; i < n; i++) if (!test(wOf(pts[i]))) { s0 = i; break; }
      if (s0 < 0) return null;
      let best: P2[] = [], cur: P2[] = [];
      for (let j = 1; j <= n; j++) {
        const q = pts[(s0 + j) % n];
        if (test(wOf(q))) cur.push([cx + (q[0] - cx) * (1 - inset), cy + (q[1] - cy) * (1 - inset)]);
        else { if (cur.length > best.length) best = cur; cur = []; }
      }
      return (cur.length > best.length ? cur : best);
    };
    const taper = (seg: P2[], w: number, col: string, a: number, from = 0, to = 1) => {
      const m = seg.length; if (m < 3) return;
      g.lineCap = "round"; g.strokeStyle = col; g.globalAlpha = a;
      const i0 = Math.floor(from * (m - 1)), i1 = Math.max(i0 + 1, Math.floor(to * (m - 1)));
      for (let i = i0; i < i1; i++) {
        const t = (i - i0 + 0.5) / (i1 - i0), ww = w * Math.pow(Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, t))), 0.7);
        const [x0, y0] = this.P(seg[i][0], seg[i][1]), [x1, y1] = this.P(seg[i + 1][0], seg[i + 1][1]);
        g.lineWidth = ww; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    };
    g.save();
    const lit = run((w) => w > 0.4, 0.2);
    if (lit && lit.length > 3) {
      // clip the highlight to its shape so a thin part never shows it outside the ink line
      this.path(pts, true); g.clip();
      taper(lit, 0.11 * R * k, "#ffffff", 0.62 * k, 0.1, 0.78);
      const lit2 = run((w) => w > 0.55, 0.3);
      if (lit2 && lit2.length > 3) taper(lit2, 0.07 * R * k, "#ffffff", 0.5 * k, 0.78, 0.97);
    }
    const far = LOOK.bounce > 0 ? run((w) => w < -0.55, 0.09) : null;
    if (far && far.length > 3) taper(far, 0.06 * R, "#bcd4ff", 0.32 * LOOK.bounce * k, 0.15, 0.85);
    g.restore();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
    let x0 = Infinity, x1 = -Infinity; for (const [x] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    this.gloss(pts, light, (x1 - x0) / 2, 1);
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = V15.k, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** NEW head silhouette presets: wk / bk scale the width / height of the measured head, then crown exponent, jaw exponent and egg taper
 *  (neg = narrower chin). Use them per role so characters read apart from any direction. */
export type HeadShape = "ref" | "wideEgg" | "round" | "oval" | "wide" | "long" | "sz" | "szRound" | "szSquare" | "szOval";
export const HEAD_SHAPES: Record<HeadShape, { wk: number; bk: number; nTop: number; nBot: number; egg: number }> = {
  ref:    { wk: 1.0,  bk: 1.0,  nTop: 1.75, nBot: 2.3, egg: -0.12 },
  // v19 (optional, NOT the default): wide flat egg of the reference sheet (H/W ~0.75); use with BUILD tw .88, ARM_K 1.4, HAND_K 1.25, HEAD_SINK .1 (docs/shape-v19.md)
  wideEgg: { wk: 1.2,  bk: 0.96, nTop: 2.0,  nBot: 2.35, egg: -0.04 },
  round:  { wk: 1.0,  bk: 1.04, nTop: 2.0,  nBot: 2.0, egg: 0.0 },
  oval:   { wk: 0.88, bk: 1.04, nTop: 2.0,  nBot: 2.2, egg: -0.08 },
  wide:   { wk: 1.12, bk: 0.92, nTop: 2.2,  nBot: 2.4, egg: -0.06 },
  long:   { wk: 0.82, bk: 1.06, nTop: 1.9,  nBot: 2.6, egg: -0.12 },
  // v15 (video study): near-round, wide full jaw, flat cheeks; the head is about as wide as the torso
  sz:       { wk: 1.04, bk: 0.98, nTop: 2.1, nBot: 2.2,  egg: 0.04 },
  szRound:  { wk: 0.99, bk: 1.02, nTop: 2.0, nBot: 2.1,  egg: 0.0 },
  szSquare: { wk: 1.08, bk: 0.96, nTop: 2.5, nBot: 2.6,  egg: 0.02 },
  szOval:   { wk: 0.94, bk: 1.04, nTop: 2.0, nBot: 2.15, egg: -0.03 },
};
export type View = "front" | "threeQuarter" | "back";
export type HairCut = "bowl" | "fluffy" | "swept" | "crop" | "tufts" | "slick" | "buzz" | "curly" | "sidebald"
  | "long" | "bob" | "ponytail" | "bun" | "pigtails";   // v15 women's cuts (see FEM_CUTS)
/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side.
 *  NEW: `shape` picks a preset; `view = "threeQuarter"` uses the measured 3/4 head (crown 2.3, jaw 1.9, strong bulge, ~9 deg tilt toward the facing side). */
export const headBlob = (seed: number, a = 118, facing = 0, shape: HeadShape = "ref", view: View = "front"): Blob => {
  const S = HEAD_SHAPES[shape], q = view === "threeQuarter", f = facing || (rnd(seed, 6) < 0.5 ? -1 : 1);
  return {
    a: a * S.wk, b: a * 0.94 * S.bk * (1 + 0.08 * (rnd(seed, 1) - 0.5)),
    nTop: (q ? S.nTop + 0.55 : S.nTop) + 0.3 * (rnd(seed, 2) - 0.5), nBot: (q ? S.nBot - 0.1 : S.nBot) + 0.3 * (rnd(seed, 3) - 0.5),   // 3/4: the front jaw, only slightly softer: a natural rounded chin, not a teardrop and not a wide box
    egg: (q ? 0.6 * S.egg : S.egg) + 0.06 * (rnd(seed, 4) - 0.5),
    asym: q ? f * 0.12 : (0.06 + 0.04 * rnd(seed, 5)) * f,
    rot: q ? f * rad(9) + rad(4 * (rnd(seed, 7) - 0.5)) : rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
  };
};

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick"
  /** NEW (reference study): smug = heavy half-lids + a sideways smirk; smug_grin = the same with a big open grin; scheme = narrowed eyes, brows pulled
   *  down in the middle, a wide closed smile; squint = angry narrowed eyes, teeth; deadpan = round dot eyes, flat mouth, brows level */
  | "smug" | "smug_grin" | "scheme" | "squint" | "deadpan"
  /** v17.2: snore = shut eyes + a round open mouth (sleeping guard); stubborn = lidded eyes, brows pulled hard down, a frown */
  | "snore" | "stubborn"
  /** v19 stage 3: meme-level faces (the reference sheet), each with its own eyes / mouth and, where it helps, a sticker (tears, sweat, hearts, stars, coins, anger mark, ghost, ...) */
  | "troll" | "cry" | "rofl" | "rage" | "shark" | "tease" | "anxious" | "love" | "money" | "skeptic" | "wink" | "starstruck" | "dizzy" | "cute"
  | "confused" | "awe" | "bored" | "kiss" | "deaf" | "cool" | "dead" | "sideeye";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral"
  | "xx" | "heart" | "star" | "dollar" | "cute" | "awe" | "wide" | "side" | "shades";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick"
  | "tongue" | "gridTeeth" | "sharp" | "wail" | "bigO";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  smug: { eye: ["slit", "slit"], brow: [1, -3], mouth: "smirk" },
  smug_grin: { eye: ["slit", "slit"], brow: [0, -3], mouth: "grin" },
  scheme: { eye: ["slit", "slit"], brow: [4, -3], mouth: "smileWide" },
  squint: { eye: ["slit", "slit"], brow: [5, -2], mouth: "teeth" },
  deadpan: { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" },
  snore: { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" },
  stubborn: { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" },
  // v19 stage 3 (eyes [back, front], brows [inner, outer], mouth); stickers are in faceFx
  troll: { eye: ["slit", "slit"], brow: [6, -3], mouth: "gridTeeth" },
  cry: { eye: ["squeeze", "squeeze"], brow: [-4, 3], mouth: "wail" },
  rofl: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  rage: { eye: ["squeeze", "squeeze"], brow: [6, -3], mouth: "gridTeeth" },
  shark: { eye: ["slit", "slit"], brow: [1, -3], mouth: "sharp" },
  tease: { eye: ["dot", "squeeze"], brow: [-1, -4], mouth: "tongue" },
  anxious: { eye: ["wide", "wide"], brow: [-5, 3], mouth: "gridTeeth" },
  love: { eye: ["heart", "heart"], brow: [-2, -3], mouth: "smileWide" },
  money: { eye: ["dollar", "dollar"], brow: [-3, -3], mouth: "grin" },
  skeptic: { eye: ["lid", "lid"], brow: [2, -5], mouth: "dash" },
  wink: { eye: ["dot", "squeeze"], brow: [-1, -3], mouth: "smirk" },
  starstruck: { eye: ["star", "star"], brow: [-4, -4], mouth: "grin" },
  dizzy: { eye: ["spiral", "xx"], brow: [-3, 2], mouth: "tongue" },
  cute: { eye: ["cute", "cute"], brow: [-1, -2], mouth: "smile" },
  confused: { eye: ["dot", "small"], brow: [-4, 3], mouth: "wave" },
  awe: { eye: ["awe", "awe"], brow: [-6, -6], mouth: "bigO" },
  bored: { eye: ["lid", "lid"], brow: [0, 0], mouth: "dash" },
  kiss: { eye: ["dot", "squeeze"], brow: [-2, -3], mouth: "o" },
  deaf: { eye: ["dash", "dash"], brow: [2, -2], mouth: "frown" },
  cool: { eye: ["shades", "shades"], brow: [-1, -2], mouth: "smirk" },
  dead: { eye: ["xx", "xx"], brow: [-2, 2], mouth: "o" },
  sideeye: { eye: ["side", "side"], brow: [2, -1], mouth: "dash" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const NO_BLINK = new Set<EyeK>(["happy", "squeeze", "spiral", "xx", "heart", "star", "dollar", "shades"]);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && !NO_BLINK.has(k) ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 4.6 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    case "xx": p.stroke([[x - 6 * u, ey - 6 * u], [x + 6 * u, ey + 6 * u]], lw); p.stroke([[x + 6 * u, ey - 6 * u], [x - 6 * u, ey + 6 * u]], lw); break;
    case "heart": p.poly(heartPts(x, ey, 10 * u), "#e8434f", 1.8 * u); p.ell(x - 3.4 * u, ey - 3.2 * u, 1.8 * u, 1.4 * u, WHITE, 0); break;
    case "star": p.poly(starPts(x, ey, 11.5 * u, 5 * u, 5), "#ffcc33", 2 * u); break;
    case "dollar": {
      p.ell(x, ey, 10.5 * u, 10.5 * u, WHITE, 2.4 * u);
      const g = "#2f9e44", S: P2[] = [[x + 4 * u, ey - 4.2 * u], [x + 0.5 * u, ey - 6.5 * u], [x - 4 * u, ey - 3.6 * u], [x - 0.5 * u, ey], [x + 4 * u, ey + 3.6 * u], [x - 0.5 * u, ey + 6.5 * u], [x - 4 * u, ey + 4.2 * u]];
      p.stroke(S, 2.4 * u, g); p.stroke([[x, ey - 8.5 * u], [x, ey + 8.5 * u]], 1.4 * u, g); break;
    }
    case "cute": p.ell(x, ey, 7.8 * u, 9.2 * u, INK, 0); p.ell(x - 2.6 * u, ey - 3.6 * u, 2.9 * u, 3.3 * u, WHITE, 0); p.ell(x + 2.8 * u, ey + 3.4 * u, 1.4 * u, 1.4 * u, WHITE, 0); break;
    case "awe": p.ell(x, ey, 5 * u, 8.8 * u, INK, 0); p.ell(x - 1.6 * u, ey - 3.2 * u, 1.9 * u, 2.3 * u, WHITE, 0); break;
    case "wide": p.ell(x, ey, 9.5 * u, 10.5 * u, WHITE, 2.6 * u); p.dot(lx, ey + u, 2.4 * u); break;
    case "side": p.ell(x, ey, 8.5 * u, 6 * u, WHITE, 2.4 * u); p.dot(x + 4.6 * u, ey, 3 * u); p.stroke([[x - 9.5 * u, ey - 4 * u], [x + 9.5 * u, ey - 3 * u]], 3 * u); break;
    case "shades": p.ell(x, ey, 12 * u, 8 * u, INK, 0); p.stroke([[x - 8 * u, ey - 3.2 * u], [x - 2.5 * u, ey - 4.8 * u]], 1.8 * u, WHITE); break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

// ---------------- v19 stage 3: shapes + stickers of the meme faces ----------------
const heartPts = (x: number, y: number, s: number): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2; o.push([x + s * Math.pow(Math.sin(t), 3), y - (s / 16) * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
  return o;
};
const starPts = (x: number, y: number, R: number, r: number, n: number, rot = -Math.PI / 2): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i < 2 * n; i++) { const a = rot + (i * Math.PI) / n, rr = i % 2 ? r : R; o.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  return o;
};
const dropAt = (p: Pen, x: number, y: number, s: number) =>
  p.poly([[x, y - 7 * s], [x + 3 * s, y - 1.5 * s], [x + 4.2 * s, y + 2 * s], [x + 3 * s, y + 4.8 * s], [x, y + 6 * s], [x - 3 * s, y + 4.8 * s], [x - 4.2 * s, y + 2 * s], [x - 3 * s, y - 1.5 * s]], "#a9dcff", 1.8 * s);
const BLUSH = new Set<Expr>(["love", "cute", "kiss", "starstruck", "tease"]);
/** stickers of an expression. `under` = drawn BEFORE the eyes and mouth (blush); otherwise over the face. (cx, cy) = head centre, u = 1 % of the head width, f = facing side (+1 screen right). */
const faceFx = (p: Pen, expr: Expr, cx: number, cy: number, u: number, f: number, under = false, side = false) => {
  const fx = cx + (side ? 27 : 7) * u * f, ex = side ? 0 : 13 * u;
  if (under) {
    if (BLUSH.has(expr)) for (const sd of side ? [1] : [-1, 1]) p.ell(fx + sd * (side ? 6 : 24) * u, cy + 11 * u, 7.5 * u, 4.2 * u, "rgba(255,105,140,0.55)", 0);
    return;
  }
  const hearts = (pts: [number, number, number][]) => pts.forEach(([x, y, s]) => p.poly(heartPts(cx + x * u * f, cy + y * u, s * u), "#e8434f", 1.8 * u));
  const sparkle = (x: number, y: number, s: number) => p.poly(starPts(cx + x * u * f, cy + y * u, s * u, s * 0.28 * u, 4, 0), "#ffd23f", 1.4 * u);
  switch (expr) {
    case "nervous": dropAt(p, cx + 40 * u * f, cy - 22 * u, 0.55 * u); break;
    case "cry":
      for (const sd of side ? [1] : [-1, 1]) {
        const x = fx + sd * ex, t: P2[] = [[x - 3.5 * u, cy + 8 * u], [x + 3.5 * u, cy + 8 * u], [x + 5.5 * u, cy + 41 * u], [x - 5.5 * u, cy + 41 * u]];
        p.poly(t, "#7ec8f5", 0); p.stroke([...t, t[0]], 1.8 * u, "#3b78b8"); p.stroke([[x - u, cy + 12 * u], [x - 1.8 * u, cy + 32 * u]], 1.5 * u, "#e9f6ff");
      } break;
    case "rofl": dropAt(p, cx + 44 * u * f, cy - 24 * u, 0.7 * u); p.stroke([[cx - 52 * u, cy - 28 * u], [cx - 62 * u, cy - 32 * u]], 2.2 * u, "#6b6f9c"); p.stroke([[cx - 54 * u, cy - 18 * u], [cx - 65 * u, cy - 18 * u]], 2.2 * u, "#6b6f9c"); break;
    case "rage": {
      const x = cx + 36 * u * f, y = cy - 40 * u, r = 5.5 * u;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = (Math.atan2(-sy, -sx) * 180) / Math.PI; p.arc(x + sx * r, y + sy * r, r * 0.9, r * 0.9, a - 55, a + 55, 2.6 * u, "#e23b3b"); }
      dropAt(p, cx - 41 * u * f, cy - 24 * u, 0.6 * u); break;
    }
    case "tease": for (const sd of [-1, 1]) p.stroke([[cx + sd * 54 * u, cy - 12 * u], [cx + sd * 58 * u, cy - 6 * u], [cx + sd * 54 * u, cy], [cx + sd * 58 * u, cy + 6 * u]], 1.8 * u, "#46b04f"); break;
    case "anxious": dropAt(p, cx + 42 * u * f, cy - 20 * u, 0.65 * u); dropAt(p, cx - 44 * u * f, cy - 8 * u, 0.5 * u);
      for (let i = -2; i <= 1; i++) p.stroke([[cx + (i + 0.5) * 9 * u, cy - 38 * u], [cx + (i + 0.5) * 9 * u, cy - 28 * u]], 1.6 * u, "#5b5f93"); break;
    case "bored": for (let i = -2; i <= 1; i++) p.stroke([[cx + (i + 0.5) * 9 * u, cy - 38 * u], [cx + (i + 0.5) * 9 * u, cy - 29 * u]], 1.6 * u, "#5b5f93"); break;
    case "love": hearts([[46, -38, 5], [56, -22, 3.4]]); break;
    case "kiss": hearts([[40, 10, 4.5], [50, -6, 3]]); break;
    case "money": for (const [x, y] of [[-50, -36], [52, -30], [-56, -6]] as P2[]) { p.ell(cx + x * u, cy + y * u, 4.2 * u, 4.2 * u, "#f2c94c", 1.6 * u); p.stroke([[cx + x * u, cy + (y - 2) * u], [cx + x * u, cy + (y + 2) * u]], 1.2 * u, "#9a6b12"); } break;
    case "starstruck": sparkle(-48, -34, 7); sparkle(52, -30, 5.5); sparkle(46, 20, 4); break;
    case "cute": sparkle(-48, -30, 6); sparkle(50, -34, 4.5); break;
    case "skeptic": dropAt(p, cx + 42 * u * f, cy - 18 * u, 0.55 * u); break;
    case "sideeye": dropAt(p, cx - 42 * u * f, cy - 20 * u, 0.6 * u); break;
    case "dizzy": sparkle(-46, -36, 5); sparkle(46, -40, 4); break;
    case "confused": {
      const x = cx + 48 * u * f, y = cy - 42 * u, c = "#4a4a68";
      p.arc(x, y, 5 * u, 5 * u, 180, 410, 2.8 * u, c); p.stroke([[x + 3.2 * u, y + 3.2 * u], [x, y + 8 * u]], 2.8 * u, c); p.dot(x, y + 13 * u, 1.9 * u, c); break;
    }
    case "deaf": for (const sd of side ? [1] : [-1, 1]) p.ell(cx + (side ? 6 : sd * 48) * u, cy + 3 * u, 10 * u, 13 * u, "#8fd18a", 2.4 * u); dropAt(p, cx + 44 * u * f, cy - 30 * u, 0.5 * u); break;
    case "cool": {
      const xs = side ? [fx] : [fx - ex, fx + ex];
      if (xs.length === 2) p.stroke([[xs[0] + 9 * u, cy - 2 * u], [xs[1] - 9 * u, cy - 2 * u]], 3.6 * u);
      break;
    }
    case "dead": {
      const x = cx + 40 * u * f, y = cy - 48 * u;
      p.poly([[x - 6 * u, y + 2 * u], [x - 5 * u, y - 4 * u], [x, y - 8 * u], [x + 5 * u, y - 4 * u], [x + 6 * u, y + 2 * u], [x + 6 * u, y + 9 * u], [x + 3 * u, y + 6 * u], [x, y + 9 * u], [x - 3 * u, y + 6 * u], [x - 6 * u, y + 9 * u]], WHITE, 1.8 * u);
      p.dot(x - 2 * u, y - 2 * u, 1 * u); p.dot(x + 2 * u, y - 2 * u, 1 * u); break;
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    case "tongue": dmouth(p, mx, my - u, 10 * u * k, 6.5 * u, u); p.ell(mx + 3 * u * k, my + 6.5 * u, 4 * u, 5.5 * u, TONGUE, 2.4 * u); break;
    case "gridTeeth": {
      const w = 15 * u * k, h = 6.5 * u;
      p.poly([[mx - w, my - h], [mx + w, my - h], [mx + w * 0.9, my + h], [mx - w * 0.9, my + h]], WHITE, 3 * u);
      for (let i = -3; i <= 3; i++) p.stroke([[mx + (i * w) / 3.5, my - h], [mx + (i * w * 0.95) / 3.5, my + h]], 1.3 * u);
      p.stroke([[mx - w, my], [mx + w, my]], 1.3 * u); break;
    }
    case "sharp": {
      const w = 13 * u * k, n = 6;
      p.ell(mx, my, w, 7 * u, MOUTH, 0, 0, 180);
      for (let i = 0; i < n; i++) { const x0 = mx - w + (i * 2 * w) / n; p.poly([[x0, my], [x0 + (2 * w) / n, my], [x0 + w / n, my + 5.5 * u]], WHITE, 1.4 * u); }
      p.ell(mx, my, w, 7 * u, null, 3 * u, 0, 180); break;
    }
    case "wail": p.ell(mx, my + 3 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); p.clip(ellPts(mx, my + 3 * u, 9 * u * k, 11 * u), () => p.ell(mx, my + 13 * u, 6.5 * u * k, 5 * u, TONGUE, 0)); break;
    case "bigO": p.ell(mx, my + 3 * u, 6.5 * u * k, 11 * u, MOUTH, 3.2 * u); break;
  }
};

/** a ring in the frame colour (glasses) */
const rim = (p: Pen, x: number, y: number, rx: number, ry: number, w: number, col: string) => { const q = ellPts(x, y, rx, ry, 0, 360, 0); p.stroke([...q, q[0]], w, col); };

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
/** v15 per-figure face extras, set by bodyFront before faceFront */
const FX = { curl: false, monocle: false, back: false };
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, shiftK = 1, farK = 1, glasses?: string) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing * shiftK;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy, rims: [number, number][] = [];
  faceFx(p, expr, cx, cy, u, facing || 1, true);
  for (const side of [-1, 1]) {
    const far = facing && side === -facing ? farK : 1, x = fx + side * ex * (facing && shiftK > 1 ? (side === facing ? 0.95 : 0.8) : 1);
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u * far, side, look, skin);
    if (FX.monocle && side === (facing || 1)) { rim(p, x, ey, 11.6 * u * far, 11.6 * u * far, 2.4 * u * far, "#d9b040"); p.stroke(curve([x + side * 11 * u, ey + 6 * u], [x + side * 15 * u, ey + 24 * u], [x + side * 7 * u, ey + 46 * u]), 1.4 * u, "#d9b040"); }
    if (glasses) { rims.push([x, far]); rim(p, x, ey, 11.2 * u * far, 11 * u * far, 2.8 * u * far, glasses); }
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 6.4 * u, 3 * u);
  }
  if (glasses && rims.length === 2) { // bridge between the two rims + a temple stub on each outer side
    const [a, b] = rims[0][0] < rims[1][0] ? [rims[0], rims[1]] : [rims[1], rims[0]];
    p.stroke([[a[0] + 11 * u * a[1], ey - 2 * u], [b[0] - 11 * u * b[1], ey - 2 * u]], 3 * u, glasses);
    p.stroke([[a[0] - 11 * u * a[1], ey - 2 * u], [a[0] - 19 * u * a[1], ey - 4 * u]], 2.6 * u, glasses);
    p.stroke([[b[0] + 11 * u * b[1], ey - 2 * u], [b[0] + 19 * u * b[1], ey - 4 * u]], 2.6 * u, glasses);
  }
  const mx = cx + 8 * u * facing * shiftK, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, shiftK > 1 ? u * 0.86 : u);
  if (moustache) for (const s of [-1, 1]) {
    const ex = mx + s * (stout ? 19 : 15) * u, ey2 = cy + (stout ? 10.5 : 15) * u;
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [ex, ey2], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (FX.curl) p.arc(ex + s * 1.5 * u, ey2 - 3.6 * u, 4.4 * u, 4.4 * u, s > 0 ? 90 : -270, s > 0 ? 390 : 30, 2.3 * u, moustache);   // v15 handlebar curl
  }
  faceFx(p, expr, cx, cy, u, facing || 1);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, glasses?: string) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  faceFx(p, expr, hx, hy, u, 1, true, true);
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  if (glasses) { rim(p, ex, ey, 12 * u, 11.5 * u, 2.8 * u, glasses); p.stroke([[ex - 12 * u, ey - 2 * u], [hx - 20 * u, ey - 4 * u]], 2.6 * u, glasses); }
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  faceFx(p, expr, hx, hy, u, 1, false, true);
};

// ---------------- v17.4 STORY DETAILS: roman.js's way of dressing a character (own detail layers, shaded + inked), open to every story ----------------
// A detail is a small drawing function written in the story's own cast file and registered by name; an Outfit lists the names in `details`.
// Four slots, each called in every view with the geometry of that view (`c.view` = front | threeQuarter | back | side; return early for views the detail does not show):
//   behind: behind the whole figure (cape, backpack seen from behind, tail)   torso: inside the torso clip (pockets, stripes, apron, badge sewn on)
//   over:   over the torso, under the hands (lanyard, strap, necklace, stethoscope)   head: over hat and hair (headset, ribbon, flower, bandage)
export type DetailView = "front" | "threeQuarter" | "back" | "side";
export type BodyCtx = { o: Outfit; view: DetailView; facing: number; u: number; W: number; HH: number; chin: number; torsoBot: number; sole: number; tcx: number; ta: number; light: number; thick: number; ow: number };
export type TorsoCtx = { o: Outfit; view: DetailView; u: number; tcx: number; top: number; bot: number; ta: number; x: (f: number) => number; y: (f: number) => number };
export type HeadCtx = { o: Outfit; view: DetailView; facing: number; u: number; H: Blob; cx: number; hc: number; light: number; thick: number; ow: number };
export type Detail = { behind?: (p: Pen, c: BodyCtx) => void; torso?: (p: Pen, c: TorsoCtx) => void; over?: (p: Pen, c: BodyCtx) => void; head?: (p: Pen, c: HeadCtx) => void };
const DETAILS = new Map<string, Detail>(), DETAIL_WARNED = new Set<string>();
export const registerDetail = (name: string, d: Detail) => { DETAILS.set(name, d); };
const eachDetail = (o: Outfit, fn: (d: Detail) => void) => {
  for (const n of o.details ?? []) {
    const d = DETAILS.get(n);
    if (d) fn(d); else if (!DETAIL_WARNED.has(n)) { DETAIL_WARNED.add(n); console.warn(`detail "${n}" is listed in Outfit.details but never registered (registerDetail)`); }
  }
};

// ---------------- v17.2 Roman kit (theme "roman"; ported from the roman-v2 study; drawn through Pen, so yaw, tilt and every view work) ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
const SH_STEEL: C3 = [0.62, 0.64, 0.72];
type PtsFn = (pts: P2[]) => P2[];
const ident: PtsFn = (q) => q;
/** galea: iron bowl over the upper head, brass brow band + studs, transverse crest (`crestCol`), cheek guards (profile: the one over the ear; none from the back).
 *  `old` = a dented grey helmet with a rusty crest. `R` = the hat tilt (see hatOn). Also used for the loose helmet prop (`helmetCard` in roman.ts). */
export const galeaDraw = (p: Pen, H: Blob, cx: number, hc: number, light: number, ow: number, old: boolean, crestCol?: string, side = false, back = false, R: PtsFn = ident) => {
  const u = (2 * H.a) / 100, thick = thickAngle(light), A = H.a, B = H.b;
  const crest = crestCol ?? (old ? "#8d4b3f" : "#d2372f"), bowl = old ? "#8f8a7e" : STEEL, band = old ? "#a88a4a" : BRASS;
  const cy0 = hc - B * 0.98, bandY = hc - B * 0.42;
  const cw = side ? 1.0 * A : 1.24 * A, ch = side ? 0.32 * B : 0.72 * B;   // crest: wide fan from the front, a low ridge in profile
  const crP = R(ellPts(cx, cy0 + 2 * u, cw, ch, 180, 360, 0, 40));
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, cw, 0.3);
  if (!side) p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke(R([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * B * Math.cos(i / 11)]]), 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old && !side) p.clip(crP, () => { for (let i = 0; i < 6; i++) { const [ex, ey] = R([[cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u]])[0]; p.ell(ex, ey, 9 * u, 5 * u, "#6f6a5e", 0); } });
  p.inkRing(crP, ow * 0.85, thick);
  if (!side) p.poly(R(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u)), band, 2 * u);
  const bp = R(ellPts(cx, bandY, A * 1.05, B * 0.66, 180, 360, 0, 48));
  p.shadedFill(bp, bowl, mul(bowl, SH_STEEL), light, A, 0.4);
  p.clip(bp, () => {
    p.stroke(R(ellPts(cx - 20 * u, bandY - 0.3 * B, 0.25 * A, 0.18 * B, 200, 300, 0, 16)), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) { const [ex, ey] = R([[cx + Math.sin(i * 2.3) * 0.8 * A, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * B]])[0]; p.ell(ex, ey, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0); }
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band(R([[cx - A * 1.04, bandY], [cx + A * 1.04, bandY]]), band, 7 * u, 1.8 * u, "round");
  if (!side) for (const s of [-1, 1]) { const [ex, ey] = R([[cx + s * 0.55 * A, bandY]])[0]; p.dot(ex, ey, 2.2 * u, "#fff3c4"); }
  if (back) return;
  for (const s of side ? [-1] : [-1, 1]) {
    const x0 = side ? cx - 0.5 * A : cx + s * 0.78 * A, x1 = side ? cx + 0.1 * A : cx + s * 1.07 * A, y0 = bandY, y1 = hc + B * 0.48;
    const pts = R([[x0, y0], [x1, y0], [x1 - s * 0.04 * A, y1 - 0.1 * B], [x0 + s * 0.06 * A, y1], [x0 - s * 0.05 * A, (y0 + y1) / 2]]);
    p.shadedFill(pts, bowl, mul(bowl, SH_STEEL), light, 0.2 * A, 0.3);
    p.poly(pts, null, ow * 0.8);
    const [dx, dy] = R([[(x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * B]])[0]; p.dot(dx, dy, 2.2 * u, BRASS);
  }
};
/** crown: gold band with five points, a ruby + sapphires on the band, pearls on the tips; `locks` = hair colour at both sides of the head */
const crownDraw = (p: Pen, H: Blob, cx: number, hc: number, light: number, ow: number, locks?: string, R: PtsFn = ident) => {
  const u = (2 * H.a) / 100, thick = thickAngle(light);
  if (locks) for (const s of [-1, 1]) { const [lx, ly] = R([[cx + s * 0.97 * H.a, hc + 0.1 * H.b]])[0]; p.ell(lx, ly, 0.13 * H.a, 0.42 * H.b, locks, 2.6 * u); }
  const w = 0.8 * H.a, y0 = hc - H.b * 0.58, yb = y0 - 0.36 * H.b, yT = yb - 0.55 * H.b, yC = yb - 0.82 * H.b, vy = yb - 0.16 * H.b;
  const cp = R([[cx - w, y0 - 3 * u], [cx - w * 0.98, yT], [cx - w * 0.75, vy], [cx - w * 0.5, yT], [cx - w * 0.25, vy], [cx, yC], [cx + w * 0.25, vy], [cx + w * 0.5, yT], [cx + w * 0.75, vy], [cx + w * 0.98, yT], [cx + w, y0 - 3 * u], [cx, y0 + 3 * u]]);
  p.shadedFill(cp, "#f2c94c", "#b9852a", light, w, 0.4);
  p.clip(cp, () => {
    p.stroke(R([[cx - w, yb], [cx, yb + 2 * u], [cx + w, yb]]), 2.4 * u, "#9a6a1c");
    p.stroke(R(ellPts(cx - 0.55 * w, yb - 0.2 * H.b, 0.18 * w, 0.14 * H.b, 200, 310, 0, 12)), 3 * u, "#ffffff77");
  });
  p.inkRing(cp, ow * 0.85, thick);
  const ym = (y0 + yb) / 2 + u, at = (x: number, y: number) => R([[x, y]])[0];
  { const [gx, gy] = at(cx, ym); p.ell(gx, gy, 6.5 * u, 7.5 * u, "#d62839", 1.8 * u); }
  for (const s of [-1, 1]) {
    { const [gx, gy] = at(cx + s * 0.5 * w, ym); p.ell(gx, gy, 4.6 * u, 5.4 * u, "#2f6fd6", 1.6 * u); }
    { const [gx, gy] = at(cx + s * 0.84 * w, ym - u); p.ell(gx, gy, 3.2 * u, 3.6 * u, "#f6f1e6", 1.4 * u); }
  }
  for (const [x, y] of [[-0.98 * w, yT], [-0.5 * w, yT], [0, yC], [0.5 * w, yT], [0.98 * w, yT]]) { const [gx, gy] = at(cx + x, y - 2 * u); p.ell(gx, gy, 4.2 * u, 4.2 * u, "#f6f1e6", 1.6 * u); }
};
/** torso clothes of the Roman kit, drawn inside the torso clip (same coordinates as torsoDetail): armor plates + belt + studs | belt, toga sash, apron, neckline, ermine */
const romanTorso = (p: Pen, o: Outfit, tcx: number, top: number, bot: number, ta: number, u: number) => {
  const h = bot - top, x = (f: number) => tcx + f * ta, y = (f: number) => top + f * h, lw = 1.7 * u, old = o.armor === "old";
  if (o.armor) {
    const t0 = y(0.12), t1 = y(0.8), n = 5;
    for (let i = 0; i < n; i++) {
      const y0 = t0 + ((t1 - t0) * i) / n, y1 = t0 + ((t1 - t0) * (i + 1)) / n;
      const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
      p.poly([[x(-1.5), y0], [x(1.5), y0 + 3 * u], [x(1.5), y1 + 3 * u], [x(-1.5), y1]], c, lw);
    }
    p.band([[x(-1.4), y(0.84)], [x(1.4), y(0.84)]], o.trim ?? LEATHER, 0.09 * h, 1.5 * u);
    for (let i = -2; i <= 2; i++) p.dot(x(i * 0.3), y(0.84), 2.4 * u, BRASS);
    if (old) for (let i = 0; i < 5; i++) p.ell(x(Math.sin(i * 1.7) * 0.7), t0 + (t1 - t0) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    return;
  }
  p.band([[x(-1.4), y(0.82)], [x(1.4), y(0.82)]], o.apron ? "#5a3b2a" : "#e2c27a", 0.07 * h, 1.2 * u);
  if (o.toga) p.band([[x(-1.0), y(0.08)], [x(1.1), y(0.9)]], o.toga, 0.2 * h, 1.6 * u);
  if (o.apron) p.poly([[x(-0.55), y(0.8)], [x(0.55), y(0.8)], [x(0.6), y(1.1)], [x(-0.6), y(1.1)]], o.apron, lw);
  p.stroke([[x(-0.2), y(0.1)], [x(0), y(0.26)], [x(0.2), y(0.1)]], 2 * u);
  if (o.fur) {
    const fur = "#f7f3ea";
    p.band([[x(-1.5), y(0.09)], [x(1.5), y(0.09)]], fur, 0.17 * h, 1.4 * u);
    p.band([[x(0), y(0.14)], [x(0), y(0.95)]], fur, 0.3 * ta, 1.2 * u);
    for (let i = -3; i <= 3; i++) p.stroke([[x(i * 0.3), y(0.02)], [x(i * 0.3), y(0.1)]], 2.6 * u);
    for (let k = 0; k < 5; k++) p.stroke([[x(0), y(0.2 + k * 0.15)], [x(0), y(0.26 + k * 0.15)]], 2.6 * u);
  }
};
/** tunic skirt (+ leather strips with armor), drawn BEHIND the torso */
const romanSkirt = (p: Pen, o: Outfit, tcx: number, torsoBot: number, ta: number, HH: number, u: number, light: number, ow: number) => {
  const sk: P2[] = [[tcx - 0.92 * ta, torsoBot - 0.2 * HH], [tcx + 0.92 * ta, torsoBot - 0.2 * HH], [tcx + 1.0 * ta, torsoBot + 0.3 * HH], [tcx - 1.0 * ta, torsoBot + 0.3 * HH]];
  p.gradFill(sk, o.jacket, mul(o.jacket, SH_BODY), light, BODY_FLAT); p.poly(sk, null, ow * 0.8);
  if (o.armor) for (let i = -3; i <= 3; i++) {
    const x = tcx + i * 0.27 * ta, st: P2[] = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]];
    p.poly(st, o.armor === "old" ? "#5e4632" : LEATHER, 1.6 * u);
  }
};
const romanShoulders = (p: Pen, o: Outfit, tcx: number, chin: number, ta: number, HH: number, u: number) => {
  for (const s of [-1, 1]) p.poly(ellPts(tcx + s * 0.72 * ta, chin + 0.1 * HH, 0.42 * ta, 0.13 * HH, 180, 360, s * 8, 20), o.armor === "old" ? "#9a9384" : "#c5ccd3", 1.8 * u);
};
/** cape: behind the body from the front / 3/4; from the back it is drawn over the body with fold lines and a clasp (`over`) */
const romanCape = (p: Pen, o: Outfit, cx: number, W: number, HH: number, chin: number, sole: number, light: number, thick: number, ow: number, over: boolean) => {
  const col = o.cape!, cp: P2[] = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
  p.gradFill(cp, col, mul(col, [0.6, 0.6, 0.7]), light);
  if (over) p.clip(cp, () => { for (const k of [-0.3, 0, 0.3]) p.stroke([[cx + k * W, chin + 0.2 * HH], [cx + k * W * 1.25, sole - 0.5 * HH]], 1.8 * W / 100, mul(col, [0.62, 0.6, 0.7])); });
  p.inkRing(cp, ow * 0.8, thick);
  if (over) p.dot(cx, chin + 0.12 * HH, 4.4 * W / 100, BRASS);
};
/** profile cape: trails behind the walker */
const romanCapeSide = (p: Pen, o: Outfit, tcx: number, W: number, HH: number, chin: number, sole: number, light: number, thick: number, ow: number) => {
  const col = o.cape!, cp: P2[] = [[tcx - 0.05 * W, chin + 0.06 * HH], [tcx + 0.12 * W, chin + 0.12 * HH], [tcx + 0.05 * W, sole - 0.5 * HH], [tcx - 0.55 * W, sole - 0.42 * HH], [tcx - 0.4 * W, chin + 0.45 * HH]];
  p.gradFill(cp, col, mul(col, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean, fq = 0) => {
  if (o.hair && o.hairCut && FEM_CUTS.has(o.hairCut) && o.hat !== "tricorn" && o.hat !== "bonnet") hairBack(p, o, H, cx, hc, light, ow, fq, side);
  if ((o.hat === "hair" || o.hat === "tricorn") && o.hairStyle && o.hair) hairLobes(p, o, H, cx, hc, ow, fq, side);
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, ys = 0, back = false) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else if (back) {
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft only; peak and badge are front-only
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    if (o.hat === "hair" && o.hairCut && o.hair && side) { hairCutSide(p, o, hp, H, cx, hc, light, ow); return; }
    if (o.hat === "hair" && o.hairCut && o.hair && !side) { hairCutDraw(p, o, hp, H, cx, hc, light, ow, facing, seed, ys); return; }
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      const yx = (x: number) => x + ys * Math.max(0, 1 - ((x - cx) / (1.05 * H.a)) ** 2); // head turn: the lower edge follows the face
      for (let i = 1; i < 6; i++) arc.push([yx(x0 + ((x1 - x0) * i) / 6), y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (o.hat === "hair" && o.hairStyle && !side) hairDetail(p, o, cx, hc, H, cut, ow, ys, arc);
    p.poly(arc, null, o.hat === "hair" && o.hairStyle ? ow * 1.25 : ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      const sy0 = ys * Math.max(0, 1 - ((s * 6 * u) / (1.05 * H.a)) ** 2);
      p.stroke([[cx + s * 10 * u + sy0, cut - 30 * u], [cx + s * 2 * u + sy0, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else if (!back) {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u + ys, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tricorn" && side) { // profile: a boat-shaped hat, front point forward, no emblem
    const yb = crown + 0.2 * HH, col = o.hatCol ?? "#2a2630", gold = "#e0b040", a = H.a;
    const body = R([[cx - 1.05 * a, yb - 0.02 * HH], [cx - 0.6 * a, yb + 0.07 * HH], [cx + 0.3 * a, yb + 0.08 * HH], [cx + 1.25 * a, yb - 0.08 * HH], [cx + 0.8 * a, yb - 0.22 * HH], [cx + 0.1 * a, yb - 0.38 * HH], [cx - 0.65 * a, yb - 0.3 * HH]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 1.2 * a, 0.4);
    p.stroke(R([[cx - 1.0 * a, yb + 0.0 * HH], [cx - 0.6 * a, yb + 0.04 * HH], [cx + 0.3 * a, yb + 0.05 * HH], [cx + 1.2 * a, yb - 0.09 * HH]]), 3.4 * u, gold);
    p.poly(body, null, ow);
  } else if (o.hat === "tricorn") {
    const yb = crown + 0.2 * HH, col = o.hatCol ?? "#2a2630", gold = "#e0b040";
    const low: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, xx = 2 * t - 1; low.push([cx + xx * 1.24 * H.a, yb + 0.07 * HH * (1 - xx * xx) - 0.22 * HH * Math.pow(Math.abs(xx), 3.2)]); }
    const top: P2[] = [[cx + 0.97 * H.a, yb - 0.36 * HH], [cx + 0.5 * H.a, yb - 0.6 * HH], [cx, yb - 0.52 * HH], [cx - 0.5 * H.a, yb - 0.6 * HH], [cx - 0.97 * H.a, yb - 0.36 * HH]];
    const body = R([...low, ...top]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 1.2 * H.a, 0.4);
    p.stroke(R(low.map(([x, y]) => [x, y - 0.03 * HH] as P2)), 3.4 * u, gold);
    p.poly(body, null, ow);
    const [sx, sy] = R([[cx, yb - 0.27 * HH]])[0];
    if (!back) { // skull emblem is front-only
    p.stroke([[sx - 12 * u, sy + 6 * u], [sx + 12 * u, sy + 17 * u]], 2.8 * u, "#f4f1e6");
    p.stroke([[sx + 12 * u, sy + 6 * u], [sx - 12 * u, sy + 17 * u]], 2.8 * u, "#f4f1e6");
    p.ell(sx, sy, 9 * u, 9 * u, "#f4f1e6", 1.2 * u);
    for (const d of [-1, 1]) p.dot(sx + d * 3.6 * u, sy - 0.5 * u, 2.2 * u, INK);
    p.stroke([[sx - 3 * u, sy + 9 * u], [sx + 3 * u, sy + 9 * u]], 1.6 * u, INK);
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "boater") { // flat straw hat: a wide flat brim, a short flat-topped crown, a ribbon band (hatCol)
    const yb = crown + 0.2 * HH, ht = 0.34 * HH, wc = 0.3 * W, straw = "#e8d08a", band = o.hatCol ?? "#b02a2a", deg = (a * 180) / Math.PI;
    const [bx, by] = R([[cx + (side ? 5 * u : 0), yb]])[0];
    p.ell(bx, by, 0.56 * W, 0.075 * HH, mul(straw, [0.93, 0.9, 0.85]), ow, 0, 360, deg);              // brim (seen slightly from above)
    const body = R([[cx - wc, yb + 0.02 * HH], [cx - wc * 0.97, yb - ht], [cx + wc * 0.97, yb - ht], [cx + wc, yb + 0.02 * HH]]);
    p.shadedFill(body, straw, mul(straw, SH_FELT), light, wc, 0.4);
    p.clip(body, () => p.band(R([[cx - wc - 4 * u, yb - 0.07 * HH], [cx + wc + 4 * u, yb - 0.07 * HH]]), band, 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [tx, ty] = R([[cx, yb - ht]])[0];
    p.ell(tx, ty, wc * 0.97, 0.04 * HH, shade(straw, 1.06), ow * 0.8, 0, 360, deg);                      // flat top
  } else if (o.hat === "peaked") { // officer / captain cap: a flat round crown wider than the head, a band (hatCol), a front visor
    const yb = crown + 0.22 * HH, col = o.cap ?? "#1f3a5f", band = o.hatCol ?? "#14141a", wt = 0.56 * W, deg = (a * 180) / Math.PI;
    const crownPts = R([[cx - 0.45 * W, yb], [cx - wt, yb - 0.1 * HH], [cx - 0.5 * W, yb - 0.26 * HH], [cx, yb - 0.3 * HH], [cx + 0.5 * W, yb - 0.26 * HH], [cx + wt, yb - 0.1 * HH], [cx + 0.45 * W, yb]]);
    p.shadedFill(crownPts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(crownPts, () => p.band(R([[cx - wt - 4 * u, yb - 0.01 * HH], [cx + wt + 4 * u, yb - 0.01 * HH]]), band, 0.1 * HH, 0.8 * u));
    p.poly(crownPts, null, ow);
    if (side) p.poly(R([[cx + 0.3 * W, yb + 0.02 * HH], [cx + 0.78 * W, yb + 0.07 * HH], [cx + 0.3 * W, yb + 0.1 * HH]]), shade(band, 1.1), ow);
    else if (!back) {
      const [vx, vy] = R([[cx + 3 * u * facing, yb + 0.05 * HH]])[0];
      p.ell(vx, vy, 0.34 * W, 0.06 * HH, shade(band, 1.15), ow, 0, 180, deg);                              // visor
      const [bx, by] = R([[cx, yb - 0.1 * HH]])[0];
      p.ell(bx, by, 8 * u, 7 * u, "#e0b040", 2 * u, 0, 360, deg); p.arc(bx, by, 3.5 * u, 3 * u, 200, 500, 1.6 * u);   // gold badge
    }
  } else if (o.hat === "galea" || o.hat === "galea_old") { // v17.2 Roman helmet: iron bowl, brass band, transverse crest (colour = hatCol), cheek guards
    galeaDraw(p, H, cx, hc, light, ow, o.hat === "galea_old", o.hatCol, side, back, R);
  } else if (o.hat === "crown") { // v17.2 king's crown (hair colour at the sides = `locks`)
    crownDraw(p, H, cx, hc, light, ow, o.locks, R);
  } else if (o.hat === "helmet") { // v15 steel field helmet: dome wider than the skull, rim ring, round badge, gloss
    const yb = crown + 0.2 * HH, col = o.cap ?? "#5b6b45", rimC = o.hatCol ?? shade(col, 0.72), wd = 0.6 * W;
    const dome = R([...ellPts(cx, yb, wd, 0.62 * HH, 180, 360, 0, 28), [cx + wd * 1.04, yb + 0.06 * HH], [cx, yb + 0.1 * HH], [cx - wd * 1.04, yb + 0.06 * HH]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, wd, 0.4);
    p.poly(dome, null, ow);
    p.band(R(curve([cx - wd, yb + 0.05 * HH], [cx, yb + 0.11 * HH], [cx + wd, yb + 0.05 * HH])), rimC, 0.05 * HH, ow * 0.7, "round");
    if (!back) { const [bx, by] = R([[cx + 4 * u * facing, yb - 0.24 * HH]])[0]; p.ell(bx, by, 8 * u, 8 * u, o.emblem?.[0] ?? "#e8e0d0", 2 * u); p.dot(bx, by, 3 * u, o.emblem?.[1] ?? "#c8332f"); }
    p.stroke(R(curve([cx - 0.4 * wd, yb - 0.4 * HH], [cx - 0.15 * wd, yb - 0.5 * HH], [cx + 0.25 * wd, yb - 0.52 * HH])), 2.8 * u, "rgba(255,255,255,0.38)");
  } else if (o.hat === "flatcap") { // v15 driver's flat cap: puffy crown leaning to one side, seams, button, short visor
    const yb = crown + 0.22 * HH, col = o.cap ?? "#6a5a48", s = facing || (rnd(seed, 22) < 0.5 ? -1 : 1);
    const body = R([[cx - 0.5 * W, yb + 0.02 * HH], [cx - 0.52 * W, yb - 0.12 * HH], [cx - 0.3 * W + s * 0.03 * W, yb - 0.3 * HH], [cx + s * 0.12 * W, yb - 0.34 * HH], [cx + 0.42 * W + s * 0.05 * W, yb - 0.26 * HH], [cx + 0.55 * W, yb - 0.08 * HH], [cx + 0.5 * W, yb + 0.03 * HH], [cx, yb + 0.07 * HH]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.55 * W, 0.4);
    p.clip(body, () => { for (let i = 0; i < 4; i++) p.stroke(R(curve([cx + s * 0.12 * W, yb - 0.33 * HH], [cx + (i - 1.5) * 0.2 * W, yb - 0.18 * HH], [cx + (i - 1.5) * 0.36 * W, yb + 0.04 * HH])), 1.4 * u, mul(col, [0.6, 0.6, 0.7])); });
    p.poly(body, null, ow);
    const [bx, by] = R([[cx + s * 0.12 * W, yb - 0.33 * HH]])[0]; p.dot(bx, by, 3.6 * u, INK); p.dot(bx, by, 2.5 * u, mix(col, "#ffffff", 0.35));
    if (side) p.poly(R([[cx + 0.3 * W, yb + 0.02 * HH], [cx + 0.72 * W, yb + 0.07 * HH], [cx + 0.3 * W, yb + 0.1 * HH]]), shade(col, 0.7), ow);
    else if (!back) { const [vx, vy] = R([[cx + 4 * u * facing, yb + 0.07 * HH]])[0]; p.ell(vx, vy, 0.3 * W, 0.05 * HH, shade(col, 0.7), ow, 0, 180, (a * 180) / Math.PI); }
  } else if (o.hat === "headset") { // v15 tank-crew cap + headphones: dark skull cap, headband over it, an ear cup each side
    const yb = crown + 0.3 * HH, col = o.cap ?? "#1b1b20", cup = o.hatCol ?? "#2c2c34", wd = 0.53 * W, deg = (a * 180) / Math.PI;
    const dome = R([...ellPts(cx, yb, wd, 0.5 * HH, 180, 360, 0, 28), [cx + wd * 0.98, yb + 0.04 * HH], [cx, yb + 0.09 * HH], [cx - wd * 0.98, yb + 0.04 * HH]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, wd, 0.4); p.poly(dome, null, ow);
    p.band(R(curve([cx - 0.98 * H.a, hc - 0.02 * HH], [cx, crown - 0.24 * HH], [cx + 0.98 * H.a, hc - 0.02 * HH])), cup, 4.6 * u, ow * 0.7, "round");
    for (const sd of side ? [0] : [-1, 1]) { const [ex, ey2] = R([[side ? cx - 0.08 * H.a : cx + sd * 1.0 * H.a, hc + 0.0 * HH]])[0]; p.ell(ex, ey2, 0.13 * H.a, 0.2 * H.b, cup, ow, 0, 360, deg); p.ell(ex, ey2, 0.06 * H.a, 0.12 * H.b, mix(cup, "#ffffff", 0.22), 0, 0, 360, deg); }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- NEW: clothing detail + hair detail ----------------
const dashes = (p: Pen, a: P2, b: P2, w: number, col: string, n = 8) => {
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.15) / n, t1 = (i + 0.62) / n;
    p.stroke([[a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]], w, col);
  }
};
const patchHand = (p: Pen, cx: number, cy: number, s: number, col = "#e8f3f2") => {
  p.ell(cx, cy + 0.12 * s, 0.34 * s, 0.3 * s, col, 0);
  for (let i = 0; i < 4; i++) { const x = cx + (i - 1.5) * 0.19 * s; p.stroke([[x, cy], [x + (i - 1.5) * 0.03 * s, cy - (0.5 - Math.abs(i - 1.5) * 0.08) * s]], 0.14 * s, col); }
  p.stroke([[cx + 0.28 * s, cy + 0.2 * s], [cx + 0.55 * s, cy - 0.02 * s]], 0.14 * s, col);
};
const patchSkull = (p: Pen, cx: number, cy: number, s: number) => {
  p.poly([[cx - 0.5 * s, cy - 0.38 * s], [cx + 0.5 * s, cy - 0.38 * s], [cx + 0.5 * s, cy + 0.36 * s], [cx - 0.5 * s, cy + 0.36 * s]], "#f4f1e6", 1.4 * (s / 20));
  for (const d of [-1, 1]) p.dot(cx + d * 0.22 * s, cy - 0.08 * s, 0.1 * s, INK);
  for (let i = -1; i <= 1; i++) p.stroke([[cx + i * 0.2 * s, cy + 0.12 * s], [cx + i * 0.2 * s, cy + 0.3 * s]], 0.06 * s, INK);
};
/** soft shadow over everything drawn on the torso (shirt, lapels, pocket...), same axis as gradFill, so the details share the body gradation */
const shadeOver = (p: Pen, pts: P2[], light: number, a: number) => {
  const g = p.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
  let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
  for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  const dc = cx * dx + cy * dy;
  const [ax, ay] = p.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = p.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
  const gr = g.createLinearGradient(ax, ay, bx, by);
  gr.addColorStop(0, "rgba(30,16,60,0)"); gr.addColorStop(0.3, "rgba(30,16,60,0)"); gr.addColorStop(1, `rgba(30,16,60,${a})`);
  p.clip(pts, () => { g.fillStyle = gr; g.fillRect(-3000, -3000, 6000, 6000); });
};
/** v15: cel crescent + rim over everything drawn on a torso (after the clothing details), so lapels / belts sit in the same light */
const celOver = (p: Pen, pts: P2[], light: number, R: number) => p.cel(pts, "#1d1038", light, R, 0.2, 0.3, true);
/** v15: soft cast shadow of the head on the chest / collar */
const chinShadow = (p: Pen, tp: P2[], hc: number, H: Blob, light: number, HH: number) => {
  const g = p.g, dx = -Math.cos(light), dy = Math.abs(Math.sin(light)) * 0.2;
  const e = ellPts(300 + dx * 0.12 * H.a, hc + 0.42 * HH + dy * 20, 0.86 * H.a, 0.5 * H.b, 0, 360, 0, 40);
  p.clip(tp, () => { p.path(e, true); g.fillStyle = "rgba(24,10,48,0.34)"; g.fill(); });
};
/** v15: a few fabric fold strokes + a chest emblem, inside the torso clip */
const foldsAndEmblem = (p: Pen, o: Outfit, tcx: number, chin: number, torsoBot: number, ta: number, u: number, seed: number, facing: number) => {
  const HH = (torsoBot - chin) / 1.1, g = p.g;
  g.save(); g.globalAlpha = 0.34;
  const side = rnd(seed, 21) < 0.5 ? -1 : 1;
  p.stroke(curve([tcx + side * 0.95 * ta, chin + 0.55 * HH], [tcx + side * 0.5 * ta, chin + 0.62 * HH], [tcx + side * 0.15 * ta, chin + 0.78 * HH]), 2.6 * u, "#1d1038");
  p.stroke(curve([tcx - side * 0.9 * ta, chin + 0.78 * HH], [tcx - side * 0.5 * ta, chin + 0.88 * HH], [tcx - side * 0.1 * ta, chin + 0.98 * HH]), 2.2 * u, "#1d1038");
  g.restore();
  if (o.emblem && o.emblem.length) {
    const s = facing || 1, ex = tcx - s * 0.42 * ta, ey = chin + 0.26 * HH, w = 0.46 * ta, h = 0.28 * ta, n = o.emblem.length;
    p.poly([[ex - w / 2, ey - h / 2], [ex + w / 2, ey - h / 2], [ex + w / 2, ey + h / 2], [ex - w / 2, ey + h / 2]], o.emblem[0], 0);
    for (let i = 1; i < n; i++) p.poly([[ex - w / 2, ey - h / 2 + (h * i) / n], [ex + w / 2, ey - h / 2 + (h * i) / n], [ex + w / 2, ey + h / 2], [ex - w / 2, ey + h / 2]], o.emblem[i], 0);
    if (o.emblemTri) p.poly([[ex - w / 2, ey - h / 2], [ex, ey], [ex - w / 2, ey + h / 2]], o.emblemTri, 0);
    p.poly([[ex - w / 2, ey - h / 2], [ex + w / 2, ey - h / 2], [ex + w / 2, ey + h / 2], [ex - w / 2, ey + h / 2]], null, 1.8 * u);
  }
};
/** v15 women's cuts: `hairBack` draws the masses behind the head; the cap + fringe (+ bun / tie) come from hairCutDraw / hairCutSide */
const FEM_CUTS = new Set<string>(["long", "bob", "ponytail", "bun", "pigtails"]);
const SWEEP = new Set<string>(["swept", "long", "ponytail", "bun"]);   // cuts with a side-swept fringe
/** closed Catmull-Rom smoothing of a polygon (n points per segment) */
const smoothClosed = (pts: P2[], n = 6): P2[] => {
  const out: P2[] = [], m = pts.length;
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i + m - 1) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, c = (j: 0 | 1) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([c(0), c(1)]);
    }
  }
  return out;
};
const hairBack = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, fq: number, side: boolean) => {
  const col = o.hair!, dark = shade(col, 0.55), a = H.a, b = H.b, u = (2 * a) / 100, kind = o.hairCut!, tie = o.hairTie ?? "#d94f70", back = FX.back;
  const fq2 = o.hat === "hair" ? fq : 0;
  const draw = (raw: P2[], strands: [P2, P2, P2][]) => {
    const pts = smoothClosed(raw);   // rounded locks instead of straight polygon edges
    p.shadedFill(pts, col, mul(col, SH_FELT), light, a, 0.35);
    p.clip(pts, () => { for (const [s0, k, e] of strands) p.stroke(curve(s0, k, e), 1.3 * u, dark); });
    p.poly(pts, null, ow * 1.1);
  };
  const rot = (pts: P2[], x0: number, y0: number, deg: number): P2[] => rotPts(pts, rad(deg), x0, y0);
  const ring = (x: number, y: number, deg: number) => p.ell(x, y, 0.12 * a, 0.07 * b, tie, ow * 0.8, 0, 360, deg);
  const tsd = fq2 ? -fq2 : (H.seed % 2 ? 1 : -1);   // the side a single tail hangs on (never the side turned toward the viewer's face)
  if (kind === "long" || kind === "bob") {
    const L = kind === "long" ? 1.4 : 1.0, bob = kind === "bob";
    const edge = (sd: number, k: number, dx: number): P2[] => [
      [cx + dx + sd * 0.78 * a, hc - 0.7 * b], [cx + dx + sd * 1.06 * a * k, hc - 0.25 * b], [cx + dx + sd * 1.15 * a * k, hc + 0.3 * b],
      [cx + dx + sd * (bob ? 1.12 : 1.14) * a * k, hc + (L - 0.4) * b], [cx + dx + sd * (bob ? 0.84 : 1.0) * a * k, hc + L * b],
    ];
    const strands = (sd: number, k: number, dx: number): [P2, P2, P2][] => [0, 1, 2].map((i) => [[cx + dx + sd * (0.9 + i * 0.1) * a * k, hc - 0.4 * b], [cx + dx + sd * (1.0 + i * 0.07) * a * k, hc + 0.4 * b], [cx + dx + sd * (0.92 + i * 0.07) * a * k, hc + (L - 0.1) * b]] as [P2, P2, P2]);
    if (side) {
      const pts: P2[] = [[cx - 0.2 * a, hc - 0.9 * b], [cx - 0.8 * a, hc - 0.55 * b], [cx - 1.1 * a, hc + 0.1 * b], [cx - 1.12 * a, hc + (L - 0.3) * b], [cx - (bob ? 0.8 : 0.95) * a, hc + L * b], [cx - 0.5 * a, hc + (L - 0.05) * b], [cx - 0.2 * a, hc + 0.7 * b], [cx + 0.05 * a, hc + 0.1 * b]];
      draw(pts, [0, 1, 2].map((i) => [[cx - (0.5 + i * 0.2) * a, hc - 0.4 * b], [cx - (0.7 + i * 0.15) * a, hc + 0.4 * b], [cx - (0.6 + i * 0.15) * a, hc + (L - 0.1) * b]] as [P2, P2, P2]));
    } else if (back) {
      const l = edge(-1, 1, 0), r = edge(1, 1, 0).reverse();
      const mid: P2[] = [[cx - 0.55 * a, hc + L * b + 0.04 * b], [cx - 0.2 * a, hc + L * b + 0.07 * b], [cx + 0.2 * a, hc + L * b + 0.03 * b], [cx + 0.55 * a, hc + L * b + 0.06 * b]];
      draw([...l, ...mid, ...r], [...strands(-1, 1, 0), ...strands(1, 1, 0)]);
    } else {
      for (const sd of [-1, 1]) {
        const lead = fq2 !== 0 && sd === fq2, trail = fq2 !== 0 && sd === -fq2, k = lead ? 0.72 : trail ? 1.18 : 1, dx = sd * (lead ? -0.17 : trail ? 0.08 : 0) * a;
        const out = edge(sd, k, dx), inner: P2[] = [[cx + dx + sd * 0.6 * a * k, hc + (L - 0.04) * b], [cx + dx + sd * 0.62 * a, hc + (L - 0.5) * b], [cx + dx + sd * 0.5 * a, hc + 0.2 * b], [cx + dx + sd * 0.3 * a, hc - 0.6 * b]];
        draw([...out, ...inner], strands(sd, k, dx));
      }
    }
  } else if (kind === "ponytail") {
    if (back && !side) {   // seen from behind the tail hangs down the nape
      draw([[cx - 0.2 * a, hc + 0.5 * b], [cx - 0.34 * a, hc + 1.0 * b], [cx - 0.16 * a, hc + 1.5 * b], [cx + 0.1 * a, hc + 1.58 * b], [cx + 0.3 * a, hc + 1.05 * b], [cx + 0.2 * a, hc + 0.5 * b]], [[[cx - 0.1 * a, hc + 0.6 * b], [cx - 0.14 * a, hc + 1.0 * b], [cx - 0.04 * a, hc + 1.5 * b]], [[cx + 0.1 * a, hc + 0.6 * b], [cx + 0.18 * a, hc + 1.0 * b], [cx + 0.14 * a, hc + 1.5 * b]]]);
    } else if (side) {
      draw([[cx - 0.5 * a, hc - 0.85 * b], [cx - 0.95 * a, hc - 0.7 * b], [cx - 1.45 * a, hc - 0.1 * b], [cx - 1.6 * a, hc + 0.6 * b], [cx - 1.4 * a, hc + 1.2 * b], [cx - 1.25 * a, hc + 0.55 * b], [cx - 0.95 * a, hc], [cx - 0.5 * a, hc - 0.3 * b]], [[[cx - 0.8 * a, hc - 0.6 * b], [cx - 1.3 * a, hc], [cx - 1.4 * a, hc + 0.9 * b]], [[cx - 0.95 * a, hc - 0.5 * b], [cx - 1.35 * a, hc + 0.1 * b], [cx - 1.3 * a, hc + 0.6 * b]]]);
      ring(cx - 0.8 * a, hc - 0.72 * b, -20);
    } else {
      const sd = tsd, tail: P2[] = [[cx + sd * 0.6 * a, hc - 0.78 * b], [cx + sd * 1.0 * a, hc - 0.9 * b], [cx + sd * 1.55 * a, hc - 0.3 * b], [cx + sd * 1.7 * a, hc + 0.4 * b], [cx + sd * 1.5 * a, hc + 0.95 * b], [cx + sd * 1.35 * a, hc + 0.45 * b], [cx + sd * 1.1 * a, hc - 0.1 * b], [cx + sd * 0.75 * a, hc - 0.45 * b]];
      draw(tail, [[[cx + sd * 1.0 * a, hc - 0.7 * b], [cx + sd * 1.5 * a, hc - 0.1 * b], [cx + sd * 1.55 * a, hc + 0.7 * b]], [[cx + sd * 0.9 * a, hc - 0.6 * b], [cx + sd * 1.3 * a, hc], [cx + sd * 1.38 * a, hc + 0.5 * b]]]);
    }
  } else if (kind === "pigtails") {
    const mk = (sd: number, k: number, dx: number) => {
      const pts: P2[] = [[cx + dx + sd * 0.92 * a, hc - 0.35 * b], [cx + dx + sd * 1.2 * a * k, hc - 0.3 * b], [cx + dx + sd * 1.5 * a * k, hc + 0.3 * b], [cx + dx + sd * 1.55 * a * k, hc + 0.85 * b], [cx + dx + sd * 1.38 * a * k, hc + 1.12 * b], [cx + dx + sd * 1.22 * a * k, hc + 0.7 * b], [cx + dx + sd * 1.0 * a, hc + 0.1 * b]];
      draw(pts, [[[cx + dx + sd * 1.12 * a, hc - 0.2 * b], [cx + dx + sd * 1.45 * a * k, hc + 0.3 * b], [cx + dx + sd * 1.45 * a * k, hc + 0.9 * b]]]);
      ring(cx + dx + sd * 1.0 * a, hc - 0.3 * b, sd * 20);
    };
    if (side) {
      draw([[cx - 0.3 * a, hc - 0.5 * b], [cx - 0.9 * a, hc - 0.3 * b], [cx - 1.3 * a, hc + 0.4 * b], [cx - 1.2 * a, hc + 1.1 * b], [cx - 0.95 * a, hc + 0.6 * b], [cx - 0.5 * a, hc + 0.1 * b]], [[[cx - 0.8 * a, hc - 0.2 * b], [cx - 1.15 * a, hc + 0.4 * b], [cx - 1.1 * a, hc + 0.95 * b]]]);
      ring(cx - 0.6 * a, hc - 0.28 * b, -20);
    } else for (const sd of [-1, 1]) { const lead = fq2 !== 0 && sd === fq2, trail = fq2 !== 0 && sd === -fq2; mk(sd, lead ? 0.75 : trail ? 1.1 : 1, sd * (lead ? -0.17 : trail ? 0.06 : 0) * a); }
  }
  if (kind === "bun" && (side || back)) {   // seen from the side / behind the bun sits on the crown (front view: drawn in hairCutDraw)
    const bx = side ? cx - 0.45 * a : cx, by = hc - 1.1 * b;
    p.ell(bx, by, 0.36 * a, 0.3 * b, col, ow * 1.15); p.arc(bx, by, 0.22 * a, 0.17 * b, 200, 340, 1.5 * u, dark); p.ell(bx, by + 0.22 * b, 0.3 * a, 0.07 * b, tie, ow * 0.8);
  }
};
/** v15: aviator goggles pushed up on the forehead (frame colour `o.goggles`) */
const gogglesDraw = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, ow: number) => {
  const col = o.goggles!, u = (2 * H.a) / 100, y = hc - 0.66 * H.b;
  p.band(curve([cx - 1.0 * H.a, y + 0.06 * H.b], [cx, y - 0.05 * H.b], [cx + 1.0 * H.a, y + 0.06 * H.b]), shade(col, 0.55), 4.4 * u, ow * 0.6);
  p.stroke([[cx - 0.07 * H.a, y], [cx + 0.07 * H.a, y]], 3.4 * u, col);
  for (const sd of [-1, 1]) {
    const gx = cx + sd * 0.3 * H.a;
    p.ell(gx, y, 0.24 * H.a, 0.2 * H.b, col, ow * 0.8); p.ell(gx, y, 0.165 * H.a, 0.135 * H.b, "#9fd6ea", 0);
    p.stroke([[gx - 0.08 * H.a, y - 0.03 * H.b], [gx + 0.04 * H.a, y - 0.08 * H.b]], 2 * u, "rgba(255,255,255,0.75)");
  }
};
/** v15: shadow thrown by a hat brim / fringe on the forehead */
const brimShadow = (p: Pen, hp: P2[], hc: number, H: Blob, a: number) => {
  const g = p.g;
  if (V15.soft > 0) {   // v17.3: no hard lower edge: 40 ellipses that grow downward, each with a small alpha = a soft fade
    const N = 40, a1 = 1 - Math.pow(1 - a, 1 / N);
    p.clip(hp, () => {
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), ry = 0.62 * H.b * (0.5 + 0.95 * t * t * (3 - 2 * t));
        p.path(ellPts(300, hc - 0.62 * H.b - 0.1 * H.b * (1 - t), 1.4 * H.a, ry, 0, 360, 0, 40), true);
        g.fillStyle = `rgba(40,24,24,${a1})`; g.fill();
      }
    });
    return;
  }
  const e = ellPts(300, hc - 0.62 * H.b, 1.35 * H.a, 0.62 * H.b, 0, 360, 0, 40);
  p.clip(hp, () => { p.path(e, true); g.fillStyle = `rgba(40,24,24,${a})`; g.fill(); });
};
/** clothes drawn inside the torso clip: x(f) = across (f = -1..1 is the torso edge), y(f) = down (0 = shoulders, 1 = hem) */
const torsoDetail = (p: Pen, o: Outfit, tcx: number, top: number, bot: number, ta: number, u: number) => {
  const h = bot - top, j = o.jacket, trim = o.trim ?? "#fff6dc", lw = 1.7 * u;
  const x = (f: number) => tcx + f * ta, y = (f: number) => top + f * h;
  if (o.style === "roman") romanTorso(p, o, tcx, top, bot, ta, u);
  else if (o.style === "overalls") {
    const bib = o.bib ?? "#3f7fcf";
    for (const s of [-1, 1]) p.poly([[x(s * 0.66), y(-0.05)], [x(s * 0.34), y(-0.05)], [x(s * 0.36), y(0.34)], [x(s * 0.68), y(0.34)]], bib, lw);
    p.poly([[x(-0.8), y(0.28)], [x(0.8), y(0.28)], [x(0.95), y(1.05)], [x(-0.95), y(1.05)]], bib, lw);
    p.poly([[x(-0.44), y(0.4)], [x(0.44), y(0.4)], [x(0.44), y(0.6)], [x(-0.44), y(0.6)]], mix(bib, "#ffffff", 0.14), lw);
    dashes(p, [x(0), y(0.66)], [x(0), y(1.02)], 1.3 * u, shade(bib, 0.6), 5);
    for (const s of [-1, 1]) { p.dot(x(s * 0.66), y(0.3), 3.8 * u, INK); p.dot(x(s * 0.66), y(0.3), 2.7 * u, o.buttons ?? "#f2c230"); }
  } else if (o.style === "hoodie") {
    const dark = shade(j, 0.62), cord = "#f4f1e6";
    p.ell(x(0), y(0.04), 0.66 * ta, 0.11 * h, dark, lw, 0, 360);
    for (const s of [-1, 1]) { p.stroke([[x(s * 0.2), y(0.1)], [x(s * 0.24), y(0.36)]], 2.2 * u, cord); p.dot(x(s * 0.24), y(0.38), 2.6 * u, cord); }
    for (const s of [-1, 1]) p.stroke([[x(s * 0.62), y(0.2)], [x(s * 0.7), y(0.56)]], 1.5 * u, dark);
    p.poly([[x(-0.62), y(0.56)], [x(0.62), y(0.56)], [x(0.8), y(1.02)], [x(-0.8), y(1.02)]], shade(j, 0.94), lw);
    p.stroke([[x(-0.62), y(0.56)], [x(-0.8), y(1.02)]], 1.2 * u, dark); p.stroke([[x(0.62), y(0.56)], [x(0.8), y(1.02)]], 1.2 * u, dark);
  } else if (o.style === "pirate") {
    const st1 = o.shirt ?? "#f4f1e6", st2 = o.trim ?? "#22304f", gold = "#e8c45a";
    const strip: P2[] = [[x(-0.6), y(-0.05)], [x(0.6), y(-0.05)], [x(0.52), y(1.08)], [x(-0.52), y(1.08)]];
    p.poly(strip, st1, lw);
    p.clip(strip, () => { for (let i = 0; i < 8; i++) p.stroke([[x(-0.8), y(0.1 + i * 0.13)], [x(0.8), y(0.1 + i * 0.13)]], 0.065 * h, st2); });
    p.poly([[x(-0.26), y(-0.05)], [x(0.26), y(-0.05)], [x(0), y(0.2)]], SKIN, lw);
    for (const s of [-1, 1]) {
      p.poly([[x(s * 0.6), y(-0.05)], [x(s * 1.25), y(-0.05)], [x(s * 1.25), y(1.1)], [x(s * 0.52), y(1.1)], [x(s * 0.55), y(0.3)]], j, lw);
      dashes(p, [x(s * 0.58), y(0.1)], [x(s * 0.53), y(1.0)], 1.9 * u, gold, 9);
      for (let i = 0; i < 3; i++) { const yy = y(0.34 + i * 0.2); p.dot(x(s * 0.8), yy, 3.6 * u, INK); p.dot(x(s * 0.8), yy, 2.6 * u, gold); }
    }
    p.band([[x(-1.2), y(0.84)], [x(1.2), y(0.84)]], "#1d1a22", 0.1 * h, 1.6 * u);
    p.poly([[x(-0.2), y(0.77)], [x(0.2), y(0.77)], [x(0.2), y(0.91)], [x(-0.2), y(0.91)]], gold, 1.6 * u);
    p.poly([[x(-0.09), y(0.81)], [x(0.09), y(0.81)], [x(0.09), y(0.87)], [x(-0.09), y(0.87)]], "#1d1a22", 0);
  } else if (o.style === "uniform") { // v15: stand collar, two flap pockets, shoulder boards, centre buttons, waist belt
    const sh = o.shirt ?? "#e8e0d0", dk = shade(j, 0.78), gold = o.buttons ?? "#d8b84a";
    p.poly([[x(-0.16), y(-0.05)], [x(0.16), y(-0.05)], [x(0), y(0.22)]], sh, lw);
    for (const s of [-1, 1]) p.poly([[x(s * 0.14), y(-0.05)], [x(s * 0.5), y(-0.05)], [x(s * 0.44), y(0.16)], [x(s * 0.08), y(0.24)]], dk, lw);
    p.stroke([[x(0), y(0.24)], [x(0), y(1.04)]], 1.6 * u, shade(j, 0.55));
    for (const s of [-1, 1]) {
      p.poly([[x(s * 0.2), y(0.52)], [x(s * 0.66), y(0.52)], [x(s * 0.66), y(0.8)], [x(s * 0.2), y(0.8)]], mix(j, "#ffffff", 0.07), lw);
      p.poly([[x(s * 0.2), y(0.52)], [x(s * 0.66), y(0.52)], [x(s * 0.66), y(0.62)], [x(s * 0.43), y(0.67)], [x(s * 0.2), y(0.62)]], dk, lw);
      p.dot(x(s * 0.43), y(0.65), 2.4 * u, gold);
      p.poly([[x(s * 0.5), y(-0.05)], [x(s * 0.98), y(0.01)], [x(s * 0.9), y(0.13)], [x(s * 0.44), y(0.07)]], dk, lw);
      p.stroke([[x(s * 0.62), y(0.0)], [x(s * 0.58), y(0.11)]], 2.4 * u, gold);
    }
    for (let i = 0; i < 3; i++) { const yy = y(0.34 + i * 0.22); p.dot(x(0), yy, 3.4 * u, INK); p.dot(x(0), yy, 2.4 * u, gold); }
    p.band([[x(-1.15), y(0.96)], [x(1.15), y(0.96)]], "#3a2a1c", 0.09 * h, 1.6 * u);
    p.poly([[x(-0.12), y(0.91)], [x(0.12), y(0.91)], [x(0.12), y(1.01)], [x(-0.12), y(1.01)]], gold, 1.5 * u);
  } else if (o.style === "railway") { // v15: double-breasted coat, waistcoat, bow cravat, gold buttons in two rows, watch chain
    const wc = o.bib ?? "#7a2a34", sh = o.shirt ?? "#f4f1e6", lap = shade(j, 0.82), gold = o.buttons ?? "#e0b040";
    p.poly([[x(-0.5), y(-0.05)], [x(0.5), y(-0.05)], [x(0.2), y(0.42)], [x(0.17), y(1.06)], [x(-0.17), y(1.06)], [x(-0.2), y(0.42)]], wc, lw);
    p.poly([[x(-0.3), y(-0.05)], [x(0.3), y(-0.05)], [x(0), y(0.3)]], sh, lw);
    for (const s of [-1, 1]) {
      p.poly([[x(s * 0.5), y(-0.05)], [x(s * 1.1), y(-0.05)], [x(s * 1.1), y(1.1)], [x(s * 0.14), y(1.1)], [x(s * 0.18), y(0.5)], [x(s * 0.34), y(0.28)]], j, lw);
      p.poly([[x(s * 0.5), y(-0.05)], [x(s * 0.62), y(0.12)], [x(s * 0.34), y(0.46)], [x(s * 0.2), y(0.3)]], lap, lw);
      p.stroke([[x(s * 0.18), y(0.5)], [x(s * 0.14), y(1.06)]], 1.6 * u, gold);
      for (let i = 0; i < 3; i++) { const yy = y(0.52 + i * 0.19); p.dot(x(s * 0.5), yy, 3.7 * u, INK); p.dot(x(s * 0.5), yy, 2.7 * u, gold); }
    }
    if (o.scarf) { for (const s of [-1, 1]) p.poly([[x(0), y(0.1)], [x(s * 0.22), y(0.0)], [x(s * 0.22), y(0.2)]], o.scarf, lw); p.dot(x(0), y(0.1), 3 * u, shade(o.scarf, 0.7)); }
    p.stroke(curve([x(-0.2), y(0.6)], [x(-0.38), y(0.72)], [x(-0.56), y(0.66)]), 1.5 * u, gold); p.dot(x(-0.56), y(0.66), 3 * u, gold);
    p.band([[x(-1.15), y(0.97)], [x(1.15), y(0.97)]], o.hem ?? shade(j, 0.5), 0.1 * h, 1.6 * u);
  } else if (o.style === "flight") { // v15: leather flight jacket: fleece collar, centre zip, slanted zip pockets, knit waistband
    const fur = o.shirt ?? "#efe6d4", dk = shade(j, 0.72), zip = "#c9ccd2";
    for (const s of [-1, 1]) {
      p.poly([[x(s * 0.3), y(0.4)], [x(s * 0.76), y(0.36)], [x(s * 0.8), y(0.7)], [x(s * 0.34), y(0.72)]], mix(j, "#ffffff", 0.06), lw);
      p.stroke([[x(s * 0.32), y(0.43)], [x(s * 0.76), y(0.39)]], 1.7 * u, zip);
      dashes(p, [x(s * 0.34), y(0.74)], [x(s * 0.8), y(0.72)], 1.2 * u, shade(j, 0.6), 6);
    }
    p.stroke([[x(0), y(0.12)], [x(0), y(1.04)]], 2 * u, zip); p.dot(x(0), y(0.26), 2.8 * u, zip);
    if (o.scarf) p.poly([[x(-0.4), y(0.04)], [x(0.4), y(0.04)], [x(0.04), y(0.36)]], o.scarf, lw);
    p.ell(x(0), y(0.02), 0.74 * ta, 0.12 * h, fur, lw, 0, 360);
    p.band([[x(-1.15), y(0.97)], [x(1.15), y(0.97)]], o.hem ?? dk, 0.12 * h, 1.6 * u);
    for (let i = 0; i < 6; i++) p.stroke([[x(-1.1 + i * 0.44), y(0.92)], [x(-1.1 + i * 0.44), y(1.03)]], 1.2 * u, shade(dk, 0.7));
  } else if (o.style === "plain") {
    // v19 "plain": the smooth bean (no lapels, shirt strip, buttons or seams); the garment is drawn by story details (costumes.ts: coats, robes, aprons, vests, armour)
  } else if (!LOOK.jacketFrame) {
    if (o.scarf) p.poly([[x(-0.5), y(0.0)], [x(0.5), y(0.0)], [x(0.04), y(0.44)]], o.scarf, lw);
  } else {
    const sh = o.shirt ?? "#f4f1e6", lap = shade(j, 0.8);
    p.poly([[x(-0.52), y(-0.05)], [x(0.52), y(-0.05)], [x(0.2), y(0.34)], [x(0.17), y(1.06)], [x(-0.17), y(1.06)], [x(-0.2), y(0.34)]], sh, lw);
    for (const s of [-1, 1]) {
      p.poly([[x(s * 0.54), y(-0.05)], [x(s * 0.6), y(0.12)], [x(s * 0.24), y(0.46)], [x(s * 0.2), y(0.34)]], lap, lw);
      dashes(p, [x(s * 0.3), y(0.5)], [x(s * 0.3), y(1.02)], 1.3 * u, trim, 7);
    }
    if (o.scarf) p.poly([[x(-0.5), y(0.0)], [x(0.5), y(0.0)], [x(0.04), y(0.44)]], o.scarf, lw);
    for (let i = 0; i < 3; i++) { const yy = y(0.56 + i * 0.16); p.dot(x(0), yy, 3.4 * u, INK); p.dot(x(0), yy, 2.4 * u, o.buttons ?? "#f2c230"); }
    p.band([[x(-1.15), y(0.97)], [x(1.15), y(0.97)]], o.hem ?? shade(j, 0.5), 0.1 * h, 1.6 * u);
  }
  if (o.patch === "hand") patchHand(p, x(-0.56), y(o.style === "jacket" || !o.style ? 0.72 : 0.8), 0.46 * ta);
  if (o.patch === "skull") patchSkull(p, x(0), y(0.8), 0.3 * ta);
  p.stroke([[x(-0.78), y(0.18)], [x(-0.86), y(0.5)], [x(-0.8), y(0.8)]], 2.6 * u, "rgba(255,255,255,0.4)"); // gloss
};
/** small tufts sticking up from the crown (drawn before the hair fill so their bases hide under it) */
const hairTufts = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, ow: number) => {
  const col = o.hair!, HH = 2 * H.b, crown = hc - H.b;
  [-0.62, -0.31, 0, 0.31, 0.62].forEach((k, i) => p.ell(cx + k * H.a, crown + 0.05 * HH + 0.14 * HH * k * k + (i % 2 ? 0 : 0.012 * HH), 0.2 * H.a, 0.07 * HH, col, ow * 0.9));
};
/** NEW hair cuts (front and 3/4 view): the cap follows the head contour, then a cut-specific lower edge over the forehead.
 *  bowl = smooth round cut with side locks; fluffy = bumpy cloud outline over the ears; swept = side-swept fringe with a parting;
 *  crop = short cut with vertical strands; tufts = bowl with tufts on top. */
const hairCutDraw = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, seed: number, ys = 0) => {
  const kind = o.hairCut!, col = o.hair!, dark = shade(col, 0.55), HH = 2 * H.b, u = (2 * H.a) / 100, crown = hc - H.b;
  const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1);
  if (kind === "sidebald") { // v15: bald crown, hair only above the ears + a gloss on the scalp
    for (const sd of [-1, 1]) { const lead = facing && sd === facing; p.ell(cx + sd * 0.95 * H.a, hc - 0.02 * HH, 0.16 * H.a * (lead ? 0.75 : 1), 0.3 * H.b * (lead ? 0.9 : 1), col, ow * 1.1, 0, 360, sd * 8); }
    p.stroke([[cx - 0.5 * H.a, crown + 0.17 * HH], [cx - 0.12 * H.a, crown + 0.09 * HH], [cx + 0.3 * H.a, crown + 0.12 * HH]], 2.8 * u, "rgba(255,255,255,0.55)");
    return;
  }
  /** head turn: inner features (fringe, strands, parting, tufts) follow the face; the outer skull outline stays */
  const yx = (x: number) => x + ys * Math.max(0, 1 - ((x - cx) / (1.05 * H.a)) ** 2);
  const cut = crown + { bowl: 0.26, fluffy: 0.3, swept: 0.27, crop: 0.22, tufts: 0.28, slick: 0.3, buzz: 0.17, curly: 0.3, sidebald: 0.3, long: 0.27, bob: 0.3, ponytail: 0.27, bun: 0.27, pigtails: 0.3 }[kind] * HH;
  const sideY = hc + { bowl: 0.06, fluffy: 0.14, swept: 0.02, crop: -0.14, tufts: 0.1, slick: 0.0, buzz: -0.16, curly: 0.12, sidebald: 0, long: 0.12, bob: 0.12, ponytail: 0.02, bun: 0.02, pigtails: 0.1 }[kind] * HH;
  const bump = kind === "fluffy" ? 0.075 : kind === "tufts" ? 0.04 : kind === "curly" ? 0.085 : 0;
  const keep = (q: P2) => q[1] < sideY, n = hp.length;
  const startIdx = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
  const out = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(keep).map(([x, y]) => {
    const th = Math.atan2(y - hc, x - cx), m = 1.04 + (bump ? bump * Math.abs(Math.sin(7 * th)) : 0);
    return [cx + (x - cx) * m, hc + (y - hc) * m] as P2;
  });
  if (out.length < 3) return;
  const A = out[out.length - 1], B = out[0], thick = 0.15 * H.a;
  const Ain: P2 = [A[0] + (A[0] < cx ? 1 : -1) * thick, sideY], Bin: P2 = [B[0] + (B[0] < cx ? 1 : -1) * thick, sideY];
  const fr = (e: number, t: number) => {
    if (kind === "slick") return cut + 0.02 * HH + 0.03 * HH * s * e;
    if (SWEEP.has(kind)) return cut + 0.04 * HH + 0.045 * HH * s * e + 0.012 * HH * Math.sin(t * 9);
    if (kind === "crop") return cut + 0.01 * HH;
    if (kind === "fluffy" || kind === "tufts" || kind === "curly") return cut + 0.035 * HH * (1 - e * e) + 0.04 * HH * Math.abs(Math.sin(t * Math.PI * 5));
    return cut + 0.035 * HH * (1 - e * e);
  };
  const inner: P2[] = [Ain];
  const N = 20;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = Ain[0] + (Bin[0] - Ain[0]) * t, e = (x - cx) / H.a, w = clamp((Math.abs(e) - 0.55) / 0.3, 0, 1);
    inner.push([yx(x), fr(e, t) * (1 - w * w) + sideY * w * w]);
  }
  inner.push(Bin);
  const poly = [...out, ...inner];
  if (kind === "tufts") { const sv = p.yaw; p.yaw = ys ? { cx, sh: ys, R: 1.05 * H.a } : null; hairTufts(p, o, H, cx, hc, ow); p.yaw = sv; }
  p.shadedFill(poly, col, mul(col, SH_FELT), light, H.a, 0.35);
  const svy = p.yaw; p.yaw = null;
  p.clip(poly, () => { p.yaw = ys ? { cx, sh: ys, R: 1.05 * H.a } : null;
  if (kind === "buzz") for (let i = 0; i < 46; i++) p.dot(cx + (rnd(seed, i + 30) - 0.5) * 1.9 * H.a, crown + (0.02 + 0.2 * rnd(seed, i + 90)) * HH, 1.2 * u, dark);   // v15 stubble
  else if (kind === "curly") for (let i = 0; i < 8; i++) { const x = cx + ((i + 0.5) / 8 - 0.5) * 1.7 * H.a, y = crown + (0.07 + 0.1 * ((i * 5) % 3) / 2) * HH; p.arc(x, y, 0.11 * H.a, 0.09 * H.a, 20, 300, 1.5 * u, dark); }
  else if (kind === "crop") for (let i = 0; i < 13; i++) { const x = cx + (i / 12 - 0.5) * 1.72 * H.a, e = (x - cx) / H.a; p.stroke([[x, crown + (0.05 + 0.05 * e * e) * HH], [x, cut - 0.01 * HH]], 1.3 * u, dark); }
  else if (SWEEP.has(kind) || kind === "slick") {
    p.stroke(curve([cx - s * 0.1 * H.a, crown + 0.04 * HH], [cx + s * 0.05 * H.a, crown + 0.15 * HH], [cx + s * 0.35 * H.a, cut + 0.03 * HH]), 1.6 * u, dark);
    for (let i = 0; i < 3; i++) p.stroke(curve([cx - s * (0.4 + i * 0.2) * H.a, crown + 0.1 * HH], [cx - s * (0.2 + i * 0.2) * H.a, crown + 0.2 * HH], [cx - s * (0.05 + i * 0.2) * H.a, cut + 0.02 * HH]), 1.3 * u, dark);
  } else for (let i = 0; i < 5; i++) { const x = cx + ((i + 0.5) / 5 - 0.5) * 1.4 * H.a; p.stroke([[x, crown + 0.08 * HH], [x * 0.98 + cx * 0.02, (crown + cut) / 2], [x, cut - 0.03 * HH]], 1.3 * u, dark); }
  p.yaw = null; });
  p.yaw = svy;
  p.stroke([[cx - 0.55 * H.a, crown + 0.15 * HH], [cx - 0.1 * H.a, crown + 0.07 * HH], [cx + 0.3 * H.a, crown + 0.09 * HH]], 2.4 * u, "rgba(255,255,255,0.38)");
  p.poly(poly, null, ow * 1.25);
  const tie = o.hairTie ?? "#d94f70";
  if (kind === "bun") { // top bun in front of the crown, with a band at its base
    const bx = yx(cx), by = crown - 0.1 * HH, rx = 0.36 * H.a, ry = 0.17 * HH;
    p.ell(bx, by, rx, ry, col, ow * 1.15);
    p.arc(bx, by, rx * 0.6, ry * 0.6, 200, 340, 1.5 * u, dark); p.arc(bx, by, rx * 0.35, ry * 0.35, 20, 200, 1.4 * u, dark);
    p.ell(bx, by + 0.78 * ry, rx * 0.8, 0.045 * HH, tie, ow * 0.8);
  }
  if (kind === "ponytail") { const sdt = ys ? -Math.sign(ys) : (H.seed % 2 ? 1 : -1); p.ell(yx(cx + sdt * 0.82 * H.a), hc - 0.74 * H.b, 0.11 * H.a, 0.075 * H.b, tie, ow * 0.8, 0, 360, sdt * 35); }
};
/** NEW side view (facing right) hair cuts: the cap covers the top and back of the skull, the hairline runs from the forehead past the temple to a sideburn
 *  tip in front of the ear; swept pushes the fringe forward over the forehead. Left-facing = the mirrored billboard (stage `mirror`). */
const hairCutSide = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number) => {
  const kind = o.hairCut!, col = o.hair!, dark = shade(col, 0.55), HH = 2 * H.b, a = H.a, u = (2 * a) / 100, crown = hc - H.b;
  if (kind === "sidebald") { p.ell(cx - 0.78 * a, hc - 0.02 * HH, 0.18 * a, 0.3 * H.b, col, ow * 1.1, 0, 360, -8); p.stroke([[cx - 0.4 * a, crown + 0.17 * HH], [cx, crown + 0.09 * HH], [cx + 0.35 * a, crown + 0.12 * HH]], 2.8 * u, "rgba(255,255,255,0.55)"); return; }
  const frontY = crown + { bowl: 0.26, fluffy: 0.3, swept: 0.27, crop: 0.22, tufts: 0.28, slick: 0.3, buzz: 0.17, curly: 0.3, sidebald: 0.3, long: 0.27, bob: 0.3, ponytail: 0.27, bun: 0.27, pigtails: 0.3 }[kind] * HH;
  const backY = hc + { bowl: 0.2, fluffy: 0.28, swept: 0.14, crop: -0.02, tufts: 0.22, slick: 0.1, buzz: -0.04, curly: 0.3, sidebald: 0.1, long: 0.26, bob: 0.22, ponytail: 0.1, bun: 0.1, pigtails: 0.2 }[kind] * HH;
  const bump = kind === "fluffy" ? 0.075 : kind === "tufts" ? 0.04 : kind === "curly" ? 0.085 : 0;
  const keep = ([x, y]: P2) => (x < cx ? y < backY : y < frontY), n = hp.length;
  const startIdx = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
  const out = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(keep).map(([x, y]) => {
    const th = Math.atan2(y - hc, x - cx), m = 1.04 + (bump ? bump * Math.abs(Math.sin(7 * th)) : 0);
    return [cx + (x - cx) * m, hc + (y - hc) * m] as P2;
  });
  if (out.length < 3) return;
  const frontIsStart = out[0][0] > out[out.length - 1][0], F = frontIsStart ? out[0] : out[out.length - 1], Bk = frontIsStart ? out[out.length - 1] : out[0];
  const sY = Math.min(hc + 0.14 * HH, backY);
  const way: P2[] = [F];
  if (kind === "swept") way.push([F[0] + 0.13 * a, F[1] + 0.07 * HH]);
  way.push([cx + 0.5 * a, frontY + 0.03 * HH], [cx + 0.14 * a, frontY + 0.1 * HH], [cx + 0.02 * a, Math.min(hc - 0.04 * HH, sY)], [cx + 0.0 * a, sY], [cx - 0.32 * a, sY - 0.02 * HH], Bk);
  const inner = frontIsStart ? way.slice().reverse() : way;
  const poly = [...out, ...inner.slice(1, -1)];
  if (kind === "tufts") hairTufts(p, o, H, cx, hc, ow);
  p.shadedFill(poly, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.clip(poly, () => {
    if (kind === "crop") for (let i = 0; i < 9; i++) { const x = cx - 0.9 * a + (i / 8) * 1.7 * a; p.stroke([[x, crown + 0.06 * HH], [x, backY]], 1.3 * u, dark); }
    else for (let i = 0; i < 4; i++) { const x = cx - 0.7 * a + i * 0.4 * a; p.stroke(curve([x, crown + 0.07 * HH], [x - 0.1 * a, (crown + backY) / 2], [x - 0.18 * a, backY - 0.02 * HH]), 1.3 * u, dark); }
  });
  p.stroke([[cx - 0.45 * a, crown + 0.15 * HH], [cx, crown + 0.07 * HH], [cx + 0.4 * a, crown + 0.1 * HH]], 2.4 * u, "rgba(255,255,255,0.38)");
  p.poly(poly, null, ow * 1.25);
};
/** NEW side view beard: from the chin along the jaw, under the mouth, with a sideburn toward the ear */
const beardSide = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number) => {
  const col = o.beard!, dark = shade(col, 0.55), a = H.a, HH = 2 * H.b, u = (2 * a) / 100, pts: P2[] = [], N = 24;
  for (let i = 0; i <= N; i++) {
    const th = rad(33 + (102 * i) / N), r = 1.05 + 0.03 * Math.sin(i * 1.9);
    pts.push([cx + a * r * Math.cos(th), hc + H.b * r * Math.sin(th) + 0.17 * HH * Math.pow(Math.sin(Math.PI * i / N), 0.8)]);
  }
  pts.push([cx - 0.3 * a, hc + 0.12 * HH], [cx + 0.15 * a, hc + 0.2 * HH], [cx + 0.64 * a, hc + 0.285 * HH]);
  p.shadedFill(pts, col, mul(col, SH_FELT), light, a, 0.35);
  p.clip(pts, () => { for (let i = 0; i < 5; i++) { const x = cx - 0.5 * a + i * 0.28 * a; p.stroke([[x, hc + 0.3 * HH], [x + 0.04 * a, hc + 0.5 * HH]], 1.4 * u, dark); } });
  p.poly(pts, null, ow * 0.9);
};
/** hair that sticks out beside the head (drawn behind the head) */
const hairLobes = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, ow: number, fq = 0, sideView = false) => {
  const col = o.hair!, dark = shade(col, 0.55), u = (2 * H.a) / 100;
  for (const s of sideView ? [-1] : [-1, 1]) { // side view (facing right): only the back lobe shows
    // head turn (fq = facing in 3/4 view): the side we turn toward tucks behind the face and shrinks; the trailing side shows more hair
    const lead = fq !== 0 && s === fq, trail = fq !== 0 && s === -fq, k = lead ? 0.72 : trail ? 1.18 : 1, dx = s * (lead ? -0.17 : trail ? 0.08 : 0) * H.a;
    if (o.hairStyle === "curls") {
      for (let i = 0; i < 3; i++) {
        const r = 0.17 * H.a * k, ccx = cx + dx + s * (H.a * 0.97 + (i === 1 ? 2 : 0) * u), ccy = hc - 0.16 * H.b + i * 0.3 * H.b;
        p.ell(ccx, ccy, r, r, col, ow * 1.1);
        p.arc(ccx, ccy, r * 0.5, r * 0.5, s > 0 ? -60 : 120, s > 0 ? 220 : 400, 1.7 * u, dark);
      }
    } else {
      p.ell(cx + dx + s * H.a * 0.9, hc + 0.05 * H.b, 0.26 * H.a * k, 0.78 * H.b * (lead ? 0.85 : 1), col, ow * 1.1, 0, 360, s * 8);
      p.stroke([[cx + dx + s * H.a * 1.02, hc - 0.35 * H.b], [cx + dx + s * H.a * 1.08, hc + 0.1 * H.b], [cx + dx + s * H.a * 1.0, hc + 0.55 * H.b]], 1.6 * u, dark);
    }
  }
};
/** full beard hanging below the chin, with a sideburn up each cheek (drawn before the face so the mouth stays visible) */
const beardFront = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number) => {
  const col = o.beard!, dark = shade(col, 0.55), u = (2 * H.a) / 100, pts: P2[] = [], N = 36;
  for (let i = 0; i <= N; i++) {
    const th = Math.PI * (0.97 - (0.94 * i) / N), r = 1 + 0.04 * Math.sin(i * 1.9) * Math.sin(th);
    pts.push([cx + 1.06 * H.a * Math.cos(th) * r, hc + H.b * (0.2 + (o.beardScale ?? 1)) * Math.sin(th) * r]);
  }
  for (let i = N; i >= 0; i--) { const t = i / N, e = 2 * t - 1; pts.push([cx + e * 1.02 * H.a, hc + 0.64 * H.b - 0.52 * H.b * e * e]); }
  p.shadedFill(pts, col, mul(col, SH_FELT), light, H.a, 0.35);
  for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, e = 2 * t - 1; p.stroke([[cx + e * 0.8 * H.a, hc + 0.75 * H.b - 0.3 * H.b * e * e], [cx + e * 0.9 * H.a, hc + (0.12 + (o.beardScale ?? 1)) * H.b]], 1.5 * u, dark); }
  p.poly(pts, null, ow * 1.2);
};
/** strands, pointed fringe and gloss over the hair cap */
const hairDetail = (p: Pen, o: Outfit, cx: number, hc: number, H: Blob, cut: number, ow: number, ys = 0, cap: P2[] | null = null) => {
  const col = o.hair!, dark = shade(col, 0.55), u = (2 * H.a) / 100, HH = 2 * H.b, crown = hc - H.b;
  const body = () => {
    const sv = p.yaw; if (ys) p.yaw = { cx, sh: ys, R: 1.05 * H.a }; // head turn: strands and fringe follow the face
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6, x0 = cx + (t - 0.5) * 1.3 * H.a;
      p.stroke([[x0 + (t - 0.5) * 0.35 * H.a, crown + 0.09 * HH], [x0 + (t - 0.5) * 0.1 * H.a, (crown + cut) / 2], [x0 - (t - 0.5) * 0.15 * H.a, cut - 0.03 * HH]], 1.5 * u, dark);
    }
    const n = 6;
    for (let i = 0; i < n; i++) {
      const xa = cx - 0.92 * H.a + (i * 1.84 * H.a) / n, xb = xa + (1.84 * H.a) / n, tip = (xa + xb) / 2 + (i % 2 ? 4 : -4) * u;
      p.poly([[xa, cut - 0.09 * HH], [xb, cut - 0.09 * HH], [tip, cut - 0.012 * HH + 0.012 * HH * (i % 3)]], col, ow * 0.6);
    }
    p.stroke([[cx - 0.55 * H.a, crown + 0.16 * HH], [cx - 0.1 * H.a, crown + 0.07 * HH], [cx + 0.3 * H.a, crown + 0.09 * HH]], 2.6 * u, "rgba(255,255,255,0.38)");
    p.yaw = sv;
  };
  if (ys && cap) p.clip(cap, body); else body(); // clipped to the cap so shifted strands never leave the hair outline
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];
/** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
 *  typing cycle). Side of the acting arm = `facing` (-1 left, 1 right, default 1). The other arm hangs unless the gesture uses both.
 *   point    arm stretched out toward `facing` (a finger-less hand): "look at THAT"      gk 0 = hanging .. 1 = fully out
 *   reach    arm out and low, hand open (or holding `item`): handing over / asking for   gk 0 .. 1
 *   hold     item held in front of the chest (paper, phone, mug, box)                    gk unused
 *   type     both hands low in front, alternating taps: typing, writing, working         gk = cycle 0..1 (use frames / 4)
 *   cross    arms crossed over the chest: boss, doubt, waiting                           gk unused
 *   handsUp  both arms raised: surprise, panic, "I give up"                              gk 0 .. 1
 *   shrug    both hands out at the sides: "no idea"                                      gk 0 .. 1 */
export type Gesture = "point" | "reach" | "hold" | "type" | "cross" | "handsUp" | "shrug"
  /** NEW (reference study): a hand at the mouth / chin (thinking, stroking the chin, a smoker, a laugh behind the hand); drawn AFTER the head.
   *  `lean`: one arm rests on a planted item (item "cane"). */
  | "toFace" | "lean"
  /** v16 (engine/action.ts animates them): `clap` both hands meet in front of the chest (gk 0 apart .. 1 together); `carry` both arms cradle an `item`
   *  (box / paper) in front of the chest, for walking with a load; `swing` one arm sweeps across the body (gk 0 out .. 1 across): sweeping, wiping, stirring, painting. */
  | "clap" | "carry" | "swing";
/** small hand props used with `gesture` (drawn in the acting hand); v16 adds `broom` (use with `swing`) and `bag` (a shopping bag hanging from the hand, use with `lean`) */
export type Held = "paper" | "phone" | "mug" | "box" | "pipe" | "cane" | "tool" | "broom" | "bag" | "spear" | "scepter" | "shield";   // v17.2: spear / scepter / shield (Roman kit)

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 126, torso: 1.2, legs: 1.14, tw: 0.78 },
  stout: { a: 126, torso: 1.22, legs: 1.08, tw: 0.9 },
  kid: { a: 118, torso: 0.98, legs: 0.82, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** story action for a stand / sit figure (see `Gesture`); `gk` its progress 0..1; `item` what the acting hand holds */
  gesture?: Gesture; gk?: number; item?: Held;
  /** SEAT HEIGHT in WORLD metres for `mode: "sit"` (a bench 0.45, a chair 0.45, a bar stool 0.75): the hip is drawn at that height above the card's sole line and
   *  the legs reach the floor, so the figure sits ON the seat whatever it is. Put the card's y on the FLOOR (not at the seat) and let person() pass the figure's
   *  `scale` through `withSeat()`. Unset = the old compact pose (hip 0.2 head heights above the sole, `SEAT_DY` anchoring in docs/interiors.md). */
  seat?: number;
  /** NEW head pitch -1..1: +1 = chin down (looking at the floor, a bow, a nod), -1 = chin up (looking at the ceiling, a hearty laugh, pride). The face
   *  slides down / up inside the skull outline and the hat rides with it, which is how a flat bean-head can nod. Quantise it (0.25 steps) for the cache key.
   *  withIdle() sets it for the acts listen / laugh / think. */
  pitch?: number;
  /** true = this figure faces the lens on purpose (a reaction close-up); silences the "stands facing the lens" staging warning */
  reaction?: boolean;
  /** the idle act that withIdle() chose (stand / listen / wait); only read by the staging warning */
  act?: "stand" | "listen" | "wait" | "laugh" | "think";
  /** idle bounce phase 0..1 (stand / sit): the body dips and comes back, head and torso ride along, feet stay planted.
   *  Quantise it in the caller (cache key). undefined = frozen. Use `withIdle()` from idle.ts instead of setting these by hand:
   *  it also adds the slow second layer (weight shift via `tilt`, `headTilt`) so the motion does not loop. */
  idle?: number;
  /** dip depth as a fraction of body height for this figure (default IDLE_DIP); idle.ts sets it per temperament */
  idleDepth?: number;
  /** 0..1 nod: an extra quick dip of the whole body, used by the `listen` act in idle.ts */
  nod?: number;
  /** true = deliberately frozen figure (no idle, no warning) */
  still?: boolean;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** NEW camera view of the character: "front" (default), "threeQuarter" (turned toward `facing`, default right: head silhouette, shifted
   *  face with a nose tick, one eye smaller) or "back" (no face, hair fills the head, no front clothing detail, centre seam). Add it to the cache key. */
  view?: View;
  /** v19: draw arms and legs from the 3D skeleton (engine/skeleton.ts) instead of the hand-placed 2D point triples. `yaw` (radians, + = faces screen right) overrides the yaw implied by `view`. Both belong in the cache key. */
  rig?: boolean; yaw?: number;
};

/** run `fn` with everything drawn moved `dy` down (a hat that rides with the head pitch) */
/** metres per design unit at scale 1 (1000 units = 2.16 m): the same constant as `SU` in each example's cast.ts */
export const SU_M = 0.00216;
/** FrontOpts for a card drawn at `scale`: the seat height is given in world metres, the card is drawn at scale 1 and then scaled, so divide it. Use in person(). */
export const withSeat = <T extends { seat?: number }>(fo: T, scale: number): T => (fo.seat === undefined ? fo : { ...fo, seat: fo.seat / scale });
const pitchRot = (p: Pen, dy: number, fn: () => void) => {
  if (!dy) { fn(); return; }
  const r = p.rot; p.rot = r ? [r[0], r[1], r[2], r[3] ?? 0, (r[4] ?? 0) + dy] : [0, 0, 0, 0, dy];
  fn(); p.rot = r;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

/** small idle bounce: how far the body dips (design units) at idle phase 0..1. Full height at 0.5, lowest at 0 / 1 (a ball-bounce
 *  shape: soft at the top, a quick dip at the bottom). IDLE_DIP = default dip as a fraction of body height (0.018 = about 9 px on screen);
 *  idle.ts passes the depth of the figure's temperament (calm 0.018, lively 0.014). `nod` (0..1) adds NOD_DIP of the height on top. */
export const IDLE_DIP = 0.018, NOD_DIP = 0.022;
export const idleDip = (idle: number | undefined, tall: number, depth = IDLE_DIP, nod = 0) =>
  (idle === undefined ? 0 : depth * tall * (1 - Math.abs(Math.sin(Math.PI * idle)))) + NOD_DIP * tall * nod;

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, idle, idleDepth, nod, gesture, gk = 0, item, pitch = 0, seat,
    light = DEF_LIGHT, facing: facing0 = 0, seed = 1, view = "front", rig = false, yaw: yaw0 } = opts;
  const q = view === "threeQuarter", back = view === "back", facing = q ? facing0 || 1 : facing0;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing, o.headShape ?? "ref", view), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const dip = mode === "stand" || mode === "sit" ? idleDip(idle, tall, idleDepth, nod) : 0; // idle bounce (downward only: standing is the full height)
  const seatU = seat === undefined ? 0.2 * HH : Math.max(0.2 * HH, Math.min(2.2 * HH, seat / SU_M));   // sit: pelvis height above the sole
  const torsoBot = mode === "sit" ? sole - seatU + dip : sole - Bd.legs * HH + bob + dip;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b + HEAD_SINK * HH, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  // v19 skeleton: solved once per drawing; legs and arms below read it when `rig` is set
  const yawA = yaw0 ?? (back ? Math.PI : q ? 0.62 * (facing || 1) : 0);
  const rigOut: RigOut | null = rig && mode !== "fall" ? solveRig({ build: Bd, mode, phase, lift, yaw: yawA, side: (facing || 1) as 1 | -1, gesture: gesture as any, gk, item, wave,
    pelvisH: (sole - hipY) / HH, seatH: undefined }) : null;
  const thick = thickAngle(light), ow = V15.ow * u;
  const legCol = legColor(o), armCol = LIMB, footCol = o.boots;   // legs show the trouser colour (Outfit.pants); arms and hands stay black
  const legW = 5.8 * u * LIMB_K, footW = 7.5 * u * (1 + (LIMB_K - 1) * 0.6);
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (o.cape && !back && mode !== "fall") romanCape(p, o, 300, W, HH, chin, sole, light, thick, ow, false);   // v17.2: cape behind everything
  if (o.details && mode !== "fall") eachDetail(o, (d) => d.behind?.(p, { o, view, facing, u, W, HH, chin, torsoBot, sole, tcx: 300, ta: (((Bd.tw + 0.1) / 2) * W) / 1.06, light, thick, ow }));   // v17.4
  if (rigOut) {
    for (const l of [...rigOut.legs].sort((a, b) => a.depth - b.depth)) {
      const h: P2 = [300 + l.side * 15 * u, hipY], at = (q: P2): P2 => [h[0] + q[0] * HH, h[1] + q[1] * HH], k = at(l.pts[1]), f = at(l.pts[2]);
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] + l.heel![0] * HH, f[1] + l.heel![1] * HH], [f[0] + l.toe![0] * HH, f[1] + l.toe![1] * HH], footW, footCol);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      const fy = sole - 8 * u, h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * (seat === undefined ? 36 : 40) * u, seat === undefined ? hipY + 0.2 * HH : hipY + 0.55 * (fy - hipY)], f: P2 = [300 + side * (seat === undefined ? 44 : 46) * u, fy];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  // the one torso shape: a wide pill (round shoulders, straight sides, flat bottom); `build` only changes its width (Bd.tw)
  const T: Blob = { a: (((Bd.tw + 0.1) / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.18 * HH)), nTop: 2.3, nBot: 3.2, egg: 0.16,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; held?: boolean; /** drawn after the head (a hand at the face) */ late?: boolean };
  const arms: Arm[] = [];
  // ---- story gestures (point / reach / hold / type / cross / handsUp / shrug): replace the idle arms of a stand / sit figure ----
  const gestureArms = (): Arm[] | null => {
    if (!gesture || (mode !== "stand" && mode !== "sit" && mode !== "march" && mode !== "stroll")) return null;   // v16: also while walking (carry a box, point while striding)
    const k = clamp(gk, 0, 1), s = facing || 1, S = sh(s), O = sh(-s), A2 = tcx + s * (1.12 * T.a + 4 * u);
    const rest = (): Arm => ({ pts: hang(-s, 0), front: false });
    const both = (f: (side: number) => [P2, P2, P2], front: boolean): Arm[] => [-1, 1].map((sd) => ({ pts: f(sd), front }));
    switch (gesture) {
      case "point": return [rest(), { pts: [S, [S[0] + s * (0.12 + 0.4 * k) * HH + s * 4 * u, S[1] + (0.3 - 0.36 * k) * HH], [S[0] + s * (0.2 + 0.8 * k) * HH, S[1] + (0.62 - 0.74 * k) * HH]], front: false }];
      case "reach": return [rest(), { pts: [S, [A2 + s * 0.12 * HH * k, S[1] + 0.42 * HH], [tcx + s * (0.55 * T.a + (0.75 * k) * HH), S[1] + (0.5 - 0.22 * k) * HH]], front: true, held: true }];
      case "hold": return [rest(), { pts: [S, [A2 + s * 2 * u, S[1] + 0.44 * HH], [tcx + s * 0.28 * T.a, chin + 0.64 * HH]], front: true, held: true }];
      case "type": {
        const base = (mode === "sit" ? torsoBot - 0.2 * HH : torsoBot - 0.34 * HH), w = 6 * u * Math.sin(two * k);
        return both((sd) => [sh(sd), [tcx + sd * (1.16 * T.a + 6 * u), sh(sd)[1] + 0.44 * HH], [tcx + sd * 0.3 * T.a, base + sd * w]], true);
      }
      case "toFace": {
        const hand: P2 = lerp2([tcx + s * 0.75 * T.a, S[1] + 0.55 * HH], item === "pipe" ? [300 + s * 27 * u, chin - 0.1 * HH] : [300 + s * 14 * u, chin - 0.06 * HH], k);
        return [rest(), { pts: [S, [A2 + s * (4 - 2 * k) * u, S[1] + (0.46 - 0.12 * k) * HH], hand], front: true, held: true, late: true }];
      }
      case "lean": return [rest(), { pts: [S, [A2 + s * 10 * u, S[1] + 0.45 * HH], [tcx + s * (1.0 * T.a + 22 * u), torsoBot - 0.18 * HH]], front: true, held: true }];
      case "cross": return both((sd) => [sh(sd), [tcx + sd * (1.15 * T.a + 5 * u), sh(sd)[1] + 0.47 * HH], [tcx - sd * 0.4 * T.a, chin + (sd > 0 ? 0.52 : 0.62) * HH]], true);
      case "handsUp": return both((sd) => [sh(sd), [tcx + sd * (1.15 * T.a + 12 * u * k), sh(sd)[1] + (0.48 - 0.73 * k) * HH], [tcx + sd * (1.2 * T.a + 24 * u * k), sh(sd)[1] + (1.0 - 1.68 * k) * HH]], false);
      case "shrug": return both((sd) => [sh(sd), [tcx + sd * (1.2 * T.a + 12 * u), sh(sd)[1] + 0.4 * HH], [tcx + sd * (1.2 * T.a + 10 * u + 0.4 * HH * k), sh(sd)[1] + (0.7 - 0.2 * k) * HH]], false);
      // v16 ---- clap: the hands meet in front of the chest (k 1) and open to the sides (k 0)
      case "clap": return both((sd) => [sh(sd), [tcx + sd * (1.1 * T.a + 4 * u), sh(sd)[1] + 0.42 * HH], [tcx + sd * (0.05 + 0.85 * (1 - k)) * T.a, chin + (0.62 - 0.04 * k) * HH]], true);
      // v16 ---- carry: both arms cradle the item (hand A under its centre, hand B at its side); the item is drawn by drawHeld at hand A
      case "carry": return [
        { pts: [sh(-s), [tcx - s * (1.0 * T.a), sh(-s)[1] + 0.46 * HH], [tcx + s * 0.62 * T.a, chin + 0.92 * HH]], front: true },
        { pts: [S, [A2 + s * 2 * u, S[1] + 0.46 * HH], [tcx - s * 0.05 * T.a, chin + 0.9 * HH]], front: true, held: true }];
      // v16 ---- swing: one arm sweeps across the body (k 0 = out to the side, 1 = across the belly); broom / brush / cloth
      case "swing": return [rest(), { pts: [S, [S[0] + s * (1.0 - 1.1 * k) * 0.55 * HH + s * 8 * u, S[1] + (0.42 + 0.06 * k) * HH], [S[0] + s * (0.95 - 1.7 * k) * 0.55 * HH, S[1] + (0.62 + 0.1 * k) * HH]], front: true, held: true }];
    }
    return null;
  };
  const rigArms = (): Arm[] | null => {
    if (!rigOut || rifle || prop) return null;
    return rigOut.arms.map((l) => { const S = sh(l.side), at = (q: P2): P2 => [S[0] + q[0] * HH, S[1] + q[1] * HH];
      return { pts: [S, at(l.pts[1]), at(l.pts[2])] as [P2, P2, P2], front: Math.abs(yawA) > 2.2 ? false : l.front, held: l.held, late: l.late }; });
  };
  const G = rigArms() ?? gestureArms();
  if (G) arms.push(...G);
  else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u * LIMB_K * ARM_K, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u * LIMB_K * HAND_K, LIMB); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.cutlass && mode !== "sit") {
    const hx = tcx - 1.08 * T.a, hy = torsoBot - 0.5 * HH, gold = "#e0b040";
    p.band([[hx, hy + 0.04 * HH], [hx - 9 * u, hy + 0.3 * HH], [hx - 30 * u, hy + 0.56 * HH]], "#d4d8de", 4.4 * u, 1.3 * u, "round");
    p.band([[hx + 1 * u, hy], [hx + 2 * u, hy - 0.1 * HH]], "#5a3b2a", 5.4 * u, 1.3 * u, "round");
    p.band([[hx - 10 * u, hy + 0.02 * HH], [hx + 10 * u, hy + 0.02 * HH]], gold, 3.4 * u, 1.2 * u, "round");
    p.dot(hx + 2 * u, hy - 0.12 * HH, 4.6 * u, INK); p.dot(hx + 2 * u, hy - 0.12 * HH, 3.4 * u, gold);
  }
  for (const a of arms) if (!a.front && !a.late) drawArm(a);
  if (o.skirt && !dress && mode !== "fall") romanSkirt(p, o, tcx, torsoBot, T.a, HH, u, light, ow);   // v17.2: tunic skirt / pteruges behind the torso
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_BODY), light, BODY_FLAT);
    celOver(p, dp, light, D.a);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_BODY), light, BODY_FLAT);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_BODY), light, BODY_FLAT);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.stripe) for (let i = -8; i <= 8; i++) p.stroke([[tcx + i * 0.135 * T.a, chin - 0.1 * HH], [tcx + i * 0.135 * T.a, torsoBot + 0.06 * HH]], 1.5 * u, o.stripe);   // pinstripe
      if (back) p.stroke([[tcx, chin + 0.1 * HH], [tcx, torsoBot - 0.04 * HH]], 2.2 * u, shade(o.jacket, 0.62)); // back seam
      else if (o.style) torsoDetail(p, o, tcx, tcy - T.b, torsoBot, T.a, u);
      else for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
      if (o.details) { const tt = tcy - T.b; eachDetail(o, (d) => d.torso?.(p, { o, view, u, tcx, top: tt, bot: torsoBot, ta: T.a, x: (f) => tcx + f * T.a, y: (f) => tt + f * (torsoBot - tt) })); }   // v17.4
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    if (o.style) shadeOver(p, tp, light, BODY_OVER);
    if (!back) { p.clip(tp, () => foldsAndEmblem(p, o, tcx, chin, torsoBot, T.a, u, seed, facing)); chinShadow(p, tp, hc, H, light, HH); }
    celOver(p, tp, light, T.a);
    p.inkRing(tp, ow, thick);
    if (o.armor && !back) romanShoulders(p, o, tcx, chin, T.a, HH, u);
    if (o.cape && back) romanCape(p, o, tcx, W, HH, chin, sole, light, thick, ow, true);   // from behind the cape hangs over the body
  }
  if (o.details) eachDetail(o, (d) => d.over?.(p, { o, view, facing, u, W, HH, chin, torsoBot, sole, tcx, ta: T.a, light, thick, ow }));   // v17.4
  // in front of the body: hands holding props
  for (const a of arms) if (a.front && !a.late) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  const drawHeld = (a: Arm) => { // item in the acting hand (gesture reach / hold), hand drawn again on top of the grip
    const [hx, hy] = a.pts[2];
    if (item === "paper") {
      const r = rotPts([[hx - 17 * u, hy - 38 * u], [hx + 17 * u, hy - 38 * u], [hx + 17 * u, hy + 2 * u], [hx - 17 * u, hy + 2 * u]], rad(-7), hx, hy);
      p.poly(r, "#f7f4ea", 2.2 * u);
      for (let i = 0; i < 4; i++) p.stroke(rotPts([[hx - 11 * u, hy - 30 * u + i * 8 * u], [hx + 11 * u - (i === 3 ? 9 : 0) * u, hy - 30 * u + i * 8 * u]], rad(-7), hx, hy), 1.8 * u, "#9aa0ad");
    } else if (item === "phone") {
      p.poly([[hx - 8 * u, hy - 28 * u], [hx + 8 * u, hy - 28 * u], [hx + 8 * u, hy + 2 * u], [hx - 8 * u, hy + 2 * u]], "#23232b", 2.2 * u);
      p.poly([[hx - 5.5 * u, hy - 25 * u], [hx + 5.5 * u, hy - 25 * u], [hx + 5.5 * u, hy - 4 * u], [hx - 5.5 * u, hy - 4 * u]], "#8fd6ff");
    } else if (item === "mug") {
      p.ell(hx + 13 * u, hy - 11 * u, 6 * u, 7 * u, null, 2.4 * u);
      p.poly([[hx - 11 * u, hy - 24 * u], [hx + 11 * u, hy - 24 * u], [hx + 9 * u, hy + 2 * u], [hx - 9 * u, hy + 2 * u]], "#e8603c", 2.2 * u);
    } else if (item === "box") {
      p.poly([[hx - 24 * u, hy - 32 * u], [hx + 24 * u, hy - 32 * u], [hx + 24 * u, hy + 4 * u], [hx - 24 * u, hy + 4 * u]], "#c9a06a", 2.4 * u);
      p.band([[hx, hy - 32 * u], [hx, hy + 4 * u]], "#ecdcae", 8 * u, 1.2 * u);
    } else if (item === "broom") { // v16: handle from the hand to the floor, bristles on the floor; the handle leans with the swing
      const sx = facing || 1, bx = hx - sx * 0.9 * Math.abs(sole - hy) * 0.42, by = sole;
      p.band([[hx, hy - 12 * u], [bx, by - 12 * u]], "#8a5a34", 4.4 * u, 1.4 * u, "round");
      p.poly([[bx - 24 * u, by - 22 * u], [bx + 24 * u, by - 22 * u], [bx + 30 * u, by], [bx - 30 * u, by]], "#d8b64a", 2.2 * u);
      for (let i = -2; i <= 2; i++) p.stroke([[bx + i * 11 * u, by - 20 * u], [bx + i * 13 * u, by - 2 * u]], 1.5 * u, "#8a6a1e");
    } else if (item === "bag") { // v16: a shopping bag hanging from the hand
      p.band([[hx - 7 * u, hy + 2 * u], [hx, hy + 14 * u], [hx + 7 * u, hy + 2 * u]], "#5a3b22", 2.4 * u, 1 * u, "round");
      p.poly([[hx - 20 * u, hy + 14 * u], [hx + 20 * u, hy + 14 * u], [hx + 17 * u, hy + 58 * u], [hx - 17 * u, hy + 58 * u]], "#e8603c", 2.2 * u);
    } else if (item === "cane") { // planted on the floor, crook on top
      p.band([[hx, hy - 10 * u], [hx + 2 * u, sole]], "#6b4a2a", 4.4 * u, 1.4 * u, "round");
      p.band([[hx - 9 * u, hy - 12 * u], [hx, hy - 15 * u], [hx + 9 * u, hy - 11 * u]], "#6b4a2a", 4.4 * u, 1.4 * u, "round");
      p.dot(hx + 2 * u, sole, 3 * u, "#3a2a1a");
    } else if (item === "tool") { // a wrench / hammer: long handle, grey head
      const sx = gesture === "toFace" ? -1 : 1;
      p.band([[hx, hy + 8 * u], [hx + sx * 3 * u, hy - 38 * u]], "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly([[hx + sx * 3 * u - 13 * u, hy - 50 * u], [hx + sx * 3 * u + 15 * u, hy - 50 * u], [hx + sx * 3 * u + 15 * u, hy - 36 * u], [hx + sx * 3 * u - 13 * u, hy - 36 * u]], "#8d949c", 2.2 * u);
    } else if (item === "pipe") { // bowl in the hand; with gesture "toFace" the stem is drawn to the mouth (see below, after the head)
      if (gesture !== "toFace") {
        p.band([[hx - 4 * u, hy - 4 * u], [hx + 14 * u * (facing || 1), hy - 12 * u]], "#3a2a1a", 3.2 * u, 1.2 * u, "round");
        p.ell(hx - 6 * u, hy - 10 * u, 6.5 * u, 7 * u, "#5a3b22", 2 * u);
      }
    }
    if (item === "spear") { // v17.2: shaft from the floor to above the head through the fist, leaf blade (use with gesture hold)
      const top = Math.max(40, crown - 0.5 * HH), s0: P2 = [hx + 2 * u, sole - 2 * u], s1: P2 = [hx - 3 * u, top];
      p.band([s0, s1], "#8a5a34", 4.2 * u, 1.4 * u, "round");
      p.poly([[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]], "#c9cfd6", 2 * u);
    } else if (item === "scepter") { // gold shaft to the floor, orb with a ruby, small cross
      const s0: P2 = [hx + 2 * u, sole - 2 * u], s1: P2 = [hx - 2 * u, Math.max(70, hy - 1.2 * HH)];
      p.band([s0, s1], BRASS, 3.6 * u, 1.4 * u, "round");
      p.ell(s1[0], s1[1] - 9 * u, 10 * u, 10 * u, "#f2c94c", 2 * u); p.ell(s1[0], s1[1] - 9 * u, 4.2 * u, 4.2 * u, "#d62839", 1.2 * u);
      p.stroke([[s1[0], s1[1] - 19 * u], [s1[0], s1[1] - 33 * u]], 3.2 * u, BRASS); p.stroke([[s1[0] - 6 * u, s1[1] - 27 * u], [s1[0] + 6 * u, s1[1] - 27 * u]], 3.2 * u, BRASS);
    } else if (item === "shield") { // scutum: red rectangle, brass cross + wing motifs, boss
      const sx = hx, sy = hy + 0.08 * HH, sw = 0.3 * W, sh = 0.62 * HH, sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
      p.gradFill(sp, "#c0302c", "#7d1d22", light);
      p.clip(sp, () => {
        p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u); p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
        for (const sd of [-1, 1]) { p.stroke([[sx + sd * 12 * u, sy - 14 * u], [sx + sd * 34 * u, sy - 46 * u], [sx + sd * 22 * u, sy - 44 * u], [sx + sd * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + sd * 12 * u, sy + 14 * u], [sx + sd * 34 * u, sy + 46 * u], [sx + sd * 22 * u, sy + 44 * u], [sx + sd * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
        p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
      });
      p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u); p.inkRing(sp, ow, thick);
    }
    p.dot(hx, hy, 5.5 * u * LIMB_K * HAND_K, LIMB);
  };
  for (const a of arms) if (a.held && item && !a.late) drawHeld(a);
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  /** head turn (3/4 view): hats, hair details and beard follow the face instead of staying centred (see Pen.yaw) */
  const ys = q ? facing * 0.32 * H.a : 0, hatYaw = o.hat !== "hair" && o.hat !== "cap";
  const withYaw = (on: boolean, k: number, fn: () => void) => { if (on && q) p.yaw = { cx: 300, sh: ys * k, R: 1.25 * H.a }; fn(); p.yaw = null; };
  const pk = clamp(pitch, -1, 1), pSh = pk * 12.5 * u, pHat = pk * 5.5 * u;   // head pitch: the face slides 11 u, the hat 5 u
  FX.back = back;
  pitchRot(p, pHat, () => withYaw(hatYaw, 0.9, () => hatBehind(p, o, H, 300, hc, light, thick, ow, false, q ? facing : 0)));
  const hp = blobPts(300, hc, H);
  const sk = q ? 2.6 : 1, fxp = 300 + 7 * u * facing * sk, PC = "#15121a";
  if (back) for (const sd of [-1, 1]) { p.dot(300 + sd * 0.98 * H.a, hc + 0.1 * H.b, 7.5 * u); p.dot(300 + sd * 0.98 * H.a, hc + 0.1 * H.b, 6 * u, skin); } // ears peek out
  const hairC = o.hairCut === "sidebald" && back ? skin : (o.hair ?? "#3a2a22");
  const bumpy = back && (o.hairCut === "fluffy" || o.hairCut === "tufts");
  const hpb = bumpy ? hp.map(([x, y]) => { const th = Math.atan2(y - hc, x - 300), m = 1.03 + (o.hairCut === "fluffy" ? 0.06 : 0.03) * Math.abs(Math.sin(7 * th)); return [300 + (x - 300) * m, hc + (y - hc) * m] as P2; }) : hp;
  if (back && o.hairCut === "tufts") hairTufts(p, o, H, 300, hc, ow);
  if (back) p.shadedFill(hpb, hairC, mul(hairC, SH_CLOTH), light, H.a);
  else { p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a); if (o.hat) brimShadow(p, hp, hc, H, o.hat === "hair" ? 0.14 : 0.3); }
  p.inkRing(hpb, ow, thick);
  if (back) p.stroke(curve([300 - 4 * u, hc - 0.5 * H.b], [300 + 3 * u, hc - 0.38 * H.b], [300 + 5 * u, hc - 0.2 * H.b]), 2.4 * u, shade(hairC, 0.55)); // crown whorl
  pitchRot(p, pHat, () => withYaw(hatYaw, 0.9, () => hatOn(p, back && o.hat === "hair" ? { ...o, hat: null } : o, hp, H, 300, hc, light, seed, facing, false, ys, back)));
  if (o.goggles && !back) pitchRot(p, pHat, () => withYaw(true, 1, () => gogglesDraw(p, o, H, 300, hc, ow)));
  if (o.details) pitchRot(p, pHat, () => withYaw(hatYaw, 0.9, () => eachDetail(o, (d) => d.head?.(p, { o, view, facing, u, H, cx: 300, hc, light, thick, ow }))));   // v17.4
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  if (!back) {
    if (o.beard) withYaw(true, 1, () => beardFront(p, o, H, 300, hc, light, ow));
    if (pSh) p.pitch = { cx: fxp, sh: pSh, R: 1.25 * H.a };
    FX.curl = !!o.mustacheCurl; FX.monocle = !!o.monocle;
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", sk, q ? 0.8 : 1, o.glasses);
    if (q) p.stroke([[fxp + facing * 3 * u, hc + 3 * u], [fxp + facing * 7 * u, hc + 9 * u], [fxp + facing * 2 * u, hc + 10 * u]], 2.6 * u); // nose tick
    if (o.brows) for (const sd of [-1, 1]) { const k = q ? (sd === facing ? 0.95 : 0.8) : 1; p.line([[fxp + sd * 5 * u * k, hc - 12 * u], [fxp + sd * 21 * u * k, hc - 15.5 * u]], o.brows, 6 * u);  }   // v17.2: bushy brows (white = old)
  }
  if (o.eyepatch) {
    if (back) p.stroke([[300 - 0.97 * H.a, hc - 0.22 * H.b], [300 + 0.97 * H.a, hc - 0.3 * H.b]], 3 * u, PC); // strap across the back of the head
    else {
      const ex = fxp - 13 * u * (q ? (facing === -1 ? 0.95 : 0.8) : 1);
      p.stroke([[ex + 6 * u, hc - 7 * u], [300 + 0.97 * H.a, hc - 0.3 * H.b]], 3 * u, PC);
      p.stroke([[ex - 6 * u, hc - 7 * u], [300 - 0.97 * H.a, hc - 0.22 * H.b]], 3 * u, PC);
      p.ell(ex, hc + 1 * u, 12.5 * u * (q && facing === 1 ? 0.8 : 1), 10.5 * u, PC, 0);
    }
  }
  p.pitch = null;
  p.rot = null;
  // hands at the face come after the head: the hand covers the chin / mouth, the pipe stem reaches into the mouth
  for (const a of arms) if (a.late) {
    drawArm(a);
    if (item === "pipe") {
      const [hx, hy] = a.pts[2], mx = 300 + 8 * u * facing * sk, my = hc + 20 * u;
      p.band([[mx, my + u], [hx - 2 * u, hy - 3 * u]], "#3a2a1a", 3.2 * u, 1.2 * u, "round");
      p.ell(hx + (facing || 1) * 2 * u, hy - 9 * u, 6.5 * u, 7 * u, "#5a3b22", 2 * u);
    }
    if (a.held && item && item !== "pipe") drawHeld(a);
    else p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u * LIMB_K * HAND_K, LIMB);
  }
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** idle bounce phase 0..1, `stand` only (same curve as FrontOpts.idle); idleDepth / nod as in FrontOpts; use `withIdleSide()` from idle.ts */
  idle?: number; idleDepth?: number; nod?: number;
  /** head pitch -1 (chin up) .. 1 (chin down), see FrontOpts.pitch */
  pitch?: number;
  /** idle weight shift: extra lean of the upper body in degrees (`stand` only) */
  sway?: number;
  /** true = deliberately frozen figure */
  still?: boolean;
  /** step length as a multiple of WALK_STEP x 0.8 m (370 units): the v15 default step is 0.44 m, so 2 steps/s = 0.88 m/s and 2.5 steps/s = 1.1 m/s
   *  (feet only stay glued to the floor when the walker's speed = step length x step rate; scale by the view's foreshortening) */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** v16: something carried while walking or standing in side view: the near arm holds it in front of the belly (box / paper: both arms) or by the side (bag, broom, mug, phone) */
  carry?: Held;
  /** v16: 0..1 raise the near arm (waving, cheering, pointing ahead) in side view; the walk keeps going under it */
  armUp?: number;
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** v15 walk (side view): the step is WALK_STEP of the old 0.8 m / 370-unit step (the old step was longer than the legs, ~38 deg each way);
 *  WALK_BOUNCE = extra rise of the upper body at mid-stance (design units / u), the "cute" bounce on top of the natural hip rise */
export const WALK_STEP = 0.55, WALK_BOUNCE = 6;
/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, idle, idleDepth, nod, sway = 0, light = DEF_LIGHT, seed = 1, pitch: pitch0 = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const pitch = pitch0 + (mode === "march" ? 0.1 * Math.cos(2 * two * phase) : 0);   // v15: the head nods a little with every step
  const H: Blob = { ...headBlob(seed, Bd.a, 1, o.headShape ?? "ref"), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = V15.ow * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = legColor(o), farCol = legColor(o, true), footCol = o.boots;   // side view: far leg a little darker
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0, bounceUp = 0;
  if (mode === "march") {
    const S = 370 * stride * WALK_STEP, liftH = Math.max(16, 26 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.02 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    bounceUp = WALK_BOUNCE * u * Math.sin(Math.PI * stance.s);
    // v15 foot roll on the floor: heel strike (toe up) -> flat -> heel-off (toe down, the ankle lifts a little)
    const heelOff = (s: number) => Math.max(0, (s - 0.72) / 0.28);
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({
        ank: [300 + L.x, ankY - L.h - 3.5 * u * (L.stance ? heelOff(L.s) : Math.max(0, 1 - L.s / 0.25))],   // continuous with heel-off at the stance -> swing hand-over
        pitch: L.stance ? rad(-9 * Math.max(0, 1 - L.s / 0.22) + 20 * heelOff(L.s))
          : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s) + 20 * Math.max(0, 1 - L.s / 0.2) - 9 * Math.max(0, (L.s - 0.8) / 0.2)), near });
    lean = 5 + 2.5 * Math.cos(2 * two * phase); // forward lean: more at contact, less at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
    hipY += idleDip(idle, (1 + Bd.torso + Bd.legs) * HH, idleDepth, nod); // idle bounce: hip dips over the planted feet, the knees bend
    lean = sway; // idle weight shift
  }
  const torsoBot = hipY + 0.12 * HH - bounceUp, chin = torsoBot - Bd.torso * HH, hc = chin - H.b + HEAD_SINK * HH, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u * LIMB_K, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  if (o.cape) romanCapeSide(p, o, 302, W, HH, chin, sole, light, thick, ow);   // v17.2: the cape trails behind the walker
  if (o.details) eachDetail(o, (d) => d.behind?.(p, { o, view: "side", facing: 1, u, W, HH, chin, torsoBot, sole, tcx: 302, ta: (o.build === "stout" ? 0.33 : 0.285) * W, light, thick, ow }));   // v17.4
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.33 : 0.285) * W, b: 0.5 * (torsoBot - (chin - 0.18 * HH)), nTop: 2.3, nBot: 3.2, egg: 0.16, asym: 0.06,   // same pill as the front view
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  if (o.skirt) romanSkirt(p, o, tcx, torsoBot, T.a, HH, u, light, ow);   // v17.2
  const armCol = LIMB, farArm = LIMB;
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-36) * nearFwd); far = mode === "march" ? swingArm(rad(36) * nearFwd) : null; }
  // v16: carrying (box / paper in both arms, other things in the near hand) and a raised arm, drawn over the walk or the stand
  const carry = opts.carry, up = clamp(opts.armUp ?? 0, 0, 1);
  if (carry && (mode === "march" || mode === "stand")) {
    const hand: P2 = [S[0] + 0.5 * HH, S[1] + 0.5 * HH];
    if (carry === "box" || carry === "paper") { near = [S, [S[0] + 0.12 * HH, S[1] + 0.42 * HH], hand]; far = [S, [S[0] + 0.1 * HH, S[1] + 0.44 * HH], [hand[0] - 8 * u, hand[1] + 0.05 * HH]]; }
    else if (carry === "phone" || carry === "mug") near = [S, [S[0] + 0.1 * HH, S[1] + 0.4 * HH], [S[0] + 0.4 * HH, S[1] + 0.34 * HH]];
  }
  if (up > 0 && (mode === "march" || mode === "stand")) near = [S, [S[0] + (0.12 + 0.12 * up) * HH, S[1] + (0.42 - 0.6 * up) * HH], [S[0] + (0.2 + 0.2 * up) * HH, S[1] + (0.85 - 1.5 * up) * HH]];
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u * LIMB_K * ARM_K, farArm); p.dot(far[2][0], far[2][1], 5.5 * u * LIMB_K * HAND_K, LIMB); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_BODY), light, BODY_FLAT);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (o.style === "roman") romanTorso(p, o, tcx, tcy - T.b, torsoBot, T.a, u);
    else if (!o.dress && o.style && o.style !== "plain" && o.style !== "jacket") for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
    if (o.details) { const tt = tcy - T.b; eachDetail(o, (d) => d.torso?.(p, { o, view: "side", u, tcx, top: tt, bot: torsoBot, ta: T.a, x: (f) => tcx + f * T.a, y: (f) => tt + f * (torsoBot - tt) })); }   // v17.4
  });
  p.inkRing(tp, ow, thick);
  if (o.details) eachDetail(o, (d) => d.over?.(p, { o, view: "side", facing: 1, u, W, HH, chin, torsoBot, sole, tcx, ta: T.a, light, thick, ow }));   // v17.4
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u * LIMB_K * ARM_K, armCol);
  if (carry && up === 0 && (mode === "march" || mode === "stand")) {   // v16: the carried thing, in front of the arm and under the hand
    const [hx2, hy2] = near[2];
    if (carry === "box") { p.poly([[hx2 - 34 * u, hy2 - 34 * u], [hx2 + 14 * u, hy2 - 34 * u], [hx2 + 14 * u, hy2 + 4 * u], [hx2 - 34 * u, hy2 + 4 * u]], "#c9a06a", 2.4 * u); p.band([[hx2 - 10 * u, hy2 - 34 * u], [hx2 - 10 * u, hy2 + 4 * u]], "#ecdcae", 7 * u, 1.2 * u); }
    else if (carry === "paper") p.poly(rotPts([[hx2 - 30 * u, hy2 - 30 * u], [hx2 + 6 * u, hy2 - 30 * u], [hx2 + 6 * u, hy2 + 2 * u], [hx2 - 30 * u, hy2 + 2 * u]], rad(-7), hx2, hy2), "#f7f4ea", 2.2 * u);
    else if (carry === "bag") { p.band([[hx2 - 7 * u, hy2 + 2 * u], [hx2, hy2 + 14 * u], [hx2 + 7 * u, hy2 + 2 * u]], "#5a3b22", 2.4 * u, 1 * u, "round"); p.poly([[hx2 - 20 * u, hy2 + 14 * u], [hx2 + 20 * u, hy2 + 14 * u], [hx2 + 17 * u, hy2 + 58 * u], [hx2 - 17 * u, hy2 + 58 * u]], "#e8603c", 2.2 * u); }
    else if (carry === "broom") { p.band([[hx2, hy2 - 10 * u], [hx2 - 0.45 * (sole - hy2), sole - 12 * u]], "#8a5a34", 4.4 * u, 1.4 * u, "round"); p.poly([[hx2 - 0.45 * (sole - hy2) - 24 * u, sole - 22 * u], [hx2 - 0.45 * (sole - hy2) + 24 * u, sole - 22 * u], [hx2 - 0.45 * (sole - hy2) + 30 * u, sole], [hx2 - 0.45 * (sole - hy2) - 30 * u, sole]], "#d8b64a", 2.2 * u); }
    else if (carry === "mug") p.poly([[hx2 - 10 * u, hy2 - 22 * u], [hx2 + 10 * u, hy2 - 22 * u], [hx2 + 8 * u, hy2 + 2 * u], [hx2 - 8 * u, hy2 + 2 * u]], "#e8603c", 2.2 * u);
    else if (carry === "phone") { p.poly([[hx2 - 7 * u, hy2 - 26 * u], [hx2 + 7 * u, hy2 - 26 * u], [hx2 + 7 * u, hy2 + 2 * u], [hx2 - 7 * u, hy2 + 2 * u]], "#23232b", 2.2 * u); p.poly([[hx2 - 4.5 * u, hy2 - 23 * u], [hx2 + 4.5 * u, hy2 - 23 * u], [hx2 + 4.5 * u, hy2 - 4 * u], [hx2 - 4.5 * u, hy2 - 4 * u]], "#8fd6ff"); }
  }
  p.dot(near[2][0], near[2][1], 5.5 * u * LIMB_K * HAND_K, LIMB);
  // ---- head ----
  const hx = 300 + 4 * u;
  const pk = clamp(pitch, -1, 1), pSh = pk * 12.5 * u, pHat = pk * 5.5 * u;
  FX.back = false;
  pitchRot(p, pHat, () => hatBehind(p, o, H, hx, hc, light, thick, ow, true));
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  pitchRot(p, pHat, () => hatOn(p, o, hp, H, hx, hc, light, seed, 1, true));
  if (o.details) pitchRot(p, pHat, () => eachDetail(o, (d) => d.head?.(p, { o, view: "side", facing: 1, u, H, cx: hx, hc, light, thick, ow })));   // v17.4
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  if (o.beard) beardSide(p, o, H, hx, hc, light, ow);
  if (pSh) p.pitch = { cx: hx + 28 * u, sh: pSh, R: 0.95 * H.a };
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", o.glasses);
  if (o.eyepatch) { // strap over the head and the patch on the eye
    const PC = "#15121a", ex = hx + 27 * u;
    p.stroke([[ex - 4 * u, hc - 0.07 * HH], [hx, hc - 0.18 * HH], [hx - 0.96 * H.a, hc - 0.1 * HH]], 3 * u, PC);
    p.ell(ex, hc + 1 * u, 8.5 * u, 10.5 * u, PC, 0);
  }
  p.pitch = null;
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
