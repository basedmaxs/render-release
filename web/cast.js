import * as THREE from "three";
import { bodyFront, bodySide, withSeat } from "./toon.js";
import { SHOTS, FPS } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { costume } from "./costumes.js";
import { registerStoryDetails } from "./outfits.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { warnStaging } from "./staging.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot, ELEV } from "./choreo.js";
import { pushOf } from "./cardshade.js";
import { tier, lidAt, fkey, tmp, contact } from "./cardstage.js";
export * from "./cardstage.js";
registerStoryDetails();
const SEED = videoSeed(STORY_SLUG);
const [ELDER0] = makeCast("home", [
    "elder"
], SEED);
const DAMAR = costume("builder", {
    glasses: "#1d1d22",
    jacket: "#f3f0e6",
    bib: "#f08a2c"
});
const KAKEK = {
    ...ELDER0,
    jacket: "#7b5a3c",
    pants: "#5b3a2a",
    boots: "#3a2a22",
    beard: "#efece4",
    brows: "#efece4",
    beardScale: 0.62,
    hat: "hair",
    hair: "#efece4",
    details: [
        "peci"
    ]
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("example cast");
checkOutfit("home", KAKEK).forEach((m)=>console.warn(m));
const WHO = {
    damar: {
        o: DAMAR,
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
    damar: "smile",
    kakek: "smile_closed"
};
const person = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`kampung:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`kampung:${key}`, fo);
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
    for (const tr of SCENES[sceneOfShot(s)] ?? []){
        const w = WHO[tr.name], pose = tr.at(lf), base = ELEV[id]?.[tr.name] ?? 0;
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[tr.name]
        });
        out.places.push(person(camPos, tr.name, w.o, fg, pose.x, base + pose.y, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, base, pose.z, 0.8 * pose.scale / 0.8));
    }
    return out;
};
void {};
