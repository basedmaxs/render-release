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
import { paint, roundTree } from "./diorama.js";
import { rng } from "./paint.js";
import { seaSurface } from "./detail.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const loadKit = async ()=>({});
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const ease = (u)=>u * u * (3 - 2 * u);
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
const shadowed = (m)=>{
    m.castShadow = m.receiveShadow = true;
    return m;
};
const put = (g, o, x, y, z, ry = 0)=>{
    o.position.set(x, y, z);
    o.rotation.y = ry;
    g.add(o);
    return o;
};
const bx = (w, h, d, m)=>shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
const cyl = (r0, r1, h, m, seg = 10)=>shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m));
const M = {
    bark: ()=>paint("#6e4a2e", 0.95),
    cut: ()=>paint("#dcb98a", 0.9),
    rope: ()=>paint("#cdb98c", 0.95),
    stone: ()=>paint("#9a9084", 0.95),
    post: ()=>paint("#5b4128", 0.95),
    dark: ()=>paint("#2a211b", 0.95),
    leaf: ()=>paint("#3f8a3a", 0.9)
};
function log(len, r, bark) {
    const g = new THREE.CylinderGeometry(r, r * 1.04, len, 14).rotateZ(Math.PI / 2);
    return shadowed(new THREE.Mesh(g, [
        bark ?? M.bark(),
        M.cut(),
        M.cut()
    ]));
}
function stoneOn(r) {
    const g = new THREE.Group();
    const s = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(r * 1.05, 0), M.stone()));
    s.scale.set(1, 0.8, 1);
    s.position.y = r * 1.1;
    g.add(s);
    return g;
}
function logStack(g, x, z, rows, len, r, ry = 0) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = ry;
    g.add(grp);
    for(let row = 0; row < rows; row++){
        const n = rows - row;
        for(let i = 0; i < n; i++)put(grp, log(len + (row + i) % 3 * 0.12, r), 0, r + row * r * 1.75, (i - (n - 1) / 2) * r * 2.06);
    }
}
function bamboo(seed, h = 6.5) {
    const g = new THREE.Group(), r = rng(seed), stem = paint("#9db84a", 0.8), leaf = M.leaf();
    for(let i = 0; i < 8; i++){
        const hh = h * (0.75 + r() * 0.4), s = cyl(0.035, 0.05, hh, stem, 6);
        const a = r() * 6.28, d = r() * 0.5;
        s.position.set(Math.sin(a) * d, hh / 2, Math.cos(a) * d);
        s.rotation.set((r() - 0.5) * 0.18, 0, (r() - 0.5) * 0.18);
        g.add(s);
        for(let k = 0; k < 3; k++){
            const b = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.5 + r() * 0.35, 8, 6), leaf));
            b.scale.set(1.3, 0.55, 1);
            b.position.set(s.position.x + (r() - 0.5) * 0.7, hh * (0.62 + k * 0.17), s.position.z + (r() - 0.5) * 0.7);
            g.add(b);
        }
    }
    return g;
}
function palm(seed, h = 6) {
    const g = new THREE.Group(), r = rng(seed), trunk = paint("#8a6a44", 0.95), leaf = paint("#3f8a3a", 0.85);
    const t = cyl(0.12, 0.2, h, trunk, 8);
    t.position.y = h / 2;
    t.rotation.z = (r() - 0.5) * 0.2;
    g.add(t);
    for(let i = 0; i < 7; i++){
        const l = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.6, 4), leaf));
        const a = i / 7 * 6.28;
        l.position.set(Math.sin(a) * 1.1 + t.rotation.z * -h * 0.5, h - 0.1, Math.cos(a) * 1.1);
        l.rotation.set(Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25);
        l.scale.set(1, 1, 0.35);
        g.add(l);
    }
    return g;
}
function perahu(o = {}) {
    const L = o.len ?? 4.6, g = new THREE.Group();
    if (o.name) g.name = o.name;
    const hullMat = pbr("planks", {
        tile: 2,
        tint: o.tint ?? (o.old ? "#8d8a82" : "#d7a566"),
        normal: o.old ? 1.3 : 0.8
    });
    hullMat.side = THREE.DoubleSide;
    const hull = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hullMat));
    hull.scale.set(L / 2, 0.62, 0.56);
    hull.position.y = 0.5;
    g.add(hull);
    const rimMat = paint(o.old ? "#6c675e" : "#a8743d", 0.9);
    const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48), rimMat));
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(L / 2, 0.56, 1);
    rim.position.y = 0.5;
    g.add(rim);
    for (const sx of [
        -1,
        1
    ]){
        const stem = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 6), rimMat));
        stem.position.set(sx * (L / 2 + 0.05), 0.72, 0);
        stem.rotation.z = -sx * 0.9;
        g.add(stem);
    }
    for (const x of [
        -L * 0.28,
        0,
        L * 0.28
    ])put(g, bx(0.12, 0.06, 1.0, rimMat), x, 0.5, 0);
    const bam = paint(o.old ? "#a99a6a" : "#d9c27a", 0.8);
    for (const x of [
        -L * 0.22,
        L * 0.22
    ]){
        const b = cyl(0.04, 0.04, 2.1, bam, 6);
        b.rotation.x = Math.PI / 2;
        put(g, b, x, 0.55, 1.4);
    }
    const fl = cyl(0.1, 0.1, L * 0.8, bam, 8);
    fl.rotation.z = Math.PI / 2;
    put(g, fl, 0, 0.2, 2.4);
    if (o.old) {
        const r = rng(5), hole = paint("#1c1713", 1);
        for(let i = 0; i < 16; i++){
            const x = (r() - 0.5) * L * 0.8, u = x / (L / 2), zz = 0.56 * Math.sqrt(Math.max(0.05, 1 - u * u)) * (r() > 0.5 ? 1 : -1) * (0.55 + r() * 0.4), yy = 0.5 - 0.62 * Math.sqrt(Math.max(0, 1 - u * u - (zz / 0.56) ** 2));
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.04, 6, 5), hole);
            h.scale.set(1, 1, 0.5);
            h.position.set(x, Math.max(0.12, yy + 0.04), zz);
            g.add(h);
        }
    }
    return g;
}
function beetle(name, s = 1) {
    const g = new THREE.Group();
    g.name = name;
    const dark = paint("#6b3418", 0.5), sheen = paint("#a2562a", 0.4);
    const body = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), dark));
    body.scale.set(1.5, 0.8, 1);
    g.add(body);
    const wing = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), sheen));
    wing.scale.set(1.35, 0.55, 0.95);
    wing.position.set(-0.02, 0.05, 0);
    g.add(wing);
    const head = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), dark));
    head.position.set(0.2, 0, 0);
    g.add(head);
    for (const sz of [
        -1,
        1
    ]){
        for(let i = 0; i < 3; i++){
            const leg = cyl(0.008, 0.008, 0.16, dark, 4);
            leg.rotation.x = sz * 1.0;
            leg.rotation.z = (i - 1) * 0.5;
            leg.position.set((i - 1) * 0.1, -0.05, sz * 0.12);
            g.add(leg);
        }
    }
    g.scale.setScalar(s);
    return g;
}
function river(g, y, color, cx = 0, cz = -100, w = 400, d = 200) {
    const m = makeWater(color), mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m);
    mesh.position.set(cx, y, cz);
    mesh.receiveShadow = true;
    g.add(mesh);
    return m;
}
function land(g, mat, z0, z1, w = 300) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 2, z1 - z0), mat);
    b.position.set(0, -1, (z0 + z1) / 2);
    b.receiveShadow = true;
    g.add(b);
    return b;
}
function hills(g, seed, color, near = 120) {
    const r = rng(seed), m = paint(color, 1);
    for(let i = 0; i < 18; i++){
        const a = i / 18 * Math.PI * 2 + r() * 0.2, d = near + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d);
        g.add(c);
    }
}
const grp = (root, at)=>{
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    return g;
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
    constructor(_kit){
        const R = this.root;
        this.places = new Places(R, [
            {
                name: "bank",
                at: S(0),
                build: (root, _rig, at)=>this.bank(root, at)
            },
            {
                name: "yard",
                at: S(1),
                build: (root, _rig, at)=>this.yard(root, at)
            },
            {
                name: "jetty",
                at: S(2),
                build: (root, _rig, at)=>this.jetty(root, at)
            },
            {
                name: "village",
                at: S(3),
                build: (root, _rig, at)=>this.village(root, at)
            },
            {
                name: "riverbed",
                at: S(4),
                build: (root, rig, at)=>this.riverbed(root, rig, at)
            },
            {
                name: "boatyard",
                at: S(5),
                build: (root, _rig, at)=>this.boatyard(root, at)
            },
            {
                name: "sea",
                at: S(6),
                build: (root, _rig, at)=>this.sea(root, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
    }
    bank(root, at) {
        const g = grp(root, at);
        land(g, pbr("grass", {
            tile: 4,
            tint: "#bcd08a",
            normal: 0.8
        }), -3, 80);
        const path = new THREE.Mesh(new THREE.PlaneGeometry(70, 2.6).rotateX(-Math.PI / 2), pbr("dirt", {
            tile: 3,
            tint: "#c9ad82",
            normal: 1.0
        }));
        path.position.set(0, 0.02, 1.6);
        path.receiveShadow = true;
        g.add(path);
        const w = river(g, -0.7, "#6a6040");
        const far = new THREE.Mesh(new THREE.BoxGeometry(300, 2, 30), pbr("grass", {
            tile: 5,
            tint: "#9fbe72"
        }));
        far.position.set(0, -0.2, -62);
        g.add(far);
        put(g, bamboo(3), -6.5, 0, -1.2);
        put(g, bamboo(8, 5.5), -8.6, 0, 1.0);
        put(g, bamboo(13, 6), 7.8, 0, -1.8);
        put(g, roundTree(4, 6.5, "#4f8f3a"), 11, 0, 2.5);
        put(g, roundTree(9, 5.5, "#5a9a3c"), -13, 0, 3);
        put(g, roundTree(21, 7, "#477f35"), 3.5, 0, -58);
        put(g, roundTree(22, 6, "#4f8f3a"), -9, 0, -60);
        put(g, perahu({
            len: 3.8,
            tint: "#c99a5a"
        }), -9.5, -0.65, -5.2, 0.35);
        hills(g, 11, "#5b7f52");
        return {
            tick: (t)=>w.tick(t)
        };
    }
    yard(root, at) {
        const g = grp(root, at);
        land(g, pbr("dirt", {
            tile: 4,
            tint: "#c8ad86",
            normal: 1.0
        }), -14, 40);
        logStack(g, 3.9, -3.0, 4, 4.2, 0.26);
        logStack(g, 7.2, -3.4, 3, 4.0, 0.25, 0.1);
        logStack(g, 4.6, -6.6, 5, 4.4, 0.27, -0.06);
        for(let i = 0; i < 6; i++)put(g, log(3.8, 0.24), -4.8 + i % 2 * 0.2, 0.24 + Math.floor(i / 2) * 0.46, -3.4 + i % 2 * 0.5 - Math.floor(i / 2) * 0.1);
        const post = M.post(), roof = pbr("metal_plate", {
            tile: 2,
            tint: "#9aa0a6"
        });
        for (const [x, z] of [
            [
                -8,
                -5
            ],
            [
                -3.2,
                -5
            ],
            [
                -8,
                -9
            ],
            [
                -3.2,
                -9
            ]
        ])put(g, cyl(0.1, 0.1, 2.9, post, 8), x, 1.45, z);
        const r = bx(6.2, 0.1, 5.2, roof);
        r.rotation.x = 0.12;
        put(g, r, -5.6, 3.0, -7);
        put(g, bx(2.4, 0.1, 1.0, pbr("planks", {
            tile: 1,
            tint: "#caa374"
        })), -5.8, 0.9, -7.6);
        const fence = pbr("planks", {
            tile: 1.2,
            tint: "#b88f5e"
        });
        for(let i = -10; i <= 10; i++)put(g, bx(0.2, 1.5, 0.08, fence), i * 1.1, 0.75, -11.5);
        put(g, bx(24, 0.1, 0.08, fence), 0, 1.2, -11.5);
        put(g, roundTree(31, 7, "#4f8f3a"), -12, 0, -14);
        put(g, roundTree(32, 6, "#5a9a3c"), 12, 0, -15);
        put(g, palm(5, 7), 9, 0, -9);
        put(g, palm(6, 6), -11, 0, -8);
        hills(g, 17, "#6a8a58");
    }
    jetty(root, at) {
        const g = grp(root, at);
        land(g, pbr("grass", {
            tile: 4,
            tint: "#bcd08a",
            normal: 0.8
        }), 3, 80);
        const w = river(g, -0.7, "#6b5a38", 0, -110, 400, 226);
        const deck = pbr("planks", {
            tile: 1.5,
            tint: "#c9a374"
        });
        put(g, bx(2.8, 0.16, 16, deck), 0, -0.08, -5);
        for(let i = 0; i < 7; i++)for (const sx of [
            -1.3,
            1.3
        ])put(g, cyl(0.09, 0.09, 1.9, M.post(), 8), sx, -0.55, 2.6 - i * 2.4);
        for(let i = 0; i < 6; i++)put(g, bx(2.8, 0.05, 0.05, M.dark()), 0, 0.01, 2.0 - i * 2.4);
        const sink = [];
        for(let i = 0; i < 6; i++){
            const lg = new THREE.Group(), z = -1.6 - 1.25 * i;
            lg.add(log(3.6, 0.27));
            const st = stoneOn(0.27);
            lg.add(st);
            lg.position.set(2.5, -0.58, z);
            lg.rotation.y = 0.05 * (i % 3 - 1);
            g.add(lg);
            sink.push({
                m: lg,
                i,
                z
            });
        }
        put(g, bamboo(41), -6.5, 0, 5.5);
        put(g, bamboo(42, 5), 8.5, 0, 6.5);
        put(g, roundTree(43, 6.5, "#4f8f3a"), 12, 0, 8);
        put(g, roundTree(44, 6, "#5a9a3c"), -13, 0, 9);
        const far = new THREE.Mesh(new THREE.BoxGeometry(300, 2, 30), pbr("grass", {
            tile: 5,
            tint: "#9fbe72"
        }));
        far.position.set(0, -0.2, -75);
        g.add(far);
        put(g, roundTree(45, 6.5, "#477f35"), 6, 0, -72);
        put(g, roundTree(46, 7, "#4f8f3a"), -10, 0, -74);
        hills(g, 19, "#5b7f52", 140);
        return {
            tick: (t)=>{
                w.tick(t);
                const f = t * FPS;
                for (const s of sink){
                    const u = ease(clamp01((f - (352 + 17 * s.i)) / 48));
                    s.m.position.y = -0.58 - 2.9 * u;
                    s.m.rotation.z = 0.35 * u * (s.i % 2 ? 1 : -1);
                    s.m.position.x = 2.5 + 0.25 * u;
                }
            }
        };
    }
    village(root, at) {
        const g = grp(root, at);
        land(g, pbr("sand", {
            tile: 4,
            tint: "#e3d3ad",
            normal: 0.8
        }), -24, 60);
        const w = river(g, -0.9, "#4a8a96", 0, -74, 400, 100);
        const wall = pbr("plaster", {
            tile: 2,
            tint: "#e8dcc4"
        }), roofM = pbr("roof_tiles", {
            tile: 2,
            tint: "#b0553a"
        });
        for (const [x, z, s] of [
            [
                -9,
                -12,
                1
            ],
            [
                1.5,
                -14,
                1.2
            ],
            [
                12,
                -12,
                1
            ]
        ]){
            const h = new THREE.Group();
            h.add(bx(5 * s, 2.6, 4 * s, wall));
            const rf = bx(5.8 * s, 0.18, 4.8 * s, roofM);
            rf.position.y = 1.9 * s + 0.5;
            rf.rotation.z = 0.0;
            h.add(rf);
            const ridge = bx(5.8 * s, 0.9, 0.16, roofM);
            ridge.position.set(0, 2.5 * s + 0.3, 0);
            h.add(ridge);
            const rf2 = bx(5.8 * s, 0.14, 2.7 * s, roofM);
            rf2.position.set(0, 2.2 * s + 0.2, 1.1 * s);
            rf2.rotation.x = -0.55;
            h.add(rf2);
            const rf3 = bx(5.8 * s, 0.14, 2.7 * s, roofM);
            rf3.position.set(0, 2.2 * s + 0.2, -1.1 * s);
            rf3.rotation.x = 0.55;
            h.add(rf3);
            h.children[0].position.y = 1.3;
            put(g, h, x, 0, z);
        }
        const old = perahu({
            len: 4.6,
            old: true,
            name: "oldboat"
        });
        put(g, old, 4.6, 0.25, -1.8, Math.PI + 0.04);
        for (const x of [
            3.0,
            6.2
        ])put(g, bx(0.2, 0.3, 1.1, M.post()), x, 0.13, -1.8);
        const dust = paint("#d9bd8e", 1);
        for(let i = 0; i < 9; i++){
            const d = new THREE.Mesh(new THREE.ConeGeometry(0.14 + i % 3 * 0.04, 0.12, 8), dust);
            d.position.set(3.4 + i * 0.4, 0.06, -0.9 - i % 2 * 0.25);
            g.add(d);
        }
        put(g, palm(7, 7), -6, 0, -4);
        put(g, palm(8, 6.4), 9.5, 0, -6);
        put(g, palm(9, 7.4), -13, 0, -9);
        put(g, palm(10, 6), 15, 0, -3);
        put(g, bx(0.1, 1.4, 0.1, M.post()), -3.8, 0.7, 4.4);
        put(g, bx(0.1, 1.4, 0.1, M.post()), 0.4, 0.7, 4.4);
        put(g, bx(4.4, 0.04, 0.04, M.rope()), -1.7, 1.3, 4.4);
        hills(g, 23, "#58765a", 135);
        return {
            tick: (t)=>w.tick(t)
        };
    }
    riverbed(root, _rig, at) {
        const g = grp(root, at);
        const mud = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), pbr("dirt", {
            tile: 5,
            tint: "#7a6648",
            normal: 1.4
        }));
        mud.receiveShadow = true;
        g.add(mud);
        const r = rng(77), mm = paint("#6b5a40", 1);
        for(let i = 0; i < 26; i++){
            const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), mm);
            const s = 0.4 + r() * 1.4;
            m.scale.set(s * 1.8, s * 0.22, s * 1.2);
            m.position.set((r() - 0.5) * 30, 0, (r() - 0.5) * 24 - 2);
            g.add(m);
        }
        const main = new THREE.Group();
        main.name = "logs";
        const specs = [
            [
                0,
                0.3,
                0,
                3.6,
                0.3
            ],
            [
                0.5,
                0.3,
                -1.05,
                3.3,
                0.28
            ],
            [
                -0.5,
                0.3,
                1.1,
                3.4,
                0.29
            ],
            [
                0.1,
                0.84,
                -0.5,
                3.0,
                0.26
            ]
        ];
        for (const [x, y, z, len, rr] of specs){
            const lg = new THREE.Group();
            lg.add(log(len, rr));
            lg.add(stoneOn(rr * 0.9));
            lg.position.set(x, y, z);
            lg.rotation.y = z * 0.06;
            main.add(lg);
        }
        g.add(main);
        const pore = paint("#3a2616", 1);
        for(let i = 0; i < 46; i++){
            const p = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), pore);
            const a = (r() - 0.3) * 2.0, x = (r() - 0.5) * 3.2;
            p.position.set(x, 0.3 + Math.cos(a) * 0.3, Math.sin(a) * 0.3);
            g.add(p);
        }
        const plank = bx(2.3, 0.14, 0.5, pbr("planks", {
            tile: 1,
            tint: "#8a8478"
        }));
        put(g, plank, 3.5, 0.1, 1.0, 0.25);
        const fung = paint("#e7e2cf", 0.9);
        for(let i = 0; i < 6; i++){
            const f = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.07 + i % 3 * 0.03, 8, 6), fung));
            f.scale.set(1, 0.6, 1);
            f.position.set(3.5 + (i - 2.5) * 0.3, 0.2, 1.0 + (i % 2 ? 0.12 : -0.1));
            g.add(f);
        }
        const bt = beetle("beetle", 1.4);
        bt.position.set(3.55, 0.27, 1.12);
        bt.rotation.y = -0.4;
        g.add(bt);
        for(let i = 0; i < 7; i++){
            const lg = log(3.2, 0.26);
            lg.position.set(-10 + i % 4 * 7 + r() * 2, 0.26, -7 - Math.floor(i / 4) * 6 + r() * 2);
            lg.rotation.y = r() * 3;
            g.add(lg);
        }
        const weed = paint("#3f9a52", 0.9), weedB = paint("#2f7a46", 0.9);
        for(let i = 0; i < 70; i++){
            const h = 0.5 + r() * 1.1, w = cyl(0.008, 0.03, h, i % 2 ? weed : weedB, 5);
            w.position.set((r() - 0.5) * 18, h / 2, (r() - 0.5) * 12 - 1);
            w.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4);
            if (Math.abs(w.position.x) < 6.5 && w.position.z > -3 && w.position.z < 9 || Math.abs(w.position.x) < 2.2 && Math.abs(w.position.z) < 1.8) continue;
            g.add(w);
        }
        const surf = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({
            color: "#b6e8d0",
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide,
            depthWrite: false
        }));
        surf.position.y = 4.6;
        g.add(surf);
        const beam = new THREE.MeshBasicMaterial({
            color: "#e6ffe8",
            transparent: true,
            opacity: 0.07,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        for(let i = 0; i < 7; i++){
            const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 9), beam);
            b.position.set(-9 + i * 3 + i % 2, 2.2, -4 + i % 3 * 3);
            b.rotation.set(0, 0.5 + i, 0.22);
            g.add(b);
        }
        const N = 44, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({
            color: "#eafff4",
            transparent: true,
            opacity: 0.65,
            depthWrite: false
        }), N);
        bub.frustumCulled = false;
        g.add(bub);
        const seeds = Array.from({
            length: N
        }, ()=>({
                x: (r() - 0.5) * 9,
                z: (r() - 0.5) * 7,
                p: r() * 10,
                s: 0.2 + r() * 0.35
            }));
        const dm = new THREE.Object3D();
        return {
            tick: (t)=>{
                for(let i = 0; i < N; i++){
                    const s = seeds[i], y = (t * s.s + s.p) % 4.4;
                    dm.position.set(s.x + Math.sin(t + s.p) * 0.12, y, s.z);
                    dm.scale.setScalar(0.7 + y / 4.4 * 0.5);
                    dm.updateMatrix();
                    bub.setMatrixAt(i, dm.matrix);
                }
                bub.instanceMatrix.needsUpdate = true;
                bt.position.x = 3.55 + Math.sin(t * 0.9) * 0.28;
                bt.rotation.y = -0.4 + Math.sin(t * 0.9 + 1.2) * 0.25;
                bt.position.y = 0.27 + Math.abs(Math.sin(t * 6)) * 0.015;
            }
        };
    }
    boatyard(root, at) {
        const g = grp(root, at);
        land(g, pbr("sand", {
            tile: 4,
            tint: "#dac8a0",
            normal: 0.9
        }), -12, 40);
        const w = river(g, -0.8, "#4f8c98", 0, -62, 400, 100);
        const rackM = M.post();
        for (const x of [
            -5.4,
            -2.2
        ])for (const z of [
            -3.6,
            -4.8
        ]){
            const p = cyl(0.07, 0.07, 1.9, rackM, 6);
            p.position.set(x, 0.9, z);
            p.rotation.z = 0.0;
            g.add(p);
        }
        for(let i = 0; i < 5; i++)put(g, log(3.4, 0.17), -3.8, 0.4 + i * 0.01 + i % 2 * 0.0, -3.6 - i % 5 * 0.28 + 0.0).rotation.y = 0;
        for(let i = 0; i < 4; i++){
            const l = log(3.4, 0.18);
            l.position.set(-3.8, 1.2 + i % 2 * 0.02, -3.7 - i * 0.3);
            g.add(l);
        }
        const hull = perahu({
            len: 5.2,
            tint: "#e2b676",
            name: "hull"
        });
        put(g, hull, 0.4, 0.55, -1.8, Math.PI);
        for (const x of [
            -1.4,
            2.0
        ])put(g, bx(0.25, 0.5, 1.4, M.post()), x, 0.25, -1.8);
        for(let i = 0; i < 5; i++)put(g, bx(2.6, 0.06, 0.32, pbr("planks", {
            tile: 1,
            tint: "#d9b47e"
        })), 5.6, 0.1 + i * 0.07, -3 + i % 2 * 0.06, 0.05 * i);
        const tr = pbr("planks", {
            tile: 1,
            tint: "#8a8478"
        });
        put(g, bx(1.7, 0.1, 0.34, tr), 2.2, 0.62, 0.2);
        for (const x of [
            1.5,
            2.9
        ])put(g, bx(0.1, 0.62, 0.34, M.post()), x, 0.31, 0.2);
        const bt = beetle("beetle2", 1.3);
        bt.position.set(1.8, 0.73, 0.2);
        g.add(bt);
        put(g, palm(11, 6.5), -8.5, 0, -6);
        put(g, palm(12, 7), 9.5, 0, -7);
        put(g, roundTree(51, 6, "#4f8f3a"), 14, 0, -4);
        const shed = bx(5, 0.1, 3.2, pbr("metal_plate", {
            tile: 2,
            tint: "#9aa0a6"
        }));
        shed.rotation.x = 0.1;
        put(g, shed, 7.6, 2.6, -2.6);
        for (const [x, z] of [
            [
                5.3,
                -1.2
            ],
            [
                9.9,
                -1.2
            ],
            [
                5.3,
                -4
            ],
            [
                9.9,
                -4
            ]
        ])put(g, cyl(0.08, 0.08, 2.6, rackM, 8), x, 1.3, z);
        hills(g, 29, "#6a8a58", 140);
        return {
            tick: (t)=>{
                w.tick(t);
                const f = t * FPS, u = clamp01((f - 1496) / 50);
                bt.position.x = 1.8 + ease(u) * 0.95;
                bt.position.y = 0.73 - (u > 0.95 ? (u - 0.95) * 4 : 0);
                bt.rotation.y = 0.15 * Math.sin(t * 9);
            }
        };
    }
    sea(root, at) {
        const g = grp(root, at);
        const sea = seaSurface({
            size: 420,
            cells: 150,
            amp: 1.0
        });
        sea.mesh.position.y = -0.9;
        {
            const sm = sea.mesh.material;
            sm.emissive.set("#0a5a66");
            sm.emissiveIntensity = 0.3;
        }
        g.add(sea.mesh);
        const boat = perahu({
            len: 5.2,
            tint: "#e2b676",
            name: "perahu"
        });
        boat.scale.setScalar(1.1);
        g.add(boat);
        const mast = cyl(0.04, 0.05, 3.2, paint("#a8743d", 0.9), 6);
        mast.position.set(0.3, 1.9, 0);
        boat.add(mast);
        const sail = bx(0.02, 2.2, 1.5, paint("#efe6d0", 0.9));
        sail.position.set(0.3, 2.1, 0.78);
        boat.add(sail);
        hills(g, 61, "#5b7f9a", 170);
        return {
            tick: (t)=>{
                sea.tick(t);
                boat.position.y = 0.05 + 0.28 * Math.sin(t * 1.7);
                boat.rotation.z = 0.08 * Math.sin(t * 1.3 + 0.6);
                boat.rotation.x = 0.05 * Math.sin(t * 1.1);
                boat.rotation.y = 0.28;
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
    update(id, f, cam, scene) {
        const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], c = camAt(id, f);
        const LT = lightingAt({
            SHOTS,
            skyAt
        }, id, f, REAL_PRESET), P = LT.P;
        const under = s.place === "riverbed";
        cam.position.set(...c.pos);
        cam.up.set(0, 1, 0);
        cam.lookAt(...c.look);
        cam.fov = c.fov;
        cam.near = 0.05;
        cam.far = 2500;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        cam.layers.enable(NOINK);
        const focus = new THREE.Vector3(...c.look), sv = this.sunOverride ?? LT.sun, az = rad(sv[0]), el = rad(sv[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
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
        this.sun.color.set(under ? "#d6ffe8" : P.sunCol);
        this.sun.intensity = P.sunI * (under ? 0.9 : 1);
        const FL = FILL[s.light];
        this.hemi.color.set(under ? "#7fd0b0" : FL.sky);
        this.hemi.groundColor.set(under ? "#3a5a40" : FL.ground);
        this.hemi.intensity = under ? 1.5 : FL.hemi;
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        this.rim.color.set(FL.rim);
        this.rim.intensity = under ? 0.3 : FL.rimI;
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
        this.sky.visible = !under;
        this.clouds.visible = !under;
        if (under) {
            this.rfog.color.set("#3f8f78");
            this.rfog.density = 0.042;
            scene.background = new THREE.Color("#3a8570");
        } else {
            this.rfog.color.set(P.fog);
            this.rfog.density = P.fogDensity * 1.2;
            scene.background = null;
        }
        scene.fog = this.rfog;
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
