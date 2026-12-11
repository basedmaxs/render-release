import { StageWorld } from "./stageworld.js";
import { buildYard } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildYard,
            shadowR: (id)=>id <= 10 ? 30 : id <= 14 ? 18 : 40
        });
    }
}
