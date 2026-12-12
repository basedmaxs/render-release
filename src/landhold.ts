// MOVE, LAND, HOLD: the camera of this kit. Each beat names the word it serves; the lens lands LEAD frames before it, then creeps.
//   const keys = landKeys([{ word: 0, s: wide }, { word: 66, s: medium }, { word: 129, s: insert, cut: true }]);   // a shot that starts at frame 300: landKeys(beats, 300)
//   export const camAt = (id, f) => runKeys(keys, f);
import { CamFn, Key } from "./camera";

export const LEAD = 10;          // frames between landing and the word (8-15)
export const MOVE = 30;          // default move length; never below 15 (ease-out)
export const CREEP = 0.0015;     // push per frame while holding (0.15 %)
export type Beat = { word: number; s: CamFn; dur?: number; cut?: boolean };

export const creep = (s: CamFn, f0: number, rate = CREEP): CamFn => (f) => {
  const c = s(f), k = 1 - Math.min(0.12, Math.max(0, f - f0) * rate);
  return { ...c, pos: [0, 1, 2].map((i) => c.look[i] + (c.pos[i] - c.look[i]) * k) as [number, number, number] };
};

/** `from` = the first frame of the shot (default 0): the opening framing is already in place there, and its creep starts there. Beats after the first land LEAD frames before their word. */
export const landKeys = (beats: Beat[], from = 0): Key[] => beats.map((b, i) => {
  const dur = Math.max(15, b.dur ?? MOVE), land = i ? b.word - LEAD : from;
  return { f: Math.max(from, b.cut ? land : land - dur), dur, cut: b.cut, s: creep(b.s, Math.max(from, land)) };
});
