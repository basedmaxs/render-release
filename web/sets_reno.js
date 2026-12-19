import * as THREE from "three";
import { paint } from "./diorama.js";
import { ctex, rng } from "./paint.js";
import { pbr } from "./pbr.js";
import { inked } from "./ink.js";
import { crowdBob } from "./seafx.js";
const TAU = Math.PI * 2;
const mesh = (g, m, cast = true, recv = true)=>{
    const o = new THREE.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = recv;
    return o;
};
const box = (w, h, d, m, x, y, z, ry = 0, cast = true)=>{
    const o = mesh(new THREE.BoxGeometry(w, h, d), m, cast);
    o.position.set(x, y, z);
    o.rotation.y = ry;
    return o;
};
const cyl = (rt, rb, h, m, x, y, z, seg = 24, rx = 0, rz = 0)=>{
    const o = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z);
    o.rotation.set(rx, 0, rz);
    return o;
};
const M = (hex, rough = 0.8, o = {})=>paint(hex, rough, o);
const glow = (hex, ei = 1)=>paint(hex, 0.4, {
        emissive: hex,
        ei
    });
const put = (g, m, x, y, z)=>{
    m.position.set(x, y, z);
    g.add(m);
};
const group = (root, at)=>{
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    return g;
};
const lamp = (rig, at, p, color, intensity, range, per, halo)=>rig.add({
        pos: [
            at[0] + p[0],
            at[1] + p[1],
            at[2] + p[2]
        ],
        color,
        intensity,
        range,
        per: per,
        ...halo ? {
            halo: {
                size: halo
            }
        } : {}
    });
const NIGHT = {
    night: {
        k: 1
    }
}, INDOOR = {
    indoor: {
        k: 1
    }
}, DAY = {
    day: {
        k: 1
    }
};
function land(g, ground, seed, hill, size = 300) {
    const plane = mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), ground, false, true);
    plane.position.y = -0.45;
    g.add(plane);
    const r = rng(seed), m = M(hill, 1);
    for(let i = 0; i < 22; i++){
        const a = i / 22 * TAU + r() * 0.2, d = 110 + r() * 40, w = 30 + r() * 34, h = 7 + r() * 18, c = mesh(new THREE.SphereGeometry(1, 16, 8), m, false, false);
        c.scale.set(w, h, w * 0.8);
        c.position.set(Math.sin(a) * d, -h * 0.3, Math.cos(a) * d);
        g.add(c);
    }
}
const nightView = ()=>ctex("reno|nightview", 1024, 256, (g, r)=>{
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, "#0a1030");
        gr.addColorStop(0.55, "#1a2a58");
        gr.addColorStop(1, "#2c3c6c");
        g.fillStyle = gr;
        g.fillRect(0, 0, 1024, 256);
        for(let i = 0; i < 220; i++){
            g.fillStyle = `rgba(255,${200 + Math.floor(r() * 40)},${120 + Math.floor(r() * 60)},${0.35 + r() * 0.5})`;
            g.fillRect(r() * 1024, 90 + r() * 90, 2 + r() * 3, 2 + r() * 2);
        }
        g.fillStyle = "#0b1022";
        g.fillRect(0, 196, 1024, 60);
        g.fillStyle = "#121a36";
        g.fillRect(0, 120, 1024, 22);
        for(let x = 40; x < 1024; x += 150){
            g.fillStyle = "#070a16";
            g.fillRect(x - 3, 130, 6, 80);
            const gl = g.createRadialGradient(x, 128, 2, x, 128, 60);
            gl.addColorStop(0, "rgba(255,230,150,0.95)");
            gl.addColorStop(1, "rgba(255,200,100,0)");
            g.fillStyle = gl;
            g.fillRect(x - 60, 70, 120, 120);
        }
    });
const dawnView = ()=>ctex("reno|dawnview", 1024, 512, (g, r)=>{
        const gr = g.createLinearGradient(0, 0, 0, 512);
        gr.addColorStop(0, "#7fb4ee");
        gr.addColorStop(0.55, "#f7d9a0");
        gr.addColorStop(1, "#f19a62");
        g.fillStyle = gr;
        g.fillRect(0, 0, 1024, 512);
        const sun = g.createRadialGradient(700, 330, 4, 700, 330, 120);
        sun.addColorStop(0, "rgba(255,250,220,1)");
        sun.addColorStop(1, "rgba(255,200,120,0)");
        g.fillStyle = sun;
        g.fillRect(500, 130, 400, 400);
        for(let layer = 0; layer < 3; layer++){
            g.fillStyle = [
                "#c2a3a0",
                "#8d82a6",
                "#4e4a74"
            ][layer];
            let x = -20;
            while(x < 1030){
                const w = 36 + r() * 60, h = 70 + layer * 40 + r() * 150;
                g.fillRect(x, 512 - h - layer * 20, w, h + layer * 20);
                x += w + 4 + r() * 6;
            }
        }
        g.fillStyle = "rgba(255,240,200,0.7)";
        for(let i = 0; i < 160; i++)g.fillRect(r() * 1024, 300 + r() * 200, 3, 4);
    });
const clockTex = (h, mi)=>ctex(`reno|clock|${h}|${mi}`, 256, 256, (g)=>{
        g.fillStyle = "#faf7ef";
        g.beginPath();
        g.arc(128, 128, 124, 0, TAU);
        g.fill();
        g.strokeStyle = "#222a3a";
        g.lineWidth = 12;
        g.stroke();
        g.lineCap = "round";
        for(let i = 0; i < 12; i++){
            const a = i / 12 * TAU;
            g.lineWidth = i % 3 ? 5 : 9;
            g.beginPath();
            g.moveTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98);
            g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
            g.stroke();
        }
        const hand = (a, len, w)=>{
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(128, 128);
            g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len);
            g.stroke();
        };
        hand((h % 12 + mi / 60) / 12 * TAU, 60, 11);
        hand(mi / 60 * TAU, 92, 7);
        g.fillStyle = "#222a3a";
        g.beginPath();
        g.arc(128, 128, 9, 0, TAU);
        g.fill();
    });
const screenTex = ()=>ctex("reno|screen", 512, 256, (g, r)=>{
        g.fillStyle = "#f4f7fb";
        g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#2f5fa7";
        g.fillRect(24, 22, 200, 18);
        g.fillStyle = "#c9d3e4";
        for(let i = 0; i < 5; i++)g.fillRect(24, 60 + i * 20, 130 + r() * 90, 8);
        for(let i = 0; i < 6; i++){
            g.fillStyle = i === 4 ? "#d6342b" : "#4aa391";
            const h = 40 + r() * 120;
            g.fillRect(290 + i * 32, 230 - h, 22, h);
        }
    });
export function steelWheel(r = 0.5, name = "", tint = "#8b9099") {
    const g = new THREE.Group();
    if (name) g.name = name;
    const steel = pbr("metal_plate", {
        tile: 0.7,
        tint,
        keep: 0.35,
        rough: 0.85,
        normal: 0.6
    }), dark = M("#2a2e35", 0.6, {
        metal: 0.6
    }), rust = M("#6a4a38", 0.9);
    const tread = cyl(r, r, 0.15, steel, 0, r, 0, 40, Math.PI / 2);
    g.add(tread);
    const flange = cyl(r * 1.1, r * 1.1, 0.04, dark, 0, r, 0.08, 40, Math.PI / 2);
    g.add(flange);
    const web = cyl(r * 0.8, r * 0.8, 0.07, steel, 0, r, -0.04, 40, Math.PI / 2);
    g.add(web);
    const hub = cyl(r * 0.26, r * 0.26, 0.24, dark, 0, r, 0, 24, Math.PI / 2);
    g.add(hub);
    const rim = mesh(new THREE.TorusGeometry(r * 0.94, 0.028, 8, 48), M("#b9bec6", 0.35, {
        metal: 0.8
    }));
    rim.position.set(0, r, 0.075);
    g.add(rim);
    for(let i = 0; i < 6; i++){
        const a = i / 6 * TAU, hole = cyl(r * 0.1, r * 0.1, 0.09, M("#101216", 0.9), Math.cos(a) * r * 0.54, r + Math.sin(a) * r * 0.54, 0.0, 14, Math.PI / 2);
        g.add(hole);
    }
    for(let i = 0; i < 8; i++){
        const a = i / 8 * TAU, bolt = cyl(0.018, 0.018, 0.04, rust, Math.cos(a) * r * 0.17, r + Math.sin(a) * r * 0.17, 0.13, 8, Math.PI / 2);
        g.add(bolt);
    }
    return g;
}
export function bogie() {
    const g = new THREE.Group(), frame = M("#252a31", 0.7, {
        metal: 0.5
    }), spring = M("#8a5a2a", 0.6, {
        metal: 0.5
    });
    const R = 0.5, zw = 0.74;
    for (const ax of [
        -1.2,
        1.2
    ]){
        for (const s of [
            -1,
            1
        ]){
            const w = steelWheel(R);
            w.position.set(ax, 0, s * zw);
            w.scale.z = s;
            g.add(w);
        }
        g.add(cyl(0.07, 0.07, zw * 2 + 0.5, M("#3a3f47", 0.5, {
            metal: 0.7
        }), ax, R, 0, 12, Math.PI / 2));
        for (const s of [
            -1,
            1
        ]){
            g.add(box(0.32, 0.3, 0.2, frame, ax, R, s * (zw + 0.2)));
            for(let k = 0; k < 3; k++)g.add(cyl(0.07, 0.07, 0.3, spring, ax + (k - 1) * 0.1, R + 0.34, s * (zw + 0.2), 10));
        }
    }
    for (const s of [
        -1,
        1
    ]){
        g.add(box(3.4, 0.2, 0.16, frame, 0, 1.06, s * (zw + 0.2)));
        g.add(box(0.24, 0.5, 0.14, frame, -1.7, 0.86, s * (zw + 0.2)));
        g.add(box(0.24, 0.5, 0.14, frame, 1.7, 0.86, s * (zw + 0.2)));
    }
    g.add(box(0.3, 0.2, 1.8, frame, 0, 1.0, 0));
    return g;
}
export function carriage(o = {}) {
    const L = o.len ?? 20, W = 3.0, g = new THREE.Group(), cream = M("#e6dfcd", 0.7), band = M("#a2363a", 0.6), roofM = M("#6d747c", 0.7, {
        metal: 0.3
    }), dark = M("#1b1f26", 0.8);
    g.add(box(L, 0.2, W - 0.5, dark, 0, 0.85, 0));
    for (const sx of [
        -1,
        1
    ])g.add(box((L - 2) / 2 - 3.5, 0.35, W - 1.2, dark, sx * ((L - 2) / 4 + 1.75), 0.65, 0));
    const bodyY0 = 0.95, winY0 = 1.75, winY1 = 2.75, top = 3.55;
    for (const s of [
        -1,
        1
    ]){
        const z = s * (W / 2 - 0.05);
        g.add(box(L, winY0 - bodyY0, 0.14, cream, 0, (bodyY0 + winY0) / 2, z));
        g.add(box(L, 0.26, 0.16, band, 0, 1.28, z + s * 0.01));
        g.add(box(L, top - winY1, 0.14, cream, 0, (winY1 + top) / 2, z));
        const pitch = 2.5, n = Math.floor((L - 2) / pitch);
        for(let i = 0; i <= n; i++){
            const x = -(n * pitch / 2) + i * pitch - pitch / 2;
            if (Math.abs(x) < L / 2 - 0.3) g.add(box(0.7, winY1 - winY0, 0.14, cream, x, (winY0 + winY1) / 2, z));
        }
        g.add(box(L, 0.1, 0.18, band, 0, 2.78, z + s * 0.01));
        const lit = o.lit !== false;
        g.add(box(L - 0.4, winY1 - winY0, 0.05, lit ? glow("#ffd98a", 1.0) : M("#18202c", 0.5), 0, (winY0 + winY1) / 2, z - s * 0.06, 0, false));
        g.add(box(L, 0.05, 0.2, M("#3a3f47", 0.6, {
            metal: 0.6
        }), 0, winY1, z + s * 0.02));
        g.add(box(L, 0.05, 0.2, M("#3a3f47", 0.6, {
            metal: 0.6
        }), 0, winY0, z + s * 0.02));
    }
    const nH = o.heads ?? 46, r = rng(77), hh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), M("#1d1a22", 0.9), nH), sh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.32, 0.38, 10), M("#2b2733", 0.9), nH), m4 = new THREE.Matrix4();
    for(let i = 0; i < nH; i++){
        const s = i % 2 ? 1 : -1, x = (r() - 0.5) * (L - 3), z = s * (0.95 + r() * 0.3), y = 2.0 + (r() - 0.5) * 0.12;
        m4.makeTranslation(x, y + 0.2, z);
        hh.setMatrixAt(i, m4);
        m4.makeTranslation(x, y - 0.1, z);
        sh.setMatrixAt(i, m4);
    }
    g.add(hh, sh);
    g.add(box(L, 0.1, W - 0.3, M("#9aa0a8", 0.8), 0, top + 0.03, 0));
    const arch = mesh(new THREE.CylinderGeometry(1.5, 1.5, L, 24, 1, false, -Math.PI / 2 - 0.9, 1.8).rotateZ(Math.PI / 2), roofM);
    arch.scale.set(1, 0.32, 1);
    arch.position.set(0, top + 0.1, 0);
    g.add(arch);
    for (const bx of [
        -L / 2 + 3.2,
        L / 2 - 3.2
    ]){
        const b = bogie();
        b.position.x = bx;
        g.add(b);
    }
    g.add(box(0.4, 0.5, 0.4, dark, -L / 2 - 0.2, 1.0, 0));
    g.add(box(0.4, 0.5, 0.4, dark, L / 2 + 0.2, 1.0, 0));
    return inked(g);
}
function rails(g, x0, x1, z, gauge = 1.5) {
    const ballast = pbr("dirt", {
        tile: 1.6,
        tint: "#6f6c68",
        normal: 1.6,
        keep: 0.4
    });
    const len = x1 - x0, cx = (x0 + x1) / 2;
    g.add(box(len, 0.25, 3.6, ballast, cx, -0.325, z, 0, false));
    const n = Math.floor(len / 0.62), sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.14, 2.6), M("#4a3a2c", 0.95), n), m4 = new THREE.Matrix4();
    for(let i = 0; i < n; i++){
        m4.makeTranslation(x0 + i * 0.62 + 0.3, -0.24, z);
        sl.setMatrixAt(i, m4);
    }
    sl.receiveShadow = true;
    g.add(sl);
    const rail = pbr("metal_plate", {
        tile: 1,
        tint: "#b8bcc4",
        keep: 0.3,
        rough: 0.5
    });
    for (const s of [
        -1,
        1
    ]){
        g.add(box(len, 0.1, 0.07, rail, cx, -0.12, z + s * gauge / 2, 0, false));
        g.add(box(len, 0.06, 0.12, rail, cx, -0.03, z + s * gauge / 2, 0, false));
        g.add(box(len, 0.12, 0.2, M("#5a4033", 0.9), cx, -0.17, z + s * gauge / 2, 0, false));
    }
}
const lampPost = (g, x, z, h = 4, color = "#ffe3a0")=>{
    g.add(cyl(0.05, 0.07, h, M("#20242c", 0.6, {
        metal: 0.5
    }), x, h / 2 - 0.45, z, 10));
    put(g, mesh(new THREE.SphereGeometry(0.2, 12, 8), glow(color, 1.4), false, false), x, h - 0.4, z);
    g.add(cyl(0.05, 0.3, 0.16, M("#20242c", 0.6), x, h - 0.2, z, 12));
};
export function gerbongSet(root, rig, at) {
    const g = group(root, at), X = 1.4, Z = 5.2;
    g.add(box(2 * X, 0.1, 2 * Z, pbr("planks", {
        tile: 1.0,
        tint: "#8a6a48",
        keep: 0.55,
        normal: 0.8
    }), 0, -0.05, 0, 0, false));
    g.add(box(2 * X + 0.2, 0.1, 2 * Z, M("#d9d2c0", 0.9), 0, 2.55, 0, 0, false));
    const green = M("#3d7a62", 0.7), cream = M("#e8e1cf", 0.8), wood = pbr("planks", {
        tile: 0.6,
        tint: "#6b4a2e",
        keep: 0.45
    });
    for (const s of [
        -1,
        1
    ]){
        const x = s * (X + 0.05);
        g.add(box(0.1, 0.95, 2 * Z, green, x, 0.475, 0));
        g.add(box(0.1, 0.55, 2 * Z, cream, x, 2.275, 0));
        for (const zc of [
            -4.7,
            -1.55,
            1.55,
            4.7
        ])g.add(box(0.1, 1.1, 1.25, cream, x, 1.5, zc));
        for (const zc of [
            -3.1,
            0,
            3.1
        ]){
            g.add(box(0.04, 1.1, 1.9, new THREE.MeshStandardMaterial({
                color: "#a8c8e0",
                transparent: true,
                opacity: 0.16,
                roughness: 0.05,
                depthWrite: false
            }), x - s * 0.04, 1.5, zc, 0, false));
            g.add(box(0.12, 0.06, 1.95, wood, x - s * 0.05, 0.97, zc));
        }
        const view = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshBasicMaterial({
            map: nightView(),
            toneMapped: false,
            fog: false
        }));
        view.rotation.y = -s * Math.PI / 2;
        view.position.set(s * (X + 1.2), 1.5, 0);
        g.add(view);
    }
    for (const zEnd of [
        -Z,
        Z
    ]){
        g.add(box(2 * X, 2.6, 0.12, cream, 0, 1.3, zEnd));
        g.add(box(1.0, 2.0, 0.06, M("#b9c4cc", 0.5, {
            metal: 0.3
        }), 0, 1.0, zEnd - Math.sign(zEnd) * 0.07));
        g.add(box(0.7, 1.0, 0.04, glow("#c8e2f2", 0.5), 0, 1.5, zEnd - Math.sign(zEnd) * 0.1));
    }
    for (const s of [
        -1,
        1
    ])for (const [z0, z1] of [
        [
            -Z + 0.2,
            -1.45
        ],
        [
            1.45,
            Z - 0.2
        ]
    ]){
        const len = z1 - z0, zc = (z0 + z1) / 2;
        g.add(box(0.5, 0.12, len, M("#b3573a", 0.7), s * (X - 0.3), 0.46, zc));
        g.add(box(0.1, 0.6, len, M("#c7684a", 0.7), s * (X - 0.08), 0.78, zc));
        g.add(box(0.4, 0.4, len - 0.1, M("#2a2d34", 0.8), s * (X - 0.3), 0.2, zc));
    }
    for (const s of [
        -1,
        1
    ]){
        g.add(cyl(0.025, 0.025, 2 * Z - 0.6, M("#c9ced6", 0.3, {
            metal: 0.9
        }), s * 0.55, 2.38, 0, 10, Math.PI / 2));
        for(let z = -4.6; z <= 4.6; z += 0.7){
            const t = mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 16), M("#1d2026", 0.6), false);
            t.position.set(s * 0.55, 2.18, z);
            t.rotation.y = Math.PI / 2;
            g.add(t);
            g.add(cyl(0.008, 0.008, 0.13, M("#c9ced6", 0.3, {
                metal: 0.8
            }), s * 0.55, 2.3, z, 6));
        }
    }
    for (const z of [
        -3.6,
        -1.2,
        1.2,
        3.6
    ]){
        g.add(box(0.28, 0.05, 1.3, glow("#fff6dc", 1.3), 0, 2.48, z, 0, false));
        lamp(rig, at, [
            0,
            2.2,
            z
        ], "#fff1d0", 7, 7, INDOOR);
    }
    lamp(rig, at, [
        0,
        1.5,
        0
    ], "#ffe6b8", 6, 6, INDOOR);
    return {
        tick: ()=>undefined
    };
}
export function rapatSet(root, rig, at) {
    const g = group(root, at), X = 3.6, Z = 4;
    g.add(box(2 * X, 0.1, 2 * Z, pbr("planks", {
        tile: 1.2,
        tint: "#cdb99a",
        keep: 0.5
    }), 0, -0.05, 0, 0, false));
    g.add(box(2 * X, 0.1, 2 * Z, M("#f1ede3", 0.9), 0, 3.05, 0, 0, false));
    const wall = M("#ebe6da", 0.9), accent = M("#5b7fa8", 0.8);
    for (const sx of [
        -1,
        1
    ])g.add(box(X - 2.6, 3.1, 0.12, wall, sx * (X + 2.6) / 2, 1.55, -Z));
    g.add(box(0.12, 3.1, 2 * Z, wall, -X, 1.55, 0));
    g.add(box(5.2, 0.5, 0.14, wall, 0, 0.25, -Z + 0.02));
    g.add(box(5.2, 0.5, 0.14, wall, 0, 2.85, -Z + 0.02));
    const view = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({
        map: dawnView(),
        toneMapped: false,
        fog: false
    }));
    view.position.set(0, 1.55, -Z - 1.4);
    g.add(view);
    g.add(box(0.1, 2.4, 0.2, M("#3a3f47", 0.5, {
        metal: 0.6
    }), -2.6, 1.7, -Z + 0.05));
    g.add(box(0.1, 2.4, 0.2, M("#3a3f47", 0.5, {
        metal: 0.6
    }), 2.6, 1.7, -Z + 0.05));
    g.add(box(0.06, 2.4, 0.14, M("#3a3f47", 0.5, {
        metal: 0.6
    }), 0, 1.7, -Z + 0.05));
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({
        map: clockTex(7, 56),
        toneMapped: false
    }));
    clock.name = "wallClock";
    clock.position.set(-X + 0.09, 2.2, -0.6);
    clock.rotation.y = Math.PI / 2;
    g.add(clock);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshBasicMaterial({
        map: screenTex(),
        toneMapped: false
    }));
    scr.position.set(X - 0.08, 1.7, 0.6);
    scr.rotation.y = -Math.PI / 2;
    g.add(scr);
    const top = pbr("planks", {
        tile: 0.9,
        tint: "#6a472c",
        keep: 0.5
    });
    g.add(box(1.5, 0.08, 4.4, top, 0, 0.76, 0));
    for (const [x, z] of [
        [
            -0.6,
            -1.9
        ],
        [
            0.6,
            -1.9
        ],
        [
            -0.6,
            1.9
        ],
        [
            0.6,
            1.9
        ]
    ])g.add(box(0.08, 0.72, 0.08, M("#2a2d34", 0.5, {
        metal: 0.5
    }), x, 0.36, z));
    for(let i = 0; i < 6; i++)for (const s of [
        -1,
        1
    ]){
        const z = -1.6 + i * 0.64, x = s * 1.2;
        g.add(box(0.5, 0.08, 0.5, M("#2c3a52", 0.8), x, 0.48, z));
        g.add(box(0.06, 0.5, 0.48, M("#2c3a52", 0.8), x + s * 0.24, 0.76, z));
        g.add(box(0.06, 0.46, 0.06, M("#2a2d34", 0.6, {
            metal: 0.5
        }), x, 0.23, z));
        if (i % 2 === 0 && s === 1) g.add(cyl(0.045, 0.04, 0.09, M("#f4efe4", 0.4), 0.45, 0.85, z, 14));
    }
    lamp(rig, at, [
        0,
        2.8,
        0
    ], "#fff4e0", 16, 12, {
        day: {
            k: 1
        },
        indoor: {
            k: 1
        }
    });
    lamp(rig, at, [
        0,
        2.2,
        -3.6
    ], "#ffd9a0", 14, 8, DAY);
    return {
        tick: ()=>undefined
    };
}
export function peronSet(root, rig, at) {
    const g = group(root, at);
    land(g, pbr("dirt", {
        tile: 3,
        tint: "#4a4a4c",
        normal: 1.2,
        keep: 0.4
    }), 41, "#1a2440");
    rails(g, -40, 40, 0);
    rails(g, -40, 40, 6.2);
    const car = carriage({
        len: 20
    });
    car.position.set(-10.2, 0, 0);
    g.add(car);
    const car2 = carriage({
        len: 20
    });
    car2.position.set(10.2, 0, 0);
    g.add(car2);
    g.add(box(80, 0.95, 9, pbr("stone_blocks", {
        tile: 2,
        tint: "#9a9fa8",
        keep: 0.4
    }), 0, 0.02, 12.2, 0, false));
    g.add(box(80, 0.02, 0.4, M("#f2c230", 0.6), 0, 0.5, 7.9, 0, false));
    const canopy = box(80, 0.18, 7.2, M("#39424f", 0.7), 0, 4.6, 12.7);
    g.add(canopy);
    for(let x = -36; x <= 36; x += 6){
        g.add(cyl(0.1, 0.12, 4.2, M("#2a2f38", 0.6, {
            metal: 0.5
        }), x, 2.5, 9.2, 10));
        g.add(box(0.5, 0.06, 0.9, glow("#fff1cf", 1.4), x + 3, 4.45, 11.6, 0, false));
    }
    for(let x = -34; x <= 34; x += 17){
        g.add(box(2.2, 0.08, 0.5, M("#7a5a3a", 0.8), x, 1.0, 10.6));
        g.add(box(2.2, 0.5, 0.06, M("#7a5a3a", 0.8), x, 1.3, 10.35));
    }
    g.add(box(80, 4.6, 0.3, M("#262d3c", 0.9), 0, 3, 16.8));
    for(let x = -36; x <= 36; x += 8)g.add(box(1.4, 1.6, 0.06, glow("#ffd98a", 0.7), x, 3.0, 16.6, 0, false));
    for (const x of [
        -30,
        -12,
        6,
        24
    ]){
        lampPost(g, x, 3.4, 5);
        lamp(rig, at, [
            x,
            4.2,
            3.4
        ], "#ffe0a0", 40, 16, NIGHT, 2.2);
    }
    for(let x = -30; x <= 30; x += 10)lamp(rig, at, [
        x,
        4.2,
        11.8
    ], "#fff1cf", 50, 14, NIGHT);
    for (const x of [
        -16,
        -4,
        8,
        20
    ])lamp(rig, at, [
        x,
        2.2,
        1.5
    ], "#ffd890", 12, 8, NIGHT);
    g.add(cyl(0.06, 0.08, 4.5, M("#20242c", 0.6), 14, 1.8, 3.9, 8));
    put(g, mesh(new THREE.SphereGeometry(0.2, 10, 8), glow("#ff3b30", 2), false, false), 14, 3.6, 3.82);
    for(let i = 0; i < 5; i++)g.add(box(2.4, 0.16, 0.26, M("#4a3a2c", 0.95), -24, -0.2 + i * 0.17, 4.6));
    g.add(cyl(0.35, 0.35, 0.9, M("#7a3a2c", 0.8, {
        metal: 0.3
    }), -6, 0.0, 4.3, 16));
    return {
        tick: ()=>undefined
    };
}
export function aulaSet(root, rig, at) {
    const g = group(root, at), X = 13, Z = 18;
    const floor = pbr("stone_blocks", {
        tile: 2.4,
        tint: "#b9b2a4",
        keep: 0.35,
        rough: 0.7
    });
    g.add(box(2 * X, 0.1, 2 * Z, floor, 0, -0.05, 0, 0, false));
    const wall = pbr("plaster", {
        tile: 2.4,
        tint: "#d8cfbc",
        keep: 0.45
    });
    g.add(box(0.3, 9, 2 * Z, wall, -X, 4.5, 0));
    g.add(box(0.3, 9, 2 * Z, wall, X, 4.5, 0));
    g.add(box(2 * X, 9, 0.3, wall, 0, 4.5, -Z));
    g.add(box(2 * X, 0.3, 2 * Z, M("#cfc6b2", 0.9), 0, 9.1, 0, 0, false));
    const glass = new THREE.MeshBasicMaterial({
        color: "#274a8a",
        toneMapped: false
    });
    for (const s of [
        -1,
        1
    ])for(let z = -14; z <= 14; z += 7){
        g.add(box(0.12, 4.2, 2.6, glass, s * (X - 0.12), 5.4, z));
        g.add(box(0.2, 0.3, 3.2, M("#efe6d4", 0.7), s * (X - 0.15), 3.2, z));
    }
    for(let z = -12; z <= 12; z += 8)for (const x of [
        -7,
        7
    ])g.add(cyl(0.55, 0.62, 9, pbr("stone_blocks", {
        tile: 1.4,
        tint: "#d6cfc0",
        keep: 0.4
    }), x, 4.5, z, 20));
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({
        map: clockTex(9, 20),
        toneMapped: false
    }));
    clock.position.set(0, 6.2, -Z + 0.2);
    g.add(clock);
    g.add(box(9, 2.2, 0.2, M("#14181f", 0.5), 0, 3.0, -Z + 0.2));
    for(let i = 0; i < 5; i++)g.add(box(8.2, 0.12, 0.05, glow(i === 2 ? "#ff9a30" : "#4bd0a0", 0.9), 0, 3.7 - i * 0.36, -Z + 0.32, 0, false));
    for(let z = -10; z <= 10; z += 5)for (const x of [
        -4,
        4
    ]){
        g.add(cyl(0.02, 0.02, 3.4, M("#20242c", 0.6), x, 7.4, z, 6));
        put(g, mesh(new THREE.SphereGeometry(0.3, 12, 8), glow("#fff1cf", 1.6), false, false), x, 5.6, z);
        lamp(rig, at, [
            x,
            5.4,
            z
        ], "#fff1d0", 40, 12, INDOOR);
    }
    for (const z of [
        -9,
        -2,
        5,
        12
    ])for (const x of [
        -10.5,
        10.5
    ]){
        g.add(box(0.5, 0.1, 3.2, M("#7a5a3a", 0.8), x, 0.5, z));
        g.add(box(0.08, 0.5, 3.2, M("#7a5a3a", 0.8), x + Math.sign(x) * 0.2, 0.8, z));
    }
    const r = rng(5), N = 420, bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.27, 0.8, 4, 10), new THREE.MeshStandardMaterial({
        roughness: 0.85
    }), N), heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({
        roughness: 0.8
    }), N), m4 = new THREE.Matrix4(), col = new THREE.Color();
    const cloth = [
        "#c2437a",
        "#2f5fa7",
        "#2c6e49",
        "#d9a23c",
        "#7b5ac9",
        "#d6342b",
        "#3b7fd6",
        "#e8e1cf",
        "#2a2d34",
        "#f08a24"
    ], skin = [
        "#f2c9a0",
        "#d9a077",
        "#a56f4a",
        "#7b4a2e",
        "#e8b890"
    ];
    for(let i = 0; i < N; i++){
        const sitting = i % 5 === 0, x = (r() - 0.5) * 21, z = -14 + r() * 26, y = sitting ? 0.35 : 0.0;
        m4.makeTranslation(x, 0.62 + y, z);
        bodies.setMatrixAt(i, m4);
        bodies.setColorAt(i, col.set(cloth[Math.floor(r() * cloth.length)]));
        m4.makeTranslation(x, 1.45 + y * 0.9, z);
        heads.setMatrixAt(i, m4);
        heads.setColorAt(i, col.set(skin[Math.floor(r() * skin.length)]));
    }
    bodies.frustumCulled = heads.frustumCulled = false;
    bodies.castShadow = true;
    g.add(bodies, heads);
    const b1 = crowdBob(bodies), b2 = crowdBob(heads);
    for(let i = 0; i < 40; i++)g.add(box(0.5, 0.7, 0.3, M(cloth[i % cloth.length], 0.7), (r() - 0.5) * 22, 0.35, -14 + r() * 26, r() * 3));
    return {
        tick: (t, c)=>{
            b1.tick?.(t);
            b2.tick?.(t);
            void c;
        }
    };
}
export const WHEEL = {
    x: 0,
    y: 0.5,
    z: 0.74,
    r: 0.5
};
export function bogieSet(root, rig, at) {
    const g = group(root, at);
    land(g, pbr("dirt", {
        tile: 2.6,
        tint: "#55524f",
        normal: 1.4,
        keep: 0.4
    }), 53, "#141c33");
    rails(g, -60, 60, 0);
    const car = carriage({
        len: 20,
        heads: 30
    });
    car.position.set(0, 0, 0);
    g.add(car);
    const hero = steelWheel(WHEEL.r, "wheelBad", "#9aa0a8");
    hero.position.set(0, 0, WHEEL.z);
    g.add(hero);
    const crack = new THREE.Group();
    crack.name = "crackMesh";
    g.add(crack);
    {
        const pts = [
            [
                0.13,
                0.52
            ],
            [
                0.19,
                0.55
            ],
            [
                0.24,
                0.53
            ],
            [
                0.27,
                0.57
            ],
            [
                0.32,
                0.55
            ],
            [
                0.35,
                0.59
            ],
            [
                0.40,
                0.57
            ]
        ], cm = paint("#9a1a0c", 0.8, {
            emissive: "#c42a14",
            ei: 0.45
        });
        for(let i = 0; i + 1 < pts.length; i++){
            const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), seg = box(len, 0.008, 0.008, cm, (x0 + x1) / 2, (y0 + y1) / 2, WHEEL.z + 0.1, 0, false);
            seg.rotation.z = Math.atan2(y1 - y0, x1 - x0);
            crack.add(seg);
        }
    }
    const mate = steelWheel(WHEEL.r, "wheelGood", "#8b9099");
    mate.position.set(2.4, 0, WHEEL.z);
    g.add(mate);
    const tower = new THREE.Group();
    tower.position.set(-34, 0, -16);
    for (const [x, z] of [
        [
            -1.6,
            -1.6
        ],
        [
            1.6,
            -1.6
        ],
        [
            -1.6,
            1.6
        ],
        [
            1.6,
            1.6
        ]
    ])tower.add(cyl(0.14, 0.18, 9, M("#3b3f47", 0.7, {
        metal: 0.5
    }), x, 4.4, z, 8));
    tower.add(cyl(2.7, 2.7, 3.6, M("#6a4a38", 0.9), 0, 10.6, 0, 24));
    const cone = mesh(new THREE.ConeGeometry(2.9, 1.4, 24), M("#2a2d34", 0.8));
    cone.position.set(0, 13.1, 0);
    tower.add(cone);
    g.add(tower);
    for (const x of [
        -18,
        22
    ]){
        g.add(cyl(0.12, 0.14, 7.5, M("#2a2d34", 0.6, {
            metal: 0.5
        }), x, 3.3, -6, 8));
        g.add(box(0.2, 0.2, 14, M("#2a2d34", 0.6), x, 7.1, -2));
        for(let k = 0; k < 3; k++)put(g, mesh(new THREE.SphereGeometry(0.16, 10, 8), glow(k === 1 ? "#ff3b30" : "#2a2d34", k === 1 ? 2.2 : 0.1), false, false), x, 6.8 - k * 0.0, -6 + 2 * k - 2);
    }
    for (const x of [
        -30,
        -8,
        14,
        36
    ]){
        lampPost(g, x, -9, 6.5);
        lamp(rig, at, [
            x,
            6,
            -9
        ], "#ffe0a0", 90, 24, NIGHT, 3);
    }
    g.add(box(1.4, 0.2, 0.6, M("#4a3a2c", 0.9), 5.2, 0.28, 3.6));
    for (const s of [
        -1,
        1
    ])g.add(cyl(0.18, 0.18, 0.06, M("#2a2d34", 0.6), 5.2 + s * 0.5, 0.18, 3.95, 12, Math.PI / 2));
    lamp(rig, at, [
        1.5,
        2.2,
        3.4
    ], "#ffd890", 30, 10, NIGHT);
    lamp(rig, at, [
        -3,
        2.2,
        3.0
    ], "#ffd890", 20, 9, NIGHT);
    lamp(rig, at, [
        4.5,
        0.4,
        2.4
    ], "#ffecc0", 14, 5, NIGHT, 0.8);
    lamp(rig, at, [
        0.9,
        1.0,
        2.5
    ], "#e6eeff", 30, 7, NIGHT);
    lamp(rig, at, [
        2.6,
        0.9,
        2.4
    ], "#e8f0ff", 24, 6, NIGHT);
    lamp(rig, at, [
        -0.4,
        0.5,
        1.7
    ], "#dbe6ff", 14, 4, NIGHT);
    return {
        tick: (t)=>{
            crack.visible = t >= 42.9 && t <= 48.3;
        }
    };
}
const DEPO = {
    t0: 1500 - 1444,
    t1: 1553 - 1444
};
export const depoCarX = (lf)=>{
    const u = Math.max(0, Math.min(1, (lf - DEPO.t0) / (DEPO.t1 - DEPO.t0)));
    return -9 + 40 * u * u * (3 - 2 * u) * 0.8 + (lf > DEPO.t1 ? 0.5 * (lf - DEPO.t1) / 30 : 0);
};
export function depoSet(root, rig, at) {
    const g = group(root, at);
    land(g, pbr("dirt", {
        tile: 2.6,
        tint: "#504d4a",
        normal: 1.4,
        keep: 0.4
    }), 67, "#161d36");
    rails(g, -70, 70, 0);
    rails(g, -70, 70, -5.6);
    rails(g, -70, 70, 5.6);
    const carOld = carriage({
        len: 20,
        lit: true,
        heads: 4
    });
    carOld.name = "oldCar";
    g.add(carOld);
    const carNew = carriage({
        len: 20,
        lit: true,
        heads: 10
    });
    carNew.position.set(32, 0, -5.6);
    g.add(carNew);
    const loco = new THREE.Group(), body = M("#2b5c8f", 0.5, {
        metal: 0.2
    }), stripe = M("#f2c230", 0.5);
    loco.add(box(9, 2.5, 3, body, 0, 2.2, 0));
    loco.add(box(9.02, 0.3, 3.02, stripe, 0, 1.45, 0));
    loco.add(box(3, 0.7, 3, body, 3.8, 3.6, 0));
    loco.add(box(2.6, 1.0, 2.8, M("#1d4268", 0.6), -2.4, 3.75, 0));
    for (const s of [
        -1,
        1
    ])loco.add(box(1.4, 0.6, 0.06, glow("#ffe9a8", 0.9), -2.4, 3.8, s * 1.42, 0, false));
    put(loco, mesh(new THREE.SphereGeometry(0.28, 12, 8), glow("#fff4c8", 2.6), false, false), 4.55, 2.2, 0.8);
    put(loco, mesh(new THREE.SphereGeometry(0.28, 12, 8), glow("#fff4c8", 2.6), false, false), 4.55, 2.2, -0.8);
    for (const bx of [
        -2.8,
        2.8
    ]){
        const b = bogie();
        b.position.x = bx;
        loco.add(b);
    }
    g.add(inked(loco));
    g.add(box(70, 7, 1, pbr("plaster", {
        tile: 2.2,
        tint: "#7a746c",
        keep: 0.4
    }), 0, 3.5, -16));
    g.add(box(72, 0.5, 6, M("#2a2d34", 0.8), 0, 7.2, -15));
    for(let x = -28; x <= 28; x += 14){
        g.add(box(6, 5, 0.1, M("#3b3f47", 0.8), x, 2.5, -15.4));
        put(g, mesh(new THREE.SphereGeometry(0.22, 10, 8), glow("#ffe0a0", 1.6), false, false), x, 5.6, -15.2);
        lamp(rig, at, [
            x,
            5.4,
            -13
        ], "#ffe0a0", 60, 20, NIGHT, 2.4);
    }
    for (const x of [
        -12,
        8
    ]){
        lampPost(g, x, 8.5, 5.5);
        lamp(rig, at, [
            x,
            5.2,
            8.5
        ], "#ffe3a0", 60, 18, NIGHT, 2.4);
    }
    lamp(rig, at, [
        0,
        2.4,
        3
    ], "#ffd890", 30, 14, NIGHT);
    lamp(rig, at, [
        24,
        2.4,
        -2
    ], "#ffd890", 26, 12, NIGHT);
    return {
        tick: (t)=>{
            const lf = Math.round(t * 30) - 1444, x = depoCarX(lf);
            carOld.position.x = x;
            loco.position.set(x + 10 + 4.4 + 0.2, 0, 0);
            loco.rotation.y = 0;
            const wheelSpin = (x + 9) / 0.5;
            void wheelSpin;
        }
    };
}
