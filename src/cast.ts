// Tokoh "Kutukan Beringin Pak Darso": tabel tokoh (work/PLAN.md), pakaian dari cerita (docs/outfit-design.md) dan stage().
// Kartu = billboard yaw-only; tiap tokoh adalah TRACK koreografi (choreo.ts); figure() memilih gambar dari posisi kamera.
import * as THREE from "three";
import { bodyFront, bodySide, Outfit, Expr } from "./toon";
import { FPS, SHOTS } from "./story";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe";
import { costume } from "./costumes";
import { STORY_SLUG } from "./slug";
import { warnIfFrozen } from "./idle";
import { warnStaging } from "./staging";
import { figure, Fig } from "./figure";
import { SCENES, sceneOfShot } from "./choreo";
import { pushOf } from "./cardshade";
import { withSeat } from "./toon";
import { Place, FxPlace, Stage, lidAt, contact, tier, fkey, tmp } from "./cardstage";
import { groundY } from "./geo";

const SEED = videoSeed(STORY_SLUG);
// Pak Darso: sesepuh desa. Topi anyaman (caping/topi jerami), kemeja krem lusuh + celana kain cokelat, kumis putih. Pakaian lusuh bersih, bukan kostum.
const DARSO: Outfit = costume("farmer", { jacket: "#cdb68c", bib: "#6b4f3a", pants: "#5d4a3a", boots: "#4a3626", cap: "#d9bd78", moustache: "#c9ccd4", skin: undefined, gender: "m" });
// Mandor: rompi proyek oranye + helm kuning, kumis hitam.
const MANDOR: Outfit = costume("builder", { jacket: "#e7e9ec", bib: "#f08a2c", pants: "#3f4a5a", cap: "#f2c230", moustache: "#2e2420", gender: "m" });
// Pekerja 1: kaus biru + helm putih. Pekerja 2: rompi hijau + helm merah.
const P1: Outfit = costume("builder", { jacket: "#3f7fcf", bib: "#2a2f3a", pants: "#2f3948", cap: "#f4f4f6", moustache: undefined, gender: "m" });
const P2: Outfit = costume("builder", { jacket: "#d9dde2", bib: "#3aa65a", pants: "#4b4338", cap: "#e2453c", moustache: undefined, gender: "m" });
const [DIMAS0, WATI0] = makeCast("street", ["kid", "adult"], SEED, [undefined, "f"]);
const WATI: Outfit = { ...WATI0, jacket: "#b8505a" };      // ibu: kebaya sederhana warna bata
const DIMAS: Outfit = { ...DIMAS0, jacket: "#f08a2c" };     // anak: kaus oranye
/** daftar tokoh dipakai build.mjs: set false setelah pakaian ditulis untuk CERITA ini */
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts masih contoh");
for (const o of [DARSO, MANDOR, P1, P2, WATI, DIMAS]) checkOutfit("street", o).forEach((m) => console.warn(m));
const WHO: Record<string, { o: Outfit; i: number; seed: number; expr: Expr }> = {
  darso: { o: DARSO, i: 1, seed: 3, expr: "stern" }, mandor: { o: MANDOR, i: 2, seed: 5, expr: "smug" }, p1: { o: P1, i: 3, seed: 2, expr: "laugh" },
  p2: { o: P2, i: 4, seed: 6, expr: "smug" }, wati: { o: WATI, i: 5, seed: 4, expr: "neutral" }, dimas: { o: DIMAS, i: 6, seed: 7, expr: "grin" },
};
const person = (cam: THREE.Vector3, key: string, o: Outfit, fg: Fig, x: number, y: number, z: number, seed: number, scale = 1): Place => {
  const fo = withSeat(fg.fo, scale);
  const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
  if (!fg.side) { warnIfFrozen(`kutukan:${key}`, fo.mode, fo.idle, fo.still); warnStaging(`kutukan:${key}`, fo); }
  const so = { ...fg.so, seed };
  return { key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`, x, y, z, scale, mirror: fg.side && fg.mirror, push: pushOf(fg.side ? "march" : fo.mode, scale),
    draw: (p) => (fg.side ? bodySide(p, o, so) : bodyFront(p, o, { ...fo, seed })), size: [w, h, k] };
};
export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;
  const tracks = SCENES[sceneOfShot(s)] ?? [];
  for (const tr of tracks) {
    const w = WHO[tr.name], pose = tr.at(lf), gy = groundY(pose.x, pose.z);
    const fg = figure(pose, camPos, t, w.i, { blink: lidAt(t, w.i), expr: w.expr });
    out.places.push(person(camPos, tr.name, w.o, fg, pose.x, gy + pose.y, pose.z, w.seed, pose.scale));
    if (pose.mode !== "sit") out.fx.push(contact(pose.x, gy, pose.z, (0.8 * pose.scale) / 0.8));
  }
  return out;
};
