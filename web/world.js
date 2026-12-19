import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt, skyAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { CHAR } from "./shade.js";
import { NOINK } from "./ink.js";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real.js";
import { lightingAt } from "./skymix.js";
import { Places } from "./places.js";
import { Occluder } from "./occluder.js";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast.js";
import { pbr } from "./pbr.js";
import { paint } from "./diorama.js";
import { rng } from "./paint.js";
import { FxSystem, SmokePlume, Flame, SMOKE, FX_ON } from "./fx.js";
import { POT } from "./choreo.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const loadKit = async ()=>({});
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const smooth = (x)=>{
    const u = clamp01(x);
    return u * u * (3 - 2 * u);
};
const FILL = {
    day: {
        sky: "#5f9dff",
        ground: "#8fe04f",
        hemi: 0.28,
        rim: "#6fe0ff",
        rimI: 0.9
    },
    golden: {
        sky: "#8b5fe0",
        ground: "#ff9244",
        hemi: 0.26,
        rim: "#ff5aa5",
        rimI: 1.0
    },
    indoor: {
        sky: "#dcecff",
        ground: "#b49a78",
        hemi: 0.2,
        rim: "#bcd4ff",
        rimI: 0.5
    },
    night: {
        sky: "#4a5cc0",
        ground: "#30283a",
        hemi: 0.3,
        rim: "#8aa4ff",
        rimI: 0.8
    }
};
const mesh = (g, m, cast = true, recv = true)=>{
    const o = new THREE.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = recv;
    return o;
};
const put = (o, x, y, z, ry = 0)=>{
    o.position.set(x, y, z);
    o.rotation.y = ry;
    return o;
};
const bx = (g, w, h, d, m, x, y, z, ry = 0)=>{
    const o = put(mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, ry);
    g.add(o);
    return o;
};
const cy = (g, r0, r1, h, m, x, y, z, seg = 14)=>{
    const o = put(mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m), x, y, z);
    g.add(o);
    return o;
};
const W = (at, x, y, z)=>[
        at[0] + x,
        at[1] + y,
        at[2] + z
    ];
function land(root, at, ground, seed, hillColor) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), ground);
    plane.receiveShadow = true;
    g.add(plane);
    const r = rng(seed), m = paint(hillColor, 1);
    for(let i = 0; i < 18; i++){
        const a = i / 18 * Math.PI * 2 + r() * 0.2, d = 120 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d);
        g.add(c);
    }
    return g;
}
function palm(g, x, z, h, seed, trunkR = 0.28) {
    const r = rng(seed), trunk = paint("#4a3b2e", 1), fib = paint("#1f1a17", 1), leaf = paint("#4f7a3a", 0.9), leaf2 = paint("#6b9a48", 0.9);
    const t = cy(g, trunkR * 1.15, trunkR * 0.8, h, trunk, x, h / 2, z, 12);
    void t;
    for(let y = 0.6; y < h - 0.3; y += 0.7)cy(g, trunkR * 1.2, trunkR * 1.2, 0.16, fib, x, y, z, 12);
    for(let i = 0; i < 12; i++){
        const fr = new THREE.Group();
        fr.position.set(x, h, z);
        fr.rotation.order = "YXZ";
        fr.rotation.y = i / 12 * Math.PI * 2 + r() * 0.3;
        fr.rotation.x = 0.12 + r() * 0.35;
        const rib = mesh(new THREE.BoxGeometry(0.1, 0.05, 3.6), paint("#3f5f2c", 0.9));
        rib.position.z = 1.8;
        fr.add(rib);
        const blade = mesh(new THREE.BoxGeometry(0.9, 0.025, 3.2), i % 2 ? leaf : leaf2);
        blade.position.z = 1.9;
        fr.add(blade);
        g.add(fr);
    }
}
const bumbung = (g, x, y, z)=>{
    const t = cy(g, 0.055, 0.055, 0.5, paint("#c9ad62", 0.7), x, y, z, 10);
    t.rotation.z = 0.08;
    return t;
};
export const foamH = (f)=>{
    if (f < 205) return 0.045 + 0.03 * Math.abs(Math.sin(f * 0.33)) + 0.015 * Math.sin(f * 0.9);
    if (f < 290) return 0.06 + 0.74 * smooth((f - 205) / 85) ** 0.9;
    if (f < 430) return 0.8 + 0.18 * smooth((f - 290) / 140);
    if (f < 940) return 0.98 + 0.018 * Math.sin(f * 0.21) + 0.012 * Math.sin(f * 0.47);
    if (f < 1040) {
        const u = (f - 940) / 100;
        return 0.05 + 0.93 * (1 - smooth(u)) ** 1.4;
    }
    return 0.04 + 0.012 * Math.abs(Math.sin(f * 0.25));
};
export class World {
    root = new THREE.Group();
    sunOverride = null;
    lapse = null;
    lastSun = new THREE.Vector3(0, 1, 0);
    light = "day";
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
    fx = null;
    constructor(_kit){
        const R = this.root;
        this.places = new Places(R, [
            {
                name: "dapur",
                at: S(0),
                build: (root, rig, at)=>this.dapur(root, rig, at)
            },
            {
                name: "kebun",
                at: S(1),
                build: (root, _rig, at)=>{
                    this.kebun(root, at);
                }
            },
            {
                name: "gudang",
                at: S(2),
                build: (root, rig, at)=>{
                    this.gudang(root, rig, at);
                }
            },
            {
                name: "halaman",
                at: S(3),
                build: (root, rig, at)=>{
                    this.halaman(root, rig, at);
                }
            },
            {
                name: "mikro",
                at: S(4),
                build: (root, rig, at)=>this.mikro(root, rig, at)
            },
            {
                name: "cetak",
                at: S(5),
                build: (root, rig, at)=>{
                    this.cetak(root, rig, at);
                }
            },
            {
                name: "lapak",
                at: S(6),
                build: (root, rig, at)=>{
                    this.lapak(root, rig, at);
                }
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
        if (FX_ON) {
            const fx = this.fx = new FxSystem(R), px = POT[0], pz = POT[1];
            new SmokePlume(fx, {
                tone: SMOKE.wood,
                n: 26,
                life: 5.5,
                origin: ()=>[
                        px + 0.1,
                        0.9,
                        pz
                    ],
                wind: ()=>[
                        -0.15,
                        0,
                        0.35
                    ],
                jet: 0.5,
                buoy: 0.55,
                drag: 1.1,
                r0: 0.3,
                r1: 1.9,
                spread: 1.2,
                seed: 3,
                power: (ts)=>ts < 1.5 ? 1 : 0.85
            });
            new SmokePlume(fx, {
                tone: SMOKE.steam,
                n: 14,
                life: 3.2,
                origin: ()=>[
                        px,
                        0.62,
                        pz
                    ],
                wind: ()=>[
                        0,
                        0,
                        0.2
                    ],
                jet: 0.35,
                buoy: 0.5,
                drag: 1.2,
                r0: 0.18,
                r1: 0.9,
                spread: 0.5,
                seed: 9,
                power: (ts)=>ts < 940 / FPS ? 1 : 0.45
            });
            new Flame(fx, {
                pos: [
                    px,
                    0.04,
                    pz + 0.85
                ],
                height: 0.5,
                radius: 0.26,
                tongues: 4,
                embers: 8,
                seed: 4,
                per: {
                    indoor: 1,
                    golden: 0,
                    day: 0,
                    night: 0
                }
            });
        }
    }
    dapur(root, rig, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#b9a68a",
            normal: 1.0
        }), 11, "#5f7f4f");
        const plank = pbr("planks", {
            tile: 3,
            tint: "#b08a60",
            normal: 0.9
        }), wall = pbr("planks", {
            tile: 2.2,
            tint: "#9c7850",
            normal: 0.9
        });
        const floor = mesh(new THREE.PlaneGeometry(14, 9.5).rotateX(-Math.PI / 2), pbr("dirt", {
            tile: 2.6,
            tint: "#8a7358",
            normal: 1.1
        }), false, true);
        floor.position.set(0, 0.012, -1.25);
        g.add(floor);
        bx(g, 14.6, 3.3, 0.22, wall, 0, 1.65, -6.0);
        bx(g, 0.22, 3.3, 9.2, wall, -7.2, 1.65, -1.4);
        bx(g, 0.22, 3.3, 9.2, wall, 7.2, 1.65, -1.4);
        bx(g, 15.6, 0.22, 11, pbr("roof_tiles", {
            tile: 2.2,
            tint: "#8c7348",
            normal: 0.8
        }), 0, 3.4, -1.5);
        for (const z of [
            -5.5,
            -3,
            -0.5,
            2
        ])bx(g, 15, 0.16, 0.16, paint("#5a4028", 0.9), 0, 3.25, z);
        for (const x of [
            -7,
            -3.5,
            0,
            3.5,
            7
        ])bx(g, 0.16, 0.16, 10.4, paint("#5a4028", 0.9), x, 3.25, -1.5);
        const clay = paint("#8a5a3c", 0.95), [px, pz] = POT;
        cy(g, 0.95, 0.85, 0.3, clay, px, 0.15, pz, 24);
        bx(g, 0.62, 0.26, 0.3, paint("#1b1210", 1), px, 0.14, pz + 0.82);
        const prof = [
            [
                0,
                0
            ],
            [
                0.2,
                0.012
            ],
            [
                0.4,
                0.05
            ],
            [
                0.55,
                0.11
            ],
            [
                0.68,
                0.2
            ],
            [
                0.75,
                0.3
            ]
        ].map(([r, y])=>new THREE.Vector2(r, y));
        const wok = mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({
            color: "#2b2724",
            roughness: 0.5,
            metalness: 0.7,
            side: THREE.DoubleSide
        }));
        wok.position.set(px, 0.28, pz);
        g.add(wok);
        const lip = mesh(new THREE.TorusGeometry(0.75, 0.025, 8, 40).rotateX(Math.PI / 2), paint("#3a3430", 0.4, {
            metal: 0.7
        }));
        lip.position.set(px, 0.58, pz);
        g.add(lip);
        const nira = mesh(new THREE.CircleGeometry(0.68, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
            color: "#c9852a",
            roughness: 0.25,
            emissive: "#6a3a08",
            emissiveIntensity: 0.45
        }), false, true);
        nira.position.set(px, 0.48, pz);
        g.add(nira);
        const foam = new THREE.Group();
        foam.position.set(px, 0.48, pz);
        g.add(foam);
        foam.add(mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({
            color: "#fff4de",
            roughness: 0.55,
            emissive: "#6a4a20",
            emissiveIntensity: 0.12
        })));
        const r = rng(77), N = 110, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({
            color: "#fffaf0",
            roughness: 0.35,
            emissive: "#7a5a2a",
            emissiveIntensity: 0.1
        }), N), mtx = new THREE.Matrix4();
        for(let i = 0; i < N; i++){
            const u = r(), v = r() * Math.PI * 2, el = Math.acos(u ** 0.7), s = 0.07 + r() * 0.1, rr = 1 - s * 0.3;
            mtx.compose(new THREE.Vector3(Math.sin(el) * Math.cos(v) * rr, Math.cos(el) * rr, Math.sin(el) * Math.sin(v) * rr), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.9, s));
            bub.setMatrixAt(i, mtx);
        }
        bub.castShadow = true;
        foam.add(bub);
        const speck = paint("#f7f0e2", 0.95), specks = [], rs = rng(5);
        for(let i = 0; i < 36; i++){
            const s = mesh(new THREE.SphereGeometry(0.022 + rs() * 0.014, 6, 5), speck, false, false);
            s.visible = false;
            g.add(s);
            specks.push(s);
        }
        const seeds = specks.map(()=>[
                rs(),
                rs(),
                rs()
            ]);
        bx(g, 5.2, 0.08, 0.5, paint("#6a4a2a", 0.9), -2.6, 1.55, -5.7);
        bx(g, 5.2, 0.08, 0.5, paint("#6a4a2a", 0.9), -2.6, 2.3, -5.7);
        const rj = rng(3);
        for(let i = 0; i < 9; i++){
            cy(g, 0.14, 0.12, 0.3 + rj() * 0.12, paint(i % 3 ? "#b86a3a" : "#7f8a5a", 0.8), -4.9 + i * 0.58, 1.74, -5.7, 12);
            cy(g, 0.12, 0.1, 0.26, paint("#d8c08a", 0.8), -4.9 + i * 0.58, 2.47, -5.7, 12);
        }
        for(let i = 0; i < 14; i++){
            const l = put(mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.5, 8), paint(i % 2 ? "#6a4a2e" : "#7a5634", 1)), -6.0 + i % 3 * 0.2, 0.1 + Math.floor(i / 3) * 0.17, -4.4 + i % 3 * 0.05, 0);
            l.rotation.set(Math.PI / 2, 0, 0.05 * i);
            g.add(l);
        }
        cy(g, 0.42, 0.4, 0.8, paint("#3b5a7a", 0.5), 5.4, 0.4, -4.6, 16);
        cy(g, 0.4, 0.4, 0.06, paint("#2a3f58", 0.5), 5.4, 0.82, -4.6, 16);
        for (const x of [
            4.2,
            4.9,
            6.0
        ]){
            const t = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), paint("#cdb27a", 0.9));
            t.position.set(x, 1.05, -5.85);
            t.rotation.x = Math.PI / 2 - 0.15;
            g.add(t);
        }
        for(let i = 0; i < 5; i++)cy(g, 0.04, 0.04, 1.0 + i % 2 * 0.3, paint("#a7c25a", 0.9), -1.2 + i * 0.5, 2.7, -5.4, 8);
        bx(g, 1.4, 0.42, 0.45, paint("#8a6a44", 0.9), -3.2, 0.21, -1.5);
        rig.add({
            pos: W(at, px, 0.55, pz + 0.95),
            color: "#ff8a2a",
            intensity: 18,
            range: 11,
            decay: 2,
            flicker: 0.35,
            halo: {
                size: 1.5
            },
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, px, 2.0, pz + 2.0),
            color: "#ffd9a0",
            intensity: 10,
            range: 14,
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        const tmpM = new THREE.Matrix4();
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS), H = foamH(f), wob = 1 + 0.025 * Math.sin(f * 0.3) * (f < 205 || f > 1040 ? 0.4 : 1);
                foam.scale.set(0.69 * wob, Math.max(0.02, H), 0.69 * wob);
                foam.visible = true;
                void tmpM;
                const t0 = 616;
                specks.forEach((s, i)=>{
                    const u = (f - t0 + seeds[i][0] * 6) / 20;
                    if (u <= 0 || f > 1000) {
                        s.visible = false;
                        return;
                    }
                    const hx = px - 0.3, hy = 1.12, hz = pz, ex = px + (seeds[i][1] - 0.5) * 1.0, ez = pz + (seeds[i][2] - 0.5) * 1.0, d = Math.hypot(ex - px, ez - pz), tip = 0.48 + foamH(f) * Math.sqrt(Math.max(0, 1 - (d / 0.7) ** 2));
                    const k = clamp01(u);
                    s.position.set(hx + (ex - hx) * k, hy + (tip - hy) * k + 0.28 * Math.sin(Math.PI * k), hz + (ez - hz) * k);
                    s.visible = true;
                });
            }
        };
    }
    kebun(root, at) {
        const g = land(root, at, pbr("grass", {
            tile: 4,
            tint: "#c9d7a6",
            normal: 0.8
        }), 23, "#5d7a52");
        palm(g, 0, 0, 7.2, 1, 0.3);
        const wood = paint("#c9ad62", 0.7), dark = paint("#8f7a3a", 0.8);
        for (const x of [
            -0.24,
            0.24
        ])cy(g, 0.032, 0.032, 5.4, wood, x, 2.7, 0.92, 8);
        for(let y = 0.3; y < 5.2; y += 0.3){
            const r = cy(g, 0.022, 0.022, 0.52, dark, 0, y, 0.92, 8);
            r.rotation.z = Math.PI / 2;
        }
        for (const y of [
            1.2,
            2.7,
            4.2
        ]){
            const b = bx(g, 0.07, 0.07, 0.72, wood, 0, y, 0.6);
            void b;
        }
        bumbung(g, 0.38, 6.55, 0.25);
        bumbung(g, -0.3, 6.45, 0.3);
        const fl = mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.0, 8), paint("#7a6a3a", 0.9));
        fl.position.set(0.1, 6.9, 0.35);
        fl.rotation.z = 0.5;
        g.add(fl);
        const r = rng(41);
        for(let i = 0; i < 9; i++){
            const a = i / 9 * Math.PI * 2 + r() * 0.5, d = 6 + r() * 9;
            palm(g, Math.sin(a) * d, -Math.cos(a) * d - 2, 6 + r() * 3, 10 + i, 0.26 + r() * 0.05);
        }
        for(let i = 0; i < 40; i++){
            const a = r() * Math.PI * 2, d = 2 + r() * 14, t = mesh(new THREE.ConeGeometry(0.12 + r() * 0.1, 0.5 + r() * 0.5, 5), paint(r() > 0.5 ? "#5d8a3a" : "#7aa04a", 1), false, true);
            t.position.set(Math.sin(a) * d, 0.25, Math.cos(a) * d - 3);
            g.add(t);
        }
    }
    gudang(root, rig, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#a8957a",
            normal: 1.0
        }), 29, "#4d6a45");
        const wall = pbr("planks", {
            tile: 2.2,
            tint: "#957048",
            normal: 0.9
        });
        bx(g, 11, 3.0, 0.2, wall, 0, 1.5, -5.0);
        bx(g, 0.2, 3.0, 7.6, wall, -5.5, 1.5, -1.2);
        bx(g, 0.2, 3.0, 7.6, wall, 5.5, 1.5, -1.2);
        bx(g, 12, 0.2, 8.2, pbr("roof_tiles", {
            tile: 2,
            tint: "#7c6840",
            normal: 0.8
        }), 0, 3.1, -1.0);
        for (const x of [
            -5.4,
            5.4
        ])bx(g, 0.2, 3.0, 0.2, paint("#5a4028", 0.9), x, 1.5, 2.8);
        bx(g, 2.3, 0.07, 0.95, paint("#8a6a44", 0.9), -0.2, 0.84, -3.2);
        for (const [x, z] of [
            [
                -1.25,
                -3.6
            ],
            [
                1.0,
                -3.6
            ],
            [
                -1.25,
                -2.8
            ],
            [
                1.0,
                -2.8
            ]
        ])bx(g, 0.1, 0.84, 0.1, paint("#6a4a2a", 0.9), x, 0.42, z);
        cy(g, 0.42, 0.34, 0.3, pbr("planks", {
            tile: 1,
            tint: "#c9a574"
        }), -0.1, 1.03, -3.2, 18);
        const heap = mesh(new THREE.SphereGeometry(0.4, 18, 10), paint("#f7f0e2", 0.95));
        heap.scale.set(1, 0.55, 1);
        heap.position.set(-0.1, 1.2, -3.2);
        g.add(heap);
        bx(g, 0.5, 0.05, 0.22, paint("#7a5a38", 0.9), 0.75, 0.9, -3.1);
        cy(g, 0.07, 0.07, 0.22, paint("#8a6a44", 0.9), 0.75, 0.97, -3.1, 10);
        const r = rng(6), husk = [
            paint("#6a4a2a", 0.95),
            paint("#7a5a34", 0.95),
            paint("#5a3f22", 0.95)
        ];
        for(let i = 0; i < 70; i++){
            const a = r() * Math.PI * 2, d = r() * 1.5, y = 0.12 + (1.5 - d) * 0.28 * r(), c = mesh(new THREE.SphereGeometry(0.12 + r() * 0.03, 10, 8), husk[i % 3]);
            c.position.set(-3.6 + Math.sin(a) * d, y, -3.5 + Math.cos(a) * d * 0.8);
            g.add(c);
        }
        for(let i = 0; i < 5; i++){
            const sk = mesh(new THREE.BoxGeometry(0.7, 0.55, 0.4), paint(i % 2 ? "#cdb98a" : "#b9a37a", 0.95));
            sk.position.set(3.4 + i % 2 * 0.1, 0.28 + Math.floor(i / 2) * 0.5, -4.2 + i % 2 * 0.45);
            sk.rotation.y = i * 0.2;
            g.add(sk);
        }
        for(let i = 0; i < 6; i++)cy(g, 0.05, 0.05, 0.9, paint("#6a8a3a", 0.9), -4 + i * 0.3, 2.65, -4.7, 8);
        rig.add({
            pos: W(at, -0.2, 2.0, -2.6),
            color: "#ffb86a",
            intensity: 14,
            range: 10,
            flicker: 0.12,
            halo: {
                size: 0.9
            },
            per: {
                golden: {
                    k: 1
                }
            }
        });
    }
    halaman(root, rig, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#9a8a72",
            normal: 1.0
        }), 37, "#2c3e3c");
        const wall = pbr("planks", {
            tile: 2.4,
            tint: "#8c6a46",
            normal: 0.9
        });
        bx(g, 3.8, 3.0, 0.3, wall, -2.6, 1.5, -6.0);
        bx(g, 3.8, 3.0, 0.3, wall, 2.6, 1.5, -6.0);
        bx(g, 1.4, 0.9, 0.3, wall, 0, 2.55, -6.0);
        bx(g, 1.4, 2.1, 0.1, new THREE.MeshBasicMaterial({
            color: "#ffb15e"
        }), 0, 1.05, -6.35);
        bx(g, 9.5, 0.2, 3.4, pbr("roof_tiles", {
            tile: 2,
            tint: "#7c6840",
            normal: 0.8
        }), 0, 3.25, -5.0);
        bx(g, 2.2, 0.2, 0.9, paint("#6a4a2a", 0.9), 0, 0.1, -5.2);
        bx(g, 2.2, 0.2, 0.9, paint("#6a4a2a", 0.9), 0, 0.2, -5.6);
        cy(g, 0.12, 0.1, 0.34, paint("#e8c874", 0.5), -1.8, 2.1, -5.3, 10);
        for(let i = 0; i < 14; i++)bx(g, 0.1, 1.2, 0.08, paint("#9a8a5a", 0.9), -6.5 + i * 0.5, 0.6, -2.5);
        bx(g, 7, 0.06, 0.06, paint("#7a6a3a", 0.9), -3.0, 0.95, -2.5);
        const r = rng(9);
        for (const [x, z, h] of [
            [
                -9,
                -5,
                7
            ],
            [
                8.5,
                -7,
                6.5
            ],
            [
                -12,
                -12,
                8
            ],
            [
                13,
                -12,
                7.5
            ]
        ])palm(g, x, z, h, 20 + Math.round(r() * 30), 0.28);
        rig.add({
            pos: W(at, -1.8, 2.0, -5.0),
            color: "#ffb35a",
            intensity: 11,
            range: 9,
            flicker: 0.25,
            halo: {
                size: 0.9
            },
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, 0.2, 1.5, -5.4),
            color: "#ffc68a",
            intensity: 16,
            range: 11,
            flicker: 0.1,
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, 0.4, 6, 2),
            color: "#9fb4ff",
            intensity: 5,
            range: 16,
            per: {
                night: {
                    k: 1
                }
            }
        });
    }
    mikro(root, rig, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const c = document.createElement("canvas");
        c.width = 8;
        c.height = 256;
        const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, "#1c1230");
        gr.addColorStop(0.55, "#5a3a3a");
        gr.addColorStop(0.82, "#c98a45");
        gr.addColorStop(1, "#6a4020");
        x.fillStyle = gr;
        x.fillRect(0, 0, 8, 256);
        const bgTex = new THREE.CanvasTexture(c);
        const bg = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({
            map: bgTex,
            side: THREE.BackSide,
            fog: false,
            depthWrite: false
        }));
        bg.renderOrder = -10;
        g.add(bg);
        const floor = mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
            color: "#4a2a0e",
            roughness: 0.15,
            metalness: 0.3,
            emissive: "#2a1404",
            emissiveIntensity: 0.3
        }), false, true);
        g.add(floor);
        const HR = 1.2, HY = 1.1, hero = new THREE.Vector3(0, HY, 0);
        const shellMat = new THREE.MeshStandardMaterial({
            color: "#ffe9c4",
            transparent: true,
            opacity: 0.24,
            roughness: 0.1,
            emissive: "#ffd9a0",
            emissiveIntensity: 0.07,
            depthWrite: false
        });
        const heroM = mesh(new THREE.SphereGeometry(HR, 48, 32), shellMat, false, false);
        heroM.position.copy(hero);
        g.add(heroM);
        const NB = 260, r = rng(12), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({
            color: "#7a5af0",
            emissive: "#4a32c0",
            emissiveIntensity: 0.7,
            roughness: 0.4
        }), NB);
        const bd = Array.from({
            length: NB
        }, (_, i)=>({
                th: Math.acos(1 - 2 * ((i + 0.5) / NB) ** 1.0 * 0.999),
                ph: i * 2.399963 + r() * 0.2,
                t0: 40 + i / NB * 140 + r() * 8
            }));
        g.add(beads);
        const oilMat = new THREE.MeshStandardMaterial({
            color: "#ffd23f",
            emissive: "#d08a10",
            emissiveIntensity: 0.55,
            roughness: 0.2,
            transparent: true,
            opacity: 0.85
        });
        const drops = Array.from({
            length: 7
        }, (_, i)=>{
            const m = mesh(new THREE.SphereGeometry(0.14 + i % 3 * 0.03, 14, 10), oilMat, false, false);
            g.add(m);
            return {
                m,
                x: (r() - 0.5) * 0.9,
                z: (r() - 0.5) * 0.9,
                t0: 205 + i * 9,
                dur: 60 + i % 3 * 5
            };
        });
        const caps = Array.from({
            length: 14
        }, (_, k)=>{
            const a = 0.12 + k / 13 * 1.55, m = mesh(new THREE.SphereGeometry(HR + 0.014, 40, 10, 0, Math.PI * 2, 0, a), oilMat, false, false);
            m.position.copy(hero);
            m.visible = false;
            g.add(m);
            return {
                m,
                a
            };
        });
        const NN = 130, nb = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), shellMat, NN), list = [];
        for(let tries = 0; list.length < NN && tries < 4000; tries++){
            const a = r() * Math.PI * 2, d = 1.9 + r() * 6.2, rr = 0.34 + r() * 0.55, px = Math.sin(a) * d, pz = Math.cos(a) * d;
            if (pz > 0.6 || list.some((b)=>Math.hypot(b.x - px, b.z - pz) < b.r + rr - 0.12) || Math.hypot(px, pz) < HR + rr - 0.1) continue;
            list.push({
                x: px,
                y: rr * 0.85,
                z: pz,
                r: rr,
                pop: 418 + Math.hypot(px, pz) / 8 * 56 + r() * 8
            });
        }
        g.add(nb);
        rig.add({
            pos: W(at, 2.5, 6, 4),
            color: "#fff0d8",
            intensity: 26,
            range: 30,
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, -3, 3, -2),
            color: "#ffb870",
            intensity: 12,
            range: 20,
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Vv = new THREE.Vector3(), Sv = new THREE.Vector3();
        const popScale = (f, pf)=>f < pf ? 1 : f < pf + 5 ? f - pf < 2 ? 1 + 0.14 * ((f - pf) / 2) : 1.14 * (1 - (f - pf - 2) / 3) : 0;
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS) - 1100, HP = 410, heroS = popScale(f, HP);
                heroM.visible = heroS > 0;
                heroM.scale.setScalar(Math.max(0.001, heroS));
                for(let i = 0; i < NB; i++){
                    const b = bd[i], grow = smooth((f - b.t0) / 8), slide = smooth((f - 285 - i % 7 * 2) / 110), th = Math.min(Math.PI - 0.05, b.th + slide * 1.4 * (1 - b.th / Math.PI)), gone = f >= HP ? 0 : 1 - smooth((f - 360) / 40) * (b.th < 1.9 ? 1 : 0.4);
                    const s = 0.05 * grow * gone;
                    Vv.set(Math.sin(th) * Math.cos(b.ph) * (HR - 0.01), HY + Math.cos(th) * (HR - 0.01), Math.sin(th) * Math.sin(b.ph) * (HR - 0.01));
                    Sv.setScalar(Math.max(0.0001, s));
                    M.compose(Vv, Q, Sv);
                    beads.setMatrixAt(i, M);
                }
                beads.instanceMatrix.needsUpdate = true;
                for (const d of drops){
                    const u = (f - d.t0) / d.dur;
                    d.m.visible = u > 0 && u < 1.0 && f < HP;
                    if (d.m.visible) {
                        const e = u * u;
                        d.m.position.set(d.x * (1 - e * 0.8), 7.5 + (HY + HR - 7.5 + 0.1) * e, d.z * (1 - e * 0.8));
                        d.m.scale.setScalar(1 - 0.4 * e);
                    }
                }
                const al = f < 285 || f >= HP ? 0 : 0.1 + 1.55 * smooth((f - 285) / 110);
                let on = -1;
                caps.forEach((c, k)=>{
                    if (c.a <= al + 0.02 && al > 0) on = k;
                });
                caps.forEach((c, k)=>{
                    c.m.visible = k === on;
                });
                list.forEach((b, i)=>{
                    const s = popScale(f, b.pop) * b.r;
                    Vv.set(b.x, b.y, b.z);
                    Sv.setScalar(Math.max(0.0001, s));
                    M.compose(Vv, Q, Sv);
                    nb.setMatrixAt(i, M);
                });
                nb.count = list.length;
                nb.instanceMatrix.needsUpdate = true;
            }
        };
    }
    cetak(root, rig, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#8f7f68",
            normal: 1.0
        }), 61, "#2a3a36");
        const wood = paint("#7a5632", 0.9), post = paint("#5a4028", 0.9);
        bx(g, 10, 0.16, 5.4, pbr("roof_tiles", {
            tile: 2,
            tint: "#7c6840",
            normal: 0.8
        }), 0.4, 2.9, -2.2);
        for (const x of [
            -4.6,
            5.4
        ])for (const z of [
            -4.8,
            0.2
        ])bx(g, 0.14, 2.9, 0.14, post, x, 1.45, z);
        bx(g, 10, 0.1, 0.1, post, 0.4, 2.75, -4.8);
        bx(g, 10, 0.1, 0.1, post, 0.4, 2.75, 0.2);
        bx(g, 5.2, 0.08, 1.2, wood, 0.6, 0.82, -2.0);
        for (const x of [
            -1.8,
            3.0
        ])for (const z of [
            -2.5,
            -1.5
        ])bx(g, 0.1, 0.82, 0.1, wood, x, 0.41, z);
        const shell = paint("#5a3a20", 0.8), fill = new THREE.MeshStandardMaterial({
            color: "#d88a2a",
            roughness: 0.25,
            emissive: "#7a3e08",
            emissiveIntensity: 0.55
        }), set = paint("#8a4f26", 0.7);
        for(let row = 0; row < 2; row++)for(let i = 0; i < 10; i++){
            const x = -1.5 + i * 0.5, z = -2.3 + row * 0.45;
            cy(g, 0.13, 0.11, 0.08, shell, x, 0.9, z, 14);
            cy(g, 0.11, 0.11, 0.03, i < 6 - row * 2 ? set : fill, x, 0.945, z, 14);
        }
        cy(g, 0.42, 0.36, 0.5, paint("#2b2724", 0.5, {
            metal: 0.6
        }), -3.6, 0.5, -3.6, 18);
        bx(g, 1.0, 0.3, 1.0, paint("#8a5a3c", 0.95), -3.6, 0.15, -3.6);
        bx(g, 1.6, 0.4, 0.5, paint("#8a6a44", 0.9), 3.4, 0.2, -3.8);
        rig.add({
            pos: W(at, 0.6, 2.1, -1.5),
            color: "#ffbf70",
            intensity: 20,
            range: 11,
            flicker: 0.1,
            halo: {
                size: 0.9
            },
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, -3.4, 0.9, -3.0),
            color: "#ff8a2a",
            intensity: 8,
            range: 7,
            flicker: 0.3,
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, 0.4, 6, 3),
            color: "#9fb4ff",
            intensity: 5,
            range: 16,
            per: {
                night: {
                    k: 1
                }
            }
        });
    }
    lapak(root, rig, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#8f7f68",
            normal: 1.0
        }), 53, "#27363a");
        const wood = paint("#7a5632", 0.9), cloth = paint("#efe2c4", 0.95);
        bx(g, 3.8, 0.1, 1.0, wood, 2.0, 0.85, -1.2);
        bx(g, 3.8, 0.04, 1.04, cloth, 2.0, 0.91, -1.2);
        for (const x of [
            0.2,
            3.8
        ])for (const z of [
            -1.6,
            -0.8
        ])bx(g, 0.1, 0.85, 0.1, wood, x, 0.42, z);
        for (const x of [
            0.0,
            4.0
        ]){
            bx(g, 0.12, 2.5, 0.12, paint("#5a4028", 0.9), x, 1.25, -2.2);
            bx(g, 0.12, 2.5, 0.12, paint("#5a4028", 0.9), x, 1.25, -0.2);
        }
        for(let i = 0; i < 8; i++)bx(g, 0.52, 0.06, 2.4, paint(i % 2 ? "#c4442f" : "#efe2c4", 0.95), 0.25 + i * 0.5, 2.55, -1.2);
        for(let row = 0; row < 3; row++)for(let i = 0; i < 8 - row; i++)cy(g, 0.12, 0.12, 0.07, paint((i + row) % 2 ? "#7b4521" : "#8a4f26", 0.7), 0.95 + row * 0.15 + i * 0.28, 0.98 + row * 0.07, -1.2, 16);
        for (const sx of [
            -7,
            -4.6,
            8.4,
            10.8
        ]){
            bx(g, 2.2, 0.08, 1.0, wood, sx, 0.85, -2.4);
            bx(g, 2.4, 0.1, 1.4, paint("#3b6f8a", 0.95), sx, 2.4, -2.4);
            cy(g, 0.12, 0.12, 0.3, paint("#ffd88a", 0.4), sx, 1.0, -2.4, 10);
        }
        for(let i = 0; i < 9; i++)rig.addHalo(W(at, -1 + i * 0.7, 2.35 - 0.06 * Math.sin(i * 0.8), -0.2), "#ffcf80", 0.55, {
            night: {
                k: 1
            }
        });
        rig.add({
            pos: W(at, 2.0, 2.0, -0.6),
            color: "#ffbf70",
            intensity: 18,
            range: 11,
            flicker: 0.08,
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, -2.5, 2.2, 0.5),
            color: "#ffa860",
            intensity: 10,
            range: 9,
            flicker: 0.15,
            halo: {
                size: 0.8
            },
            per: {
                night: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: W(at, 0.4, 6, 3),
            color: "#9fb4ff",
            intensity: 5,
            range: 16,
            per: {
                night: {
                    k: 1
                }
            }
        });
    }
    actor(i) {
        while(this.actors.length <= i)this.actors.push(new Actor(this.root));
        return this.actors[i];
    }
    fx2(i) {
        while(this.fxs.length <= i)this.fxs.push(new Fx(this.root));
        return this.fxs[i];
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
        this.sun.intensity = P.sunI;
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
        this.occ.apply(TAKE.occluderAt(f));
        this.sky.visible = s.place !== "mikro";
        this.clouds.visible = s.place !== "mikro";
        if (this.fx) {
            this.fx.group.visible = s.place === "dapur";
            if (s.place === "dapur") this.fx.update(t, cam, {
                sunDir,
                sunCol: P.sunCol,
                sky: FL.sky,
                ground: FL.ground,
                name: s.light
            });
        }
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.rfog.color.set(P.fog);
        this.rfog.density = s.place === "mikro" ? 0.0008 : P.fogDensity * 1.2;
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
            const e = this.fx2(i);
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
