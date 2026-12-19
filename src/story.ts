// Story layer of "Budi dan Pandai Besi" (SEMI ONE TAKE, v25): nine legs in seven places, one continuous take. Voice: 57.4 s = 1724 frames (work/words.json from Whisper).
//   leg  place    frames        voice
//   1    bengkel    0-95        Budi frowns at the old smith hammering
//   2    lahan     95-190       he ordered a costly parang to clear heavy land
//   3    tungku   190-330       the blade glows red in the furnace; Mbah Karno draws it out
//   4    pisang   330-500       he drives it into a banana trunk; Budi feels cheated
//   5    bak      500-700       what Budi thinks: hot iron belongs in cold water, not in a soft tree
//   6    pisang   700-830       Budi nearly cancels; Mbah pulls the blade out
//   7    bambu    830-1018      one swing through old bamboo, not a chip
//   8    bilah   1018-1565      the macro stage: water quench cracks the steel; banana sap cools it under control
//   9    bengkel 1565-1724      the edge is hard, the back is tough: the last blow of the hammer lands on the last word
// Links (hidden by the camera): sky, whip, trigger, sky, whip, trigger, sky (morph day -> night), whip.
import { LightName } from "./lights";
import { Beat } from "./landhold";
import { Leg, buildTake } from "./onetake";
import { actBeats, mergeBeats, figure, follow, front } from "./followcam";
import { BENGKEL1, LAHAN, TUNGKU, PISANG1, BAK, PISANG2, BAMBU, BENGKEL2 } from "./choreo";
export type V3 = [number, number, number];
export const FPS = 30;
export const FLASH_AT = 100000;   // no white flash

/** scene = the key of the choreography (choreo.ts); sun = world [azimuth, elevation] in degrees; at = the island of the place (the camera and the cards are offset by it) */
export type ShotDef = { id: number; a: number; b: number; light: LightName; sun: [number, number]; scene: string; place: string; dof?: number; set: string; at: V3;
  cover?: number; fog?: number; approach?: string; jump?: string; axis?: string; via?: import("./transitions").Via; job?: string; hand?: number | false; seed?: number; hand0?: number };
const S = (i: number): V3 => [i * 5000, 0, 0];
const view = (pos: V3, look: V3, fov: number) => () => ({ pos, look, fov });
const who = (list: typeof BENGKEL1, id: string) => list.find((c) => c.id === id)!;

// the macro stage (place "bilah"): water tank with the blade at x = -1.8, banana trunk with the blade at x = +1.8 (world.ts builds both)
export const MACRO = { A: [-1.8, 0, -3] as V3, B: [1.8, 0, -3] as V3 };

export const LEGS: Leg[] = [
  { place: "bengkel", scene: "bengkel1", at: S(0), light: "day", sun: [35, 50], frames: 95, link: { kind: "sky" }, job: "ESTABLISH", approach: "Budi walks toward the lens",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([0.9, 1.7, 4.6], [0.9, 1.0, -3.2], 54) }],                                             // the opening wide: Mbah hammers, Budi walks in
      [{ word: a + 66, s: front(figure(who(BENGKEL1, "budi"), a), { dist: 2.7, h: 1.5, fov: 38, lookH: 1.45 }), dur: 26 }],   // Budi frowns at the old smith
    ) },
  { place: "lahan", scene: "lahan", at: S(1), light: "day", sun: [35, 50], frames: 95, link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([2.6, 2.0, 4.6], [0, 1.0, -3.0], 50) }],
      actBeats(a, LAHAN, { dur: 30, after: 36 }),
    ) },
  { place: "tungku", scene: "tungku", at: S(2), light: "indoor", sun: [60, 22], frames: 140, link: { kind: "trigger", color: "#8a5f3a" }, job: "INSERT",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([0.9, 1.3, 0.6], [0, 1.0, -2.6], 38) }],                                               // the blade glowing in the coals
      [{ word: a + 62, s: view([0.7, 1.5, 1.5], [0.1, 1.2, -1.8], 40), dur: 30 }],                               // behind Mbah: his back against the glow
      [{ word: a + 100, s: follow(figure(who(TUNGKU, "mbah"), a), { rel: 35, dist: 3.2, h: 1.5, fov: 40, lookH: 1.25 }), dur: 24 }],
    ) },
  { place: "pisang", scene: "pisang1", at: S(3), light: "day", sun: [35, 50], frames: 170, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-4.0, 1.7, 2.0], [-1.5, 1.1, -3.0], 48) }],
      actBeats(a, PISANG1, { only: ["mbah"], dur: 26, after: 12, frames: { mbah: { hammer: { lead: 0.5, dist: 4.6, fov: 46 } } } }),
      [{ word: a + 112, s: front(figure(who(PISANG1, "budi"), a), { dist: 2.6, h: 1.55, fov: 38, lookH: 1.5 }), cut: true }],   // Budi: "tertipu" (a cut on his armsUp)
    ) },
  { place: "bak", scene: "bak", at: S(4), light: "day", sun: [35, 50], frames: 200, link: { kind: "whip" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-0.2, 1.5, 2.6], [-0.3, 1.0, -2.8], 50) }],
      [{ word: a + 46, s: view([-0.9, 1.4, 0.7], [-1.0, 1.15, -2.65], 38), dur: 30 }],                           // Budi's profile at the trough (the lens stays in front of the wall)
      [{ word: a + 116, s: view([-0.5, 1.5, 0.0], [-1.3, 1.45, -2.65], 34), dur: 28 }],                            // his face: "seperti mainan"
    ) },
  { place: "pisang", scene: "pisang2", at: S(3), light: "day", sun: [35, 50], frames: 130, link: { kind: "trigger", color: "#7d9a3a" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: follow(figure(who(PISANG2, "budi"), a), { rel: 45, dist: 2.8, h: 1.5, fov: 38, lookH: 1.45 }) }],
      [{ word: a + 70, s: view([-1.3, 1.4, -1.2], [-0.2, 1.15, -3.2], 32), dur: 26 }],                          // the blade in the trunk
      [{ word: a + 98, s: view([-2.6, 1.5, 0.8], [-1.5, 1.2, -3.0], 42), dur: 22 }],                            // Mbah draws the blade out and walks off to the left
    ) },
  { place: "bambu", scene: "bambu", at: S(5), light: "day", sun: [35, 50], frames: 188, link: { kind: "sky" }, job: "ACTION",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-3.2, 1.6, 1.8], [-0.8, 1.2, -3.0], 46) }],
      actBeats(a, BAMBU, { only: ["mbah"], dur: 24, after: 14, frames: { mbah: { hammer: { lead: 0.5, dist: 4.6, fov: 46 } } } }),
      [{ word: a + 98, s: follow(figure(who(BAMBU, "mbah"), a), { rel: 50, dist: 1.6, h: 1.3, fov: 32, lookH: 1.2 }), dur: 26 }],   // the edge: not one chip
      [{ word: a + 146, s: follow(figure(who(BAMBU, "budi"), a), { rel: 30, dist: 2.6, h: 1.5, fov: 38, lookH: 1.45 }), dur: 26 }],
    ) },
  { place: "bilah", scene: "bilah", at: S(6), light: "night", sun: [200, 30], frames: 547, link: { kind: "whip" }, job: "MECHANISM",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([-1.5, 1.7, 2.4], [-1.8, 1.5, -3.0], 40) }],                                           // "Ternyata": the hot blade over the water
      [{ word: a + 27, s: view([-1.2, 1.3, 0.2], [-1.8, 1.2, -3.0], 34), dur: 22 }],                              // "mencelup": the dunk
      [{ word: a + 70, s: view([-1.0, 1.6, 0.8], [-1.8, 1.7, -3.0], 38), dur: 28 }],                              // steam, "air dingin"
      [{ word: a + 132, s: view([-2.4, 1.7, 0.3], [-1.8, 1.8, -3.0], 32), dur: 30 }],                             // "terlalu mendadak"
      [{ word: a + 212, s: view([-1.9, 2.0, -0.1], [-1.8, 1.95, -3.0], 26), dur: 26 }],                           // "retakan halus": close on the cracks
      [{ word: a + 276, s: view([-1.85, 1.98, -1.2], [-1.8, 1.95, -3.0], 22), dur: 30 }],                         // "di dalam logam"
      [{ word: a + 306, s: view([-1.0, 1.9, 0.8], [-1.8, 1.7, -3.0], 34), dur: 24 }],                             // "mudah patah": the break
      [{ word: a + 366, s: view([1.3, 1.4, 1.2], [1.3, 1.1, -3.0], 36), cut: true }],                             // "Sebaliknya": the banana trunk
      [{ word: a + 408, s: view([1.5, 1.2, -0.4], [1.6, 1.1, -3.0], 30), dur: 28 }],                              // sap and wet fibre
      [{ word: a + 460, s: view([1.1, 1.25, 0.4], [1.2, 1.1, -3.0], 34), dur: 36 }],                              // "mendinginkan baja"
      [{ word: a + 500, s: view([1.25, 1.3, 1.4], [1.25, 1.1, -3.0], 38), dur: 30 }],                             // "terkendali": the whole blade
    ) },
  { place: "bengkel", scene: "bengkel2", at: S(0), light: "day", sun: [35, 50], frames: 159, job: "PAYOFF",
    beats: (a): Beat[] => mergeBeats(
      [{ word: a, s: view([1.0, 1.6, 3.6], [0.7, 1.1, -3.0], 46) }],                                            // "tajamnya mengeras": Mbah, Budi and the blade on the anvil
      actBeats(a, BENGKEL2, { only: ["mbah"], dur: 24, after: 52, frames: { mbah: { hammer: { lead: 0.4, dist: 4.2, fov: 44 } } } }),                                              // the profile of the hammer: the last blow lands on the last word
    ) },
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS as ShotDef[];
export const TOTAL = 1724;   // = the sum of the leg frames and the voice (57.42 s); audio/timeline.py reads this number
export const MODES = [...TAKE.MODES];          // the whip blur
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;        // always ONE layer: the swaps are hidden, nothing is cross-faded
export const skyAt = TAKE.skyAt;               // the animated sky of the morphing sky link (day -> night)
export const shotAt = (f: number) => SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
