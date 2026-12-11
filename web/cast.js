import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxContact, withSeat } from "./toon.js";
import { FPS, SHOTS, ROOM_A, ROOM_B } from "./story.js";
import { makeCast, outfitKey, checkOutfit, videoSeed } from "./wardrobe.js";
import { registerStoryDetails } from "./outfits.js";
import { figure } from "./figure.js";
import { SCENES, sceneOfShot, BLANKET_UP } from "./choreo.js";
import { STORY_SLUG } from "./slug.js";
import { warnIfFrozen } from "./idle.js";
import { NOINK } from "./ink.js";
import { warnStaging } from "./staging.js";
import { cardShade, cardShadowProxy, blobMaterial, pushOf, CARD_K } from "./cardshade.js";
const makeEntry = (w, h)=>{
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return {
        cv,
        tex,
        w,
        h
    };
};
export class Pool {
    live = new Map();
    free = [];
    reqs = [];
    req(key, w, h, k, draw) {
        const r = {
            key: `${w}x${h}|${key}`,
            w,
            h,
            k,
            draw
        };
        this.reqs.push(r);
        return r;
    }
    flush() {
        const want = new Map();
        for (const r of this.reqs){
            const l = want.get(r.key);
            if (l) l.push(r);
            else want.set(r.key, [
                r
            ]);
        }
        for (const [key, e] of this.live)if (!want.has(key)) {
            this.live.delete(key);
            this.free.push(e);
        }
        for (const [key, rs] of want){
            let e = this.live.get(key);
            if (!e) {
                const r = rs[0], i = this.free.findIndex((x)=>x.w === r.w && x.h === r.h);
                e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
                const g = e.cv.getContext("2d");
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.clearRect(0, 0, e.w, e.h);
                g.setTransform(r.k, 0, 0, r.k, 0, 0);
                r.draw(new Pen(g));
                e.tex.needsUpdate = true;
                this.live.set(key, e);
            }
            for (const r of rs)r.tex = e.tex;
        }
        this.reqs = [];
    }
}
const blank = (()=>{
    const c = document.createElement("canvas");
    c.width = c.height = 2;
    return new THREE.CanvasTexture(c);
})();
export const SU = 0.00216;
export const SU_SWING = 2.3 / 1830;
const BODY = (()=>{
    const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    g.translate(0, (975 - 500) * SU, 0);
    return g;
})();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set();
export class Actor {
    mesh;
    mat;
    dmat;
    r = null;
    constructor(parent, geo = BODY){
        this.mat = cardShade(new THREE.MeshLambertMaterial({
            map: blank,
            alphaTest: 0.5,
            side: THREE.DoubleSide
        }));
        this.mat.alphaToCoverage = false;
        this.dmat = cardShadowProxy(new THREE.MeshDepthMaterial({
            depthPacking: THREE.RGBADepthPacking,
            map: blank,
            alphaTest: 0.5,
            side: THREE.DoubleSide
        }));
        this.mesh = new THREE.Mesh(geo, this.mat);
        this.mesh.customDepthMaterial = this.dmat;
        this.mesh.onBeforeRender = (r)=>{
            const rt = r.getRenderTarget();
            CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
        };
        this.mesh.castShadow = false;
        this.mesh.receiveShadow = true;
        this.mesh.visible = false;
        this.mesh.rotation.order = "YXZ";
        this.mesh.renderOrder = 1;
        this.mesh.layers.set(NOINK);
        parent.add(this.mesh);
        ROOTS.add(parent);
    }
    bind() {
        const t = this.r?.tex;
        if (t) {
            this.mat.map = t;
            this.dmat.map = t;
        }
    }
}
export class Fx {
    mesh;
    mat;
    soft;
    blob;
    r = null;
    constructor(parent){
        this.mat = new THREE.MeshBasicMaterial({
            map: blank,
            alphaTest: 0.5,
            side: THREE.DoubleSide
        });
        this.mat.alphaToCoverage = false;
        this.soft = new THREE.MeshBasicMaterial({
            map: blank,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        this.blob = blobMaterial(blank);
        this.mesh = new THREE.Mesh(CARD, this.mat);
        this.mesh.visible = false;
        this.mesh.layers.set(NOINK);
        parent.add(this.mesh);
    }
    use(soft) {
        this.mesh.material = soft ? this.soft : this.mat;
    }
    bind() {
        const t = this.r?.tex;
        if (!t) return;
        if (this.r.key.includes("|blob|")) {
            if (t.generateMipmaps) {
                t.generateMipmaps = false;
                t.minFilter = THREE.LinearFilter;
                t.needsUpdate = true;
            }
            this.blob.map = t;
            this.mesh.material = this.blob;
            this.mesh.renderOrder = 0.5;
        } else {
            this.mat.map = t;
            this.soft.map = t;
            this.mesh.renderOrder = 0;
        }
    }
}
const hh = (i, s = 0)=>{
    const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return v - Math.floor(v);
};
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
const LID = [
    0.5,
    1,
    1,
    0.5
];
const lidAt = (t, i)=>{
    const f = Math.round(t * FPS);
    let s = Math.round(-60 * hh(i, 9));
    for(let n = 0; n < 400 && s <= f; n++){
        const k = f - s;
        if (k >= 0 && k < 4) return LID[k];
        s += Math.round(15 + 54 * hh(i * 31 + n, 13));
    }
    return 0;
};
const fkey = (o)=>JSON.stringify(o, (_k, v)=>typeof v === "number" ? q(v) : v);
const tmp = new THREE.Vector3();
const person = (cam, key, o, fg, x, y, z, seed, scale = 1)=>{
    const fo = withSeat(fg.fo, scale);
    const [w, h, k] = tier(cam.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale);
    if (!fg.side) {
        warnIfFrozen(`story:${key}`, fo.mode, fo.idle, fo.still);
        warnStaging(`story:${key}`, fo);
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
const contact = (x, y, z, sc = 1)=>({
        key: "blob|contact|#5b5a72",
        cw: 128,
        ch: 128,
        draw: (p)=>fxContact(p, "#5b5a72"),
        x,
        y: y + 0.012,
        z,
        w: 0.6 * sc,
        h: 0.45 * sc,
        flat: true
    });
const SEED = videoSeed(STORY_SLUG);
registerStoryDetails();
const [RINA0, TANI0, PAMAN0, SRI0] = makeCast("home", [
    "teen",
    "elder",
    "adult",
    "adult"
], SEED, [
    "f",
    "m",
    "m",
    "f"
]);
const RINA = {
    ...RINA0,
    hat: "hair",
    hair: "#2a1a14",
    hairCut: "pigtails",
    hairTie: "#d8323a",
    gender: "f",
    jacket: "#e58fa8",
    pants: "#c9657f",
    details: []
};
const RINA_LOW = {
    ...RINA,
    details: [
        "selimutLow"
    ]
}, RINA_UP = {
    ...RINA,
    details: [
        "selimutUp"
    ]
};
const TANI = {
    ...TANI0,
    hat: null,
    moustache: "#cfcabd",
    details: [
        "caping",
        "sarung"
    ]
};
const PAMAN = {
    ...PAMAN0,
    hat: null,
    details: [
        "peci",
        "sarung"
    ]
};
const SRI = {
    ...SRI0,
    gender: "f",
    details: [
        "kerudung"
    ]
};
const EXAMPLE_CAST = false;
if (EXAMPLE_CAST) console.warn("cast.ts is still an example cast");
for (const o of [
    RINA_LOW,
    TANI,
    PAMAN,
    SRI
])checkOutfit("home", o).forEach((m)=>console.warn(m));
const floorY = (x, z)=>{
    const A = ROOM_A, B = ROOM_B;
    if (x > A.x0 && x < A.x1 && z > A.z0 - 0.05 && z < A.z1) return A.floor;
    if (x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1) return B.floor;
    if (x > -9.95 && x < -8.65 && z > 0.98 && z <= A.z0 - 0.05) return Math.round((z - 0.98) / 1.02 * 3) / 3 * 0.54;
    return 0;
};
const WHO = {
    rina: {
        o: RINA,
        i: 1,
        seed: 3
    },
    taniPak: {
        o: TANI,
        i: 2,
        seed: 5
    },
    paman: {
        o: PAMAN,
        i: 3,
        seed: 2
    },
    sri: {
        o: SRI,
        i: 4,
        seed: 6
    }
};
const DEF_EXPR = {
    rina: "nervous",
    taniPak: "smile_closed",
    paman: "smile",
    sri: "smile_closed"
};
export const stage = (id, t, camPos)=>{
    const out = {
        places: [],
        fx: []
    }, s = SHOTS[id - 1], lf = Math.round(t * FPS) - s.a;
    for (const tr of SCENES[sceneOfShot(s)] ?? []){
        const w = WHO[tr.name], pose = tr.at(lf), fy = floorY(pose.x, pose.z);
        const fg = figure(pose, camPos, t, w.i, {
            blink: lidAt(t, w.i),
            expr: DEF_EXPR[tr.name]
        });
        let o = w.o;
        if (tr.name === "rina" && fy === ROOM_A.floor && pose.mode === "sit") o = id === 4 && lf < BLANKET_UP ? RINA_LOW : id >= 4 ? RINA_UP : RINA_LOW;
        out.places.push(person(camPos, tr.name, o, fg, pose.x, pose.y + fy, pose.z, w.seed, pose.scale));
        if (pose.mode !== "sit") out.fx.push(contact(pose.x, fy, pose.z, 0.8 * pose.scale / 0.8));
    }
    return out;
};
