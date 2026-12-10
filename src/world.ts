// World of the "village" example: StageWorld (engine/stageworld.ts) + this example's build function (build.ts). Real look only.
// Contract with main.js: World.root, World.update(...) -> look target, World.lastSun, World.light; loadKit().
import { StageWorld } from "./stageworld";
import { buildKampung } from "./build";

export const loadKit = () => Promise.resolve({});   // nothing is loaded from a file: every texture, prop and sign is made in code
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildKampung, shadowR: (id) => (id >= 12 && id <= 14 ? 22 : id === 4 || id === 7 ? 70 : 40) }); }
}
