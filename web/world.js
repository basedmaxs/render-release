import { StageWorld } from "./stageworld.js";
import { buildSawah } from "./build.js";
export const loadKit = ()=>Promise.resolve({});
export class World extends StageWorld {
    constructor(kit){
        super(kit, {
            build: buildSawah,
            shadowR: (id)=>id === 14 || id === 15 ? 70 : 40
        });
    }
}
