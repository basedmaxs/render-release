// v17.2 ROMAN KIT: fixed designs, loose props and effects of the Roman-era cast (ported from the roman-v2 study, rebuilt on the v15 engine).
//
// The characters themselves are ordinary `Outfit`s drawn by `bodyFront` / `bodySide` (toon.ts), so they walk, sit, turn 3/4, gesture and idle like every other cast:
//   style "roman" + hats "galea" (crest colour = hatCol) / "galea_old" / "crown" + armor / cape / toga / apron / fur / skirt / locks / brows / beardScale,
//   held items "spear" / "scepter" / "shield" (gesture "hold" / "reach"), expressions "snore" / "stubborn".
// Two ways to get a cast:
//   makeCast("roman", ["staff", "elder", "boss", "worker", "adult", "kid"], videoSeed(STORY_SLUG))   // wardrobe.ts: seeded colours + heads, every video different
//   ROMAN.legion, ROMAN.veteran, ...                                                              // this file: the fixed designs of the study (same in every video)
// Skin stays white and arms black; legs take the `pants` colour (toon.ts legColor), so the old per-character skin tones of the study are gone.
import { Pen, Outfit, headBlob, galeaDraw, INK } from "./toon";

const rad = (d: number) => (d * Math.PI) / 180;
const base = { style: "roman" as const, pants: "#2a2630", boots: "#5a3b2a" };

/** the nine fixed designs of the roman-v2 study as v15 outfits */
export const ROMAN: Record<"legion" | "veteran" | "king" | "senator" | "civA" | "civB" | "civC" | "workA" | "workB", Outfit> = {
  legion: { ...base, pants: "#7a3a2c", jacket: "#b8322f", cape: "#8f2228", hat: "galea", hatCol: "#d2372f", armor: "legion", skirt: true, boots: "#7a4a2a", headShape: "szSquare", gender: "m" },
  veteran: { ...base, pants: "#5a2e2a", jacket: "#9c4a3c", cape: "#6e3330", hat: "galea_old", armor: "old", skirt: true, beard: "#f4f1ea", brows: "#f4f1ea", build: "stout", headShape: "szOval", gender: "m" },
  king: { ...base, pants: "#4a2a6a", jacket: "#5b2a86", cape: "#b3202c", hat: "crown", locks: "#9a5a2a", beard: "#b4642a", beardScale: 0.62, fur: true, skirt: true, build: "stout", headShape: "szRound", gender: "m" },
  senator: { ...base, pants: "#8a8790", jacket: "#f1ead8", toga: "#6b3c8f", skirt: true, hat: "hair", hair: "#3b2a20", hairCut: "bowl", build: "stout", headShape: "ref", gender: "m" },
  civA: { ...base, jacket: "#4f7fb8", hat: "hair", hair: "#5a3b2a", hairCut: "swept", headShape: "szOval", gender: "m" },
  civB: { ...base, jacket: "#d9a441", dress: "#c25a7a", hat: "hair", hair: "#2b211c", hairCut: "bob", hairTie: "#c25a7a", headShape: "szRound", gender: "f" },
  civC: { ...base, jacket: "#5d8a3a", hat: "hair", hair: "#1e1714", hairCut: "crop", build: "stout", headShape: "szSquare", gender: "m" },
  workA: { ...base, jacket: "#8a5d3b", hat: "cap", cap: "#c2733a", hair: "#3a2a22", apron: "#d8c9a6", headShape: "ref", gender: "m" },
  workB: { ...base, jacket: "#3f6a6f", hat: "cap", cap: "#5b4a8a", hair: "#2b1d18", moustache: "#4a3020", headShape: "szSquare", gender: "m" },
};

/** loose helmet prop card (a galea lifted off the old soldier): dark inside, dented grey bowl, rusty crest */
export const helmetCard = (p: Pen) => {
  const H = headBlob(3, 118, 0, "ref"), u = (2 * H.a) / 100, hc = 560, bandY = hc - H.b * 0.42;
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  galeaDraw(p, H, 300, hc, rad(-120), 5 * u, true);
};

/** cobweb on a spear tip / helmet: seven spokes and four rings (a sleeping guard's gear) */
export const cobweb = (p: Pen, cx: number, cy: number, r: number, u: number) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts: [number, number][] = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

// ---------------- effects (design space 600 x 1000, like the fx* in toon.ts) ----------------
/** ZZZ for the sleeping guard (expression "snore"); t = 0..1 loops */
export const fxZ = (p: Pen, t: number) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p: Pen, col: string) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p: Pen, k: number, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p: Pen) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
/** a plank with a moss patch */
export const fxWood = (p: Pen, _seed = 0) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };
