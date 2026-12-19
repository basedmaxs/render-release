import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt, skyAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { CHAR } from "./shade.js";
import { NOINK } from "./ink.js";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog, makeWater } from "./real.js";
import { lightingAt } from "./skymix.js";
import { Places } from "./places.js";
import { Occluder } from "./occluder.js";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast.js";
import { pbr } from "./pbr.js";
import { paint, blobGeo, roundTree } from "./diorama.js";
import { lightShaft } from "./detail.js";
import { rng } from "./paint.js";
import { LEG, JS, kendi, octopus, poseOcto, shark, coral, seaweed, school, octoE, jarE, sharkE, E_JAR, jarFy, sm, lerp, mix3, pathAt } from "./gurita.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
const V = (x, y, z)=>new THREE.Vector3(x, y, z);
export const loadKit = async ()=>({});
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const FILL = {
    day: {
        sky: "#5f9dff",
        ground: "#c8d9a0",
        hemi: 0.3,
        rim: "#6fe0ff",
        rimI: 0.7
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
const UNDERWATER = new Set([
    "dasar",
    "karang"
]);
const M = (c, r = 0.8)=>paint(c, r);
const place = (o, x, y, z, ry = 0)=>{
    o.position.set(x, y, z);
    o.rotation.y = ry;
    return o;
};
const box = (w, h, d, m, x, y, z, ry = 0)=>{
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.castShadow = o.receiveShadow = true;
    return place(o, x, y, z, ry);
};
const cyl = (r0, r1, h, m, x, y, z, seg = 12)=>{
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
    o.castShadow = o.receiveShadow = true;
    return place(o, x, y, z);
};
const rope = (r, color = "#cdb177")=>new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), M(color, 0.95));
const setSeg = (m, a, b)=>{
    const d = new THREE.Vector3().subVectors(b, a), l = d.length();
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    m.scale.set(1, Math.max(0.001, l), 1);
};
function sea(g, y, color = "#1f7690") {
    const w = makeWater(color), m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), w);
    m.position.y = y;
    m.receiveShadow = true;
    g.add(m);
    return w;
}
function farland(g, seed, color = "#5d8a63", d0 = 160, gap = 0.0) {
    const r = rng(seed), m = M(color, 1), m2 = M("#7aa08a", 1);
    for(let i = 0; i < 16; i++){
        const a = i / 16 * Math.PI * 2 + r() * 0.3;
        if (gap && Math.abs(Math.sin(a)) < gap && Math.cos(a) > 0) continue;
        const d = d0 + r() * 120, w = 30 + r() * 50, h = 6 + r() * 16, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), i % 3 ? m : m2);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.35, Math.cos(a) * d);
        g.add(c);
    }
}
function farBoat(g, x, y, z, ry, c = "#b8473a") {
    const b = new THREE.Group();
    b.add(box(4.2, 0.7, 1.3, M(c, 0.7), 0, 0.25, 0), box(1.4, 1.0, 1.0, M("#e9e1cf", 0.8), 0.6, 1.0, 0), cyl(0.05, 0.05, 2.4, M("#6b4a2a"), -1.2, 1.6, 0));
    b.position.set(x, y, z);
    b.rotation.y = ry;
    g.add(b);
}
function boat(g, o = {}) {
    const b = new THREE.Group();
    g.add(b);
    const hullM = M(o.color ?? "#2a62a8", 0.65), white = M("#f2efe6", 0.7), deck = pbr("planks", {
        tile: 1.2,
        tint: "#cfa56d",
        normal: 0.8
    }), wood = M("#7a5a38", 0.9), bamboo = M("#d5b36a", 0.75);
    const ext = (pts, depth, z, m)=>{
        const sh = new THREE.Shape(pts.map(([x, y])=>new THREE.Vector2(x, y)));
        const e = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {
            depth,
            bevelEnabled: false
        }), m);
        e.position.z = z;
        e.castShadow = e.receiveShadow = true;
        b.add(e);
        return e;
    };
    ext([
        [
            -3.3,
            0.0
        ],
        [
            -2.2,
            -0.28
        ],
        [
            2.4,
            -0.28
        ],
        [
            3.5,
            0.1
        ],
        [
            3.9,
            0.5
        ],
        [
            -3.6,
            0.5
        ]
    ], 1.7, -0.85, hullM);
    for (const z of [
        -0.86,
        0.79
    ])ext([
        [
            -3.7,
            0.5
        ],
        [
            3.9,
            0.5
        ],
        [
            4.3,
            1.02
        ],
        [
            3.0,
            0.94
        ],
        [
            -3.0,
            0.88
        ],
        [
            -3.95,
            1.0
        ]
    ], 0.07, z, hullM);
    b.add(box(7.5, 0.06, 1.64, deck, 0.1, 0.52, 0), box(0.07, 0.5, 1.7, hullM, -3.78, 0.74, 0), box(7.8, 0.045, 0.1, white, 0.1, 0.98, 0.82), box(7.8, 0.045, 0.1, white, 0.1, 0.98, -0.82));
    for (const x of [
        -1.2,
        1.8
    ]){
        const beam = cyl(0.05, 0.05, 3.6, bamboo, x, 0.78, -1.5);
        beam.rotation.x = Math.PI / 2;
        b.add(beam);
    }
    const fl = cyl(0.17, 0.12, 5.4, bamboo, 0.2, 0.08, -2.5, 14);
    fl.rotation.z = Math.PI / 2;
    b.add(fl);
    for (const x of [
        -2.4,
        0.4
    ])b.add(box(0.1, 0.12, 1.5, wood, x, 0.64, 0));
    b.scale.setScalar(o.scale ?? 1);
    return b;
}
function harbour(g, zWall, topY) {
    const wall = box(60, topY + 2.2, 0.5, pbr("stone_blocks", {
        tile: 2.6,
        tint: "#a9a79a",
        normal: 1
    }), 0, (topY - 2.2) / 2, zWall);
    g.add(wall);
    g.add(box(60, 0.3, 14, pbr("planks", {
        tile: 1.8,
        tint: "#bf9a68",
        normal: 0.8
    }), 0, topY - 0.15, zWall - 7));
    for(let x = -26; x <= 26; x += 4.5)g.add(cyl(0.16, 0.16, topY + 3, M("#5e4630", 0.9), x, topY / 2 - 0.6, zWall + 0.5));
    for (const [x, w] of [
        [
            -14,
            6
        ],
        [
            -3,
            8
        ],
        [
            10,
            7
        ],
        [
            22,
            6
        ]
    ]){
        g.add(box(w, 3.2, 5, pbr("plaster", {
            tile: 2,
            tint: [
                "#d8c9a8",
                "#c9d6c6",
                "#e0b9a0",
                "#cdd2dc"
            ][Math.abs(x) % 4]
        }), x, topY + 1.6, zWall - 9));
        g.add(box(w + 0.8, 0.3, 5.8, M("#8f4a35", 0.8), x, topY + 3.35, zWall - 9));
    }
    for(let i = 0; i < 7; i++)g.add(place(roundTree(i + 5, 6 + i % 3), -24 + i * 8 + i % 2 * 3, topY, zWall - 15 - i % 3 * 3));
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
    constructor(_kit){
        const R = this.root;
        this.places = new Places(R, [
            {
                name: "dermaga",
                at: S(0),
                build: (root, rig, at)=>this.dermaga(root, rig, at)
            },
            {
                name: "perahu",
                at: S(1),
                build: (root, _rig, at)=>this.perahu(root, at)
            },
            {
                name: "warung",
                at: S(2),
                build: (root, _rig, at)=>this.warung(root, at)
            },
            {
                name: "laut",
                at: S(3),
                build: (root, _rig, at)=>this.laut(root, at)
            },
            {
                name: "dasar",
                at: S(4),
                build: (root, _rig, at)=>this.dasar(root, at)
            },
            {
                name: "karang",
                at: S(5),
                build: (root, _rig, at)=>this.karang(root, at)
            },
            {
                name: "pasar",
                at: S(6),
                build: (root, _rig, at)=>this.pasar(root, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
    }
    dermaga(root, rig, at) {
        void rig;
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const w = sea(g, -1.1, "#2a7f98");
        g.add(box(120, 1.3, 60, pbr("grass", {
            tile: 4,
            tint: "#c3cf8f",
            normal: 0.7
        }), 0, -0.65, 32.5));
        g.add(box(18, 0.25, 7.5, pbr("planks", {
            tile: 2.4,
            tint: "#c9a574",
            normal: 0.5
        }), 0, -0.125, -1.25));
        g.add(box(18, 0.16, 0.22, M("#6f4f30", 0.9), 0, 0.08, -4.95));
        for(let x = -8.4; x <= 8.5; x += 2.1){
            g.add(cyl(0.15, 0.17, 3.4, M("#5a4029", 0.9), x, -1.0, -4.85));
            if (Math.abs(x % 4.2) < 0.01) g.add(cyl(0.19, 0.19, 0.5, M("#4e3823", 0.9), x, 0.25, -4.75));
        }
        for (const [x, z] of [
            [
                7.6,
                -3.7
            ],
            [
                8.3,
                -3.2
            ],
            [
                7.9,
                -2.4
            ]
        ])g.add(cyl(0.4, 0.4, 0.9, M("#3b6ea5", 0.6), x, 0.45, z, 16));
        for (const [x, y] of [
            [
                -7.6,
                0.3
            ],
            [
                -7.6,
                0.8
            ],
            [
                -8.3,
                0.3
            ]
        ])g.add(box(0.8, 0.5, 0.8, M("#b88a4a", 0.85), x, y, -3.2));
        for (const x of [
            -6.2,
            -5.6
        ]){
            const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), M("#e8742c", 0.6));
            s.position.set(x, 0.3, -4.3);
            g.add(s);
        }
        g.add(cyl(0.08, 0.08, 3, M("#4e3823"), -8.6, 1.5, -4.2), box(0.5, 0.5, 0.5, M("#ffe7a6", 0.3), -8.6, 3.1, -4.2));
        g.add(box(5, 3.2, 4, pbr("plaster", {
            tile: 2,
            tint: "#d8c9a8"
        }), -13.5, 1.6, -1.4), box(5.8, 0.3, 4.8, M("#8f4a35", 0.8), -13.5, 3.35, -1.4));
        g.add(box(4, 2.6, 4, pbr("plaster", {
            tile: 2,
            tint: "#c9d6c6"
        }), 13.5, 1.3, -1.4), box(4.8, 0.3, 4.8, M("#8f4a35", 0.8), 13.5, 2.75, -1.4));
        for(let i = 0; i < 8; i++)g.add(place(roundTree(i + 1, 5 + i % 3 * 1.4), -19 + i * 5.5, 0, 9 + i % 3 * 3));
        for (const [x, z, h] of [
            [
                -5.6,
                4.6,
                4.2
            ],
            [
                6.4,
                5.0,
                4.8
            ],
            [
                -8.5,
                3.4,
                3.6
            ],
            [
                9.2,
                3.2,
                3.9
            ]
        ])g.add(place(roundTree(Math.round(x * 3) + 40, h), x, 0, z));
        farland(g, 11);
        for (const [x, z, ry, c] of [
            [
                -26,
                -60,
                0.4,
                "#b8473a"
            ],
            [
                34,
                -80,
                -0.3,
                "#3a6ea5"
            ],
            [
                8,
                -120,
                0.9,
                "#c79a3a"
            ]
        ])farBoat(g, x, -1.0, z, ry, c);
        const row = new THREE.Group();
        g.add(row);
        row.add(box(10.8, 0.05, 0.05, M("#c8a867", 0.95), 0.4, 0.03, -0.5));
        for(let i = 0; i < 14; i++){
            const j = kendi();
            j.position.set(-4.7 + i * 0.8, 0, -0.5 + (i % 2 ? 0.07 : -0.05));
            j.rotation.y = i * 1.3;
            row.add(j);
        }
        const pull = new THREE.Group();
        g.add(pull);
        const tips = ()=>{
            const t = new THREE.Group();
            for(let k = 0; k < 3; k++){
                const c = new THREE.CatmullRomCurve3([
                    V(0.03, 0.5, 0),
                    V(0.07, 0.72, 0.02),
                    V(0.14, 0.78, 0.03),
                    V(0.2, 0.7, 0.03)
                ]);
                const m = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.024, 7), M("#e0552b", 0.5));
                m.rotation.y = k * 2.1;
                t.add(m);
            }
            return t;
        };
        const J = [
            0,
            1,
            2
        ].map(()=>{
            const j = kendi();
            const tp = tips();
            j.add(tp);
            pull.add(j);
            return {
                j,
                tp
            };
        });
        const ARR = [
            150,
            200,
            245
        ], FX = [
            2.05,
            1.2,
            0.35
        ];
        const oc = octopus();
        oc.g.scale.setScalar(0.85);
        pull.add(oc.g);
        const rUp = rope(0.03), rDown = rope(0.03);
        pull.add(rUp, rDown);
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS), lf = f - LEG.A2;
                w.tick(t);
                row.visible = f < LEG.A2;
                pull.visible = f >= LEG.A2;
                if (!pull.visible) return;
                J.forEach(({ j, tp }, k)=>{
                    const s = clamp01((lf - (ARR[k] - 46)) / 46);
                    j.visible = s > 0;
                    const up = sm(s / 0.3), sl = sm((s - 0.3) / 0.7);
                    j.position.set(lerp(1.2, FX[k], sl), lerp(-1.3, 0, up), lerp(-4.95, -0.7, sl));
                    j.rotation.set(-0.28 * (1 - sl) * (s < 0.3 ? 0.5 : 1), 0, 0.05 * Math.sin(lf * 0.3 + k));
                    tp.rotation.y = Math.sin(t * 2 + k) * 0.4;
                    tp.visible = true;
                });
                const o0 = 200, o1 = 222, o2 = 250, mouth = V(1.2, 0.62, -0.7), rim = V(1.2, 1.0, -0.66), land = V(0.62, 0.02, 0.1);
                oc.g.visible = lf >= o0 - 4;
                const p = lf < o1 ? mouth.clone().lerp(rim, sm((lf - o0) / (o1 - o0))) : rim.clone().lerp(land, sm((lf - o1) / (o2 - o1))).add(V(0, Math.sin(clamp01((lf - o1) / (o2 - o1)) * Math.PI) * 0.18, 0));
                oc.g.position.copy(p);
                oc.g.rotation.y = lerp(-0.4, -Math.PI / 2 - 0.35, sm((lf - o1) / 30));
                oc.g.rotation.z = lf < o2 ? -0.5 * (1 - sm((lf - o1) / (o2 - o1))) : 0;
                poseOcto(oc, t, lf < o2 ? {
                    lift: 0.4,
                    curl: 0.3,
                    wave: 0.35,
                    rate: 4
                } : {
                    lift: -0.2,
                    curl: 0.2,
                    wave: 0.28,
                    rate: 2.2
                });
                J[1].tp.visible = lf < o0 - 4;
                const hand = V(1.2, 0.9, 0.15), edge = V(1.2, 0.12, -4.95);
                setSeg(rUp, hand, edge);
                setSeg(rDown, edge, V(1.2, -3.2, -4.95));
                rUp.visible = rDown.visible = lf > 60;
            }
        };
    }
    perahu(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const w = sea(g, 0.0, "#2a7f98");
        harbour(g, -7, 1.0);
        const b = boat(g);
        b.position.y = 0;
        g.add(box(1.5, 1.0, 0.07, M("#8a6642", 0.9), 2.5, 1.3, -0.45), box(0.08, 1.4, 0.08, M("#6a4a2a"), 1.8, 1.2, -0.45), box(0.08, 1.4, 0.08, M("#6a4a2a"), 3.2, 1.2, -0.45));
        for(let i = 0; i < 6; i++)g.add(cyl(0.025, 0.025, 0.14, M("#3a2a1c", 0.8), 1.95 + i * 0.22, 1.42 + i % 2 * -0.3, -0.38));
        for (const x of [
            -2.95,
            -1.85
        ])g.add(cyl(0.05, 0.05, 1.5, M("#7a5a38", 0.9), x, 1.3, -0.5));
        {
            const cb = cyl(0.035, 0.035, 1.2, M("#7a5a38", 0.9), -2.4, 2.05, -0.5);
            cb.rotation.z = Math.PI / 2;
            g.add(cb);
        }
        g.add(box(0.9, 0.42, 0.5, M("#7a5a38", 0.9), -1.2, 0.78, -0.5), place(box(0.9, 0.05, 0.5, M("#8a6642", 0.9), -1.2, 1.15, -0.95), -1.2, 1.15, -0.95));
        const bucket = cyl(0.22, 0.16, 0.34, M("#2f7fc0", 0.5), 1.25, 0.72, 0.6, 16);
        g.add(bucket);
        const jar = kendi();
        jar.position.set(-0.5, 0.55, 0.55);
        g.add(jar);
        for (const [x, z, ry, c] of [
            [
                -14,
                -3.5,
                0.1,
                "#b8473a"
            ],
            [
                13,
                -3,
                -0.2,
                "#c79a3a"
            ]
        ]){
            const o = boat(g, {
                color: c,
                scale: 0.9
            });
            o.position.set(x, 0, z);
            o.rotation.y = ry;
        }
        farland(g, 21, "#5d8a63", 180);
        return {
            tick: (t)=>{
                w.tick(t);
                b.position.y = Math.sin(t * 1.4) * 0.015;
            }
        };
    }
    warung(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const w = sea(g, -1.1, "#2a7f98");
        g.add(box(16, 0.3, 9, pbr("planks", {
            tile: 1.6,
            tint: "#c0996a",
            normal: 0.9
        }), 0, -0.15, 0.5));
        g.add(box(6.6, 1.0, 0.8, pbr("planks", {
            tile: 1.2,
            tint: "#a87d50",
            normal: 0.9
        }), 0, 0.5, -1.4), box(7, 0.08, 1.0, M("#d9c49a", 0.7), 0, 1.04, -1.4));
        g.add(box(7.4, 3.0, 0.12, pbr("planks", {
            tile: 1.4,
            tint: "#8f6a44",
            normal: 0.9
        }), 0, 1.5, -3.2));
        for (const y of [
            1.0,
            1.7,
            2.4
        ])g.add(box(7, 0.06, 0.5, M("#b88a4a", 0.85), 0, y, -2.95));
        const r = rng(4), cols = [
            "#c8402f",
            "#3f7fb5",
            "#e8c14a",
            "#4aa36a",
            "#7a5aa8",
            "#d9d2c0"
        ];
        for (const y of [
            1.0,
            1.7,
            2.4
        ])for(let i = 0; i < 12; i++){
            const c = cols[Math.floor(r() * cols.length)], h = 0.22 + r() * 0.2;
            g.add(cyl(0.07, 0.09, h, M(c, 0.4), -3.1 + i * 0.56 + r() * 0.1, y + 0.03 + h / 2, -2.95));
        }
        for (const x of [
            -3.5,
            3.5
        ])for (const z of [
            -3.0,
            2.2
        ])g.add(cyl(0.09, 0.09, 3.4, M("#6a4a2a", 0.9), x, 1.7, z));
        const roof = box(8.6, 0.12, 6.4, M("#b79a52", 1), 0, 3.5, -0.4);
        roof.rotation.x = -0.12;
        g.add(roof);
        for(let i = 0; i < 9; i++){
            const sl = box(8.6, 0.05, 0.09, M("#8a7038", 1), 0, 3.57, -3.4 + i * 0.7);
            sl.rotation.x = -0.12;
            g.add(sl);
        }
        for (const x of [
            -2.2,
            0,
            2.2
        ]){
            g.add(cyl(0.01, 0.01, 0.6, M("#222"), x, 3.1, -0.8));
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({
                color: "#fff1c4",
                emissive: "#ffd98a",
                emissiveIntensity: 1.2
            }));
            bulb.position.set(x, 2.78, -0.8);
            g.add(bulb);
        }
        for (const x of [
            -1.6,
            -0.9,
            1.9,
            2.4
        ])g.add(cyl(0.05, 0.05, 0.12, new THREE.MeshStandardMaterial({
            color: "#7a4a24",
            roughness: 0.2,
            transparent: true,
            opacity: 0.85
        }), x, 1.14, -1.35));
        g.add(cyl(0.2, 0.26, 0.28, M("#b9b3a6", 0.4), 3.0, 1.2, -1.4), cyl(0.0, 0.2, 0.22, M("#b9b3a6", 0.4), 3.0, 1.45, -1.4));
        g.add(box(1.4, 0.45, 0.45, M("#d9c49a", 1), -3.1, 0.22, -2.2), box(1.0, 0.45, 0.5, M("#c9b48a", 1), -2.9, 0.22, -2.7));
        g.add(box(2.4, 0.4, 0.5, M("#8a6642", 0.9), 1.8, 0.2, 1.8), box(2.4, 0.4, 0.5, M("#8a6642", 0.9), -1.8, 0.2, 1.8));
        g.add(box(1.6, 2.6, 0.2, pbr("plaster", {
            tile: 2,
            tint: "#d8c9a8"
        }), 8.5, 1.3, -1), box(1.6, 2.6, 0.2, pbr("plaster", {
            tile: 2,
            tint: "#c9d6c6"
        }), -8.5, 1.3, -1));
        farland(g, 33);
        for (const [x, z, ry, c] of [
            [
                -20,
                -50,
                0.4,
                "#b8473a"
            ],
            [
                30,
                -70,
                -0.3,
                "#3a6ea5"
            ]
        ])farBoat(g, x, -1.0, z, ry, c);
        for(let i = 0; i < 6; i++)g.add(place(roundTree(i + 9, 5 + i % 2), -16 + i * 6.5, 0, -22 - i % 2 * 6));
        return {
            tick: (t)=>{
                w.tick(t);
            }
        };
    }
    laut(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        const w = sea(g, 0.0, "#1f7690"), b = boat(g);
        for(let i = 0; i < 3; i++)farBoat(g, -40 + i * 45, 0, -70 - i * 25, 0.5 + i, [
            "#b8473a",
            "#3a6ea5",
            "#c79a3a"
        ][i]);
        farland(g, 51, "#5d8a63", 200, 0.3);
        const REL = [
            53,
            71,
            89,
            105
        ], pile = (i)=>V(0.6 + 0.5 * i, 0.55, 0.35), slot = (i)=>V(-4.9 - 1.7 * i, 0.0, 0.25), hand = V(-1.0, 1.3, 0.3);
        const jars = REL.map((_, i)=>{
            const j = kendi();
            g.add(j);
            return j;
        });
        const rings = REL.map(()=>{
            const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({
                color: "#f2fbff",
                transparent: true,
                depthWrite: false
            }));
            g.add(r);
            return r;
        });
        const cols = REL.map(()=>{
            const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1, 10, 1, true), new THREE.MeshBasicMaterial({
                color: "#f2fbff",
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide
            }));
            g.add(c);
            return c;
        });
        const segs = REL.map(()=>{
            const s = rope(0.03);
            g.add(s);
            return s;
        });
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS), lf = f - LEG.D;
                w.tick(t);
                b.position.y = Math.sin(t * 1.4) * 0.02;
                b.rotation.z = Math.sin(t * 1.1) * 0.01;
                REL.forEach((rel, i)=>{
                    const j = jars[i], pl = pile(i), sl = slot(i), land = rel + 16;
                    let p, vis = true, tilt = 0;
                    if (lf < rel - 26) p = pl;
                    else if (lf < rel) {
                        const u = sm((lf - (rel - 26)) / 20), q = pl.clone().lerp(hand, u);
                        q.y += Math.sin(u * Math.PI) * 0.3;
                        p = lf < rel - 6 ? q : hand.clone();
                    } else if (lf < land) {
                        const v = (lf - rel) / 16;
                        p = hand.clone().lerp(sl, v);
                        p.y = lerp(hand.y, sl.y, v) + 1.5 * 4 * v * (1 - v);
                        tilt = v * 1.4;
                    } else {
                        const s = clamp01((lf - land) / 34);
                        p = sl.clone();
                        p.y = sl.y - s * 2.6;
                        vis = s < 0.95;
                        tilt = 1.4 + s * 0.4;
                    }
                    j.position.copy(p);
                    j.rotation.set(0, 0, tilt);
                    j.visible = vis;
                    const k = lf - land;
                    rings[i].visible = k >= 0 && k < 26;
                    if (rings[i].visible) {
                        const s = 0.2 + k * 0.07;
                        rings[i].scale.set(s, 1, s);
                        rings[i].position.set(sl.x, 0.03, sl.z);
                        rings[i].material.opacity = 1 - k / 26;
                    }
                    cols[i].visible = k >= 0 && k < 14;
                    if (cols[i].visible) {
                        const h = Math.sin(k / 14 * Math.PI) * 1.3;
                        cols[i].scale.set(1 + k * 0.06, Math.max(0.01, h), 1 + k * 0.06);
                        cols[i].position.set(sl.x, h / 2, sl.z);
                        cols[i].material.opacity = 0.8 * (1 - k / 14);
                    }
                    const prev = i === 0 ? V(-3.75, 0.72, 0.2) : slot(i - 1).add(V(0, -0.04, 0));
                    segs[i].visible = lf >= land;
                    if (segs[i].visible) setSeg(segs[i], prev, sl.clone().add(V(0, -0.04, 0)));
                });
            }
        };
    }
    dasar(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        g.add(box(120, 1, 120, M("#c9bd98", 1), 0, -0.5, -20));
        const r = rng(77), stone = M("#56646b", 0.95, {
            flat: true
        }), stone2 = M("#6b7a80", 0.95, {
            flat: true
        });
        const rock = (x, y, z, rr, sy, s, m = stone)=>{
            const o = new THREE.Mesh(blobGeo(rr, s, 0.22, sy), m);
            o.position.set(x, y, z);
            o.castShadow = o.receiveShadow = true;
            g.add(o);
        };
        rock(-1.35, 0.7, -4.7, 1.5, 0.85, 3);
        rock(2.0, 0.7, -4.7, 1.4, 0.82, 5);
        rock(-3.4, 0.5, -5.0, 1.0, 0.7, 8, stone2);
        rock(3.9, 0.5, -5.3, 1.1, 0.7, 9, stone2);
        g.add(box(1.1, 1.3, 1.8, M("#0b0c10", 1), 0.38, 0.6, -5.6));
        rock(0.4, 1.2, -6.6, 2.2, 0.8, 11);
        rock(-4.5, 1.0, -7.5, 2.4, 0.8, 12, stone2);
        rock(5, 1.0, -7.8, 2.4, 0.8, 13, stone2);
        rock(0, 2.0, -10, 4.2, 0.7, 14, stone2);
        for(let i = 0; i < 16; i++)rock(-9 + r() * 18, 0.1, -1 - r() * 6.5, 0.2 + r() * 0.4, 0.6, 20 + i, r() > 0.5 ? stone : stone2);
        const weeds = [];
        for(let i = 0; i < 16; i++){
            const wd = seaweed(i, 1.2 + r() * 1.4);
            wd.position.set(-9 + r() * 18, 0, -r() * 8 - 1.5);
            if (Math.abs(wd.position.x - 0.4) < 1 && wd.position.z < -3) wd.position.x += 2.4;
            g.add(wd);
            weeds.push(wd);
        }
        const cs = [
            "#e65f8c",
            "#f2a33a",
            "#8b5fe0",
            "#4fc3b5"
        ];
        for(let i = 0; i < 9; i++){
            const c = coral(i + 40, [
                "branch",
                "brain",
                "tube",
                "fan"
            ][i % 4], cs[i % 4], 0.9 + r() * 0.6);
            c.position.set(-8 + r() * 16, 0, -3 - r() * 5);
            if (Math.abs(c.position.x - 0.4) < 1.3) c.position.x += 3;
            g.add(c);
        }
        const sc1 = school(26, 3, "#ffd24a"), sc2 = school(20, 8, "#7fd0ff");
        g.add(sc1.mesh, sc2.mesh);
        for(let i = 0; i < 4; i++)g.add(lightShaft(V(-6 + i * 5, 17, -6), V(-9 + i * 5.4, 0, -1), 0.7, 3.2, "#d8fbff", 0.2));
        const sk = shark();
        sk.scale.setScalar(1.1);
        g.add(sk);
        const jar = kendi();
        g.add(jar);
        const oc = octopus();
        oc.g.scale.setScalar(0.85);
        g.add(oc.g);
        const rp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(0, 1, 0)), 2, 0.03, 6), M("#cdb177", 0.95));
        g.add(rp);
        const ropeAt = (neck, slack)=>{
            const top = V(3.9, 17, -2.4), pts = [
                top,
                V(3.85, 9, -2.4),
                V(lerp(3.7, 4.5, slack), lerp(neck.y + 2, 0.25, slack), lerp(-2.45, -1.7, slack)),
                V(lerp(neck.x + 0.1, 4.0, slack), lerp(neck.y + 0.4, 0.05, slack), lerp(neck.z, -2.2, slack)),
                neck.clone()
            ];
            rp.geometry.dispose();
            rp.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 6);
        };
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS), lf = f - LEG.E;
                weeds.forEach((wd, i)=>wd.sway(t + i));
                sc1.tick(t, [
                    -2,
                    2.2,
                    -4
                ]);
                sc2.tick(t * 0.8, [
                    3,
                    3.6,
                    -6
                ]);
                const sp = sharkE(lf);
                sk.position.set(...sp);
                sk.rotation.y = 0;
                sk.tail.rotation.y = Math.sin(t * 2.6) * 0.35;
                const jj = jarE(lf);
                jar.position.set(...jj.pos);
                jar.rotation.set(0, 0, jj.rotZ);
                const nk = V(jj.pos[0] - Math.sin(jj.rotZ) * 0.6 * JS, jj.pos[1] + Math.cos(jj.rotZ) * 0.6 * JS, jj.pos[2]);
                ropeAt(nk, lf > 326 ? 0 : jj.slack);
                rp.visible = lf > 270;
                const o = octoE(lf);
                oc.g.position.set(o.pos[0], o.pos[1] - 0.11, o.pos[2]);
                oc.g.rotation.set(0, o.yaw, 0);
                if (o.mode === "jar" || o.mode === "rise") {
                    const cx = jj.pos[0] - Math.sin(jj.rotZ) * 0.3 * JS, cy = jj.pos[1] + Math.cos(jj.rotZ) * 0.3 * JS;
                    oc.g.position.set(cx, cy - 0.07, jj.pos[2]);
                    oc.g.rotation.set(0, 0, jj.rotZ);
                    oc.g.scale.setScalar(0.5);
                } else oc.g.scale.setScalar(1.15);
                poseOcto(oc, t, o.mode === "hide" ? {
                    lift: 0.1,
                    curl: 0.5,
                    wave: 0.1,
                    rate: 2
                } : o.mode === "crawl" ? {
                    lift: -0.5,
                    curl: 0.12,
                    wave: 0.32,
                    rate: 2.4 + o.crawl * 4
                } : {
                    lift: 0.0,
                    curl: 0.4,
                    wave: 0.12,
                    rate: 2
                });
            }
        };
    }
    karang(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        g.add(box(120, 1, 90, M("#c9bd98", 1), 0, -0.5, 10));
        const r = rng(91), rk = [
            M("#4d6068", 0.95, {
                flat: true
            }),
            M("#5e7078", 0.95, {
                flat: true
            }),
            M("#44565f", 0.95, {
                flat: true
            })
        ];
        for(let iy = 0; iy < 9; iy++)for(let ix = -5; ix <= 5; ix++){
            const o = new THREE.Mesh(blobGeo(2.3 + r() * 0.8, iy * 20 + ix + 50, 0.2, 0.9), rk[(ix + iy + 20) % 3]);
            o.position.set(ix * 3.5 + iy % 2 * 1.7, iy * 2.0 - 0.2, -7.2 + r() * 0.8);
            g.add(o);
        }
        const pal = [
            "#e65f8c",
            "#f2a33a",
            "#8b5fe0",
            "#e8d44a",
            "#4fc3b5",
            "#ff7a59",
            "#58b0e8"
        ], kinds = [
            "branch",
            "brain",
            "tube",
            "fan"
        ];
        for(let i = 0; i < 150; i++){
            const c = coral(100 + i, kinds[i % 4], pal[Math.floor(r() * pal.length)], 0.8 + r() * 1.0);
            c.position.set(-11 + r() * 22, 0.3 + r() * 14.5, -4.4 - r() * 0.6);
            c.rotation.x = Math.PI / 2 + (r() - 0.5) * 0.4;
            c.rotation.z = r() * 6;
            g.add(c);
        }
        for(let i = 0; i < 14; i++){
            const c = coral(300 + i, kinds[i % 4], pal[i % pal.length], 1.2 + r());
            c.position.set(-9 + r() * 18, 0, -3.2 - r() * 1.2);
            g.add(c);
        }
        const weeds = [];
        for(let i = 0; i < 12; i++){
            const wd = seaweed(60 + i, 1.4 + r() * 1.6);
            wd.position.set(-8 + r() * 16, 0, -2.2 - r() * 0.6);
            g.add(wd);
            weeds.push(wd);
        }
        const surf = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({
            color: "#c9f6ff",
            fog: false
        }));
        surf.position.y = 21;
        g.add(surf);
        for(let i = 0; i < 4; i++)g.add(lightShaft(V(-7 + i * 4.6, 21, -1), V(-9 + i * 5, 0, 1), 0.8, 3.0, "#d8fbff", 0.16));
        const sc = [
            school(30, 1, "#ffd24a"),
            school(22, 2, "#7fd0ff"),
            school(26, 6, "#ff8f6a")
        ];
        sc.forEach((s)=>g.add(s.mesh));
        const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 40, 6), M("#cdb177", 0.95));
        rp.position.set(0, 10, 0);
        g.add(rp);
        const N = 7, jars = [], tips = ()=>{
            const t = new THREE.Group();
            for(let k = 0; k < 3; k++){
                const c = new THREE.CatmullRomCurve3([
                    V(0.03, 0.5, 0),
                    V(0.07, 0.72, 0.02),
                    V(0.14, 0.78, 0.03),
                    V(0.2, 0.7, 0.03)
                ]);
                {
                    const tm = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.024, 7), M("#e0552b", 0.5));
                    tm.rotation.y = k * 2.1;
                    t.add(tm);
                }
            }
            return t;
        };
        for(let i = 0; i < N; i++){
            const j = kendi({
                cut: i === 0
            });
            if (i > 0) j.add(tips());
            g.add(j);
            jars.push(j);
        }
        const oc = octopus();
        oc.g.scale.setScalar(0.6);
        oc.g.rotation.x = Math.PI / 2;
        g.add(oc.g);
        return {
            tick: (t)=>{
                const f = Math.round(t * FPS), lf = f - LEG.F;
                weeds.forEach((wd, i)=>wd.sway(t + i));
                sc.forEach((s, i)=>s.tick(t * (0.8 + i * 0.1), [
                        -3 + i * 3,
                        3 + i * 4,
                        -1
                    ]));
                jars.forEach((j, i)=>{
                    j.position.set(0, jarFy(lf, i), 0);
                    j.rotation.y = i === 0 ? 0 : i * 1.1 + Math.sin(t * 0.9 + i) * 0.05;
                });
                const y0 = jars[0].position.y;
                oc.g.position.set(0, y0 + 0.28 * JS, -0.2);
                poseOcto(oc, t, {
                    lift: 0.0,
                    curl: 0.25 + 0.1 * Math.sin(t * 1.2),
                    wave: 0.07,
                    rate: 2.4
                });
            }
        };
    }
    pasar(root, at) {
        const g = new THREE.Group();
        g.position.set(...at);
        root.add(g);
        g.add(box(60, 0.3, 40, pbr("cobble", {
            tile: 3,
            tint: "#d4d6d0",
            normal: 0.7
        }), 0, -0.15, -4));
        const tarp = (x, w, c1, c2, z)=>{
            for(let i = 0; i < 6; i++){
                const s = box(w / 6, 0.08, 6.2, M(i % 2 ? c1 : c2, 0.8), x - w / 2 + (i + 0.5) * (w / 6), 3.5 - 0.0, z);
                s.rotation.x = -0.14;
                g.add(s);
            }
            for (const dx of [
                -w / 2 + 0.2,
                w / 2 - 0.2
            ])for (const dz of [
                -2.4,
                2.4
            ])g.add(cyl(0.07, 0.07, 3.6, M("#6a4a2a", 0.9), x + dx, 1.8, z + dz));
        };
        tarp(1.0, 9, "#6fb0e8", "#fbf8ef", -1.2);
        tarp(-11, 8, "#f2a35c", "#fbf8ef", -4);
        tarp(12, 8, "#7acb8a", "#fbf8ef", -4);
        g.add(box(3.4, 0.9, 1.1, pbr("plaster", {
            tile: 1.5,
            tint: "#d9dde0",
            normal: 0.6
        }), 1.4, 0.45, 0.1), box(3.5, 0.06, 1.2, M("#eef3f5", 0.35), 1.4, 0.93, 0.1));
        const fishM = [
            M("#b9c6d1", 0.3),
            M("#d94a4a", 0.4),
            M("#5f8fb8", 0.35)
        ], r = rng(12);
        for(let i = 0; i < 18; i++){
            const f = new THREE.Group(), m = fishM[i % 3];
            const bd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), m);
            bd.scale.set(1.6, 0.55, 0.6);
            const tl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), m);
            tl.rotation.z = Math.PI / 2;
            tl.position.x = -0.38;
            f.add(bd, tl);
            f.position.set(-0.1 + i % 6 * 0.54, 1.02, -0.2 + Math.floor(i / 6) * 0.3);
            f.rotation.y = (r() - 0.5) * 0.8;
            g.add(f);
        }
        g.add(cyl(0.2, 0.2, 0.05, M("#9aa3ad", 0.4), 2.9, 1.0, 0.3), cyl(0.02, 0.02, 0.5, M("#9aa3ad", 0.4), 2.9, 1.25, 0.3), cyl(0.02, 0.02, 0.5, M("#9aa3ad", 0.4), 2.9, 1.25, 0.3));
        for (const [x, z, c] of [
            [
                -6,
                -1,
                "#2f7fc0"
            ],
            [
                -6.8,
                -0.4,
                "#e8742c"
            ],
            [
                6,
                0.5,
                "#2f7fc0"
            ],
            [
                6.7,
                -0.2,
                "#4aa36a"
            ]
        ])g.add(cyl(0.34, 0.28, 0.5, M(c, 0.5), x, 0.25, z, 16));
        for (const x of [
            -9,
            -3,
            6,
            13
        ]){
            g.add(box(2.6, 0.9, 1.0, pbr("plaster", {
                tile: 1.5,
                tint: "#d9dde0"
            }), x, 0.45, -5));
            for(let i = 0; i < 8; i++){
                const fm = place(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), fishM[i % 3]), x - 1 + i * 0.28, 1.0, -5);
                fm.scale.set(1.5, 0.5, 0.6);
                g.add(fm);
            }
        }
        g.add(box(60, 8, 0.6, pbr("plaster", {
            tile: 3,
            tint: "#f0e6cf"
        }), 0, 4, -14), box(60, 0.8, 0.8, M("#8f4a35", 0.8), 0, 8.2, -14));
        for (const x of [
            -20,
            -10,
            0,
            10,
            20
        ])g.add(box(2.2, 3.6, 0.2, M("#5f8fb8", 0.6), x, 3.0, -13.6));
        for(let i = 0; i < 6; i++){
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({
                color: "#fff1c4",
                emissive: "#ffd98a",
                emissiveIntensity: 1.1
            }));
            b.position.set(-3 + i * 2.2, 3.0, 0.2);
            g.add(b);
            g.add(cyl(0.01, 0.01, 0.6, M("#222"), -3 + i * 2.2, 3.3, 0.2));
        }
        farland(g, 71, "#6f8f78", 230);
        return {
            tick: (_t)=>{}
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
        const UW = UNDERWATER.has(s.place), FL = FILL[s.light];
        this.hemi.color.set(UW ? "#7fd8e8" : FL.sky);
        this.hemi.groundColor.set(UW ? "#c9b98a" : FL.ground);
        this.hemi.intensity = UW ? 0.55 : FL.hemi + (s.place === "warung" ? 0.55 : s.place === "pasar" ? 0.5 : 0);
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        this.rim.color.set(FL.rim);
        this.rim.intensity = UW ? 0.25 : FL.rimI;
        this.lastSun.copy(sunDir);
        this.light = s.light;
        this.places.show([
            {
                name: s.place,
                light: s.light
            }
        ], t, cam.position);
        this.occ.apply(TAKE.occluderAt(f));
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.sky.visible = !UW;
        this.clouds.visible = !UW;
        this.rfog.color.set(UW ? s.place === "dasar" ? "#1f8199" : "#2392ad" : P.fog);
        this.rfog.density = UW ? s.place === "dasar" ? 0.04 : 0.03 : P.fogDensity * 1.2;
        scene.fog = this.rfog;
        scene.background = UW ? new THREE.Color(s.place === "dasar" ? "#1f8199" : "#2392ad") : null;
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
