// World of "Suling Angin Lembah": StageWorld (engine/stageworld.ts) + this story's build function (build.ts). Real look only.
// Contract with main.js: World.root, World.update(...) -> look target, World.lastSun, World.light; loadKit().
import { StageWorld } from "./stageworld";
import { buildWorld } from "./build";

export const loadKit = () => Promise.resolve({});   // nothing is loaded from a file: every texture, prop and sign is made in code
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildWorld, shadowR: (id) => (id === 2 || id === 20 || id === 6 ? 70 : id === 17 ? 60 : 40), fog: 1.0 }); }
}
