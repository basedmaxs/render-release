// Cast of "Budi dan Pandai Besi": two people of one era (a village in Java, today), each with a different body colour and one identifying accessory.
//   Budi        young farmer: blue shirt, straw hat with a red band, red towel on the shoulder
//   Mbah Karno  old blacksmith: brown shirt, leather apron, red head-wrap, long white beard and moustache
import type { Wear } from "./character";

export const EXAMPLE_CAST = false;

export const BUDI: { who: Wear } = {
  who: { size: "adult", body: "#2f7fc0", legs: "#3b3a4a", hair: "short", hairColor: "#2a2230", hat: "straw", hatColor: "#e3c273", trim: "#c4303a", towel: "#d9443a", belt: "#4a3426" },
};
export const MBAH: { who: Wear } = {
  who: { size: "adult", body: "#8a5a34", legs: "#3a2a22", hair: "none", hat: "bandana", hatColor: "#a8323c", beard: "#eeecf4", moustache: "#eeecf4", apron: "#2c2a30", belt: "#4a3426", shoes: "#2a2230" },
};
