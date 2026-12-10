import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, fieldsTex, dirtTex, plankTex, tileTex, natureKit, paint } from "./diorama.js";
import { signBoard, plate } from "./labels.js";
import { rng } from "./paint.js";
import { Blockout } from "./blockout.js";
import { SHOTS } from "./story.js";
export const LABELS = {
    debt: "UTANG PUPUK",
    sack: "PUPUK",
    edge: [
        "2",
        "BARIS"
    ],
    flower: [
        "BUNGA",
        "TAHI KOTOK"
    ],
    loss: [
        "RUGI",
        "JUTAAN RUPIAH"
    ],
    hundred: [
        "100",
        "BARIS"
    ]
};
export const CX = 120, CZ = 0;
export const MX = 120, MZ = -30;
export const EDGE_X = [
    -14.6,
    -13.6
], EDGE_Z0 = 3, EDGE_N = 31;
const smooth = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const groundY = (x, z)=>{
    const away = smooth(70, 160, Math.hypot(x * 0.8, z * 1.2));
    const h = hill(x, z, -90, -110, 70, 50, 14) + hill(x, z, 80, -120, 80, 55, 18) + hill(x, z, 190, 0, 50, 50, 8) + hill(x, z, -200, 20, 60, 50, 10) + hill(x, z, 0, 140, 70, 40, 6);
    return -0.06 + h * away + Math.sin(x * 0.04) * Math.cos(z * 0.05) * 0.25 * away;
};
const farY = (x, z)=>{
    const d = Math.max(0, -z - 160);
    return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (55 + 35 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02));
};
export function buildFarm(root) {
    const r = rng(23), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const bo = new Blockout({
        "soil": {
            tex: ()=>dirtTex("#6b4a2a"),
            tile: 3.2,
            rough: 1,
            kind: "ground"
        },
        "bed": {
            tex: ()=>dirtTex("#7a5230"),
            tile: 1.2,
            rough: 1
        },
        "path": {
            tex: ()=>dirtTex("#b8895a"),
            tile: 2.4,
            kind: "ground"
        },
        "topsoil": {
            tex: ()=>dirtTex("#5a3d22"),
            tile: 1.6,
            rough: 1
        },
        "subsoil": {
            tex: ()=>dirtTex("#8f6a40"),
            tile: 1.6,
            rough: 1
        },
        "stone": "#a9a39a",
        "planks": {
            tex: ()=>plankTex("#c79a5c", "#6a4224"),
            tile: 1.6
        },
        "dark timber": DIO.woodDark,
        "timber": DIO.wood,
        "thatch": {
            tex: ()=>tileTex("#c8a24e", "#7a5a22"),
            tile: 2.0,
            bump: 1.4
        },
        "door": "#5a3a22",
        "sack": "#d9c79a",
        "sackdark": "#b8a578",
        "root": "#e9b34a",
        "ink": "#2a2830",
        "stem": "#3f8a34",
        "glass": {
            color: "#7fb8e8",
            emissive: "#7fb8e8",
            ei: 0.25
        },
        "post": "#8a5e34"
    });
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
    bo.tag("soil", ()=>{
        bo.box(-10.5, 66, -0.3, 0.02, -46, 6);
        bo.box(-65, -31, -0.3, 0.02, -36, 4);
        bo.box(-17.2, -12.4, -0.3, 0.02, -30, 6);
    });
    bo.tag("path", ()=>{
        bo.box(-30, 70, -0.2, 0.025, 6.2, 8.4);
        bo.box(-30, -17, -0.2, 0.025, -3, 6.4);
    });
    const ROW0 = -9.4, DX = 0.72, ROWS = 100;
    bo.tag("bed", ()=>{
        for(let i = 0; i < ROWS; i++)bo.box(ROW0 + i * DX - 0.22, ROW0 + i * DX + 0.22, 0.02, 0.16, -44, 4);
        for(let i = 0; i < 36; i++)bo.box(-62 + i * 0.8 - 0.22, -62 + i * 0.8 + 0.22, 0.02, 0.15, -34, 2.4);
    });
    bo.tag("bed", ()=>{
        for (const x of EDGE_X)bo.box(x - 0.24, x + 0.24, 0.02, 0.17, EDGE_Z0 - EDGE_N - 0.5, EDGE_Z0 + 0.8);
    });
    const hx = -21.5, hz = -2.2;
    bo.placed(hx, 0, hz, Math.PI / 2, 1, ()=>{
        const w = 3.6, d = 3.0, h = 2.3;
        bo.tag("dark timber", ()=>{
            for (const sx of [
                -1,
                1
            ])for (const sz of [
                -1,
                1
            ])bo.box(sx * (w / 2 - 0.12) - 0.1, sx * (w / 2 - 0.12) + 0.1, 0, h, sz * (d / 2 - 0.12) - 0.1, sz * (d / 2 - 0.12) + 0.1);
        });
        bo.tag("planks", ()=>{
            bo.box(-w / 2, w / 2, 0.45, h, -d / 2, d / 2);
        });
        bo.tag("timber", ()=>{
            bo.box(-w / 2 - 0.3, w / 2 + 0.3, 0.3, 0.5, -d / 2 - 0.3, d / 2 + 0.9);
        });
        bo.tag("door", ()=>bo.box(-0.45, 0.45, 0.5, 2.0, d / 2, d / 2 + 0.08));
        bo.tag("glass", ()=>bo.box(0.9, 1.5, 1.2, 1.8, d / 2, d / 2 + 0.06));
        bo.gable(-w / 2 - 0.5, w / 2 + 0.5, h, -d / 2 - 0.5, d / 2 + 0.5, 1.4, "x", "thatch", "planks", "dark timber");
    });
    const debt = plate(LABELS.debt, {
        w: 1.5,
        h: 0.42,
        style: {
            bg: "#fff1c9",
            fg: "#9a2a1a",
            trim: "#7a4a22",
            trimW: 0.1,
            font: "poster"
        }
    });
    debt.position.set(hx + 1.52, 1.75, hz + 0.0);
    debt.rotation.y = Math.PI / 2;
    root.add(debt);
    bo.tag("sack", ()=>{
        for (const [x, z, k] of [
            [
                hx + 1.3,
                hz + 2.0,
                0
            ],
            [
                hx + 1.3,
                hz + 2.7,
                0
            ],
            [
                hx + 1.3,
                hz + 3.4,
                0
            ],
            [
                hx + 1.35,
                hz + 2.35,
                1
            ],
            [
                hx + 1.35,
                hz + 3.05,
                1
            ]
        ])bo.box(x - 0.32, x + 0.32, 0 + k * 0.5, 0.5 + k * 0.5, z - 0.25, z + 0.25);
    });
    const sack = plate(LABELS.sack, {
        w: 0.55,
        h: 0.2,
        style: {
            bg: "#d9c79a",
            fg: "#2a6a2a",
            trim: "#7a5a2a",
            trimW: 0.1,
            font: "poster"
        }
    });
    sack.position.set(hx + 1.68, 0.3, hz + 2.7);
    sack.rotation.y = Math.PI / 2;
    root.add(sack);
    const sty = {
        bg: "#fff6dc",
        fg: "#3a2a14",
        trim: "#7a4a22"
    };
    const edgeSign = signBoard(LABELS.edge, {
        w: 1.1,
        h: 0.9,
        height: 1.0,
        style: sty
    });
    edgeSign.position.set(-12.4, 0, 5.4);
    edgeSign.rotation.y = Math.PI / 2 - 0.25;
    root.add(edgeSign);
    const flSign = signBoard(LABELS.flower, {
        w: 1.7,
        h: 0.9,
        height: 1.0,
        style: {
            bg: "#ffe27a",
            fg: "#4a2a08",
            trim: "#8a5a12"
        }
    });
    flSign.position.set(-12.3, 0, -9.0);
    flSign.rotation.y = Math.PI / 2 - 0.25;
    root.add(flSign);
    const lossSign = signBoard(LABELS.loss, {
        w: 2.2,
        h: 1.0,
        height: 1.1,
        style: {
            bg: "#fff6dc",
            fg: "#b02a1a",
            trim: "#7a2a1a"
        }
    });
    lossSign.position.set(-31.6, 0, 3.2);
    lossSign.rotation.y = -0.15;
    root.add(lossSign);
    const hundred = signBoard(LABELS.hundred, {
        w: 1.6,
        h: 1.0,
        height: 1.2,
        style: sty
    });
    hundred.position.set(12, 0, 6.0);
    hundred.rotation.y = 0;
    root.add(hundred);
    const ico = new THREE.IcosahedronGeometry(1, 0), fruitG = new THREE.IcosahedronGeometry(1, 0);
    const matG1 = paint("#3f9a3a", 0.9), matG2 = paint("#58b04a", 0.9), matFr = paint("#d83a2a", 0.7), matFrO = paint("#f08a2a", 0.7);
    const matD1 = paint("#7a6a30", 0.95), matD2 = paint("#5a4526", 0.95), matDF = paint("#5a2a20", 0.95), matY = paint("#a8a640", 0.95);
    const VB = new Batch(), WB = new Batch();
    const sm = (sx, sy, sz)=>new THREE.Matrix4().makeScale(sx, sy, sz);
    const mt = (x, y, z, sx, sy, sz, ry = 0)=>new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
    for(let i = 0; i < ROWS; i++){
        const x = ROW0 + i * DX;
        for(let z = 3.4; z > -43; z -= 1.25){
            const j = x * 13.1 + z * 7.7, h = 0.9 + 0.2 * Math.sin(j), px = x + 0.04 * Math.sin(j * 2.1), pz = z + 0.15 * Math.cos(j);
            VB.addGeo(ico, (i + Math.round(z)) % 2 ? matG1 : matG2, mt(px, 0.17 + 0.27 * h, pz, 0.3 * h, 0.27 * h, 0.3 * h, j));
            if ((i * 7 + Math.round(z * 3)) % 5 !== 0) {
                VB.addGeo(fruitG, matFr, mt(px + 0.16, 0.3, pz + 0.1, 0.045, 0.1, 0.045));
                VB.addGeo(fruitG, (i + Math.round(z)) % 4 ? matFr : matFrO, mt(px - 0.12, 0.42, pz - 0.1, 0.045, 0.1, 0.045));
            }
        }
    }
    VB.build(root);
    for(let i = 0; i < 36; i++){
        const x = -62 + i * 0.8;
        for(let z = 1.6; z > -33; z -= 1.3){
            const j = x * 9.1 + z * 5.3;
            if (Math.sin(j * 3.7) > 0.72) continue;
            const h = 0.45 + 0.15 * Math.sin(j);
            WB.addGeo(ico, (i + Math.round(z)) % 3 === 0 ? matD2 : (i + Math.round(z)) % 3 === 1 ? matD1 : matY, mt(x, 0.15 + 0.2 * h, z, 0.3, 0.26 * h, 0.3, j));
            if (Math.sin(j * 1.9) > 0.1) WB.addGeo(fruitG, matDF, mt(x + 0.18, 0.1, z + 0.1, 0.045, 0.08, 0.045, j));
        }
    }
    WB.build(root);
    const edgePos = [];
    for(let k = 0; k < EDGE_N; k++)for (const x of EDGE_X)edgePos.push([
        x,
        EDGE_Z0 - k
    ]);
    edgePos.sort((a, b)=>b[1] - a[1] || a[0] - b[0]);
    const seedMat = paint("#4fb040", 0.9), seedMat2 = paint("#6cc050", 0.9), stemMat = paint("#3f8a34", 0.9);
    const flGreen = paint("#3c8f3a", 0.9), flGreen2 = paint("#58a84a", 0.9), flY = paint("#ffc400", 0.6), flO = paint("#ff9a00", 0.6), flC = paint("#c46a00", 0.7);
    const seeds = [], flowers = [];
    const mesh = (g, m, x, y, z, sx, sy, sz, ry = 0)=>{
        const o = new THREE.Mesh(g, m);
        o.position.set(x, y, z);
        o.scale.set(sx, sy, sz);
        o.rotation.y = ry;
        o.castShadow = true;
        o.receiveShadow = true;
        return o;
    };
    edgePos.forEach(([x, z], k)=>{
        const g = new THREE.Group();
        g.position.set(x, 0.17, z);
        g.add(mesh(ico, seedMat, 0, 0.17, 0, 0.17, 0.13, 0.17, k), mesh(ico, seedMat2, 0.1, 0.12, 0.05, 0.1, 0.08, 0.1, k * 2), mesh(ico, seedMat2, -0.1, 0.12, -0.04, 0.1, 0.08, 0.1, k * 3));
        root.add(g);
        seeds.push(g);
        const f = new THREE.Group();
        f.position.set(x, 0.17, z);
        f.visible = false;
        f.add(mesh(ico, k % 2 ? flGreen : flGreen2, 0, 0.3, 0, 0.36, 0.28, 0.36, k), mesh(ico, flGreen, 0.22, 0.2, 0.05, 0.2, 0.15, 0.2, k * 2), mesh(ico, flGreen2, -0.2, 0.2, -0.05, 0.2, 0.15, 0.2, k * 3));
        const bl = [
            [
                0.0,
                0.78,
                0.0,
                0.17
            ],
            [
                0.2,
                0.62,
                0.1,
                0.13
            ],
            [
                -0.2,
                0.64,
                -0.08,
                0.13
            ],
            [
                0.08,
                0.6,
                -0.2,
                0.12
            ],
            [
                -0.12,
                0.58,
                0.2,
                0.12
            ],
            [
                0.28,
                0.46,
                -0.1,
                0.1
            ],
            [
                -0.28,
                0.46,
                0.12,
                0.1
            ]
        ];
        bl.forEach(([bx, by, bz, br], q)=>{
            f.add(mesh(ico, (k + q) % 3 === 0 ? flO : flY, bx, by, bz, br, br * 0.8, br, q));
            f.add(mesh(ico, flC, bx, by, bz, br * 0.35, br * 0.3, br * 0.35, q));
        });
        root.add(f);
        flowers.push(f);
    });
    const V = new Batch(), trees = [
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
    const keepOut = (x, z)=>x > -26 && x < 68 && z > -48 && z < 9 || x > -68 && x < -28 && z > -38 && z < 7 || x > 100 && x < 140 && z > -44 && z < 8;
    const tree = (x, z, h, k)=>V.add(kit[k], at(x, groundY(x, z), z, r() * 6, h / 6));
    for (const [x, z] of [
        [
            -27,
            6
        ],
        [
            -25,
            -12
        ],
        [
            -28,
            -20
        ],
        [
            -70,
            -12
        ],
        [
            -72,
            2
        ],
        [
            -66,
            -40
        ],
        [
            70,
            -10
        ],
        [
            72,
            4
        ],
        [
            68,
            -46
        ],
        [
            -18,
            -50
        ],
        [
            8,
            -54
        ],
        [
            40,
            -56
        ],
        [
            -50,
            -45
        ],
        [
            -36,
            -44
        ]
    ])tree(x, z, 8 + r() * 3, pickK(trees));
    for(let i = 0; i < 150; i++){
        const x = -260 + r() * 520, z = -170 + r() * 300;
        if (keepOut(x, z) || z > 12 && Math.abs(x) < 80) continue;
        const y = groundY(x, z), k = y > 8 && r() < 0.6 ? pickK(pines) : pickK(trees);
        tree(x, z, k.startsWith("pine") ? 8 + r() * 5 : 7 + r() * 5, k);
    }
    for(let i = 0; i < 90; i++){
        const x = -90 + r() * 200, z = -62 + r() * 80;
        if (keepOut(x, z)) continue;
        V.add(kit[pickK([
            "bush",
            "bush_flowers"
        ])], at(x, groundY(x, z), z, r() * 6, 0.7 + r() * 0.7));
    }
    for(let i = 0; i < 20; i++){
        const x = -100 + r() * 220, z = -70 + r() * 90;
        if (keepOut(x, z)) continue;
        V.add(kit.q_Rock_Medium_1, at(x, groundY(x, z) - 0.1, z, r() * 6, 0.6 + r() * 1.0));
    }
    V.build(root);
    const FZ = CZ + 0.8;
    bo.tag("topsoil", ()=>bo.box(CX - 1.8, CX + 1.8, 1.5, 2.2, CZ - 0.8, FZ));
    bo.tag("subsoil", ()=>bo.box(CX - 1.8, CX + 1.8, 0, 1.5, CZ - 0.8, FZ));
    bo.tag("stone", ()=>{
        for (const [x, y, s] of [
            [
                -1.3,
                0.25,
                0.12
            ],
            [
                0.7,
                0.3,
                0.1
            ],
            [
                1.4,
                0.9,
                0.09
            ],
            [
                -0.5,
                0.15,
                0.08
            ],
            [
                -1.5,
                1.35,
                0.07
            ]
        ])bo.box(CX + x - s, CX + x + s, y - s, y + s, FZ - 0.02, FZ + 0.05);
    });
    const seg = (x0, y0, x1, y1, rad, label = "root", z = FZ + 0.03)=>{
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) - Math.PI / 2;
        bo.put(new THREE.CylinderGeometry(rad * 0.8, rad, len, 7), new THREE.Matrix4().compose(new THREE.Vector3(CX + (x0 + x1) / 2, (y0 + y1) / 2, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang), new THREE.Vector3(1, 1, 0.55)), label);
    };
    const ROOTS = [
        [
            0,
            2.2,
            0,
            1.7,
            0.06
        ],
        [
            0,
            1.7,
            -0.05,
            1.1,
            0.05
        ],
        [
            -0.05,
            1.1,
            0,
            0.6,
            0.04
        ],
        [
            0,
            1.9,
            -0.7,
            1.6,
            0.04
        ],
        [
            -0.7,
            1.6,
            -1.2,
            1.25,
            0.035
        ],
        [
            0,
            1.9,
            0.7,
            1.6,
            0.04
        ],
        [
            0.7,
            1.6,
            1.25,
            1.2,
            0.035
        ],
        [
            -0.04,
            1.4,
            -0.5,
            1.0,
            0.035
        ],
        [
            -0.5,
            1.0,
            -0.8,
            0.55,
            0.03
        ],
        [
            0,
            1.4,
            0.55,
            1.0,
            0.035
        ],
        [
            0.55,
            1.0,
            0.85,
            0.55,
            0.03
        ],
        [
            -0.7,
            1.6,
            -0.95,
            1.9,
            0.025
        ],
        [
            0.7,
            1.6,
            0.95,
            1.9,
            0.025
        ]
    ];
    bo.tag("root", ()=>{
        for (const [a, b, c, d, e] of ROOTS)seg(a, b, c, d, e);
    });
    const WORMS = [
        [
            -1.2,
            1.05,
            0.5
        ],
        [
            -0.85,
            0.42,
            2.1
        ],
        [
            0.95,
            0.5,
            4.0
        ],
        [
            1.2,
            1.1,
            5.2
        ],
        [
            0.25,
            0.32,
            3.1
        ]
    ];
    const wormGeo = (cx, cy, ph, wig, len = 0.55)=>{
        const pts = [];
        for(let i = 0; i <= 12; i++){
            const u = i / 12 - 0.5;
            pts.push(new THREE.Vector3(cx + u * len, cy + Math.sin(u * 9 + ph) * 0.07 * wig, FZ + 0.045));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 6);
    };
    const wormA = paint("#e89a8a", 0.7), wormGray = paint("#9ba2aa", 0.9);
    const worms = WORMS.map(([wx, wy, ph])=>{
        const act = [
            0,
            1
        ].map((k)=>{
            const m = new THREE.Mesh(wormGeo(CX + wx, wy, ph + k * 1.6, 1), wormA);
            m.castShadow = true;
            root.add(m);
            return m;
        });
        const dead = new THREE.Mesh(wormGeo(CX + wx, wy, ph, 0.05, 0.6), wormGray);
        dead.castShadow = true;
        dead.visible = false;
        root.add(dead);
        return {
            act,
            dead
        };
    });
    const CP = new THREE.Group();
    root.add(CP);
    CP.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.3, 7), stemMat, CX, 2.85, CZ, 1, 1, 1));
    for (const [x, y, s, q] of [
        [
            -0.35,
            2.6,
            0.32,
            1
        ],
        [
            0.35,
            2.75,
            0.3,
            2
        ],
        [
            -0.2,
            3.1,
            0.26,
            3
        ],
        [
            0.22,
            3.25,
            0.24,
            4
        ]
    ])CP.add(mesh(ico, flGreen, CX + x, y, CZ + 0.05, s, s * 0.45, s * 0.8, q));
    for (const [x, y, s, q] of [
        [
            0,
            3.62,
            0.3,
            0
        ],
        [
            0.22,
            3.48,
            0.2,
            1
        ],
        [
            -0.22,
            3.5,
            0.2,
            2
        ],
        [
            0.0,
            3.45,
            0.18,
            3
        ]
    ])CP.add(mesh(ico, q % 2 ? flO : flY, CX + x, y, CZ + 0.05, s, s * 0.85, s, q));
    const moteMat = new THREE.MeshBasicMaterial({
        color: "#d8ff5a",
        transparent: true,
        opacity: 0.6,
        depthWrite: false
    });
    const motes = [];
    for(let i = 0; i < 40; i++){
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), moteMat.clone());
        m.visible = false;
        root.add(m);
        motes.push(m);
    }
    const MG = new THREE.Group();
    root.add(MG);
    const mStem = mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.2, 8), stemMat, MX, 1.1, MZ, 1, 1, 1);
    MG.add(mStem);
    for (const [x, y, s, q] of [
        [
            -0.6,
            0.8,
            0.5,
            1
        ],
        [
            0.6,
            1.1,
            0.46,
            2
        ],
        [
            -0.5,
            1.5,
            0.4,
            3
        ],
        [
            0.5,
            1.8,
            0.36,
            4
        ]
    ])MG.add(mesh(ico, flGreen, MX + x, y, MZ, s, s * 0.35, s * 0.7, q));
    const head = [];
    for (const [x, y, z, s, q] of [
        [
            0,
            2.55,
            0,
            0.55,
            0
        ],
        [
            0.4,
            2.35,
            0.1,
            0.36,
            1
        ],
        [
            -0.4,
            2.35,
            -0.1,
            0.36,
            2
        ],
        [
            0.05,
            2.3,
            0.4,
            0.3,
            3
        ],
        [
            -0.1,
            2.3,
            -0.4,
            0.3,
            4
        ]
    ]){
        const m = mesh(ico, q % 2 ? flO : flY, MX + x, y, MZ + z, s, s * 0.8, s, q);
        MG.add(m);
        head.push(m);
    }
    const aphidMat = paint("#6fbf3a", 0.7), flyMat = paint("#26262c", 0.8), wingMat = new THREE.MeshBasicMaterial({
        color: "#dfe8f5",
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
    }), ladyMat = paint("#e02a22", 0.5), spotMat = paint("#1a1a1e", 0.8);
    const aphids = [];
    for(let i = 0; i < 9; i++){
        const a = i * 2.4, m = mesh(ico, aphidMat, MX + 0.55 + 0.18 * Math.cos(a) * (0.4 + i * 0.1), 1.85 + 0.02, MZ + 0.18 * Math.sin(a) * (0.4 + i * 0.08), 0.07, 0.06, 0.09, a);
        MG.add(m);
        aphids.push(m);
    }
    const flies = [];
    for(let i = 0; i < 6; i++){
        const g = new THREE.Group();
        g.add(mesh(ico, flyMat, 0, 0, 0, 0.13, 0.1, 0.18));
        for (const s of [
            -1,
            1
        ]){
            const w = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), wingMat);
            w.position.set(s * 0.12, 0.08, 0);
            w.rotation.x = -Math.PI / 2 + s * 0.4;
            g.add(w);
        }
        MG.add(g);
        flies.push(g);
    }
    const lady = [];
    for(let i = 0; i < 3; i++){
        const g = new THREE.Group();
        g.add(mesh(ico, ladyMat, 0, 0.05, 0, 0.14, 0.1, 0.17));
        g.add(mesh(ico, spotMat, 0, 0.0, 0.14, 0.07, 0.06, 0.07));
        for (const [sx, sz] of [
            [
                0.05,
                -0.02
            ],
            [
                -0.06,
                0.04
            ],
            [
                0.03,
                0.08
            ]
        ])g.add(mesh(ico, spotMat, sx, 0.13, sz, 0.03, 0.02, 0.03));
        MG.add(g);
        lady.push(g);
    }
    const scentMat = new THREE.MeshBasicMaterial({
        color: "#ffe45a",
        transparent: true,
        opacity: 0.35,
        depthWrite: false
    });
    const scent = [];
    for(let i = 0; i < 24; i++){
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), scentMat.clone());
        m.visible = false;
        MG.add(m);
        scent.push(m);
    }
    bo.build(root);
    const cutGroups = [
        "roots"
    ];
    void cutGroups;
    const clamp = (x)=>Math.max(0, Math.min(1, x));
    const sh = (id)=>SHOTS[id - 1];
    const tick = (id, f, t)=>{
        flSign.visible = id >= 7;
        const n = edgePos.length;
        const pulled = id < 3 ? 0 : id === 3 ? clamp((f - sh(3).a) / (sh(3).b - sh(3).a)) * 0.12 * n : id === 4 ? (0.12 + 0.88 * clamp((f - sh(4).a) / (sh(4).b - sh(4).a))) * n : n;
        seeds.forEach((g, k)=>{
            g.visible = id <= 4 && k >= pulled;
        });
        const planted = id < 6 ? 0 : id === 6 ? clamp((f - sh(6).a - 10) / (sh(6).b - sh(6).a - 14)) * n : n;
        const grow = id < 6 ? 0.4 : id === 6 ? 0.4 : id < 9 ? 0.4 + 0.12 * clamp((f - sh(7).a) / (sh(8).b - sh(7).a)) : 1;
        flowers.forEach((g, k)=>{
            g.visible = id >= 6 && k < planted && !(id >= 15 && k === 1);
            g.scale.setScalar(grow);
        });
        const inCut = id === 16 || id === 17, u = id === 16 ? clamp((f - sh(16).a) / (sh(16).b - sh(16).a)) : id === 17 ? clamp((f - sh(17).a) / (sh(17).b - sh(17).a)) : 0;
        const stiff = id === 17 ? u > 0.5 : id > 17;
        const phase = Math.floor(f / 5) % 2;
        worms.forEach((w, i)=>{
            w.act[0].visible = !stiff && (phase + i) % 2 === 0;
            w.act[1].visible = !stiff && (phase + i) % 2 === 1;
            w.dead.visible = stiff;
        });
        motes.forEach((m, i)=>{
            m.visible = inCut;
            if (!inCut) return;
            const rt = ROOTS[i % ROOTS.length], s0 = i * 0.37 % 1, ph = (t * 0.55 + i * 0.173) % 1, bx = rt[0] + (rt[2] - rt[0]) * s0, by = rt[1] + (rt[3] - rt[1]) * s0;
            const ang = i * 2.399 + 1, reach = (id === 16 ? 0.15 + 0.45 * u : 0.6) * ph;
            m.position.set(CX + bx + Math.cos(ang) * reach, by + Math.sin(ang) * reach * 0.8, FZ + 0.08);
            m.scale.setScalar(0.6 + 1.4 * (1 - ph) * (0.7 + 0.3 * Math.sin(i)));
            m.material.opacity = 0.7 * (1 - ph);
        });
        const mu = id >= 18 && id <= 20 ? clamp((f - sh(id).a) / (sh(id).b - sh(id).a)) : 0;
        flies.forEach((g, i)=>{
            g.visible = id === 18 || id === 19;
            if (!g.visible) return;
            const a = t * (2.2 + i * 0.3) + i * 1.9, rad = 1.0 + 0.5 * Math.sin(t * 1.3 + i);
            let x = MX + Math.cos(a) * rad, y = 2.4 + 0.5 * Math.sin(a * 1.7 + i), z = MZ + Math.sin(a) * rad;
            if (id === 19) {
                const away = mu * mu * 6;
                x += Math.cos(i * 1.1 + 0.6) * away;
                z += (Math.sin(i * 1.1) * 0.5 - 1) * away;
                y += mu * 1.2;
            }
            g.position.set(x, y, z);
            g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) + (id === 19 ? Math.PI * 0.2 : 0) + Math.sin(t * 25 + i) * 0.1;
        });
        scent.forEach((m, i)=>{
            m.visible = id === 18 || id === 19 || id === 20;
            if (!m.visible) return;
            const ph = (t * 0.45 + i / scent.length) % 1, ang = i * 2.399, rr = 0.3 + ph * (id === 18 ? 2.4 : 3.0);
            m.position.set(MX + Math.cos(ang) * rr, 2.5 + Math.sin(i * 1.7) * 0.5 + ph * 0.5, MZ + Math.sin(ang) * rr);
            m.scale.setScalar(0.6 + ph * 1.6);
            m.material.opacity = 0.4 * (1 - ph);
        });
        aphids.forEach((m, i)=>{
            m.visible = id <= 20 && !(id === 20 && mu > 0.35 + i * 0.07);
        });
        lady.forEach((g, i)=>{
            g.visible = id === 20;
            if (!g.visible) return;
            const p = clamp(mu * 1.6 - i * 0.18), sx = MX + (i - 1) * 0.5, sy = 0.4, ex = MX + 0.55 + (i - 1) * 0.1, ey = 1.92;
            const x = sx + (MX + 0.0 - sx) * Math.min(1, p * 2) * 0 + (ex - sx) * p, y = sy + (ey - sy) * p;
            g.position.set(x, y, MZ + 0.3 + 0.1 * i);
            g.rotation.set(0.7 * p, 0.3 * i, 0);
        });
    };
    return {
        tick
    };
}
