import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, fieldsTex, dirtTex, tileTex, plasterTex, natureKit, paint } from "./diorama.js";
import { plate } from "./labels.js";
import { stone, rng } from "./paint.js";
import { Blockout } from "./blockout.js";
import { ColorRig } from "./rich.js";
import { FxSystem, Flame, SmokePlume, SMOKE } from "./fx.js";
const smooth = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const groundY = (x, z)=>{
    const away = smooth(44, 100, Math.hypot(x * 0.85, z));
    let h = hill(x, z, -70, -80, 60, 50, 16) + hill(x, z, 60, -95, 70, 55, 20) + hill(x, z, 120, 10, 50, 50, 9) + hill(x, z, -120, 30, 50, 50, 11) + hill(x, z, -10, 110, 70, 40, 7);
    h += (Math.sin(x * 0.05 + 1) * Math.cos(z * 0.06) * 1.2 + Math.sin(x * 0.12) * Math.sin(z * 0.1) * 0.5) * (0.2 + 0.8 * away);
    return -0.06 + h * away;
};
const farY = (x, z)=>{
    const d = Math.max(0, -z - 150);
    return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (55 + 35 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02));
};
const GLASS = "#7fb8e8";
const FIRE = [
    2.0,
    2.4
], LAB = [
    26,
    6
];
export function buildYard(root) {
    const r = rng(7), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const bo = new Blockout({
        "dirt": {
            tex: ()=>dirtTex("#a77d4e"),
            tile: 2.4,
            kind: "ground"
        },
        "mud": {
            tex: ()=>dirtTex("#5b3f27"),
            tile: 2.4,
            kind: "ground"
        },
        "wood": DIO.wood,
        "wood pale": "#e3c58f",
        "post": "#c99a5b",
        "char": "#1c1918",
        "stump": "#9a6c3c",
        "log": "#b9834a",
        "log end": "#e8cf9d",
        "stone": {
            tex: ()=>stone("vstone"),
            tile: 2.2
        },
        "fire stone": "#b9b4ac",
        "ember": {
            color: "#ff6a1a",
            emissive: "#ff5a10",
            ei: 1.8
        },
        "plank": "#b98a5a",
        "plank dark": "#8a6238",
        "roof": {
            tex: ()=>tileTex("#a8452f", "#6a2a20"),
            tile: 2.4,
            bump: 1.6
        },
        "door": "#5a3a22",
        "trim": "#fff6e0",
        "glass": {
            color: GLASS,
            emissive: GLASS,
            ei: 0.3
        },
        "crate": "#c58a4e",
        "rail": "#b88a54",
        "hay": "#d8b45a",
        "red": "#d0352b",
        "bottle": {
            color: "#58c43a",
            emissive: "#2a8a18",
            ei: 0.35
        },
        "cap": "#d0352b",
        "fibre": {
            color: "#f6dc92",
            emissive: "#d9b24a",
            ei: 0.35
        },
        "grain": "#2a2625",
        "rim dark": "#141211",
        "rim light": "#d8b074",
        "soil": "#8c6238",
        "shed": {
            tex: ()=>plasterTex("#d8c39a"),
            tile: 3
        }
    });
    const G = (n, fn)=>bo.group(n, fn);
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
    bo.tag("dirt", ()=>{
        bo.box(-10, 7, -0.3, 0.012, -2.6, 9.4);
        bo.cyl(LAB[0], LAB[1], 0, 0.04, 3.7, 40);
    });
    bo.tag("mud", ()=>bo.box(-8, 6, -0.3, 0.018, -4.7, -2.6));
    bo.tag("stump", ()=>bo.cyl(-2.4, 3.0, 0, 0.5, 0.3, 18));
    bo.tag("log end", ()=>bo.cyl(-2.4, 3.0, 0.5, 0.02, 0.28, 18));
    bo.tag("log", ()=>{
        for (const [x, z, a] of [
            [
                -3.3,
                3.6,
                0.3
            ],
            [
                -3.9,
                2.6,
                1.2
            ],
            [
                -1.7,
                2.2,
                2.0
            ],
            [
                -3.0,
                4.2,
                0.9
            ],
            [
                -1.3,
                3.1,
                0.2
            ],
            [
                -4.2,
                3.7,
                2.6
            ]
        ]){
            const c = Math.cos(a), s = Math.sin(a);
            bo.rod([
                x - c * 0.5,
                0.1,
                z - s * 0.5
            ], [
                x + c * 0.5,
                0.1,
                z + s * 0.5
            ], 0.1, 8);
        }
        for(let row = 0; row < 3; row++)for(let i = 0; i < 4 - row; i++)bo.rod([
            -7.6,
            0.14 + row * 0.24,
            0.6 + i * 0.26 + row * 0.13
        ], [
            -5.0,
            0.14 + row * 0.24,
            0.6 + i * 0.26 + row * 0.13
        ], 0.12, 8);
    });
    bo.tag("post", ()=>{
        for(let i = 0; i < 7; i++)bo.rod([
            -7.0 + i * 0.16,
            0,
            -1.5
        ], [
            -7.0 + i * 0.16,
            1.95,
            -2.1
        ], 0.07, 8);
    });
    bo.tag("wood", ()=>{
        bo.box(-7.5, -5.7, 1.5, 1.6, -2.3, -2.1);
        for (const x of [
            -7.4,
            -5.8
        ])bo.box(x - 0.05, x + 0.05, 0, 1.6, -2.3, -2.1);
    });
    bo.tag("fire stone", ()=>{
        for(let i = 0; i < 11; i++){
            const a = i / 11 * 6.283, x = FIRE[0] + Math.cos(a) * 0.85, z = FIRE[1] + Math.sin(a) * 0.85;
            bo.cyl(x, z, 0, 0.15, 0.2, 6, 0.15);
        }
    });
    bo.tag("ember", ()=>bo.disc(FIRE[0], 0.1, FIRE[1], 0.66, 0.05));
    const dirs = [], bases = [];
    for(let i = 0; i < 3; i++){
        bases.push(new THREE.Vector3(FIRE[0] + 0.1 + i * 0.2, 0.2, FIRE[1] + 0.1 + i * 0.14));
        dirs.push(new THREE.Vector3(-0.42 - 0.08 * i, 0.8, -0.34 + 0.06 * i).normalize());
    }
    G("inFire", ()=>bo.tag("post", ()=>{
            for(let i = 0; i < 3; i++){
                const b = bases[i], d = dirs[i];
                bo.rod([
                    b.x + d.x * 0.5,
                    b.y + d.y * 0.5,
                    b.z + d.z * 0.5
                ], [
                    b.x + d.x * 2.0,
                    b.y + d.y * 2.0,
                    b.z + d.z * 2.0
                ], 0.07, 8);
            }
        }));
    for(let i = 0; i < 3; i++)G("char" + (i + 1), ()=>bo.tag("char", ()=>{
            const b = bases[i], d = dirs[i];
            bo.rod([
                b.x,
                b.y,
                b.z
            ], [
                b.x + d.x * 0.52,
                b.y + d.y * 0.52,
                b.z + d.z * 0.52
            ], 0.078, 8);
        }));
    G("scrape", ()=>bo.tag("wood pale", ()=>{
            const b = bases[0], d = dirs[0];
            bo.rod([
                b.x + d.x * 0.32,
                b.y + d.y * 0.32,
                b.z + d.z * 0.32
            ], [
                b.x + d.x * 0.44,
                b.y + d.y * 0.44,
                b.z + d.z * 0.44
            ], 0.0795, 8);
        }));
    const PX0 = -6, PX1 = 4, PZ0 = -9.5, PZ1 = -4;
    const fpost = (x, z)=>{
        bo.tag("char", ()=>bo.cyl(x, z, 0, 0.25, 0.078, 8));
        bo.tag("post", ()=>bo.cyl(x, z, 0.25, 1.25, 0.07, 8));
    };
    const frail = (x0, z0, x1, z1)=>bo.tag("rail", ()=>{
            for (const y of [
                0.55,
                1.1
            ])bo.rod([
                x0,
                y,
                z0
            ], [
                x1,
                y,
                z1
            ], 0.04, 6);
        });
    for(let x = PX0; x <= PX1 + 0.01; x += 1){
        fpost(x, PZ0);
    }
    for(let z = PZ0 + 1; z < PZ1; z += 1){
        fpost(PX0, z);
        fpost(PX1, z);
    }
    frail(PX0, PZ0, PX1, PZ0);
    frail(PX0, PZ0, PX0, PZ1);
    frail(PX1, PZ0, PX1, PZ1);
    G("south", ()=>{
        for(let x = PX0; x <= PX1 + 0.01; x += 1)if (Math.abs(x) > 1.01) fpost(x, PZ1);
        frail(PX0, PZ1, -1, PZ1);
        frail(1, PZ1, PX1, PZ1);
    });
    G("newPost", ()=>{
        bo.tag("char", ()=>bo.cyl(0, PZ1, -0.4, 0.6, 0.082, 10));
        bo.tag("post", ()=>bo.cyl(0, PZ1, 0.2, 1.7, 0.072, 10));
    });
    G("lastRails", ()=>frail(-1, PZ1, 1, PZ1));
    bo.tag("hay", ()=>{
        bo.box(-5.6, -3.8, 0, 0.5, -9.2, -8.4);
        bo.box(2.0, 3.6, 0, 0.45, -9.2, -8.5);
    });
    bo.tag("shed", ()=>bo.box(-5.7, -2.6, 0, 1.9, -9.4, -7.6));
    bo.gable(-5.9, -2.4, 1.9, -9.6, -7.4, 0.7, "x", "roof", "shed", "wood");
    bo.placed(9.5, 0, -7.5, -0.35, 1, ()=>{
        bo.tag("plank", ()=>bo.box(-2.8, 2.8, 0, 2.7, -2.1, 2.1));
        bo.gable(-3.2, 3.2, 2.7, -2.5, 2.5, 1.6, "x", "roof", "plank", "wood");
        bo.tag("door", ()=>bo.box(-0.5, 0.5, 0, 2.0, 2.1, 2.18));
        for (const x of [
            -1.8,
            1.8
        ]){
            bo.tag("glass", ()=>bo.box(x - 0.45, x + 0.45, 1.1, 1.9, 2.08, 2.14));
            bo.tag("trim", ()=>bo.frame("x", x - 0.5, x + 0.5, 1.05, 1.95, 2.16, {
                    cols: 2,
                    rows: 2,
                    t: 0.05,
                    d: 0.06,
                    bars: "trim"
                }));
        }
        bo.tag("stone", ()=>bo.box(1.2, 1.9, 2.5, 4.4, -1.4, -0.7));
    });
    bo.tag("crate", ()=>bo.box(-5.65, -4.75, 0, 0.8, 4.75, 5.65));
    bo.tag("bottle", ()=>bo.cyl(-5.2, 5.2, 0.8, 0.55, 0.17, 16, 0.17));
    bo.tag("bottle", ()=>bo.cyl(-5.2, 5.2, 1.35, 0.12, 0.17, 16, 0.07));
    bo.tag("cap", ()=>bo.cyl(-5.2, 5.2, 1.47, 0.1, 0.075, 12));
    G("cross", ()=>bo.tag("red", ()=>{
            bo.rod([
                -5.6,
                0.85,
                5.7
            ], [
                -4.8,
                1.65,
                5.7
            ], 0.04, 6);
            bo.rod([
                -5.6,
                1.65,
                5.7
            ], [
                -4.8,
                0.85,
                5.7
            ], 0.04, 6);
        }));
    const [LX, LZ] = LAB;
    G("specimen", ()=>bo.tag("wood pale", ()=>bo.cyl(LX, LZ, 0, 3.2, 0.45, 32)));
    G("charShell", ()=>bo.tag("char", ()=>bo.cyl(LX, LZ, 0, 1.25, 0.475, 32)));
    G("innards", ()=>{
        bo.tag("fibre", ()=>{
            for(let i = 0; i < 13; i++){
                const x = LX - 0.38 + i * 0.0633;
                bo.rod([
                    x,
                    1.42,
                    LZ - 0.12
                ], [
                    x,
                    3.12,
                    LZ - 0.12
                ], 0.016, 5);
            }
        });
        bo.tag("grain", ()=>{
            for(let i = 0; i < 26; i++){
                const hx = LX - 0.36 + i * 37 % 13 * 0.056, hy = 0.08 + i * 53 % 17 * 0.066;
                bo.box(hx - 0.015, hx + 0.015, hy, hy + 0.03, LZ - 0.14, LZ - 0.1);
            }
        });
        bo.tag("rim dark", ()=>{
            for (const s of [
                -1,
                1
            ])bo.box(LX + s * 0.43 - 0.03, LX + s * 0.43 + 0.03, 0.0, 1.25, LZ - 0.1, LZ - 0.02);
        });
        bo.tag("rim light", ()=>{
            for (const s of [
                -1,
                1
            ])bo.box(LX + s * 0.43 - 0.03, LX + s * 0.43 + 0.03, 1.3, 3.2, LZ - 0.1, LZ - 0.02);
        });
    });
    const stakeStyle = {
        bg: "#fff6dc",
        fg: "#3a2410",
        trim: "#7a4a22",
        trimW: 0.08,
        font: "poster"
    };
    bo.tag("plank dark", ()=>{
        bo.cyl(LX - 1.0, LZ + 0.7, 0, 2.4, 0.04, 6);
        bo.cyl(LX + 1.0, LZ + 0.7, 0, 0.9, 0.04, 6);
    });
    const p1 = plate("SELULOSA", {
        w: 0.9,
        h: 0.3,
        style: stakeStyle
    });
    p1.position.set(LX - 1.0, 2.35, LZ + 0.75);
    root.add(p1);
    const p2 = plate("ARANG", {
        w: 0.9,
        h: 0.3,
        style: stakeStyle
    });
    p2.position.set(LX + 1.0, 0.95, LZ + 0.75);
    root.add(p2);
    const p3 = plate("ANTI RAYAP", {
        w: 0.82,
        h: 0.24,
        style: {
            bg: "#fff6dc",
            fg: "#c0392b",
            trim: "#c0392b",
            trimW: 0.08,
            font: "poster"
        }
    });
    p3.position.set(-5.2, 0.4, 5.68);
    root.add(p3);
    const p4 = plate([
        "20",
        "TAHUN"
    ], {
        w: 1.1,
        h: 0.7,
        style: {
            bg: "#fff6dc",
            fg: "#1d2f6f",
            trim: "#c8372d",
            trimW: 0.1,
            font: "poster"
        }
    });
    p4.position.set(0, 1.25, PZ1 + 0.12);
    p4.visible = false;
    root.add(p4);
    bo.build(root);
    const V = new Batch();
    const tree = (x, z, h, k)=>V.add(kit[k], at(x, groundY(x, z), z, r() * 6, h / 6));
    const trees = [
        "tree_1",
        "tree_2",
        "tree_3",
        "tree_4",
        "tree_5"
    ], pines = [
        "pine_1",
        "pine_2",
        "pine_3",
        "pine_4",
        "pine_5"
    ];
    const clear = (x, z)=>x > -11 && x < 8 && z > -11 && z < 11 || Math.hypot(x - LX, z - LZ) < 6 || x > 5 && x < 14 && z > -12 && z < -3;
    for (const [x, z] of [
        [
            -13,
            -2
        ],
        [
            -12,
            7
        ],
        [
            8.5,
            -1.5
        ],
        [
            13,
            5
        ],
        [
            -9.5,
            -13
        ],
        [
            6,
            -13
        ],
        [
            -3,
            -15
        ],
        [
            31,
            14
        ],
        [
            20,
            14
        ],
        [
            32,
            -2
        ],
        [
            19,
            -3
        ]
    ])tree(x, z, 8 + r() * 2.5, pickK(trees));
    for(let i = 0; i < 150; i++){
        const x = -250 + r() * 540, z = -170 + r() * 270;
        if (clear(x, z) || Math.hypot(x * 0.9, z * 0.9) < 26) continue;
        const y = groundY(x, z), k = y > 8 && r() < 0.6 ? pickK(pines) : pickK(trees);
        tree(x, z, k.startsWith("pine") ? 8 + r() * 6 : 6 + r() * 5, k);
    }
    for(let i = 0; i < 70; i++){
        const x = -50 + r() * 110, z = -40 + r() * 80;
        if (clear(x, z)) continue;
        V.add(kit[pickK([
            "bush",
            "bush_flowers"
        ])], at(x, groundY(x, z), z, r() * 6, 0.9 + r() * 0.8));
    }
    for(let i = 0; i < 240; i++){
        const x = -70 + r() * 130, z = -50 + r() * 100;
        if (clear(x, z)) continue;
        V.add(kit[pickK([
            "q_Flower_3_Group",
            "q_Flower_4_Group",
            "q_Grass_Common_Tall",
            "q_Grass_Common_Short",
            "q_Flower_4_Single"
        ])], at(x, groundY(x, z), z, r() * 6, 0.9 + r()));
    }
    for(let i = 0; i < 14; i++){
        const x = -90 + r() * 160, z = -60 + r() * 100;
        if (clear(x, z)) continue;
        V.add(kit.q_Rock_Medium_1, at(x, groundY(x, z) - 0.1, z, r() * 6, 0.7 + r() * 1.2));
    }
    V.build(root);
    const goatMat = new THREE.MeshStandardMaterial({
        color: "#efe6d4",
        roughness: 0.95
    }), darkMat = new THREE.MeshStandardMaterial({
        color: "#5a4636",
        roughness: 0.95
    });
    const goats = [];
    const makeGoat = (col)=>{
        const g = new THREE.Group(), add = (geo, m, x, y, z)=>{
            const o = new THREE.Mesh(geo, m);
            o.position.set(x, y, z);
            o.castShadow = true;
            o.receiveShadow = true;
            g.add(o);
            return o;
        };
        add(new THREE.BoxGeometry(0.95, 0.5, 0.42), col, 0, 0.72, 0);
        for (const sx of [
            -0.36,
            0.36
        ])for (const sz of [
            -0.13,
            0.13
        ])add(new THREE.BoxGeometry(0.09, 0.5, 0.09), darkMat, sx, 0.25, sz);
        add(new THREE.BoxGeometry(0.3, 0.3, 0.26), col, 0.55, 1.02, 0);
        add(new THREE.BoxGeometry(0.16, 0.12, 0.18), darkMat, 0.7, 0.93, 0);
        for (const sz of [
            -0.07,
            0.07
        ])add(new THREE.ConeGeometry(0.035, 0.22, 6), darkMat, 0.5, 1.28, sz).rotation.z = -0.5;
        return g;
    };
    [
        [
            -3.4,
            -7.4,
            1.0,
            0
        ],
        [
            -0.6,
            -8.2,
            1.2,
            2
        ],
        [
            2.0,
            -6.6,
            0.9,
            4
        ]
    ].forEach(([x, z, amp, ph], i)=>{
        const g = makeGoat(i === 1 ? darkMat : goatMat);
        g.position.set(x, 0, z);
        root.add(g);
        goats.push({
            g,
            x0: x,
            z0: z,
            amp,
            ph
        });
    });
    const pests = new THREE.Group();
    pests.name = "pests";
    root.add(pests);
    const tBody = new THREE.MeshStandardMaterial({
        color: "#efe0b8",
        roughness: 0.8
    }), tHead = new THREE.MeshStandardMaterial({
        color: "#8a4f22",
        roughness: 0.8
    });
    const termites = [];
    for(let i = 0; i < 9; i++){
        const g = new THREE.Group(), seg = (rad, x, m)=>{
            const o = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), m);
            o.position.set(x, rad, 0);
            o.castShadow = true;
            g.add(o);
        };
        seg(0.1, -0.2, tBody);
        seg(0.12, -0.06, tBody);
        seg(0.09, 0.1, tHead);
        for (const s of [
            -1,
            1
        ]){
            const an = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 4), tHead);
            an.position.set(0.2, 0.16, s * 0.04);
            an.rotation.z = -1.0;
            g.add(an);
        }
        pests.add(g);
        termites.push({
            g,
            a: 0.3 + i / 8 * 1.5,
            ph: i * 0.37 % 1,
            sp: 0.8 + i % 3 * 0.1
        });
    }
    const mush = new THREE.MeshStandardMaterial({
        color: "#f3eadb",
        roughness: 0.9
    }), mushCap = new THREE.MeshStandardMaterial({
        color: "#c97a5a",
        roughness: 0.9
    });
    for(let i = 0; i < 7; i++){
        const a = 0.5 + i * 0.3, d = 1.45 + i % 3 * 0.35, g = new THREE.Group();
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 8), mush);
        st.position.y = 0.1;
        const cp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 6, 0, 6.283, 0, 1.5), mushCap);
        cp.position.y = 0.2;
        g.add(st, cp);
        g.position.set(LX + Math.cos(a) * d, 0.03, LZ + Math.sin(a) * d);
        pests.add(g);
    }
    const fx = new FxSystem(root);
    new Flame(fx, {
        pos: [
            FIRE[0],
            0.12,
            FIRE[1]
        ],
        height: 1.05,
        radius: 0.5,
        tongues: 6,
        embers: 14,
        smoke: false,
        per: {
            day: 0,
            golden: 1
        },
        seed: 4
    });
    const heavy = {
        ...SMOKE.wood,
        albedo: "#8e8985",
        soot: 0.55,
        alpha: 0.82
    };
    new SmokePlume(fx, {
        tone: heavy,
        n: 22,
        life: 5,
        origin: ()=>[
                FIRE[0],
                0.9,
                FIRE[1]
            ],
        wind: ()=>[
                -0.5,
                0,
                0.2
            ],
        jet: 1.3,
        buoy: 0.7,
        drag: 1.1,
        r0: 0.25,
        r1: 1.7,
        spread: 0.7,
        seed: 9,
        power: (ts)=>ts < 11 || ts > 31 ? 0 : Math.min(1, (ts - 11) / 3)
    });
    const rig = new ColorRig(root);
    rig.add({
        pos: [
            FIRE[0],
            0.7,
            FIRE[1]
        ],
        color: "#ff7a2a",
        intensity: 34,
        range: 7,
        per: {
            golden: {
                k: 1
            }
        }
    });
    const matchHex = (hex)=>(m)=>m.emissive.getHex() === new THREE.Color(hex).getHex();
    rig.swap(matchHex(GLASS), {
        golden: {
            color: "#ffa640",
            ei: 1.6
        }
    });
    const gr = (n)=>root.getObjectByName(n);
    const inFire = gr("inFire"), c1 = gr("char1"), c2 = gr("char2"), c3 = gr("char3"), scrape = gr("scrape"), south = gr("south"), lastRails = gr("lastRails"), newPost = gr("newPost"), cross = gr("cross");
    const tick = (_id, f, t)=>{
        if (inFire) inFire.visible = f >= 330 && f < 891;
        if (c1) c1.visible = f >= 440 && f < 891;
        if (c2) c2.visible = f >= 470 && f < 891;
        if (c3) c3.visible = f >= 500 && f < 891;
        if (scrape) scrape.visible = f >= 812 && f < 891;
        if (south) south.visible = f >= 1389;
        if (lastRails) lastRails.visible = f >= 1470;
        if (newPost) {
            newPost.visible = f >= 1389;
            newPost.position.y = Math.round(0.45 * (1 - Math.min(1, Math.max(0, (f - 1396) / 60))) / 0.075) * 0.075;
        }
        if (cross) cross.visible = f >= 1290;
        p4.visible = f >= 1530;
        goats.forEach((o, i)=>{
            const u = Math.sin(t * 0.35 + o.ph) * o.amp;
            o.g.position.x = o.x0 + u;
            o.g.rotation.y = Math.cos(t * 0.35 + o.ph) > 0 ? 0 : Math.PI;
            o.g.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.02;
        });
        termites.forEach((o)=>{
            const u = (t * 0.17 * o.sp + o.ph) % 1, k = u < 0.4 ? u / 0.4 : u < 0.5 ? 1 : u < 0.9 ? 1 - (u - 0.5) / 0.4 : 0, d = 2.7 - 1.85 * smooth(0, 1, k), ang = o.a + Math.sin(t * 1.3 + o.ph * 6) * 0.04;
            o.g.position.set(LX + Math.cos(ang) * d, 0.03, LZ + Math.sin(ang) * d);
            const away = u >= 0.5 && u < 0.9;
            o.g.rotation.y = -ang + (away ? 0 : Math.PI) + (u >= 0.4 && u < 0.5 ? Math.sin(t * 14) * 0.5 : 0);
        });
    };
    void paint;
    return {
        rig,
        tick,
        fx
    };
}
