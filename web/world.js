import { StageWorld } from "./stageworld.js";
import { buildAkar } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildAkar,
            shadowR: (id)=>id === 1 || id === 8 ? 70 : 45
        });
    }
}
