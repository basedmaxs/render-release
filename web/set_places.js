import * as THREE from "three";
import { pbr } from "./pbr.js";
import { paint } from "./diorama.js";
import { rng } from "./paint.js";
import { inked } from "./ink.js";
import { parangMesh } from "./parang.js";
import { TRUNK, ANVIL, STALK } from "./choreo.js";
const FPS = 30;
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const lerp = (a, b, u)=>a + (b - a) * u;
const sm = (x)=>{
    const t = clamp01(x);
    return t * t * (3 - 2 * t);
};
const ramp = (f, a, b)=>clamp01((f - a) / (b - a));
const shadowed = (o)=>{
    o.traverse((m)=>{
        const q = m;
        if (q.isMesh) {
            q.castShadow = true;
            q.receiveShadow = true;
        }
    });
    return o;
};
const mesh = (geo, m, x = 0, y = 0, z = 0)=>{
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z);
    q.castShadow = q.receiveShadow = true;
    return q;
};
const box = (w, h, d, m, x = 0, y = 0, z = 0)=>mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 14)=>mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m, x, y, z);
function land(root, at, ground, seed, hillColor, size = 260) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), ground);
    plane.receiveShadow = true;
    g.add(plane);
    const r = rng(seed), m = paint(hillColor, 1);
    for(let i = 0; i < 18; i++){
        const a = i / 18 * Math.PI * 2 + r() * 0.2, d = 110 + r() * 30, w = 30 + r() * 30, h = 8 + r() * 20, c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), m);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.25, Math.cos(a) * d);
        g.add(c);
    }
    return g;
}
const palm = (g, x, z, h, lean = 0.1)=>{
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.rotation.z = lean;
    p.add(cyl(0.16, 0.1, h, paint("#8a6a48", 0.95), 0, h / 2, 0, 8));
    for(let i = 0; i < 8; i++){
        const a = i / 8 * Math.PI * 2, leaf = box(0.12, 0.03, 2.4, paint(i % 2 ? "#4f9a3c" : "#5fae47", 0.8));
        leaf.position.set(Math.sin(a) * 1.0, h + 0.1, Math.cos(a) * 1.0);
        leaf.rotation.set(0.45, a, 0);
        leaf.rotation.order = "YXZ";
        p.add(leaf);
    }
    g.add(p);
    return p;
};
const bananaPlant = (g, x, z, h, r, seed = 1)=>{
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.add(cyl(r * 1.15, r * 0.8, h, paint("#b6c98c", 0.9), 0, h / 2, 0, 12));
    const rr = rng(seed);
    for(let i = 0; i < 8; i++){
        const a = i / 8 * Math.PI * 2 + rr() * 0.4, len = 1.5 + rr() * 0.7, leaf = box(0.55, 0.025, len, paint(i % 3 ? "#58a844" : "#6cbb52", 0.75));
        leaf.position.set(Math.sin(a) * len * 0.42, h + 0.05 + rr() * 0.15, Math.cos(a) * len * 0.42);
        leaf.rotation.order = "YXZ";
        leaf.rotation.set(0.5 + rr() * 0.25, a, 0);
        p.add(leaf);
    }
    g.add(p);
    return p;
};
function steam(g, src, f0, f1, n = 14, size = 1, life = 1.6) {
    const m = new THREE.MeshBasicMaterial({
        color: "#f2f5f8",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false
    });
    const puffs = Array.from({
        length: n
    }, (_, i)=>{
        const q = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), m.clone());
        q.visible = false;
        q.userData.i = i;
        g.add(q);
        return q;
    });
    const r = rng(5 + n);
    const seeds = puffs.map(()=>[
            r() - 0.5,
            r() - 0.5,
            r()
        ]);
    return (t, cam)=>{
        const f = t * FPS;
        puffs.forEach((q, i)=>{
            const per = (f1 - f0) / n, birth = f0 + i * per * 0.7;
            let age = (f - birth) / FPS;
            const cyc = life + 0.2;
            if (age < 0) {
                q.visible = false;
                return;
            }
            const k = Math.floor(age / cyc);
            age -= k * cyc;
            if (birth + k * cyc * FPS > f1) {
                q.visible = false;
                return;
            }
            const u = age / life, s = seeds[i];
            q.visible = u >= 0 && u < 1;
            if (!q.visible) return;
            q.position.set(src[0] + s[0] * 0.35 + s[0] * u * 0.7, src[1] + u * 1.3, src[2] + s[1] * 0.2);
            q.scale.setScalar((0.16 + u * 0.55) * size * (0.8 + s[2] * 0.5));
            q.lookAt(cam);
            q.material.opacity = 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.4);
        });
    };
}
const flameLight = (g, pos, color = "#ff7a2a", dist = 7)=>{
    const l = new THREE.PointLight(color, 0, dist, 2);
    l.position.set(...pos);
    g.add(l);
    return l;
};
export function bengkel(root, at) {
    const g = land(root, at, pbr("dirt", {
        tile: 3.2,
        tint: "#c9b79a",
        normal: 1.1
    }), 11, "#5f8a50");
    const planks = pbr("planks", {
        tile: 1.6,
        tint: "#d3ad7c",
        keep: 0.9
    }), roofM = pbr("roof_tiles", {
        tile: 1.8,
        tint: "#c96a48",
        keep: 0.8
    }), wood = paint("#6b4a2e", 0.9);
    const shed = new THREE.Group();
    g.add(shed);
    shed.add(box(11, 3.1, 0.25, planks, 0, 1.55, -6.2));
    shed.add(box(0.25, 3.1, 4.6, planks, -5.4, 1.55, -3.9));
    for (const x of [
        -5.3,
        -1.7,
        1.7,
        5.3
    ])shed.add(box(0.3, 3.0, 0.3, wood, x, 1.5, -1.55));
    shed.add(box(11, 0.25, 0.3, wood, 0, 3.0, -1.55));
    for(let i = 0; i < 6; i++){
        const t = box(0.07, 0.9 + i % 3 * 0.2, 0.05, paint(i % 2 ? "#5a5f66" : "#7a6a54", 0.6, {
            metal: i % 2 ? 0.6 : 0
        }), -3.6 + i * 0.55, 1.7, -6.0);
        t.rotation.z = (i - 3) * 0.05;
        shed.add(t);
    }
    shed.add(box(1.8, 0.1, 0.35, wood, -3.0, 1.1, -5.95), box(1.4, 0.1, 0.35, wood, 3.3, 1.3, -5.95));
    inked(shed);
    const anvil = new THREE.Group();
    anvil.position.set(ANVIL[0], 0, ANVIL[1]);
    const steel = paint("#4a4f57", 0.35, {
        metal: 0.8
    });
    anvil.add(cyl(0.3, 0.26, 0.5, paint("#7a5632", 0.95), 0, 0.25, 0, 12), box(0.6, 0.12, 0.26, steel, 0, 0.56, 0), box(0.24, 0.1, 0.18, steel, 0, 0.47, 0), box(0.5, 0.1, 0.3, steel, 0, 0.64, 0));
    const horn = cyl(0.01, 0.09, 0.32, steel, 0.43, 0.63, 0, 10);
    horn.rotation.z = Math.PI / 2;
    anvil.add(horn);
    inked(anvil);
    g.add(anvil);
    const barrel = cyl(0.42, 0.45, 0.85, paint("#6e4a2c", 0.9), 3.6, 0.43, -4.2, 18);
    g.add(inked(barrel));
    g.add(inked(box(0.7, 0.45, 0.45, paint("#2a2830", 1), -4.0, 0.23, -4.6)), inked(cyl(0.2, 0.2, 0.42, wood, 3.0, 0.21, -2.4, 10)));
    const r = rng(21);
    for(let i = 0; i < 12; i++){
        const h = box(0.5, 0.04, 0.05, paint("#cdb35a", 1), 4.2 + r() * 0.8, 0.05 + r() * 0.1, -3.2 + r() * 0.9);
        h.rotation.y = r() * 3;
        g.add(h);
    }
    for (const [x, z, h] of [
        [
            -8,
            -9,
            7.5
        ],
        [
            8.5,
            -10,
            8.5
        ],
        [
            -14,
            -7,
            7
        ],
        [
            13,
            -8,
            7.2
        ]
    ])palm(g, x, z, h, (x > 0 ? -1 : 1) * 0.08);
    for (const [x, z] of [
        [
            -7,
            -4.5
        ],
        [
            7.5,
            -4.8
        ],
        [
            -9,
            -3
        ],
        [
            9.5,
            -2
        ]
    ])bananaPlant(g, x, z, 2.0, 0.11, x * 3);
    for(let i = 0; i < 26; i++){
        const x = -13 + i, p = box(0.1, 0.9, 0.1, wood, x, 0.45, 3.6 + Math.sin(i) * 0.1);
        g.add(p);
    }
    g.add(box(26, 0.08, 0.06, wood, 0, 0.8, 3.6), box(26, 0.08, 0.06, wood, 0, 0.5, 3.6));
    const onAnvil = parangMesh(0, 1.0);
    onAnvil.position.set(ANVIL[0] - 0.3, 0.7, ANVIL[1]);
    onAnvil.rotation.y = Math.PI / 2;
    g.add(onAnvil);
    return {
        tick: (t)=>{
            onAnvil.visible = t * FPS >= 1566;
        }
    };
}
export function lahan(root, at) {
    const g = land(root, at, pbr("grass", {
        tile: 4,
        tint: "#b9c98a",
        normal: 0.8
    }), 23, "#4f7a48");
    const r = rng(77), rock = paint("#8c8a82", 0.95, {
        flat: true
    }), weed = [
        paint("#4f8f3a", 0.85),
        paint("#6aa84a", 0.85),
        paint("#7a9a3a", 0.85)
    ];
    g.add(mesh(new THREE.PlaneGeometry(9, 6).rotateX(-Math.PI / 2), pbr("dirt", {
        tile: 2,
        tint: "#8f7456",
        normal: 1.2
    }), 0, 0.02, -2.4)).receiveShadow = true;
    for(let i = 0; i < 90; i++){
        const x = (r() - 0.5) * 22, z = -9 + r() * 16;
        if (Math.abs(x) < 2.2 && z > -4.6 && z < -0.4) continue;
        const c = new THREE.Group();
        c.position.set(x, 0, z);
        for(let k = 0; k < 6; k++){
            const b = box(0.04, 0.5 + r() * 0.7, 0.04, weed[k % 3], (r() - 0.5) * 0.3, 0.3, (r() - 0.5) * 0.3);
            b.rotation.set((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6);
            c.add(b);
        }
        g.add(c);
    }
    for(let i = 0; i < 16; i++){
        const s = 0.18 + r() * 0.4, q = mesh(new THREE.DodecahedronGeometry(s, 0), rock, (r() - 0.5) * 18, s * 0.4, -7 + r() * 9);
        q.scale.y = 0.7;
        g.add(q);
    }
    for (const [x, z] of [
        [
            -3.5,
            -5.2
        ],
        [
            4.0,
            -6.0
        ],
        [
            -5.5,
            -2.0
        ]
    ]){
        g.add(inked(cyl(0.34, 0.4, 0.5, paint("#6a4a2e", 0.95), x, 0.25, z, 10)));
    }
    for(let i = 0; i < 40; i++){
        const a = i / 40 * Math.PI, x = Math.cos(a) * 22 - 0, z = -14 - Math.sin(a) * 4;
        palm(g, x, z - 4 - r() * 3, 6 + r() * 3, (r() - 0.5) * 0.2);
    }
    for(let i = 0; i < 14; i++)bananaPlant(g, -12 + i * 1.9 + r(), -12 - r() * 2, 2 + r() * 0.6, 0.1, i);
    return {
        tick: ()=>{}
    };
}
export function tungku(root, at) {
    const g = land(root, at, pbr("dirt", {
        tile: 2.6,
        tint: "#6f5a46",
        normal: 1.2
    }), 31, "#6c8a58", 120);
    const planks = pbr("planks", {
        tile: 1.4,
        tint: "#7f5d3b",
        keep: 0.7
    }), brick = pbr("stone_blocks", {
        tile: 1.2,
        tint: "#a5503a",
        keep: 0.45
    }), wood = paint("#5a3f27", 0.9), dark = paint("#1b1816", 1);
    const W = new THREE.Group();
    g.add(W);
    W.add(box(10, 3.4, 0.25, planks, 0, 1.7, -3.7), box(0.25, 3.4, 6.5, planks, -4.6, 1.7, -0.6), box(0.25, 3.4, 6.5, planks, 4.6, 1.7, -0.6));
    W.add(box(9.8, 0.22, 7.2, planks, 0, 3.5, -0.6));
    for (const x of [
        -4.4,
        0,
        4.4
    ])W.add(box(0.28, 0.3, 7, wood, x, 3.3, -0.6));
    inked(W);
    const F = new THREE.Group();
    F.position.set(0, 0, -2.75);
    F.add(box(2.3, 1.0, 1.15, brick, 0, 0.5, 0), box(2.0, 0.12, 1.05, paint("#3a3633", 0.8), 0, 1.06, 0));
    const mouth = box(1.1, 0.5, 0.3, dark, 0, 0.82, 0.5);
    F.add(mouth);
    const coals = box(1.0, 0.12, 0.8, paint("#ff6a1c", 0.7, {
        emissive: "#ff5a12",
        ei: 2.2
    }), 0, 0.6, 0.2);
    F.add(coals);
    const hood = box(2.0, 0.6, 1.0, brick, 0, 1.6, -0.1), pipe = box(0.7, 1.9, 0.7, brick, 0, 2.6, -0.15);
    F.add(hood, pipe);
    inked(F);
    g.add(F);
    const bel = new THREE.Group();
    bel.position.set(-1.9, 0, -2.4);
    bel.add(box(0.9, 0.5, 0.55, paint("#7a5a3a", 0.95), 0, 0.5, 0), box(0.9, 0.25, 0.55, paint("#2a2420", 1), 0, 0.88, 0), box(0.05, 0.05, 0.9, paint("#4a4f57", 0.4, {
        metal: 0.7
    }), 0.55, 0.62, 0.3));
    inked(bel);
    g.add(bel);
    for(let i = 0; i < 18; i++)g.add(mesh(new THREE.DodecahedronGeometry(0.12 + i % 4 * 0.03, 0), paint("#1a1816", 0.9, {
        flat: true
    }), 2.2 + i % 6 * 0.14, 0.12, -2.8 + Math.floor(i / 6) * 0.3));
    g.add(inked(cyl(0.3, 0.26, 0.55, paint("#4a4f57", 0.5, {
        metal: 0.6
    }), 3.3, 0.28, -2.9, 14)));
    for(let i = 0; i < 5; i++){
        const t = box(0.05, 0.8 + i % 2 * 0.2, 0.05, paint("#5a5f66", 0.5, {
            metal: 0.6
        }), -1.4 + i * 0.5, 2.2, -3.55);
        t.rotation.z = (i - 2) * 0.06;
        g.add(t);
    }
    const blade = parangMesh(1, 1.05);
    blade.position.set(0, 0.74, -2.45);
    blade.rotation.y = Math.PI * 0.5 + 0.18;
    g.add(blade);
    const glow = flameLight(g, [
        0,
        1.0,
        -2.0
    ], "#ff7a2a", 9), glow2 = flameLight(g, [
        0.3,
        1.9,
        -0.2
    ], "#ffb060", 10);
    const hotMats = [];
    blade.traverse((m)=>{
        const q = m;
        if (q.isMesh && q.material.emissiveIntensity > 0) hotMats.push(q.material);
    });
    const smoke = steam(g, [
        0,
        3.1,
        -2.9
    ], 0, 600, 8, 1.4, 2.6);
    return {
        tick: (t, cam)=>{
            const f = t * FPS, fl = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23 + 1);
            glow.intensity = 7 * fl;
            glow2.intensity = 2.2 * fl;
            coals.scale.set(1, 1, 1);
            blade.visible = f < 263;
            hotMats.forEach((m)=>{
                m.emissiveIntensity = 2.6 * (0.95 + 0.05 * Math.sin(f * 0.5));
            });
            smoke(t, cam);
        }
    };
}
export function pisang(root, at) {
    const g = land(root, at, pbr("grass", {
        tile: 3,
        tint: "#bfd28c",
        normal: 0.8
    }), 41, "#4d7a46");
    g.add(mesh(new THREE.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), pbr("dirt", {
        tile: 2,
        tint: "#9a8260",
        normal: 1.1
    }), 0, 0.02, -2.8)).receiveShadow = true;
    const r = rng(91);
    for(let i = 0; i < 46; i++){
        const x = (r() - 0.5) * 26, z = -5.5 - r() * 9;
        if (Math.abs(x) < 1.0 && z > -4.2) continue;
        bananaPlant(g, x, z, 1.8 + r() * 1.1, 0.1 + r() * 0.05, i + 3);
    }
    for (const [x, z] of [
        [
            -6.5,
            -1.2
        ],
        [
            6.8,
            -2.5
        ],
        [
            -9,
            -4
        ],
        [
            9.5,
            0
        ]
    ])bananaPlant(g, x, z, 2.1, 0.12, x);
    for(let i = 0; i < 6; i++)palm(g, -16 + i * 6.5, -20 - r() * 4, 9 + r() * 2, (r() - 0.5) * 0.15);
    const T = new THREE.Group();
    T.position.set(TRUNK[0], 0, TRUNK[1]);
    T.add(cyl(0.27, 0.2, 2.5, paint("#b5c986", 0.55), 0, 1.25, 0, 20));
    for(let i = 0; i < 9; i++){
        const ring = mesh(new THREE.TorusGeometry(0.235 - i * 0.004, 0.012, 6, 22).rotateX(Math.PI / 2), paint("#7f9a58", 0.8), 0, 0.2 + i * 0.27, 0);
        T.add(ring);
    }
    for(let i = 0; i < 9; i++){
        const a = i / 9 * Math.PI * 2, len = 1.9, leaf = box(0.7, 0.03, len, paint(i % 2 ? "#58a844" : "#6cbb52", 0.7));
        leaf.position.set(Math.sin(a) * len * 0.42, 2.55, Math.cos(a) * len * 0.42);
        leaf.rotation.order = "YXZ";
        leaf.rotation.set(0.5, a, 0);
        T.add(leaf);
    }
    g.add(T);
    const stuck = parangMesh(1, 1.0);
    stuck.position.set(TRUNK[0] - 0.63, 1.15, TRUNK[1]);
    stuck.rotation.y = Math.PI / 2;
    g.add(stuck);
    const mats = [];
    stuck.traverse((m)=>{
        const q = m;
        if (q.isMesh && q.material.emissiveIntensity > 0) mats.push(q.material);
    });
    const glow = flameLight(g, [
        TRUNK[0] - 0.5,
        1.3,
        TRUNK[1] + 0.5
    ], "#ff6a22", 4);
    const sizzle = steam(g, [
        TRUNK[0] - 0.2,
        1.25,
        TRUNK[1] + 0.15
    ], 388, 560, 16, 0.9, 1.5);
    return {
        tick: (t, cam)=>{
            const f = t * FPS, on = f >= 387 && f < 806;
            stuck.visible = on;
            const heat = 1 - ramp(f, 390, 760) * 0.85;
            mats.forEach((m)=>{
                m.emissiveIntensity = 2.4 * heat;
            });
            glow.intensity = on ? 7 * heat : 0;
            sizzle(t, cam);
        }
    };
}
export function bak(root, at) {
    const g = land(root, at, pbr("cobble", {
        tile: 2.6,
        tint: "#d8c9ae",
        normal: 1.1
    }), 51, "#5f8a54");
    const plaster = pbr("plaster", {
        tile: 2,
        tint: "#e6d6b8",
        keep: 0.6
    }), planks = pbr("planks", {
        tile: 1.4,
        tint: "#8d6a44",
        keep: 0.7
    }), roofM = pbr("roof_tiles", {
        tile: 1.6,
        tint: "#b3573a",
        keep: 0.75
    });
    const wall = new THREE.Group();
    g.add(wall);
    wall.add(box(14, 3.0, 0.3, plaster, 0, 1.5, -5.2), box(1.6, 2.2, 0.34, planks, 3.6, 1.1, -5.0), box(0.3, 3.0, 6, plaster, -7, 1.5, -2.2), box(14.4, 0.3, 1.6, roofM, 0, 3.2, -4.6));
    inked(wall);
    const trough = new THREE.Group();
    trough.position.set(0.4, 0, -2.9);
    trough.add(box(2.1, 0.12, 0.9, planks, 0, 0.12, 0), box(2.1, 0.65, 0.1, planks, 0, 0.4, 0.4), box(2.1, 0.65, 0.1, planks, 0, 0.4, -0.4), box(0.1, 0.65, 0.9, planks, -1.0, 0.4, 0), box(0.1, 0.65, 0.9, planks, 1.0, 0.4, 0));
    for (const x of [
        -0.8,
        0.8
    ])trough.add(box(0.18, 0.4, 0.8, planks, x, 0.2, 0));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.7).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
        color: "#4a97c4",
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88
    }));
    water.position.y = 0.6;
    trough.add(water);
    inked(trough);
    g.add(trough);
    g.add(inked(cyl(0.25, 0.22, 0.4, paint("#4a4f57", 0.5, {
        metal: 0.6
    }), 2.6, 0.2, -2.6, 14)), inked(cyl(0.42, 0.45, 0.85, paint("#6e4a2e", 0.9), -4.2, 0.43, -3.8, 18)));
    const r = rng(3);
    for(let i = 0; i < 5; i++)bananaPlant(g, -10 + i * 4.8 + r(), -8 - r() * 2, 2 + r() * 0.5, 0.1, i);
    for (const [x, z] of [
        [
            -9,
            -7
        ],
        [
            10,
            -8
        ]
    ])palm(g, x, z, 8, 0.07);
    const puffs = steam(g, [
        0.1,
        0.75,
        -3.1
    ], 563, 640, 12, 0.8, 1.5);
    return {
        tick: (t, cam)=>{
            water.position.y = 0.6 + Math.sin(t * 3) * 0.004;
            puffs(t, cam);
        }
    };
}
export function bambu(root, at) {
    const g = land(root, at, pbr("dirt", {
        tile: 3,
        tint: "#a99269",
        normal: 1.2
    }), 61, "#3f6a44");
    const r = rng(13), greens = [
        "#7a9a3c",
        "#8aa648",
        "#6c8e38"
    ].map((c)=>paint(c, 0.7)), leafM = paint("#5f9a3a", 0.8), ring = paint("#566a2a", 0.8);
    for(let i = 0; i < 46; i++){
        const x = (r() - 0.5) * 24, z = -5.5 - r() * 9;
        if (Math.abs(x) < 1.5 && z > -6.2) continue;
        const h = 6 + r() * 4, rad = 0.05 + r() * 0.04, lean = (r() - 0.5) * 0.1, s = new THREE.Group();
        s.position.set(x, 0, z);
        s.rotation.z = lean;
        s.add(cyl(rad, rad * 0.85, h, greens[i % 3], 0, h / 2, 0, 8));
        for(let k = 0; k < 7; k++)s.add(cyl(rad * 1.18, rad * 1.18, 0.04, ring, 0, 0.5 + k * 0.62, 0, 8));
        for(let k = 0; k < 5; k++){
            const a = r() * 6.28, lf = box(0.07, 0.02, 0.9, leafM, Math.sin(a) * 0.4, h - 0.3 - r(), Math.cos(a) * 0.4);
            lf.rotation.set(0.5, a, 0);
            lf.rotation.order = "YXZ";
            s.add(lf);
        }
        g.add(s);
    }
    for(let i = 0; i < 70; i++){
        const l = box(0.4, 0.01, 0.06, paint(i % 2 ? "#b9a050" : "#8f7a38", 1), (r() - 0.5) * 14, 0.03, -8 + r() * 9);
        l.rotation.y = r() * 3;
        g.add(l);
    }
    g.add(inked(box(0.55, 0.22, 0.55, paint("#6b4a2e", 0.95), STALK[0], 0.11, STALK[1])));
    for(let i = 0; i < 4; i++)g.add(inked(cyl(0.18, 0.2, 0.4, paint("#6a4a2e", 0.95), -4 + i * 1.4, 0.2, -8, 10)));
    const old = paint("#c4a548", 0.6), inner = paint("#e6d49a", 0.8), H = 1.5;
    const mk = (sg)=>{
        const gr = new THREE.Group();
        gr.position.set(STALK[0], 0.22, STALK[1]);
        const half = mesh(new THREE.CylinderGeometry(0.07, 0.07, H, 12, 1, false, sg > 0 ? 0 : Math.PI, Math.PI), old, 0, H / 2, 0);
        gr.add(half);
        const flat = box(0.002, H, 0.14, inner, 0, H / 2, 0);
        gr.add(flat);
        for(let k = 1; k < 3; k++)gr.add(cyl(0.078, 0.078, 0.035, paint("#9a8030", 0.8), 0, k * 0.5, 0, 12));
        g.add(gr);
        return gr;
    };
    const L = mk(1), R = mk(-1);
    const dust = steam(g, [
        STALK[0],
        0.9,
        STALK[1] + 0.1
    ], 880, 905, 6, 0.6, 0.8);
    return {
        tick: (t, cam)=>{
            const f = t * FPS, u = ramp(f, 880, 897), e = sm(u);
            L.position.x = STALK[0] - e * 0.35;
            R.position.x = STALK[0] + e * 0.35;
            L.rotation.z = e * 0.5;
            R.rotation.z = -e * 0.5;
            L.position.y = 0.22 - e * 0.1;
            R.position.y = 0.22 - e * 0.1;
            dust(t, cam);
        }
    };
}
const clip = (poly, nx, ny, c)=>{
    const out = [];
    for(let i = 0; i < poly.length; i++){
        const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
        if (da <= 0) out.push(a);
        if (da < 0 && db > 0 || da > 0 && db < 0) {
            const u = da / (da - db);
            out.push([
                a[0] + (b[0] - a[0]) * u,
                a[1] + (b[1] - a[1]) * u
            ]);
        }
    }
    return out;
};
const bladePoly = (L, d)=>[
        [
            0,
            0.4 * d
        ],
        [
            0.86 * L,
            0.55 * d
        ],
        [
            0.96 * L,
            0.5 * d
        ],
        [
            1.02 * L,
            0
        ],
        [
            0.95 * L,
            -0.45 * d
        ],
        [
            0.82 * L,
            -0.72 * d
        ],
        [
            0.62 * L,
            -0.93 * d
        ],
        [
            0.3 * L,
            -0.8 * d
        ],
        [
            0,
            -0.62 * d
        ]
    ];
const polyMesh = (poly, thick, m)=>{
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map((p)=>new THREE.Vector2(p[0], p[1]))), {
        depth: thick,
        bevelEnabled: false
    });
    geo.translate(0, 0, -thick / 2);
    const q = new THREE.Mesh(geo, m);
    q.castShadow = true;
    return q;
};
const heatMat = ()=>new THREE.MeshStandardMaterial({
        color: "#5a5f68",
        roughness: 0.32,
        metalness: 0.85,
        emissive: "#ff5a12",
        emissiveIntensity: 2.4
    });
const setHeat = (m, h)=>{
    m.emissiveIntensity = 2.6 * h;
    m.color.set(h > 0.3 ? "#6a2a1a" : "#8e97a2");
};
export function bilah(root, at) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
        color: "#1c1a20",
        roughness: 0.55,
        metalness: 0.2
    }));
    floor.position.set(0, 0, -8);
    floor.receiveShadow = true;
    g.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), pbr("stone_blocks", {
        tile: 2.4,
        tint: "#2a2630",
        keep: 0.3
    }));
    wall.position.set(0, 9, -7.5);
    g.add(wall);
    const xA = -1.8, glassM = new THREE.MeshStandardMaterial({
        color: "#bfe3f5",
        roughness: 0.05,
        transparent: true,
        opacity: 0.22
    }), woodM = pbr("planks", {
        tile: 1.2,
        tint: "#6e4c30",
        keep: 0.7
    });
    const tank = new THREE.Group();
    tank.position.set(xA, 0, -3);
    tank.add(box(1.7, 0.1, 1.0, woodM, 0, 0.05, 0), box(0.1, 1.05, 1.0, woodM, -0.8, 0.52, 0), box(0.1, 1.05, 1.0, woodM, 0.8, 0.52, 0), box(1.7, 1.05, 0.08, woodM, 0, 0.52, -0.46), box(1.7, 1.05, 0.05, glassM, 0, 0.52, 0.48));
    const water = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.84, 0.86), new THREE.MeshStandardMaterial({
        color: "#3f8fbf",
        roughness: 0.08,
        transparent: true,
        opacity: 0.6
    }));
    water.position.set(0, 0.52, 0);
    tank.add(water);
    g.add(tank);
    const L = 1.3, D = 0.22, TH = 0.035, cut = 0.5 * L, poly = bladePoly(L, D);
    const mBase = heatMat(), mTip = heatMat();
    const rig = new THREE.Group();
    rig.rotation.z = -Math.PI / 2;
    g.add(rig);
    const baseM = polyMesh(clip(poly, 1, 0, cut), TH, mBase);
    rig.add(baseM);
    const tipPivot = new THREE.Group();
    tipPivot.position.x = cut;
    rig.add(tipPivot);
    const tipM = polyMesh(clip(poly, -1, 0, -cut).map((p)=>[
            p[0] - cut,
            p[1]
        ]), TH, mTip);
    tipPivot.add(tipM);
    const handle = box(0.42, 0.06, 0.05, paint("#5a3a22", 0.85), -0.21, 0.02, 0);
    rig.add(handle);
    const crackM = new THREE.MeshBasicMaterial({
        color: "#050304"
    }), segs = [];
    const cp = [
        [
            cut - 0.01,
            -0.62 * D * 0.9
        ],
        [
            cut + 0.02,
            -0.42 * D
        ],
        [
            cut - 0.015,
            -0.2 * D
        ],
        [
            cut + 0.02,
            0.02 * D
        ],
        [
            cut - 0.01,
            0.22 * D
        ],
        [
            cut + 0.015,
            0.4 * D
        ],
        [
            cut,
            0.52 * D
        ]
    ];
    for(let i = 0; i < cp.length - 1; i++){
        const a = cp[i], b = cp[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), s = box(len + 0.006, 0.014, TH + 0.01, crackM, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
        s.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
        s.castShadow = false;
        s.visible = false;
        rig.add(s);
        segs.push(s);
    }
    const fine = [];
    for (const [x, y, dx, dy] of [
        [
            0.3,
            -0.5,
            0.12,
            0.25
        ],
        [
            0.75,
            -0.6,
            -0.1,
            0.3
        ],
        [
            0.95,
            -0.3,
            0.08,
            0.18
        ],
        [
            0.12,
            -0.45,
            0.09,
            0.3
        ]
    ]){
        const len = Math.hypot(dx, dy) * D * 1.4, s = box(len, 0.010, TH + 0.008, crackM, x * L * 0.9 + 0.0, y * D, 0);
        s.rotation.z = Math.atan2(dy, dx);
        s.visible = false;
        s.castShadow = false;
        rig.add(s);
        fine.push(s);
    }
    const glowA = flameLight(g, [
        xA + 0.6,
        2.0,
        -1.8
    ], "#ff6a22", 7);
    const steamA = steam(g, [
        xA + 0.1,
        0.98,
        -3
    ], 1046, 1200, 16, 0.55, 1.8);
    const xB = 1.8, trunk = new THREE.Group();
    trunk.position.set(xB, 0, -3);
    trunk.add(cyl(0.4, 0.34, 2.3, paint("#b7cb88", 0.4), 0, 1.15, 0, 24));
    for(let i = 0; i < 9; i++)trunk.add(mesh(new THREE.TorusGeometry(0.37 - i * 0.003, 0.011, 6, 28).rotateX(Math.PI / 2), paint("#7f9a58", 0.8), 0, 0.15 + i * 0.26, 0));
    g.add(trunk);
    const BY = 1.15, eMat = heatMat(), sMat = heatMat(), cutY = -0.05 * D;
    const bz = new THREE.Group();
    bz.position.set(xB - 0.34 - (L - 0.33), BY, -3 + 0.0);
    g.add(bz);
    bz.add(polyMesh(clip(poly, 0, 1, cutY), TH, eMat), polyMesh(clip(poly, 0, -1, -cutY), TH, sMat), box(0.4, 0.06, 0.05, paint("#5a3a22", 0.85), -0.2, 0.0, 0));
    const glowB = flameLight(g, [
        xB - 1.2,
        1.5,
        -1.8
    ], "#ff6a22", 7);
    const sap = paint("#d5ecb0", 0.15), drops = Array.from({
        length: 7
    }, (_, i)=>{
        const q = mesh(new THREE.SphereGeometry(0.022, 8, 8), sap, 0, 0, 0);
        q.castShadow = false;
        q.userData.i = i;
        g.add(q);
        return q;
    });
    const steamB = steam(g, [
        xB - 0.45,
        BY + 0.1,
        -2.85
    ], 1384, 1565, 12, 0.4, 1.5);
    const key = flameLight(g, [
        0,
        3.4,
        3.2
    ], "#9db4ff", 22);
    key.intensity = 22;
    const key2 = flameLight(g, [
        -4,
        2.5,
        1.5
    ], "#ffd9b0", 16);
    key2.intensity = 7;
    const fillL = new THREE.HemisphereLight("#8fa6ff", "#2a2030", 0.9);
    g.add(fillL);
    return {
        tick: (t, cam)=>{
            const f = t * FPS;
            const dunk = sm(ramp(f, 1045, 1075)) * (1 - sm(ramp(f, 1105, 1135)));
            rig.position.set(xA + 0.0, lerp(2.6, 1.7, dunk), -3);
            setHeat(mTip, 1 - sm(ramp(f, 1052, 1078)) * 0.92);
            setHeat(mBase, 1 - sm(ramp(f, 1062, 1112)) * 0.92);
            glowA.intensity = 3.2 * (1 - sm(ramp(f, 1060, 1110))) + 0.1;
            water.position.y = 0.52 + Math.sin(f * 0.4) * 0.004 + dunk * 0.012;
            const cr = ramp(f, 1239, 1313);
            segs.forEach((s, i)=>{
                s.visible = f < 1350 && cr > i / segs.length;
            });
            fine.forEach((s, i)=>{
                s.visible = f < 1350 && cr > 0.3 + i * 0.16;
            });
            const br = ramp(f, 1350, 1420);
            tipPivot.position.set(cut + br * br * 0.9, br * 0.06, 0);
            tipPivot.rotation.z = -br * 0.9;
            baseM.position.y = br * 0.01;
            setHeat(eMat, 1 - sm(ramp(f, 1400, 1540)) * 0.94);
            setHeat(sMat, 1 - sm(ramp(f, 1430, 1700)) * 0.45);
            glowB.intensity = 2.8 * (1 - sm(ramp(f, 1420, 1600)) * 0.6);
            drops.forEach((q, i)=>{
                const age = (f - 1400 - i * 14) % 90 / 90;
                q.visible = f > 1400 + i * 14 && age >= 0;
                q.position.set(xB - 0.34 + i % 4 * 0.1 - 0.02, BY - 0.05 - age * 0.6, -3 + 0.36 - i % 4 * 0.02);
                q.scale.setScalar(0.8 + 0.5 * Math.sin(age * 3));
            });
            steamA(t, cam);
            steamB(t, cam);
        }
    };
}
