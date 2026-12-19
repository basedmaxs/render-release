// The cards of one frame (people) are staged by engine/cardstage.ts from the choreography of the leg (choreo.ts); the island offset is added there.
import * as THREE from "three";
import { SHOTS } from "./story";
import { SCENES, sceneOfShot } from "./choreo";
import { stageScene, Stage } from "./cardstage";
export * from "./cardstage";

export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => stageScene(id, t, camPos, SHOTS, SCENES, sceneOfShot);
