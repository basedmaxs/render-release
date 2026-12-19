// MOVE, LAND, HOLD: the camera of this kit. Each beat names the word it serves; the lens lands LEAD frames before it, then creeps.
//   const keys = landKeys([{ word: 0, s: wide }, { word: 66, s: medium }, { word: 129, s: insert, cut: true }]);   // a shot that starts at frame 300: landKeys(beats, 300)
//   export const camAt = (id, f) => runKeys(keys, f);
import { CamFn, Key, V3, glide, runKeys } from "./camera";

export const LEAD = 10;          // frames between landing and the word (8-15)
export const MOVE = 30;          // default move length; never below 15 (ease-out)
export const CREEP = 0.0015;     // push per frame while holding (0.15 %)
export type Beat = { word: number; s: CamFn; dur?: number; cut?: boolean;
  /** RACK FOCUS: the world point (or a function of the frame) the lens focuses on when this beat lands, e.g. the object the narration names; without it the focus stays on the look point */ focus?: V3 | ((f: number) => V3);
  /** frames the focus takes to arrive (default RACK); it arrives exactly when the lens lands. A `cut` beat switches the focus on the cut. */ rack?: number };
export const RACK = 12;       // frames of a rack focus: 8-16 reads as the eye changing its mind, under 6 as a pop

export const creep = (s: CamFn, f0: number, rate = CREEP): CamFn => (f) => {
  const c = s(f), k = 1 - Math.min(0.12, Math.max(0, f - f0) * rate);
  return { ...c, pos: [0, 1, 2].map((i) => c.look[i] + (c.pos[i] - c.look[i]) * k) as [number, number, number] };
};

/** `from` = the first frame of the shot (default 0): the opening framing is already in place there, and its creep starts there. Beats after the first land LEAD frames before their word. */
export const landKeys = (beats: Beat[], from = 0): Key[] => beats.map((b, i) => {
  const dur = Math.max(15, b.dur ?? MOVE), land = i ? b.word - LEAD : from;
  return { f: Math.max(from, b.cut ? land : land - dur), dur, cut: b.cut, s: creep(b.s, Math.max(from, land)) };
});

/** Rack focus: the focus point of every frame of one shot, from the same beats `landKeys` gets. The focus sits on the look point until a beat names a `focus`; it then
 *  glides there so that it ARRIVES when that beat's lens lands (RACK frames, `Beat.rack`), and glides back to the look point at the next beat that names none.
 *  Returns undefined for frames (and shots) where nothing is racked, so `camAt` stays the plain camera: `const f = FOCUS[id]?.(f); return f ? { ...cam, focus: f } : cam`. */
export const rackFocus = (beats: Beat[], from = 0, keys?: Key[]) => {
  if (!beats.some((b) => b.focus)) return (_f: number): V3 | undefined => undefined;
  const lands = beats.map((b, i) => (i ? b.word - LEAD : from));
  const lookAt = (f: number): V3 => (keys ? runKeys(keys, f).look : [0, 0, 0]);
  const pt = (i: number, f: number): V3 | undefined => { const b = beats[i].focus; return b ? (typeof b === "function" ? b(f) : b) : undefined; };
  const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return (f: number): V3 | undefined => {
    let k = 0; for (let i = 0; i < beats.length; i++) if (f >= lands[i]) k = i;
    const here = pt(k, f), j = k + 1;
    if (j < beats.length) {
      const r = beats[j].cut ? 0 : beats[j].rack ?? RACK, t0 = lands[j] - r;
      if (r > 0 && f >= t0 && (here || pt(j, f))) return lerp3(here ?? lookAt(f), pt(j, f) ?? lookAt(f), glide((f - t0) / r));
    }
    return here;
  };
};
