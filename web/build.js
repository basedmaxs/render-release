import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, fieldsTex, dirtTex, tileTex, plasterTex, plankTex, natureKit, paint } from "./diorama.js";
import { plate, signBoard } from "./labels.js";
import { stone, rng, ctex, beam } from "./paint.js";
import { Blockout } from "./blockout.js";
import { ColorRig } from "./rich.js";
import { quake } from "./story.js";
import { FLOOR, POST_X, POST_Z, NEIGH, NEIGH_FRONT, DX, DY, PLACARD, BENCH_YARD, BENCH_VER } from "./layout.js";
export const LABELS = {
    placard: [
        "ISOLATOR",
        "SEISMIK"
    ]
};
const smooth = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const groundY = (x, z)=>{
    const away = smooth(30, 90, Math.hypot(x * 0.8, z));
    let h = hill(x, z, -70, -80, 60, 50, 14) + hill(x, z, 70, -95, 70, 55, 18) + hill(x, z, 120, 10, 50, 50, 8) + hill(x, z, -120, 30, 50, 50, 10) + hill(x, z, -10, 110, 70, 40, 6);
    h += (Math.sin(x * 0.05 + 1) * Math.cos(z * 0.06) * 1.0 + Math.sin(x * 0.12) * Math.sin(z * 0.1) * 0.4) * (0.15 + 0.85 * away);
    return -0.06 + h * away;
};
const farY = (x, z)=>{
    const d = Math.max(0, -z - 150);
    return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (50 + 30 * Math.sin(x * 0.008 + 1.3) + 12 * Math.sin(x * 0.02));
};
const GLASS = "#7fb8e8";
const YAW = {
    "+z": 0,
    "+x": Math.PI / 2,
    "-z": Math.PI,
    "-x": -Math.PI / 2
};
const riverTex = ()=>ctex("riverMottle", 256, 256, (g, r)=>{
        g.fillStyle = "#a7a8a1";
        g.fillRect(0, 0, 256, 256);
        for(let i = 0; i < 90; i++){
            g.fillStyle = `rgba(${r() < 0.5 ? "70,66,58" : "235,232,220"},${0.05 + r() * 0.1})`;
            g.beginPath();
            g.ellipse(r() * 256, r() * 256, 10 + r() * 38, 6 + r() * 22, r() * 3, 0, 6.3);
            g.fill();
        }
        for(let i = 0; i < 160; i++){
            g.fillStyle = `rgba(50,46,40,${0.15 + r() * 0.2})`;
            g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
        }
    });
const soilTex = ()=>ctex("soilLayers", 256, 256, (g, r)=>{
        const bands = [
            [
                0,
                "#7a5636"
            ],
            [
                0.16,
                "#946a40"
            ],
            [
                0.46,
                "#c09460"
            ],
            [
                0.72,
                "#a9a9a0"
            ],
            [
                0.9,
                "#d2b87e"
            ]
        ];
        for(let i = 0; i < bands.length; i++){
            g.fillStyle = bands[i][1];
            g.fillRect(0, bands[i][0] * 256, 256, 256);
        }
        for(let i = 0; i < 700; i++){
            g.fillStyle = `rgba(${r() < 0.5 ? "30,20,10" : "230,210,170"},${0.1 + r() * 0.18})`;
            g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);
        }
    });
export function buildKampung(root) {
    const r = rng(7), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const bo = new Blockout({
        "yard dirt": {
            tex: ()=>dirtTex("#c49a68"),
            tile: 2.6,
            rough: 0.95,
            kind: "ground"
        },
        "plank wall": {
            tex: ()=>plankTex("#dcae72", "#7a5230"),
            tile: 1.5
        },
        "deck": {
            tex: ()=>plankTex("#c99558", "#6a4426"),
            tile: 1.6
        },
        "post timber": {
            tex: ()=>beam(),
            tile: 1.3
        },
        "dark timber": DIO.woodDark,
        "timber": DIO.wood,
        "river stone": {
            tex: ()=>riverTex(),
            tile: 1.6,
            rough: 0.92
        },
        "thatch roof": {
            tex: ()=>tileTex("#9a7a48", "#4d3d24"),
            tile: 2.2,
            bump: 1.6
        },
        "clay roof": {
            tex: ()=>tileTex("#c45a3a", "#6a2a1e"),
            tile: 2.4,
            bump: 1.6
        },
        "window dark": "#241a14",
        "soil layers": {
            tex: ()=>soilTex(),
            tile: 1.8,
            rough: 1
        },
        "cloth": "#c9d4c0",
        "walls peach": {
            tex: ()=>plasterTex("#f1c9a2"),
            tile: 3
        },
        "walls cream": {
            tex: ()=>plasterTex("#ece0be"),
            tile: 3
        },
        "walls sky": {
            tex: ()=>plasterTex("#b4d2ea"),
            tile: 3
        },
        "walls mint": {
            tex: ()=>plasterTex("#b4dfc4"),
            tile: 3
        },
        "walls ochre": {
            tex: ()=>plasterTex("#e6c070"),
            tile: 3
        },
        "eaves": "#6a4226",
        "trim": "#fff6e0",
        "plinth": {
            tex: ()=>stone("vstone"),
            tile: 2.2
        },
        "stone": {
            tex: ()=>stone("vstone"),
            tile: 2.2
        },
        "door": "#5a3a22",
        "shutters green": "#2f7a55",
        "shutters red": "#c0432f",
        "shutters blue": "#2f5fa8",
        "brass": {
            color: DIO.gold,
            rough: 0.5
        },
        "glass": {
            color: GLASS,
            emissive: GLASS,
            ei: 0.3
        },
        "awning red": "#d6342b",
        "awning cream": "#fffaf0",
        "palm trunk": "#8d775a",
        "palm leaf": {
            color: "#3f9a3a",
            flat: true
        },
        "bamboo": "#a9b447",
        "banana leaf": {
            color: "#5fb83a",
            flat: true
        },
        "termite": "#5a3a22"
    });
    const win = (x, y, z, o = {})=>{
        const w = o.w ?? 1.0, h = o.h ?? 1.5;
        bo.tag("glass", ()=>bo.box(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - 0.02, z + 0.03));
        bo.frame("x", x - w / 2 - 0.06, x + w / 2 + 0.06, y - h / 2 - 0.06, y + h / 2 + 0.06, z + 0.04, {
            cols: 2,
            rows: 2,
            t: 0.07,
            d: 0.1,
            bars: "trim"
        });
        bo.tag("trim", ()=>bo.box(x - w / 2 - 0.16, x + w / 2 + 0.16, y - h / 2 - 0.12, y - h / 2 - 0.02, z, z + 0.24));
        if (o.shut) for (const sx of [
            -1,
            1
        ])bo.box(x + sx * (w / 2 + 0.34) - 0.2, x + sx * (w / 2 + 0.34) + 0.2, y - h / 2, y + h / 2, z, z + 0.07, o.shut);
    };
    const door = (x, z, o = {})=>{
        const w = o.w ?? 1.1, h = o.h ?? 2.3;
        bo.tag("door", ()=>bo.box(x - w / 2, x + w / 2, 0, h, z, z + 0.1));
        bo.tag("trim", ()=>{
            bo.box(x - w / 2 - 0.12, x - w / 2, 0, h + 0.12, z, z + 0.16);
            bo.box(x + w / 2, x + w / 2 + 0.12, 0, h + 0.12, z, z + 0.16);
            bo.box(x - w / 2 - 0.12, x + w / 2 + 0.12, h, h + 0.14, z, z + 0.18);
        });
        bo.tag("brass", ()=>bo.cyl(x + w * 0.32, z + 0.14, 1.05, 0.04, 0.05, 8));
        bo.tag("stone", ()=>bo.box(x - w / 2 - 0.25, x + w / 2 + 0.25, 0, 0.16, z, z + 0.55));
    };
    const brickHouse = (cx, cz, w, d, h, face, wall, shut)=>{
        const yaw = YAW[face], ov = 0.4, floors = 2;
        bo.placed(cx, 0, cz, yaw, 1, ()=>{
            bo.tag("plinth", ()=>bo.box(-w / 2 - 0.06, w / 2 + 0.06, 0, 0.55, -d / 2 - 0.06, d / 2 + 0.06));
            bo.tag(wall, ()=>bo.box(-w / 2, w / 2, 0.55, h, -d / 2, d / 2));
            bo.tag("trim", ()=>bo.box(-w / 2 - 0.1, w / 2 + 0.1, 3.55, 3.75, -d / 2 - 0.1, d / 2 + 0.1));
            bo.gable(-w / 2 - ov, w / 2 + ov, h, -d / 2 - ov, d / 2 + ov, (d / 2 + ov) * 0.55, "x", "clay roof", wall, "eaves");
            const n = 3;
            for(let f = 0; f < floors; f++)for(let j = 0; j < n; j++){
                const x = ((j + 0.5) / n - 0.5) * w, y = 0.55 + 1.55 + f * 3.1;
                if (f === 0 && j === 1) {
                    door(x, d / 2, {
                        w: 1.2
                    });
                    continue;
                }
                win(x, y, d / 2, {
                    shut
                });
            }
        });
    };
    const lawn = new THREE.MeshStandardMaterial({
        map: lawnTex(),
        roughness: 0.95
    });
    lawn.userData.rich = "ground";
    root.add(terrain({
        x0: -420,
        x1: 420,
        z0: -150,
        z1: 180,
        cell: 3.2,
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
        color: "#5fb03e",
        roughness: 1
    }));
    sea.position.set(0, -0.6, 500);
    sea.receiveShadow = true;
    root.add(sea);
    bo.tag("yard dirt", ()=>{
        bo.box(-9, 9.5, -0.3, 0.012, -6.5, 12);
        bo.box(-9.4, -2, -0.3, 0.012, 8, 40);
        bo.box(-30, -9, -0.3, 0.012, -1.2, 1.2);
    });
    const stoneAt = (x, z, k)=>bo.lathe(x, z, [
            [
                0.44,
                0
            ],
            [
                0.55,
                0.05
            ],
            [
                0.56,
                0.16
            ],
            [
                0.5,
                0.26
            ],
            [
                0.4,
                0.3
            ],
            [
                0.0,
                0.3
            ]
        ], 18, {
            sx: 1 + 0.12 * Math.sin(k * 2.3),
            sz: 1 - 0.1 * Math.cos(k * 1.7)
        });
    bo.group("umpak", ()=>bo.tag("river stone", ()=>{
            let k = 0;
            for (const x of POST_X)for (const z of POST_Z)stoneAt(x, z, k++);
        }));
    bo.group("house", ()=>{
        const W = 3.4, D0 = -2.7, D1 = 2.7, PV = 3.4, F1 = FLOOR + 0.12;
        bo.tag("post timber", ()=>{
            for (const x of POST_X)for (const z of POST_Z)bo.box(x - 0.2, x + 0.2, 0.3, FLOOR, z - 0.2, z + 0.2);
        });
        bo.tag("dark timber", ()=>{
            for (const x of POST_X)bo.box(x - 0.11, x + 0.11, FLOOR - 0.22, FLOOR, D0, D1 + 0.05);
            bo.box(-W, W, FLOOR - 0.16, FLOOR, -2.4, -2.2);
            bo.box(-W, W, FLOOR - 0.16, FLOOR, 2.2, 2.4);
        });
        bo.tag("deck", ()=>{
            bo.box(-W, W, FLOOR, F1, D0, D1);
            bo.box(-W, W, FLOOR, F1, D1, PV);
        });
        bo.tag("plank wall", ()=>{
            bo.wall("x", -3.2, 3.2, -2.5, -2.38, F1, 4.6);
            bo.wall("z", -2.5, 2.1, -3.2, -3.08, F1, 4.6, [
                {
                    a0: -0.5,
                    a1: 0.6,
                    y0: 3.0,
                    y1: 4.1
                }
            ]);
            bo.wall("z", -2.5, 2.1, 3.08, 3.2, F1, 4.6, [
                {
                    a0: -0.5,
                    a1: 0.6,
                    y0: 3.0,
                    y1: 4.1
                }
            ]);
            bo.wall("x", -3.2, 3.2, 1.98, 2.1, F1, 4.6, [
                {
                    a0: -0.6,
                    a1: 0.6,
                    y0: F1,
                    y1: 4.0
                },
                {
                    a0: -2.5,
                    a1: -1.3,
                    y0: 3.0,
                    y1: 4.1
                },
                {
                    a0: 1.3,
                    a1: 2.5,
                    y0: 3.0,
                    y1: 4.1
                }
            ]);
        });
        bo.tag("window dark", ()=>{
            for (const a of [
                -2.5,
                1.3
            ])bo.box(a, a + 1.2, 3.0, 4.1, 1.9, 1.96);
            bo.box(-0.6, 0.6, F1, 4.0, 1.86, 1.92);
        });
        bo.tag("dark timber", ()=>{
            for (const a of [
                -2.5,
                1.3
            ]){
                bo.box(a - 0.06, a + 1.26, 4.1, 4.18, 2.1, 2.2);
                bo.box(a - 0.06, a + 1.26, 2.94, 3.0, 2.1, 2.24);
            }
            bo.box(-0.7, 0.7, 4.0, 4.1, 2.1, 2.2);
            for (const x of [
                -3.2,
                3.2
            ])for (const z of [
                2.1,
                3.3
            ]){
                bo.box(x - 0.09, x + 0.09, F1, 4.2, z - 0.09, z + 0.09);
            }
            for (const x of [
                -3.2,
                3.2
            ])bo.box(x - 0.06, x + 0.06, F1 + 0.8, F1 + 0.92, 2.1, 3.4);
            bo.box(-3.2, 3.2, F1 + 0.8, F1 + 0.92, 3.3, 3.42);
        });
        bo.gable(-3.9, 3.9, 4.6, -3.2, 4.0, 2.3, "x", "thatch roof", "plank wall", "eaves");
        bo.tag("timber", ()=>{
            bo.box(-3.95, 3.95, 6.85, 6.98, -0.2, 0.2);
            for (const s of [
                -1,
                1
            ])bo.box(s * 3.85 - 0.05, s * 3.85 + 0.05, 6.8, 7.4, -0.05, 0.05);
        });
        bo.tag("timber", ()=>{
            bo.box(BENCH_VER[0] - 1.0, BENCH_VER[0] + 1.0, F1 + 0.4, F1 + 0.5, BENCH_VER[1] - 0.45, BENCH_VER[1] + 0.45);
            for (const sx of [
                -0.9,
                0.9
            ])for (const sz of [
                -0.4,
                0.4
            ])bo.box(BENCH_VER[0] + sx - 0.04, BENCH_VER[0] + sx + 0.04, F1, F1 + 0.4, BENCH_VER[1] + sz - 0.04, BENCH_VER[1] + sz + 0.04);
        });
        bo.tag("cloth", ()=>bo.box(BENCH_VER[0] - 0.95, BENCH_VER[0] + 0.95, F1 + 0.5, F1 + 0.54, BENCH_VER[1] - 0.4, BENCH_VER[1] + 0.4));
    });
    bo.tag("deck", ()=>{
        for(let i = 0; i < 7; i++)bo.box(-0.75, 0.75, 0, FLOOR - 0.3 * (i + 1) + 0.12, PV_Z(0) + 0.4 * i, PV_Z(0) + 0.4 * (i + 1));
    });
    bo.tag("timber", ()=>{
        bo.box(BENCH_YARD[0] - 0.9, BENCH_YARD[0] + 0.9, 0.42, 0.5, BENCH_YARD[1] - 0.25, BENCH_YARD[1] + 0.25);
        for (const sx of [
            -0.8,
            0.8
        ])bo.box(BENCH_YARD[0] + sx - 0.05, BENCH_YARD[0] + sx + 0.05, 0, 0.42, BENCH_YARD[1] - 0.2, BENCH_YARD[1] + 0.2);
    });
    bo.tag("river stone", ()=>{
        for (const [x, z, s] of [
            [
                -1.6,
                3.8,
                0.5
            ],
            [
                -2.2,
                4.3,
                0.4
            ],
            [
                -1.2,
                4.6,
                0.35
            ],
            [
                5.6,
                4.9,
                0.45
            ],
            [
                -4.6,
                1.2,
                0.4
            ]
        ])bo.cyl(x, z, 0, 0.22 * (s / 0.4) + 0.1, s, 10, s * 0.75);
    });
    bo.group("neighbour", ()=>brickHouse(NEIGH.cx, NEIGH.cz, NEIGH.w, NEIGH.d, NEIGH.h, "+x", "walls peach", "shutters blue"));
    brickHouse(-14, -14, 7.6, 6.5, 6.4, "+x", "walls mint", "shutters red");
    brickHouse(12, -12, 7.8, 6.5, 6.4, "-x", "walls ochre", "shutters green");
    bo.group("soilBlock", ()=>bo.tag("soil layers", ()=>bo.box(DX - 2.4, DX + 2.4, DY - 1.7, DY, -1.5, 1.5)));
    bo.group("umpakStone", ()=>bo.tag("river stone", ()=>bo.lathe(DX, 0, [
                [
                    0.62,
                    DY
                ],
                [
                    0.74,
                    DY + 0.04
                ],
                [
                    0.75,
                    DY + 0.16
                ],
                [
                    0.68,
                    DY + 0.26
                ],
                [
                    0.56,
                    DY + 0.3
                ],
                [
                    0.0,
                    DY + 0.3
                ]
            ], 24)));
    bo.group("postDemo", ()=>{
        bo.tag("post timber", ()=>bo.box(DX - 0.2, DX + 0.2, DY + 0.3, DY + FLOOR, -0.2, 0.2));
        bo.tag("dark timber", ()=>bo.box(DX - 1.5, DX + 1.5, DY + FLOOR - 0.22, DY + FLOOR, -0.11, 0.11));
    });
    const rig = new ColorRig(root);
    bo.build(root);
    const placard = signBoard(LABELS.placard, {
        w: 1.7,
        h: 0.9,
        height: 0.5,
        style: {
            bg: "#fff6dc",
            fg: "#1d2f6f",
            trim: "#7a4a22",
            trimW: 0.06,
            font: "poster"
        }
    });
    placard.position.set(PLACARD[0], 0, PLACARD[1]);
    placard.rotation.y = -0.45;
    placard.name = "placard";
    placard.visible = false;
    root.add(placard);
    void plate;
    const V = new Batch(), PM = new Blockout({
        "palm trunk": "#8d775a",
        "palm leaf": {
            color: "#3f9a3a",
            flat: true
        },
        "bamboo": "#a9b447",
        "banana leaf": {
            color: "#5fb83a",
            flat: true
        }
    });
    const palm = (x, z, h, lean)=>{
        const ph = r() * 6;
        PM.tag("palm trunk", ()=>{
            for(let i = 0; i < 6; i++){
                const y0 = h / 6 * i, off = lean * (i / 6) ** 1.6 * h;
                PM.cyl(x + off, z, y0, h / 6 + 0.05, 0.3 - i * 0.025, 8, 0.3 - (i + 1) * 0.025);
            }
        });
        PM.tag("palm leaf", ()=>{
            for(let k = 0; k < 9; k++){
                const a = ph + k / 9 * Math.PI * 2, L = 2.7 + 0.5 * Math.sin(k * 2.1);
                PM.put(new THREE.BoxGeometry(L, 0.05, 0.62), new THREE.Matrix4().makeTranslation(x + lean * h, h + 0.1, z).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationZ(-0.38 - 0.1 * Math.sin(k * 3))).multiply(new THREE.Matrix4().makeTranslation(L / 2, 0, 0)));
            }
        });
    };
    for (const [x, z, h, l] of [
        [
            -7.5,
            7.5,
            9,
            0.04
        ],
        [
            8.2,
            6.0,
            10.5,
            -0.05
        ],
        [
            -9,
            -6,
            11,
            0.03
        ],
        [
            10,
            -5,
            8.5,
            0.05
        ],
        [
            6.4,
            11,
            9.5,
            -0.03
        ],
        [
            -5.2,
            -9,
            10,
            0.04
        ],
        [
            14,
            2,
            11,
            -0.04
        ],
        [
            -17,
            7,
            10,
            0.03
        ]
    ])palm(x, z, h, l);
    PM.tag("bamboo", ()=>{
        for (const [cx, cz] of [
            [
                8.8,
                -4.2
            ],
            [
                -7.6,
                2.6
            ]
        ])for(let i = 0; i < 9; i++){
            const x = cx + (r() - 0.5) * 1.6, z = cz + (r() - 0.5) * 1.6, h = 6 + r() * 4;
            PM.cyl(x, z, 0, h, 0.07, 6, 0.05);
        }
    });
    PM.tag("banana leaf", ()=>{
        for (const [cx, cz] of [
            [
                -4.4,
                5.8
            ],
            [
                4.2,
                -5.6
            ],
            [
                7.4,
                7.6
            ],
            [
                -8.2,
                -3.0
            ]
        ])for(let k = 0; k < 5; k++){
            const a = k / 5 * 6.28 + cx;
            PM.put(new THREE.BoxGeometry(1.8, 0.04, 0.55), new THREE.Matrix4().makeTranslation(cx, 1.9, cz).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationZ(-0.5)).multiply(new THREE.Matrix4().makeTranslation(0.9, 0, 0)));
        }
    });
    PM.build(root);
    const trees = [
        "tree_1",
        "tree_2",
        "tree_3",
        "tree_4",
        "tree_5"
    ];
    for(let i = 0; i < 120; i++){
        const x = -240 + r() * 480, z = -160 + r() * 280;
        if (Math.hypot(x * 0.9, z * 0.9) < 30) continue;
        if (Math.abs(x) < 24 && Math.abs(z) < 24) continue;
        V.add(kit[pickK(trees)], at(x, groundY(x, z), z, r() * 6, 5.5 + r() * 5));
    }
    for(let i = 0; i < 70; i++){
        const x = -50 + r() * 100, z = -40 + r() * 90;
        if (Math.abs(x) < 10 && z > -4 && z < 12) continue;
        if (Math.abs(x + 13) < 6 && Math.abs(z) < 6) continue;
        V.add(kit[pickK([
            "bush",
            "bush_flowers"
        ])], at(x, groundY(x, z), z, r() * 6, 0.8 + r() * 0.8));
    }
    for(let i = 0; i < 220; i++){
        const x = -70 + r() * 140, z = -50 + r() * 110;
        if (Math.abs(x) < 10 && z > -4 && z < 12) continue;
        V.add(kit[pickK([
            "q_Flower_3_Group",
            "q_Flower_4_Group",
            "q_Grass_Common_Tall",
            "q_Grass_Common_Short",
            "q_Flower_4_Single"
        ])], at(x, groundY(x, z), z, r() * 6, 0.9 + r()));
    }
    for(let i = 0; i < 16; i++){
        const x = -90 + r() * 180, z = -60 + r() * 100;
        if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;
        V.add(kit.q_Rock_Medium_1, at(x, groundY(x, z) - 0.1, z, r() * 6, 0.6 + r()));
    }
    V.build(root);
    const dem = new Batch();
    for(let i = 0; i < 40; i++){
        const x = DX - 14 + r() * 28, z = -9 + r() * 6;
        dem.add(kit[pickK([
            "bush",
            "q_Grass_Common_Tall",
            "q_Flower_4_Group"
        ])], at(x, 0, z, r() * 6, 0.8 + r() * 0.8));
    }
    for(let i = 0; i < 6; i++)dem.add(kit[pickK(trees)], at(DX - 16 + r() * 32, 0, -12 - r() * 6, r() * 6, 7 + r() * 3));
    dem.build(root);
    const farm = new Batch();
    for(let i = 0; i < 9; i++){
        const x = -220 + i * 55 + r() * 30, z = -175 - r() * 60, w = 9 + r() * 6, d = 6 + r() * 3;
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
    const termites = [];
    for(let i = 0; i < 7; i++){
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6).scale(1.5, 0.8, 0.9), paint("#5a3a22", 0.8));
        m.castShadow = false;
        root.add(m);
        termites.push(m);
    }
    const matchHex = (hex)=>(m)=>m.emissive.getHex() === new THREE.Color(hex).getHex();
    rig.swap(matchHex(GLASS), {
        golden: {
            color: "#ffa640",
            ei: 1.2
        },
        night: {
            color: "#ffb347",
            ei: 0.0
        }
    });
    rig.add({
        pos: [
            -9.0,
            3.5,
            3.0
        ],
        color: "#ffb04a",
        intensity: 14,
        range: 9,
        per: {
            night: {
                k: 1
            }
        },
        halo: {
            size: 2.4,
            k: 0.6
        }
    });
    rig.add({
        pos: [
            2.2,
            1.5,
            6.2
        ],
        color: "#ffcf80",
        intensity: 34,
        range: 12,
        per: {
            night: {
                k: 1
            }
        },
        halo: {
            size: 1.2,
            k: 0.5
        }
    });
    rig.add({
        pos: [
            5.2,
            1.2,
            3.0
        ],
        color: "#ffcf80",
        intensity: 22,
        range: 8,
        per: {
            night: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            0.2,
            3.3,
            4.2
        ],
        color: "#ffcf80",
        intensity: 5,
        range: 6,
        per: {
            night: {
                k: 1
            }
        },
        halo: {
            size: 1.4,
            k: 0.5
        }
    });
    const house = root.getObjectByName("house"), neigh = root.getObjectByName("neighbour"), soil = root.getObjectByName("soilBlock"), ust = root.getObjectByName("umpakStone");
    const post = root.getObjectByName("postDemo");
    const sway = (f)=>{
        const q = quake(f), slide = THREE.MathUtils.smoothstep(f, 830, 930) * 0.075;
        return {
            x: slide + 0.035 * q * Math.sin(f * 0.55) + 0.02 * q * Math.sin(f * 1.3),
            z: 0.03 * slide + 0.012 * q * Math.sin(f * 0.8 + 1)
        };
    };
    const tick = (id, f, t)=>{
        const q = quake(f);
        if (house) {
            const s = f >= 584 ? sway(f) : {
                x: 0,
                z: 0
            };
            house.position.set(s.x, 0, s.z);
            house.rotation.z = 0.004 * q * Math.sin(f * 0.5);
        }
        if (neigh) neigh.position.set(0.028 * q * Math.sin(f * 1.1), 0, 0.012 * q * Math.cos(f * 0.9));
        const placardOn = f >= 1396;
        const pl = root.getObjectByName("placard");
        if (pl) pl.visible = placardOn;
        const u = THREE.MathUtils.clamp((f - 1085) / 30, 0, 1) * (f < 1300 ? 1 : THREE.MathUtils.clamp(1 - (f - 1300) / 40, 0, 1));
        const g = u * 0.17 * Math.sin(f * 0.62) + u * 0.05 * Math.sin(f * 1.7);
        if (soil) soil.position.set(g, 0, 0);
        if (ust) ust.position.set(g * 0.32, 0, 0);
        if (post) post.position.set(g * 0.06, 0, 0);
        termites.forEach((m, i)=>{
            const on = f >= 1296 && f < 1404, ph = ((f - 1296) * 0.011 + i * 0.37) % 1.4, p = Math.min(ph, 1.0) - (ph > 1.15 ? (ph - 1.15) * 2.2 : 0);
            m.visible = on;
            const x = DX + 2.3 - p * 1.38 + i % 3 * 0.06, z = -0.7 + i * 0.25 - (i > 3 ? 1.3 : 0);
            m.position.set(x + (soil ? soil.position.x : 0), DY + 0.06, Math.max(-1.3, Math.min(1.3, z)));
            m.rotation.y = ph > 1.15 ? 0 : Math.PI;
        });
        void id;
        void t;
    };
    return {
        rig,
        tick
    };
}
const PV_Z = (_)=>3.4;
