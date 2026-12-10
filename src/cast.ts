// Characters of "Rumah panggung dan batu umpak": Damar (young building engineer: hard hat, round glasses, white shirt and orange vest, a paper in his hand)
// and Kakek (the grandfather: peci, white beard, brown shirt, sarong, a pipe). Every figure is a choreography TRACK (choreo.ts); figure() picks the drawing from the camera.
import * as THREE from "three";
import { bodyFront, bodySide, withSeat, Outfit, Expr } from "./toon";
import { SHOTS, FPS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe";
import { costume } from "./costumes";
import { registerStoryDetails } from "./outfits";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot, ELEV } from "./choreo";
import { pushOf } from "./cardshade";
import { Place, FxPlace, Stage, tier, lidAt, fkey, tmp, contact } from "./cardstage";
export * from "./cardstage";

registerStoryDetails();
const SEED = videoSeed(STORY_SLUG);
const [ELDER0] = makeCast("home", ["elder"], SEED);
const DAMAR: Outfit = costume("builder", { glasses: "#1d1d22", jacket: "#f3f0e6", bib: "#f08a2c" });
const KAKEK: Outfit = { ...ELDER0, jacket: "#7b5a3c", pants: "#5b3a2a", boots: "#3a2a22", beard: "#efece4", brows: "#efece4", beardScale: 0.62, hat: "hair", hair: "#efece4", details: ["peci"] };
/** this cast is written for THIS story (work/PLAN.md); the kit's example cast is gone */
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("example cast");
checkOutfit("home", KAKEK).forEach((m) => console.warn(m));
const WHO: Record<string, { o: Outfit; i: number; seed: number }> = { damar: { o: DAMAR, i: 1, seed: 3 }, kakek: { o: KAKEK, i: 2, seed: 5 } };
const DEF_EXPR: Record<string, Expr> = { damar: "smile", kakek: "smile_closed" };

const person = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`kampung:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`kampung:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};
export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;   // choreography frames are shot-local
  for (const tr of SCENES[sceneOfShot(s)] ?? []) {
    const w = WHO[tr.name], pose = tr.at(lf), base = ELEV[id]?.[tr.name] ?? 0;
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: DEF_EXPR[tr.name] });
    out.places.push(person(camPos, tr.name, w.o, fg, pose.x, base + pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, base, pose.z, (0.8 * pose.scale) / 0.8));
  }
  return out;
};
void ({} as FxPlace);
