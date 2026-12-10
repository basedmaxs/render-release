// Characters of "Benih di Dalam Abu": Ardi (grandson, about 25) and Pak Karto (old neighbour). Cards are yaw-only billboards shaded by cardShade().
// Every figure is a choreography TRACK (choreo.ts): where it is, which way it walks, what its arms do on THIS frame; figure() picks the drawing from the camera.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, withSeat, Outfit, Expr } from "./toon";
import { FPS, SHOTS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot } from "./choreo";
import { pushOf } from "./cardshade";
import { Place, Stage, contact, lidAt, tier, fkey, tmp } from "./cardstage";
export * from "./cardstage";

const SEED = videoSeed(STORY_SLUG);
// theme "home" (wardrobe.ts): Ardi = adult, Pak Karto = elder. Details that come from the story: Karto wears round glasses.
const [ARDI0, KARTO0] = makeCast("home", ["adult", "elder"], SEED);
const ARDI: Outfit = { ...ARDI0, jacket: "#6f7d8a", pants: "#6a4a30", hair: "#1f1a16" }, KARTO: Outfit = { ...KARTO0, jacket: "#4b6a4a", pants: "#4a3a2a", glasses: "#3a2a1c" };
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts is still an example cast");
for (const o of [ARDI, KARTO]) checkOutfit("home", o).forEach((m) => console.warn(m));
const WHO: Record<string, { o: Outfit; i: number; seed: number }> = { ardi: { o: ARDI, i: 1, seed: 3 }, karto: { o: KARTO, i: 2, seed: 5 } };
const DEF_EXPR: Record<string, Expr> = { ardi: "neutral", karto: "smile" };

const personFig = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat({ rig: true, ...fg.fo }, scale);
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`kitchen:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`kitchen:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p: Pen) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};

export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;   // choreography frames are shot-local
  const tracks = SCENES[sceneOfShot(s)] ?? [];
  for (const tr of tracks) {
    const w = WHO[tr.name], pose = tr.at(lf);
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: DEF_EXPR[tr.name] });
    out.places.push(personFig(camPos, tr.name, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, 0.8 * pose.scale / 0.8));
  }
  return out;
};
