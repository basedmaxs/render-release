import * as THREE from "three";
import { plankTex, plasterTex, dirtTex, lawnTex, Batch, at, natureKit } from "./diorama.js";
import { rng } from "./paint.js";
import { Blockout } from "./blockout.js";
import { ColorRig } from "./rich.js";
import { MACRO } from "./story.js";
export const SPROUT_AT = [
    7.4,
    0.07,
    3.75
];
export function buildKitchen(root) {
    const r = rng(11), kit = natureKit();
    const bo = new Blockout({
        "floor planks": {
            tex: ()=>plankTex("#8c7552", "#40301f"),
            tile: 2.6,
            rough: 0.85
        },
        "wall plaster": {
            tex: ()=>plasterTex("#c9c4b2"),
            tile: 3
        },
        "wall low": "#8a8372",
        "ceiling": "#5d4d3b",
        "beam": "#3e2d1e",
        "outer wall": {
            tex: ()=>plasterTex("#b9b29c"),
            tile: 3
        },
        "clay": {
            tex: ()=>plasterTex("#9a5a3c"),
            tile: 1.6
        },
        "clay dark": "#4a2c1d",
        "soot": "#161210",
        "iron": "#2a2830",
        "ash": {
            color: "#77766f",
            rough: 1
        },
        "ash light": {
            color: "#a09f98",
            rough: 1
        },
        "tin red": {
            color: "#b8322a",
            rough: 0.5
        },
        "tin lid": "#8f2620",
        "tin label": "#f0d58a",
        "wood": "#8a5d36",
        "dark wood": "#5a3a22",
        "jar": "#7ea394",
        "jar2": "#c9a064",
        "cloth": "#d6cdb4",
        "apron": "#3f6aa0",
        "shawl": "#a8473b",
        "nail": "#2a2830",
        "window frame": "#5e4128",
        "glass": {
            color: "#d7ebff",
            emissive: "#bcd8ff",
            ei: 0.35
        },
        "door frame": "#4f331f",
        "step": "#7b756a",
        "dirt": {
            tex: ()=>dirtTex(),
            tile: 3,
            kind: "ground"
        },
        "grass": {
            tex: ()=>lawnTex("#6f9a3a", "#5d8a30"),
            tile: 4,
            kind: "ground"
        },
        "fresh earth": "#4a3220",
        "fence": "#8a6a44",
        "banana": {
            color: "#4f9a3a",
            flat: true
        },
        "trunk": "#7f9a4c",
        "far wall": {
            tex: ()=>plasterTex("#e0cfa8"),
            tile: 3
        },
        "far roof": "#a8452f",
        "far glass": "#7a8a96",
        "pit": "#2c2118",
        "sprout": {
            color: "#7fd84f",
            flat: true
        },
        "mground": {
            tex: ()=>dirtTex("#4a3b2e"),
            tile: 2.2,
            rough: 1
        },
        "mseed": {
            color: "#e8b830",
            rough: 0.5
        },
        "mseed shade": "#c8921c",
        "flake": {
            color: "#7d7b74",
            rough: 0.9
        },
        "flake edge": "#aaa8a0",
        "drop": {
            color: "#8fc8ff",
            emissive: "#6fa8e0",
            ei: 0.35
        },
        "kutu": "#6a4026",
        "kutu wax": {
            color: "#d7b98a",
            rough: 0.3
        },
        "kutu leg": "#3a2616"
    });
    const doorOp = {
        a0: 1.8,
        a1: 3.0,
        y0: 0,
        y1: 2.1
    }, winOp = {
        a0: 2.2,
        a1: 3.8,
        y0: 1.0,
        y1: 2.2
    };
    bo.tag("floor planks", ()=>bo.box(-0.2, 6.2, -0.3, 0, -0.2, 5.2));
    bo.tag("ceiling", ()=>bo.box(-0.2, 6.2, 3.0, 3.25, -0.2, 5.2));
    bo.tag("beam", ()=>{
        for (const x of [
            1,
            3,
            5
        ])bo.box(x - 0.09, x + 0.09, 2.72, 3.0, 0, 5);
        bo.box(0, 6, 2.82, 3.0, 2.45, 2.55);
    });
    bo.tag("wall plaster", ()=>{
        bo.wall("x", -0.2, 6.2, -0.2, 0, 0, 3);
        bo.wall("x", -0.2, 6.2, 5, 5.2, 0, 3, [
            winOp
        ]);
        bo.wall("z", -0.2, 5.2, -0.2, 0, 0, 3);
        bo.wall("z", -0.2, 5.2, 6, 6.2, 0, 3, [
            doorOp
        ]);
    });
    bo.tag("wall low", ()=>{
        bo.box(0, 6, 0, 0.9, 0, 0.05);
        bo.box(0, 6, 0, 0.9, 4.95, 5);
        bo.box(0, 0.05, 0, 0.9, 0, 5);
    });
    bo.tag("outer wall", ()=>{
        bo.box(-0.25, 6.25, 0, 1.0, -0.25, -0.2);
        bo.box(-0.25, 6.25, 0, 1.0, 5.2, 5.25);
    });
    bo.frame("x", 2.2, 3.8, 1.0, 2.2, 5.02, {
        cols: 2,
        rows: 2,
        t: 0.06,
        d: 0.1,
        bars: "window frame",
        glass: "glass"
    });
    bo.tag("window frame", ()=>bo.box(2.1, 3.9, 0.94, 1.0, 4.9, 5.2));
    bo.tag("door frame", ()=>{
        bo.box(5.9, 6.25, 0, 2.15, 1.72, 1.8);
        bo.box(5.9, 6.25, 0, 2.15, 3.0, 3.08);
        bo.box(5.9, 6.25, 2.1, 2.2, 1.72, 3.08);
    });
    bo.tag("step", ()=>{
        bo.box(6.0, 6.7, 0, 0.14, 1.7, 3.1);
    });
    bo.tag("clay", ()=>{
        bo.box(0.3, 2.1, 0, 0.85, 0.1, 1.2);
        bo.box(0.9, 1.5, 0.85, 3.0, 0.1, 0.7);
    });
    bo.tag("clay dark", ()=>{
        bo.box(0.3, 2.1, 0.85, 0.95, 0.1, 1.2);
    });
    bo.tag("soot", ()=>bo.box(0.75, 1.65, 0.12, 0.6, 1.17, 1.22));
    bo.tag("iron", ()=>{
        bo.cyl(0.9, 0.65, 0.95, 0.28, 0.27, 20, 0.3);
        bo.cyl(1.62, 0.7, 0.95, 0.22, 0.2, 18, 0.22);
    });
    bo.tag("ash", ()=>{
        bo.dome(1.2, 1.55, 0, 0.62, 0.30, 22);
        bo.dome(0.7, 1.5, 0, 0.35, 0.2, 14);
        bo.dome(1.75, 1.45, 0, 0.3, 0.16, 14);
    });
    bo.tag("ash light", ()=>{
        bo.dome(1.5, 1.7, 0, 0.3, 0.14, 14);
        bo.dome(1.15, 1.5, 0.535, 0.13, 0.04, 10);
    });
    bo.group("tin", ()=>{
        bo.tag("tin red", ()=>bo.cyl(1.12, 1.52, 0.26, 0.24, 0.17, 22));
        bo.tag("tin label", ()=>bo.cyl(1.12, 1.52, 0.33, 0.1, 0.172, 22));
        bo.tag("tin lid", ()=>bo.cyl(1.12, 1.52, 0.5, 0.035, 0.185, 22));
    });
    bo.tag("dark wood", ()=>{
        bo.box(2.4, 3.9, 0, 0.38, 0.18, 0.8);
        for (const x of [
            2.5,
            2.9,
            3.3,
            3.7
        ])bo.box(x, x + 0.34, 0.38, 0.5, 0.2, 0.7);
    });
    bo.tag("wood", ()=>{
        bo.box(2.6, 4.2, 0.72, 0.78, 2.2, 3.0);
        for (const [x, z] of [
            [
                2.65,
                2.25
            ],
            [
                4.1,
                2.25
            ],
            [
                2.65,
                2.9
            ],
            [
                4.1,
                2.9
            ]
        ])bo.box(x - 0.04, x + 0.04, 0, 0.72, z - 0.04, z + 0.04);
    });
    bo.tag("dark wood", ()=>{
        bo.box(5.0, 5.6, 0.42, 0.48, 0.7, 1.3);
        bo.box(5.54, 5.6, 0.48, 1.0, 0.7, 1.3);
        for (const [x, z] of [
            [
                5.05,
                0.75
            ],
            [
                5.52,
                0.75
            ],
            [
                5.05,
                1.25
            ],
            [
                5.52,
                1.25
            ]
        ])bo.box(x - 0.025, x + 0.025, 0, 0.42, z - 0.025, z + 0.025);
    });
    bo.tag("shawl", ()=>{
        bo.box(5.06, 5.54, 0.48, 0.52, 0.74, 1.26);
        bo.box(5.48, 5.66, 0.62, 1.12, 0.74, 1.26);
    });
    bo.tag("nail", ()=>bo.box(3.46, 3.5, 1.74, 1.8, 0.0, 0.07));
    bo.tag("apron", ()=>bo.box(3.2, 3.76, 0.95, 1.76, 0.0, 0.045));
    bo.tag("cloth", ()=>{
        bo.box(2.7, 3.2, 0.78, 0.8, 2.3, 2.7);
        bo.box(0.2, 0.9, 0, 0.5, 4.1, 4.8);
    });
    bo.tag("wood", ()=>{
        bo.box(0, 0.35, 1.5, 1.55, 1.8, 4.2);
        bo.box(0, 0.35, 2.1, 2.15, 1.8, 4.2);
    });
    bo.tag("jar", ()=>{
        for (const z of [
            2.0,
            2.4,
            2.8,
            3.2,
            3.6
        ])bo.cyl(0.18, z, 1.55, 0.3, 0.1, 14);
    });
    bo.tag("jar2", ()=>{
        for (const z of [
            1.95,
            2.35,
            3.0,
            3.5
        ])bo.cyl(0.18, z, 2.15, 0.26, 0.09, 14);
    });
    bo.tag("iron", ()=>{
        for (const z of [
            2.2,
            3.4
        ])bo.cyl(0.18, z, 1.0, 0.34, 0.15, 16, 0.18);
        bo.cyl(5.4, 4.4, 0, 0.3, 0.2, 14, 0.24);
    });
    bo.tag("dirt", ()=>bo.box(6.2, 22, -0.3, 0, -4, 9));
    bo.tag("grass", ()=>{
        bo.box(8, 22, -0.3, 0.012, 5.5, 9);
        bo.box(12, 22, -0.3, 0.012, -4, -1.5);
    });
    bo.tag("pit", ()=>bo.box(8.8, 10.0, -0.1, 0.014, -0.2, 0.9));
    bo.tag("fresh earth", ()=>bo.box(7.0, 10.5, 0, 0.07, 3.45, 4.05));
    bo.tag("fence", ()=>{
        for(let z = -4; z <= 9; z += 1.1)bo.box(17, 17.1, 0, 1.25, z, z + 0.1);
        bo.box(17, 17.1, 0.5, 0.6, -4, 9);
        bo.box(17, 17.1, 0.95, 1.05, -4, 9);
    });
    bo.tag("trunk", ()=>{
        for (const [x, z] of [
            [
                11.5,
                -1.5
            ],
            [
                13.5,
                6.4
            ],
            [
                10.2,
                7.4
            ],
            [
                15.0,
                0.5
            ]
        ])bo.cyl(x, z, 0, 2.3, 0.13, 10, 0.1);
    });
    bo.tag("banana", ()=>{
        for (const [x, z] of [
            [
                11.5,
                -1.5
            ],
            [
                13.5,
                6.4
            ],
            [
                10.2,
                7.4
            ],
            [
                15.0,
                0.5
            ]
        ]){
            bo.dome(x, z, 2.0, 1.15, 0.5, 10);
            bo.dome(x + 0.5, z + 0.3, 2.2, 0.8, 0.4, 8);
        }
    });
    bo.tag("far wall", ()=>bo.box(19, 26, -0.3, 3.0, -3, 6));
    bo.tag("far roof", ()=>bo.gable(18.6, 26.4, 3.0, -3.4, 6.4, 1.7, "z", "far roof", "far wall", "beam"));
    bo.tag("far glass", ()=>{
        bo.box(18.92, 18.98, 1.0, 2.0, -1.5, -0.5);
        bo.box(18.92, 18.98, 1.0, 2.0, 1.5, 2.5);
    });
    bo.group("sprout", ()=>bo.tag("sprout", ()=>{
            bo.cyl(0, 0, 0, 0.32, 0.012, 6, 0.006);
            bo.dome(0.05, 0.0, 0.2, 0.09, 0.03, 8);
            bo.dome(-0.05, 0.02, 0.26, 0.08, 0.03, 8);
        }));
    const { x: MX, z: MZ } = MACRO;
    bo.tag("mground", ()=>bo.box(MX - 16, MX + 16, -0.3, 0, MZ - 12, MZ + 12));
    bo.tag("mseed", ()=>{
        for (const [dx, dz, k] of [
            [
                -4.5,
                -4.2,
                1.2
            ],
            [
                -1.8,
                -4.8,
                1.3
            ],
            [
                1.2,
                -4.4,
                1.2
            ],
            [
                4.2,
                -3.8,
                1.3
            ],
            [
                -3.2,
                -7.4,
                1.4
            ],
            [
                0.8,
                -7.8,
                1.5
            ],
            [
                5.0,
                -7.2,
                1.4
            ]
        ])bo.dome(MX + dx, MZ + dz, 0, 1.25 * k, 0.95 * k, 26);
    });
    bo.tag("mseed shade", ()=>{
        for (const [dx, dz] of [
            [
                -4.2,
                -3.3
            ],
            [
                1.5,
                -3.5
            ],
            [
                4.5,
                -2.9
            ]
        ])bo.dome(MX + dx, MZ + dz, 0.45, 0.55, 0.3, 14);
    });
    const nearPath = (x, z)=>{
        const ax = -2.0, az = 1.6, bx = -0.4, bz = 0.7, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
        return Math.hypot(x - (ax + t * (bx - ax)), z - (az + t * (bz - az))) < 1.2;
    };
    bo.tag("flake", ()=>{
        const q = rng(7);
        for(let i = 0; i < 120; i++){
            const x = -6 + q() * 12, z = -3 + q() * 8, w = 0.1 + q() * 0.2, h = 0.5 + q() * 0.9, a = (q() - 0.5) * 0.3, b = (q() - 0.5) * 0.26;
            if (nearPath(x, z)) continue;
            bo.frustum(MX + x, MX + x + w, 0, h, MZ + z, MZ + z + w * 0.6, a, b);
        }
    });
    bo.tag("flake edge", ()=>{
        const q = rng(19);
        for(let i = 0; i < 40; i++){
            const x = -5.5 + q() * 11, z = -2.5 + q() * 7;
            if (nearPath(x, z)) continue;
            bo.frustum(MX + x, MX + x + 0.15, 0, 0.9 + q() * 0.8, MZ + z, MZ + z + 0.11, 0.05, 0.03);
        }
    });
    for(let i = 0; i < 5; i++)bo.group(`drop${i + 1}`, ()=>bo.tag("drop", ()=>bo.dome(0, 0, 0, 0.22, 0.28, 14)));
    bo.group("kutu", ()=>{
        bo.tag("kutu", ()=>{
            bo.dome(0, 0, 0.05, 0.5, 0.34, 20);
            bo.dome(0.62, 0, 0.05, 0.26, 0.2, 14);
        });
        bo.tag("kutu wax", ()=>bo.dome(0, 0, 0.1, 0.54, 0.34, 20));
        bo.tag("kutu leg", ()=>{
            for (const s of [
                -1,
                1
            ])for (const k of [
                -0.25,
                0.05,
                0.3
            ])bo.rod([
                k,
                0.12,
                s * 0.35
            ], [
                k + 0.1,
                0,
                s * 0.7
            ], 0.03);
        });
    });
    bo.build(root);
    const V = new Batch();
    for (const [x, z] of [
        [
            19,
            9
        ],
        [
            14,
            -3.4
        ],
        [
            22,
            8
        ],
        [
            24,
            -4
        ]
    ])V.add(kit[`tree_${1 + Math.floor(r() * 4)}`], at(x, 0, z, r() * 6, 1.3));
    V.build(root);
    const rig = new ColorRig(root), COLD = "#cfe0ff", WARM = "#ffc47a";
    rig.add({
        pos: [
            3,
            2.3,
            4.3
        ],
        color: COLD,
        intensity: 60,
        range: 14,
        per: {
            indoor: {
                k: 1
            },
            golden: {
                k: 0.6
            }
        }
    });
    rig.add({
        pos: [
            1.4,
            2.2,
            2.6
        ],
        color: COLD,
        intensity: 38,
        range: 10,
        per: {
            indoor: {
                k: 1
            },
            golden: {
                k: 0.5
            }
        }
    });
    rig.add({
        pos: [
            4.2,
            2.4,
            1.4
        ],
        color: COLD,
        intensity: 28,
        range: 10,
        per: {
            indoor: {
                k: 1
            },
            golden: {
                k: 0.5
            }
        }
    });
    rig.add({
        pos: [
            6.6,
            1.8,
            2.4
        ],
        color: WARM,
        intensity: 40,
        range: 12,
        per: {
            golden: {
                k: 1
            },
            indoor: {
                k: 0.5
            }
        }
    });
    rig.add({
        pos: [
            MX,
            3.6,
            MZ + 1.5
        ],
        color: "#fff0d0",
        intensity: 90,
        range: 18,
        per: {
            indoor: {
                k: 1
            },
            golden: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            MX - 4,
            2.4,
            MZ - 3
        ],
        color: "#bcd4ff",
        intensity: 40,
        range: 16,
        per: {
            indoor: {
                k: 1
            },
            golden: {
                k: 0.8
            }
        }
    });
    const ease = (x)=>{
        const c = Math.max(0, Math.min(1, x));
        return c * c * (3 - 2 * c);
    };
    const sprout = root.getObjectByName("sprout"), kutu = root.getObjectByName("kutu"), tin = root.getObjectByName("tin");
    const drops = [
        1,
        2,
        3,
        4,
        5
    ].map((i)=>root.getObjectByName(`drop${i}`));
    const FLAKES = [
        [
            -1.0,
            0.9,
            -0.2
        ],
        [
            0.2,
            1.0,
            0.4
        ],
        [
            1.1,
            0.8,
            -0.6
        ],
        [
            -0.3,
            0.9,
            1.1
        ],
        [
            0.9,
            1.0,
            1.0
        ]
    ];
    const tick = (_id, f)=>{
        if (tin) {
            tin.visible = f < 259 || f >= 1150 && f < 1374 || f >= 1431;
            if (f >= 1431) tin.position.set(6.34 - 1.12, 0.14 - 0.26, 2.4 - 1.52);
            else if (f >= 1150) tin.position.set(3.4 - 1.12, 0.78 - 0.26, 2.6 - 1.52);
            else tin.position.set(0, 0, 0);
        }
        if (sprout) {
            const g = ease((f - 1436) / 70);
            sprout.position.set(...SPROUT_AT);
            sprout.scale.setScalar(Math.max(0.001, g));
            sprout.visible = g > 0.01;
        }
        drops.forEach((d, i)=>{
            if (!d) return;
            const a = ease((f - (925 + i * 10)) / 70), x0 = MX - 4 + i * 1.8, z0 = MZ + 2.2 - i * 1.2, y0 = 3.2 - i * 0.2;
            const [fx, fy, fz] = FLAKES[i];
            d.position.set(x0 + (MX + fx - x0) * a, y0 + (fy - y0) * a, z0 + (MZ + fz - z0) * a);
            const s = f < 925 + i * 10 ? 0.001 : 1 - 0.8 * Math.max(0, (a - 0.8) / 0.2);
            d.scale.setScalar(Math.max(0.001, s));
            d.visible = f >= 925 + i * 10 && f < 1060;
        });
        if (kutu) {
            const walk = ease((f - 1010) / 60), dry = ease((f - 1075) / 70);
            kutu.position.set(MX - 2.0 + walk * 1.6, 0, MZ + 1.6 - walk * 0.9);
            kutu.rotation.y = -0.5;
            kutu.scale.set(1 - 0.22 * dry, 1 - 0.65 * dry, 1 - 0.22 * dry);
        }
    };
    return {
        rig,
        tick
    };
}
