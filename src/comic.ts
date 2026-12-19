// Embedded fonts for the IN-WORLD labels (engine/labels.ts: signs, banners, painted words, price tags).
// Poppins ExtraBold (`TAG_FAMILY`, the "sign" font) and Bangers (`COMIC_FAMILY`, the "poster" font); SIL OFL, base64 woff2 in comicfont.ts, so no font file is needed at render time.
// (The old comic-style LABEL tag and HUD that lived here were removed in v18.7: words are in the world now, there is no overlay.)
// main.js awaits loadComicFont() before the first frame. If the browser refuses the fonts the labels fall back to Archivo Black / Impact.
import { BANGERS_WOFF2_B64, POPPINS800_WOFF2_B64 } from "./comicfont";
import { SLAB_WOFF2_B64, SERIF_WOFF2_B64 } from "./slabfont";

export const COMIC_FAMILY = '"KitBangers", "Archivo Black", Impact, "Arial Black", sans-serif';
export const comicFont = (px: number) => `${Math.round(px)}px ${COMIC_FAMILY}`;
let FONT_OK = false;
export const comicFontReady = () => FONT_OK;
/** register the embedded Bangers + Poppins fonts (idempotent). Resolves false (and the labels fall back to Archivo Black / Impact) if the browser refuses them. */
export const loadComicFont = async (): Promise<boolean> => {
  if (FONT_OK) return true;
  try {
    for (const [name, b64] of [["KitBangers", BANGERS_WOFF2_B64], ["KitPoppins", POPPINS800_WOFF2_B64], ["KitSlab", SLAB_WOFF2_B64], ["KitSerif", SERIF_WOFF2_B64]]) {
      const ff = new FontFace(name, `url(data:font/woff2;base64,${b64})`, name === "KitPoppins" ? { weight: "800" } : name === "KitSerif" ? { weight: "700" } : undefined);
      await ff.load(); (document as any).fonts.add(ff);
    }
    FONT_OK = true;
  } catch (e) { console.warn("world labels: the embedded fonts did not load, falling back to Archivo Black / Impact", e); }
  return FONT_OK;
};

export const TAG_FAMILY = '"KitPoppins", "Archivo Black", "Arial Black", Arial, sans-serif';
export const tagFont = (px: number) => `800 ${Math.round(px)}px ${TAG_FAMILY}`;

/** v22.1: heavy slab (banners, headlines, hall names) and bold serif (newspaper mastheads, small print) */
export const SLAB_FAMILY = '"KitSlab", "Archivo Black", Impact, "Arial Black", sans-serif';
export const SERIF_FAMILY = '"KitSerif", Georgia, "Times New Roman", serif';
