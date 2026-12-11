import * as THREE from "three";
import { SHOTS, FPS } from "./story.js";
import { makeCast, checkOutfit, videoSeed } from "./wardrobe.js";
import { STORY_SLUG } from "./slug.js";
import { contact, lidAt } from "./cardstage.js";
import { Pen, bodyFront, bodySide, withSeat } from "./toon.js";
import { outfitKey } from "./wardrobe.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { pushOf } from "./cardshade.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
export * from "./cardstage.js";
const q = (v, n = 40)=>Math.round(v * n) / n;
const tier = (d)=>d < 3.2 ? [
        1800,
        3000,
        3.0
    ] : d < 6.5 ? [
        1080,
        1800,
        1.8
    ] : [
        480,
        800,
        0.8
    ];
const fkey = (o)=>JSON.stringify(o, (_k, v)=>typeof v === "number" ? q(v) : v);
const tmp = new THREE.Vector3();
const person = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`yard:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`yard:${key}`, fo);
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
const SEED = videoSeed(STORY_SLUG);
const [BAG0, PAM0] = makeCast("home", [
    "teen",
    "adult"
], SEED, [
    "m",
    "m"
]);
const BAGAS = {
    ...BAG0,
    scarf: "#c8372d"
};
const PAMAN = {
    ...PAM0,
    hat: "boater",
    hatCol: "#8a5a2b",
    moustache: "#2a2018"
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("example cast");
for (const o of [
    BAGAS,
    PAMAN
])checkOutfit("home", o).forEach((m)=>console.warn(m));
const WHO = {
    bagas: {
        o: BAGAS,
        i: 1,
        seed: 3
    },
    paman: {
        o: PAMAN,
        i: 2,
        seed: 5
    }
};
const DEF_EXPR = {
    bagas: "stern",
    paman: "deadpan"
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
        out.fx.push(contact(pose.x, 0, pose.z, 0.8 * pose.scale / 0.8));
    }
    return out;
};
