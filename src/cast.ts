// Characters of "aroma-daun-tawon": Dimas (cucu, baru pulang dari kota; theme "street", hoodie) and Kakek (petani tua, caping jerami + janggut putih).
// Every figure is a choreography track (choreo.ts); figure() picks front / 3/4 / back / side-walker from the camera.
import * as THREE from "three";
import { bodyFront, bodySide, withSeat, Outfit, Expr } from "./toon";
import { SHOTS, FPS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe";
import { costume } from "./costumes";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot } from "./choreo";
import { pushOf } from "./cardshade";
import { contact, lidAt, fkey, tier, Place, Stage } from "./cardstage";
export * from "./cardstage";

const SEED = videoSeed(STORY_SLUG);
const [DIMAS0] = makeCast("street", ["adult"], SEED, ["m"]);
const DIMAS: Outfit = { ...DIMAS0 };                                                   // hoodie, city clothes: he has just come home
const KAKEK: Outfit = costume("farmer", { beard: "#e9e9f0", beardScale: 0.7 });          // straw hat, cream shirt, white beard
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("example cast");
checkOutfit("street", DIMAS).forEach((m) => console.warn(m)); checkOutfit("street", KAKEK).forEach((m) => console.warn(m));
const tmp = new THREE.Vector3();
const person = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`aroma:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`aroma:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};
const WHO: Record<string, { o: Outfit; i: number; seed: number }> = { dimas: { o: DIMAS, i: 1, seed: 3 }, kakek: { o: KAKEK, i: 2, seed: 5 } };
const DEF_EXPR: Record<string, Expr> = { dimas: "smile", kakek: "smile" };
export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;
  for (const tr of SCENES[sceneOfShot(s)] ?? []) {
    const w = WHO[tr.name], pose = tr.at(lf);
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: DEF_EXPR[tr.name] });
    out.places.push(person(camPos, tr.name, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, 0.85));
  }
  return out;
};
