// The cast of "Setiap Pukul Tiga Pagi": three people, one body colour each, one identifying thing each (work/PLAN.md cast table).
//   ILHAM        the boy: light-blue pyjamas with white stripes, short hair
//   AYAH         the rubber tapper: straw hat, green shirt, a lit HEADLAMP on a strap (person.ts `headlamp`)
//   DEWASA       Ilham as a grown man: white lab coat, glasses, blue tie
import type { Wear } from "./character";

export const EXAMPLE_CAST = false;

export const ILHAM: { who: Wear } = { who: { size: "kid", body: "#7fb2ff", stripes: "#ffffff", legs: "#3d4a78", hair: "short", hairColor: "#2a1d16", shoes: "#d9d4c8" } };
export const AYAH: { who: Wear } = { who: { body: "#3f6b3a", legs: "#4a3a2a", hat: "straw", trim: "#8a3a2a", moustache: "#2a1d16", headlamp: "#fff2a0", shoes: "#2b2b2b", belt: "#2b2b2b", buttons: "#d8c58a" } };
export const DEWASA: { who: Wear } = { who: { body: "#f4f2ee", lapels: "#dfe6ee", tie: "#3b7fd6", buttons: "#9aa4ae", glasses: true, hair: "short", hairColor: "#2a1d16", legs: "#3d4a78", shoes: "#2b2b2b" } };
