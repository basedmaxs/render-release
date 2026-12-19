import * as THREE from "three";
import { SHOTS } from "./story.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { stageScene } from "./cardstage.js";
export * from "./cardstage.js";
export const stage = (id, t, camPos)=>stageScene(id, t, camPos, SHOTS, SCENES, sceneOfShot);
