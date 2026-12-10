import { StageWorld } from "./stageworld.js";
import { buildKitchen } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildKitchen,
            shadowR: (id)=>id === 12 || id === 13 ? 14 : id === 18 ? 18 : 10,
            fog: 0.2,
            sunDist: 70
        });
    }
}
