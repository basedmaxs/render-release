// Characters of the "semitake" scaffold: stage() hands the cards of one frame to the world. The people are in outfits.ts (who they are), the acting in choreo.ts (what they do);
// the card machinery (canvas pool, lit cards, effect cards, held props) is engine/cardstage.ts and character.ts, shared by every story. A shot's `at` (the island of its place)
// is added by stageScene: the choreography stays in the place's own metres.
import * as THREE from "three";
import { SHOTS } from "./story";
import { SCENES, sceneOfShot } from "./choreo";
import { stageScene, Stage } from "./cardstage";
export * from "./cardstage";

export const stage = (id: number, t: number, camPos: THREE.Vector3): Stage => stageScene(id, t, camPos, SHOTS, SCENES, sceneOfShot);
