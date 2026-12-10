import * as THREE from "three";
import { bodyFront, bodySide } from "./toon.js";
import { FPS, SHOTS } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { costume } from "./costumes.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { withSeat } from "./toon.js";
import { lidAt, contact, tier, fkey, tmp } from "./cardstage.js";
import { groundY } from "./geo.js";
const SEED = videoSeed(STORY_SLUG);
const DARSO = costume("farmer", {
    jacket: "#cdb68c",
    bib: "#6b4f3a",
    pants: "#5d4a3a",
    boots: "#4a3626",
    cap: "#d9bd78",
    moustache: "#c9ccd4",
    skin: undefined,
    gender: "m"
});
const MANDOR = costume("builder", {
    jacket: "#e7e9ec",
    bib: "#f08a2c",
    pants: "#3f4a5a",
    cap: "#f2c230",
    moustache: "#2e2420",
    gender: "m"
});
const P1 = costume("builder", {
    jacket: "#3f7fcf",
    bib: "#2a2f3a",
    pants: "#2f3948",
    cap: "#f4f4f6",
    moustache: undefined,
    gender: "m"
});
const P2 = costume("builder", {
    jacket: "#d9dde2",
    bib: "#3aa65a",
    pants: "#4b4338",
    cap: "#e2453c",
    moustache: undefined,
    gender: "m"
});
const [DIMAS0, WATI0] = makeCast("street", [
    "kid",
    "adult"
], SEED, [
    undefined,
    "f"
]);
const WATI = {
    ...WATI0,
    jacket: "#b8505a"
};
const DIMAS = {
    ...DIMAS0,
    jacket: "#f08a2c"
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts masih contoh");
for (const o of [
    DARSO,
    MANDOR,
    P1,
    P2,
    WATI,
    DIMAS
])checkOutfit("street", o).forEach((m)=>console.warn(m));
const WHO = {
    darso: {
        o: DARSO,
        i: 1,
        seed: 3,
        expr: "stern"
    },
    mandor: {
        o: MANDOR,
        i: 2,
        seed: 5,
        expr: "smug"
    },
    p1: {
        o: P1,
        i: 3,
        seed: 2,
        expr: "laugh"
    },
    p2: {
        o: P2,
        i: 4,
        seed: 6,
        expr: "smug"
    },
    wati: {
        o: WATI,
        i: 5,
        seed: 4,
        expr: "neutral"
    },
    dimas: {
        o: DIMAS,
        i: 6,
        seed: 7,
        expr: "grin"
    }
};
const person = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`kutukan:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`kutukan:${key}`, fo);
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
        const w = WHO[tr.name], pose = tr.at(lf), gy = groundY(pose.x, pose.z);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: w.expr
        });
        out.places.push(person(camPos, tr.name, w.o, fg, pose.x, gy + pose.y, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, gy, pose.z, 0.8 * pose.scale / 0.8));
    }
    return out;
};
