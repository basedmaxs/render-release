// v16 FIGURE: turns a choreography Pose (action.ts) into the drawing options of one frame, from where the camera is.
//
//   const fg = figure(pose, camPos, t, i, { blink, expr })      ->  { side, mirror, fo, so }
//   side = false: draw bodyFront(p, outfit, fo)   (standing, sitting, walking toward / away, 3/4)
//   side = true:  draw bodySide(p, outfit, so)    (walking or running across the picture; set Place.mirror = fg.mirror)
//
// The view follows the story: a walker is drawn from the side when it crosses the picture, in 3/4 when it comes toward or goes away at an angle,
// frontal only when it walks straight at the lens, from the back when it walks away. A standing / sitting figure turns toward `pose.face`
// (turnToward), toward its walking direction when no face point is set, and faces the lens ONLY for `face: "cam"` (a reaction close-up).
import type { FrontOpts, SideOpts, Expr } from "./toon";
import { withIdle, withIdleSide } from "./idle";
import { turnToward } from "./staging";

/** v19: the real yaw of a figure toward the lens (radians, + = faces screen right, 0 = faces the lens, PI = back), from the ground-plane directions. Quantised for the sprite cache. */
const yawToward = (cam: { x: number; z: number }, from: [number, number], to: [number, number]): number => {
  const cx = cam.x - from[0], cz = cam.z - from[1], dx = to[0] - from[0], dz = to[1] - from[1], cl = Math.hypot(cx, cz) || 1, dl = Math.hypot(dx, dz) || 1;
  const rx = cz / cl, rz = -cx / cl;
  return Math.round(Math.atan2((dx * rx + dz * rz) / dl, (cx * dx + cz * dz) / (cl * dl)) * 16) / 16;
};
/** limb yaw that goes with the drawn view (the torso and head are 2D shapes, so the limbs may turn only as far as the body they hang on) */
const limbYaw = (view: string | undefined, yaw: number): number => view === "back" ? Math.PI : view === "threeQuarter" ? Math.sign(yaw || 1) * Math.min(1.05, Math.max(0.4, Math.abs(yaw))) : Math.max(-0.3, Math.min(0.3, yaw));
import { Pose, RUN_STRIDE } from "./action";

type XZ = { x: number; z: number };
export type Fig = { side: boolean; mirror: boolean; fo: FrontOpts; so: SideOpts };
/** walk view thresholds (cos of the angle between the walk direction and the direction to the camera), starting values: judge them on stills */
export const VIEW_FRONT = 0.82, VIEW_3Q = 0.45, VIEW_BACK = 0.45;

export type FigureOpts = { blink?: number | boolean; /** fallback expression */ expr?: Expr; /** the other listener's side for `listen` */ toward?: -1 | 1; light?: number };

/** one figure on one frame. i = a stable index of the character (idle phase, blink stagger) */
export const figure = (p: Pose, cam: XZ, t: number, i: number, o: FigureOpts = {}): Fig => {
  const expr: Expr = p.expr ?? o.expr ?? "neutral";
  const mouth: Expr = p.talk && (expr === "neutral" || expr === "smile_closed" || expr === "smile" || expr === "stern") ? "grin" : expr;
  const common = { expr: mouth, blink: o.blink ?? false, look: p.look || undefined };
  const cx = cam.x - p.x, cz = cam.z - p.z, cl = Math.hypot(cx, cz) || 1, rx = cz / cl, rz = -cx / cl;
  const head = { pitch: p.pitch || undefined, headTilt: p.headTilt || undefined };
  if (p.mode === "walk" || p.mode === "run") {
    const run = p.mode === "run", c = (cx * p.dir[0] + cz * p.dir[1]) / cl, lat = p.dir[0] * rx + p.dir[1] * rz;
    const mirror = lat < 0, facing: -1 | 1 = mirror ? -1 : 1, fs = Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20;
    const lightKey = o.light !== undefined ? { light: mirror ? Math.PI - o.light : o.light } : {};
    if (c > -VIEW_BACK && c < VIEW_3Q) {   // across the picture: side view, feet glued with stride = foreshortening
      const so: SideOpts = { ...common, ...lightKey, mode: "march", phase: p.phase, stomp: run ? 1.5 : 1, stride: Math.max(0.3, fs * (run ? RUN_STRIDE : 1)), carry: p.carry, armUp: p.armUp || undefined, pitch: head.pitch };
      return { side: true, mirror, fo: { mode: "march" }, so };
    }
    const view = c >= VIEW_FRONT ? "front" : c >= VIEW_3Q ? "threeQuarter" : "back";
    const fo: FrontOpts = { ...common, ...lightKey, ...head, mode: "march", phase: p.phase, lift: run ? 100 : 60, view, ...(view === "threeQuarter" ? { facing } : {}), gesture: p.gesture, gk: p.gesture ? p.gk : undefined, item: p.item,
      ...(p.armUp && !p.gesture ? { wave: p.armUp } : {}), tilt: run ? 5 : 0, reaction: view === "front", rig: true, yaw: limbYaw(view, yawToward(cam, [p.x, p.z], [p.x + p.dir[0], p.z + p.dir[1]])) };
    return { side: false, mirror: false, fo, so: {} };
  }
  // standing / sitting: turn toward what the story looks at
  let view: FrontOpts["view"] = "front", facing: -1 | 0 | 1 = 0, reaction = false;
  if (p.face === "cam") { reaction = true; }
  else {
    const from: [number, number] = [p.x, p.z], to: [number, number] = p.face ? p.face : [p.x + p.dir[0] * 2, p.z + p.dir[1] * 2];
    const tn = turnToward(cam, from, to); view = tn.view; facing = tn.facing;
  }
  const yawT = limbYaw(view, yawToward(cam, [p.x, p.z], p.face && p.face !== "cam" ? p.face : [p.x + p.dir[0] * 2, p.z + p.dir[1] * 2]));
  const fo0: FrontOpts = { ...common, ...head, mode: p.mode === "sit" ? "sit" : "stand", view, ...(view === "front" ? {} : { facing }), reaction, rig: true, yaw: p.face === "cam" ? 0 : yawT, ...(o.light !== undefined ? { light: o.light } : {}),
    gesture: p.gesture, gk: p.gesture ? p.gk : undefined, item: p.item, wave: p.gesture ? undefined : p.wave, prop: p.hammer !== undefined ? ["hammer", p.hammer] as ["hammer", number] : undefined,
    seat: p.mode === "sit" ? p.seat : undefined };
  const fo = withIdle(fo0, t, i, { temper: p.temper, act: p.idle, toward: (facing || 1) as -1 | 1 });
  return { side: false, mirror: false, fo, so: {} };
};
/** side-view idle (a figure that stops in side view is redrawn from the front, so this is only needed for custom stories) */
export const sideIdle = withIdleSide;
