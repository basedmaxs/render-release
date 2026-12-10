import { StageWorld } from "./stageworld.js";
import { buildKampung } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildKampung,
            shadowR: (id)=>id >= 12 && id <= 14 ? 22 : id === 4 || id === 7 ? 70 : 40
        });
    }
}
