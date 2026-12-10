import { StageWorld } from "./stageworld.js";
import { buildBeringin } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildBeringin,
            shadowR: (id)=>id === 1 || id === 19 ? 70 : id === 11 ? 70 : id >= 13 && id <= 14 ? 26 : 45
        });
    }
}
