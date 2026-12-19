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
import { paint } from "./diorama.js";
import { rng } from "./paint.js";
import { FxSystem, Flame, SmokePlume, SMOKE } from "./fx.js";
import { figureAt } from "./followcam.js";
import { C as CHOREO_C } from "./choreo.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const loadKit = async ()=>({});
const clamp = (x, a = 0, b = 1)=>Math.max(a, Math.min(b, x));
const smooth = (x)=>{
    const u = clamp(x);
    return u * u * (3 - 2 * u);
};
const leg = (id)=>SHOTS[id - 1].a;
const FILL = {
    day: {
        sky: "#5f9dff",
        ground: "#8fe04f",
        hemi: 0.28,
        rim: "#6fe0ff",
        rimI: 0.9
    },
    golden: {
        sky: "#8a3a30",
        ground: "#3a1c12",
        hemi: 0.34,
        rim: "#ff7a3a",
        rimI: 1.1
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
const at3 = (o, x, y, z, ry = 0)=>{
    o.position.set(x, y, z);
    o.rotation.y = ry;
    return o;
};
function land(root, at, ground, seed, hillColor) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), ground);
    plane.receiveShadow = true;
    g.add(plane);
    const r = rng(seed), m = paint(hillColor, 1);
    for(let i = 0; i < 18; i++){
        const a = i / 18 * Math.PI * 2 + r() * 0.2, d = 130 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d);
        g.add(c);
    }
    return g;
}
function house(g, x, z, ry, o = {}) {
    const w = o.w ?? 4.2, d = o.d ?? 3.6, H = 2.3, L = 0.9, a = 0.5;
    const h = new THREE.Group();
    h.position.set(x, 0, z);
    h.rotation.y = ry;
    g.add(h);
    const wood = pbr("planks", {
        tile: 1.4,
        tint: o.wall ?? "#b78d5d",
        keep: 0.8,
        normal: 1
    }), dark = paint("#34241a", 0.9), post = paint("#5a4026", 0.9);
    for (const sx of [
        -1,
        1
    ])for (const sz of [
        -1,
        1
    ])h.add(at3(mesh(new THREE.CylinderGeometry(0.09, 0.09, L, 8), post), sx * (w / 2 - 0.2), L / 2, sz * (d / 2 - 0.2)));
    h.add(at3(mesh(new THREE.BoxGeometry(w, 0.14, d), wood), 0, L, 0));
    h.add(at3(mesh(new THREE.BoxGeometry(w, H, d), wood), 0, L + H / 2 + 0.07, 0));
    const s = d / 2 + 0.5, Lr = s / Math.cos(a), roof = pbr("roof_tiles", {
        tile: 1.1,
        tint: o.roof ?? "#a8532f",
        normal: 1
    });
    for (const sg of [
        -1,
        1
    ]){
        const p = mesh(new THREE.BoxGeometry(w + 0.9, 0.09, Lr), roof);
        p.position.set(0, L + H + 0.07 + s / 2 * Math.tan(a), sg * (s / 2));
        p.rotation.x = sg * a;
        h.add(p);
    }
    h.add(at3(mesh(new THREE.BoxGeometry(0.8, 1.5, 0.05), dark, false), 0.6, L + 0.82, d / 2 + 0.03));
    h.add(at3(mesh(new THREE.BoxGeometry(0.75, 0.6, 0.05), dark, false), -0.9, L + 1.5, d / 2 + 0.03));
    h.add(at3(mesh(new THREE.BoxGeometry(1.0, 0.12, 0.5), wood), 0.6, L / 2, d / 2 + 0.35));
    inked(h);
    return h;
}
function fence(g, x0, x1, z) {
    const pole = paint("#a58a52", 0.9), n = Math.floor((x1 - x0) / 0.24);
    for(let i = 0; i <= n; i++)g.add(at3(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15 + i * 7 % 5 * 0.03, 6), pole), x0 + i * 0.24, 0.58, z));
    for (const y of [
        0.35,
        0.85
    ])g.add(at3(mesh(new THREE.BoxGeometry(x1 - x0, 0.05, 0.05), pole), (x0 + x1) / 2, y, z + 0.04));
}
function banana(g, x, z, s = 1) {
    const tr = mesh(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 2.5 * s, 8), paint("#7f8f4e", 0.9));
    g.add(at3(tr, x, 1.25 * s, z));
    const leaf = paint("#4e6b32", 0.85);
    for(let i = 0; i < 7; i++){
        const l = mesh(new THREE.BoxGeometry(0.55 * s, 0.025, 2.1 * s), leaf, true, false);
        const pv = new THREE.Group();
        pv.position.set(x, 2.5 * s, z);
        pv.rotation.y = i / 7 * Math.PI * 2;
        l.position.z = 1.0 * s;
        l.rotation.x = 0.45;
        pv.add(l);
        g.add(pv);
    }
}
function pole(g, x, z) {
    g.add(at3(mesh(new THREE.CylinderGeometry(0.09, 0.12, 7.5, 8), paint("#6b5a48", 0.9)), x, 3.75, z));
    g.add(at3(mesh(new THREE.BoxGeometry(1.7, 0.1, 0.1), paint("#4a3c2e", 0.9)), x, 7.0, z));
}
function forestLine(g, z, x0, x1, n, seed, h0, h1, y = 0, col = "#27351f") {
    const r = rng(seed), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), paint(col, 1), n), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 1, 6), paint("#2a1f17", 1), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    for(let i = 0; i < n; i++){
        const h = h0 + r() * (h1 - h0), x = x0 + (x1 - x0) * (i / n) + (r() - 0.5) * 2, zz = z + (r() - 0.5) * 8;
        m.compose(p.set(x, y + h * 0.4, zz), q, sc.set(0.35, h * 0.8, 0.35));
        trunk.setMatrixAt(i, m);
        m.compose(p.set(x, y + h * 0.78, zz), q, sc.set(h * 0.32, h * 0.34, h * 0.32));
        crown.setMatrixAt(i, m);
    }
    crown.castShadow = false;
    trunk.castShadow = false;
    g.add(trunk, crown);
}
class Scrub {
    live;
    dead;
    pts = [];
    constructor(g, n, x0, x1, z0, z1, seed){
        const r = rng(seed);
        for(let i = 0; i < n; i++)this.pts.push({
            x: x0 + r() * (x1 - x0),
            z: z0 + r() * (z1 - z0),
            s: 0.16 + r() * 0.3
        });
        this.live = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), paint("#9a8340", 1), n);
        this.dead = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), paint("#15100d", 1), n);
        this.live.castShadow = false;
        this.dead.castShadow = false;
        g.add(this.live, this.dead);
        this.set(-1e9);
    }
    set(zf) {
        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), hide = new THREE.Vector3(0, 0, 0);
        this.pts.forEach((s, i)=>{
            const burnt = s.z > zf;
            m.compose(p.set(s.x, s.s * 0.45, s.z), q, burnt ? hide : sc.set(s.s, s.s * 0.8, s.s));
            this.live.setMatrixAt(i, m);
            m.compose(p.set(s.x, s.s * 0.12, s.z), q, burnt ? sc.set(s.s * 0.8, s.s * 0.25, s.s * 0.8) : hide);
            this.dead.setMatrixAt(i, m);
        });
        this.live.instanceMatrix.needsUpdate = true;
        this.dead.instanceMatrix.needsUpdate = true;
    }
}
const DARK = {
    ...SMOKE.coal,
    albedo: "#4a3a38",
    sootCol: "#120c0b",
    soot: 0.95,
    alpha: 0.9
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
    sys;
    fires = [];
    plumes = [];
    burnC = null;
    burnF = null;
    scrubF = null;
    torchFlame = null;
    constructor(_kit){
        const R = this.root;
        this.sys = new FxSystem(R);
        this.places = new Places(R, [
            {
                name: "kampung",
                at: S(0),
                build: (root, _rig, at)=>this.kampung(root, at)
            },
            {
                name: "hutan",
                at: S(1),
                build: (root, _rig, at)=>this.hutan(root, at)
            },
            {
                name: "batas",
                at: S(2),
                build: (root, _rig, at)=>this.batas(root, at)
            },
            {
                name: "parit",
                at: S(3),
                build: (root, _rig, at)=>this.parit(root, at)
            },
            {
                name: "semak",
                at: S(4),
                build: (root, _rig, at)=>this.semak(root, at)
            },
            {
                name: "abu",
                at: S(5),
                build: (root, rig, at)=>this.abu(root, rig, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
        this.makeFires();
    }
    flame(place, at, spec, fn) {
        const f = new Flame(this.sys, {
            ...spec,
            pos: [
                0,
                0,
                0
            ]
        });
        this.fires.push({
            flame: f,
            place,
            fn: (fr)=>{
                const o = fn(fr);
                return {
                    pos: [
                        at[0] + o.pos[0],
                        at[1] + o.pos[1],
                        at[2] + o.pos[2]
                    ],
                    s: o.s
                };
            }
        });
        return f;
    }
    plume(place, at, spec) {
        const p = new SmokePlume(this.sys, spec);
        this.plumes.push({
            plume: p,
            place
        });
        void at;
        return p;
    }
    makeFires() {
        const sB = leg(1), aE = leg(5), aC = leg(3), aF = leg(6), aG = leg(7);
        void sB;
        const HU = S(1), r = rng(77);
        for(let i = 0; i < 15; i++){
            const x = -36 + i * 5.1 + (r() - 0.5) * 1.5, h = 7 + r() * 4, rr = 3 + r() * 1.0, z = -52 + (r() - 0.5) * 5;
            this.flame("hutan", HU, {
                height: h,
                radius: rr,
                tongues: 6,
                embers: 12,
                wind: [
                    0.5,
                    0,
                    -0.1
                ],
                seed: 10 + i
            }, (f)=>({
                    pos: [
                        x,
                        4.4,
                        z
                    ],
                    s: 1 + 0.35 * smooth((f - aE) / 200)
                }));
        }
        for (const x of [
            -24,
            0,
            24
        ])this.plume("hutan", HU, {
            tone: DARK,
            n: 34,
            life: 11,
            origin: ()=>[
                    HU[0] + x,
                    9,
                    HU[2] - 52
                ],
            jet: 4.5,
            buoy: 3.0,
            drag: 1.0,
            r0: 3.2,
            r1: 17,
            spread: 5,
            wind: ()=>[
                    1.4,
                    0,
                    0.3
                ],
            seed: 31 + x
        });
        const BA = S(2);
        this.torchFlame = this.flame("batas", BA, {
            height: 0.55,
            radius: 0.13,
            tongues: 3,
            embers: 4,
            seed: 3
        }, (f)=>{
            const lf = f - aC, k = figureAt(CHOREO_C[0], lf), d = [
                Math.sin(k.face),
                Math.cos(k.face)
            ];
            return {
                pos: [
                    k.pos[0] + d[0] * 0.42,
                    1.52,
                    k.pos[2] + d[1] * 0.42
                ],
                s: lf < 106 ? 0 : clamp((lf - 106) / 6)
            };
        });
        for(let i = 0; i < 16; i++){
            const x = -12 + i * 1.6, ign = (x <= 4 ? x >= -3 ? 130 + (4 - x) / 7 * 132 : 262 + (-3 - x) * 9 : 130 + (x - 4) * 9) + 8;
            this.flame("batas", BA, {
                height: 1.0,
                radius: 0.8,
                tongues: 4,
                embers: 4,
                seed: 40 + i
            }, (f)=>({
                    pos: [
                        x,
                        0,
                        1.4 + Math.sin(i * 2.1) * 0.5
                    ],
                    s: smooth((f - aC - ign) / 22) * (1 + 0.15 * Math.sin(f * 0.2 + i))
                }));
        }
        for(let i = 0; i < 7; i++)this.flame("batas", BA, {
            height: 8,
            radius: 3.4,
            tongues: 6,
            embers: 8,
            seed: 60 + i
        }, ()=>({
                pos: [
                    -30 + i * 10,
                    0,
                    -58
                ],
                s: 1
            }));
        this.plume("batas", BA, {
            tone: DARK,
            n: 26,
            life: 10,
            origin: ()=>[
                    BA[0],
                    7,
                    BA[2] - 58
                ],
            jet: 4,
            buoy: 3,
            r0: 3,
            r1: 15,
            spread: 5,
            wind: ()=>[
                    1.2,
                    0,
                    0.3
                ],
            seed: 5
        });
        const PA = S(3);
        for(let i = 0; i < 14; i++)this.flame("parit", PA, {
            height: 1.1,
            radius: 0.9,
            tongues: 4,
            embers: 4,
            seed: 80 + i
        }, (f)=>({
                pos: [
                    -10.4 + i * 1.6,
                    0,
                    -9.5 + Math.sin(i * 2.3) * 0.6
                ],
                s: 1 + 0.15 * Math.sin(f * 0.2 + i)
            }));
        for(let i = 0; i < 7; i++)this.flame("parit", PA, {
            height: 8,
            radius: 3.4,
            tongues: 6,
            embers: 8,
            seed: 100 + i
        }, ()=>({
                pos: [
                    -30 + i * 10,
                    0,
                    -58
                ],
                s: 1
            }));
        this.plume("parit", PA, {
            tone: DARK,
            n: 26,
            life: 10,
            origin: ()=>[
                    PA[0],
                    7,
                    PA[2] - 58
                ],
            jet: 4,
            buoy: 3,
            r0: 3,
            r1: 15,
            spread: 5,
            wind: ()=>[
                    1.2,
                    0,
                    0.3
                ],
            seed: 6
        });
        const SE = S(4);
        const zf = (lf)=>3 - 46 * Math.pow(clamp(lf / 225), 1.5);
        for(let j = 0; j < 8; j++)this.flame("semak", SE, {
            height: 1.5,
            radius: 1.0,
            tongues: 4,
            embers: 5,
            seed: 120 + j,
            wind: [
                -0.6,
                0,
                -0.9
            ]
        }, (f)=>{
            const lf = f - aF;
            return {
                pos: [
                    -10.5 + j * 3 + Math.sin(j * 5) * 0.8,
                    0,
                    zf(lf) + Math.sin(j * 3) * 1.0
                ],
                s: lf < 0 ? 0 : clamp(lf / 16) * (1 + 0.15 * Math.sin(f * 0.25 + j))
            };
        });
        for(let i = 0; i < 7; i++)this.flame("semak", SE, {
            height: 9,
            radius: 3.6,
            tongues: 6,
            embers: 8,
            seed: 140 + i
        }, ()=>({
                pos: [
                    -30 + i * 10,
                    0,
                    -78
                ],
                s: 1
            }));
        this.plume("semak", SE, {
            tone: DARK,
            n: 26,
            life: 10,
            origin: ()=>[
                    SE[0],
                    8,
                    SE[2] - 78
                ],
            jet: 4,
            buoy: 3,
            r0: 3.5,
            r1: 16,
            spread: 5,
            wind: ()=>[
                    1.2,
                    0,
                    0.3
                ],
            seed: 7
        });
        const AB = S(5), NG = 14;
        for(let i = 0; i < NG; i++){
            const x = -29 + i * (58 / (NG - 1)), die = 130 + (1 - Math.abs(x) / 30) * 96, h = 5.5 + i % 3 * 0.9;
            this.flame("abu", AB, {
                height: h,
                radius: 2.4,
                tongues: 6,
                embers: 12,
                seed: 160 + i
            }, (f)=>{
                const lf = f - aG, zw = -55 + 44 * (1 - Math.pow(1 - clamp(lf / 80), 2)), s = lf >= die ? 0 : 1 - 0.88 * smooth((lf - (die - 60)) / 60);
                return {
                    pos: [
                        x,
                        0,
                        zw + Math.sin(i * 2) * 1.4
                    ],
                    s: s < 0.14 ? 0 : s * (1 + 0.12 * Math.sin(f * 0.23 + i))
                };
            });
        }
        for (const x of [
            -18,
            0,
            18
        ])this.plume("abu", AB, {
            tone: DARK,
            n: 30,
            life: 9,
            origin: (ts)=>[
                    AB[0] + x,
                    5,
                    AB[2] - 55 + 44 * (1 - Math.pow(1 - clamp((ts * FPS - aG) / 80), 2))
                ],
            jet: 4,
            buoy: 2.6,
            drag: 1,
            r0: 2.6,
            r1: 13,
            spread: 4,
            wind: ()=>[
                    1.2,
                    0,
                    0.3
                ],
            power: (ts)=>1 - 0.9 * smooth((ts * FPS - aG - 120) / 100),
            seed: 200 + x
        });
    }
    kampung(root, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 3,
            tint: "#8a6f55",
            normal: 1
        }), 11, "#3d2c24");
        const road = mesh(new THREE.PlaneGeometry(5.2, 90).rotateX(-Math.PI / 2), pbr("sand", {
            tile: 2.5,
            tint: "#a58760",
            keep: 0.6,
            normal: 0.9
        }), false, true);
        road.position.set(0, 0.02, -26);
        g.add(road);
        const walls = [
            "#b78d5d",
            "#a77a4c",
            "#c09a68",
            "#9c7448"
        ], roofs = [
            "#a8532f",
            "#8f4a30",
            "#b05c34"
        ];
        const left = [
            -34,
            -26,
            -18,
            -10,
            -2,
            6
        ], right = [
            -31,
            -23,
            -15,
            -7,
            1,
            9
        ];
        left.forEach((z, i)=>house(g, -5.2 - i % 2 * 0.6, z, Math.PI / 2, {
                w: 4 + i % 3 * 0.4,
                d: 3.4 + i % 2 * 0.4,
                wall: walls[i % 4],
                roof: roofs[i % 3]
            }));
        right.forEach((z, i)=>house(g, 5.4 + i % 2 * 0.5, z, -Math.PI / 2, {
                w: 4 + (i + 1) % 3 * 0.4,
                d: 3.4 + (i + 1) % 2 * 0.4,
                wall: walls[(i + 2) % 4],
                roof: roofs[(i + 1) % 3]
            }));
        for (const [x, z] of [
            [
                -9,
                -30
            ],
            [
                -8.6,
                -12
            ],
            [
                -9.4,
                4
            ],
            [
                9.5,
                -26
            ],
            [
                9,
                -8
            ],
            [
                10,
                8
            ],
            [
                -3.8,
                -38
            ],
            [
                3.6,
                -40
            ]
        ])banana(g, x, z, 0.9 + x * z % 3 * 0.05);
        for (const z of [
            -36,
            -22,
            -8,
            8
        ])pole(g, 3.4, z);
        fence(g, -9, -6.5, 8.6);
        fence(g, 7, 9.5, 10);
        forestLine(g, -70, -70, 70, 70, 5, 8, 16, 0, "#22301a");
        return {
            tick: ()=>{}
        };
    }
    hutan(root, at) {
        const g = land(root, at, pbr("grass", {
            tile: 4,
            tint: "#8a7a4a",
            keep: 0.7,
            normal: 0.8
        }), 23, "#3a2a22");
        const ridge = mesh(new THREE.SphereGeometry(1, 24, 12), paint("#2e231b", 1), false, true);
        ridge.scale.set(95, 9, 30);
        ridge.position.set(0, -4.2, -52);
        g.add(ridge);
        forestLine(g, -50, -52, 52, 64, 9, 6, 12, 3.6, "#1e2a17");
        new Scrub(g, 420, -22, 22, -38, 10, 3).set(1e9);
        const path = mesh(new THREE.PlaneGeometry(3, 70).rotateX(-Math.PI / 2), pbr("sand", {
            tile: 2,
            tint: "#9d8460",
            keep: 0.6
        }), false, true);
        path.position.set(0, 0.02, -20);
        g.add(path);
        const N = 160, geo = new THREE.BoxGeometry(0.05, 0.05, 1.6), mat = new THREE.MeshBasicMaterial({
            color: "#fff0cf",
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            fog: false,
            toneMapped: false
        });
        const streaks = new THREE.InstancedMesh(geo, mat, N);
        streaks.frustumCulled = false;
        g.add(streaks);
        const r = rng(404), P0 = Array.from({
            length: N
        }, ()=>({
                x: -34 + r() * 68,
                y: 0.3 + r() * 5.5,
                z: 6 + r() * 26,
                ph: r(),
                sp: 0.22 + r() * 0.18
            }));
        const dummy = new THREE.Object3D(), aE = leg(5);
        return {
            tick: (t)=>{
                const on = clamp((t * FPS - (aE - 4)) / 16) * (1 - clamp((t * FPS - (aE + 225)) / 10));
                streaks.visible = on > 0.01;
                mat.opacity = 0.85 * on;
                for(let i = 0; i < N; i++){
                    const p = P0[i], u = ((t * p.sp + p.ph) % 1 + 1) % 1, e = Math.pow(u, 1.7), tx = p.x * 0.45, tz = -50, ty = 2 + p.y * 0.35;
                    const x = p.x + (tx - p.x) * e, y = p.y + (ty - p.y) * e, z = p.z + (tz - p.z) * e;
                    dummy.position.set(x, y, z);
                    dummy.lookAt(x + (tx - p.x), y + (ty - p.y), z + (tz - p.z));
                    dummy.scale.set(1, 1, 0.5 + 1.8 * e);
                    dummy.updateMatrix();
                    streaks.setMatrixAt(i, dummy.matrix);
                }
                streaks.instanceMatrix.needsUpdate = true;
            }
        };
    }
    batas(root, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 3,
            tint: "#8f7655",
            normal: 1
        }), 37, "#3a2a22");
        const strip = mesh(new THREE.PlaneGeometry(34, 2.6).rotateX(-Math.PI / 2), pbr("grass", {
            tile: 2,
            tint: "#b79b57",
            keep: 0.55,
            normal: 0.8
        }), false, true);
        strip.position.set(0, 0.025, 1.4);
        g.add(strip);
        const char = mesh(new THREE.PlaneGeometry(1, 2.7).rotateX(-Math.PI / 2), paint("#17110d", 1), false, true);
        char.position.set(0, 0.04, 1.4);
        char.visible = false;
        g.add(char);
        this.burnC = char;
        fence(g, -16, -9, 3.6);
        fence(g, 5, 16, 3.6);
        [
            -13,
            -6,
            2,
            9,
            16
        ].forEach((x, i)=>house(g, x, 10.5 + i % 2 * 1.5, Math.PI, {
                wall: [
                    "#b78d5d",
                    "#a77a4c",
                    "#c09a68"
                ][i % 3],
                roof: [
                    "#a8532f",
                    "#8f4a30"
                ][i % 2]
            }));
        for (const [x, z] of [
            [
                -9,
                8
            ],
            [
                12,
                7
            ],
            [
                -17,
                6
            ]
        ])banana(g, x, z, 0.95);
        new Scrub(g, 520, -26, 26, -45, -2, 17).set(1e9);
        forestLine(g, -62, -80, 80, 80, 21, 9, 17, 0, "#1f2c18");
        return {
            tick: (t)=>{
                const lf = t * FPS - leg(3), xs = this.igniteSpread(lf);
                char.visible = xs !== null;
                if (xs) {
                    char.position.x = (xs[0] + xs[1]) / 2;
                    char.scale.x = Math.max(0.01, xs[1] - xs[0]);
                }
            }
        };
    }
    igniteSpread(lf) {
        let lo = 1e9, hi = -1e9;
        for(let i = 0; i < 16; i++){
            const x = -12 + i * 1.6, ign = (x <= 4 ? x >= -3 ? 130 + (4 - x) / 7 * 132 : 262 + (-3 - x) * 9 : 130 + (x - 4) * 9) + 8;
            if (lf > ign + 10) {
                lo = Math.min(lo, x - 0.8);
                hi = Math.max(hi, x + 0.8);
            }
        }
        return lo > hi ? null : [
            lo,
            hi
        ];
    }
    parit(root, at) {
        const g = land(root, at, pbr("dirt", {
            tile: 3,
            tint: "#8a7052",
            normal: 1
        }), 41, "#3a2a22");
        const soil = paint("#6b5238", 1), dark = paint("#150f0b", 1);
        const ditch = mesh(new THREE.PlaneGeometry(40, 1.0).rotateX(-Math.PI / 2), dark, false, true);
        ditch.position.set(0, 0.015, 1.55);
        g.add(ditch);
        for (const z of [
            0.9,
            2.2
        ]){
            const b = mesh(new THREE.CylinderGeometry(0.42, 0.42, 40, 12, 1).rotateZ(Math.PI / 2), soil, true, true);
            b.scale.set(1, 0.55, 1);
            b.position.set(0, 0.1, z);
            g.add(b);
        }
        for (const x of [
            -1.5,
            1.5
        ]){
            const p = mesh(new THREE.BoxGeometry(1.1, 0.07, 1.9), pbr("planks", {
                tile: 1,
                tint: "#9b7a4a",
                keep: 0.8
            }));
            p.position.set(x, 0.18, 1.55);
            g.add(p);
        }
        const char = mesh(new THREE.PlaneGeometry(34, 3.4).rotateX(-Math.PI / 2), paint("#17110d", 1), false, true);
        char.position.set(0, 0.03, -9.5);
        g.add(char);
        [
            -12,
            -5,
            3,
            10,
            17
        ].forEach((x, i)=>house(g, x, 11 + i % 2 * 1.6, Math.PI, {
                wall: [
                    "#b78d5d",
                    "#a77a4c",
                    "#c09a68"
                ][i % 3],
                roof: [
                    "#a8532f",
                    "#8f4a30"
                ][i % 2]
            }));
        for (const [x, z] of [
            [
                -8,
                8
            ],
            [
                7,
                8
            ],
            [
                14,
                7
            ]
        ])banana(g, x, z, 0.95);
        new Scrub(g, 420, -26, 26, -48, -12, 29).set(1e9);
        forestLine(g, -62, -80, 80, 80, 33, 9, 17, 0, "#1f2c18");
        return {
            tick: ()=>{}
        };
    }
    semak(root, at) {
        const g = land(root, at, pbr("grass", {
            tile: 4,
            tint: "#9a8548",
            keep: 0.55,
            normal: 0.8
        }), 53, "#3a2a22");
        const scrub = new Scrub(g, 1100, -18, 18, -48, 10, 7);
        this.scrubF = scrub;
        const burn = mesh(new THREE.PlaneGeometry(40, 1).rotateX(-Math.PI / 2), paint("#17110d", 1), false, true);
        burn.position.y = 0.04;
        g.add(burn);
        this.burnF = burn;
        const path = mesh(new THREE.PlaneGeometry(3.2, 40).rotateX(-Math.PI / 2), pbr("sand", {
            tile: 2,
            tint: "#a28865",
            keep: 0.6
        }), false, true);
        path.position.set(2.5, 0.02, 4);
        g.add(path);
        forestLine(g, -62, -80, 80, 80, 61, 10, 18, 0, "#1c2815");
        return {
            tick: (t)=>{
                const lf = t * FPS - leg(6), zf = lf < 0 ? 12 : 3 - 46 * Math.pow(clamp(lf / 225), 1.5);
                scrub.set(zf);
                burn.visible = lf >= 0;
                burn.scale.z = Math.max(0.01, 10 - zf + 2);
                burn.position.z = (10 + zf - 2) / 2;
            }
        };
    }
    abu(root, _rig, at) {
        void _rig;
        const g = land(root, at, pbr("dirt", {
            tile: 4,
            tint: "#4a4440",
            keep: 0.25,
            normal: 1
        }), 71, "#2a211c");
        const r = rng(9), stump = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.12, 1, 6), paint("#120d0a", 1), 140), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
        for(let i = 0; i < 140; i++){
            const h = 0.25 + r() * 1.3;
            m.compose(p.set(-28 + r() * 56, h / 2, -42 + r() * 48), q, sc.set(1, h, 1));
            stump.setMatrixAt(i, m);
        }
        stump.castShadow = false;
        g.add(stump);
        const ember = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({
            color: "#ff5a1a"
        }), 90);
        for(let i = 0; i < 90; i++){
            m.compose(p.set(-26 + r() * 52, 0.05, -40 + r() * 44), q, sc.set(1, 0.5, 1));
            ember.setMatrixAt(i, m);
        }
        g.add(ember);
        [
            4,
            11,
            18,
            25
        ].forEach((z, i)=>house(g, -15 - i % 2 * 1.5, z, Math.PI / 2, {
                wall: [
                    "#b78d5d",
                    "#a77a4c"
                ][i % 2],
                roof: "#a8532f"
            }));
        [
            6,
            14,
            22
        ].forEach((z, i)=>house(g, 17 + i % 2, z, -Math.PI / 2, {
                wall: [
                    "#c09a68",
                    "#b78d5d"
                ][i % 2],
                roof: "#8f4a30"
            }));
        forestLine(g, -66, -80, 80, 80, 81, 8, 15, 0, "#0f0b09");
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
        for (const a of this.fires){
            const on = a.place === s.place, o = on ? a.fn(f) : {
                pos: [
                    0,
                    0,
                    0
                ],
                s: 0
            };
            a.flame.group.position.set(...o.pos);
            a.flame.group.scale.setScalar(Math.max(0.01, o.s));
            a.flame.spec.per = {
                [s.light]: on && o.s > 0.12 ? 1 : 0
            };
        }
        this.sys.update(t, cam, {
            sunDir,
            sunCol: P.sunCol,
            sky: FL.sky,
            ground: FL.ground,
            name: s.light
        });
        for (const p of this.plumes)if (p.place !== s.place) p.plume.mesh.visible = false;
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
