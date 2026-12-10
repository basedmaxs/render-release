// World of "Bisul Akar Kedelai": StageWorld (engine/stageworld.ts) + this story's build function (build.ts).
// Contract with main.js: World.root, World.update(...) -> look target, World.lastSun, World.light; loadKit().
import { StageWorld } from "./stageworld";
import { buildAkar } from "./build";

export const loadKit = () => Promise.resolve({});   // nothing is loaded from a file: every texture, prop and sign is made in code
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildAkar, shadowR: (id) => (id === 1 || id === 8 ? 70 : 45) }); }
}
