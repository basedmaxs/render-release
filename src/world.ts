// World of "Bunga Tahi Kotok": StageWorld (engine/stageworld.ts) + build.ts (the farm). Real look only.
import { StageWorld } from "./stageworld";
import { buildFarm } from "./build";
export const loadKit = () => Promise.resolve({});   // nothing is loaded from a file
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildFarm, shadowR: (id) => (id <= 4 || (id >= 5 && id <= 9) ? 45 : 70), fog: 1.0 }); }
}
