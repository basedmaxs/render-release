import { BANGERS_WOFF2_B64, POPPINS800_WOFF2_B64 } from "./comicfont.js";
import { SLAB_WOFF2_B64, SERIF_WOFF2_B64 } from "./slabfont.js";
export const COMIC_FAMILY = '"KitBangers", "Archivo Black", Impact, "Arial Black", sans-serif';
export const comicFont = (px)=>`${Math.round(px)}px ${COMIC_FAMILY}`;
let FONT_OK = false;
export const comicFontReady = ()=>FONT_OK;
export const loadComicFont = async ()=>{
    if (FONT_OK) return true;
    try {
        for (const [name, b64] of [
            [
                "KitBangers",
                BANGERS_WOFF2_B64
            ],
            [
                "KitPoppins",
                POPPINS800_WOFF2_B64
            ],
            [
                "KitSlab",
                SLAB_WOFF2_B64
            ],
            [
                "KitSerif",
                SERIF_WOFF2_B64
            ]
        ]){
            const ff = new FontFace(name, `url(data:font/woff2;base64,${b64})`, name === "KitPoppins" ? {
                weight: "800"
            } : name === "KitSerif" ? {
                weight: "700"
            } : undefined);
            await ff.load();
            document.fonts.add(ff);
        }
        FONT_OK = true;
    } catch (e) {
        console.warn("world labels: the embedded fonts did not load, falling back to Archivo Black / Impact", e);
    }
    return FONT_OK;
};
export const TAG_FAMILY = '"KitPoppins", "Archivo Black", "Arial Black", Arial, sans-serif';
export const tagFont = (px)=>`800 ${Math.round(px)}px ${TAG_FAMILY}`;
export const SLAB_FAMILY = '"KitSlab", "Archivo Black", Impact, "Arial Black", sans-serif';
export const SERIF_FAMILY = '"KitSerif", Georgia, "Times New Roman", serif';
