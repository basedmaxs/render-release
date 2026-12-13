import * as THREE from "three";
import { Batch, paint, texMat, plankTex } from "./diorama.js";
const TAU = Math.PI * 2;
const V = (x, y, z)=>new THREE.Vector3(x, y, z);
const rnd = (seed)=>{
    let s = seed * 9301 + 49297;
    return ()=>((s = s * 16807 % 2147483647) - 1) / 2147483646;
};
const M = (g, m, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0)=>{
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = o.receiveShadow = true;
    return o;
};
const Bx = (w, h, d)=>new THREE.BoxGeometry(w, h, d);
const Cy = (a, b, h, n = 10)=>new THREE.CylinderGeometry(a, b, h, n);
const Sp = (r, w = 10, h = 8)=>new THREE.SphereGeometry(r, w, h);
const Cn = (r, h, n = 8)=>new THREE.ConeGeometry(r, h, n);
const G = (...c)=>{
    const g = new THREE.Group();
    if (c.length) g.add(...c);
    return g;
};
const at = (o, x, y, z, ry = 0, s = 1)=>{
    o.position.set(x, y, z);
    o.rotation.y = ry;
    o.scale.setScalar(s);
    return o;
};
const glow = (hex, ei = 2.4)=>paint(hex, 0.6, {
        emissive: hex,
        ei
    });
const WOOD = ()=>paint("#8a5a34", 0.9), DARK = ()=>paint("#4a3226", 0.92), IRON = ()=>paint("#4c4a52", 0.45, {
        metal: 0.6
    }), GOLD = ()=>paint("#e2ac28", 0.35, {
        metal: 0.8
    }), STEEL = ()=>paint("#aab2bc", 0.3, {
        metal: 0.85
    });
class Props extends Batch {
    add(o) {
        super.add(G(o));
    }
}
const crate = (s = 1)=>{
    const g = G(M(Bx(s, s, s), WOOD(), 0, s / 2, 0));
    for (const y of [
        0.08,
        0.92
    ])g.add(M(Bx(s * 1.04, s * 0.1, s * 1.04), DARK(), 0, y * s, 0));
    return g;
};
const barrel = (s = 1)=>{
    const g = G(M(Cy(0.34 * s, 0.34 * s, 0.9 * s, 12), paint("#9a6234", 0.85), 0, 0.45 * s, 0));
    g.add(M(Cy(0.4 * s, 0.4 * s, 0.3 * s, 12), paint("#9a6234", 0.85), 0, 0.45 * s, 0));
    for (const y of [
        0.1,
        0.45,
        0.8
    ])g.add(M(Cy(0.41 * s, 0.41 * s, 0.06 * s, 12), IRON(), 0, y * s, 0));
    return g;
};
const sack = (s = 1)=>{
    const b = M(Sp(0.4 * s), paint("#c9a86a", 1), 0, 0.3 * s, 0);
    b.scale.set(1, 0.85, 0.8);
    return G(b, M(Cn(0.14 * s, 0.24 * s), paint("#b8965a", 1), 0, 0.72 * s, 0));
};
const rock = (s, seed, col = "#9a6a5a")=>{
    const r = rnd(seed), g = new THREE.DodecahedronGeometry(s, 0);
    const o = M(g, paint(col, 0.95, {
        flat: true
    }), 0, s * 0.45, 0, r() * TAU);
    o.scale.set(1 + r() * 0.5, 0.6 + r() * 0.5, 1 + r() * 0.3);
    return G(o);
};
const cactus = (h = 3)=>{
    const m = paint("#3f8a4a", 0.85), g = G(M(Cy(0.28, 0.32, h), m, 0, h / 2, 0), M(Sp(0.28), m, 0, h, 0));
    for (const s of [
        -1,
        1
    ]){
        const y = h * (s > 0 ? 0.55 : 0.4);
        g.add(M(Cy(0.17, 0.17, 0.7), m, s * 0.55, y, 0, 0, Math.PI / 2), M(Cy(0.17, 0.17, h * 0.35), m, s * 0.9, y + h * 0.17, 0), M(Sp(0.17), m, s * 0.9, y + h * 0.35, 0));
    }
    return g;
};
const tent = (col, s = 1)=>G(M(Cn(1.6 * s, 2 * s, 4), paint(col, 0.9), 0, s, 0, Math.PI / 4), M(Bx(0.55 * s, 1 * s, 0.12), DARK(), 0, 0.5 * s, 1.02 * s));
const lantern = (h = 2)=>G(M(Cy(0.07, 0.09, h), DARK(), 0, h / 2, 0), M(Bx(0.55, 0.08, 0.08), DARK(), 0.24, h, 0), M(Bx(0.3, 0.4, 0.3), glow("#ffc060", 2), 0.46, h - 0.3, 0), M(Cn(0.27, 0.18, 4), IRON(), 0.46, h - 0.02, 0, Math.PI / 4));
const chest = ()=>{
    const g = G(M(Bx(1.1, 0.55, 0.7), paint("#7a3f24", 0.8), 0, 0.28, 0));
    const lid = M(Cy(0.35, 0.35, 1.1, 14), paint("#8a4a2a", 0.8), 0, 0.78, -0.5, 0, Math.PI / 2, -0.5);
    g.add(lid);
    for (const x of [
        -0.45,
        0,
        0.45
    ])g.add(M(Bx(0.1, 0.58, 0.74), GOLD(), x, 0.29, 0));
    const r = rnd(5);
    for(let i = 0; i < 26; i++)g.add(M(Cy(0.09, 0.09, 0.03, 8), GOLD(), (r() - 0.5) * 0.95, 0.58 + r() * 0.1, (r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.7));
    return g;
};
const coins = (n, rad, seed)=>{
    const r = rnd(seed), g = G();
    for(let i = 0; i < n; i++){
        const a = r() * TAU, d = Math.sqrt(r()) * rad;
        g.add(M(Cy(0.09, 0.09, 0.035, 8), GOLD(), Math.cos(a) * d, 0.03 + (1 - d / rad) * r() * 0.28, Math.sin(a) * d, 0, (r() - 0.5) * 0.6));
    }
    return g;
};
const vase = (col, s = 1)=>{
    const p = [
        [
            0,
            0
        ],
        [
            0.2,
            0
        ],
        [
            0.38,
            0.35
        ],
        [
            0.34,
            0.6
        ],
        [
            0.14,
            0.85
        ],
        [
            0.22,
            1.0
        ],
        [
            0,
            1.0
        ]
    ].map(([x, y])=>new THREE.Vector2(x * s, y * s));
    return G(M(new THREE.LatheGeometry(p, 14), paint(col, 0.35)));
};
const armor = (accent)=>{
    const s = STEEL(), g = G(M(Cy(0.55, 0.65, 0.3, 14), paint("#8f8a86", 0.9), 0, 0.15, 0));
    for (const x of [
        -0.16,
        0.16
    ])g.add(M(Cy(0.11, 0.09, 0.9), s, x, 0.75, 0));
    g.add(M(Cy(0.34, 0.24, 0.75), s, 0, 1.55, 0), M(Sp(0.21), s, 0, 2.15, 0), M(Cn(0.07, 0.35), paint(accent, 0.8), 0, 2.48, 0), M(Bx(0.26, 0.05, 0.05), DARK(), 0, 2.16, 0.2));
    for (const x of [
        -0.45,
        0.45
    ])g.add(M(Sp(0.16), s, x * 0.95, 1.85, 0), M(Cy(0.08, 0.07, 0.75), s, x, 1.45, 0));
    g.add(M(Cy(0.03, 0.03, 3.1, 6), DARK(), 0.55, 1.6, 0.08), M(Cn(0.1, 0.42, 4), s, 0.55, 3.35, 0.08), M(Bx(0.5, 0.75, 0.07), paint(accent, 0.6), -0.45, 1.25, 0.2), M(Cy(0.13, 0.13, 0.04, 12), GOLD(), -0.45, 1.3, 0.25, 0, 0, Math.PI / 2));
    return g;
};
const candle = (h)=>G(M(Cy(0.05, 0.05, h, 8), paint("#f4ecd8", 0.7), 0, h / 2, 0), M(Cn(0.055, 0.18), glow("#ffb040", 3), 0, h + 0.1, 0));
const brazier = ()=>{
    const g = G(M(Cy(0.08, 0.3, 1.1), IRON(), 0, 0.55, 0), M(Cy(0.45, 0.25, 0.35, 12), IRON(), 0, 1.25, 0));
    const r = rnd(8);
    for(let i = 0; i < 7; i++)g.add(M(Cn(0.13, 0.35 + r() * 0.35, 6), glow([
        "#ff7a20",
        "#ffb030",
        "#ffd860"
    ][i % 3], 2.6), (r() - 0.5) * 0.5, 1.55, (r() - 0.5) * 0.5));
    return g;
};
const table = ()=>{
    const g = G(M(Bx(2.4, 0.12, 1.1), WOOD(), 0, 0.95, 0), M(Bx(2.5, 0.04, 0.6), paint("#8a1f2a", 0.9), 0, 1.03, 0));
    for (const x of [
        -1,
        1
    ])for (const z of [
        -0.4,
        0.4
    ])g.add(M(Bx(0.14, 0.9, 0.14), DARK(), x, 0.45, z));
    for (const x of [
        -0.8,
        0.1,
        0.85
    ])g.add(M(Cy(0.11, 0.04, 0.22), GOLD(), x, 1.24, 0.1), M(Cy(0.1, 0.1, 0.03), GOLD(), x, 1.07, 0.1));
    g.add(M(Cy(0.09, 0.09, 0.7), paint("#f0e4c4", 0.9), -0.3, 1.13, -0.2, 0.4, Math.PI / 2), M(Cy(0.09, 0.09, 0.6), paint("#e8d8b0", 0.9), 0.5, 1.13, -0.25, -0.3, Math.PI / 2), at(candle(0.4), -1.0, 1.05, -0.3), at(vase("#2a56c8", 0.55), 1.05, 1.05, -0.28));
    return g;
};
const fruit = ()=>{
    const g = G(M(Cy(0.45, 0.3, 0.18, 14), GOLD(), 0, 0.09, 0));
    const r = rnd(17);
    for(let i = 0; i < 12; i++)g.add(M(Sp(0.13), paint([
        "#d8312b",
        "#f0a020",
        "#6ab030"
    ][i % 3], 0.55), (r() - 0.5) * 0.55, 0.24 + r() * 0.14, (r() - 0.5) * 0.55));
    return g;
};
const triGeo = (w, h)=>{
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([
        -w / 2,
        0,
        0,
        0,
        -h,
        0,
        w / 2,
        0,
        0,
        -w / 2,
        0,
        0,
        w / 2,
        0,
        0,
        0,
        -h,
        0
    ], 3));
    g.computeVertexNormals();
    return g;
};
function bunting(B, a, b, sag, size = 0.6, cols = [
    "#d8312b",
    "#f2c230",
    "#2a56c8",
    "#2f9a55",
    "#f5ecd2"
]) {
    const len = a.distanceTo(b), n = Math.max(6, Math.round(len / (size * 1.15))), p = (u)=>a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0));
    const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
    for(let i = 0; i < n; i++){
        const p0 = p(i / n), p1 = p((i + 1) / n), mid = p0.clone().add(p1).multiplyScalar(0.5), d = p1.clone().sub(p0);
        const rope = M(Bx(1, size * 0.07, size * 0.07), DARK());
        rope.scale.x = d.length();
        rope.position.copy(mid);
        rope.quaternion.setFromUnitVectors(V(1, 0, 0), d.normalize());
        B.add(G(rope));
        const f = M(triGeo(size, size * 1.35), paint(cols[i % cols.length], 0.85), mid.x, mid.y - size * 0.03, mid.z, yaw);
        B.add(G(f));
    }
}
function flagPole(root, B, moving, x, y, z, h, w, fh, col, seed) {
    B.add(G(M(Cy(0.07, 0.09, h, 7), DARK(), x, y + h / 2, z), M(Sp(0.17, 7, 5), GOLD(), x, y + h + 0.1, z)));
    const geo = new THREE.PlaneGeometry(w, fh, 10, 3).translate(w / 2, 0, 0), base = geo.attributes.position.array.slice();
    const m = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.8,
        side: THREE.DoubleSide
    });
    const f = new THREE.Mesh(geo, m);
    f.position.set(x + 0.05, y + h - fh / 2 - 0.1, z);
    f.castShadow = true;
    root.add(f);
    const em = new THREE.Mesh(new THREE.CircleGeometry(fh * 0.22, 14), new THREE.MeshStandardMaterial({
        color: "#f2c230",
        roughness: 0.6,
        side: THREE.DoubleSide
    }));
    root.add(em);
    const wave = (u, t)=>Math.sin(u * 6 - t * 6 + seed) * 0.14 * w * u;
    moving.push((t)=>{
        const p = geo.attributes.position;
        for(let i = 0; i < p.count; i++)p.setZ(i, wave(base[i * 3] / w, t));
        p.needsUpdate = true;
        geo.computeVertexNormals();
        em.position.set(f.position.x + w * 0.42, f.position.y, z + wave(0.42, t) + 0.03);
    });
}
function birds(root, moving, c, n, rad, size, col, seed) {
    const r = rnd(seed), m = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.9,
        side: THREE.DoubleSide
    });
    const wing = (s)=>{
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([
            0,
            0,
            -0.22 * size,
            s * size,
            0,
            0.1 * size,
            0,
            0,
            0.22 * size
        ], 3));
        g.computeVertexNormals();
        return g;
    };
    for(let i = 0; i < n; i++){
        const b = new THREE.Group(), l = new THREE.Mesh(wing(-1), m), rr = new THREE.Mesh(wing(1), m);
        b.add(l, rr, new THREE.Mesh(Sp(0.13 * size, 6, 4).scale(0.8, 0.8, 2), m));
        root.add(b);
        const a0 = r() * TAU, rd = rad * (0.45 + r() * 0.75), hy = (r() - 0.5) * rad * 0.45, sp = (0.22 + r() * 0.16) * (seed % 2 ? 1 : -1), ph = r() * TAU;
        moving.push((t)=>{
            const a = a0 + t * sp;
            b.position.set(c[0] + Math.cos(a) * rd, c[1] + hy + Math.sin(t * 1.3 + ph) * size * 0.3, c[2] + Math.sin(a) * rd);
            b.rotation.y = Math.atan2(Math.sin(a) * sp, -Math.cos(a) * sp);
            const fl = Math.sin(t * 9 + ph) * 0.55;
            l.rotation.z = -fl;
            rr.rotation.z = fl;
        });
    }
}
function balloon(root, moving, p, s, col, col2) {
    const g = new THREE.Group();
    root.add(g);
    for(let i = 0; i < 8; i++){
        const seg = new THREE.Mesh(new THREE.SphereGeometry(s, 4, 14, i / 8 * TAU, TAU / 8), paint(i % 2 ? col : col2, 0.7));
        seg.scale.y = 1.15;
        g.add(seg);
    }
    g.add(M(Cy(s * 0.34, s * 0.16, s * 0.55, 10), paint(col2, 0.8), 0, -s * 1.2, 0), M(Bx(s * 0.36, s * 0.3, s * 0.36), WOOD(), 0, -s * 1.85, 0));
    for (const x of [
        -1,
        1
    ])for (const z of [
        -1,
        1
    ])g.add(M(Cy(s * 0.012, s * 0.012, s * 0.55, 4), DARK(), x * s * 0.14, -s * 1.55, z * s * 0.14));
    moving.push((t)=>g.position.set(p[0], p[1] + Math.sin(t * 0.7 + p[0]) * s * 0.18, p[2]));
}
const run = (moving)=>(t)=>{
        for (const m of moving)m(t);
    };
const wallZ = (x, y, side, seed)=>{
    const step = Math.floor(y / 14 + Math.sin(x * 0.021 + seed) * 0.8), terrace = (step % 3 + 3) % 3 * 0.9;
    return side * 30 + side * (Math.sin(x * 0.045 + seed) * 2.4 + Math.sin(x * 0.13 + y * 0.05 + seed * 2) + Math.sin(y * 0.19 + x * 0.03) * 1.2 + terrace);
};
export function dressCanyon(root) {
    const B = new Props(), moving = [], r = rnd(21);
    for (const [x, y, side] of [
        [
            14,
            -9,
            -1
        ],
        [
            34,
            -20,
            -1
        ],
        [
            58,
            -7,
            -1
        ],
        [
            6,
            -26,
            1
        ],
        [
            40,
            -13,
            1
        ],
        [
            88,
            -16,
            -1
        ],
        [
            22,
            -44,
            -1
        ],
        [
            52,
            -36,
            1
        ],
        [
            -4,
            -16,
            -1
        ],
        [
            -26,
            -30,
            -1
        ]
    ]){
        const z = wallZ(x, y, side, side < 0 ? 3 : 7), out = -side;
        B.add(at(G(M(Bx(9, 0.35, 5), texMat(plankTex(), 3, 1.5), 0, 0, 0)), x, y, z + out * 1.6));
        for (const dx of [
            -3.6,
            3.6
        ]){
            const br = M(Bx(0.3, 0.3, 5), DARK(), x + dx, y - 1.7, z + out * 1.3, 0, 0, out * 0.72);
            B.add(G(br));
        }
        B.add(at(tent([
            "#d8312b",
            "#2a56c8",
            "#f2c230"
        ][Math.floor(r() * 3)], 1.1), x - 2.4, y + 0.18, z + out * 1.6, out > 0 ? 0 : Math.PI));
        B.add(at(crate(1.2), x + 0.8, y + 0.18, z + out * 2.2, r()));
        B.add(at(barrel(1.3), x + 2.4, y + 0.18, z + out * 1.8));
        B.add(at(crate(0.8), x + 0.9, y + 1.38, z + out * 2.2, r()));
        B.add(at(lantern(2.6), x + 3.8, y + 0.18, z + out * 3.4, Math.PI));
    }
    for(let i = 0; i < 90; i++){
        const x = -40 + r() * 170, y = -3 - r() * 55, side = r() > 0.5 ? 1 : -1, z = wallZ(x, y, side, side < 0 ? 3 : 7) - side * 0.6;
        const bush = M(new THREE.IcosahedronGeometry(0.8 + r() * 1.2, 0), paint([
            "#3f8a4a",
            "#5aa04a",
            "#7a9a3a"
        ][i % 3], 0.95, {
            flat: true
        }), x, y, z);
        bush.scale.y = 0.6;
        B.add(G(bush));
    }
    for(let i = 0; i < 70; i++){
        const side = i % 2 ? 1 : -1, x = -30 + r() * 210, z = side * (36 + r() * 28) + (side > 0 ? 3 : 0);
        const k = i % 5;
        B.add(at(k === 0 ? cactus(2.5 + r() * 2.5) : k === 1 ? tent([
            "#d8312b",
            "#f2c230",
            "#2f9a55"
        ][i % 3], 1 + r()) : k === 2 ? rock(1.2 + r() * 2, i) : k === 3 ? G(crate(1.3), at(barrel(1.4), 1.3, 0, 0.4)) : lantern(3), x, 0, z, r() * TAU));
    }
    bunting(B, V(-13, 17.5, 33), V(-9, 15.5, -33), 4.5, 0.75);
    bunting(B, V(18, 6, 33), V(24, 8, -33), 7, 1.1);
    const bridgeY = (u)=>-18 - 6 * 4 * u * (1 - u);
    for(let i = 0; i <= 44; i++){
        const u = i / 44, z = 31 - u * 62, x = 30 + u * 6;
        B.add(G(M(Bx(2.6, 0.16, 1.1), WOOD(), x, bridgeY(u), z, -0.09)));
        for (const s of [
            -1.3,
            1.3
        ])B.add(G(M(Bx(0.1, 1.3, 0.1), DARK(), x + s, bridgeY(u) + 0.65, z), M(Bx(0.09, 0.09, 1.5), DARK(), x + s, bridgeY(u) + 1.3, z)));
    }
    const hang = G(M(Cy(0.05, 0.05, 30, 5), DARK(), 0, 16, 0), at(crate(1.5), 0, 0, 0, 0.5), at(sack(1.6), 0.2, 1.5, 0));
    at(hang, -16, 6.5, 14);
    root.add(hang);
    moving.push((t)=>{
        hang.rotation.z = Math.sin(t * 1.1) * 0.035;
        hang.rotation.x = Math.sin(t * 0.8 + 1) * 0.025;
    });
    const fallTex = (()=>{
        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#7ab8f0";
        g.fillRect(0, 0, 64, 256);
        const rr = rnd(4);
        for(let i = 0; i < 160; i++){
            g.fillStyle = `rgba(245,252,255,${0.25 + rr() * 0.6})`;
            g.fillRect(rr() * 64, rr() * 256, 1 + rr() * 4, 14 + rr() * 50);
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        t.repeat.set(1, 3);
        return t;
    })();
    for (const [x, w] of [
        [
            46,
            5
        ],
        [
            112,
            8
        ]
    ]){
        const f = new THREE.Mesh(new THREE.PlaneGeometry(w, 130), new THREE.MeshBasicMaterial({
            map: fallTex,
            transparent: true,
            opacity: 0.85
        }));
        f.position.set(x, -65, -23);
        root.add(f);
        B.add(G(rock(w * 0.6, x, "#7a4a5a")));
        B.add(at(rock(w * 0.55, x + 1, "#8a5a5a"), x, -1.5, -26));
    }
    moving.push((t)=>{
        fallTex.offset.y = t * 0.9;
    });
    balloon(root, moving, [
        62,
        9,
        -9
    ], 4.2, "#d8312b", "#f5ecd2");
    balloon(root, moving, [
        120,
        16,
        14
    ], 5, "#2a56c8", "#f2c230");
    balloon(root, moving, [
        210,
        4,
        -16
    ], 6, "#2f9a55", "#f5ecd2");
    birds(root, moving, [
        12,
        3,
        2
    ], 9, 9, 0.9, "#2a2030", 3);
    birds(root, moving, [
        44,
        -14,
        0
    ], 11, 12, 1.1, "#f5f0e8", 6);
    birds(root, moving, [
        -16,
        -22,
        6
    ], 7, 7, 0.8, "#f5f0e8", 9);
    B.build(root);
    return run(moving);
}
export function dressHall(root) {
    const B = new Props(), moving = [];
    for (const s of [
        -1,
        1
    ]){
        for(let i = 0; i < 4; i++){
            const z = 3.5 - i * 3.2;
            B.add(G(M(Cy(0.07, 0.09, 1.05), GOLD(), s * 2.25, 0.52, z), M(Cy(0.24, 0.28, 0.1), GOLD(), s * 2.25, 0.05, z), M(Sp(0.12), GOLD(), s * 2.25, 1.12, z)));
            if (i < 3) for(let k = 0; k < 6; k++){
                const u = (k + 0.5) / 6, rope = M(Cy(0.04, 0.04, 0.57, 6), paint("#a8202a", 0.9), s * 2.25, 0.98 - 0.3 * 4 * u * (1 - u), z - u * 3.2, 0, 0, Math.PI / 2);
                rope.rotation.set(Math.PI / 2 + 0.3 * 4 * (1 - 2 * u) / 3.2, 0, 0);
                B.add(G(rope));
            }
        }
    }
    B.add(at(chest(), -2.95, 0, 1.6, 0.6));
    B.add(at(coins(60, 0.8, 3), -2.5, 0, 2.5));
    B.add(at(vase("#2a56c8", 1.3), -3.3, 0, 0.2));
    B.add(at(table(), 3.3, 0, 0.6, -1.35));
    B.add(at(fruit(), 3.3, 1.05, 0.9));
    B.add(at(vase("#a8202a", 1.5), 2.9, 0, 2.4));
    B.add(at(sack(1.2), 3.6, 0, 2.0));
    for (const s of [
        -1,
        1
    ])for (const [i, z] of [
        -4,
        -12.5,
        -18,
        -23.5,
        -29
    ].entries())B.add(at(armor(i % 2 ? "#2a56c8" : "#a8202a"), s * 4.1, 0, z, -s * 0.9, 1.25));
    for (const s of [
        -1,
        1
    ]){
        B.add(at(brazier(), s * 3.0, 0, -15.5));
        B.add(at(brazier(), s * 3.2, 0, -26));
        B.add(at(coins(45, 0.75, 8 + s), s * 2.6, 0, -8.2));
        B.add(at(chest(), s * 6.0, 0, -15, -s * 1.2));
    }
    B.add(at(table(), -5.6, 0, -9.5, 1.2));
    B.add(at(table(), -5.4, 0, -20, 1.4));
    B.add(at(fruit(), -5.4, 1.05, -20));
    B.add(at(vase("#2f9a55", 1.4), -3.4, 0, -13.5));
    B.add(at(vase("#e2ac28", 1.2), 2.9, 0, -12.8));
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 5; i++){
        const z = 6 - 4 - i * 7 + 0.0, x = s * 9.8;
        B.add(G(M(Cy(0.75, 0.75, 0.12, 8), paint(i % 2 ? "#1d2f6f" : "#8a1f2a", 0.6), x, 2.3, z, 0, Math.PI / 2), M(Cy(0.28, 0.28, 0.2, 10), GOLD(), x - s * 0.04, 2.3, z, 0, Math.PI / 2), M(Cy(0.05, 0.05, 2.8, 6), DARK(), x - s * 0.02, 2.3, z, 0, 0, 0.75), M(Cy(0.05, 0.05, 2.8, 6), DARK(), x - s * 0.02, 2.3, z, 0, 0, -0.75)));
    }
    for (const [z, y, rad] of [
        [
            -3,
            8.6,
            1.5
        ],
        [
            -13,
            9.4,
            1.7
        ],
        [
            -23,
            9.6,
            1.6
        ]
    ]){
        const c = G();
        c.add(M(new THREE.TorusGeometry(rad, 0.09, 8, 28), GOLD(), 0, 0, 0, 0, 0, Math.PI / 2), M(new THREE.TorusGeometry(rad * 0.55, 0.07, 8, 20), GOLD(), 0, 0.55, 0, 0, 0, Math.PI / 2), M(Cy(0.09, 0.09, 1.6), GOLD(), 0, 0.3, 0), M(Sp(0.26), GOLD(), 0, -0.55, 0));
        for(let i = 0; i < 10; i++){
            const a = i / 10 * TAU;
            c.add(at(candle(0.32), Math.cos(a) * rad, 0.05, Math.sin(a) * rad));
            c.add(M(new THREE.OctahedronGeometry(0.12), paint("#bfe8ff", 0.1, {
                metal: 0.4,
                emissive: "#406080",
                ei: 0.6
            }), Math.cos(a + 0.3) * rad, -0.3, Math.sin(a + 0.3) * rad));
            if (i % 3 === 0) c.add(M(Bx(rad, 0.05, 0.05), GOLD(), Math.cos(a) * rad / 2, 0.02, Math.sin(a) * rad / 2, -a));
        }
        for(let k = 0; k < 14; k++)c.add(M(new THREE.TorusGeometry(0.13, 0.035, 5, 10), IRON(), 0, 1.2 + k * 0.4, 0, k % 2 ? Math.PI / 2 : 0));
        at(c, 0, y, z);
        B.add(c);
    }
    for (const z of [
        -7.5,
        -18.5,
        -29
    ])bunting(B, V(-8.2, 12.2, z), V(8.2, 12.2, z), 2.2, 0.75, [
        "#a8202a",
        "#e2ac28",
        "#1d2f6f"
    ]);
    const n = 500, pos = new Float32Array(n * 3), r = rnd(31), base = [];
    for(let i = 0; i < n; i++)base.push([
        (r() - 0.5) * 15,
        r() * 11,
        8 - r() * 40
    ]);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({
        color: "#ffd890",
        size: 0.045,
        transparent: true,
        opacity: 0.8,
        depthWrite: false
    }));
    pts.frustumCulled = false;
    root.add(pts);
    moving.push((t)=>{
        for(let i = 0; i < n; i++){
            const [x, y, z] = base[i];
            pos.set([
                x + Math.sin(t * 0.4 + i) * 0.3,
                (y + t * 0.12 + Math.sin(t * 0.7 + i * 2) * 0.15) % 11,
                z
            ], i * 3);
        }
        pg.attributes.position.needsUpdate = true;
    });
    B.build(root);
    return run(moving);
}
export function dressCourt(root) {
    const B = new Props(), moving = [], r = rnd(41);
    const red = "#a8202a", blue = "#1d2f6f", gold = "#d89a20";
    for (const s of [
        -1,
        1
    ]){
        flagPole(root, B, moving, s * 3.9 - (s > 0 ? 1.1 : 0), 4.0, 5.5, 6.4, 1.1, 2.2, s < 0 ? red : blue, s * 2);
        B.add(at(brazier(), s * 2.6, 4.05, 9.4, 0, 0.8));
    }
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 6; i++)for(let k = 0; k < 3; k++)flagPole(root, B, moving, s * (7 + k * 8 + r() * 1.5), 0, -2 - i * 12 - k * 3, 5 + r() * 1.5, 2.2, 1.5, [
        red,
        blue,
        gold
    ][(i + k) % 3], i * 3 + k + s);
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 9; i++){
        const z = 2 - i * 11;
        B.add(at(i % 2 ? brazier() : lantern(3.4), s * 3.0, 0, z, s > 0 ? Math.PI : 0, i % 2 ? 1.2 : 1));
    }
    for (const s of [
        -1,
        1
    ])for (const z of [
        -14,
        -46,
        -78
    ]){
        const h = paint(s > 0 ? "#6a4028" : "#e8e0d4", 0.8), g = G(M(Sp(0.7), h, 0, 1.6, 0), M(Cy(0.22, 0.34, 1.3), h, 0, 2.3, 0.75, 0, 0, 0), M(Bx(0.45, 0.5, 0.95), h, 0, 3.0, 1.1), M(Cn(0.1, 0.3), h, -0.13, 3.4, 0.85), M(Cn(0.1, 0.3), h, 0.13, 3.4, 0.85), M(Cy(0.28, 0.4, 1.0), STEEL(), 0, 2.6, -0.1), M(Sp(0.27), STEEL(), 0, 3.35, -0.1), M(Cn(0.12, 0.6), paint(red, 0.8), 0, 3.85, -0.1), M(Bx(1.0, 0.5, 1.3), paint(red, 0.8), 0, 1.75, 0));
        g.children[0].scale.set(0.8, 0.85, 1.5);
        for (const x of [
            -0.35,
            0.35
        ])for (const zz of [
            -0.65,
            0.65
        ])g.add(M(Cy(0.11, 0.09, 1.3), h, x, 0.65, zz));
        B.add(at(g, s * 4.3, 0, z, 0, 1.15));
    }
    for (const z of [
        -34,
        -70
    ]){
        for (const s of [
            -1,
            1
        ])B.add(G(M(Cy(0.18, 0.24, 17, 8), DARK(), s * 17, 8.5, z), M(Sp(0.4), GOLD(), s * 17, 17.2, z)));
        bunting(B, V(-17, 17, z), V(17, 17, z), 4, 0.9);
    }
    bunting(B, V(-9, 14.5, -8), V(9, 13.5, -8), 2.4, 0.55);
    for(let x = -12; x <= 12; x += 2.4)B.add(G(M(Bx(1.3, 1.3, 8.4), paint("#c9c5bd", 0.9), x, 16.6, -112)));
    for (const x of [
        -9.5,
        -6,
        6,
        9.5
    ])for (const y of [
        6,
        11
    ])B.add(G(M(Bx(1.1, 1.9, 0.2), paint("#243056", 0.4), x, y, -107.9), M(Cy(0.55, 0.55, 0.2, 10), paint("#243056", 0.4), x, y + 0.95, -107.9, 0, 0, Math.PI / 2), M(Bx(1.5, 0.22, 0.45), paint("#e8e2d6", 0.9), x, y - 1.05, -107.8)));
    for (const x of [
        -3,
        0,
        3
    ])B.add(G(M(Bx(2, 6, 0.15), paint(x ? red : blue, 0.85), x, 11.5, -107.9), M(Cy(0.55, 0.55, 0.2, 12), GOLD(), x, 12.5, -107.8, 0, 0, Math.PI / 2)));
    for (const s of [
        -1,
        1
    ]){
        flagPole(root, B, moving, s * 15, 34.5, -112, 6, 4.5, 2.6, red, s * 7);
        for (const y of [
            8,
            15,
            21
        ])B.add(G(M(Bx(0.8, 1.8, 0.3), paint("#243056", 0.4), s * 15, y, -108.5)));
    }
    flagPole(root, B, moving, 0, 17, -112, 8, 5, 3, gold, 2);
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 9; i++)B.add(G(M(Bx(0.2, 2.4, 1.5), paint("#243056", 0.4), s * 35.9, 5.5, -56 - i * 5), M(Bx(9.8, 1.2, 1.2), paint("#c9c5bd", 0.9), s * 40, 13.1, -56 - i * 5)));
    for(let i = 0; i < 46; i++){
        const x = (r() > 0.5 ? 1 : -1) * (30 + r() * 80), z = -115 - r() * 30;
        B.add(G(M(Cy(0.3, 0.4, 3, 6), DARK(), x, 1.5, z), M(new THREE.IcosahedronGeometry(2 + r() * 1.8, 0), paint([
            "#3f8a4a",
            "#5aa04a",
            "#2f7a45"
        ][i % 3], 0.95, {
            flat: true
        }), x, 4.4, z)));
    }
    balloon(root, moving, [
        -34,
        40,
        -170
    ], 6, "#d8312b", "#f5ecd2");
    balloon(root, moving, [
        42,
        56,
        -220
    ], 7, "#2a56c8", "#f2c230");
    birds(root, moving, [
        -4,
        22,
        -40
    ], 10, 10, 1.1, "#2a2030", 5);
    birds(root, moving, [
        10,
        34,
        -90
    ], 14, 16, 1.5, "#4a4458", 8);
    B.build(root);
    return run(moving);
}
export function dressSea(root) {
    const moving = [], r = rnd(51), sea = (x, z, t)=>{
        let y = 0;
        for (const [kx, kz, a, sp] of [
            [
                0.045,
                0.02,
                1.0,
                0.8
            ],
            [
                0.02,
                0.06,
                0.8,
                1.3
            ],
            [
                -0.07,
                0.04,
                0.5,
                1.9
            ],
            [
                0.11,
                -0.09,
                0.28,
                2.4
            ],
            [
                0.16,
                0.12,
                0.16,
                3.1
            ]
        ])y += a * Math.sin(kx * x + kz * z + t * 1.1 * sp);
        return y * 1.7;
    };
    const B = new Props(), wet = "#3a3a52";
    const foam = new THREE.MeshStandardMaterial({
        color: "#b8d8ff",
        emissive: "#3858a0",
        emissiveIntensity: 0.6,
        roughness: 0.8,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
    });
    const stack = (x, z, s, seed)=>{
        const rr = rnd(seed);
        for(let i = 0; i < 5; i++)B.add(at(rock(s * (0.55 + rr() * 0.6), seed + i, wet), x + (rr() - 0.5) * s * 2, -s * 0.3 + (i === 0 ? s * 0.4 : 0), z + (rr() - 0.5) * s * 2));
        const ring = [];
        for(let i = 0; i < 48; i++){
            const b = new THREE.Mesh(new THREE.SphereGeometry(s * 0.13, 8, 5).scale(1.5, 0.3, 1.5), foam);
            root.add(b);
            ring.push(b);
        }
        moving.push((t)=>ring.forEach((b, i)=>{
                const a = i / ring.length * TAU, px = x + Math.cos(a) * s * 1.6, pz = z + Math.sin(a) * s * 1.6, k = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.7);
                b.position.set(px, sea(px, pz, t) + k * s * 0.08, pz);
                b.scale.setScalar(0.5 + k * 0.8);
            }));
    };
    stack(-27.6, -10.5, 1.9, 61);
    stack(-19, -3, 1.6, 67);
    stack(-6.5, -27.5, 1.1, 71);
    stack(-14, -44, 4, 73);
    stack(30, -62, 6, 79);
    const floaters = [];
    const float = (o, x, z)=>{
        root.add(o);
        floaters.push([
            o,
            x,
            z
        ]);
    };
    for (const [x, z] of [
        [
            -18,
            -10
        ],
        [
            -22,
            -17
        ],
        [
            -13,
            -14
        ],
        [
            -8,
            -30
        ],
        [
            -3,
            -33
        ],
        [
            -10,
            -38
        ],
        [
            -4,
            -22
        ]
    ]){
        const k = Math.floor(r() * 3);
        float(k === 0 ? G(at(barrel(1.3), 0, -0.6, 0)) : k === 1 ? G(at(crate(1.1), 0, -0.5, 0)) : G(M(Bx(3.4, 0.2, 0.5), WOOD()), M(Bx(2.2, 0.18, 0.4), DARK(), 0.4, 0.1, 0.6, 0.5)), x, z);
    }
    const buoy = ()=>G(M(Cy(0.8, 0.95, 1.1, 12), paint("#c8312b", 0.6), 0, 0.2, 0), M(Cy(0.82, 0.86, 0.3, 12), paint("#f5ecd2", 0.6), 0, 0.45, 0), M(Cy(0.07, 0.07, 1.8), IRON(), 0, 1.6, 0), M(Sp(0.28), glow("#ffc050", 3), 0, 2.6, 0), M(new THREE.TorusGeometry(0.4, 0.04, 6, 14), IRON(), 0, 2.6, 0));
    float(buoy(), -20.5, -18);
    float(buoy(), 3, -30);
    moving.push((t)=>floaters.forEach(([o, x, z], i)=>{
            o.position.set(x, sea(x, z, t) + 0.15, z);
            o.rotation.set(Math.sin(t * 1.4 + i) * 0.22, i * 1.3 + t * 0.08, Math.sin(t * 1.1 + i * 2) * 0.22);
        }));
    const lh = G();
    for(let i = 0; i < 6; i++)lh.add(M(Cy(3.2 - (i + 1) * 0.27, 3.2 - i * 0.27, 4, 14), paint(i % 2 ? "#c8312b" : "#e8e2da", 0.8), 0, 6 + i * 4, 0));
    lh.add(M(Cy(2.5, 2.5, 0.6, 14), IRON(), 0, 28.3, 0), M(Cy(1.3, 1.3, 2.4, 10), glow("#ffe0a0", 2.6), 0, 29.8, 0), M(Cn(2.1, 2.2, 10), paint("#8a1f2a", 0.8), 0, 32.1, 0));
    at(lh, 35, -1, -120);
    root.add(lh);
    stack(35, -120, 8, 83);
    const beam = G();
    for (const s of [
        -1,
        1
    ]){
        const c = new THREE.Mesh(new THREE.ConeGeometry(5.5, 55, 16, 1, true), new THREE.MeshBasicMaterial({
            color: "#ffe6b0",
            transparent: true,
            opacity: 0.11,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            fog: false
        }));
        c.rotation.z = s * Math.PI / 2;
        c.position.x = s * 27.5;
        beam.add(c);
    }
    beam.position.set(35, 29, -120);
    root.add(beam);
    moving.push((t)=>{
        beam.rotation.y = t * 0.9 + 0.4;
    });
    for (const [x, z, s] of [
        [
            -95,
            -110,
            9
        ],
        [
            -60,
            -190,
            13
        ],
        [
            95,
            -150,
            11
        ],
        [
            130,
            -60,
            8
        ],
        [
            -120,
            -30,
            7
        ]
    ])stack(x, z, s, Math.round(x));
    birds(root, moving, [
        -4,
        17,
        -44
    ], 9, 10, 1.1, "#e8eefc", 11);
    birds(root, moving, [
        20,
        24,
        -90
    ], 7, 14, 1.4, "#c8d4f0", 12);
    B.build(root);
    return run(moving);
}
