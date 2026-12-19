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
import { paint, blobGeo } from "./diorama.js";
import { rng } from "./paint.js";
import { seaSurface } from "./detail.js";
import { signBoard, hangBanner } from "./labels.js";
import { tuna } from "./fishprops.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const loadKit = async ()=>({});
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
const bx = (p, w, h, d, m, x, y, z, ry = 0)=>{
    const o = mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.rotation.y = ry;
    p.add(o);
    return o;
};
const cy = (p, r, h, m, x, y, z, seg = 14)=>{
    const o = mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
};
const lerp = (a, b, u)=>a + (b - a) * u;
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const smooth = (x)=>{
    const u = clamp01(x);
    return u * u * (3 - 2 * u);
};
function ring(g, seed, color, d0 = 120, d1 = 150, hmax = 20) {
    const r = rng(seed), m = paint(color, 1);
    for(let i = 0; i < 18; i++){
        const a = i / 18 * Math.PI * 2 + r() * 0.2, d = d0 + r() * (d1 - d0), w = 30 + r() * 30, h = 6 + r() * hmax, c = mesh(new THREE.SphereGeometry(1, 16, 8), m, false, false);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d);
        g.add(c);
    }
}
function land(root, at, ground, seed, hillColor, size = 260) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const plane = mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), ground, false, true);
    g.add(plane);
    ring(g, seed, hillColor);
    return g;
}
const HANG = [
    1.8,
    1.55,
    -3.2
], LAND = [
    0.75,
    0.2,
    0.15
];
export const TIP = [
    1.8,
    2.6,
    -3.45
];
export function tunaDeckState(lf) {
    if (lf < 140) return {
        p: [
            HANG[0] + Math.sin(lf * 0.05) * 0.05,
            HANG[1] + Math.sin(lf * 0.11) * 0.03,
            HANG[2] + Math.sin(lf * 0.07) * 0.06
        ],
        rz: Math.PI / 2 + 0.06 * Math.sin(lf * 0.09),
        ry: 0.2,
        bend: 0.25 * Math.sin(lf * 0.32)
    };
    if (lf < 204) {
        const u = smooth((lf - 140) / 64);
        return {
            p: [
                lerp(HANG[0], LAND[0], u) + 0.1 * Math.sin(u * Math.PI),
                lerp(HANG[1], LAND[1], u) + 0.55 * Math.sin(u * Math.PI),
                lerp(HANG[2], LAND[2], u)
            ],
            rz: lerp(Math.PI / 2, 0, u),
            ry: lerp(0.2, 0, u),
            bend: 0.35 * Math.sin(lf * 0.4)
        };
    }
    if (lf < 262) {
        const k = lf - 204, decay = 1 - Math.min(1, k / 62);
        return {
            p: [
                LAND[0] + 0.05 * Math.sin(lf * 0.5) * decay,
                LAND[1] + 0.2 * Math.max(0, Math.sin(lf * 0.62)) * decay,
                LAND[2]
            ],
            rz: 0.08 * Math.sin(lf * 0.6) * decay,
            ry: 0.35 * Math.sin(lf * 0.45) * decay,
            bend: (0.55 + 0.45 * decay) * Math.sin(lf * 0.78) * (0.3 + 0.7 * decay)
        };
    }
    const q = Math.max(0, 1 - (lf - 262) / 170);
    return {
        p: [
            ...LAND
        ],
        rz: 0,
        ry: 0,
        bend: 0.12 * Math.sin(lf * 0.5) * q
    };
}
export function tunaSiangState(lf) {
    const k = clamp01(lf / 124), amp = 1 - 0.7 * k;
    return {
        p: [
            0.1 * Math.sin(lf * 0.2) * amp,
            0.2 + 0.28 * Math.max(0, Math.sin(lf * 0.52)) * amp,
            0.1
        ],
        rz: 0.15 * Math.sin(lf * 0.33) * amp,
        ry: 0.5 * Math.sin(lf * 0.21) * amp,
        bend: 1.0 * Math.sin(lf * 0.62) * (0.35 + 0.65 * amp)
    };
}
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
    dk = null;
    sg = null;
    constructor(_kit){
        const R = this.root;
        this.places = new Places(R, [
            {
                name: "dek-pagi",
                at: S(0),
                build: (root, rig, at)=>this.dekPagi(root, rig, at)
            },
            {
                name: "lelang-ikan",
                at: S(1),
                build: (root, rig, at)=>this.lelang(root, rig, at)
            },
            {
                name: "dek-siang",
                at: S(2),
                build: (root, rig, at)=>this.dekSiang(root, rig, at)
            },
            {
                name: "dalam-ikan",
                at: S(3),
                build: (root, rig, at)=>this.inside(root, rig, at)
            },
            {
                name: "pasar-ikan",
                at: S(4),
                build: (root, rig, at)=>this.pasar(root, rig, at)
            },
            {
                name: "dapur-sushi",
                at: S(5),
                build: (root, rig, at)=>this.dapur(root, rig, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
    }
    boat(g, kind) {
        const kayu = kind === "kayu", L = kayu ? 9.4 : 11, W = 4.0;
        const deck = kayu ? pbr("planks", {
            tile: 1.6,
            tint: "#d3a56b",
            keep: 0.9,
            normal: 1.1
        }) : pbr("metal_plate", {
            tile: 1.8,
            tint: "#a85b33",
            keep: 0.55,
            normal: 1.0,
            rough: 1.1
        });
        const hull = kayu ? paint("#2f6f9a", 0.7) : paint("#8a2f22", 0.8), rail = kayu ? paint("#f1e6cf", 0.7) : paint("#a2442c", 0.85), wood = pbr("planks", {
            tile: 1.2,
            tint: "#8a5a34",
            keep: 0.8
        });
        const ship = new THREE.Group();
        g.add(ship);
        ship.add(mesh(new THREE.BoxGeometry(L, 0.5, W), deck, false, true)).position.set(0, -0.25, 0);
        for (const s of [
            -1,
            1
        ]){
            bx(ship, L, 1.4, 0.14, hull, 0, -0.7, s * (W / 2));
            bx(ship, L, 0.7, 0.12, rail, 0, 0.35, s * (W / 2 - 0.1));
            bx(ship, L, 0.08, 0.2, wood, 0, 0.72, s * (W / 2 - 0.1));
        }
        const bow = mesh(new THREE.CylinderGeometry(2.31, 2.31, 1.4, 3), [
            hull,
            deck,
            hull
        ]);
        bow.rotation.y = Math.PI / 2;
        bow.position.set(L / 2 + 1.155, -0.7, 0);
        ship.add(bow);
        bx(ship, 0.14, 1.4, W, hull, -L / 2, -0.7, 0);
        bx(ship, 0.12, 0.7, W - 0.2, rail, -L / 2 + 0.1, 0.35, 0);
        const cx = -L / 2 + 1.6;
        bx(ship, 2.2, 2.3, 2.7, kayu ? paint("#f1e6cf", 0.8) : paint("#c9c2b0", 0.8), cx, 1.15, 0);
        bx(ship, 2.5, 0.18, 3.0, paint(kayu ? "#c8312b" : "#4a4f58", 0.7), cx, 2.4, 0);
        bx(ship, 0.06, 0.7, 1.7, paint("#27465e", 0.25, {
            metal: 0.2
        }), cx + 1.13, 1.55, 0);
        const mast = cy(ship, 0.07, 3.2, paint("#6b4a2a", 0.8), cx, 4.0, 0);
        mast.castShadow = true;
        return {
            ship,
            L,
            W,
            deck,
            hull,
            rail,
            wood,
            cabinX: cx
        };
    }
    clutter(ship, kind, seed) {
        const r = rng(seed), crate = [
            paint("#3a6ea5", 0.8),
            paint("#e0d4b4", 0.85),
            paint("#c8672b", 0.8)
        ];
        for (const [x, z, n] of [
            [
                3.4,
                1.1,
                3
            ],
            [
                3.6,
                -0.2,
                2
            ]
        ])for(let i = 0; i < n; i++)bx(ship, 0.62, 0.34, 0.45, crate[(i + Math.floor(r() * 3)) % 3], x + (r() - 0.5) * 0.06, 0.17 + i * 0.34, z + (r() - 0.5) * 0.06, (r() - 0.5) * 0.2);
        for (const [x, z, c] of [
            [
                -1.2,
                1.35,
                "#f08a2c"
            ],
            [
                -0.8,
                1.55,
                "#f6f1e3"
            ],
            [
                -1.5,
                1.6,
                "#f08a2c"
            ]
        ]){
            const b = mesh(new THREE.SphereGeometry(0.22, 14, 10), paint(c, 0.6));
            b.position.set(x, 0.22, z);
            ship.add(b);
        }
        const net = mesh(blobGeo(0.7, seed, 0.2, 0.45), paint(kind === "kayu" ? "#6f8f6a" : "#5f7a66", 1, {
            flat: true
        }));
        net.position.set(-0.4, 0.28, -1.35);
        ship.add(net);
        bx(ship, 0.9, 0.6, 0.6, paint("#f4f2ee", 0.6), 3.9, 0.3, -1.0);
        cy(ship, 0.17, 0.32, paint("#3a6ea5", 0.7), 2.5, 0.16, 1.45);
        cy(ship, 0.17, 0.32, paint("#c8312b", 0.7), 2.1, 0.16, 1.55);
        const coil = mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 20).rotateX(Math.PI / 2), paint("#c8ab72", 0.9));
        coil.position.set(-2.0, 0.1, -1.2);
        ship.add(coil);
    }
    seaFor(g, y, amp) {
        const sea = seaSurface({
            size: 320,
            cells: 90,
            amp
        });
        sea.mesh.position.y = y;
        g.add(sea.mesh);
        return sea;
    }
    dekPagi(root, rig, at) {
        void rig;
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const B = this.boat(g, "kayu");
        this.clutter(B.ship, "kayu", 7);
        const steel = paint("#3a3f48", 0.45, {
            metal: 0.6
        });
        cy(B.ship, 0.09, 2.6, steel, TIP[0], 1.3, -1.55);
        bx(B.ship, 0.12, 0.12, 2.0, steel, TIP[0], TIP[1], -2.5);
        const brace = bx(B.ship, 0.07, 0.07, 1.4, steel, TIP[0], 2.0, -2.0);
        brace.rotation.x = 0.8;
        const rope = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), paint("#d8c48a", 0.9), false, false);
        g.add(rope);
        const fish = tuna(1.8);
        fish.group.position.set(...HANG);
        g.add(fish.group);
        this.dk = {
            fish,
            rope
        };
        const sea = this.seaFor(g, -1.5, 0.25);
        ring(g, 5, "#2f6f7a", 130, 170, 10);
        return {
            tick: (t)=>{
                sea.tick(t * 0.9);
            }
        };
    }
    dekSiang(root, rig, at) {
        void rig;
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const B = this.boat(g, "besi");
        this.clutter(B.ship, "besi", 13);
        const rust = paint("#9a4a2a", 0.9, {
            metal: 0.3
        }), orange = paint("#e8731c", 0.6);
        const drum = cy(B.ship, 0.42, 1.0, rust, -1.6, 0.55, -1.2);
        drum.rotation.z = Math.PI / 2;
        bx(B.ship, 1.3, 0.7, 0.9, orange, -1.6, 0.35, -1.2);
        for(let i = 0; i < 4; i++){
            const c = mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 14), paint("#4a3a30", 0.7, {
                metal: 0.6
            }));
            c.position.set(2.0 + i * 0.12, 0.08 + i * 0.05, -1.4);
            c.rotation.set(1.4, i, 0);
            B.ship.add(c);
        }
        const fish = tuna(2.0);
        fish.group.position.set(0, 0.2, 0.1);
        g.add(fish.group);
        this.sg = {
            fish
        };
        const sea = this.seaFor(g, -1.5, 0.3);
        ring(g, 17, "#3f8aa0", 130, 170, 12);
        return {
            tick: (t)=>{
                sea.tick(t * 0.9);
            }
        };
    }
    lelang(root, rig, at) {
        void rig;
        const g = land(root, at, pbr("cobble", {
            tile: 2.6,
            tint: "#8d979c",
            normal: 0.8
        }), 31, "#6f8f9a");
        const floor = mesh(new THREE.BoxGeometry(30, 0.1, 18), pbr("plaster", {
            tile: 2.4,
            tint: "#aab3b8",
            keep: 0.4
        }), false, true);
        floor.position.set(0, 0.0, -1);
        g.add(floor);
        const steel = paint("#5b6572", 0.5, {
            metal: 0.6
        }), wall = pbr("plaster", {
            tile: 2.2,
            tint: "#7aa0b4",
            keep: 0.5
        });
        bx(g, 30, 5.5, 0.4, wall, 0, 2.75, -6);
        bx(g, 12, 3.4, 0.3, paint("#4a5a66", 0.6, {
            metal: 0.3
        }), 6, 1.8, -5.7);
        for (const x of [
            -9,
            -4.5,
            4.5,
            9
        ])bx(g, 0.35, 5.5, 0.35, steel, x, 2.75, -3.6);
        for (const z of [
            -3.6,
            3
        ])bx(g, 24, 0.25, 0.3, steel, 0, 5.4, z);
        const banner = hangBanner([
            "LELANG",
            "TUNA"
        ], {
            w: 3.4,
            h: 1.7,
            colors: [
                "#1d2f6f",
                "#c8312b"
            ],
            bg: "#f4efe0",
            trim: "#5b6572"
        });
        banner.position.set(0, 3.5, -5.7);
        g.add(banner);
        const wood = pbr("planks", {
            tile: 1.0,
            tint: "#a87a4a",
            keep: 0.8
        });
        bx(g, 1.3, 1.0, 0.55, wood, 0, 0.5, -0.05);
        bx(g, 1.4, 0.06, 0.65, paint("#4a3426", 0.7), 0, 1.03, -0.05);
        for (const x of [
            -1.9,
            1.9
        ]){
            bx(g, 1.9, 0.14, 0.9, wood, x, 0.07, -2.7);
            const t = tuna(1.9);
            t.group.position.set(x, 0.34, -2.7);
            t.group.rotation.y = x < 0 ? 0.18 : -0.18;
            t.bend(x < 0 ? 0.12 : -0.1);
            g.add(t.group);
        }
        for(let i = 0; i < 3; i++)for(let j = 0; j < 2; j++)bx(g, 0.9, 0.5, 0.6, paint("#f4f2ee", 0.7), -7 + i * 0.95, 0.25 + j * 0.5, -4.2);
        bx(g, 0.5, 1.2, 0.5, paint("#c8312b", 0.6), 6.8, 0.6, -2.5);
        return;
    }
    pasar(root, rig, at) {
        void rig;
        const g = land(root, at, pbr("cobble", {
            tile: 2.2,
            tint: "#7f8c90",
            normal: 1.2
        }), 41, "#6f8a7a");
        const wall = pbr("plaster", {
            tile: 2.0,
            tint: "#cdbd9a",
            keep: 0.5
        });
        bx(g, 26, 5, 0.4, wall, 0, 2.5, -5.2);
        for (const [x, c1] of [
            [
                -5.5,
                "#3a8ad0"
            ],
            [
                5.8,
                "#e8731c"
            ]
        ]){
            bx(g, 3.0, 0.95, 1.0, pbr("planks", {
                tile: 1,
                tint: "#9a6a42",
                keep: 0.8
            }), x, 0.48, -3.4);
            const aw = bx(g, 3.4, 0.1, 1.8, paint(c1, 0.8), x, 2.5, -3.2);
            aw.rotation.x = -0.18;
        }
        const wood = pbr("planks", {
            tile: 1.0,
            tint: "#b98a58",
            keep: 0.8
        });
        bx(g, 3.2, 0.85, 0.8, wood, 0.4, 0.425, 0.1);
        bx(g, 3.0, 0.1, 0.65, paint("#f4f8fb", 0.4), 0.4, 0.9, 0.1);
        for(let i = 0; i < 26; i++){
            const r = rng(i + 3);
            bx(g, 0.1, 0.07, 0.1, paint("#e9f6ff", 0.2), -0.9 + r() * 2.6, 0.97, 0.1 - 0.25 + r() * 0.5, r());
        }
        const cols = [
            [
                "#6d7f8f",
                "#cdd3cf"
            ],
            [
                "#7a8a84",
                "#d8d6c8"
            ],
            [
                "#5e6f80",
                "#c8cfd0"
            ]
        ];
        for(let i = 0; i < 6; i++){
            const t = tuna(0.72, {
                back: cols[i % 3][0],
                belly: cols[i % 3][1],
                fin: "#4a5560"
            });
            t.group.position.set(-0.8 + i % 3 * 1.0, 1.0, 0.0 + Math.floor(i / 3) * 0.22 - 0.1);
            t.group.rotation.y = 0.3 * (i % 2 - 0.5) + Math.PI * (i % 2 ? 0.04 : -0.03);
            t.group.rotation.z = 0.04;
            t.bend(0.55 * (i % 2 ? 1 : -1));
            g.add(t.group);
        }
        for (const [px, z] of [
            [
                -1.3,
                -0.4
            ],
            [
                2.1,
                -0.4
            ],
            [
                -1.3,
                1.1
            ],
            [
                2.1,
                1.1
            ]
        ])cy(g, 0.05, 2.5, paint("#6b4a2a", 0.8), px, 1.25, z);
        for(let i = 0; i < 9; i++){
            const c = bx(g, 0.4, 0.06, 2.0, paint(i % 2 ? "#e8431c" : "#f6f1e3", 0.8), -1.3 + i * 0.4, 2.45, 0.0);
            c.rotation.x = -0.12;
        }
        const sign = signBoard("IKAN SEGAR", {
            w: 2.2,
            h: 0.7,
            height: 2.2
        });
        sign.position.set(-3.6, 0, -3.8);
        g.add(sign);
        for(let i = 0; i < 4; i++)bx(g, 0.7, 0.4, 0.5, paint(i % 2 ? "#3a6ea5" : "#e0d4b4", 0.8), 3.3, 0.2 + i % 2 * 0.4, 0.5 + i * 0.05);
        const flies = [], fm = paint("#15120f", 0.8);
        for(let i = 0; i < 16; i++){
            const f = mesh(new THREE.SphereGeometry(0.018, 6, 5), fm, false, false);
            g.add(f);
            flies.push(f);
        }
        return {
            tick: (t)=>{
                flies.forEach((f, i)=>{
                    const a = t * (2.2 + i % 5 * 0.55) + i * 1.7, rr = 0.22 + i % 4 * 0.12;
                    f.position.set(0.4 + Math.sin(a * 0.6 + i) * (0.9 + 0.3 * (i % 3)) + Math.cos(a) * rr * 0.4, 1.35 + Math.sin(a * 1.3) * 0.18 + i % 3 * 0.12, 0.1 + Math.cos(a * 0.8 + i) * 0.5);
                });
            }
        };
    }
    dapur(root, rig, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const floor = mesh(new THREE.BoxGeometry(24, 0.1, 16), pbr("planks", {
            tile: 1.4,
            tint: "#7a4e2c",
            keep: 0.8,
            normal: 1.0
        }), false, true);
        floor.position.set(0, -0.05, -1);
        g.add(floor);
        const wall = pbr("plaster", {
            tile: 2.0,
            tint: "#e8d9b8",
            keep: 0.4
        });
        bx(g, 24, 5, 0.4, wall, 0, 2.5, -4.2);
        bx(g, 0.4, 5, 16, wall, -8, 2.5, -1);
        bx(g, 0.4, 5, 16, wall, 8, 2.5, -1);
        const wood = pbr("planks", {
            tile: 1.0,
            tint: "#d9b47a",
            keep: 0.85,
            normal: 1.0
        });
        bx(g, 4.4, 0.95, 0.9, wood, 0, 0.475, 0.0);
        bx(g, 4.5, 0.06, 1.0, paint("#f0dcae", 0.5), 0, 0.98, 0.0);
        bx(g, 1.0, 0.04, 0.45, paint("#e8e0cf", 0.6), 0, 1.03, 0.05);
        const blockM = paint("#a8202a", 0.45), sliceM = paint("#d8444f", 0.4), fatM = paint("#f3dcd2", 0.5);
        bx(g, 0.5, 0.17, 0.22, blockM, -0.25, 1.14, 0.05);
        for(let i = 0; i < 5; i++){
            const s = bx(g, 0.055, 0.1, 0.2, sliceM, 0.12 + i * 0.075, 1.1, 0.05 + 0.01 * i);
            s.rotation.z = 0.5;
            bx(g, 0.012, 0.1, 0.2, fatM, 0.14 + i * 0.075, 1.1, 0.05 + 0.01 * i).rotation.z = 0.5;
        }
        for (const x of [
            -1.5,
            1.4
        ]){
            cy(g, 0.17, 0.03, paint("#f6f1e3", 0.5), x, 1.02, 0.1);
            const nigiri = bx(g, 0.1, 0.045, 0.05, sliceM, x, 1.065, 0.1);
            nigiri.rotation.y = 0.3;
        }
        cy(g, 0.05, 0.06, paint("#2a1a14", 0.4), 1.0, 1.04, 0.2);
        const wasabi = mesh(new THREE.SphereGeometry(0.035, 8, 6), paint("#7fb04a", 0.6));
        wasabi.position.set(1.12, 1.04, 0.2);
        g.add(wasabi);
        for(let i = 0; i < 6; i++){
            bx(g, 0.34, 0.5, 0.3, paint([
                "#2f4a5c",
                "#7a4e2c",
                "#c8312b"
            ][i % 3], 0.6), -3.2 + i * 0.5, 2.0, -3.85);
            bx(g, 0.3, 0.36, 0.26, paint([
                "#e8e0cf",
                "#3a6ea5",
                "#f2c14e"
            ][i % 3], 0.5), -3.2 + i * 0.5, 2.7, -3.85);
        }
        bx(g, 3.6, 0.06, 0.5, wood, -2.4, 1.72, -3.9);
        bx(g, 3.6, 0.06, 0.5, wood, -2.4, 2.42, -3.9);
        const noren = hangBanner([
            "SUSHI"
        ], {
            w: 2.6,
            h: 1.0,
            colors: [
                "#1c2a4a"
            ],
            bg: "#e8dfc8",
            trim: "#c8312b"
        });
        noren.position.set(2.6, 3.2, -4.0);
        g.add(noren);
        for (const x of [
            -1.6,
            1.6
        ]){
            const lamp = mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshStandardMaterial({
                color: "#ffe7b0",
                emissive: "#ffb347",
                emissiveIntensity: 2.2,
                roughness: 0.5
            }), false, false);
            lamp.position.set(x, 2.6, -0.3);
            g.add(lamp);
            cy(g, 0.01, 1.4, paint("#2a2a2a", 0.6), x, 3.3, -0.3, 4);
            rig.add({
                pos: [
                    at[0] + x,
                    at[1] + 2.5,
                    at[2] - 0.3
                ],
                color: "#ffbf6a",
                intensity: 26,
                range: 11,
                flicker: 0.1,
                halo: {
                    size: 1.4
                },
                per: {
                    golden: {
                        k: 1
                    },
                    day: {
                        k: 1
                    },
                    indoor: {
                        k: 1
                    }
                }
            });
        }
        ring(g, 55, "#8a6a60", 80, 110, 8);
        return;
    }
    inside(root, rig, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const back = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({
            color: "#3a0e1c",
            side: THREE.BackSide,
            fog: false
        }));
        g.add(back);
        const r = rng(77), fibreCols = [
            "#c4414a",
            "#d9605a",
            "#b2343f",
            "#cf4f55"
        ];
        const fibres = [];
        for(let iy = 0; iy < 9; iy++)for(let iz = 0; iz < 5; iz++){
            const y = -2.2 + iy * 0.55 + iz % 2 * 0.27, z = -0.9 - iz * 0.55, m = mesh(new THREE.CylinderGeometry(0.2, 0.2, 20, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({
                color: fibreCols[(iy + iz) % 4],
                roughness: 0.5,
                emissive: "#3a0a10",
                emissiveIntensity: 0.35
            }), false, false);
            m.position.set(0, y, z);
            g.add(m);
            fibres.push({
                m,
                y,
                z,
                ph: r() * 6.28,
                fr: 9 + r() * 10
            });
        }
        const bone = paint("#efe3c6", 0.5, {
            emissive: "#3a3020",
            ei: 0.25
        }), disc = paint("#e9a9a0", 0.6);
        for(let i = -5; i <= 5; i++){
            const v = cy(g, 0.4, 0.55, bone, i * 1.0, 0, -0.35);
            v.rotation.z = Math.PI / 2;
            bx(g, 0.5, 0.8, 0.14, bone, i * 1.0, 0.7, -0.4);
            cy(g, 0.36, 0.14, disc, i * 1.0 + 0.5, 0, -0.35).rotation.z = Math.PI / 2;
        }
        const GAP = 0.8, nerveHot = new THREE.MeshStandardMaterial({
            color: "#fff2a8",
            emissive: "#ffe27a",
            emissiveIntensity: 2.6,
            roughness: 0.4
        }), nerveTail = nerveHot.clone();
        const nA = mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.2 - GAP, 8).rotateZ(Math.PI / 2), nerveHot, false, false);
        nA.position.set((GAP + 5.2) / 2, 0, -0.35);
        g.add(nA);
        const nB = mesh(new THREE.CylinderGeometry(0.07, 0.07, GAP + 5.2, 8).rotateZ(Math.PI / 2), nerveTail, false, false);
        nB.position.set((GAP - 5.2) / 2, 0, -0.35);
        g.add(nB);
        const pulseM = new THREE.MeshStandardMaterial({
            color: "#ffffff",
            emissive: "#fff6c0",
            emissiveIntensity: 4,
            roughness: 0.3
        });
        const pulses = [];
        for(let i = 0; i < 16; i++){
            const p = mesh(new THREE.SphereGeometry(0.13, 8, 6), pulseM, false, false);
            g.add(p);
            pulses.push(p);
        }
        const sparks = [];
        for(let i = 0; i < 10; i++){
            const p = mesh(new THREE.SphereGeometry(0.06, 6, 5), pulseM, false, false);
            g.add(p);
            sparks.push(p);
        }
        const N = 64, eM = new THREE.MeshStandardMaterial({
            color: "#ffb52e",
            emissive: "#ff9a10",
            emissiveIntensity: 2.2,
            roughness: 0.4
        }), aM = new THREE.MeshStandardMaterial({
            color: "#c8f23a",
            emissive: "#a8d81a",
            emissiveIntensity: 1.6,
            roughness: 0.5
        });
        const energy = [], acid = [];
        for(let i = 0; i < N; i++){
            const p = [
                -4.2 + r() * 8.4,
                -1.7 + r() * 3.4,
                -0.2 + r() * 1.5
            ];
            const m = mesh(new THREE.SphereGeometry(0.09, 12, 9), eM.clone(), false, false);
            g.add(m);
            energy.push({
                m,
                p,
                ph: r() * 6.28,
                tb: 32.2 + i / N * 3.0
            });
            const p2 = [
                -4.2 + r() * 8.4,
                -1.7 + r() * 3.4,
                -0.2 + r() * 1.5
            ];
            const m2 = mesh(new THREE.SphereGeometry(0.08, 12, 9), aM, false, false);
            g.add(m2);
            acid.push({
                m: m2,
                p: p2,
                ph: r() * 6.28,
                ta: 32.7 + i / N * 3.0
            });
        }
        rig.add({
            pos: [
                at[0] - 1,
                at[1] + 2.5,
                at[2] + 3
            ],
            color: "#ffd0b0",
            intensity: 60,
            range: 22,
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        rig.add({
            pos: [
                at[0] + 3,
                at[1] - 1.5,
                at[2] + 2
            ],
            color: "#ff8a7a",
            intensity: 40,
            range: 18,
            per: {
                indoor: {
                    k: 1
                }
            }
        });
        const gold = new THREE.Color("#ffb52e"), goldE = new THREE.Color("#ff9a10"), uma = new THREE.Color("#ff6a4a"), umaE = new THREE.Color("#ff5030");
        return {
            tick: (t)=>{
                const bad = t < 40;
                let jit = 0;
                if (bad) jit = clamp01((t - 31.7) / 0.7) * 1.0;
                else jit = t < 42.1 ? clamp01((t - 41.4) / 0.3) * 0.7 : 0.9 * Math.exp(-(t - 42.1) / 0.55) * 0.8;
                if (!bad && t > 44.6) jit = 0;
                for (const f of fibres){
                    f.m.position.y = f.y + Math.sin(t * f.fr + f.ph) * 0.07 * jit;
                    f.m.position.z = f.z + Math.cos(t * f.fr * 0.8 + f.ph) * 0.07 * jit;
                    const k = 1 + 0.05 * Math.sin(t * f.fr * 1.3 + f.ph) * jit;
                    f.m.scale.set(1, k, k);
                }
                const cut = bad ? 999 : 42.1, after = t > cut;
                nerveTail.emissiveIntensity = after ? lerp(2.6, 0.25, clamp01((t - cut) / 0.5)) : 2.6;
                nerveTail.color.set(after ? "#8a7a60" : "#fff2a8");
                const speed = bad ? 11 : 4.2;
                pulses.forEach((p, i)=>{
                    const x = 5.2 - (t * speed + i * 0.65) % 10.4;
                    const dead = !bad && after && x < GAP + 0.02;
                    p.position.set(x, 0, -0.35 + (bad ? Math.sin(t * 30 + i) * 0.08 : 0));
                    p.visible = !dead && (bad ? t > 31.7 : t > 41.4);
                    p.scale.setScalar(bad ? 1 + 0.4 * Math.sin(t * 24 + i) : 1);
                });
                sparks.forEach((s, i)=>{
                    const k = t - cut - i * 0.03, on = !bad && k > 0 && k < 0.7;
                    s.visible = on;
                    if (on) {
                        const a = i * 0.9 + 1, d = k * (0.6 + 0.25 * (i % 4));
                        s.position.set(GAP + Math.cos(a) * d * 0.7, Math.sin(a) * d, -0.2 + Math.sin(a * 2) * d * 0.4);
                        s.scale.setScalar(1 - k / 0.7);
                    }
                });
                const mix = bad ? 0 : smooth((t - 49.0) / 2.6);
                energy.forEach((e, i)=>{
                    const fl = Math.sin(t * 1.3 + e.ph) * 0.12;
                    let s = 1;
                    if (bad) {
                        const b = (t - e.tb) / 0.4;
                        s = t < 31.7 ? 0 : b < 0 ? 1 + 0.15 * Math.sin(t * 20 + e.ph) : Math.max(0, 1 - b) * (1 + 0.8 * Math.sin(clamp01(b) * Math.PI));
                    } else s = t < 41.4 ? 0 : 1 + 0.2 * mix + 0.04 * Math.sin(t * 3 + e.ph);
                    e.m.visible = s > 0.01;
                    e.m.position.set(e.p[0] + Math.sin(t * 0.5 + e.ph) * 0.15, e.p[1] + fl, e.p[2]);
                    e.m.scale.setScalar(s);
                    const mm = e.m.material;
                    mm.color.copy(gold).lerp(uma, mix);
                    mm.emissive.copy(goldE).lerp(umaE, mix);
                    mm.emissiveIntensity = 2.2 + 1.2 * mix + 0.6 * Math.sin(t * 4 + e.ph + i) * mix;
                });
                acid.forEach((a)=>{
                    const s = bad ? clamp01((t - a.ta) / 0.45) : 0;
                    a.m.visible = s > 0.01;
                    a.m.position.set(a.p[0] + Math.sin(t * 0.9 + a.ph) * 0.3, a.p[1] + Math.cos(t * 0.7 + a.ph) * 0.2, a.p[2]);
                    a.m.scale.setScalar(s * (1 + 0.15 * Math.sin(t * 6 + a.ph)));
                });
            }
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
    poseTuna(t, st) {
        t.group.position.set(...st.p);
        t.group.rotation.set(0, st.ry, st.rz);
        t.bend(st.bend);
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
        const lf = f - s.a;
        if (this.dk && s.place === "dek-pagi") {
            const st = tunaDeckState(s.scene === "dek1" ? lf : 1000);
            this.poseTuna(this.dk.fish, st);
            const showRope = s.scene === "dek1" && lf < 204;
            this.dk.rope.visible = showRope;
            if (showRope) {
                const head = new THREE.Vector3(st.p[0] + Math.cos(st.rz) * 0.8, st.p[1] + Math.sin(st.rz) * 0.8, st.p[2]), tip = new THREE.Vector3(...TIP), d = head.clone().sub(tip), len = d.length() || 1;
                this.dk.rope.position.copy(tip).addScaledVector(d, 0.5);
                this.dk.rope.scale.set(1, len, 1);
                this.dk.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
            }
        }
        if (this.sg && s.place === "dek-siang") this.poseTuna(this.sg.fish, tunaSiangState(lf));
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
