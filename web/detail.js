import * as THREE from "three";
import { pbr, PBR_ON } from "./pbr.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex } from "./paint.js";
import { Batch, paint, DIO, texMat, plankTex } from "./diorama.js";
import { deriveMaps } from "./real.js";
const U = (r, a, b)=>a + r() * (b - a);
const V = (x, y, z)=>new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const mesh = (g, m, cast = true, recv = true)=>{
    const o = new THREE.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = recv;
    return o;
};
const at3 = (o, x, y, z)=>{
    o.position.set(x, y, z);
    return o;
};
const bump = (t, amt, scale = 0.7)=>{
    const n = deriveMaps(t, {
        bump: amt
    }).normalMap;
    n.wrapS = n.wrapT = THREE.RepeatWrapping;
    return {
        normalMap: n,
        normalScale: new THREE.Vector2(scale, scale)
    };
};
export function bar(B, mat, a, b, t = 0.12, t2 = t) {
    const d = new THREE.Vector3().subVectors(b, a), len = d.length();
    if (len < 1e-4) return;
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize());
    B.addGeo(new THREE.BoxGeometry(t, t2, len), mat, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
}
export const STRATA = {
    canyon: [
        "#7a2f6b",
        "#b3406e",
        "#e0603f",
        "#f08a3c",
        "#c24a52",
        "#5a2a6e",
        "#e9a24a",
        "#8f3a64",
        "#d4563f",
        "#3c2060",
        "#6a2a5a",
        "#e8728a",
        "#4a2a70"
    ],
    mesa: [
        "#a8472f",
        "#c9603c",
        "#e08a4f",
        "#8f3d3a",
        "#d9a15a",
        "#b5573a"
    ]
};
export const strataTex = (key = "canyon")=>ctex(`strata|${key}`, 1024, 1024, (g, r)=>{
        const pal = STRATA[key];
        let y = -20;
        while(y < 1040){
            const th = U(r, 3, 24), c = pal[Math.floor(r() * pal.length) % pal.length];
            const k1 = 1 + Math.floor(r() * 3), k2 = 2 + Math.floor(r() * 4), p1 = r() * TAU, p2 = r() * TAU, a1 = U(r, 0.4, 2.2), a2 = U(r, 0.2, 1.2);
            const edge = (x)=>a1 * Math.sin(x / 1024 * TAU * k1 + p1) + a2 * Math.sin(x / 1024 * TAU * k2 + p2);
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(0, y + edge(0));
            for(let x = 0; x <= 1024; x += 16)g.lineTo(x, y + edge(x));
            g.lineTo(1024, y + th + 90);
            g.lineTo(0, y + th + 90);
            g.closePath();
            g.fill();
            g.strokeStyle = "rgba(255,226,190,0.30)";
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(0, y + edge(0) + 1);
            for(let x = 0; x <= 1024; x += 16)g.lineTo(x, y + edge(x) + 1);
            g.stroke();
            g.strokeStyle = "rgba(40,12,44,0.28)";
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(0, y + edge(0) - 2);
            for(let x = 0; x <= 1024; x += 16)g.lineTo(x, y + edge(x) - 2);
            g.stroke();
            y += th;
        }
        for(let i = 0; i < 170; i++){
            const x = U(r, 0, 1024), y0 = U(r, 0, 1024), l = U(r, 60, 280);
            g.strokeStyle = `rgba(36,12,40,${U(r, 0.05, 0.2)})`;
            g.lineWidth = U(r, 1, 5);
            g.beginPath();
            g.moveTo(x, y0);
            g.lineTo(x + U(r, -6, 6), y0 + l);
            g.stroke();
        }
        for(let i = 0; i < 90; i++){
            const x = U(r, 0, 1024), y0 = U(r, 0, 1024), l = U(r, 40, 180);
            g.strokeStyle = `rgba(255,214,170,${U(r, 0.05, 0.16)})`;
            g.lineWidth = U(r, 1, 3);
            g.beginPath();
            g.moveTo(x, y0);
            g.lineTo(x + U(r, -4, 4), y0 + l);
            g.stroke();
        }
        for(let i = 0; i < 2600; i++){
            g.fillStyle = r() > 0.5 ? "rgba(255,230,200,0.12)" : "rgba(30,10,36,0.14)";
            g.fillRect(U(r, 0, 1024), U(r, 0, 1024), U(r, 1, 4), U(r, 1, 3));
        }
    });
export function canyonWall(o) {
    const T = o.tile ?? 36, sd = o.seed ?? 1, L = o.ledge ?? 1;
    const g = new THREE.PlaneGeometry(o.x1 - o.x0, o.y1 - o.y0, Math.max(2, Math.round((o.x1 - o.x0) / 5)), Math.max(2, Math.round((o.y1 - o.y0) / 3)));
    const p = g.attributes.position, uv = g.attributes.uv;
    for(let i = 0; i < p.count; i++){
        const x = p.getX(i) + (o.x0 + o.x1) / 2, y = p.getY(i) + (o.y0 + o.y1) / 2;
        const step = Math.floor(y / 14 + Math.sin(x * 0.021 + sd) * 0.8), terrace = (step % 3 + 3) % 3 * 0.9;
        const d = (Math.sin(x * 0.045 + sd) * 2.4 + Math.sin(x * 0.13 + y * 0.05 + sd * 2) * 1.0 + Math.sin(y * 0.19 + x * 0.03) * 1.2 + terrace) * L;
        p.setXYZ(i, x, y, o.z + o.side * d);
        uv.setXY(i, x / T, y / T);
    }
    g.computeVertexNormals();
    if (PBR_ON) return mesh(g, pbr("strata", {
        tile: T,
        normal: 1.5,
        macro: 0.12,
        side: THREE.DoubleSide
    }));
    const map = strataTex(o.rock ?? "canyon").clone();
    map.needsUpdate = true;
    const m = new THREE.MeshStandardMaterial({
        map,
        roughness: 0.95,
        side: THREE.DoubleSide,
        ...bump(map, 2.4, 0.9)
    });
    m.userData.rich = "tex";
    return mesh(g, m);
}
export const abyss = (w, d, y, col = "#1a3ea8")=>{
    const m = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.18,
        metalness: 0,
        emissive: "#1030a0",
        emissiveIntensity: 0.35
    });
    const o = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, false, true);
    o.position.y = y;
    return o;
};
export function trussBridge(o) {
    const g = new THREE.Group(), B = new Batch(), n = o.bays ?? Math.round(o.len / 6), dx = o.len / n, hw = o.w / 2;
    const steel = paint("#6a5a50", 0.55, {
        metal: 0.35
    }), dark = paint("#3c3430", 0.7), rail = paint("#9aa0a8", 0.35, {
        metal: 0.8
    });
    for (const z of [
        -hw,
        hw
    ]){
        bar(B, steel, V(-o.len / 2, o.h, z), V(o.len / 2, o.h, z), 0.34);
        bar(B, steel, V(-o.len / 2, 0, z), V(o.len / 2, 0, z), 0.34);
        for(let i = 0; i <= n; i++){
            const x = -o.len / 2 + i * dx;
            bar(B, steel, V(x, 0, z), V(x, o.h, z), 0.26);
            if (i < n) {
                bar(B, dark, V(x, 0, z), V(x + dx, o.h, z), 0.16);
                bar(B, dark, V(x + dx, 0, z), V(x, o.h, z), 0.16);
            }
        }
    }
    for(let i = 0; i <= n; i++){
        const x = -o.len / 2 + i * dx;
        bar(B, steel, V(x, o.h, -hw), V(x, o.h, hw), 0.22);
        bar(B, steel, V(x, -0.3, -hw), V(x, -0.3, hw), 0.3);
    }
    if (o.arch) {
        let prev = null;
        for(let i = 0; i <= 24; i++){
            const u = i / 24, x = -o.len / 2 + u * o.len, y = -o.arch * Math.sin(u * Math.PI);
            for (const z of [
                -hw,
                hw
            ]){
                const q = V(x, y - 0.3, z);
                if (prev && z === hw) {}
                if (i % 3 === 0) bar(B, steel, V(x, -0.3, z), q, 0.2);
            }
        }
        for (const z of [
            -hw,
            hw
        ]){
            let a = V(-o.len / 2, -0.3, z);
            for(let i = 1; i <= 24; i++){
                const u = i / 24, b = V(-o.len / 2 + u * o.len, -o.arch * Math.sin(u * Math.PI) - 0.3, z);
                bar(B, steel, a, b, 0.42);
                a = b;
            }
        }
    }
    const sl = paint("#5a4030", 0.9);
    for(let x = -o.len / 2; x < o.len / 2; x += 1.1)B.addGeo(new THREE.BoxGeometry(0.34, 0.2, o.w * 0.78), sl, new THREE.Matrix4().makeTranslation(x, 0.16, 0));
    for (const z of [
        -0.72,
        0.72
    ])bar(B, rail, V(-o.len / 2, 0.34, z), V(o.len / 2, 0.34, z), 0.12, 0.16);
    B.build(g);
    const deck = mesh(new THREE.BoxGeometry(o.len, 0.14, o.w), texMat(plankTex(), o.len / 4, o.w / 4));
    deck.position.y = 0.02;
    g.add(deck);
    return g;
}
export function crane(h = 24, jib = 20) {
    const g = new THREE.Group(), B = new Batch(), yel = paint("#e0a21f", 0.55), blk = paint("#2c2a2e", 0.6), cab = paint("#f0e6c8", 0.5), w = 1.3;
    const C = [
        [
            -w,
            -w
        ],
        [
            w,
            -w
        ],
        [
            w,
            w
        ],
        [
            -w,
            w
        ]
    ];
    for (const [x, z] of C)bar(B, yel, V(x, 0, z), V(x * 0.8, h, z * 0.8), 0.22);
    for(let y = 0; y < h; y += 2.4){
        const k0 = 1 - 0.2 * (y / h), k1 = 1 - 0.2 * ((y + 2.4) / h);
        for(let i = 0; i < 4; i++){
            const [ax, az] = C[i], [bx, bz] = C[(i + 1) % 4];
            bar(B, yel, V(ax * k0, y, az * k0), V(bx * k0, y, bz * k0), 0.1);
            bar(B, yel, V(ax * k0, y, az * k0), V(bx * k1, y + 2.4, bz * k1), 0.08);
        }
    }
    const top = h + 0.8;
    for (const z of [
        -0.5,
        0.5
    ]){
        bar(B, yel, V(-5, top, z), V(jib, top, z), 0.2);
        bar(B, yel, V(-5, top + 1.6, z * 0.2), V(jib, top, z), 0.12);
    }
    for(let x = 0; x < jib; x += 1.8){
        bar(B, yel, V(x, top, -0.5), V(x + 0.9, top + 1.0, 0), 0.08);
        bar(B, yel, V(x + 0.9, top + 1.0, 0), V(x + 1.8, top, 0.5), 0.08);
    }
    bar(B, blk, V(0, top + 4.6, 0), V(-5, top, 0), 0.06);
    bar(B, blk, V(0, top + 4.6, 0), V(jib, top, 0), 0.06);
    bar(B, yel, V(0, top, 0), V(0, top + 4.6, 0), 0.22);
    B.addGeo(new THREE.BoxGeometry(2.2, 1.6, 1.6), blk, new THREE.Matrix4().makeTranslation(-4.4, top - 0.9, 0));
    B.addGeo(new THREE.BoxGeometry(1.6, 1.4, 1.4), cab, new THREE.Matrix4().makeTranslation(1.4, top - 1.2, 1.2));
    bar(B, blk, V(jib * 0.62, top, 0), V(jib * 0.62, top - 7, 0), 0.04);
    B.addGeo(new THREE.BoxGeometry(5.6, 0.34, 0.5), paint("#8a5a34", 0.9), new THREE.Matrix4().makeTranslation(jib * 0.62, top - 7.3, 0));
    B.build(g);
    return g;
}
const pointed = (w, h)=>{
    const s = new THREE.Shape(), r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(-r, h - r * 1.2);
    s.quadraticCurveTo(-r, h - r * 0.2, 0, h);
    s.quadraticCurveTo(r, h - r * 0.2, r, h - r * 1.2);
    s.lineTo(r, 0);
    s.closePath();
    return s;
};
export const glassTex = (kind = "gothic", seed = 1)=>ctex(`glass|${kind}|${seed}`, 512, 1024, (g, r)=>{
        const pal = [
            "#d8322c",
            "#2a56c8",
            "#f2b530",
            "#2f9d58",
            "#8a3fb8",
            "#e8702a",
            "#3cb4d8"
        ];
        g.fillStyle = "#222";
        g.fillRect(0, 0, 512, 1024);
        if (kind === "gothic") {
            const nx = 4, ny = 9, cw = 512 / nx, ch = 1024 / ny;
            for(let j = 0; j < ny; j++)for(let i = 0; i < nx; i++){
                const x = i * cw, y = j * ch, c = pal[Math.floor(r() * pal.length) % pal.length];
                const gr = g.createRadialGradient(x + cw / 2, y + ch / 2, 2, x + cw / 2, y + ch / 2, cw * 0.7);
                gr.addColorStop(0, "#fff6d0");
                gr.addColorStop(0.35, c);
                gr.addColorStop(1, c);
                g.fillStyle = gr;
                g.beginPath();
                g.moveTo(x + cw / 2, y + 3);
                g.lineTo(x + cw - 3, y + ch / 2);
                g.lineTo(x + cw / 2, y + ch - 3);
                g.lineTo(x + 3, y + ch / 2);
                g.closePath();
                g.fill();
                g.fillStyle = pal[Math.floor(r() * 9) % pal.length];
                g.fillRect(x, y, 14, 14);
                g.fillRect(x + cw - 14, y + ch - 14, 14, 14);
            }
        } else {
            const cx = 256, cy = 512, rad = 250;
            for(let ring = 0; ring < 3; ring++){
                const n = 8 * (ring + 1), r0 = rad * (ring / 3), r1 = rad * ((ring + 1) / 3);
                for(let k = 0; k < n; k++){
                    const a0 = k / n * TAU, a1 = (k + 1) / n * TAU;
                    g.fillStyle = pal[(k + ring * 2) % pal.length];
                    g.beginPath();
                    g.arc(cx, cy, r1 - 4, a0 + 0.02, a1 - 0.02);
                    g.arc(cx, cy, r0 + 4, a1 - 0.02, a0 + 0.02, true);
                    g.closePath();
                    g.fill();
                }
            }
            g.fillStyle = "#f2b530";
            g.beginPath();
            g.arc(cx, cy, 28, 0, TAU);
            g.fill();
        }
        g.fillStyle = "rgba(255,255,255,0.08)";
        for(let i = 0; i < 300; i++)g.fillRect(U(r, 0, 512), U(r, 0, 1024), U(r, 1, 3), U(r, 1, 3));
    });
export function gothicWindow(w = 2.2, h = 5.4, seed = 1) {
    const g = new THREE.Group(), map = glassTex("gothic", seed);
    const sg = new THREE.ShapeGeometry(pointed(w, h), 12), p = sg.attributes.position, uv = sg.attributes.uv;
    for(let i = 0; i < p.count; i++)uv.setXY(i, (p.getX(i) + w / 2) / w, p.getY(i) / h);
    const gm = new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 1.6,
        roughness: 0.4,
        side: THREE.DoubleSide,
        toneMapped: true
    });
    g.add(mesh(sg, gm, false, false));
    const fr = pointed(w + 0.7, h + 0.45);
    fr.holes.push(new THREE.Path(pointed(w, h).getPoints(12).reverse()));
    const fg = new THREE.ExtrudeGeometry(fr, {
        depth: 0.35,
        bevelEnabled: false,
        curveSegments: 12
    });
    fg.translate(0, -0.05, -0.2);
    g.add(mesh(fg, paint("#8f8a86", 0.95)));
    const mul = paint("#6c6764", 0.95);
    g.add(at3(mesh(new THREE.BoxGeometry(0.1, h * 0.8, 0.14), mul), 0, h * 0.4, 0.02));
    g.add(at3(mesh(new THREE.BoxGeometry(w, 0.1, 0.14), mul), 0, h * 0.55, 0.02));
    return g;
}
export function roseWindow(rad = 1.6, seed = 2) {
    const g = new THREE.Group(), map = glassTex("rose", seed);
    const gm = new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 1.5,
        roughness: 0.4,
        side: THREE.DoubleSide
    });
    const c = new THREE.CircleGeometry(rad, 40), uv = c.attributes.uv, p = c.attributes.position;
    for(let i = 0; i < p.count; i++)uv.setXY(i, 0.5 + p.getX(i) / rad * 0.49, 0.5 + p.getY(i) / rad * 0.245);
    g.add(mesh(c, gm, false, false));
    g.add(at3(mesh(new THREE.TorusGeometry(rad + 0.12, 0.16, 8, 40), paint("#8f8a86", 0.95)), 0, 0, 0.02));
    return g;
}
export const quiltTex = (col = "#a8231f")=>ctex(`quilt|${col}`, 512, 512, (g, r)=>{
        g.fillStyle = col;
        g.fillRect(0, 0, 512, 512);
        const n = 4, s = 512 / n;
        for(let j = -1; j <= n; j++)for(let i = -1; i <= n; i++){
            const cx = i * s + (j % 2 ? s / 2 : 0), cy = j * s * 0.5 + s / 2;
            const gr = g.createRadialGradient(cx, cy, 2, cx, cy, s * 0.55);
            gr.addColorStop(0, "rgba(255,120,110,0.38)");
            gr.addColorStop(1, "rgba(30,0,0,0.30)");
            g.fillStyle = gr;
            g.beginPath();
            g.moveTo(cx, cy - s / 2);
            g.lineTo(cx + s / 2, cy);
            g.lineTo(cx, cy + s / 2);
            g.lineTo(cx - s / 2, cy);
            g.closePath();
            g.fill();
            g.strokeStyle = "rgba(40,0,0,0.55)";
            g.lineWidth = 3;
            g.stroke();
            g.fillStyle = "#e9b83a";
            g.beginPath();
            g.arc(cx, cy, 5, 0, TAU);
            g.fill();
            g.fillStyle = "rgba(255,255,230,0.8)";
            g.beginPath();
            g.arc(cx - 1.5, cy - 1.5, 1.8, 0, TAU);
            g.fill();
        }
        for(let i = 0; i < 1400; i++){
            g.fillStyle = r() > 0.5 ? "rgba(255,160,150,0.08)" : "rgba(40,0,0,0.10)";
            g.fillRect(U(r, 0, 512), U(r, 0, 512), 2, 2);
        }
    });
export const rugTex = (field = "#1d2f6f", a = "#c8312b", b = "#e9b83a")=>ctex(`rug|${field}|${a}|${b}`, 512, 1024, (g, r)=>{
        g.fillStyle = field;
        g.fillRect(0, 0, 512, 1024);
        for (const [x, w, c] of [
            [
                0,
                26,
                a
            ],
            [
                26,
                10,
                b
            ],
            [
                40,
                8,
                "#122050"
            ],
            [
                464,
                8,
                "#122050"
            ],
            [
                476,
                10,
                b
            ],
            [
                486,
                26,
                a
            ]
        ]){
            g.fillStyle = c;
            g.fillRect(x, 0, w, 1024);
        }
        for(let y = 0; y < 1024; y += 128){
            const cx = 256, cy = y + 64;
            for (const [k, c] of [
                [
                    110,
                    a
                ],
                [
                    84,
                    b
                ],
                [
                    58,
                    field
                ],
                [
                    34,
                    a
                ]
            ]){
                g.fillStyle = c;
                g.beginPath();
                g.moveTo(cx, cy - k);
                g.lineTo(cx + k * 0.8, cy);
                g.lineTo(cx, cy + k);
                g.lineTo(cx - k * 0.8, cy);
                g.closePath();
                g.fill();
            }
        }
        for(let i = 0; i < 4000; i++){
            g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,20,0.07)";
            g.fillRect(U(r, 0, 512), U(r, 0, 1024), 2, 3);
        }
    });
export const pitTex = (base = "#8e93a0")=>ctex(`pit|${base}`, 512, 512, (g, r)=>{
        g.fillStyle = base;
        g.fillRect(0, 0, 512, 512);
        for(let i = 0; i < 90; i++){
            const x = U(r, 0, 512), y = U(r, 0, 512), rad = U(r, 20, 70), gr = g.createRadialGradient(x, y, 0, x, y, rad);
            gr.addColorStop(0, r() > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(20,24,40,0.14)");
            gr.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = gr;
            g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        for(let i = 0; i < 700; i++){
            const x = U(r, 0, 512), y = U(r, 0, 512), rad = U(r, 1, 4);
            g.fillStyle = "rgba(20,22,34,0.35)";
            g.beginPath();
            g.arc(x, y, rad, 0, TAU);
            g.fill();
            g.fillStyle = "rgba(255,255,255,0.18)";
            g.beginPath();
            g.arc(x - 0.8, y - 0.8, rad * 0.5, 0, TAU);
            g.fill();
        }
        for(let i = 0; i < 40; i++){
            g.fillStyle = "rgba(90,130,70,0.16)";
            g.beginPath();
            g.arc(U(r, 0, 512), U(r, 300, 512), U(r, 4, 16), 0, TAU);
            g.fill();
        }
    });
const scaleTex = ()=>ctex("scales", 256, 256, (g)=>{
        g.fillStyle = "#555";
        g.fillRect(0, 0, 256, 256);
        const s = 32;
        for(let j = -1; j < 9; j++)for(let i = -1; i < 9; i++){
            const cx = i * s + (j % 2 ? s / 2 : 0), cy = j * s * 0.72, gr = g.createRadialGradient(cx, cy - 4, 2, cx, cy, s * 0.62);
            gr.addColorStop(0, "#f2f2f2");
            gr.addColorStop(0.8, "#9a9a9a");
            gr.addColorStop(1, "#303030");
            g.fillStyle = gr;
            g.beginPath();
            g.arc(cx, cy, s * 0.56, 0, TAU);
            g.fill();
        }
    });
let GOLD = null;
const goldMat = ()=>GOLD ?? (GOLD = (()=>{
        const t = scaleTex();
        const m = new THREE.MeshStandardMaterial({
            color: "#e2ac28",
            metalness: 0.82,
            roughness: 0.36,
            ...bump(t, 3.5, 1.1)
        });
        m.normalMap.repeat.set(2, 2);
        return m;
    })());
export function dragonHead(s = 1) {
    const g = new THREE.Group(), gold = goldMat(), tooth = paint("#f4ecd8", 0.4), dark = paint("#4a1210", 0.5), eye = paint("#1a0a06", 0.2), bronze = new THREE.MeshStandardMaterial({
        color: "#a8672a",
        metalness: 0.9,
        roughness: 0.3
    });
    const E = (r, sx, sy, sz, x, y, z, m = gold, rz = 0)=>{
        const o = mesh(new THREE.SphereGeometry(r, 24, 16), m, true, true);
        o.scale.set(sx, sy, sz);
        o.position.set(x, y, z);
        o.rotation.z = rz;
        g.add(o);
        return o;
    };
    E(0.5, 1.5, 0.62, 0.72, 0, 0, 0);
    E(0.4, 1.5, 0.5, 0.6, 0.9, -0.04, 0, gold, -0.06);
    E(0.07, 1, 1, 1, 1.5, 0.12, 0.16);
    E(0.07, 1, 1, 1, 1.5, 0.12, -0.16);
    E(0.42, 1.7, 0.26, 0.55, 0.62, -0.42, 0, gold, -0.34);
    E(0.34, 1.3, 0.1, 0.4, 0.75, -0.3, 0, dark, -0.3);
    for (const z of [
        -1,
        1
    ]){
        E(0.1, 1, 1, 1, 0.34, 0.24, 0.4 * z, eye);
        E(0.15, 1, 0.55, 1, 0.34, 0.24, 0.37 * z, paint("#f2d24a", 0.3));
        const h = mesh(new THREE.ConeGeometry(0.1, 0.9, 10), gold);
        h.position.set(-0.4, 0.5, 0.32 * z);
        h.rotation.set(0.35 * z, 0, 1.15);
        g.add(h);
        const h2 = mesh(new THREE.ConeGeometry(0.07, 0.55, 8), gold);
        h2.position.set(-0.05, 0.42, 0.42 * z);
        h2.rotation.set(0.5 * z, 0, 0.9);
        g.add(h2);
        for(let i = 0; i < 5; i++){
            const t = mesh(new THREE.ConeGeometry(0.045, 0.2, 6), tooth);
            t.position.set(0.55 + i * 0.2, -0.12, 0.22 * z * (1 - i * 0.08));
            t.rotation.z = Math.PI;
            g.add(t);
            const t2 = mesh(new THREE.ConeGeometry(0.04, 0.17, 6), tooth);
            t2.position.set(0.5 + i * 0.2, -0.5 + i * 0.045, 0.2 * z * (1 - i * 0.08));
            g.add(t2);
        }
    }
    for(let i = 0; i < 6; i++){
        const sp = mesh(new THREE.ConeGeometry(0.06 - i * 0.004, 0.32 - i * 0.02, 8), gold);
        sp.position.set(0.35 - i * 0.22, 0.4 - i * 0.02, 0);
        sp.rotation.z = -0.2;
        g.add(sp);
    }
    const neck = mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.1, 20), gold);
    neck.rotation.z = Math.PI / 2;
    neck.position.set(-0.95, -0.04, 0);
    g.add(neck);
    const ball = mesh(new THREE.SphereGeometry(0.17, 20, 14), bronze);
    ball.position.set(0.95, -0.17, 0);
    g.add(ball);
    g.scale.setScalar(s);
    return g;
}
export function stoneJar(s = 1) {
    const g = new THREE.Group(), t = pitTex("#4f7f78");
    const prof = [
        [
            0.0,
            0
        ],
        [
            1.0,
            0
        ],
        [
            1.28,
            0.28
        ],
        [
            1.5,
            1.0
        ],
        [
            1.44,
            1.7
        ],
        [
            1.14,
            2.3
        ],
        [
            0.74,
            2.58
        ],
        [
            0.0,
            2.62
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const m = new THREE.MeshStandardMaterial({
        map: t,
        roughness: 0.95,
        ...bump(t, 2.2, 0.6)
    });
    g.add(mesh(new THREE.LatheGeometry(prof, 40), m));
    const lid = [
        [
            0.0,
            2.5
        ],
        [
            0.8,
            2.55
        ],
        [
            0.86,
            2.7
        ],
        [
            0.5,
            2.98
        ],
        [
            0.18,
            3.06
        ],
        [
            0.14,
            3.3
        ],
        [
            0.0,
            3.34
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    g.add(mesh(new THREE.LatheGeometry(lid, 32), m));
    const band = mesh(new THREE.TorusGeometry(1.48, 0.06, 8, 40), m);
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.0;
    g.add(band);
    g.scale.setScalar(s);
    return g;
}
export function jarOfDragons(n = 8, s = 1) {
    const g = new THREE.Group();
    g.add(stoneJar(s));
    for(let i = 0; i < n; i++){
        const a = i / n * TAU + 0.2, h = dragonHead(0.75 * s);
        h.position.set(Math.cos(a) * 1.5 * s, 1.45 * s, -Math.sin(a) * 1.5 * s);
        h.rotation.y = a;
        h.rotation.z = -0.12;
        g.add(h);
        const f = frog(s);
        const r2 = 3.15 * s;
        f.position.set(Math.cos(a) * r2, 0, -Math.sin(a) * r2);
        f.rotation.y = a + Math.PI;
        g.add(f);
    }
    return g;
}
export function frog(s = 1) {
    const g = new THREE.Group(), t = pitTex("#6da83c"), m = new THREE.MeshStandardMaterial({
        map: t,
        roughness: 0.95,
        ...bump(t, 2, 0.6)
    }), dk = paint("#22242e", 0.6);
    const E = (r, sx, sy, sz, x, y, z, mm = m)=>{
        const o = mesh(new THREE.SphereGeometry(r, 18, 14), mm);
        o.scale.set(sx, sy, sz);
        o.position.set(x, y, z);
        g.add(o);
        return o;
    };
    E(0.42, 1.1, 0.8, 0.95, 0, 0.36, 0);
    E(0.3, 1.1, 0.8, 1.0, 0.42, 0.52, 0);
    E(0.2, 1.2, 0.35, 0.8, 0.58, 0.72, 0, dk);
    for (const z of [
        -1,
        1
    ]){
        E(0.1, 1, 1, 1, 0.5, 0.78, 0.2 * z);
        E(0.05, 1, 1, 1, 0.55, 0.82, 0.22 * z, dk);
        E(0.16, 1.4, 0.5, 0.7, -0.1, 0.16, 0.38 * z);
        E(0.12, 1.6, 0.4, 0.6, 0.45, 0.08, 0.3 * z);
    }
    g.scale.setScalar(s);
    return g;
}
export function soldierCrowd(o) {
    const r = (()=>{
        let s = (o.seed ?? 3) * 9301 + 49297;
        return ()=>((s = s * 16807 % 2147483647) - 1) / 2147483646;
    })();
    const col = (g, hex)=>{
        const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3);
        for(let i = 0; i < a.length; i += 3){
            a[i] = c.r;
            a[i + 1] = c.g;
            a[i + 2] = c.b;
        }
        g.setAttribute("color", new THREE.BufferAttribute(a, 3));
        return g;
    };
    const ng = (g)=>{
        const q = g.toNonIndexed();
        for (const k of Object.keys(q.attributes))if (![
            "position",
            "normal",
            "uv",
            "color"
        ].includes(k)) q.deleteAttribute(k);
        return q;
    };
    const body = mergeGeometries([
        ng(col(new THREE.CylinderGeometry(0.2, 0.27, 0.95, 6).translate(0, 0.48, 0), "#ffffff")),
        ng(col(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 3).translate(0.3, 1.05, 0), "#6a6a70")),
        ng(col(new THREE.ConeGeometry(0.06, 0.22, 4).translate(0.3, 2.2, 0), "#d8dce4"))
    ]);
    const head = mergeGeometries([
        ng(col(new THREE.SphereGeometry(0.17, 7, 5).translate(0, 1.12, 0), "#f2e2c8")),
        ng(col(new THREE.SphereGeometry(0.19, 7, 4, 0, TAU, 0, Math.PI * 0.55).translate(0, 1.18, 0), "#8a8f9a"))
    ]);
    const n = o.cols * o.rows, gap = o.gap ?? 0.85, pal = (o.colors ?? [
        "#c8312b",
        "#8a1f2a",
        "#1d2f6f"
    ]).map((c)=>new THREE.Color(c));
    const bm = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.8
    }), n), hm = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.7
    }), n);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
    let k = 0;
    for(let j = 0; j < o.rows; j++)for(let i = 0; i < o.cols; i++){
        P.set((o.x ?? 0) + (i - o.cols / 2) * gap + U(r, -0.06, 0.06), 0, (o.z ?? 0) - j * gap * 1.05 + U(r, -0.06, 0.06));
        Q.setFromAxisAngle(V(0, 1, 0), U(r, -0.08, 0.08));
        const sc = U(r, 0.94, 1.06);
        S.set(sc, sc * U(r, 0.97, 1.04), sc);
        M.compose(P, Q, S);
        bm.setMatrixAt(k, M);
        hm.setMatrixAt(k, M);
        bm.setColorAt(k, pal[(Math.floor(j / 3) + (i % 7 === 0 ? 1 : 0)) % pal.length].clone().multiplyScalar(U(r, 0.85, 1.1)));
        k++;
    }
    bm.castShadow = hm.castShadow = true;
    bm.receiveShadow = hm.receiveShadow = true;
    bm.frustumCulled = hm.frustumCulled = false;
    const g = new THREE.Group();
    g.add(bm, hm);
    return g;
}
export function galleon() {
    const g = new THREE.Group(), L = 16, N = 22, M = 14;
    const pos = [], idx = [];
    const beam = (u)=>2.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)), 0.7) * (u > 0.82 ? 1 - (u - 0.82) * 3.3 : 1);
    const keel = (u)=>-1.6 * (1 - Math.pow(Math.abs(u - 0.42) * 1.5, 2.2)) - 0.1, top = (u)=>1.2 + (u < 0.2 ? 0.9 * (1 - u / 0.2) : 0) + (u > 0.75 ? 1.1 * ((u - 0.75) / 0.25) : 0);
    for(let i = 0; i <= N; i++){
        const u = i / N, x = (u - 0.5) * L, bm = Math.max(0.05, beam(u));
        for(let j = 0; j <= M; j++){
            const a = j / M * Math.PI, y = keel(u) + (top(u) - keel(u)) * (1 - Math.cos(a) * 0 - 0) * Math.pow(Math.sin(a * 0.5 + Math.PI / 2 - Math.PI / 2 + 0), 0) * 0;
            const t = j / M, z = bm * Math.sin(t * Math.PI) * (t < 0.5 ? 1 : 1) * (j === 0 || j === M ? 1 : 1);
            const side = t < 0.5 ? -1 : 1, depth = Math.sin(Math.min(t, 1 - t) * Math.PI);
            pos.push(x, keel(u) + (top(u) - keel(u)) * Math.pow(1 - Math.min(1, Math.abs(1 - 2 * Math.abs(t - 0.5) * 1)), 1) * 0 + (top(u) - keel(u)) * (1 - Math.pow(1 - Math.min(t, 1 - t) * 2, 2)), side * bm * Math.pow(Math.min(1, depth * 1.35), 0.8) * 1);
            void y;
            void z;
        }
    }
    for(let i = 0; i < N; i++)for(let j = 0; j < M; j++){
        const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
    }
    const hg = new THREE.BufferGeometry();
    hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    hg.setIndex(idx);
    hg.computeVertexNormals();
    const hull = new THREE.MeshStandardMaterial({
        color: "#a53030",
        roughness: 0.65,
        side: THREE.DoubleSide
    });
    g.add(mesh(hg, hull));
    const wood = paint("#b9814d", 0.8), dkw = paint("#5a3a24", 0.85), cream = paint("#f0e2c0", 0.6);
    const deck = mesh(new THREE.BoxGeometry(L * 0.78, 0.1, 4.6), texMat(plankTex("#b9814d"), 5, 1.2));
    deck.position.set(-0.4, 1.28, 0);
    g.add(deck);
    for (const z of [
        -1,
        1
    ]){
        const rl = mesh(new THREE.BoxGeometry(L * 0.72, 0.5, 0.12), dkw);
        rl.position.set(-0.4, 1.6, 2.3 * z);
        g.add(rl);
    }
    const castle = mesh(new THREE.BoxGeometry(4.2, 2.6, 4.6), dkw);
    castle.position.set(-5.2, 2.5, 0);
    g.add(castle);
    const win = new THREE.MeshStandardMaterial({
        color: "#f6c36a",
        emissive: "#ffb04a",
        emissiveIntensity: 2.2
    });
    for (const z of [
        -1.3,
        0,
        1.3
    ]){
        const w = mesh(new THREE.BoxGeometry(0.06, 0.6, 0.7), win, false, false);
        w.position.set(-3.08, 2.7, z);
        g.add(w);
    }
    const rd = mesh(new THREE.BoxGeometry(4.6, 0.2, 5.0), hull);
    rd.position.set(-5.2, 3.9, 0);
    g.add(rd);
    const mastAt = [
        [
            -1.2,
            11
        ],
        [
            2.8,
            12.5
        ],
        [
            -4.6,
            8
        ]
    ];
    const sailTex = ctex("sailstripes", 256, 256, (c)=>{
        c.fillStyle = "#f2ead8";
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = "#c8312b";
        for(let i = 0; i < 8; i += 2)c.fillRect(i * 32, 0, 32, 256);
        c.fillStyle = "rgba(0,0,0,0.06)";
        for(let i = 0; i < 400; i++)c.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    });
    const sailM = new THREE.MeshStandardMaterial({
        map: sailTex,
        roughness: 0.9,
        side: THREE.DoubleSide
    });
    mastAt.forEach(([x, h], k)=>{
        const m = mesh(new THREE.CylinderGeometry(0.12, 0.2, h, 8), dkw);
        m.position.set(x, 1.2 + h / 2, 0);
        g.add(m);
        for(let t = 0; t < (k === 2 ? 1 : 2); t++){
            const yy = 1.2 + h * (0.42 + t * 0.4), w = (k === 2 ? 3.8 : 5.4) - t * 1.0, hgt = h * 0.34;
            const yard = mesh(new THREE.CylinderGeometry(0.06, 0.06, w + 0.6, 6), dkw);
            yard.rotation.x = Math.PI / 2;
            yard.position.set(x, yy + hgt, 0);
            g.add(yard);
            const sg = new THREE.PlaneGeometry(hgt * 0.0 + hgt, w, 8, 8), sp = sg.attributes.position;
            for(let i = 0; i < sp.count; i++){
                const u = sp.getX(i) / hgt + 0.5;
                sp.setZ(i, Math.sin(u * Math.PI) * 0.7);
            }
            sg.computeVertexNormals();
            const s = mesh(sg, sailM, true, true);
            s.rotation.set(0, Math.PI / 2, 0);
            s.rotation.order = "YXZ";
            s.position.set(x + 0.1, yy + hgt / 2, 0);
            s.rotation.z = Math.PI / 2;
            g.add(s);
        }
    });
    const B = new Batch(), rope = paint("#2a2420", 0.9);
    for (const z of [
        -1.8,
        1.8
    ])for (const [x, h] of mastAt){
        bar(B, rope, V(x, 1.2 + h * 0.9, 0), V(x - 0.4, 1.5, z), 0.04);
        bar(B, rope, V(x, 1.2 + h * 0.9, 0), V(x + 0.9, 1.5, z), 0.04);
    }
    bar(B, rope, V(-1.2, 12.0, 0), V(7.5, 2.4, 0), 0.05);
    bar(B, rope, V(2.8, 13.5, 0), V(7.5, 2.6, 0), 0.05);
    bar(B, rope, V(2.8, 13.5, 0), V(-4.6, 9.0, 0), 0.05);
    bar(B, dkw, V(6.0, 1.6, 0), V(9.6, 3.0, 0), 0.22);
    B.build(g);
    const lanternM = new THREE.MeshStandardMaterial({
        color: "#ffd98a",
        emissive: "#ffb040",
        emissiveIntensity: 3
    });
    for (const [x, y, z] of [
        [
            -7.2,
            4.4,
            1.9
        ],
        [
            -7.2,
            4.4,
            -1.9
        ],
        [
            4.6,
            2.1,
            0
        ],
        [
            -1.2,
            9.6,
            0.3
        ]
    ]){
        const l = mesh(new THREE.SphereGeometry(0.18, 10, 8), lanternM, false, false);
        l.position.set(x, y, z);
        g.add(l);
    }
    const fl = mesh(new THREE.PlaneGeometry(1.6, 0.9, 6, 1), paint("#c8312b", 0.8));
    fl.position.set(-1.2 + 0.8, 12.6, 0);
    fl.material.side = THREE.DoubleSide;
    g.add(fl);
    void cream;
    void wood;
    return g;
}
export function seaSurface(o = {}) {
    const S = o.size ?? 400, N = o.cells ?? 150, A = o.amp ?? 1.6;
    const g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, base = p.array.slice();
    const col = new Float32Array(p.count * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const W = [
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
    ];
    const m = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.3,
        metalness: 0.05,
        emissive: "#0a2c9a",
        emissiveIntensity: 0.55
    });
    const c0 = new THREE.Color("#0b2fa0"), c1 = new THREE.Color("#2f80f2"), c2 = new THREE.Color("#a6e0ff"), c3 = new THREE.Color("#f2fbff"), tmp = new THREE.Color();
    const tick = (t)=>{
        for(let i = 0; i < p.count; i++){
            const x = base[i * 3], z = base[i * 3 + 2];
            let y = 0;
            for (const [kx, kz, a, sp] of W)y += a * Math.sin(kx * x + kz * z + t * sp);
            y *= A;
            p.setY(i, y);
            const h = y / (A * 2.2), foam = Math.max(0, h - 0.52) * 4.2 + Math.max(0, Math.sin(x * 0.31 + t * 0.7) * Math.sin(z * 0.27) - 0.78) * 1.4;
            tmp.copy(c0).lerp(c1, Math.min(1, Math.max(0, h * 1.5 + 0.35))).lerp(c2, Math.min(1, Math.max(0, h - 0.35) * 2)).lerp(c3, Math.min(1, foam));
            col[i * 3] = tmp.r;
            col[i * 3 + 1] = tmp.g;
            col[i * 3 + 2] = tmp.b;
        }
        p.needsUpdate = true;
        g.attributes.color.needsUpdate = true;
        g.computeVertexNormals();
    };
    tick(0);
    const o2 = mesh(g, m, false, true);
    o2.frustumCulled = false;
    return {
        mesh: o2,
        tick
    };
}
export function wavePiece(o = {}) {
    const h = o.h ?? 22, len = o.len ?? 90, s = new THREE.Shape();
    s.moveTo(-h * 1.6, 0);
    s.bezierCurveTo(-h * 1.1, h * 0.1, -h * 0.5, h * 0.6, -h * 0.1, h * 0.95);
    s.bezierCurveTo(h * 0.25, h * 1.15, h * 0.62, h * 1.0, h * 0.62, h * 0.72);
    s.bezierCurveTo(h * 0.55, h * 0.56, h * 0.3, h * 0.62, h * 0.12, h * 0.7);
    s.bezierCurveTo(h * 0.2, h * 0.45, h * 0.12, h * 0.2, h * 0.3, 0);
    s.lineTo(-h * 1.6, 0);
    const eg = new THREE.ExtrudeGeometry(s, {
        depth: len,
        bevelEnabled: true,
        bevelThickness: 1.5,
        bevelSize: 1.2,
        bevelSegments: 3,
        curveSegments: 24
    });
    eg.translate(0, -h * 0.05, -len / 2);
    const ep = eg.attributes.position, ec = new Float32Array(ep.count * 3), lo = new THREE.Color("#10266a"), hi = new THREE.Color("#7fc0ff"), cc = new THREE.Color();
    for(let i = 0; i < ep.count; i++){
        const x = ep.getX(i), y = ep.getY(i), z = ep.getZ(i), up = Math.min(1, Math.max(0, y / h)), ny = y * (1 + 0.22 * Math.sin(z * 0.19) + 0.1 * Math.sin(z * 0.53 + 1));
        ep.setY(i, ny);
        cc.copy(lo).lerp(hi, Math.min(1, Math.max(0, up * up + 0.18 * Math.sin(z * 0.9 + x * 0.35) * up)));
        ec.set([
            cc.r,
            cc.g,
            cc.b
        ], i * 3);
    }
    eg.setAttribute("color", new THREE.BufferAttribute(ec, 3));
    eg.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({
        vertexColors: true,
        emissive: "#0b1c55",
        emissiveIntensity: 0.3,
        roughness: 0.3,
        side: THREE.DoubleSide
    });
    const w = mesh(eg, m, false, true);
    const g = new THREE.Group();
    g.add(w);
    return g;
}
export function rain(count = 1400, box = [
    60,
    40,
    60
]) {
    const pos = new Float32Array(count * 6), seed = Array.from({
        length: count
    }, (_, i)=>[
            Math.sin(i * 12.9898) * 43758.5453 % 1,
            Math.sin(i * 78.233) * 43758.5453 % 1,
            Math.sin(i * 39.425) * 43758.5453 % 1
        ].map((v)=>v - Math.floor(v)));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const ls = new THREE.LineSegments(g, new THREE.LineBasicMaterial({
        color: "#c4d6ff",
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        fog: false
    }));
    ls.frustumCulled = false;
    const tick = (t, c)=>{
        for(let i = 0; i < count; i++){
            const [a, b, d] = seed[i], y = ((b - t * (0.9 + a * 0.5) * 0.9) % 1 + 1) % 1;
            const x = c.x + (a - 0.5) * box[0] + (1 - y) * 3, yy = c.y - box[1] * 0.5 + y * box[1], z = c.z + (d - 0.5) * box[2];
            pos.set([
                x,
                yy,
                z,
                x - 0.28,
                yy + 1.5,
                z
            ], i * 6);
        }
        g.attributes.position.needsUpdate = true;
    };
    return {
        mesh: ls,
        tick
    };
}
export function lightShaft(a, b, rA = 0.5, rB = 12, color = "#bfd2ff", k = 0.5) {
    const len = a.distanceTo(b), g = new THREE.CylinderGeometry(rA, rB, len, 28, 8, true), p = g.attributes.position, c = new Float32Array(p.count * 3), cc = new THREE.Color(color);
    for(let i = 0; i < p.count; i++){
        const u = 1 - (p.getY(i) / len + 0.5), f = k * Math.pow(Math.sin(Math.min(1, u * 1.1) * Math.PI), 0.8) * (1 - u * 0.5);
        c[i * 3] = cc.r * f;
        c[i * 3 + 1] = cc.g * f;
        c[i * 3 + 2] = cc.b * f;
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
    }));
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), new THREE.Vector3().subVectors(a, b).normalize());
    m.frustumCulled = false;
    return m;
}
export const palette = DIO;
