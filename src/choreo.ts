// CHOREOGRAPHY of "Setiap Pukul Tiga Pagi": what Ilham, his father and the grown Ilham DO in every leg (character.ts CharSpec, docs/staging.md).
// Frames are LEG-LOCAL (0 = first frame of the leg); positions are ground metres in the place's OWN coordinates (cast.ts adds the island).
// The voice is a narrator: nobody talks (no `talk` windows), so the camera is free to follow the action.
// Leg starts (absolute frames): kamar 0, teras 199, jalan 300, dapur 411, kuliah 698, kebun1 876, kebun2 1375. Word frames: work/words.json.
import * as THREE from "three";
import { beat } from "./timeline";
import type { CharSpec, Held } from "./character";
import { ILHAM, AYAH, DEWASA } from "./outfits";

const mat = (c: string, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
const cast = <T extends THREE.Object3D>(o: T): T => { o.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); return o; };

/** the tapper's knife: a short wooden handle and a curved steel blade, held out in front of the body (for `hammer`: raise, then a stroke) */
export const pisau = (): Held => ({ id: "pisau", side: 1, body: true, offset: [0, 0, 0], rotation: [-0.1, 0, 0], make: () => cast((() => {
  const g = new THREE.Group(), handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 10), mat("#6b4a2e")), blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.012), mat("#b9c2cc", 0.3, 0.8));
  handle.position.y = 0.02; blade.position.set(0, 0.28, 0.02); blade.rotation.x = -0.35; g.add(handle, blade); return g;
})()) });
/** a white enamel bucket of latex, held in front of the belly (for `carry`) */
export const ember = (): Held => ({ id: "ember", side: 1, body: true, offset: [0, 0, 0.12], rotation: [0, 0, 0], make: () => cast((() => {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.28, 16), mat("#e9e6de", 0.5)), milk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), mat("#fffaf0", 0.4));
  milk.position.y = 0.1; g.add(b, milk); return g;
})()) });

// ---------------------------------------------------------------- kamar (abs 0-199): Ilham stands sleepily by his bed, hears the front door, goes to the window
export const KAMAR: CharSpec[] = [
  { id: "ilham", ...ILHAM, position: [-0.7, 0, -2.0], facing: 0.5, startFace: "sleepy", look: [3.2, 0.9], turn: 1.3,
    walk: { from: [-0.7, -2.0], to: [2.3, 0.9], start: 24, end: 192 },
    poses: [{ at: 36, value: "think" }, { at: 110, value: "cower" }, { at: 160, value: "idle" }],
    faces: [{ word: 60, face: "sleepy" }, { word: 113, face: "confused" }, { word: 135, face: "scared" }, { word: 172, face: "determined" }] },
];

// ---------------------------------------------------------------- teras (abs 199-300): the father at the door switches on his headlamp, steps out
export const TERAS: CharSpec[] = [
  { id: "ayah", ...AYAH, position: [0, 0, -2.2], facing: 0.15, startFace: "determined",
    walk: { from: [0, -2.2], to: [0.9, -0.2], start: 62, end: 101 }, hold: [pisau()],
    poses: [{ at: 37, value: "think" }, { at: 60, value: "idle" }], faces: [{ word: 41, face: "determined" }, { word: 70, face: "determined" }] },
];

// ---------------------------------------------------------------- jalan (abs 300-411): he walks alone into the fog, seen from behind
export const JALAN: CharSpec[] = [
  { id: "ayah", ...AYAH, position: [0, 0, 2.0], facing: Math.PI, startFace: "determined", walk: { from: [0, 2.0], to: [0, -2.6], start: 0, end: 111 }, hold: [pisau()],
    poses: [{ at: 40, value: "idle" }, { at: 90, value: "lookUp" }], faces: [{ word: 30, face: "determined" }, { word: 80, face: "thinking" }] },
];

// ---------------------------------------------------------------- dapur (abs 411-698): Ilham fumes at the table; his tired father comes in with the bucket
export const DAPUR: CharSpec[] = [
  { id: "ilham", ...ILHAM, position: [-1.5, 0, -0.5], look: [1.0, 0.2], turn: 1.1, startFace: "angry",
    poses: [{ at: 40, value: "handsOnHips" }, { at: 82, value: "shrug" }, { at: 184, value: "point" }, { at: 244, value: "pointUp" }],
    faces: [{ word: 55, face: "angry" }, { word: 86, face: "confused" }, { word: 136, face: "annoyed" }, { word: 248, face: "sad" }] },
  { id: "ayah", ...AYAH, position: [3.2, 0, 0.2], facing: -1.4, startFace: "sleepy", hold: [ember()],
    walk: { from: [3.2, 0.2], to: [0.4, 0.2], start: 110, end: 170 }, acts: [{ kind: "carry", from: 110, to: 175 }],
    faces: [{ word: 136, face: "sleepy" }, { word: 172, face: "sleepy" }] },
];

// ---------------------------------------------------------------- kuliah (abs 698-876): the grown Ilham at the board understands; turns to the dark window
export const KULIAH: CharSpec[] = [
  { id: "dewasa", ...DEWASA, position: [-0.3, 0, -1.9], facing: Math.PI, startFace: "thinking",
    turns: [{ at: 50, facing: 0.35, dur: 14 }, { at: 130, facing: 1.35, dur: 16 }],
    poses: [{ at: 30, value: "explain" }, { at: 42, value: "think" }, { at: 62, value: "lookUp" }, { at: 88, value: "point" }, { at: 150, value: "idle" }],
    faces: [{ word: 46, face: "starstruck" }, { word: 66, face: "sad" }, { word: 92, face: "determined" }, { word: 146, face: "thinking" }] },
];

// ---------------------------------------------------------------- kebun, before dawn (abs 876-1375): the father walks in, stands at the tapped tree and slashes it (the lens stays to the right of him: the groove faces the camera)
export const TAP_X = -1.0, TAP_Z = -2.15;     // the tapped tree is at x -1.0, z -3.0 (the groove faces the lens)
export const FATHER_X = -0.45;                // he stands to the RIGHT of the groove, turned toward the trunk, so the lens on his left sees the groove
export const KEBUN1: CharSpec[] = [
  { id: "ayah", ...AYAH, position: [7, 0, 0.6], facing: -2.57, startFace: "determined", hold: [pisau()],
    walk: { from: [7, 0.6], to: [FATHER_X, TAP_Z], start: 10, end: 270 },
    acts: [{ kind: "hammer", from: 288, to: 400, power: 0.7, rate: 0.7 }],
    poses: [{ at: 470, value: "idle" }], faces: [{ word: 290, face: "determined" }, { word: 450, face: "proud" }] },
];

// ---------------------------------------------------------------- kebun, noon (abs 1375-1600): the same garden in the sun; he taps a second tree, wipes his brow
export const KEBUN2: CharSpec[] = [
  { id: "ayah", ...AYAH, position: [0.2, 0, -2.15], facing: -2.65, startFace: "sleepy", hold: [pisau()],
    acts: [{ kind: "hammer", from: 70, to: 215, power: 0.55, rate: 0.55 }],
    poses: [{ at: 40, value: "think" }], faces: [{ word: 60, face: "sleepy" }, { word: 160, face: "sad" }] },
];

/** scene key -> characters (tools/motion.mjs and cast.ts both read this) */
export const SCENES: Record<string, CharSpec[]> = { kamar: KAMAR, teras: TERAS, jalan: JALAN, dapur: DAPUR, kuliah: KULIAH, kebun1: KEBUN1, kebun2: KEBUN2 };
export const sceneOfShot = (s: { scene?: string; id: number }) => s.scene ?? String(s.id);
