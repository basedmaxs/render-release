import * as THREE from "three";
import { Batch, paint, DIO } from "./diorama.js";
import { ctex } from "./paint.js";
import { ColorRig } from "./rich.js";
import { pbr } from "./pbr.js";
import { bar, seaSurface, rain, lightShaft } from "./detail.js";
import { foamLayer, rainSheet } from "./seafx.js";
import { hangBanner, carvedWord, moneyBag, tinCan, newspaper } from "./labels.js";
const V = (x, y, z)=>new THREE.Vector3(x, y, z);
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
const box = (w, h, d, m, x, y, z)=>put(mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z);
const TAU = Math.PI * 2;
export const SET_CAMS = {
    station: [
        {
            pos: [
                0,
                2.2,
                18
            ],
            look: [
                0,
                6,
                -80
            ],
            fov: 60
        },
        {
            pos: [
                0,
                3.5,
                -22
            ],
            look: [
                0,
                4,
                -60
            ],
            fov: 46
        }
    ],
    deck: [
        {
            pos: [
                2.5,
                2.0,
                7.5
            ],
            look: [
                0,
                1.4,
                -1
            ],
            fov: 55
        },
        {
            pos: [
                -2.8,
                3.6,
                -6
            ],
            look: [
                0,
                1.0,
                5
            ],
            fov: 60
        }
    ],
    galley: [
        {
            pos: [
                0.5,
                1.5,
                3.2
            ],
            look: [
                0,
                1.4,
                -2
            ],
            fov: 48
        },
        {
            pos: [
                -1.5,
                1.6,
                2
            ],
            look: [
                1,
                1.2,
                -2.4
            ],
            fov: 38
        }
    ]
};
const checker = (a, b)=>ctex(`checker|${a}|${b}`, 256, 256, (g)=>{
        g.fillStyle = a;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = b;
        g.fillRect(0, 0, 128, 128);
        g.fillRect(128, 128, 128, 128);
    });
const stripes = (a, b, n = 8)=>ctex(`stripes|${a}|${b}|${n}`, 256, 256, (g)=>{
        for(let i = 0; i < n; i++){
            g.fillStyle = i % 2 ? b : a;
            g.fillRect(i * 256 / n, 0, 256 / n, 256);
        }
    });
export function stationHallSet(root, rig, at = [
    0,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const Wd = 44, L = 100, Z0 = 20, Z1 = Z0 - L;
    const ft = checker("#eef0f4", "#2f4f9a").clone();
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(Wd / 4, L / 4);
    ft.needsUpdate = true;
    const floor = new THREE.MeshStandardMaterial({
        map: ft,
        roughness: 0.28,
        metalness: 0.05
    });
    g.add(put(mesh(new THREE.PlaneGeometry(Wd, L).rotateX(-Math.PI / 2), floor, false, true), 0, 0, (Z0 + Z1) / 2));
    const brick = pbr("plaster", {
        tile: 2.4,
        tint: "#c26a52",
        keep: 0.55,
        normal: 1.4
    }), trim = pbr("stone_blocks", {
        tile: 2,
        tint: "#efe6d4",
        keep: 0.4
    });
    const glass = new THREE.MeshStandardMaterial({
        color: "#9ec4ff",
        emissive: "#6fa0ff",
        emissiveIntensity: 0.9,
        roughness: 0.15
    }), dark = paint("#1a1620", 0.9);
    for (const s of [
        -1,
        1
    ]){
        g.add(box(1, 16, L, brick, s * (Wd / 2 + 0.5), 8, (Z0 + Z1) / 2));
        for(let i = 0; i < 12; i++){
            const z = Z0 - 6 - i * 8;
            for (const y of [
                9.2,
                13.4
            ]){
                g.add(box(0.2, 3, 2.1, glass, s * (Wd / 2 - 0.02), y, z));
                const a = mesh(new THREE.CircleGeometry(1.05, 16, 0, Math.PI), glass, false, false);
                a.position.set(s * (Wd / 2 - 0.02), y + 1.5, z);
                a.rotation.y = -s * Math.PI / 2;
                g.add(a);
                g.add(box(0.3, 0.25, 2.8, trim, s * (Wd / 2 - 0.1), y - 1.6, z));
            }
            g.add(box(0.4, 4.6, 3.0, dark, s * (Wd / 2 - 0.1), 2.4, z));
            g.add(box(0.5, 0.5, 3.8, trim, s * (Wd / 2 - 0.1), 4.9, z));
            g.add(box(0.5, 16, 0.8, trim, s * (Wd / 2 - 0.2), 8, z + 4));
        }
        g.add(box(6, 0.5, L - 4, trim, s * (Wd / 2 - 4), 0.25, (Z0 + Z1) / 2));
        g.add(box(0.2, 0.2, L - 4, paint("#b3262c", 0.5), s * (Wd / 2 - 7.1), 1.25, (Z0 + Z1) / 2));
        for(let z = Z0 - 6; z > Z1 + 4; z -= 4)g.add(box(0.14, 1.0, 0.14, paint("#b3262c", 0.5), s * (Wd / 2 - 7.1), 0.8, z));
    }
    const R = Wd / 2 + 0.5, SY = 0.62, cy = 16;
    const vg = new THREE.CylinderGeometry(R, R, L, 40, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
    const vault = new THREE.Mesh(vg, new THREE.MeshStandardMaterial({
        color: "#cfe2ff",
        emissive: "#a8c8ff",
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.1,
        depthWrite: false
    }));
    vault.scale.y = SY;
    vault.position.set(0, cy, (Z0 + Z1) / 2);
    g.add(vault);
    const steel = paint("#232a38", 0.55, {
        metal: 0.5
    }), B = new Batch();
    for(let z = Z0; z >= Z1; z -= 6){
        let prev = V(-R, cy, z);
        for(let k = 1; k <= 24; k++){
            const a = Math.PI - k / 24 * Math.PI, p = V(Math.cos(a) * R, cy + Math.sin(a) * R * SY, z);
            bar(B, steel, prev, p, 0.34);
            prev = p;
        }
        bar(B, steel, V(-R, cy, z), V(R, cy, z), 0.16);
        for (const x of [
            -R * 0.5,
            0,
            R * 0.5
        ])bar(B, steel, V(x, cy, z), V(x, cy + Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * R * SY, z), 0.1);
    }
    for (const f of [
        -0.9,
        -0.55,
        -0.2,
        0.2,
        0.55,
        0.9
    ]){
        const a = Math.acos(f);
        bar(B, steel, V(Math.cos(a) * R, cy + Math.sin(a) * R * SY, Z0), V(Math.cos(a) * R, cy + Math.sin(a) * R * SY, Z1), 0.12);
    }
    B.build(g);
    g.add(box(Wd + 2, 22, 1.2, brick, 0, 11, Z1 - 0.6));
    g.add(box(14, 12, 6, trim, 0, 22, Z1 - 2));
    g.add(box(15, 1, 7, trim, 0, 28.5, Z1 - 2));
    const cl = new THREE.Group();
    cl.position.set(0, 23, Z1 + 1.1);
    cl.add(put(mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.5, 40).rotateX(Math.PI / 2), paint("#f4efe2", 0.5), false, false), 0, 0, 0));
    cl.add(put(mesh(new THREE.TorusGeometry(3.25, 0.28, 8, 40), paint(DIO.gold, 0.35, {
        metal: 0.8
    }), false, false), 0, 0, 0.1));
    for(let i = 0; i < 12; i++){
        const a = i / 12 * TAU, mk = box(0.14, i % 3 ? 0.5 : 0.8, 0.1, paint("#222", 0.6), Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0.3);
        mk.rotation.z = -a;
        cl.add(mk);
    }
    const h1 = box(0.18, 2.2, 0.1, paint("#111", 0.6), 0, 1.0, 0.34), h2 = box(0.14, 1.5, 0.1, paint("#111", 0.6), 0.6, 0.3, 0.34);
    h2.rotation.z = -1.1;
    cl.add(h1, h2);
    g.add(cl);
    const nameBar = carvedWord("UNION", {
        w: 16,
        h: 2.4
    });
    nameBar.position.set(0, 17.2, Z1 + 0.05);
    g.add(nameBar);
    const ban = hangBanner([
        "FIRST LINE IN",
        "GETS IT ALL!"
    ], {
        w: 15,
        h: 5.6,
        colors: [
            "#1b2f6b",
            "#b3262c"
        ],
        bg: "#efe4cf",
        trim: "#c8312b"
    });
    ban.position.set(0, 12.6, Z1 + 2.2);
    g.add(ban);
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.45, 0.75), paint(DIO.gold, 0.28, {
        metal: 0.9
    }), 700);
    bars.castShadow = bars.receiveShadow = true;
    const M = new THREE.Matrix4();
    let n = 0;
    for(let lv = 0; lv < 10; lv++){
        const cols = 16 - lv * 1.4, rows = 9 - lv * 0.8;
        for(let j = 0; j < rows; j++)for(let i = 0; i < cols; i++){
            if (n >= 700) break;
            M.makeTranslation((i - (cols - 1) / 2) * 1.62, 0.25 + lv * 0.47, -45 + (j - (rows - 1) / 2) * 0.9 - lv * 0.2);
            bars.setMatrixAt(n++, M);
        }
    }
    bars.count = n;
    bars.frustumCulled = false;
    g.add(bars);
    const stage = paint("#c8312b", 0.6);
    g.add(box(14, 0.7, 7, stage, 0, 0.35, -34));
    g.add(box(14.4, 0.22, 7.4, paint(DIO.gold, 0.4, {
        metal: 0.7
    }), 0, 0.8, -34));
    for (const [x, z, s] of [
        [
            -5,
            -33,
            1.2
        ],
        [
            4.6,
            -36,
            1.0
        ],
        [
            -7.4,
            -30,
            0.9
        ],
        [
            8,
            -31,
            1.1
        ]
    ]){
        const mb = moneyBag({
            s
        });
        mb.position.set(x, 0.8, z);
        g.add(mb);
    }
    for (const [x, z] of [
        [
            -16,
            -12
        ],
        [
            15,
            -18
        ]
    ]){
        const nw = newspaper({});
        nw.position.set(x, 1.4, z);
        nw.rotation.y = x < 0 ? 0.5 : -0.5;
        g.add(nw);
    }
    rig.add({
        pos: [
            at[0],
            at[1] + 18,
            at[2] - 30
        ],
        color: "#fff0d8",
        intensity: 140,
        range: 60,
        per: {
            day: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            at[0],
            at[1] + 6,
            at[2] - 28
        ],
        color: "#ffd890",
        intensity: 40,
        range: 30,
        per: {
            day: {
                k: 1
            }
        }
    });
    void lightShaft;
    void stripes;
    return {
        tick: ()=>undefined
    };
}
export function shipDeckSet(root, rig, at = [
    0,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const ship = new THREE.Group();
    g.add(ship);
    const planks = pbr("planks", {
        tile: 2.2,
        tint: "#f0c890",
        keep: 0.9,
        normal: 1.1
    }), teal = pbr("plaster", {
        tile: 2,
        tint: "#2f8890",
        keep: 0.35,
        rough: 0.8
    }), red = pbr("plaster", {
        tile: 2,
        tint: "#b8352a",
        keep: 0.3
    });
    const woodD = pbr("planks", {
        tile: 1.6,
        tint: "#9a6a42",
        keep: 0.8
    }), iron = paint("#2a2d36", 0.5, {
        metal: 0.7
    }), brass = paint("#d8a840", 0.35, {
        metal: 0.9
    }), rope = paint("#c8ab72", 0.9);
    const W = 7, L = 24;
    ship.add(put(mesh(new THREE.BoxGeometry(W, 0.6, L), planks), 0, -0.3, -2));
    for (const s of [
        -1,
        1
    ]){
        ship.add(box(0.3, 1.3, L, teal, s * (W / 2 + 0.15), 0.65, -2));
        ship.add(box(0.12, 1.3, L, red, s * (W / 2 + 0.36), 0.65, -2));
        ship.add(box(0.7, 0.2, L, woodD, s * (W / 2 + 0.15), 1.4, -2));
        for(let z = -12; z <= 8; z += 4)ship.add(box(0.5, 1.5, 0.3, woodD, s * (W / 2 + 0.1), 0.75, z));
    }
    ship.add(box(W + 1.2, 1.4, 0.4, teal, 0, 0.7, 10.2));
    ship.add(box(W + 1.2, 0.2, 0.8, woodD, 0, 1.45, 10.2));
    ship.add(box(W, 3.2, 0.5, teal, 0, 1.6, -13.8));
    ship.add(box(W, 0.9, 7, planks, 0, 0.45, 6.4));
    ship.add(box(W, 0.12, 0.3, woodD, 0, 0.95, 2.95));
    const helm = new THREE.Group();
    helm.position.set(0, 1.9, 7.6);
    helm.add(put(mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.0, 12), woodD), 0, -0.45, 0));
    const wheel = new THREE.Group();
    wheel.add(mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 28), woodD));
    for(let i = 0; i < 8; i++){
        const sp = mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6), woodD);
        sp.rotation.z = i / 8 * Math.PI;
        wheel.add(sp);
        const k = mesh(new THREE.SphereGeometry(0.09, 8, 6), brass);
        k.position.set(Math.cos(i / 8 * TAU) * 1.0, Math.sin(i / 8 * TAU) * 1.0, 0);
        wheel.add(k);
    }
    wheel.position.set(0, 0.45, 0);
    wheel.rotation.x = 0;
    helm.add(wheel);
    helm.rotation.y = 0;
    ship.add(helm);
    ship.add(put(mesh(new THREE.CylinderGeometry(0.34, 0.5, 30, 14), woodD), 0, 15, -3));
    ship.add(put(mesh(new THREE.CylinderGeometry(0.16, 0.2, 13, 8).rotateZ(Math.PI / 2), woodD), 0, 17, -2.4));
    ship.add(put(mesh(new THREE.CylinderGeometry(0.18, 0.24, 12, 8).rotateZ(Math.PI / 2), woodD), 0, 8.4, -2.4));
    const st = stripes("#f4efe6", "#c8312b", 8).clone();
    const sailM = new THREE.MeshStandardMaterial({
        map: st,
        roughness: 0.95,
        side: THREE.DoubleSide
    });
    const sail = mesh(new THREE.PlaneGeometry(11, 8.2, 16, 8), sailM);
    const sp = sail.geometry.attributes.position;
    for(let i = 0; i < sp.count; i++)sp.setZ(i, Math.cos(sp.getX(i) / 11 * Math.PI) * 0.9 + 0.2);
    sail.geometry.computeVertexNormals();
    sail.position.set(0, 12.7, -2.2);
    ship.add(sail);
    const B = new Batch();
    for (const s of [
        -1,
        1
    ])for (const [z, y] of [
        [
            -8,
            12
        ],
        [
            -4,
            14
        ],
        [
            0.5,
            12
        ],
        [
            4,
            9
        ],
        [
            7,
            6
        ]
    ])bar(B, rope, V(0, y + 8, -3), V(s * (W / 2 + 0.1), 1.45, z), 0.05);
    bar(B, rope, V(0, 29, -3), V(0, 3, -13.7), 0.06);
    bar(B, rope, V(0, 29, -3), V(0, 1.5, 10.1), 0.06);
    B.build(ship);
    const cn = new THREE.Group();
    cn.position.set(-2.4, 0, -4);
    cn.rotation.y = Math.PI / 2 - 0.2;
    cn.add(put(mesh(new THREE.CylinderGeometry(0.32, 0.4, 2.3, 16).rotateZ(Math.PI / 2), iron), 0, 0.9, 0));
    cn.add(box(2.0, 0.4, 0.9, woodD, 0, 0.45, 0));
    for (const x of [
        -0.7,
        0.7
    ])cn.add(put(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 14).rotateX(Math.PI / 2), woodD), x, 0.34, 0.5));
    ship.add(cn);
    const barrel = (x, z, s = 1)=>{
        const b = new THREE.Group();
        b.add(mesh(new THREE.CylinderGeometry(0.5 * s, 0.5 * s, 1.1 * s, 16), woodD));
        for (const y of [
            -0.4,
            0.4
        ])b.add(put(mesh(new THREE.TorusGeometry(0.51 * s, 0.03, 6, 20).rotateX(Math.PI / 2), iron), 0, y * s, 0));
        b.position.set(x, 0.55 * s, z);
        ship.add(b);
    };
    barrel(2.6, -1, 1);
    barrel(2.9, 0.1, 0.9);
    barrel(2.5, 1.1, 1);
    barrel(-2.7, 4.6, 0.9);
    for (const [x, z] of [
        [
            2.4,
            -7
        ],
        [
            -2.6,
            -9
        ]
    ]){
        const c = mesh(new THREE.TorusGeometry(0.5, 0.18, 8, 22).rotateX(Math.PI / 2), rope);
        c.position.set(x, 0.2, z);
        ship.add(c);
        const c2 = c.clone();
        c2.position.y = 0.45;
        c2.scale.setScalar(0.8);
        ship.add(c2);
    }
    ship.add(box(1.0, 0.9, 1.0, woodD, 2.5, 0.45, -10));
    ship.add(box(0.9, 0.7, 0.9, woodD, 2.6, 1.25, -10.1));
    const tin = tinCan("STORM OIL", 1.2);
    tin.position.set(2.2, 0.0, 3.2);
    ship.add(tin);
    const sea = seaSurface({
        size: 900,
        cells: 190,
        amp: 2.0
    });
    sea.mesh.position.y = -3.4;
    g.add(sea.mesh);
    const foam = foamLayer(sea, {
        amp: 2.0,
        tile: 16,
        strength: 1.2
    });
    foam.mesh.position.y = -3.35;
    g.add(foam.mesh);
    const rn = rain(1600, [
        50,
        40,
        50
    ]);
    g.add(rn.mesh);
    const sheet = rainSheet({
        opacity: 0.55
    });
    g.add(sheet.group);
    const lan = new THREE.Group();
    lan.position.set(-3.1, 2.6, 8.4);
    lan.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 10), new THREE.MeshStandardMaterial({
        color: "#ffd890",
        emissive: "#ffb040",
        emissiveIntensity: 2.4
    }), false, false));
    ship.add(lan);
    rig.add({
        pos: [
            at[0] - 3.1,
            at[1] + 2.6,
            at[2] + 8.4
        ],
        color: "#ffb458",
        intensity: 36,
        range: 16,
        flicker: 0.3,
        halo: {
            size: 2.6
        },
        per: {
            night: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            at[0] + 2,
            at[1] + 7,
            at[2] - 2
        ],
        color: "#9ab8ff",
        intensity: 70,
        range: 40,
        per: {
            night: {
                k: 1
            }
        }
    });
    return {
        tick: (t, cam)=>{
            if (Math.hypot(cam.x - at[0], cam.z - at[2]) < 400) {
                sea.tick(t * 1.1);
                foam.tick(t);
            }
            ship.rotation.z = 0.055 * Math.sin(t * 0.9);
            ship.rotation.x = 0.03 * Math.sin(t * 1.25 + 1);
            ship.position.y = 0.25 * Math.sin(t * 1.1);
            wheel.rotation.z = Math.sin(t * 0.7) * 0.6;
            const c = new THREE.Vector3(cam.x - at[0], cam.y, cam.z - at[2]), near = Math.hypot(c.x, c.z) < 400;
            rn.mesh.visible = near;
            foam.mesh.visible = near;
            sea.mesh.visible = near;
            sheet.group.visible = false;
            if (near) rn.tick(t, c);
        }
    };
}
export function galleySet(root, rig, at = [
    0,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const wall = pbr("planks", {
        tile: 1.4,
        tint: "#f0c88e",
        keep: 0.9,
        normal: 1.0
    }), floor = pbr("planks", {
        tile: 1.8,
        tint: "#c89460",
        keep: 0.8
    }), ceil = pbr("planks", {
        tile: 1.6,
        tint: "#b88a58",
        keep: 0.7
    });
    const cab = pbr("planks", {
        tile: 1.0,
        tint: "#d09a62",
        keep: 0.9
    }), top = pbr("plaster", {
        tile: 1.2,
        tint: "#f1e4c8",
        keep: 0.5,
        rough: 0.7
    });
    const copper = paint("#d9703a", 0.32, {
        metal: 0.95
    }), brass = paint("#d8a840", 0.35, {
        metal: 0.9
    }), green = paint("#2a6a52", 0.7);
    const W = 7, D = 6, H = 3.4;
    g.add(box(W, 0.2, D, floor, 0, -0.1, 0));
    g.add(box(W, 0.2, D, ceil, 0, H + 0.1, 0));
    g.add(box(W, H, 0.2, wall, 0, H / 2, -D / 2 - 0.1));
    for (const s of [
        -1,
        1
    ])g.add(box(0.2, H, D, wall, s * (W / 2 + 0.1), H / 2, 0));
    g.add(box(W, H, 0.2, wall, 0, H / 2, D / 2 + 0.1));
    for(let x = -3; x <= 3; x += 1.5)g.add(box(0.14, 0.2, D, pbr("planks", {
        tile: 1,
        tint: "#7a4e2c",
        keep: 0.8
    }), x, H - 0.1, 0));
    g.add(box(W, 0.5, 0.25, green, 0, 1.0, -D / 2 + 0.05));
    g.add(box(W, 0.12, 0.3, brass, 0, 1.3, -D / 2 + 0.1));
    const ph = new THREE.Group();
    ph.position.set(-1.6, 2.1, -D / 2 + 0.02);
    ph.add(mesh(new THREE.TorusGeometry(0.62, 0.1, 10, 32), brass, false, false));
    ph.add(put(mesh(new THREE.CircleGeometry(0.56, 32), new THREE.MeshStandardMaterial({
        color: "#2a4aa0",
        emissive: "#2a54c0",
        emissiveIntensity: 1.1,
        roughness: 0.1
    }), false, false), 0, 0, 0.01));
    for(let i = 0; i < 8; i++){
        const a = i / 8 * TAU;
        ph.add(put(mesh(new THREE.SphereGeometry(0.05, 6, 6), brass, false, false), Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0.02));
    }
    g.add(ph);
    g.add(box(4.4, 0.95, 1.2, cab, 0.4, 0.475, -D / 2 + 0.8));
    g.add(box(4.6, 0.1, 1.35, top, 0.4, 1.0, -D / 2 + 0.8));
    for(let i = 0; i < 4; i++){
        g.add(box(0.95, 0.7, 0.04, pbr("planks", {
            tile: 0.8,
            tint: "#e0aa70",
            keep: 0.9
        }), -1.4 + i * 1.1, 0.5, -D / 2 + 1.42));
        g.add(box(0.1, 0.1, 0.06, brass, -1.4 + i * 1.1 + 0.3, 0.6, -D / 2 + 1.46));
    }
    const stove = box(1.2, 0.95, 1.1, paint("#2a2d36", 0.5, {
        metal: 0.6
    }), 2.2, 0.475, -D / 2 + 0.8);
    g.add(stove);
    const pot = new THREE.Group();
    pot.position.set(2.2, 1.0, -D / 2 + 0.8);
    pot.add(put(mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.5, 22), copper), 0, 0.25, 0));
    pot.add(put(mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 24).rotateX(Math.PI / 2), copper), 0, 0.5, 0));
    pot.add(put(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), woodDark()), 0.36, 0.75, 0.1));
    g.add(pot);
    const bowl = mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.12, 18), paint("#f4efe2", 0.5));
    bowl.position.set(-0.6, 1.11, -D / 2 + 0.9);
    g.add(bowl);
    const oil = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18), new THREE.MeshStandardMaterial({
        color: "#f0c030",
        emissive: "#a07010",
        emissiveIntensity: 0.4,
        roughness: 0.1
    }));
    oil.position.set(-0.6, 1.15, -D / 2 + 0.9);
    g.add(oil);
    const tin = tinCan("STORM OIL", 1.5);
    tin.position.set(0.7, 1.05, -D / 2 + 0.6);
    g.add(tin);
    g.add(box(2.6, 0.08, 0.4, cab, 1.0, 2.3, -D / 2 + 0.3));
    for(let i = 0; i < 5; i++)g.add(put(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 10), i % 2 ? green : paint("#c8a060", 0.6)), 0.1 + i * 0.5, 2.48, -D / 2 + 0.3));
    for(let i = 0; i < 3; i++){
        const p = new THREE.Group();
        p.position.set(2.4 + i * 0.35, 2.6, -D / 2 + 0.22);
        p.add(put(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 5), iron0()), 0, 0.2, 0));
        p.add(put(mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.05, 14).rotateX(Math.PI / 2), copper), 0, -0.02, 0));
        g.add(p);
    }
    const lan = new THREE.Group();
    lan.position.set(0.3, 2.7, 0.2);
    lan.add(put(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 4), iron0()), 0, 0.5, 0));
    lan.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.4, 10), new THREE.MeshStandardMaterial({
        color: "#ffe0a0",
        emissive: "#ffb040",
        emissiveIntensity: 2.6
    }), false, false));
    lan.add(put(mesh(new THREE.ConeGeometry(0.22, 0.16, 10), brass, false, false), 0, 0.28, 0));
    g.add(lan);
    rig.add({
        pos: [
            at[0] + 0.3,
            at[1] + 2.6,
            at[2] + 0.2
        ],
        color: "#ffb866",
        intensity: 46,
        range: 11,
        flicker: 0.2,
        halo: {
            size: 1.4
        },
        per: {
            indoor: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            at[0] - 1.6,
            at[1] + 2.1,
            at[2] - 2.2
        ],
        color: "#6a90ff",
        intensity: 10,
        range: 6,
        per: {
            indoor: {
                k: 1
            }
        }
    });
    return {
        tick: (t)=>{
            lan.rotation.z = Math.sin(t * 0.9) * 0.05;
            lan.rotation.x = Math.sin(t * 1.3) * 0.03;
        }
    };
}
function woodDark() {
    return paint("#5a3a24", 0.85);
}
function iron0() {
    return paint("#2a2d36", 0.5, {
        metal: 0.7
    });
}
