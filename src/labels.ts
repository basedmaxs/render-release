// WORLD LABELS (v18): readable text that lives IN the 3D world, the way a diorama has it: painted sign boards on posts, race-gate banners with bunting,
// big numbers painted on a hillside, words mown into the grass, stencils on a locomotive tender, brass name plates, price tags, station name boards.
// Everything is drawn with Canvas2D at build time (no image files) and put on simple geometry. Text is a plain string: write it exactly as the script says,
// in any language (the kit works in Indonesian and English); the same string must be used in every shot that shows it (docs/look.md "World text").
//
//   paintLabel(lines, wPx, hPx, style) .... CanvasTexture of a sign face (auto-fits the text; panel, trim, outline, optional stripes)
//   labelMat(tex)  ........................ the material every label uses: the face keeps its colour in side sun (emissive map), never turns grey-blue
//   signBoard(text, o) .................... board on two posts (or on a wall: posts = false)
//   gateBanner(text, o) ................... banner over a track / path on two poles with bunting and an optional striped awning
//   hillNumber(text, o) ................... big white painted figure / word that lies on a slope (give it the slope's normal)
//   groundText(text, o) ................... letters mown into the lawn (soft-edged, a little darker / lighter than the grass)
//   stencil(text, o) ...................... lettering on a flat side of a prop (tender, wagon, crate); transparent, offset 1 cm
//   plate(text, o) ........................ small brass / enamel name plate with a border (loco number, shop name)
//   priceTag(text, o) ..................... little hanging card (price, ration, weight)
//   bunting(a, b, o) ...................... string of triangle flags hanging between two points (merged, one draw call)
// All return THREE.Object3D with the label FACING +z (front), base / centre as documented; rotate and place them with .position / .rotation.y.
import * as THREE from "three";
import { inked } from "./ink";   // v20.1: signs are props: thin ink lines in the default look
import { TAG_FAMILY as LABEL_FAMILY, COMIC_FAMILY as POSTER_FAMILY } from "./comic";

export type LabelStyle = {
  bg?: string; fg?: string; trim?: string; trimW?: number;        // panel colour, letter colour, border colour, border width as a fraction of the height (0.08)
  outline?: string; outlineW?: number;                              // letter outline (readability on busy ground): colour, width as a fraction of the font size
  font?: "sign" | "poster";                                         // sign = Poppins ExtraBold, poster = Bangers (embedded, loadComicFont())
  radius?: number;                                                  // panel corner radius as a fraction of the height
  stripes?: [string, string];                                       // diagonal / vertical awning stripes behind the text (gate banners)
  pad?: number;                                                     // inner margin as a fraction of the height (0.14)
  align?: "center" | "left"; transparent?: boolean;                 // transparent = no panel (stencils, ground text)
  shadow?: string;                                                  // drop shadow colour under the letters (painted look)
  spacing?: number;                                                 // letter spacing in px at 100 px font size
};
const FONT = { sign: () => `800 PXpx ${LABEL_FAMILY}`, poster: () => `PXpx ${POSTER_FAMILY}` };
const cache = new Map<string, THREE.CanvasTexture>();

/** sign-face texture. `lines` = one string or one per line. 256 px per metre is plenty: pass wPx = w * 256. */
export function paintLabel(lines: string | string[], wPx: number, hPx: number, st: LabelStyle = {}) {
  const L = Array.isArray(lines) ? lines : [lines];
  const key = JSON.stringify([L, wPx, hPx, st]);
  const hit = cache.get(key); if (hit) return hit;
  const W = Math.round(wPx), H = Math.round(hPx);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  const tw = st.trimW ?? (st.trim ? 0.08 : 0), pad = (st.pad ?? 0.14) * H, rad = (st.radius ?? 0.12) * H, bw = tw * H;
  if (!st.transparent) {
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    rr(0, 0, W, H, rad); g.fillStyle = st.trim ?? st.bg ?? "#ffffff"; g.fill();
    rr(bw, bw, W - 2 * bw, H - 2 * bw, Math.max(0, rad - bw * 0.6)); g.fillStyle = st.bg ?? "#ffffff"; g.fill();
    if (st.stripes) {
      g.save(); rr(bw, bw, W - 2 * bw, H - 2 * bw, Math.max(0, rad - bw * 0.6)); g.clip();
      const n = Math.max(6, Math.round(W / (H * 0.45)) * 2), sw = W / n;
      for (let i = 0; i < n; i++) { g.fillStyle = st.stripes[i % 2]; g.fillRect(i * sw, 0, sw + 1, H); }
      g.restore();
    }
  }
  // fit: the longest line decides the font size, all lines share it
  const fam = FONT[st.font ?? "sign"]();
  const inner = { x: bw + pad, y: bw + pad * 0.7, w: W - 2 * (bw + pad), h: H - 2 * (bw + pad * 0.7) };
  g.textBaseline = "middle"; g.lineJoin = "round"; g.textAlign = st.align === "left" ? "left" : "center";
  let px = inner.h / L.length * 0.92;
  const ls = (p: number) => ((st.spacing ?? 0) * p) / 100;
  const widthAt = (p: number) => { g.font = fam.replace("PX", String(Math.round(p))); return Math.max(...L.map((t) => g.measureText(t).width + ls(p) * t.length)); };
  const w0 = widthAt(px); if (w0 > inner.w) px *= inner.w / w0;
  g.font = fam.replace("PX", String(Math.round(px)));
  (g as unknown as { letterSpacing: string }).letterSpacing = `${ls(px)}px`;
  const lh = inner.h / L.length, cx = st.align === "left" ? inner.x : W / 2;
  L.forEach((t, i) => {
    const y = inner.y + lh * (i + 0.5) + px * 0.04;
    if (st.shadow) { g.fillStyle = st.shadow; g.fillText(t, cx + px * 0.05, y + px * 0.06); }
    if (st.outline) { g.strokeStyle = st.outline; g.lineWidth = px * (st.outlineW ?? 0.16); g.strokeText(t, cx, y); }
    g.fillStyle = st.fg ?? "#14213d"; g.fillText(t, cx, y);
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}

/** the label material: the face keeps its painted colour in side sun and in shade (emissive map ~0.75), plus a little sun so it still sits in the light.
 *  transparent labels use alphaTest + alpha blending off the depth write so letters never z-fight with the surface under them */
export function labelMat(tex: THREE.Texture, o: { transparent?: boolean; glow?: number; side?: THREE.Side } = {}) {
  return new THREE.MeshStandardMaterial({
    map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: o.glow ?? 0.75, roughness: 0.95, metalness: 0,
    transparent: !!o.transparent, alphaTest: o.transparent ? 0.04 : 0, depthWrite: !o.transparent, side: o.side ?? THREE.FrontSide,
    polygonOffset: !!o.transparent, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
}
const PX_PER_M = 256;
const faceTex = (text: string | string[], w: number, h: number, st: LabelStyle) => paintLabel(text, Math.min(2048, w * PX_PER_M), Math.min(2048, h * PX_PER_M), st);
const woodMat = (c = "#8a5a34") => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };

export type SignOpts = { w?: number; h?: number; height?: number; posts?: boolean; style?: LabelStyle; postColor?: string };
/** a board on two posts: `height` = metres from the ground to the bottom of the board, origin at the ground between the posts, face toward +z */
export function signBoard(text: string | string[], o: SignOpts = {}) {
  const w = o.w ?? 2.4, h = o.h ?? 0.9, y0 = o.height ?? 1.0, grp = new THREE.Group();
  const st: LabelStyle = { bg: "#f7f1e1", fg: "#1c2a4a", trim: "#7a4a22", trimW: 0.09, ...o.style };
  const back = mesh(new THREE.BoxGeometry(w, h, 0.07), woodMat(o.postColor)); back.position.set(0, y0 + h / 2, 0); grp.add(back);
  const face = mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), labelMat(faceTex(text, w, h, st)), false); face.position.set(0, y0 + h / 2, 0.037); grp.add(face);
  if (o.posts !== false) for (const sx of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.1, y0 + h * 0.9, 0.1), woodMat(o.postColor)); p.position.set(sx * (w / 2 - 0.12), (y0 + h * 0.9) / 2, -0.02); grp.add(p); }
  return inked(grp);
}

export type GateOpts = { span?: number; poleH?: number; w?: number; h?: number; style?: LabelStyle; flags?: string[]; awning?: boolean; poleColor?: string };
/** race / welcome gate: two poles `span` metres apart, a banner board between them at the top, bunting strings on both sides. Origin at the ground in the middle. */
export function gateBanner(text: string | string[], o: GateOpts = {}) {
  const span = o.span ?? 7, H = o.poleH ?? 5, w = o.w ?? span - 0.6, h = o.h ?? 1.3, grp = new THREE.Group();
  const st: LabelStyle = { bg: "#fff6dc", fg: "#b3202a", trim: "#1d2f6f", trimW: 0.1, font: "poster", outline: "#ffffff", outlineW: 0.1, ...o.style };
  for (const sx of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.09, 0.11, H, 10), woodMat(o.poleColor ?? "#e9e2cf")); p.position.set(sx * span / 2, H / 2, 0); grp.add(p); const b = mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: "#f2c230", roughness: 0.5 })); b.position.set(sx * span / 2, H + 0.1, 0); grp.add(b); }
  const bar = mesh(new THREE.BoxGeometry(span, 0.14, 0.16), woodMat(o.poleColor ?? "#e9e2cf")); bar.position.set(0, H - 0.2, 0); grp.add(bar);
  const board = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st)), false); board.position.set(0, H - 0.3 - h / 2, 0.09); grp.add(board);
  const back = mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06), woodMat("#4b3a2a")); back.position.set(0, H - 0.3 - h / 2, 0.04); grp.add(back);
  if (o.awning !== false) {   // striped awning band above the board
    const aw = mesh(new THREE.PlaneGeometry(w + 0.2, 0.45), labelMat(paintLabel("", Math.min(2048, (w + 0.2) * PX_PER_M), 0.45 * PX_PER_M, { bg: "#ffffff", stripes: ["#d6342b", "#fffaf0"], pad: 0, radius: 0.04 })), false);
    aw.position.set(0, H - 0.3 + 0.1, 0.12); aw.rotation.x = -0.25; grp.add(aw);
  }
  const cols = o.flags ?? ["#e63946", "#ffd23f", "#2a9d8f", "#3a86ff", "#fffaf0"];
  grp.add(bunting(new THREE.Vector3(-span / 2, H - 0.05, 0.1), new THREE.Vector3(-span / 2 - 3.2, H * 0.45, 1.6), { colors: cols, flag: 0.34 }));
  grp.add(bunting(new THREE.Vector3(span / 2, H - 0.05, 0.1), new THREE.Vector3(span / 2 + 3.2, H * 0.45, 1.6), { colors: cols, flag: 0.34 }));
  return inked(grp);
}

export type FlatOpts = { w: number; h: number; style?: LabelStyle };
const flat = (text: string | string[], o: FlatOpts, st: LabelStyle) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), labelMat(faceTex(text, o.w, o.h, { transparent: true, ...st, ...o.style }), { transparent: true }));
  m.receiveShadow = true; return m;
};
/** big painted figure on a slope: white letters with a dark outline. The mesh faces +z; set `.quaternion` from the slope normal with `lie(m, normal)`. */
export const hillNumber = (text: string | string[], o: FlatOpts) => flat(text, o, { fg: "#fffdf2", outline: "#2f5a22", outlineW: 0.14, font: "poster", shadow: "rgba(20,50,10,0.35)" });
/** words mown into the lawn: a lighter green than the grass, soft; `lie()` it onto the ground or the slope */
export const groundText = (text: string | string[], o: FlatOpts & { color?: string }) => flat(text, o, { fg: o.color ?? "#8fd35a", font: "sign", spacing: 12 });
/** lettering on the side of a prop: transparent, a hair in front of its surface (put it at the surface + 0.01 m, facing out) */
export const stencil = (text: string | string[], o: FlatOpts & { color?: string; outline?: string }) => flat(text, o, { fg: o.color ?? "#ffe9a8", outline: o.outline, font: "sign" });
/** orient a flat label so that its +z points along `normal` (ground: (0,1,0); a slope: the terrain normal) and its up is as close to world up / `up` as possible */
export function lie(m: THREE.Object3D, normal: THREE.Vector3, up = new THREE.Vector3(0, 0, -1)) {
  const n = normal.clone().normalize(), x = new THREE.Vector3().crossVectors(up, n).normalize(), y = new THREE.Vector3().crossVectors(n, x).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n)); return m;
}
export type PlateOpts = { w?: number; h?: number; style?: LabelStyle };
/** brass or enamel plate: border, rivets */
export function plate(text: string | string[], o: PlateOpts = {}) {
  const w = o.w ?? 0.5, h = o.h ?? 0.22, grp = new THREE.Group();
  const st: LabelStyle = { bg: "#f4c64a", fg: "#4a2a0c", trim: "#a8741a", trimW: 0.12, radius: 0.2, ...o.style };
  const m = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st), { glow: 0.6 }), false); grp.add(m);
  const rv = new THREE.MeshStandardMaterial({ color: "#7a521a", roughness: 0.4, metalness: 0.5 });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const r = mesh(new THREE.SphereGeometry(h * 0.045, 8, 6), rv, false); r.position.set(sx * (w / 2 - h * 0.12), sy * (h / 2 - h * 0.12), h * 0.02); grp.add(r); }
  return inked(grp);
}
/** little card on a string (price, ration, weight): origin at the top of the string */
export function priceTag(text: string | string[], o: { w?: number; h?: number; drop?: number; style?: LabelStyle } = {}) {
  const w = o.w ?? 0.32, h = o.h ?? 0.2, drop = o.drop ?? 0.12, grp = new THREE.Group();
  const st: LabelStyle = { bg: "#fffdf4", fg: "#1c2a4a", trim: "#c0392b", trimW: 0.1, radius: 0.18, ...o.style };
  const c = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st), { side: THREE.DoubleSide }), false); c.position.set(0, -drop - h / 2, 0); grp.add(c);
  const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, drop, 4), new THREE.MeshStandardMaterial({ color: "#8a7d6a" }), false); s.position.set(0, -drop / 2, 0); grp.add(s);
  return grp;
}

export type BuntingOpts = { colors?: string[]; flag?: number; gap?: number; sag?: number };
/** triangle flags on a sagging string from a to b (catenary-ish). One merged mesh with vertex colours + the string. */
export function bunting(a: THREE.Vector3, b: THREE.Vector3, o: BuntingOpts = {}) {
  const cols = (o.colors ?? ["#e63946", "#ffd23f", "#2a9d8f", "#3a86ff"]).map((c) => new THREE.Color(c)), fs = o.flag ?? 0.3, gap = o.gap ?? fs * 1.25;
  const len = a.distanceTo(b), n = Math.max(2, Math.floor(len / gap)), sag = o.sag ?? len * 0.07;
  const at = (u: number) => new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u), 0));
  const pos: number[] = [], col: number[] = [], pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) pts.push(at(i / 40));
  const side = new THREE.Vector3().subVectors(b, a).setY(0).normalize(), fwd = new THREE.Vector3().crossVectors(side, new THREE.Vector3(0, 1, 0)).normalize();
  for (let i = 0; i < n; i++) {
    const u0 = (i + 0.5) / n, p = at(u0), q = at(Math.min(1, u0 + (fs * 0.5) / len)), p0 = at(Math.max(0, u0 - (fs * 0.5) / len));
    const c = cols[i % cols.length];
    for (const v of [p0, q, p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0)).addScaledVector(fwd, 0.0)]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    for (const v of [q, p0, p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0))]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }   // back face
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const flags = mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), true);
  const string = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 4), new THREE.MeshStandardMaterial({ color: "#3b3228", roughness: 1 }), false);
  const grp = new THREE.Group(); grp.add(flags, string); return grp;
}
