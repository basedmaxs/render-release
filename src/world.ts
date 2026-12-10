// Dunia "Kutukan Beringin": StageWorld (engine/stageworld.ts) + fungsi pembangun di build.ts. Tampilan real saja.
import { StageWorld } from "./stageworld";
import { buildBeringin } from "./build";
export const loadKit = () => Promise.resolve({});   // semua tekstur, alat berat, tanda dibuat dengan kode
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildBeringin, shadowR: (id) => (id === 1 || id === 19 ? 70 : id === 11 ? 70 : id >= 13 && id <= 14 ? 26 : 45) }); }
}
