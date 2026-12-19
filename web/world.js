import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt, skyAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { CHAR } from "./shade.js";
import { NOINK, inked } from "./ink.js";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real.js";
import { lightingAt } from "./skymix.js";
import { Places } from "./places.js";
import { Occluder } from "./occluder.js";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast.js";
import { pbr } from "./pbr.js";
import { paint, Batch, at as mat4, blobGeo, natureKit, tuft } from "./diorama.js";
import { rng, ctex } from "./paint.js";
import { handSign } from "./labels.js";
import { lapse } from "./modes.js";
import { S, A, FR, PI, BEDS, LANES, U0, U1, HEADS, LEVER, TARP, POST, SECTION_X, THERMO } from "./layout.js";
const rad = (d)=>d * Math.PI / 180;
export const loadKit = async ()=>({});
const FILL = {
    day: {
        sky: "#9ec8ff",
        ground: "#9bb874",
        hemi: 0.3,
        rim: "#bfe6ff",
        rimI: 0.6
    },
    golden: {
        sky: "#c79bd8",
        ground: "#e8a070",
        hemi: 0.28,
        rim: "#ffb58a",
        rimI: 0.9
    },
    indoor: {
        sky: "#dcecff",
        ground: "#b49a78",
        hemi: 0.2,
        rim: "#bcd4ff",
        rimI: 0.5
    },
    night: {
        sky: "#7b92f0",
        ground: "#46507a",
        hemi: 0.95,
        rim: "#b4c8ff",
        rimI: 1.3
    }
};
const std = (color, o = {})=>new THREE.MeshStandardMaterial({
        color,
        roughness: o.rough ?? 0.85,
        metalness: o.metal ?? 0,
        emissive: o.emissive ?? "#000000",
        emissiveIntensity: o.ei ?? 0,
        transparent: o.opacity !== undefined && o.opacity < 1,
        opacity: o.opacity ?? 1
    });
const box = (w, h, d, m, x = 0, y = 0, z = 0)=>{
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    return o;
};
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 10)=>{
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    return o;
};
function land(root, at, ground, seed, hills) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), ground);
    plane.receiveShadow = true;
    g.add(plane);
    const r = rng(seed);
    [
        [
            hills[0],
            70,
            12,
            14,
            26
        ],
        [
            hills[1],
            130,
            26,
            26,
            46
        ],
        [
            hills[2],
            200,
            44,
            40,
            70
        ]
    ].forEach(([c, d0, hh, ww0, n], k)=>{
        const m = paint(c, 1);
        for(let i = 0; i < n / 2; i++){
            const a = i / (n / 2) * Math.PI * 2 + r() * 0.2, d = d0 + r() * 20, w = ww0 + r() * 24, h = hh * (0.6 + r() * 0.9);
            const c2 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m);
            c2.scale.set(w, h, w * 0.8);
            c2.position.set(Math.sin(a) * d, -h * 0.3, Math.cos(a) * d);
            g.add(c2);
        }
        void k;
    });
    return g;
}
export class World {
    root = new THREE.Group();
    sunOverride = null;
    lapse = null;
    lastSun = new THREE.Vector3(0, 1, 0);
    light = "night";
    pool = new Pool();
    actors = [];
    fxs = [];
    held = new HeldRig(this.root);
    rim = new THREE.DirectionalLight("#bcd4ff", 0);
    sun = new THREE.DirectionalLight("#fff1dc", 3);
    hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
    sky = makeSky();
    clouds = makeClouds();
    rfog = realFog(REAL_PRESET.day);
    occ = new Occluder();
    places;
    refs = {};
    leaf = {};
    constructor(_kit){
        const R = this.root, G = (name, o)=>(root, rig, at)=>{
                this.refs[name] = this.garden(root, rig, at, o);
            };
        this.places = new Places(R, [
            {
                name: "slope",
                at: S(0),
                build: G("slope", {
                    axis: "z",
                    frost: 0.55,
                    ground: "#97a2c8",
                    hills: [
                        "#1c2646",
                        "#232f58",
                        "#33407a"
                    ],
                    seed: 11,
                    post: true,
                    farm: true
                })
            },
            {
                name: "pump",
                at: S(1),
                build: G("pump", {
                    axis: "x",
                    frost: 0.4,
                    ground: "#98a3c8",
                    hills: [
                        "#1c2646",
                        "#232f58",
                        "#33407a"
                    ],
                    seed: 23,
                    sprinklers: true,
                    shed: true,
                    iced: true,
                    farm: true
                })
            },
            {
                name: "rows",
                at: S(2),
                build: G("rows", {
                    axis: "x",
                    frost: 0.9,
                    ground: "#a8b4d4",
                    hills: [
                        "#1c2646",
                        "#232f58",
                        "#33407a"
                    ],
                    seed: 31,
                    sprinklers: true,
                    iced: true
                })
            },
            {
                name: "sunrise",
                at: S(3),
                build: G("sunrise", {
                    axis: "x",
                    frost: 0.7,
                    ground: "#b6a58a",
                    hills: [
                        "#6a7a55",
                        "#8d8a72",
                        "#b79a8c"
                    ],
                    seed: 41,
                    iced: true,
                    farm: true
                })
            },
            {
                name: "dead",
                at: S(4),
                build: G("dead", {
                    axis: "x",
                    frost: 0.8,
                    ground: "#8e8a82",
                    hills: [
                        "#5c6a58",
                        "#6f7d70",
                        "#92a0ab"
                    ],
                    seed: 53,
                    dead: true,
                    greenHill: true
                })
            },
            {
                name: "leaf",
                at: S(5),
                build: (root, rig, at)=>this.leafWorld(root, rig, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
    }
    garden(root, rig, at, o) {
        const ref = {
            heads: []
        };
        const X = (u, v)=>o.axis === "x" ? [
                u,
                v
            ] : [
                v,
                u
            ];
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: o.ground,
            normal: 1.0
        }), o.seed, o.hills);
        const r = rng(o.seed * 7 + 1);
        const dirt = paint(o.dead ? "#3d3630" : "#4d382a", 0.95), mulch = std("#1f2229", {
            rough: 0.35,
            metal: 0.1
        });
        const leafM = o.dead ? [
            "#2b2622",
            "#352e28",
            "#241f1c"
        ].map((c)=>paint(c, 0.95, {
                flat: true
            })) : [
            "#2f7d39",
            "#3f9a45",
            "#276c34"
        ].map((c)=>paint(c, 0.9, {
                flat: true
            }));
        const flowerM = paint("#fffdf4", 0.7), centerM = paint("#ffd23f", 0.7), berryM = paint(o.dead ? "#3a1c1e" : "#d8262e", 0.55);
        const iceM = new THREE.MeshStandardMaterial({
            color: "#d4f1ff",
            roughness: 0.06,
            metalness: 0.05,
            transparent: true,
            opacity: 0,
            emissive: "#6fb2e6",
            emissiveIntensity: 0.22,
            depthWrite: false
        });
        const frostM = new THREE.MeshStandardMaterial({
            color: "#e6f2fb",
            roughness: 0.6,
            transparent: true,
            opacity: o.frost * 0.6,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2
        });
        const bL = new Batch(), bF = new Batch(), bB = new Batch(), bI = new Batch(), bD = new Batch(), bFr = new Batch();
        for (const v of BEDS){
            const [bx, bz] = X((U0 + U1) / 2, v), len = U1 - U0 + 2;
            const bed = box(o.axis === "x" ? len : 1.2, 0.2, o.axis === "x" ? 1.2 : len, dirt, bx, 0.1, bz);
            g.add(bed);
            const strip = box(o.axis === "x" ? len : 0.78, 0.02, o.axis === "x" ? 0.78 : len, mulch, bx, 0.205, bz);
            strip.castShadow = false;
            g.add(strip);
            for(let u = U0; u <= U1; u += 0.62){
                const [px, pz] = X(u + (r() - 0.5) * 0.12, v + (r() - 0.5) * 0.14), s = 0.85 + r() * 0.3;
                for(let k = 0; k < 3; k++){
                    const a = r() * 6.28, d = 0.1 * r();
                    bL.addGeo(blobGeo(0.17 * s, Math.floor(r() * 90), 0.2, o.dead ? 0.32 : 0.62), leafM[(k + Math.floor(r() * 3)) % 3], mat4(px + Math.cos(a) * d, 0.3, pz + Math.sin(a) * d, r() * 3));
                }
                if (!o.dead) {
                    if (r() < 0.55) {
                        const a = r() * 6.28;
                        bF.addGeo(new THREE.SphereGeometry(0.035, 6, 5), flowerM, mat4(px + Math.cos(a) * 0.16, 0.45, pz + Math.sin(a) * 0.16));
                        bF.addGeo(new THREE.SphereGeometry(0.015, 5, 4), centerM, mat4(px + Math.cos(a) * 0.16, 0.48, pz + Math.sin(a) * 0.16));
                    }
                    if (r() < 0.5) {
                        const a = r() * 6.28;
                        bB.addGeo(new THREE.SphereGeometry(0.052, 8, 6).scale(1, 1.2, 1), berryM, mat4(px + Math.cos(a) * 0.2, 0.34, pz + Math.sin(a) * 0.2));
                    }
                } else if (r() < 0.35) bD.addGeo(new THREE.SphereGeometry(0.04, 6, 5).scale(1, 0.7, 1), berryM, mat4(px + 0.12, 0.26, pz - 0.1));
                if (o.iced) bI.addGeo(blobGeo(0.4 * s, Math.floor(r() * 60) + 3, 0.1, 0.72), iceM, mat4(px, 0.33, pz, r() * 3));
                if (o.dead && r() < 0.6) bFr.addGeo(new THREE.CircleGeometry(0.28, 8).rotateX(-Math.PI / 2), frostM, mat4(px + (r() - 0.5) * 0.3, 0.215, pz + (r() - 0.5) * 0.3));
            }
        }
        for(let i = 0; i < 260; i++){
            const [px, pz] = X(U0 + r() * (U1 - U0), LANES[Math.floor(r() * 3)] + (r() - 0.5) * 1.7);
            bFr.addGeo(new THREE.CircleGeometry(0.06 + r() * 0.17, 6).rotateX(-Math.PI / 2).scale(1 + r() * 1.4, 1, 1), frostM, mat4(px, 0.012, pz, r() * 3));
        }
        const peb = new Batch(), pebM = paint(o.dead ? "#b9b2a6" : "#d9d0bc", 0.9, {
            flat: true
        }), strawM = paint("#d8c27a", 0.9, {
            flat: true
        }), tuf = new Batch();
        for(let i = 0; i < 420; i++){
            const [px, pz] = X(U0 - 4 + r() * (U1 - U0 + 8), -10 + r() * 22);
            peb.addGeo(blobGeo(0.04 + r() * 0.08, i, 0.3, 0.6), pebM, mat4(px, 0.03, pz, r() * 3));
        }
        for(let i = 0; i < 160; i++){
            const [px, pz] = X(U0 - 4 + r() * (U1 - U0 + 8), -10 + r() * 22);
            peb.addGeo(new THREE.BoxGeometry(0.34, 0.012, 0.025), strawM, mat4(px, 0.02, pz, r() * 3));
        }
        for(let i = 0; i < 200; i++){
            const v = BEDS[Math.floor(r() * 4)] + (r() < 0.5 ? -0.75 : 0.75), [px, pz] = X(U0 + r() * (U1 - U0), v);
            tuf.add(tuft(i, 0.35 + r() * 0.3, o.dead ? "#6f6a52" : "#4f8a3c"), mat4(px, 0, pz, r() * 3));
        }
        for(let i = 0; i < 160; i++){
            const [px, pz] = X(U0 - 8 + r() * (U1 - U0 + 16), 8.5 + r() * 14);
            tuf.add(tuft(i + 300, 0.5 + r() * 0.5, o.dead ? "#6f6a52" : "#4f8a3c"), mat4(px, 0, pz, r() * 3));
        }
        peb.build(g, {
            cast: false
        });
        tuf.build(g, {
            cast: false
        });
        bL.build(g);
        bF.build(g);
        bB.build(g);
        bD.build(g);
        bI.build(g, {
            cast: false
        });
        bFr.build(g, {
            cast: false
        });
        ref.ice = iceM;
        ref.frost = frostM;
        if (o.sprinklers) {
            const steel = std("#aeb7c2", {
                rough: 0.3,
                metal: 0.8
            }), blue = std("#2a62a8", {
                rough: 0.5
            });
            for (const [u, v] of HEADS){
                const [px, pz] = X(u, v), head = new THREE.Group();
                head.position.set(px, 0, pz);
                head.add(cyl(0.025, 0.025, 0.95, steel, 0, 0.48, 0, 8));
                const arm = new THREE.Group();
                arm.position.y = 0.97;
                arm.add(cyl(0.05, 0.05, 0.08, steel, 0, 0, 0, 10));
                arm.add(box(0.34, 0.025, 0.03, steel, 0.12, 0.03, 0));
                head.add(arm);
                head.add(box(0.14, 0.05, 0.14, blue, 0, 0.025, 0));
                g.add(inked(head));
                ref.heads.push(arm);
            }
            for (const v of LANES){
                const [px, pz] = X((U0 + U1) / 2, v + 0.55), p = cyl(0.045, 0.045, U1 - U0, blue, px, 0.06, pz, 8);
                if (o.axis === "x") p.rotation.z = Math.PI / 2;
                else p.rotation.x = Math.PI / 2;
                g.add(p);
            }
        }
        if (o.shed) {
            const wall = pbr("metal_plate", {
                tile: 2,
                tint: "#9aa3ad"
            });
            const sh = new THREE.Group();
            sh.position.set(-3, 0, -11.5);
            sh.add(box(4.4, 2.4, 3, wall, 0, 1.2, 0));
            sh.add(box(4.8, 0.18, 3.5, paint("#3a4a5a", 0.7), 0, 2.5, 0.1));
            sh.add(box(1.2, 2.0, 0.08, std("#ffcf80", {
                emissive: "#ffb45a",
                ei: 1.6
            }), -0.6, 1.0, 1.52));
            sh.add(box(1.4, 0.7, 0.9, std("#3b6ea6", {
                rough: 0.4,
                metal: 0.3
            }), 1.4, 0.35, 1.85));
            sh.add(cyl(0.3, 0.3, 0.9, std("#c8cdd4", {
                rough: 0.3,
                metal: 0.8
            }), 1.4, 1.15, 1.85, 12));
            g.add(inked(sh));
            const lv = new THREE.Group();
            lv.position.set(LEVER[0], 0, LEVER[2]);
            lv.add(cyl(0.06, 0.06, 1.1, std("#5c6470", {
                rough: 0.4,
                metal: 0.8
            }), 0, 0.55, 0, 8));
            lv.add(box(0.2, 0.12, 0.2, std("#5c6470", {
                metal: 0.8
            }), 0, 0.08, 0));
            const hand = new THREE.Group();
            hand.position.y = 1.1;
            hand.add(cyl(0.035, 0.035, 0.75, std("#d6342b", {
                rough: 0.45
            }), 0.3, 0, 0, 8).rotateZ(Math.PI / 2));
            hand.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), std("#d6342b", {
                rough: 0.45
            })).translateX(0.7));
            lv.add(hand);
            hand.name = "lever";
            ref.lever = hand;
            g.add(inked(lv));
            const tp = new THREE.Group();
            tp.name = "tarp";
            tp.position.set(TARP[0], 0, TARP[2]);
            const tarp = std("#2f6fb5", {
                rough: 0.45
            });
            for(let i = 0; i < 6; i++){
                const m = box(1.5 - i * 0.12, 0.14, 1.0 - i * 0.05, tarp, (r() - 0.5) * 0.3, 0.09 + i * 0.13, (r() - 0.5) * 0.2);
                m.rotation.y = (r() - 0.5) * 0.6;
                tp.add(m);
            }
            tp.add(cyl(0.22, 0.22, 1.5, tarp, 0, 0.95, 0, 12).rotateZ(Math.PI / 2));
            g.add(tp);
            rig.add({
                pos: [
                    at[0] + -3.6,
                    1.8,
                    at[2] - 9.6
                ],
                color: "#ffcf8a",
                intensity: 14,
                range: 11,
                per: {
                    night: {
                        k: 1
                    },
                    golden: {
                        k: 0.2
                    }
                },
                halo: {
                    size: 2.0,
                    k: 0.8
                },
                flicker: 0.06
            });
        }
        if (o.post) {
            const pt = new THREE.Group();
            pt.position.set(POST[0], 0, POST[2]);
            pt.add(box(0.12, 2.4, 0.12, paint("#6b4f33", 0.9), 0, 1.2, 0));
            const board = box(0.62, 1.9, 0.05, std("#eef2f4", {
                rough: 0.6
            }), 0, 1.45, 0.09);
            pt.add(board);
            pt.add(cyl(0.04, 0.04, 1.4, std("#d8e6ee", {
                rough: 0.1,
                opacity: 0.8
            }), 0, 1.5, 0.13, 8));
            pt.add(cyl(0.028, 0.028, 0.3, std("#d6342b", {
                rough: 0.3
            }), 0, 0.95, 0.135, 8));
            pt.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), std("#d6342b", {
                rough: 0.3
            })).translateY(0.78).translateZ(0.135));
            for(let k = 0; k < 8; k++)pt.add(box(0.14, 0.012, 0.01, std("#2a3340"), 0.12, 0.9 + k * 0.16, 0.12));
            const sign = handSign("-5°C", {
                w: 0.9,
                h: 0.45,
                bg: "#f0f4f6",
                fg: "#1f4f9a"
            });
            sign.position.set(0.0, 2.55, 0.12);
            pt.add(sign);
            g.add(inked(pt));
            rig.add({
                pos: [
                    at[0] + POST[0] + 0.6,
                    2.9,
                    at[2] + POST[2] + 1.2
                ],
                color: "#cfe0ff",
                intensity: 16,
                range: 12,
                per: {
                    night: {
                        k: 1
                    }
                },
                halo: {
                    size: 1.6,
                    k: 0.5
                }
            });
        }
        const posts = new Batch(), wood = paint("#6b4f33", 0.9), wire = std("#9aa4ae", {
            rough: 0.4,
            metal: 0.7
        });
        for(let u = U0 - 2; u <= U1 + 2; u += 2.2){
            const [px, pz] = X(u, 7.6);
            posts.addGeo(new THREE.BoxGeometry(0.1, 1.15, 0.1), wood, mat4(px, 0.57, pz));
        }
        posts.build(g);
        for (const y of [
            0.45,
            0.85
        ]){
            const [px, pz] = X((U0 + U1) / 2, 7.6), w = box(o.axis === "x" ? U1 - U0 + 4 : 0.012, 0.012, o.axis === "x" ? 0.012 : U1 - U0 + 4, wire, px, y, pz);
            g.add(w);
        }
        const nk = natureKit(), trees = new Batch();
        const nature = (name, x, z, s, yaw)=>{
            const t = nk[name].clone();
            trees.add(t, mat4(x, 0, z, yaw, s));
        };
        for(let i = 0; i < 42; i++){
            const a = r() * Math.PI * 2, d = 22 + r() * 55;
            if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue;
            nature(`pine_${1 + Math.floor(r() * 5)}`, Math.sin(a) * d, Math.cos(a) * d, 0.9 + r() * 1.4, r() * 6);
        }
        for(let i = 0; i < 16; i++){
            const a = r() * Math.PI * 2, d = 16 + r() * 30;
            nature(`tree_${1 + Math.floor(r() * 5)}`, Math.sin(a) * d, Math.cos(a) * d, 0.55 + r() * 0.5, r() * 6);
        }
        for(let i = 0; i < 12; i++){
            const [px, pz] = X(U0 + r() * (U1 - U0), 9 + r() * 5);
            nature("bush", px, pz, 1.1 + r(), r() * 6);
        }
        trees.build(g);
        if (o.farm) {
            const fh = new THREE.Group();
            fh.position.set(-26, 0, 40);
            fh.add(box(7, 3.2, 5, paint("#d8cdb4", 0.9), 0, 1.6, 0));
            const roof = box(7.8, 0.4, 5.8, paint("#8a3b2a", 0.8), 0, 3.5, 0);
            roof.rotation.z = 0;
            fh.add(roof);
            fh.add(box(7.4, 0.3, 3.2, paint("#8a3b2a", 0.8), 0, 3.9, 0));
            for (const x of [
                -2,
                0,
                2
            ])fh.add(box(0.8, 0.9, 0.06, std("#ffcf80", {
                emissive: "#ffb45a",
                ei: 1.8
            }), x, 1.7, -2.53));
            g.add(inked(fh));
            rig.add({
                pos: [
                    at[0] - 26,
                    1.8,
                    at[2] + 36
                ],
                color: "#ffcf8a",
                intensity: 30,
                range: 22,
                per: {
                    night: {
                        k: 1
                    },
                    golden: {
                        k: 0.3
                    }
                },
                halo: {
                    size: 5,
                    k: 0.7
                }
            });
        }
        if (o.greenHill) {
            const gm = paint("#4aa24a", 0.9), hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), paint("#7a9a5a", 1));
            hill.scale.set(38, 9, 30);
            hill.position.set(40, -2, -70);
            g.add(hill);
            for(let i = 0; i < 6; i++){
                const m = box(26, 0.35, 1.2, gm, 40, 6.6 + i * 0.2, -66 - i * 3.0);
                m.rotation.x = -0.18;
                g.add(m);
            }
        }
        return ref;
    }
    leafWorld(root, _rig, at) {
        void _rig;
        const g = land(root, at, std("#3d5a3a", {
            rough: 0.95
        }), 67, [
            "#2f6a3c",
            "#3f8a4a",
            "#7fb08a"
        ]);
        const r = rng(67);
        const blades = new Batch(), bm = [
            paint("#3e8f3f", 0.85, {
                flat: true
            }),
            paint("#56a64a", 0.85, {
                flat: true
            }),
            paint("#2f7a3a", 0.85, {
                flat: true
            })
        ];
        for(let i = 0; i < 160; i++){
            const a = r() * 6.28, d = 16 + r() * 36, h = 3 + r() * 9;
            if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - 0) < 0.0) continue;
            const c = new THREE.ConeGeometry(0.35 + r() * 0.4, h, 3);
            c.translate(0, h / 2, 0);
            {
                const bx = Math.sin(a) * d, bz = Math.cos(a) * d;
                if (bx > 6 && bx < 22 && bz > -4 && bz < 14) continue;
                blades.addGeo(c, bm[i % 3], mat4(bx, 0, bz, r() * 6));
            }
        }
        blades.build(g);
        const bigLeaf = paint("#4a9a45", 0.8);
        for(let i = 0; i < 9; i++){
            const a = i / 9 * Math.PI * 2 + 0.3, d = 14 + i % 3 * 7, m = box(9, 0.3, 4.5, bigLeaf, Math.sin(a) * d, 2.2 + i % 4 * 0.9, Math.cos(a) * d);
            m.rotation.set(0.5 + i % 3 * 0.12, a + 1.2, 0.3);
            g.add(m);
        }
        const peb = new Batch(), pm = paint("#cfc6b4", 0.9, {
            flat: true
        });
        for(let i = 0; i < 70; i++){
            const a = r() * 6.28, d = 6 + r() * 28;
            peb.addGeo(blobGeo(0.25 + r() * 0.45, i, 0.25, 0.6), pm, mat4(Math.sin(a) * d, 0.08, Math.cos(a) * d));
        }
        peb.build(g);
        const top = new THREE.MeshStandardMaterial({
            roughness: 0.55,
            map: ctex("leafTop", 1024, 512, (c, rr)=>{
                const gr = c.createLinearGradient(0, 0, 0, 512);
                gr.addColorStop(0, "#58b04a");
                gr.addColorStop(1, "#2f8a3c");
                c.fillStyle = gr;
                c.fillRect(0, 0, 1024, 512);
                c.strokeStyle = "rgba(210,240,170,0.8)";
                c.lineWidth = 9;
                c.beginPath();
                c.moveTo(0, 256);
                c.lineTo(1024, 256);
                c.stroke();
                c.lineWidth = 4;
                for(let i = 0; i < 12; i++){
                    const x = 60 + i * 80;
                    c.beginPath();
                    c.moveTo(x, 256);
                    c.lineTo(x + 70, i % 2 ? 40 : 470);
                    c.stroke();
                    c.beginPath();
                    c.moveTo(x, 256);
                    c.lineTo(x + 70, i % 2 ? 470 : 40);
                    c.stroke();
                }
                for(let i = 0; i < 900; i++){
                    c.fillStyle = `rgba(20,70,25,${rr() * 0.12})`;
                    c.fillRect(rr() * 1024, rr() * 512, 3, 3);
                }
            })
        });
        const side = paint("#2d7a38", 0.8), slab = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5, 4), [
            side,
            side,
            top,
            side,
            side,
            side
        ]);
        slab.position.y = 0.25;
        slab.name = "leaf";
        slab.castShadow = slab.receiveShadow = true;
        g.add(inked(slab));
        const stem = cyl(0.25, 0.32, 5, side, 5.5, 0.25, 0, 10);
        stem.rotation.z = Math.PI / 2;
        g.add(stem);
        this.leaf.drops = new THREE.MeshStandardMaterial({
            color: "#a9d8ff",
            roughness: 0.03,
            transparent: true,
            opacity: 0.6,
            depthWrite: false
        });
        const drops = new Batch();
        for(let i = 0; i < 90; i++)drops.addGeo(new THREE.SphereGeometry(0.07 + r() * 0.16, 12, 8).scale(1, 0.62, 1), this.leaf.drops, mat4((r() - 0.5) * 6.6, 0.52, (r() - 0.5) * 3.6));
        drops.build(g, {
            cast: false
        });
        const iceMat = new THREE.MeshStandardMaterial({
            color: "#d4f1ff",
            roughness: 0.07,
            metalness: 0.05,
            transparent: true,
            opacity: 0.58,
            emissive: "#6fb2e6",
            emissiveIntensity: 0.26,
            depthWrite: false
        });
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.42, 4.3).translate(0, 0.21, 0), iceMat);
        blanket.position.y = 0.5;
        blanket.name = "iceblanket";
        g.add(blanket);
        this.leaf.iceBlanket = blanket;
        const crystals = new Batch();
        for(let i = 0; i < 40; i++)crystals.addGeo(blobGeo(0.12 + r() * 0.16, i, 0.3, 0.7), iceMat, mat4((r() - 0.5) * 7, 0.93, (r() - 0.5) * 4.0));
        crystals.build(blanket, {
            cast: false
        });
        const haloM = new THREE.MeshBasicMaterial({
            color: "#ffb14a",
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false
        });
        this.leaf.halo = haloM;
        this.leaf.iceMat = iceMat;
        const glow = new THREE.PointLight("#ffa43a", 0, 9, 2);
        glow.position.set(0, 1.3, 0);
        g.add(glow);
        this.leaf.glow = glow;
        const th = new THREE.Group();
        th.position.set(THERMO[0], 0, THERMO[2]);
        th.scale.setScalar(1.45);
        th.add(box(0.5, 2.2, 0.06, std("#f2f4f5", {
            rough: 0.5
        }), 0, 1.2, 0));
        th.add(cyl(0.05, 0.05, 1.7, std("#dfeaf0", {
            rough: 0.08,
            opacity: 0.85
        }), 0, 1.25, 0.06, 10));
        th.add(cyl(0.034, 0.034, 0.95, std("#d6342b", {
            rough: 0.3,
            emissive: "#6a1410",
            ei: 0.4
        }), 0, 0.82, 0.07, 10));
        th.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), std("#d6342b", {
            rough: 0.3,
            emissive: "#6a1410",
            ei: 0.4
        })).translateY(0.33).translateZ(0.07));
        for(let k = 0; k < 10; k++)th.add(box(k === 5 ? 0.3 : 0.14, k === 5 ? 0.025 : 0.012, 0.01, std(k === 5 ? "#1f4f9a" : "#2a3340"), 0.16, 0.5 + k * 0.17, 0.065));
        const zero = handSign("0°C", {
            w: 0.95,
            h: 0.5,
            bg: "#f0f4f6",
            fg: "#1f4f9a"
        });
        zero.position.set(0, 2.62, 0.08);
        th.add(zero);
        th.name = "thermometer";
        g.add(inked(th));
        const T = new THREE.Group();
        T.position.set(SECTION_X, 0, 0);
        g.add(T);
        T.add(box(8, 10, 0.3, std("#1e3f4a", {
            rough: 0.9
        }), 0, 3.2, -1.2));
        for(let i = 0; i < 60; i++)T.add(new THREE.Mesh(new THREE.SphereGeometry(0.03 + r() * 0.04, 6, 5), std("#cfeaff", {
            emissive: "#9fd8ff",
            ei: 0.6
        })).translateX((r() - 0.5) * 7).translateY(0.3 + r() * 5.6).translateZ(-1.0));
        const iceSec = box(3.5, 0.95, 1.3, iceMat, 0, 3.95, 0);
        iceSec.name = "iceblanket2";
        T.add(iceSec);
        for(let i = 0; i < 12; i++)T.add(new THREE.Mesh(blobGeo(0.12 + r() * 0.14, i, 0.3, 0.7), iceMat).translateX((r() - 0.5) * 3.2).translateY(4.45).translateZ((r() - 0.5) * 0.9));
        T.add(box(3.5, 0.2, 1.3, std("#2d7a38", {
            rough: 0.7
        }), 0, 3.37, 0));
        const wall = std("#3f9a45", {
            rough: 0.6
        }), liquid = std("#a8e6ff", {
            rough: 0.15,
            emissive: "#5fd0ff",
            ei: 0.75
        });
        const cells = [
            [
                -1.0,
                2.8
            ],
            [
                0,
                2.8
            ],
            [
                1.0,
                2.8
            ],
            [
                -0.5,
                2.15
            ],
            [
                0.5,
                2.15
            ],
            [
                -1.0,
                1.5
            ],
            [
                0,
                1.5
            ],
            [
                1.0,
                1.5
            ]
        ];
        for (const [cx, cy] of cells){
            const cell = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 14).scale(1, 0.84, 0.62), wall);
            cell.position.set(cx, cy, 0.05);
            cell.name = "cell";
            T.add(cell);
            T.add(new THREE.Mesh(new THREE.SphereGeometry(0.43, 16, 12).scale(1, 0.82, 0.5), liquid).translateX(cx).translateY(cy).translateZ(0.2));
        }
        T.add(box(3.5, 0.2, 1.3, std("#2d7a38", {
            rough: 0.7
        }), 0, 0.85, 0));
        return {
            tick: ()=>{}
        };
    }
    actor(i) {
        while(this.actors.length <= i)this.actors.push(new Actor(this.root));
        return this.actors[i];
    }
    fx(i) {
        while(this.fxs.length <= i)this.fxs.push(new Fx(this.root));
        return this.fxs[i];
    }
    animate(place, f) {
        const i = PI(place), a = A[i], ref = this.refs[place];
        if (place === "pump" || place === "rows") {
            const on = place === "pump" ? f >= a + 132 : f <= a + 112;
            for (const h of ref.heads)h.rotation.y = on ? f * 0.35 : 0;
            if (ref.ice) ref.ice.opacity = place === "pump" ? 0.5 * lapse(f, a + 140, a + FR[i], "in") : 0.5 * lapse(f, a + 2, a + 100, "out");
            if (ref.lever) ref.lever.rotation.z = -0.95 * lapse(f, a + 96, a + 150, "inout");
        } else if (place === "sunrise") {
            if (ref.ice) ref.ice.opacity = 0.62 * (1 - lapse(f, a + 12, a + 150, "inout"));
            if (ref.frost) ref.frost.opacity = 0.42 * (1 - lapse(f, a + 12, a + 150));
        } else if (place === "leaf") {
            const L = this.leaf, ice = lapse(f, A[5] + 18, A[5] + 106, "out"), warm = lapse(f, A[5] + 108, A[5] + 135, "inout") * (1 - lapse(f, A[5] + 235, A[5] + 290, "inout")), pulse = 0.82 + 0.18 * Math.sin(f * 0.33);
            if (L.iceBlanket) {
                L.iceBlanket.scale.y = Math.max(0.03, ice);
                L.iceBlanket.visible = ice > 0.02;
            }
            if (L.drops) L.drops.opacity = 0.62 * (1 - ice * 0.9);
            if (L.glow) L.glow.intensity = 7 * warm * pulse;
            if (L.iceMat) {
                L.iceMat.emissive.set("#6fb2e6").lerp(new THREE.Color("#ffa24a"), warm);
                L.iceMat.emissiveIntensity = 0.26 + 0.5 * warm * pulse;
            }
        }
    }
    update(id, f, cam, scene) {
        const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], c = camAt(id, f);
        const LT = lightingAt({
            SHOTS,
            skyAt
        }, id, f, REAL_PRESET), P = LT.P;
        cam.position.set(...c.pos);
        cam.up.set(0, 1, 0);
        cam.lookAt(...c.look);
        cam.fov = c.fov;
        cam.near = 0.05;
        cam.far = 2500;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        cam.layers.enable(NOINK);
        const focus = new THREE.Vector3(...c.look), az = rad(LT.sun[0]), el = rad(LT.sun[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
        this.sun.position.copy(focus).addScaledVector(sunDir, 150);
        this.sun.target.position.copy(focus);
        const sc = this.sun.shadow.camera;
        sc.left = -50;
        sc.right = 50;
        sc.top = 50;
        sc.bottom = -50;
        sc.near = 20;
        sc.far = 320;
        sc.updateProjectionMatrix();
        this.sun.shadow.bias = L.bias;
        this.sun.shadow.normalBias = L.normalBias * 3;
        this.sun.color.set(P.sunCol);
        this.sun.intensity = P.sunI * (s.light === "night" ? 2.3 : 1);
        const FL = FILL[s.light];
        this.hemi.color.set(FL.sky);
        this.hemi.groundColor.set(FL.ground);
        this.hemi.intensity = FL.hemi;
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        this.rim.color.set(FL.rim);
        this.rim.intensity = FL.rimI;
        this.lastSun.copy(sunDir);
        this.light = s.light;
        this.places.show([
            {
                name: s.place,
                light: s.light
            }
        ], t, cam.position);
        this.animate(s.place, f);
        this.occ.apply(TAKE.occluderAt(f));
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.rfog.color.set(P.fog);
        this.rfog.density = P.fogDensity * 1.2;
        scene.fog = this.rfog;
        scene.background = null;
        CHAR.uCharTint.value.set(...L.charTint);
        CHAR.uCharShade.value = L.charShade;
        CHAR.uGrad.value = L.charGrad;
        CHAR.uBodyGrad.value = L.bodyGrad;
        CHAR.uSideTint.value.set(...L.sideTint);
        CARD_K.uGain.value = P.cardGain;
        setCardLight(P, sunDir);
        const st = stage(id, t, cam.position), used = [];
        st.places.forEach((p, i)=>{
            const a = this.actor(i), [w, h, k] = p.size ?? [
                300,
                500,
                0.5
            ];
            a.r = this.pool.req(p.key, w, h, k, p.draw);
            a.mesh.visible = true;
            a.mesh.position.set(p.x, p.y, p.z);
            setPush(a.mat, p.push ?? PUSH_STAND * (p.scale ?? 1));
            a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
            a.mesh.scale.set((p.scale ?? 1) * (p.squash?.[0] ?? 1), (p.scale ?? 1) * (p.squash?.[1] ?? 1), p.scale ?? 1);
            a.mesh.castShadow = L.actorShadow;
            used.push(a);
        });
        for(let i = st.places.length; i < this.actors.length; i++)this.actors[i].mesh.visible = false;
        const fused = [];
        st.fx.forEach((p, i)=>{
            const e = this.fx(i);
            e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
            e.use(!!p.soft);
            e.mesh.visible = true;
            e.mesh.position.set(p.x, p.y, p.z);
            e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
            e.mesh.scale.set(p.w, p.h, 1);
            fused.push(e);
        });
        for(let i = st.fx.length; i < this.fxs.length; i++)this.fxs[i].mesh.visible = false;
        this.held.update(st.held);
        this.pool.flush();
        for (const a of used)a.bind();
        for (const e of fused)e.bind();
        return focus;
    }
}
