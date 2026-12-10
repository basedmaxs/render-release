import * as THREE from "three";
import { Pen, bodyFront, bodySide, withSeat } from "./toon.js";
import { FPS, SHOTS } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { contact, lidAt, tier, fkey, tmp } from "./cardstage.js";
export * from "./cardstage.js";
const SEED = videoSeed(STORY_SLUG);
const [ARDI0, KARTO0] = makeCast("home", [
    "adult",
    "elder"
], SEED);
const ARDI = {
    ...ARDI0,
    jacket: "#6f7d8a",
    pants: "#6a4a30",
    hair: "#1f1a16"
}, KARTO = {
    ...KARTO0,
    jacket: "#4b6a4a",
    pants: "#4a3a2a",
    glasses: "#3a2a1c"
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts is still an example cast");
for (const o of [
    ARDI,
    KARTO
])checkOutfit("home", o).forEach((m)=>console.warn(m));
const WHO = {
    ardi: {
        o: ARDI,
        i: 1,
        seed: 3
    },
    karto: {
        o: KARTO,
        i: 2,
        seed: 5
    }
};
const DEF_EXPR = {
    ardi: "neutral",
    karto: "smile"
};
const personFig = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat({
        rig: true,
        ...fg.fo
    }, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`kitchen:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`kitchen:${key}`, fo);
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
export const stage = (id, t, camPos)=>{
    const out = {
        places: [],
        fx: []
    }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;
    const tracks = SCENES[sceneOfShot(s)] ?? [];
    for (const tr of tracks){
        const w = WHO[tr.name], pose = tr.at(lf);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[tr.name]
        });
        out.places.push(personFig(camPos, tr.name, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, 0.8 * pose.scale / 0.8));
    }
    return out;
};
