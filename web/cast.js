import * as THREE from "three";
import { bodyFront, bodySide, withSeat } from "./toon.js";
import { SHOTS, FPS } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { costume } from "./costumes.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { contact, lidAt, fkey, tier } from "./cardstage.js";
export * from "./cardstage.js";
const SEED = videoSeed(STORY_SLUG);
const [DIMAS0] = makeCast("street", [
    "adult"
], SEED, [
    "m"
]);
const DIMAS = {
    ...DIMAS0
};
const KAKEK = costume("farmer", {
    beard: "#e9e9f0",
    beardScale: 0.7
});
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("example cast");
checkOutfit("street", DIMAS).forEach((m)=>console.warn(m));
checkOutfit("street", KAKEK).forEach((m)=>console.warn(m));
const tmp = new THREE.Vector3();
const person = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`aroma:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`aroma:${key}`, fo);
    }
    const so = {
        ...fg.so,
        seed
    };
    return {
        key: fg.side ? `S|${key}|${outfitKey(o)}|${fkey(so)}` : `F|${key}|${outfitKey(o)}|${fkey(fo)}`,
        x,
        y,
        z,
        scale,
        mirror: fg.side && fg.mirror,
        push: pushOf(fg.side ? "march" : fo.mode, scale),
        draw: (p)=>fg.side ? bodySide(p, o, so) : bodyFront(p, o, {
                ...fo,
                seed
            }),
        size: [
            w,
            h,
            k
        ]
    };
};
const WHO = {
    dimas: {
        o: DIMAS,
        i: 1,
        seed: 3
    },
    kakek: {
        o: KAKEK,
        i: 2,
        seed: 5
    }
};
const DEF_EXPR = {
    dimas: "smile",
    kakek: "smile"
};
export const stage = (id, t, camPos)=>{
    const out = {
        places: [],
        fx: []
    }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;
    for (const tr of SCENES[sceneOfShot(s)] ?? []){
        const w = WHO[tr.name], pose = tr.at(lf);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[tr.name]
        });
        out.places.push(person(camPos, tr.name, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, 0.85));
    }
    return out;
};
