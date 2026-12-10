import * as THREE from "three";
import { bodyFront, bodySide, withSeat } from "./toon.js";
import { SHOTS, FLOOR_Y } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { registerStoryDetails } from "./outfits.js";
import { tier, lidAt, fkey, tmp, contact } from "./cardstage.js";
export * from "./cardstage.js";
registerStoryDetails();
const SEED = videoSeed(STORY_SLUG);
const [SARI0, PET0] = makeCast("home", [
    "adult",
    "adult"
], SEED, [
    "f",
    "m"
]);
const SARI = {
    ...SARI0,
    jacket: "#d9603a",
    pants: "#5a4a3a",
    boots: "#3f6f4a",
    details: [
        "caping",
        "selendang"
    ]
};
const PET = {
    ...PET0,
    jacket: "#b8a373",
    pants: "#5e5030",
    boots: "#3a2a22",
    hat: "peaked",
    cap: "#b8a373",
    hatCol: "#6b5a3a",
    details: [
        "badge"
    ]
};
export const EXAMPLE_CAST = false;
for (const o of [
    SARI,
    PET
])checkOutfit("home", o).forEach((m)=>console.warn(m));
const WHO = {
    sari: {
        o: SARI,
        i: 1,
        seed: 3
    },
    pet: {
        o: PET,
        i: 2,
        seed: 5
    }
};
const DEF_EXPR = {
    sari: "nervous",
    pet: "neutral"
};
const figurePlace = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`akar:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`akar:${key}`, fo);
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
    }, s = SHOTS[id - 1], lf = Math.round(t * 30) - s.a;
    for (const tr of SCENES[sceneOfShot(s)] ?? []){
        const w = WHO[tr.name], pose = tr.at(lf), fy = FLOOR_Y(pose.z);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[tr.name]
        });
        out.places.push(figurePlace(camPos, tr.name, w.o, fg, pose.x, pose.y + fy, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, fy, pose.z, pose.scale));
    }
    return out;
};
