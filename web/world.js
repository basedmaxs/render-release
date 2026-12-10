import { StageWorld } from "./stageworld.js";
import { buildFarm } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildFarm,
            shadowR: (id)=>id <= 4 || id >= 5 && id <= 9 ? 45 : 70,
            fog: 1.0
        });
    }
}
