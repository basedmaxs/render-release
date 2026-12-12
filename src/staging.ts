// Staging helpers: characters turn toward what the story is about and DO something, instead of standing and facing the lens.
//
//   turnToward(camPos, [x, z], [tx, tz])  -> { view, facing }   the card view that makes the figure at (x, z) face the point (tx, tz) as seen from camPos
//   warnStaging(key, fo)                  -> console warning once per figure that stands or sits facing the lens with nothing to do
//
// Cards are billboards, so "turning" is a choice of drawing: `threeQuarter` + `facing` (-1 screen left, 1 screen right) or `back`.
// Use `front` only for a deliberate reaction close-up (`reaction: true`).
import { FrontOpts, View } from "./toon";

export type Turn = { view: View; facing: -1 | 1 };

/** camera position as a plain {x, z} pair or a THREE.Vector3; only the ground-plane position is used */
type XZ = { x: number; z: number };

/** Which view makes the figure at `from` look at `to`, seen from the camera at `cam`?
 *  ang = angle between the direction it looks (from -> to) and the direction to the camera, on the ground plane:
 *    ang < `front` (22 deg)            looking at the lens          -> `front` (a reaction close-up)
 *    front .. `back` (115 deg)         turned to a side             -> `threeQuarter`, `facing` = the screen side it looks toward
 *    ang > `back`                      looking away from the lens   -> `back` (hair, no face) ONLY with `allowBack: true`; default = stay `threeQuarter` so the face is still drawn
 *  Because the camera position is an input, the view follows a moving camera (orbit, crane, track): pass the camera of EACH frame, or the
 *  camera of the key's end frame (`camKeyEnd`) to hold one view per key. Views change at the thresholds (a pop): keep orbits off the
 *  thresholds for a figure that matters, or hold the view per key. With the default `allowBack: false` the face is always drawn (the flat
 *  cartoon look), so when the camera passes behind the figure the `facing` side flips in one frame: hold the view per key there. */
export const turnToward = (cam: XZ, from: [number, number], to: [number, number], o: { front?: number; back?: number; allowBack?: boolean } = {}): Turn => {
  const cx = cam.x - from[0], cz = cam.z - from[1], dx = to[0] - from[0], dz = to[1] - from[1];
  const cl = Math.hypot(cx, cz) || 1, dl = Math.hypot(dx, dz) || 1;
  const ang = (Math.acos(Math.max(-1, Math.min(1, (cx * dx + cz * dz) / (cl * dl)))) * 180) / Math.PI;
  const rx = cz / cl, rz = -cx / cl; // camera right on the ground plane (y up, camera looks along (-cx, -cz))
  const facing: -1 | 1 = dx * rx + dz * rz < 0 ? -1 : 1;
  if (ang < (o.front ?? 22)) return { view: "front", facing };
  if (ang > (o.back ?? 115) && o.allowBack) return { view: "back", facing };
  return { view: "threeQuarter", facing };
};

const warned = new Set<string>();
/** call from person(): a stand / sit card that faces the lens, has no gesture, prop, wave or listen / wait act and is not marked
 *  `reaction: true` is reported once. "Stands there" is not an action (docs/outline.md section 4). */
export const warnStaging = (key: string, fo: FrontOpts) => {
  if (warned.has(key)) return;
  const idle = fo.mode === "stand" || fo.mode === "sit";
  const front = !fo.view || fo.view === "front";
  const busy = !!(fo.gesture || fo.prop || fo.wave !== undefined || fo.act === "listen" || fo.act === "wait" || fo.act === "laugh" || fo.act === "think");
  if (idle && front && !busy && !fo.reaction) {
    warned.add(key);
    console.warn(`staging: "${key}" stands facing the lens and does nothing. Give it a gesture (point / reach / hold / type / cross / handsUp / shrug), a turn (view "threeQuarter" + facing, or turnToward()), or reaction: true for a deliberate close-up.`);
  }
};
