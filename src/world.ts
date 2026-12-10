// World of "Benih di Dalam Abu": StageWorld (engine/stageworld.ts) + the kitchen / yard / macro build (build.ts). Real look only.
import { StageWorld } from "./stageworld";
import { buildKitchen } from "./build";

export const loadKit = () => Promise.resolve({});   // nothing is loaded from a file: every texture, prop and sign is made in code
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildKitchen, shadowR: (id: number) => (id === 12 || id === 13 ? 14 : id === 18 ? 18 : 10), fog: 0.2, sunDist: 70 }); }
}
