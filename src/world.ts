// World of "Pagar kayu dibakar": StageWorld + the yard build function (build.ts).
import { StageWorld } from "./stageworld";
import { buildYard } from "./build";
export const loadKit = () => Promise.resolve({});
export class World extends StageWorld {
  constructor(kit?: unknown) { super(kit, { build: buildYard, shadowR: (id) => (id <= 10 ? 30 : id <= 14 ? 18 : 40) }); }
}
