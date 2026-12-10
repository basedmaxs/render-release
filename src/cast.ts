// Characters of "Bisul Akar Kedelai": Bu Sari (smallholder farmer, caping + batik selendang) and the penyuluh pertanian (khaki field uniform, ID badge).
// The card machinery (canvas pool, lit cards, effect cards, blinks) is engine/cardstage.ts; the figure drawing for each frame comes from figure() (engine/figure.ts)
// out of the choreography tracks of choreo.ts, so the view (front / 3/4 / side / back) follows the camera.
import * as THREE from "three";
import { bodyFront, bodySide, withSeat, Outfit, Expr } from "./toon";
import { SHOTS, FLOOR_Y } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot } from "./choreo";
import { pushOf } from "./cardshade";
import { registerStoryDetails } from "./outfits";
import { tier, lidAt, fkey, tmp, contact, Stage, Place } from "./cardstage";
export * from "./cardstage";

registerStoryDetails();
const SEED = videoSeed(STORY_SLUG);
// Cast table (work/PLAN.md): the seed fixes hair / head shapes, the story fixes the clothes.
const [SARI0, PET0] = makeCast("home", ["adult", "adult"], SEED, ["f", "m"]);
const SARI: Outfit = { ...SARI0, jacket: "#d9603a", pants: "#5a4a3a", boots: "#3f6f4a", details: ["caping", "selendang"] };
const PET: Outfit = { ...PET0, jacket: "#b8a373", pants: "#5e5030", boots: "#3a2a22", hat: "peaked", cap: "#b8a373", hatCol: "#6b5a3a", details: ["badge"] };
/** the cast above is written for this story (kept as a flag because build.mjs / render.mjs check it) */
export const EXAMPLE_CAST = false;
for (const o of [SARI, PET]) checkOutfit("home", o).forEach((m) => console.warn(m));

const WHO: Record<string, { o: Outfit; i: number; seed: number }> = { sari: { o: SARI, i: 1, seed: 3 }, pet: { o: PET, i: 2, seed: 5 } };
const DEF_EXPR: Record<string, Expr> = { sari: "nervous", pet: "neutral" };

/** one figure card: `fg` from figure() = front / 3/4 / back card, or the side-view walker (Place.mirror) */
const figurePlace = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);   // fo.seat is in world metres
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`akar:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`akar:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};

export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * 30) - s.a;   // choreography frames are shot-local
  for (const tr of SCENES[sceneOfShot(s)] ?? []) {
    const w = WHO[tr.name], pose = tr.at(lf), fy = FLOOR_Y(pose.z);
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: DEF_EXPR[tr.name] });
    out.places.push(figurePlace(camPos, tr.name, w.o, fg, pose.x, pose.y + fy, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, fy, pose.z, pose.scale));
  }
  return out;
};
