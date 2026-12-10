import * as THREE from "three";
import { bodyFront, bodySide, withSeat } from "./toon.js";
import { SHOTS } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { registerStoryDetails } from "./outfits.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { lidAt, fkey, tier, tmp, contact } from "./cardstage.js";
export * from "./cardstage.js";
const SEED = videoSeed(STORY_SLUG);
registerStoryDetails();
const [RAKA0, AYAH0, TETA0, TETB0] = makeCast("workshop", [
    "teen",
    "worker",
    "adult",
    "adult"
], SEED);
const RAKA = {
    ...RAKA0,
    hat: "cap",
    cap: "#d9a441"
}, AYAH = {
    ...AYAH0,
    hat: null,
    details: [
        "caping",
        "handuk"
    ]
}, TETA = {
    ...TETA0,
    details: [
        "handuk"
    ]
}, TETB = {
    ...TETB0
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts is still the kit's example cast");
for (const [th, o] of [
    [
        "workshop",
        RAKA
    ],
    [
        "workshop",
        AYAH
    ],
    [
        "workshop",
        TETA
    ],
    [
        "workshop",
        TETB
    ]
])checkOutfit(th, o).forEach((m)=>console.warn(m));
const WHO = {
    raka: {
        o: RAKA,
        i: 1,
        seed: 3
    },
    ayah: {
        o: AYAH,
        i: 2,
        seed: 5
    },
    teta: {
        o: TETA,
        i: 3,
        seed: 2
    },
    tetb: {
        o: TETB,
        i: 4,
        seed: 6
    }
};
const DEF_EXPR = {
    raka: "neutral",
    ayah: "neutral",
    teta: "neutral",
    tetb: "neutral"
};
export const SEAT_DY = -0.28;
const personFig = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`farm:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`farm:${key}`, fo);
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
    const tracks = SCENES[sceneOfShot(s)] ?? [];
    for (const tr of tracks){
        const key = tr.name.toLowerCase(), w = WHO[key], pose = tr.at(lf);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[key]
        });
        out.places.push(personFig(camPos, key, w.o, fg, pose.x, pose.y, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, 0, pose.z, pose.scale));
    }
    return out;
};
