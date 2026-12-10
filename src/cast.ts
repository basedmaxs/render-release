// Characters of "Bunga Tahi Kotok": the cast table and stage(). The card machinery (canvas pool, lit cards, effect cards, contact blobs, blinks) is engine/cardstage.ts.
// Every figure is a choreography TRACK (choreo.ts); figure() (engine/figure.ts) picks the drawing from the camera: side-view walker, 3/4, back, standing turned toward what it looks at.
import * as THREE from "three";
import { bodyFront, bodySide, withSeat, Outfit } from "./toon";
import { SHOTS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed, Theme } from "./wardrobe";
import { registerStoryDetails } from "./outfits";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot } from "./choreo";
import { pushOf } from "./cardshade";
import { lidAt, fkey, tier, tmp, contact, Place, Stage } from "./cardstage";
export * from "./cardstage";

// Theme "workshop" (work clothes, wardrobe.ts): colours, hair and head shapes are seeded by the project folder name, each character differs from the others.
const SEED = videoSeed(STORY_SLUG);
registerStoryDetails();
const [RAKA0, AYAH0, TETA0, TETB0] = makeCast("workshop", ["teen", "worker", "adult", "adult"], SEED);
// Raka: a teen in a cap; Ayah: the caping (woven field hat) + a towel; Tetangga A: towel round the neck; B plain
const RAKA: Outfit = { ...RAKA0, hat: "cap", cap: "#d9a441" }, AYAH: Outfit = { ...AYAH0, hat: null, details: ["caping", "handuk"] }, TETA: Outfit = { ...TETA0, details: ["handuk"] }, TETB: Outfit = { ...TETB0 };
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts is still the kit's example cast");
for (const [th, o] of [["workshop", RAKA], ["workshop", AYAH], ["workshop", TETA], ["workshop", TETB]] as [Theme, Outfit][]) checkOutfit(th, o).forEach((m) => console.warn(m));
/** name -> outfit + stable index (blink / idle phase) of the cast table */
const WHO: Record<string, { o: Outfit; i: number; seed: number }> = { raka: { o: RAKA, i: 1, seed: 3 }, ayah: { o: AYAH, i: 2, seed: 5 }, teta: { o: TETA, i: 3, seed: 2 }, tetb: { o: TETB, i: 4, seed: 6 } };
const DEF_EXPR: Record<string, "neutral" | "stern" | "dazed"> = { raka: "neutral", ayah: "neutral", teta: "neutral", tetb: "neutral" };
/** seat heights: a seated card's torso bottom sits ~0.28 m above its anchor (sit mode) */
export const SEAT_DY = -0.28;

const personFig = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);   // fo.seat is in world metres
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`farm:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`farm:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};

export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * 30) - s.a;   // choreography frames are shot-local
  const tracks = SCENES[sceneOfShot(s)] ?? [];
  for (const tr of tracks) {
    const key = tr.name.toLowerCase(), w = WHO[key], pose = tr.at(lf);
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: DEF_EXPR[key] });
    out.places.push(personFig(camPos, key, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, pose.scale));   // the pool of shade stays on the ground under a hop
  }
  return out;
};
