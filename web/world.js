import { StageWorld } from "./stageworld.js";
import { buildWorld } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildWorld,
            shadowR: (id)=>id === 2 || id === 20 || id === 6 ? 70 : id === 17 ? 60 : 40,
            fog: 1.0
        });
    }
}
