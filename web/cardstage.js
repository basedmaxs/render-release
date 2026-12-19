import * as THREE from "three";
import { Pen } from "./toon.js";
import { fxContact } from "./cardfx.js";
import { castAt, CARDBOX, UNIT } from "./character.js";
import { FPS } from "./story.js";
import { NOINK } from "./ink.js";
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
const BODY = (()=>{
    const g = new THREE.PlaneGeometry(CARDBOX.W * UNIT, CARDBOX.H * UNIT);
    g.translate(0, (CARDBOX.SOLE - (CARDBOX.H / 2 - CARDBOX.PAD)) * UNIT, 0);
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
export const hh = (i, s = 0)=>{
    const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return v - Math.floor(v);
};
export const tier = (d)=>{
    const k = d < 3.2 ? 2.0 : d < 6.5 ? 1.4 : 0.8;
    return [
        Math.round(CARDBOX.W * k),
        Math.round(CARDBOX.H * k),
        k
    ];
};
export const tmp = new THREE.Vector3();
export const contact = (x, y, z, sc = 1)=>({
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
export const stageScene = (id, t, camPos, shots, scenes, sceneOf)=>{
    const out = {
        places: [],
        fx: [],
        held: []
    }, s = shots[id - 1], lf = Math.round(t * FPS) - s.a;
    const off = s.at ?? [
        0,
        0,
        0
    ], cam = {
        x: camPos.x - off[0],
        y: camPos.y - off[1],
        z: camPos.z - off[2]
    };
    for (const spec of scenes[sceneOf(s)] ?? []){
        const c = castAt(spec, lf, cam), [w, h, k] = tier(Math.hypot(cam.x - c.x, cam.y - (c.y + 1.1 * c.scale), cam.z - c.z) / c.scale);
        out.places.push({
            key: c.key,
            x: c.x + off[0],
            y: c.y + off[1],
            z: c.z + off[2],
            scale: c.scale,
            squash: c.squash,
            push: pushOf(c.sit ? "sit" : "stand", c.scale),
            size: [
                w,
                h,
                k
            ],
            draw: (p)=>{
                const g = p.g;
                g.save();
                g.translate(CARDBOX.PAD + 30, CARDBOX.PAD);
                c.draw(g);
                g.restore();
            }
        });
        if (!c.sit) out.fx.push(contact(c.gx + off[0], off[1], c.gz + off[2], c.scale));
        out.held.push(...c.held.map((h)=>({
                ...h,
                x: h.x + off[0],
                y: h.y + off[1],
                z: h.z + off[2]
            })));
    }
    return out;
};
export class HeldRig {
    root;
    objs = new Map();
    constructor(root){
        this.root = root;
    }
    update(held) {
        const seen = new Set();
        for (const h of held){
            let e = this.objs.get(h.id);
            if (!e) {
                const g = new THREE.Group(), o = h.make();
                g.add(o);
                this.root.add(g);
                e = {
                    g,
                    o
                };
                this.objs.set(h.id, e);
            }
            e.g.visible = true;
            e.g.position.set(h.x, h.y, h.z);
            e.g.rotation.set(0, h.yaw, 0);
            e.o.rotation.set(...h.rotation);
            e.g.scale.setScalar(Math.max(1e-4, h.scale));
            seen.add(h.id);
        }
        for (const [id, e] of this.objs)if (!seen.has(id)) e.g.visible = false;
    }
}
