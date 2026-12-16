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
//   hangBanner, carvedWord, newspaper, handSign, moneyBag, tinCan (v22.1): the world text of the reference shorts (docs/rules-look.md)
//   (bunting lives in diorama.ts)
// All return THREE.Object3D with the label FACING +z (front), base / centre as documented; rotate and place them with .position / .rotation.y.
import * as THREE from "three";
import { inked } from "./ink";
import { bunting } from "./diorama";   // v20.1: signs are props: thin ink lines in the default look
import { TAG_FAMILY as LABEL_FAMILY, COMIC_FAMILY as POSTER_FAMILY, SLAB_FAMILY, SERIF_FAMILY } from "./comic";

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

// ---- v22.1 world text seen in the reference shorts: hall banner, carved hall name, newspaper, hand sign, money bag, tin can ----
const cvs = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(8, Math.round(w)); c.height = Math.max(8, Math.round(h)); return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** fit one line of text into maxW at the given family; returns the font size used */
const fit = (g: CanvasRenderingContext2D, t: string, px: number, fam: string, maxW: number, weight = "") => { g.font = `${weight} ${px}px ${fam}`; const m = g.measureText(t).width; if (m > maxW) px *= maxW / m; g.font = `${weight} ${px}px ${fam}`; return px; };

/** hall banner: cream cloth with a thin trim, two (or more) lines of heavy slab lettering in different colours with a white outline ("FIRST LINE IN" navy / "GETS IT ALL!" red). Faces +z, centre at the origin. */
export function hangBanner(lines: string[], o: { w?: number; h?: number; colors?: string[]; bg?: string; trim?: string } = {}) {
  const w = o.w ?? 6, h = o.h ?? 1.6, cols = o.colors ?? ["#1d2f6f", "#c8312b"], c = cvs(w * 256, h * 256), g = c.getContext("2d")!, W = c.width, H = c.height;
  g.fillStyle = o.trim ?? "#6a4a6a"; g.fillRect(0, 0, W, H); g.fillStyle = o.bg ?? "#f4eff6"; g.fillRect(H * 0.04, H * 0.05, W - H * 0.08, H * 0.9);
  const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, "rgba(255,255,255,0.25)"); grad.addColorStop(1, "rgba(120,100,140,0.18)"); g.fillStyle = grad; g.fillRect(0, 0, W, H);
  const lh = (H * 0.84) / lines.length; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  lines.forEach((t, i) => { const px = fit(g, t, lh * 0.95, SLAB_FAMILY, W * 0.92), y = H * 0.09 + lh * (i + 0.52); g.lineWidth = px * 0.09; g.strokeStyle = "rgba(255,255,255,0.95)"; g.strokeText(t, W / 2, y); g.fillStyle = cols[i % cols.length]; g.fillText(t, W / 2, y); });
  for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(90,70,110,0.05)"; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelMat(tex(c), { side: THREE.DoubleSide })); m.castShadow = false; m.receiveShadow = true; return m;
}
/** a hall or station name in carved letters on a dark band ("UNION"): widely spaced slab letters in a dull gold with a dark inner shadow. Faces +z. */
export function carvedWord(text: string, o: { w?: number; h?: number; bg?: string; fg?: string; spacing?: number } = {}) {
  const w = o.w ?? 8, h = o.h ?? 1.2, c = cvs(w * 200, h * 200), g = c.getContext("2d")!, W = c.width, H = c.height;
  g.fillStyle = o.bg ?? "#2b2428"; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, 0, W, 6);
  g.textAlign = "center"; g.textBaseline = "middle"; const px = H * 0.62, sp = o.spacing ?? 0.38; g.font = `${px}px ${SLAB_FAMILY}`; (g as any).letterSpacing = `${px * sp}px`;
  const y = H * 0.54; g.fillStyle = "rgba(0,0,0,0.55)"; g.fillText(text, W / 2 + 3, y + 3); g.fillStyle = o.fg ?? "#8d7a4e"; g.fillText(text, W / 2, y); g.fillStyle = "rgba(255,235,170,0.25)"; g.fillText(text, W / 2 - 1.5, y - 1.5);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelMat(tex(c), { side: THREE.DoubleSide }));
}
/** a newspaper sheet: a serif masthead with a rule, a slab headline in up to three lines, a small engraving of a train, then grey text columns. Faces +z. */
export function newspaper(o: { masthead?: string; headline?: string[]; w?: number; h?: number } = {}) {
  const w = o.w ?? 0.5, h = o.h ?? 0.7, c = cvs(w * 600, h * 600), g = c.getContext("2d")!, W = c.width, H = c.height, ink = "#2a2622", L = o.headline ?? ["THE CLICKETY", "CLACK LINE!"];
  g.fillStyle = "#f0e8d2"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(120,100,70,0.45)"; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "top"; let y = H * 0.05;
  const mp = fit(g, o.masthead ?? "The Red Mesa Herald", H * 0.06, SERIF_FAMILY, W * 0.86); g.fillText(o.masthead ?? "The Red Mesa Herald", W / 2, y); y += mp * 1.2; g.fillRect(W * 0.06, y, W * 0.88, 3); y += 12;
  for (const t of L) { const px = fit(g, t, H * 0.115, SLAB_FAMILY, W * 0.88); g.fillText(t, W / 2, y); y += px * 1.08; }
  y += 8; const ex = W * 0.14, ew = W * 0.72, eh = H * 0.17; g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(ex, y, ew, eh);
  g.fillStyle = "rgba(60,52,44,0.85)"; g.fillRect(ex + ew * 0.12, y + eh * 0.42, ew * 0.55, eh * 0.28); g.fillRect(ex + ew * 0.6, y + eh * 0.2, ew * 0.1, eh * 0.5);   // loco body and chimney
  for (const k of [0.2, 0.38, 0.56]) { g.beginPath(); g.arc(ex + ew * k, y + eh * 0.78, eh * 0.1, 0, 7); g.fill(); }
  g.fillRect(ex, y + eh * 0.9, ew, 2); y += eh + 12;
  for (let r = 0; y < H - 24; r++) { g.fillStyle = "rgba(60,52,44,0.5)"; g.fillRect(W * 0.08, y, W * (0.3 + 0.05 * ((r * 37) % 6)), 5); g.fillRect(W * 0.54, y, W * (0.28 + 0.05 * ((r * 53) % 6)), 5); y += 13; }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelMat(tex(c), { side: THREE.DoubleSide }));
}
/** a hand sign on a stick or held up: wood-brown board with heavy cream letters ("ALL ABOARD!") and an optional small line under it. Faces +z, centre at the origin. */
export function handSign(text: string, o: { w?: number; h?: number; small?: string; bg?: string; fg?: string } = {}) {
  const w = o.w ?? 0.9, h = o.h ?? 0.5, c = cvs(w * 400, h * 400), g = c.getContext("2d")!, W = c.width, H = c.height;
  g.fillStyle = "#4a3022"; g.fillRect(0, 0, W, H); g.fillStyle = o.bg ?? "#c9985a"; g.fillRect(8, 8, W - 16, H - 16);
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(80,48,20,0.18)"; g.beginPath(); g.moveTo(10, 14 + Math.random() * (H - 28)); g.lineTo(W - 10, 14 + Math.random() * (H - 28)); g.stroke(); }
  g.textAlign = "center"; g.textBaseline = "middle"; const hasSmall = !!o.small, px = fit(g, text, H * (hasSmall ? 0.5 : 0.66), SLAB_FAMILY, W * 0.88), y = H * (hasSmall ? 0.42 : 0.52);
  g.lineWidth = px * 0.07; g.strokeStyle = "#3a2214"; g.lineJoin = "round"; g.strokeText(text, W / 2, y); g.fillStyle = o.fg ?? "#f6ecd0"; g.fillText(text, W / 2, y);
  if (o.small) { const sp = fit(g, o.small, H * 0.12, SERIF_FAMILY, W * 0.8); g.fillStyle = "#3a2214"; g.fillText(o.small, W / 2, H * 0.82); void sp; }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelMat(tex(c), { side: THREE.DoubleSide }));
}
/** a sack of coins: lathe sack, tied neck, a big "$" and a small line ("U.S. GOLD") on the belly. About 0.9 m tall at scale 1. */
export function moneyBag(o: { mark?: string; small?: string; s?: number; col?: string } = {}) {
  const g = new THREE.Group(), s = o.s ?? 1, col = o.col ?? "#c9964f";
  const prof = [[0, 0], [0.34, 0.02], [0.46, 0.18], [0.5, 0.36], [0.4, 0.56], [0.2, 0.7], [0.14, 0.76], [0.2, 0.86], [0.26, 0.96], [0.1, 0.9], [0.0, 0.88]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 16), new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.9 })); tie.rotation.x = Math.PI / 2; tie.position.y = 0.76; g.add(tie);
  const c = cvs(256, 256), x = c.getContext("2d")!; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#3a2410"; x.font = `${200}px ${SLAB_FAMILY}`; x.fillText(o.mark ?? "$", 128, 100);
  if (o.small !== "") { fit(x, o.small ?? "U.S. GOLD", 34, SLAB_FAMILY, 180); x.fillText(o.small ?? "U.S. GOLD", 128, 212); }
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); lab.position.set(0, 0.34, 0.47); g.add(lab);
  g.scale.setScalar(s); return g;
}
/** a tin of oil with a label ("STORM OIL"): red can, gold label, small spout and handle. About 0.5 m tall at scale 1. */
export function tinCan(text = "STORM OIL", s = 1) {
  const g = new THREE.Group(), c = cvs(512, 256), x = c.getContext("2d")!;
  x.fillStyle = "#c8312b"; x.fillRect(0, 0, 512, 256); x.fillStyle = "#e9b83a"; x.fillRect(20, 40, 472, 176); x.strokeStyle = "#7a1c18"; x.lineWidth = 6; x.strokeRect(20, 40, 472, 176);
  x.fillStyle = "#7a1c18"; x.textAlign = "center"; x.textBaseline = "middle"; const words = text.split(" "); const px = fit(x, words.join(" "), 86, SERIF_FAMILY, 420, "700"); x.fillText(words.length > 1 ? words[0] : text, 256, 120 - (words.length > 1 ? 18 : 0)); if (words.length > 1) x.fillText(words.slice(1).join(" "), 256, 178); void px;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.2), [new THREE.MeshStandardMaterial({ color: "#a82822", roughness: 0.5, metalness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#a82822", roughness: 0.5, metalness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#b8332c", roughness: 0.5, metalness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#a82822", roughness: 0.5, metalness: 0.4 }), new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.55, metalness: 0.3 }), new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.55, metalness: 0.3 })]);
  body.position.y = 0.21; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.1, 10), new THREE.MeshStandardMaterial({ color: "#8a8a90", metalness: 0.8, roughness: 0.35 })); spout.position.set(0.1, 0.47, 0); g.add(spout);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 14, Math.PI), new THREE.MeshStandardMaterial({ color: "#8a8a90", metalness: 0.8, roughness: 0.35 })); h.position.set(-0.04, 0.42, 0); g.add(h);
  g.scale.setScalar(s); return g;
}
