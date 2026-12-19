// SKY MIX (v25): the look of the world at a frame as a MIX of two light presets, so the sky (and the exposure, finish, bloom, fog and sun that sit on it) can change while the lens looks up.
// `lightingAt(story, id, f, REAL_PRESET)` is the one function main.js and world.ts call instead of `REAL_PRESET[shot.light]`:
//   - outside a morph window it returns the preset of the shot's light (with the leg's weather: ShotDef.cover, ShotDef.fog), exactly as before
//   - inside the window of a morphing `sky` link (engine/onetake.ts skyAt) it returns the blend of A's look and B's by k = 0..1, and the sun between A's and B's
// Pure numbers: no THREE, so node can run it (tools/selftest.mjs). The discrete things (the environment map, the lamps of a place, the light name) stay those of the shot; the ground is
// not in the picture during the window, so they may change at the swap without anyone seeing it.
import type { LightName } from "./lights";
import type { RealPreset } from "./real";
import type { SkyState } from "./onetake";

export type Lighting = { /** the discrete light of the shot (environment map, lamps) */ light: LightName; /** the numbers to draw with: preset, blended inside a morph window */ P: RealPreset; /** the sun [azimuth, elevation] */ sun: [number, number]; /** 0 outside a morph window, else how far the sky has travelled */ k: number };
type Shotish = { light: LightName; sun: [number, number]; cover?: number; fog?: number };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const isHex = (s: unknown): s is string => typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mixAny = (a: any, b: any, k: number): any => {
  if (a === undefined) return k >= 0.5 ? b : a;
  if (b === undefined) return k < 0.5 ? a : b;
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (isHex(a) && isHex(b)) { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * k)); }
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v) => typeof v === "number") ? a.map((v, i) => v + (b[i] - v) * k) : k < 0.5 ? a : b;
  if (a && b && typeof a === "object" && typeof b === "object") { const o: Record<string, unknown> = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = mixAny(a[key], b[key], k); return o; }
  return k < 0.5 ? a : b;   // a name (the tone map), a flag (room): the nearer end
};

/** blend two presets by k (0 = A, 1 = B). Numbers and #rrggbb colours blend; the volumetric sun fades in or out when only one end has it; a name or a flag takes the nearer end */
export const mixPreset = (A: RealPreset, B: RealPreset, k: number): RealPreset => {
  const P = mixAny({ ...A, vol: undefined }, { ...B, vol: undefined }, k) as RealPreset;
  if (A.vol && B.vol) P.vol = mixAny(A.vol, B.vol, k); else if (A.vol) P.vol = { ...A.vol, gain: A.vol.gain * (1 - k) }; else if (B.vol) P.vol = { ...B.vol, gain: B.vol.gain * k }; else delete P.vol;
  if (P.vol && P.vol.gain < 0.02) delete P.vol;
  return P;
};
/** a preset with the weather of a leg: cloud cover (0.35 overcast .. 0.7 a few clouds) and a multiplier of the fog density */
export const withWeather = (P: RealPreset, cover?: number, fog?: number): RealPreset => (cover === undefined && (fog === undefined || fog === 1) ? P : { ...P, cloud: { ...P.cloud, cover: cover ?? P.cloud.cover }, fogDensity: P.fogDensity * (fog ?? 1) });

/** the look at frame f of shot `id`. `story` = the story.ts exports ({ SHOTS, skyAt? }); `PRESETS` = REAL_PRESET (passed in so this file needs no THREE) */
export const lightingAt = (story: { SHOTS: Shotish[]; skyAt?: (f: number) => SkyState | null }, id: number, f: number, PRESETS: Record<LightName, RealPreset>): Lighting => {
  const s = story.SHOTS[id - 1], sky = story.skyAt ? story.skyAt(f) : null;
  if (!sky) return { light: s.light, P: withWeather(PRESETS[s.light], s.cover, s.fog), sun: s.sun, k: 0 };
  const A = withWeather(PRESETS[sky.a], sky.cover[0], sky.fog[0]), B = withWeather(PRESETS[sky.b], sky.cover[1], sky.fog[1]);
  return { light: s.light, P: mixPreset(A, B, sky.k), sun: sky.sun, k: sky.k };
};
