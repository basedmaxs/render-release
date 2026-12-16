// The cast of the "kereta" example: who the characters are and what they hold. KIT EXAMPLE: write the cast of YOUR story (work/PLAN.md cast table, docs/characters.md),
// then set EXAMPLE_CAST = false: build.mjs / render.mjs stop while it is true. People come from engine/wardrobe.ts (pick the names of your story's era, change pieces with `wear`).
import * as THREE from "three";
import type { CastName, Wear, Held } from "./character";

/** the cast below is the kit's EXAMPLE cast: write the characters of your own story, then set this to false */
export const EXAMPLE_CAST = true;
if (EXAMPLE_CAST) console.warn("kereta/outfits.ts is still the kit's example cast (ANA, BEN). Write the characters of YOUR story (work/PLAN.md cast table, docs/characters.md), then set EXAMPLE_CAST = false.");

// Ana, curious, works at the station: a woman in a hi-vis hard hat. Ben, who explains, is the stationmaster: a cap, a moustache, gold buttons.
export const ANA: { who: CastName; wear: Wear } = { who: "woman", wear: { body: "#f08a2c", stripes: "#ffe95c", hat: "hardhat", hatColor: "#f6c21c", hair: "bob" } };
export const BEN: { who: CastName; wear: Wear } = { who: "adult", wear: { body: "#2c4a7c", hat: "cap", hatColor: "#1f2f50", buttons: "#e8c14a", moustache: "#3a2a22", belt: "#4a3426" } };

// Props that people hold are real 3D objects (character.ts Held): build them in metres, upright, origin in the middle of the grip.
const mat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0 });
export const mug = (id = "mug"): Held => ({ id, side: 1, make: () => {
  const g = new THREE.Group(), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 20), mat("#e9e4d8")), handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16, Math.PI), mat("#e9e4d8"));
  handle.position.set(0.06, 0, 0); handle.rotation.z = -Math.PI / 2; cup.castShadow = handle.castShadow = true; g.add(cup, handle); return g; } });
export const coal = (id = "coal"): Held => ({ id, side: 1, make: () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07), mat("#2a2a30")); m.castShadow = true; return m; } });
