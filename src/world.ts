// World of "aroma-daun-tawon": StageWorld (engine/stageworld.ts) + build.ts. Real look only.
import { StageWorld } from "./stageworld";
import { buildSawah } from "./build";
export const loadKit = () => Promise.resolve({});
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildSawah, shadowR: (id) => (id === 14 || id === 15 ? 70 : 40) }); }
}
