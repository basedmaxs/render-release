import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, fieldsTex, dirtTex, tileTex, plasterTex, plankTex, natureKit, paint, blobGeo } from "./diorama.js";
import { plate } from "./labels.js";
import { rng, ctex, jit } from "./paint.js";
import { Blockout } from "./blockout.js";
import { ColorRig } from "./rich.js";
import { SHOTS, TREE, FLUTE_BASE_Y, FLUTE_TOP_Y, FLUTE_SLITS, ROOM_A, ROOM_B } from "./story.js";
import { waterNear } from "./paint.js";
export const LABELS = {
    flute: [
        "SULING ANGIN"
    ]
};
const smooth = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const RIVER_Z = -28.6;
export const groundY = (x, z)=>{
    let h = -0.12;
    h -= 0.9 * (1 - smooth(2.4, 4.2, Math.abs(z - RIVER_Z)));
    h += smooth(-62, -125, z) * (16 + 6 * Math.sin(x * 0.03 + 1) + 4 * Math.sin(x * 0.07));
    h += hill(x, z, -120, -10, 62, 80, 12) + hill(x, z, 132, -20, 72, 80, 15) + hill(x, z, 0, 80, 120, 40, 4);
    h += Math.sin(x * 0.05) * Math.cos(z * 0.06) * 0.7 * smooth(48, 100, Math.hypot(x * 0.8, z + 4));
    return h;
};
const farY = (x, z)=>{
    const d = Math.max(0, -z - 150);
    return 6 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 300, d) * (60 + 38 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02));
};
const texPaddy = (key, a, b, c)=>ctex(`paddy|${key}`, 512, 512, (g, r)=>{
        g.fillStyle = a;
        g.fillRect(0, 0, 512, 512);
        for(let i = 0; i < 26; i++){
            g.fillStyle = `rgba(190,215,230,${0.05 + r() * 0.08})`;
            g.fillRect(r() * 512, r() * 512, 40 + r() * 110, 3 + r() * 5);
        }
        for(let y = 10; y < 512; y += 32)for(let x = y / 32 % 2 ? 0 : 16; x < 512; x += 32){
            g.fillStyle = jit(r, b, 0.12, 5, 0.12);
            for(let k = 0; k < 5; k++){
                g.beginPath();
                g.ellipse(x + 2 + (r() - 0.5) * 7, y + (r() - 0.5) * 5, 2.2, 8 + r() * 5, (r() - 0.5) * 0.7, 0, 7);
                g.fill();
            }
            g.fillStyle = c;
            g.fillRect(x - 1, y + 7, 2, 4);
        }
    });
const texWeave = ()=>ctex("weave", 256, 256, (g, r)=>{
        g.fillStyle = "#c9a661";
        g.fillRect(0, 0, 256, 256);
        for(let y = 0; y < 256; y += 16)for(let x = 0; x < 256; x += 16){
            const up = (x + y) / 16 % 2 === 0;
            g.fillStyle = jit(r, up ? "#d7b46c" : "#b99552", 0.07, 3, 0.08);
            g.fillRect(x + 1, y + 1, 14, 14);
            g.fillStyle = "rgba(60,40,20,0.22)";
            g.fillRect(x + (up ? 0 : 14), y, 1.4, 16);
        }
    });
const texThatch = ()=>ctex("thatch", 256, 256, (g, r)=>{
        g.fillStyle = "#a88a4a";
        g.fillRect(0, 0, 256, 256);
        for(let i = 0; i < 900; i++){
            g.strokeStyle = jit(r, [
                "#c9a860",
                "#8a6e36",
                "#d8bb7a",
                "#7a5f2c"
            ][i % 4], 0.1, 3, 0.1);
            g.lineWidth = 1 + r() * 1.4;
            const x = r() * 256, y = r() * 256;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + (r() - 0.5) * 3, y + 10 + r() * 16);
            g.stroke();
        }
        for(let y = 0; y < 256; y += 32){
            g.fillStyle = "rgba(40,28,10,0.28)";
            g.fillRect(0, y, 256, 2);
        }
    });
const texMat = ()=>ctex("tikar", 256, 256, (g, r)=>{
        g.fillStyle = "#cfb577";
        g.fillRect(0, 0, 256, 256);
        for(let cy = 0; cy < 16; cy++)for(let cx = 0; cx < 16; cx++){
            const horiz = (cx + cy) % 2 === 0;
            for(let k = 0; k < 4; k++){
                g.fillStyle = jit(r, k % 2 ? "#dcc58a" : "#c9ae6c", 0.04, 2, 0.05);
                if (horiz) g.fillRect(cx * 16 + 0.5, cy * 16 + k * 4 + 0.5, 15, 3);
                else g.fillRect(cx * 16 + k * 4 + 0.5, cy * 16 + 0.5, 3, 15);
            }
        }
        g.fillStyle = "#7a5a30";
        g.fillRect(0, 0, 256, 6);
        g.fillRect(0, 250, 256, 6);
    });
const texGabah = ()=>ctex("gabah", 256, 256, (g, r)=>{
        g.fillStyle = "#e0b83c";
        g.fillRect(0, 0, 256, 256);
        for(let i = 0; i < 3200; i++){
            g.fillStyle = jit(r, [
                "#f3cf55",
                "#cf9f2c",
                "#e9bd44",
                "#b88a24"
            ][i % 4], 0.08, 3, 0.1);
            g.beginPath();
            g.ellipse(r() * 256, r() * 256, 2.6, 1.1, r() * 3, 0, 7);
            g.fill();
        }
        for(let y = 0; y < 256; y += 24){
            g.fillStyle = "rgba(120,80,10,0.18)";
            g.fillRect(0, y, 256, 2);
        }
    });
const texBatik = ()=>ctex("batik", 128, 128, (g, r)=>{
        g.fillStyle = "#7a3a5a";
        g.fillRect(0, 0, 128, 128);
        for(let y = 0; y < 128; y += 32)for(let x = 0; x < 128; x += 32){
            g.strokeStyle = "#e8c97a";
            g.lineWidth = 2;
            g.beginPath();
            g.arc(x + 16, y + 16, 9, 0, 7);
            g.stroke();
            g.fillStyle = "#e8c97a";
            g.fillRect(x + 14, y + 14, 4, 4);
        }
        void r;
    });
export function buildWorld(root) {
    const r = rng(23), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const GLASS = "#9fc4e6", LAMPGLASS = "#ffe19a";
    const bo = new Blockout({
        "paddy young": {
            tex: ()=>texPaddy("young", "#6f9a78", "#79c452", "#e9f0c8"),
            tile: 6.4,
            rough: 0.5
        },
        "paddy mid": {
            tex: ()=>texPaddy("mid", "#5f8f6e", "#4ea83a", "#dfe8b8"),
            tile: 6.4,
            rough: 0.5
        },
        "paddy ripe": {
            tex: ()=>texPaddy("ripe", "#8a9a62", "#c7b244", "#f3e7a0"),
            tile: 6.4,
            rough: 0.55
        },
        "dike dirt": {
            tex: ()=>dirtTex("#9a6a43"),
            tile: 2.4,
            rough: 1,
            kind: "ground"
        },
        "mud bank": {
            tex: ()=>dirtTex("#6e5034"),
            tile: 3,
            rough: 1,
            kind: "ground"
        },
        "river water": {
            tex: ()=>waterNear(),
            tile: 9,
            rough: 0.25,
            emissive: "#1d5a7e",
            ei: 0.2
        },
        "terrace soil": {
            tex: ()=>dirtTex("#8a6140"),
            tile: 3,
            rough: 1,
            kind: "ground"
        },
        "plank wall": {
            tex: ()=>plankTex("#a8774a", "#6a4224"),
            tile: 2.2
        },
        "bamboo wall": {
            tex: ()=>texWeave(),
            tile: 1.5,
            rough: 0.9
        },
        "tile roof": {
            tex: ()=>tileTex("#c0583a", "#7a2e22"),
            tile: 2.2,
            bump: 1.6
        },
        "thatch roof": {
            tex: ()=>texThatch(),
            tile: 2.4,
            rough: 1,
            bump: 1.4
        },
        "eaves": "#5a3a22",
        "timber": DIO.wood,
        "dark timber": DIO.woodDark,
        "trim": "#e8d8b4",
        "stone": {
            tex: ()=>plasterTex("#bdb6a6"),
            tile: 2
        },
        "plank floor": {
            tex: ()=>plankTex("#b98a56", "#6a4224"),
            tile: 2
        },
        "tikar": {
            tex: ()=>texMat(),
            tile: 1.6,
            rough: 1
        },
        "gabah": {
            tex: ()=>texGabah(),
            tile: 1.8,
            rough: 1
        },
        "mattress": "#d9d2c0",
        "pillow": "#f1ece0",
        "blanket batik": {
            tex: ()=>texBatik(),
            tile: 0.9,
            rough: 1
        },
        "sack": "#cdbb8c",
        "glass": {
            color: GLASS,
            emissive: GLASS,
            ei: 0.2
        },
        "lamp glass": {
            color: LAMPGLASS,
            emissive: LAMPGLASS,
            ei: 1.4
        },
        "brass": {
            color: DIO.gold,
            rough: 0.5
        },
        "bag red": "#b8403a",
        "rope": "#c9a468",
        "rope dark": "#6a4a28",
        "dark": "#2a2830",
        "plank bridge": {
            tex: ()=>plankTex("#9a6a40", "#5a3a20"),
            tile: 1.6
        },
        "goat": "#d8d0c0",
        "goat dark": "#6a5a4a",
        "straw": "#d9bf6a",
        "cloth white": "#f0f0f4",
        "cloth dark": "#2b2b38"
    });
    const lawn = new THREE.MeshStandardMaterial({
        map: lawnTex(),
        roughness: 0.95
    });
    lawn.userData.rich = "ground";
    root.add(terrain({
        x0: -300,
        x1: 300,
        z0: -150,
        z1: 150,
        cell: 2.4,
        h: groundY,
        tile: [
            12.8,
            10
        ],
        mat: lawn
    }));
    const fields = new THREE.MeshStandardMaterial({
        map: fieldsTex(),
        roughness: 1
    });
    fields.userData.rich = "ground";
    const far = terrain({
        x0: -1000,
        x1: 1000,
        z0: -520,
        z1: -146,
        cell: 14,
        h: farY,
        tile: [
            260,
            260
        ],
        mat: fields
    });
    far.castShadow = false;
    root.add(far);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
        color: "#4f9a3a",
        roughness: 1
    }));
    sea.position.set(0, -0.6, 500);
    sea.receiveShadow = true;
    root.add(sea);
    const XE = [
        -46,
        -34,
        -22,
        -9.3,
        3,
        12
    ], ZE = [
        0.6,
        -6,
        -12.5,
        -18.2,
        -23.2
    ];
    const kinds = [
        "paddy young",
        "paddy mid",
        "paddy ripe",
        "paddy mid",
        "paddy young",
        "paddy ripe",
        "paddy mid"
    ];
    bo.tag("dike dirt", ()=>{
        for (const x of XE)bo.box(x - (x === -9.3 ? 0.5 : 0.42), x + (x === -9.3 ? 0.5 : 0.42), -0.15, 0.2, ZE[ZE.length - 1] - 0.4, ZE[0] + 0.4);
        for (const z of ZE)bo.box(XE[0] - 0.4, XE[XE.length - 1] + 0.4, -0.15, 0.2, z - 0.42, z + 0.42);
        bo.box(-9.8, -8.8, -0.15, 0.2, ZE[ZE.length - 1] - 0.4, 1.9);
        bo.cyl(TREE[0], TREE[2], -0.15, 0.36, 3.4, 28);
    });
    for(let i = 0; i + 1 < XE.length; i++)for(let j = 0; j + 1 < ZE.length; j++){
        const k = kinds[(i * 3 + j * 2) % kinds.length];
        bo.tag(k, ()=>bo.box(XE[i] + 0.45, XE[i + 1] - 0.45, -0.15, 0.08, ZE[j + 1] + 0.45, ZE[j] - 0.45));
    }
    bo.tag("dike dirt", ()=>bo.box(12.6, 19.2, -0.15, 0.04, -10.4, 0.9));
    bo.tag("river water", ()=>bo.box(-300, 300, -1.0, -0.36, RIVER_Z - 3.1, RIVER_Z + 3.1));
    bo.tag("plank bridge", ()=>{
        bo.box(7.0, 9.2, 0.3, 0.4, RIVER_Z - 4.2, RIVER_Z + 4.2);
        for (const sx of [
            7.0,
            9.1
        ])bo.box(sx, sx + 0.1, 0.4, 1.2, RIVER_Z - 4.2, RIVER_Z + 4.2);
    });
    bo.tag("dark timber", ()=>{
        for (const sz of [
            -3.6,
            3.6
        ])for (const sx of [
            7.1,
            9.0
        ])bo.box(sx - 0.1, sx + 0.1, -0.9, 0.3, RIVER_Z + sz - 0.1, RIVER_Z + sz + 0.1);
    });
    for(let k = 0; k < 7; k++){
        const z1 = RIVER_Z - 4.6 - k * 6.4, z0 = z1 - 6.4, top = 0.5 + k * 1.7, kind = kinds[(k * 2 + 1) % kinds.length];
        bo.tag("terrace soil", ()=>bo.box(-64, 64, -1.2, top - 0.05, z0, z1));
        bo.tag(kind, ()=>bo.box(-62, 62, top - 0.05, top + 0.02, z0 + 0.5, z1 - 0.5));
    }
    const T = 0.14;
    const hut = (o)=>{
        const { x0, x1, z0, z1, floor: fl, h } = o, y1 = fl + h, ov = 0.7, ridge = o.ridge ?? "x", span = ridge === "x" ? z1 - z0 : x1 - x0, rh = (span / 2 + ov) * 0.55;
        bo.tag("plank floor", ()=>bo.box(x0 - 0.2, x1 + 0.2, -0.15, fl, z0 - 0.2, z1 + 0.2));
        bo.tag("stone", ()=>{
            bo.box(x0 - 0.22, x1 + 0.22, -0.15, 0.3, z0 - 0.22, z0 - 0.19);
        });
        bo.tag(o.wall, ()=>{
            bo.wall("x", x0, x1, z0, z0 + T, fl, y1, o.N ?? []);
            bo.wall("x", x0, x1, z1 - T, z1, fl, y1, o.S ?? []);
            bo.wall("z", z0, z1, x0, x0 + T, fl, y1, o.W ?? []);
            bo.wall("z", z0, z1, x1 - T, x1, fl, y1, o.E ?? []);
        });
        bo.gable(x0 - ov, x1 + ov, y1, z0 - ov, z1 + ov, rh, ridge, o.roof, o.wall, "eaves");
        const fr = (ops, axis, p)=>(ops ?? []).forEach((q)=>bo.tag("timber", ()=>bo.frame(axis === "x" ? "x" : "z", q.a0 - 0.06, q.a1 + 0.06, q.y0 - 0.06, q.y1 + 0.06, p, {
                        cols: 1,
                        rows: 1,
                        t: 0.09,
                        d: 0.2,
                        bars: "timber"
                    })));
        fr(o.N, "x", z0 + T / 2);
        fr(o.S, "x", z1 - T / 2);
        fr(o.W, "z", x0 + T / 2);
        fr(o.E, "z", x1 - T / 2);
        return {
            ridgeY: y1 + rh
        };
    };
    const A = ROOM_A, FA = A.floor;
    hut({
        x0: A.x0,
        x1: A.x1,
        z0: A.z0,
        z1: A.z1,
        floor: FA,
        h: 2.7,
        wall: "plank wall",
        roof: "tile roof",
        ridge: "x",
        N: [
            {
                a0: -12.5,
                a1: -10.7,
                y0: FA + 0.95,
                y1: FA + 2.05
            },
            {
                a0: -9.9,
                a1: -8.7,
                y0: FA,
                y1: FA + 2.0
            }
        ],
        S: [
            {
                a0: -11.4,
                a1: -10.3,
                y0: FA,
                y1: FA + 2.0
            }
        ],
        E: [
            {
                a0: 3.7,
                a1: 5.0,
                y0: FA + 0.95,
                y1: FA + 2.0
            }
        ]
    });
    bo.tag("stone", ()=>bo.steps("z", 0.98, 1, -9.95, -8.65, 0, 3, 0.18, 0.34));
    bo.tag("dark timber", ()=>bo.box(-14.0 + 0.14, -12.4, FA, FA + 0.42, 2.3, 5.2));
    bo.tag("mattress", ()=>bo.box(-13.96 + 0.14, -12.45, FA + 0.42, FA + 0.5, 2.34, 5.16));
    bo.tag("pillow", ()=>bo.box(-13.8, -13.1, FA + 0.5, FA + 0.64, 2.45, 3.1));
    bo.tag("blanket batik", ()=>bo.box(-13.6, -12.5, FA + 0.5, FA + 0.6, 4.35, 5.12));
    bo.tag("tikar", ()=>bo.box(-12.2, -8.6, FA, FA + 0.025, 3.0, 6.6));
    bo.tag("dark timber", ()=>{
        bo.box(-9.3, -8.3, FA, FA + 0.55, 2.3, 3.0);
        for (const [px, pz] of [
            [
                -9.25,
                2.35
            ],
            [
                -8.35,
                2.35
            ],
            [
                -9.25,
                2.95
            ],
            [
                -8.35,
                2.95
            ]
        ])bo.box(px - 0.04, px + 0.04, FA, FA + 0.55, pz - 0.04, pz + 0.04);
    });
    bo.tag("brass", ()=>bo.cyl(-8.8, 2.65, FA + 0.55, 0.14, 0.1, 12));
    bo.tag("lamp glass", ()=>bo.cyl(-8.8, 2.65, FA + 0.69, 0.22, 0.06, 10, 0.045));
    bo.tag("bag red", ()=>{
        bo.box(-12.4, -11.6, FA, FA + 0.5, 4.55, 5.1);
    });
    bo.tag("dark", ()=>bo.box(-12.3, -11.7, FA + 0.5, FA + 0.56, 4.8, 4.9));
    bo.tag("dark timber", ()=>{
        bo.box(-11.6, -10.5, FA + 1.5, FA + 1.58, 6.5, 6.85);
    });
    const B = ROOM_B, FB = B.floor;
    hut({
        x0: B.x0,
        x1: B.x1,
        z0: B.z0,
        z1: B.z1,
        floor: FB,
        h: 2.6,
        wall: "bamboo wall",
        roof: "thatch roof",
        ridge: "x",
        W: [
            {
                a0: -7.5,
                a1: -3.8,
                y0: FB + 0.85,
                y1: FB + 2.45
            }
        ],
        S: [
            {
                a0: 21.2,
                a1: 22.4,
                y0: FB,
                y1: FB + 2.0
            }
        ]
    });
    bo.tag("stone", ()=>bo.steps("z", B.z1 + 1.02, -1, 21.2, 22.4, 0, 3, 0.18, 0.34));
    bo.tag("dark timber", ()=>{
        bo.box(B.x0 + 0.16, B.x0 + 1.55, FB + 0.38, FB + 0.46, B.z0 + 1.7, B.z0 + 4.2);
        for (const [px, pz] of [
            [
                B.x0 + 0.22,
                B.z0 + 1.76
            ],
            [
                B.x0 + 1.48,
                B.z0 + 1.76
            ],
            [
                B.x0 + 0.22,
                B.z0 + 4.14
            ],
            [
                B.x0 + 1.48,
                B.z0 + 4.14
            ]
        ])bo.box(px - 0.05, px + 0.05, FB, FB + 0.38, pz - 0.05, pz + 0.05);
    });
    bo.tag("tikar", ()=>bo.box(B.x0 + 0.2, B.x0 + 1.5, FB + 0.46, FB + 0.49, B.z0 + 1.74, B.z0 + 4.16));
    bo.tag("dark timber", ()=>{
        bo.box(B.x1 - 1.3, B.x1 - 0.3, FB, FB + 0.5, B.z0 + 0.3, B.z0 + 1.4);
    });
    bo.tag("brass", ()=>bo.cyl(B.x1 - 0.8, B.z0 + 0.85, FB + 0.5, 0.14, 0.1, 12));
    bo.tag("lamp glass", ()=>bo.cyl(B.x1 - 0.8, B.z0 + 0.85, FB + 0.64, 0.22, 0.06, 10, 0.045));
    bo.tag("dark timber", ()=>{
        bo.rod([
            B.x1 - 0.3,
            FB,
            B.z1 - 0.4
        ], [
            B.x1 - 0.5,
            FB + 1.9,
            B.z1 - 0.3
        ], 0.03);
        bo.box(B.x1 - 0.62, B.x1 - 0.55, FB + 0.5, FB + 1.5, B.z1 - 0.34, B.z1 - 0.3);
    });
    bo.tag("tikar", ()=>{
        for (const [mx, mz] of [
            [
                13.4,
                -9.4
            ],
            [
                15.7,
                -9.4
            ],
            [
                13.4,
                -6.8
            ],
            [
                15.7,
                -6.8
            ],
            [
                13.4,
                -4.2
            ],
            [
                15.7,
                -4.2
            ],
            [
                13.4,
                -1.6
            ],
            [
                15.7,
                -1.6
            ]
        ])bo.box(mx, mx + 2.0, 0.04, 0.065, mz, mz + 2.2);
    });
    bo.tag("gabah", ()=>{
        for (const [mx, mz] of [
            [
                13.5,
                -9.3
            ],
            [
                15.8,
                -9.3
            ],
            [
                13.5,
                -6.7
            ],
            [
                15.8,
                -6.7
            ],
            [
                13.5,
                -4.1
            ],
            [
                15.8,
                -4.1
            ],
            [
                13.5,
                -1.5
            ],
            [
                15.8,
                -1.5
            ]
        ])bo.box(mx, mx + 1.8, 0.065, 0.1, mz, mz + 2.0);
    });
    bo.tag("sack", ()=>{
        for (const [sx, sz] of [
            [
                18.0,
                -9.6
            ],
            [
                18.5,
                -9.1
            ],
            [
                18.1,
                -8.4
            ]
        ])bo.box(sx, sx + 0.5, 0.04, 0.62, sz, sz + 0.4);
    });
    hut({
        x0: -26,
        x1: -20,
        z0: 4,
        z1: 9,
        floor: 0.55,
        h: 2.7,
        wall: "plank wall",
        roof: "tile roof",
        ridge: "x",
        N: [
            {
                a0: -24.6,
                a1: -22.4,
                y0: 1.5,
                y1: 2.6
            }
        ]
    });
    hut({
        x0: 8,
        x1: 13,
        z0: 10,
        z1: 14,
        floor: 0.55,
        h: 2.6,
        wall: "bamboo wall",
        roof: "thatch roof",
        ridge: "z",
        N: [
            {
                a0: 9.4,
                a1: 11.6,
                y0: 1.5,
                y1: 2.6
            }
        ]
    });
    hut({
        x0: 26,
        x1: 31,
        z0: 8,
        z1: 12,
        floor: 0.55,
        h: 2.6,
        wall: "plank wall",
        roof: "tile roof",
        ridge: "x",
        N: [
            {
                a0: 27.4,
                a1: 29.6,
                y0: 1.5,
                y1: 2.6
            }
        ]
    });
    const K = {
        x0: 0.8,
        x1: 5.8,
        z0: 7.0,
        z1: 10.5,
        h: 2.5
    };
    bo.tag("dark timber", ()=>{
        for (const [px, pz] of [
            [
                K.x0,
                K.z0
            ],
            [
                K.x1,
                K.z0
            ],
            [
                K.x0,
                K.z1
            ],
            [
                K.x1,
                K.z1
            ],
            [
                (K.x0 + K.x1) / 2,
                K.z0
            ],
            [
                (K.x0 + K.x1) / 2,
                K.z1
            ]
        ])bo.box(px - 0.1, px + 0.1, 0, K.h, pz - 0.1, pz + 0.1);
    });
    bo.tag("dark timber", ()=>{
        for (const zz of [
            K.z0,
            K.z1
        ])bo.box(K.x0, K.x1, 0.7, 0.78, zz - 0.03, zz + 0.03);
        bo.box(K.x0 - 0.03, K.x0 + 0.03, 0.7, 0.78, K.z0, K.z1);
        bo.box(K.x1 - 0.03, K.x1 + 0.03, 0.7, 0.78, K.z0, K.z1);
    });
    bo.gable(K.x0 - 0.9, K.x1 + 0.9, K.h, K.z0 - 0.9, K.z1 + 0.9, 1.1, "x", "thatch roof", "thatch roof", "eaves");
    bo.tag("straw", ()=>bo.box(K.x0 + 0.2, K.x0 + 1.4, 0, 0.5, K.z1 - 1.2, K.z1 - 0.2));
    for (const [gx, gz, gr] of [
        [
            K.x0 + 2.6,
            K.z0 + 1.6,
            0.5
        ],
        [
            K.x0 + 3.9,
            K.z0 + 2.3,
            -0.4
        ]
    ])bo.placed(gx, 0, gz, gr, 1, ()=>{
        bo.tag("goat", ()=>{
            bo.box(-0.42, 0.42, 0.42, 0.82, -0.18, 0.18);
            bo.box(0.36, 0.56, 0.6, 0.98, -0.12, 0.12);
            for (const [lx, lz] of [
                [
                    -0.34,
                    -0.12
                ],
                [
                    -0.34,
                    0.12
                ],
                [
                    0.34,
                    -0.12
                ],
                [
                    0.34,
                    0.12
                ]
            ])bo.box(lx - 0.04, lx + 0.04, 0, 0.42, lz - 0.04, lz + 0.04);
        });
        bo.tag("goat dark", ()=>{
            bo.box(0.5, 0.6, 0.9, 1.05, -0.08, -0.04);
            bo.box(0.5, 0.6, 0.9, 1.05, 0.04, 0.08);
        });
    });
    const sign = plate(LABELS.flute, {
        w: 1.7,
        h: 0.62,
        style: {
            bg: "#f1d9a0",
            fg: "#3d2210",
            trim: "#7a4a22",
            trimW: 0.05,
            font: "poster"
        }
    });
    sign.position.set(TREE[0], 1.95, TREE[2] + 0.56);
    root.add(sign);
    bo.tag("rope", ()=>{
        for (const sx of [
            -0.7,
            0.7
        ])bo.rod([
            TREE[0] + sx,
            2.6,
            TREE[2] + 0.3
        ], [
            TREE[0] + sx,
            2.25,
            TREE[2] + 0.54
        ], 0.018);
    });
    bo.build(root);
    const sway = [];
    const addSway = (o, ax, az, ph, hz = 0.9, k = 1)=>{
        sway.push({
            o,
            ax,
            az,
            ph,
            hz,
            k
        });
    };
    const gy = (x, z)=>Math.max(groundY(x, z), -0.12);
    const barkM = paint("#6e4a2c", 0.95), leafM = [
        paint("#3f8f35", 0.9, {
            flat: true
        }),
        paint("#4fa23a", 0.9, {
            flat: true
        }),
        paint("#2f7a35", 0.9, {
            flat: true
        })
    ];
    const tree = new THREE.Group();
    tree.position.set(TREE[0], 0, TREE[2]);
    root.add(tree);
    const tr = (r0, r1, y0, h, m = barkM)=>{
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 12), m);
        c.position.y = y0 + h / 2;
        c.castShadow = true;
        c.receiveShadow = true;
        tree.add(c);
        return c;
    };
    tr(0.82, 0.5, -0.1, 0.9);
    tr(0.5, 0.38, 0.7, 4.0);
    tr(0.38, 0.26, 4.7, 4.2);
    tr(0.26, 0.12, 8.9, 2.4);
    for(let i = 0; i < 7; i++){
        const a = i / 7 * 6.28, br = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 2.2, 7), barkM);
        br.position.set(Math.cos(a) * 0.9, 5.6 + i % 3 * 0.7, Math.sin(a) * 0.9);
        br.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
        br.castShadow = true;
        tree.add(br);
    }
    const crown = new THREE.Group();
    tree.add(crown);
    crown.position.y = -2.4;
    for(let i = 0; i < 11; i++){
        const a = i / 11 * 6.28, rad = 1.5 + i % 3 * 0.9, m = new THREE.Mesh(blobGeo(1.9 + i % 4 * 0.35, 90 + i, 0.18, 0.78), leafM[i % 3]);
        m.position.set(Math.cos(a) * rad, 7.2 + i % 4 * 0.8, Math.sin(a) * rad);
        m.castShadow = true;
        m.receiveShadow = true;
        crown.add(m);
    }
    {
        const m = new THREE.Mesh(blobGeo(2.3, 120, 0.16, 0.8), leafM[0]);
        m.position.set(0, 9.2, 0);
        m.castShadow = true;
        crown.add(m);
    }
    addSway(crown, 0.012, 0.016, 0.3, 0.7);
    const flute = new THREE.Group();
    flute.name = "suling";
    flute.position.set(TREE[0], FLUTE_BASE_Y, TREE[2] + 0.3);
    root.add(flute);
    const bamM = paint("#a7b84a", 0.7), bamD = paint("#7a8a30", 0.8), slitM = paint("#1a1e14", 1), ropeM = paint("#c9a468", 0.95), ropeD = paint("#8a6a3a", 0.95);
    const H = FLUTE_TOP_Y - FLUTE_BASE_Y;
    {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, H + 0.9, 14), bamM);
        c.position.y = (H - 0.3) / 2;
        c.castShadow = true;
        flute.add(c);
    }
    for(let y = 0.6; y < H; y += 0.95){
        const n = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), bamD);
        n.position.y = y - 0.3;
        n.scale.setScalar(1.08 - (y + 0.6) / (H + 0.9) * 0.3);
        flute.add(n);
    }
    {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.16, 0.24, 14), bamD);
        cap.position.y = H + 0.42;
        flute.add(cap);
    }
    for (const [s0, s1] of [
        [
            FLUTE_SLITS[0],
            FLUTE_SLITS[0] + 0.9
        ],
        [
            FLUTE_SLITS[0] + 1.25,
            FLUTE_SLITS[0] + 2.25
        ],
        [
            FLUTE_SLITS[0] + 2.55,
            FLUTE_SLITS[1]
        ]
    ]){
        for (const ang of [
            0,
            1.45
        ]){
            const sl = new THREE.Mesh(new THREE.BoxGeometry(0.07, s1 - s0, 0.05), slitM);
            const yy = (s0 + s1) / 2 - FLUTE_BASE_Y;
            const rr = 0.2 - 0.05 * ((yy + 0.6) / (H + 0.9)) - 0.005;
            sl.position.set(Math.sin(ang) * rr, yy, Math.cos(ang) * rr);
            sl.rotation.y = ang;
            flute.add(sl);
        }
    }
    for (const y of [
        0.7,
        1.1,
        1.5,
        1.9
    ]){
        const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.1, 14), y % 0.8 < 0.4 ? ropeM : ropeD);
        rp.position.y = y;
        flute.add(rp);
    }
    addSway(flute, 0.012, 0.016, 1.7, 0.9, 1);
    const palm = (x, z, h, sd)=>{
        const g = new THREE.Group();
        g.position.set(x, gy(x, z), z);
        root.add(g);
        const lean = (hash(sd) - 0.5) * 0.45, seg = 7;
        for(let i = 0; i < seg; i++){
            const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - i * 0.012, 0.23 - i * 0.012, h / seg + 0.05, 9), paint("#8a6a44", 0.95));
            m.position.set(lean * (i / seg) * (h / 2), (i + 0.5) * (h / seg), 0);
            m.rotation.z = -lean * 0.5;
            m.castShadow = true;
            g.add(m);
        }
        const top = new THREE.Group();
        top.position.set(lean * h * 0.5 * 0.97, h, 0);
        g.add(top);
        for(let i = 0; i < 9; i++){
            const fr = new THREE.Group();
            fr.rotation.y = i / 9 * 6.28 + sd;
            const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.55).translate(1.7, 0, 0), leafM[i % 3]);
            m.rotation.z = -0.38 - i % 2 * 0.18;
            m.castShadow = true;
            fr.add(m);
            top.add(fr);
        }
        for(let i = 0; i < 3; i++){
            const c = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), paint("#7a5a30", 0.9));
            c.position.set(Math.cos(i * 2.1) * 0.25, -0.2, Math.sin(i * 2.1) * 0.25);
            top.add(c);
        }
        addSway(top, 0.02, 0.03, sd * 1.3, 0.8);
    };
    const hash = (n)=>{
        const v = Math.sin(n * 127.1) * 43758.5453;
        return v - Math.floor(v);
    };
    for (const [x, z, h] of [
        [
            -6.5,
            8.2,
            9
        ],
        [
            -16.5,
            8.5,
            8
        ],
        [
            -5,
            -3,
            8.5
        ],
        [
            8,
            3,
            9.5
        ],
        [
            16,
            6,
            8
        ],
        [
            22,
            2,
            9.5
        ],
        [
            -27,
            12,
            9
        ],
        [
            -18,
            -6,
            8
        ],
        [
            30,
            -6,
            9
        ],
        [
            -4,
            12,
            8.5
        ],
        [
            14,
            14,
            9
        ],
        [
            -34,
            4,
            8.5
        ]
    ])palm(x, z, h, Math.abs(x * 3 + z));
    const bamboo = (x, z, n, sd)=>{
        const g = new THREE.Group();
        g.position.set(x, gy(x, z), z);
        root.add(g);
        for(let i = 0; i < n; i++){
            const a = hash(sd + i) * 6.28, d = 0.2 + hash(sd * 3 + i) * 0.7, hgt = 6.5 + hash(sd + i * 7) * 4, st = new THREE.Group();
            st.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
            st.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1);
            g.add(st);
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, hgt, 7), paint(i % 2 ? "#93ad3e" : "#a7b84a", 0.8));
            c.position.y = hgt / 2;
            c.castShadow = true;
            st.add(c);
            for(let k = 0; k < 4; k++){
                const l = new THREE.Mesh(blobGeo(0.7, sd + i + k, 0.2, 0.35), leafM[(i + k) % 3]);
                l.position.set((k - 1.5) * 0.18, hgt - 0.5 - k * 0.7, 0);
                l.scale.set(1.3, 0.6, 0.9);
                st.add(l);
            }
        }
        addSway(g, 0.015, 0.02, sd, 0.9);
    };
    for (const [x, z, n] of [
        [
            -17,
            -2,
            9
        ],
        [
            -2,
            -4,
            8
        ],
        [
            4,
            -22,
            9
        ],
        [
            17,
            -14,
            8
        ],
        [
            -30,
            -12,
            9
        ],
        [
            34,
            4,
            8
        ],
        [
            -12,
            12,
            7
        ],
        [
            10,
            8,
            6
        ]
    ])bamboo(x, z, n, Math.abs(x + z * 2));
    const V = new Batch();
    const tr2 = (x, z, h, k)=>V.add(kit[k], at(x, gy(x, z), z, r() * 6, h / 6));
    const trees = [
        "tree_1",
        "tree_2",
        "tree_3",
        "tree_4",
        "tree_5"
    ];
    for(let i = 0; i < 90; i++){
        const x = -150 + r() * 300, z = 14 + r() * 80;
        if (Math.abs(x + 11) < 12 && z < 28) continue;
        if (x > -12 && x < 8 && z < 20) continue;
        tr2(x, z, 5 + r() * 5, pickK(trees));
    }
    for(let i = 0; i < 110; i++){
        const x = -190 + r() * 380, z = -36 - r() * 70;
        if (z > RIVER_Z - 4.2 && z < RIVER_Z + 4.2) continue;
        V.add(kit[pickK(trees)], at(x, Math.max(groundY(x, z), 0.2) - 0.1, z, r() * 6, 0.8 + r() * 1.1));
    }
    for(let i = 0; i < 40; i++){
        const x = -170 + r() * 340, z = RIVER_Z + (r() < 0.5 ? 4.6 : -4.6) + (r() - 0.5) * 2;
        if (Math.abs(x - TREE[0]) < 4 || Math.abs(x - 8) < 3) continue;
        V.add(kit[pickK([
            "bush",
            "bush_flowers"
        ])], at(x, gy(x, z), z, r() * 6, 0.9 + r() * 0.9));
    }
    for(let i = 0; i < 150; i++){
        const x = -60 + r() * 120, z = 8 + r() * 36;
        if (x > -15 && x < 7 && z < 14) continue;
        V.add(kit[pickK([
            "q_Grass_Common_Tall",
            "q_Grass_Common_Short",
            "q_Flower_3_Group",
            "q_Flower_4_Group"
        ])], at(x, gy(x, z), z, r() * 6, 0.9 + r()));
    }
    for(let i = 0; i < 24; i++){
        const x = -60 + r() * 120, z = -6 - r() * 20;
        if (Math.abs(x + 9.3) < 1.2 || Math.abs(x - -22) < 0.8 || Math.abs(x - 3) < 0.8) continue;
        V.add(kit.q_Rock_Medium_1, at(x, 0.12, z, r() * 6, 0.18 + r() * 0.25));
    }
    V.build(root);
    const farm = new Batch();
    for(let i = 0; i < 9; i++){
        const x = -220 + i * 55 + r() * 30, z = -178 - r() * 60, w = 9 + r() * 6, d = 6 + r() * 3;
        farm.addGeo(new THREE.BoxGeometry(w, 4.5, d), paint(pickK([
            "#c0432f",
            "#d9a441",
            "#f1e6c8"
        ]), 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 2.2, z));
        farm.addGeo(new THREE.ConeGeometry(w * 0.78, 3, 4).rotateY(Math.PI / 4).scale(1, 1, d / w), paint("#8a3a2a", 0.9), new THREE.Matrix4().makeTranslation(x, farY(x, z) + 5.9, z));
    }
    farm.build(root, {
        cast: false
    });
    const ghost = new THREE.Group();
    ghost.name = "hantu";
    ghost.position.set(-5.6, 0.1, -25.9);
    root.add(ghost);
    {
        const sheet = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.5, 14, 6, true), new THREE.MeshStandardMaterial({
            color: "#eef0fb",
            emissive: "#aab6ee",
            emissiveIntensity: 0.55,
            roughness: 0.9,
            side: THREE.DoubleSide
        }));
        sheet.position.y = 1.25;
        ghost.add(sheet);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), new THREE.MeshStandardMaterial({
            color: "#f6f7ff",
            emissive: "#aab6ee",
            emissiveIntensity: 0.6,
            roughness: 0.9
        }));
        head.position.y = 2.45;
        ghost.add(head);
        for (const sx of [
            -0.14,
            0.14
        ]){
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), paint("#14141c", 1));
            e.position.set(sx, 2.5, 0.36);
            e.scale.set(1, 1.6, 0.5);
            ghost.add(e);
        }
        const mo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), paint("#14141c", 1));
        mo.position.set(0, 2.28, 0.38);
        mo.scale.set(1, 1.5, 0.4);
        ghost.add(mo);
        for (const sx of [
            -1,
            1
        ]){
            const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.0, 8), new THREE.MeshStandardMaterial({
                color: "#eef0fb",
                emissive: "#aab6ee",
                emissiveIntensity: 0.5
            }));
            arm.position.set(sx * 0.62, 1.7, 0.1);
            arm.rotation.z = sx * 0.9;
            ghost.add(arm);
        }
    }
    ghost.visible = false;
    const ropes = new THREE.Group();
    ropes.name = "tali";
    root.add(ropes);
    const loose = [], taut = [];
    for (const rx of [
        1.8,
        3.3,
        4.8
    ]){
        const a = new THREE.Vector3(rx, 0.12, K.z0 - 0.9), b = new THREE.Vector3(rx, 0.12, K.z1 + 0.9), top = new THREE.Vector3(rx, K.h + 1.15 + 0.18, (K.z0 + K.z1) / 2);
        const lc = new THREE.CatmullRomCurve3([
            a,
            new THREE.Vector3(rx + 0.3, 1.2, K.z0 - 0.4),
            new THREE.Vector3(rx - 0.1, K.h + 0.8, K.z0 + 0.6),
            top.clone().add(new THREE.Vector3(0.1, 0.1, 0)),
            new THREE.Vector3(rx + 0.2, K.h + 0.5, K.z1 - 0.7),
            new THREE.Vector3(rx - 0.2, 1.0, K.z1 + 0.5),
            b
        ]);
        const tc = new THREE.CatmullRomCurve3([
            a,
            new THREE.Vector3(rx, 0.9, K.z0 - 0.45),
            new THREE.Vector3(rx, K.h + 0.7, K.z0 + 0.45),
            top,
            new THREE.Vector3(rx, K.h + 0.7, K.z1 - 0.45),
            new THREE.Vector3(rx, 0.9, K.z1 + 0.45),
            b
        ]);
        const ml = new THREE.Mesh(new THREE.TubeGeometry(lc, 24, 0.035, 5), paint("#c9a468", 0.95)), mt = new THREE.Mesh(new THREE.TubeGeometry(tc, 24, 0.04, 5), paint("#b89450", 0.95));
        ml.castShadow = mt.castShadow = true;
        mt.visible = false;
        ropes.add(ml, mt);
        loose.push(ml);
        taut.push(mt);
        for (const p of [
            a,
            b
        ]){
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 6), paint("#5a3a22", 0.95));
            st.position.set(p.x, 0.25, p.z);
            ropes.add(st);
        }
    }
    const rig = new ColorRig(root), WARM = "#ffb04a", NIGHT = {
        night: {
            k: 1
        },
        golden: {
            k: 0.35
        }
    };
    rig.add({
        pos: [
            -8.8,
            FA + 0.95,
            2.9
        ],
        color: WARM,
        intensity: 26,
        range: 8,
        per: NIGHT,
        halo: {
            size: 2.6,
            k: 0.9
        },
        flicker: 0.12
    });
    rig.add({
        pos: [
            -11.5,
            FA + 1.9,
            4.5
        ],
        color: "#ffcf8a",
        intensity: 7,
        range: 6,
        per: {
            night: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            B.x1 - 0.8,
            FB + 1.0,
            B.z0 + 1.2
        ],
        color: WARM,
        intensity: 24,
        range: 8,
        per: NIGHT,
        halo: {
            size: 2.6,
            k: 0.9
        },
        flicker: 0.12
    });
    rig.add({
        pos: [
            B.x0 + 1.6,
            FB + 1.9,
            B.z0 + 2.0
        ],
        color: "#ffcf8a",
        intensity: 6,
        range: 6,
        per: {
            night: {
                k: 1
            }
        }
    });
    rig.swap((m)=>m.emissive.getHex() === new THREE.Color(LAMPGLASS).getHex(), {
        night: {
            color: "#ffd27a",
            ei: 5
        },
        golden: {
            color: "#ffc766",
            ei: 2.5
        }
    });
    rig.swap((m)=>m.emissive.getHex() === new THREE.Color(GLASS).getHex(), {
        night: {
            color: "#ffcf80",
            ei: 0.8
        }
    });
    const tick = (id, f, t)=>{
        const w = SHOTS[id - 1].wind;
        for (const s of sway){
            const amp = (0.35 + 0.65 * w) * s.k, ph = t * s.hz * 2 * Math.PI + s.ph;
            s.o.rotation.x = s.az * amp * Math.sin(ph * 0.93 + 1.3);
            s.o.rotation.z = s.ax * amp * Math.sin(ph) * (s.o === flute ? 1 : 1);
        }
        flute.rotation.z += (id === 19 ? 0.02 : id === 20 ? 0.012 : id === 15 ? 0.006 : 0) * Math.sin(t * 38);
        ghost.visible = id === 6;
        ghost.rotation.y = 0.2 * Math.sin(t * 2.0);
        ghost.position.y = 0.1 + 0.05 * Math.sin(t * 3);
        ghost.scale.setScalar(1 + 0.03 * Math.sin(t * 5));
        const tight = id === 20 && f >= 1590, show = id === 20;
        ropes.visible = show;
        for(let i = 0; i < 3; i++){
            loose[i].visible = !tight;
            taut[i].visible = tight;
            loose[i].position.y = 0.06 * Math.sin(t * 7 + i * 1.9);
        }
    };
    return {
        rig,
        tick
    };
}
