import * as THREE from "three";
import { DIO, Batch, at, terrain, lawnTex, dirtTex, tileTex, plasterTex, natureKit, paint, blobGeo } from "./diorama.js";
import { signBoard } from "./labels.js";
import { rng, ctex, rep } from "./paint.js";
import { inked } from "./ink.js";
import { ColorRig } from "./rich.js";
import { groundY, TREE, EXC, DOZ, SIGN, YARD, SPRING, WELL1, WELL2, BARE, SLAB } from "./geo.js";
const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), V = (x, y, z)=>new THREE.Vector3(x, y, z);
const clamp01 = (x)=>Math.max(0, Math.min(1, x)), sm = (u)=>{
    const x = clamp01(u);
    return x * x * (3 - 2 * x);
};
const shadow = (o, cast = true)=>{
    o.traverse((m)=>{
        if (m.isMesh) {
            m.castShadow = cast;
            m.receiveShadow = true;
        }
    });
    return o;
};
const limb = (a, b, r0, r1, mat, seg = 7)=>{
    const d = b.clone().sub(a), len = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    m.castShadow = m.receiveShadow = true;
    return m;
};
const box = (w, h, d, mat, x = 0, y = 0, z = 0)=>{
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
};
const cyl = (r0, r1, h, mat, x = 0, y = 0, z = 0, seg = 10)=>{
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
};
const crackTex = (key, base, line)=>ctex(`crack|${key}|${base}`, 512, 512, (g, r)=>{
        g.fillStyle = base;
        g.fillRect(0, 0, 512, 512);
        for(let i = 0; i < 900; i++){
            g.fillStyle = `rgba(${90 + r() * 60},${60 + r() * 40},${30 + r() * 30},${0.08 + r() * 0.12})`;
            g.beginPath();
            g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, TAU);
            g.fill();
        }
        g.lineCap = "round";
        const walk = (x, y, a, n, w)=>{
            g.strokeStyle = line;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(x, y);
            for(let i = 0; i < n; i++){
                a += (r() - 0.5) * 1.1;
                x += Math.cos(a) * (14 + r() * 18);
                y += Math.sin(a) * (14 + r() * 18);
                g.lineTo(x, y);
                if (r() < 0.16 && w > 1.2) walk(x, y, a + (r() < 0.5 ? 1 : -1) * (0.7 + r() * 0.6), Math.floor(n * 0.5), w * 0.6);
            }
            g.stroke();
        };
        for(let k = 0; k < 34; k++)walk(r() * 512, r() * 512, r() * TAU, 9 + Math.floor(r() * 8), 2 + r() * 2.5);
    });
const blueprintTex = ()=>ctex("blueprint", 512, 384, (g)=>{
        g.fillStyle = "#2f6fb5";
        g.fillRect(0, 0, 512, 384);
        g.strokeStyle = "rgba(255,255,255,0.18)";
        g.lineWidth = 1;
        for(let x = 0; x < 512; x += 32){
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x, 384);
            g.stroke();
        }
        for(let y = 0; y < 384; y += 32){
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(512, y);
            g.stroke();
        }
        g.fillStyle = "#e8f0ff";
        g.fillRect(0, 150, 512, 70);
        g.fillStyle = "#2f6fb5";
        for(let x = 8; x < 512; x += 40)g.fillRect(x, 182, 22, 6);
        g.fillStyle = "#4cc15a";
        g.beginPath();
        g.arc(256, 185, 34, 0, TAU);
        g.fill();
        g.strokeStyle = "#0e2a4a";
        g.lineWidth = 6;
        g.beginPath();
        g.arc(256, 185, 34, 0, TAU);
        g.stroke();
        g.fillStyle = "#e8f0ff";
        g.font = "bold 34px sans-serif";
        g.textAlign = "center";
        g.fillText("JALAN BARU", 256, 70);
        g.font = "bold 22px sans-serif";
        g.fillText("PELEBARAN 8 M", 256, 310);
    });
const SEC_W = 20, SEC_H = 8, TREE_FX = 0.3;
const sectionTex = ()=>ctex("section", 1280, 512, (g, r)=>{
        const W = 1280, H = 512;
        const band = (y0, y1, c0, c1)=>{
            const gr = g.createLinearGradient(0, y0 * H, 0, y1 * H);
            gr.addColorStop(0, c0);
            gr.addColorStop(1, c1);
            g.fillStyle = gr;
            g.fillRect(0, y0 * H, W, (y1 - y0) * H + 1);
        };
        band(0, 0.1, "#4a2f1c", "#5a3b24");
        band(0.1, 0.36, "#8a5e3a", "#9a6a42");
        band(0.36, 0.62, "#a9784c", "#b58656");
        band(0.62, 0.8, "#a39b8f", "#948d82");
        band(0.8, 1, "#706b66", "#5f5b58");
        for(let i = 0; i < 1400; i++){
            g.fillStyle = `rgba(${40 + r() * 80},${30 + r() * 50},${20 + r() * 40},${0.12 + r() * 0.2})`;
            g.beginPath();
            g.arc(r() * W, H * (0.04 + r() * 0.95), 1 + r() * 5, 0, TAU);
            g.fill();
        }
        for(let i = 0; i < 40; i++){
            g.fillStyle = "rgba(210,200,185,0.45)";
            g.beginPath();
            g.ellipse(r() * W, H * (0.62 + r() * 0.36), 8 + r() * 22, 5 + r() * 12, r() * 3, 0, TAU);
            g.fill();
        }
        const wt = (x)=>H * (0.66 + 0.2 * (x / W) ** 1.4 + 0.012 * Math.sin(x * 0.03));
        g.beginPath();
        g.moveTo(0, wt(0));
        for(let x = 0; x <= W; x += 16)g.lineTo(x, wt(x));
        for(let x = W; x >= 0; x -= 16)g.lineTo(x, wt(x) + H * 0.12);
        g.closePath();
        const wg = g.createLinearGradient(0, H * 0.66, 0, H * 0.98);
        wg.addColorStop(0, "rgba(54,160,235,0.85)");
        wg.addColorStop(1, "rgba(30,110,200,0.9)");
        g.fillStyle = wg;
        g.fill();
        const rx = TREE_FX * W, ry = H * 0.075;
        const root = (x, y, a, len, w, depth)=>{
            if (depth > 6 || len < 7) return;
            const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
            g.strokeStyle = "#3a2410";
            g.lineWidth = w + 2.2;
            g.lineCap = "round";
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x2, y2);
            g.stroke();
            g.strokeStyle = depth > 3 ? "#e8c98a" : "#c89a58";
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x2, y2);
            g.stroke();
            const n = depth < 2 ? 3 : 2;
            for(let i = 0; i < n; i++)root(x2, y2, a + (r() - 0.5) * 1.5 + (depth < 2 ? (i - 1) * 0.5 : 0), len * (0.68 + r() * 0.16), Math.max(1.3, w * 0.66), depth + 1);
        };
        for(let i = 0; i < 12; i++)root(rx + (r() - 0.5) * 28, ry, Math.PI / 2 + (i / 11 - 0.5) * 2.5 + (r() - 0.5) * 0.2, 62 + r() * 40, 9 + r() * 3, 0);
        for(let i = 0; i < 260; i++){
            const a = r() * TAU, d = Math.sqrt(r()) * 300, x = rx + Math.cos(a) * d * 1.5, y = ry + 30 + Math.abs(Math.sin(a)) * d * 0.95 + r() * 40;
            if (y > H * 0.7 || x < 0 || x > W) continue;
            const gr = g.createRadialGradient(x, y, 0, x, y, 7 + r() * 10);
            gr.addColorStop(0, "rgba(90,200,255,0.75)");
            gr.addColorStop(1, "rgba(90,200,255,0)");
            g.fillStyle = gr;
            g.beginPath();
            g.arc(x, y, 18, 0, TAU);
            g.fill();
        }
        for(let i = 0; i < 26; i++){
            const x = rx - 260 + r() * 520, y0 = H * (0.3 + r() * 0.2);
            g.strokeStyle = "rgba(110,210,255,0.55)";
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(x, y0);
            g.lineTo(x + (r() - 0.5) * 14, wt(x));
            g.stroke();
        }
    });
export function banyan(s, seed = 5) {
    const r = rng(seed), g = new THREE.Group();
    g.name = "beringin";
    const bark = paint("#8f6841", 0.95, {
        emissive: "#5a3a1e",
        ei: 0.8
    }), bark2 = paint("#7a5636", 0.95, {
        emissive: "#5a3a1e",
        ei: 0.75
    }), barkL = paint("#b3926a", 0.95, {
        emissive: "#3a2a18",
        ei: 0.4
    });
    g.add(limb(V(0, 0, 0), V(0, 9.5 * s, 0), 2.35 * s, 1.5 * s, bark, 12));
    for(let i = 0; i < 7; i++){
        const a = i / 7 * TAU + r();
        g.add(limb(V(Math.cos(a) * 2.9 * s, 0, Math.sin(a) * 2.9 * s), V(Math.cos(a) * 1.1 * s, (3 + r() * 3) * s, Math.sin(a) * 1.1 * s), 0.85 * s, 0.18 * s, bark2, 6));
    }
    for(let i = 0; i < 6; i++){
        const a = i / 6 * TAU + r() * 0.6, len = (7 + r() * 3) * s;
        g.add(limb(V(0, 8.2 * s, 0), V(Math.cos(a) * len, (13 + r() * 4) * s, Math.sin(a) * len), 0.78 * s, 0.3 * s, bark, 7));
    }
    const leafs = DIO.leaf.map((c)=>paint(c, 0.9, {
            flat: true
        }));
    const blob = (x, y, z, rad, i)=>{
        const m = new THREE.Mesh(blobGeo(rad, seed * 31 + i, 0.17, 0.82), leafs[i % leafs.length]);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        g.add(m);
    };
    blob(0, 19.5 * s, 0, 6.4 * s, 0);
    blob(3.6 * s, 17.5 * s, 2 * s, 5.4 * s, 1);
    blob(-3.4 * s, 17.8 * s, -2 * s, 5.6 * s, 2);
    for(let i = 0; i < 22; i++){
        const a = r() * TAU, d = Math.sqrt(r()) * 12 * s;
        blob(Math.cos(a) * d, (11 + r() * 7.5 - d / (12 * s) * 2.5) * s, Math.sin(a) * d, (4.2 + r() * 2.6) * s, i + 3);
    }
    for(let i = 0; i < 7; i++){
        const a = Math.PI + r() * Math.PI, d = (4 + r() * 5.5) * s;
        g.add(limb(V(Math.cos(a) * d, 0, Math.sin(a) * d), V(Math.cos(a) * d * 0.88, (10.5 + r() * 2) * s, Math.sin(a) * d * 0.88), 0.34 * s, 0.2 * s, barkL, 6));
    }
    for(let i = 0; i < 44; i++){
        const a = r() * TAU, d = (2 + r() * 10) * s, top = (9.5 + r() * 3.5) * s, len = (2.5 + r() * 5) * s;
        g.add(limb(V(Math.cos(a) * d, top - len, Math.sin(a) * d), V(Math.cos(a) * d * 0.98, top, Math.sin(a) * d * 0.98), 0.055 * s, 0.045 * s, barkL, 4));
    }
    return g;
}
const YEL = paint("#f2b51d", 0.7), YEL2 = paint("#d99a12", 0.75), DK = paint("#2d2d33", 0.85), GRY = paint("#7c828a", 0.6, {
    metal: 0.3
}), RUB = paint("#1f1f24", 0.95);
const GLASS = paint("#a8d6f2", 0.3, {
    emissive: "#7fb8e8",
    ei: 0.35
});
function excavator() {
    const g = new THREE.Group();
    g.name = "keruk";
    for (const z of [
        -1.05,
        1.05
    ]){
        g.add(box(4.5, 0.85, 0.9, RUB, 0, 0.45, z));
        for(let i = 0; i < 9; i++)g.add(box(0.1, 0.92, 0.96, DK, -1.9 + i * 0.47, 0.45, z));
    }
    g.add(box(3.7, 0.5, 1.7, DK, 0, 0.95, 0));
    const house = new THREE.Group();
    house.position.y = 1.2;
    g.add(house);
    house.add(box(2.4, 1.05, 2.4, YEL, 0, 0.55, 0), box(1.2, 1.3, 2.4, GRY, -1.7, 0.65, 0), box(1.3, 1.5, 1.3, YEL, 0.55, 1.8, -0.5), box(0.05, 0.95, 1.05, GLASS, 1.21, 1.9, -0.5), box(1.05, 0.95, 0.05, GLASS, 0.55, 1.9, 0.16), box(1.55, 0.12, 1.55, DK, 0.55, 2.62, -0.5));
    const exh = cyl(0.08, 0.08, 1.3, DK, -1.8, 1.9, 0.85, 8);
    exh.name = "exh_keruk";
    house.add(exh);
    const boom = new THREE.Group();
    boom.position.set(0.9, 0.5, 0);
    house.add(boom);
    boom.add(box(4.6, 0.58, 0.55, YEL, 2.3, 0, 0), box(4.0, 0.2, 0.2, DK, 2.0, -0.4, 0.4));
    const stick = new THREE.Group();
    stick.position.set(4.6, 0, 0);
    boom.add(stick);
    stick.add(box(2.9, 0.42, 0.42, YEL2, 1.45, 0, 0));
    const bucket = new THREE.Group();
    bucket.position.set(2.9, 0, 0);
    stick.add(bucket);
    bucket.add(box(1.1, 0.75, 1.4, YEL2, 0.5, -0.25, 0));
    for(let i = 0; i < 5; i++)bucket.add(box(0.18, 0.1, 0.16, GRY, 1.12, -0.6, -0.55 + i * 0.275));
    return {
        g: inked(g),
        house,
        boom,
        stick,
        bucket,
        exh
    };
}
function bulldozer() {
    const g = new THREE.Group();
    g.name = "buldoser";
    for (const z of [
        -1.2,
        1.2
    ]){
        g.add(box(3.9, 0.95, 0.85, RUB, 0, 0.5, z));
        for(let i = 0; i < 8; i++)g.add(box(0.1, 1.0, 0.9, DK, -1.65 + i * 0.47, 0.5, z));
    }
    g.add(box(3.0, 1.1, 1.9, YEL, -0.1, 1.4, 0), box(1.5, 0.8, 1.7, YEL, 1.05, 1.55, 0), box(1.4, 1.5, 1.7, YEL, -0.9, 2.5, 0), box(0.05, 0.95, 1.45, GLASS, -0.19, 2.6, 0), box(1.5, 0.12, 1.8, DK, -0.9, 3.3, 0));
    const exh = cyl(0.07, 0.07, 1.3, DK, 1.0, 2.45, 0.55, 8);
    exh.name = "exh_buldoser";
    g.add(exh);
    g.add(box(0.25, 1.3, 3.6, GRY, 2.45, 0.9, 0), box(1.2, 0.16, 0.2, DK, 1.8, 0.95, 1.5), box(1.2, 0.16, 0.2, DK, 1.8, 0.95, -1.5));
    return {
        g: inked(g),
        exh
    };
}
function well(n) {
    const g = new THREE.Group();
    g.name = `sumur${n}`;
    const stone = paint("#a9a39a", 0.9, {
        flat: true
    }), wood = paint("#8a5a34", 0.9);
    for(let i = 0; i < 14; i++){
        const a = i / 14 * TAU, m = box(0.55, 0.64, 0.46, stone, Math.cos(a) * 1.05, 0.32, Math.sin(a) * 1.05);
        m.rotation.y = -a;
        g.add(m);
    }
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 1.6, 18, 1, true), new THREE.MeshStandardMaterial({
        color: "#5a4636",
        roughness: 1,
        side: THREE.BackSide
    }));
    inner.position.y = -0.2;
    g.add(inner);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.98, 18), paint("#3a2c22", 1));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.0;
    g.add(floor);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.98, 20), new THREE.MeshStandardMaterial({
        color: "#3fa6e0",
        emissive: "#1a6aa8",
        emissiveIntensity: 0.35,
        roughness: 0.2
    }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.42;
    water.name = `air_sumur${n}`;
    g.add(water);
    for (const sx of [
        -1,
        1
    ])g.add(box(0.13, 2.1, 0.13, wood, sx * 1.35, 1.05, 0));
    g.add(box(2.9, 0.15, 0.15, wood, 0, 2.1, 0));
    for (const s of [
        -1,
        1
    ]){
        const rf = box(1.7, 0.06, 1.7, paint("#9a5a3a", 0.9), s * 0.78, 2.5, 0);
        rf.rotation.z = -s * 0.5;
        g.add(rf);
    }
    const rope = cyl(0.025, 0.025, 1, paint("#b79a6a", 1), 0, 1.5, 0, 5), bucket = cyl(0.21, 0.17, 0.32, wood, 0, 1.2, 0, 10);
    g.add(rope, bucket);
    return {
        g: inked(g),
        water,
        rope,
        bucket
    };
}
function hut(color, roof) {
    const g = new THREE.Group();
    g.add(box(4.2, 2.4, 3.6, new THREE.MeshStandardMaterial({
        map: plasterTex(color),
        roughness: 0.95
    }), 0, 1.2, 0));
    const rf = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.8, 4), paint(roof, 0.85, {
        flat: true
    }));
    rf.rotation.y = Math.PI / 4;
    rf.scale.set(1.12, 1, 0.98);
    rf.position.y = 3.3;
    rf.castShadow = rf.receiveShadow = true;
    g.add(rf);
    g.add(box(0.95, 1.7, 0.08, paint("#5a3a22"), 0.7, 0.85, 1.83), box(0.85, 0.7, 0.08, GLASS, -0.9, 1.5, 1.83), box(0.2, 0.05, 0.3, paint("#7a4e2c"), 0.7, 0.03, 2.0));
    return inked(g);
}
export function buildBeringin(root) {
    const r = rng(11), kit = natureKit(), rig = new ColorRig(root);
    const lawn = Object.assign(new THREE.MeshStandardMaterial({
        map: lawnTex(),
        roughness: 0.95
    }), {
        userData: {
            rich: "ground"
        }
    });
    const dryTop = Object.assign(new THREE.MeshStandardMaterial({
        map: crackTex("bare", "#c8a468", "#5e3f22"),
        roughness: 1
    }), {
        userData: {
            rich: "ground"
        }
    });
    root.add(terrain({
        x0: -46,
        x1: 262,
        z0: -130,
        z1: 134,
        cell: 2.5,
        h: groundY,
        tile: [
            14,
            10
        ],
        mat: lawn
    }));
    root.add(terrain({
        x0: -252,
        x1: -46,
        z0: -130,
        z1: 134,
        cell: 3,
        h: groundY,
        tile: [
            9,
            9
        ],
        mat: dryTop
    }));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), paint("#79bd56", 1));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.9;
    sea.receiveShadow = true;
    root.add(sea);
    for(let i = 0; i < 30; i++){
        const a = i / 30 * TAU + r() * 0.3, d = 650 + r() * 300, h = 70 + r() * 90, m = new THREE.Mesh(new THREE.ConeGeometry(110 + r() * 80, h, 6), paint(i % 2 ? "#8fb7c9" : "#9cc2d2", 1, {
            flat: true
        }));
        m.position.set(Math.cos(a) * d + 60, h / 2 - 2, Math.sin(a) * d);
        m.rotation.y = r() * 3;
        root.add(m);
    }
    const road = Object.assign(new THREE.MeshStandardMaterial({
        map: dirtTex("#b58a5c"),
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
    }), {
        userData: {
            rich: "ground"
        }
    });
    const cleared = Object.assign(new THREE.MeshStandardMaterial({
        map: dirtTex("#c79f6e"),
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
    }), {
        userData: {
            rich: "ground"
        }
    });
    root.add(terrain({
        x0: -45,
        x1: 46,
        z0: -6.2,
        z1: -1.8,
        cell: 1.5,
        h: (x, z)=>groundY(x, z) + 0.03,
        tile: [
            6,
            4
        ],
        mat: road
    }));
    root.add(terrain({
        x0: -45,
        x1: -4.8,
        z0: -13.6,
        z1: -6.2,
        cell: 1.5,
        h: (x, z)=>groundY(x, z) + 0.05,
        tile: [
            6,
            4
        ],
        mat: cleared
    }));
    root.add(terrain({
        x0: 4.8,
        x1: 46,
        z0: -13.6,
        z1: -6.2,
        cell: 1.5,
        h: (x, z)=>groundY(x, z) + 0.05,
        tile: [
            6,
            4
        ],
        mat: cleared
    }));
    const T = banyan(1, 5);
    T.traverse((o)=>{
        o.userData.soft = true;
    });
    T.position.set(TREE.x, groundY(TREE.x, TREE.z), TREE.z);
    root.add(T);
    const Yt = groundY(TREE.x, TREE.z), stoneM = paint("#9a948a", 0.95, {
        flat: true
    });
    for(let i = 0; i < 16; i++){
        const a = i / 16 * TAU, m = new THREE.Mesh(blobGeo(0.38 + r() * 0.12, i, 0.2, 0.7), stoneM);
        m.position.set(TREE.x + Math.cos(a) * 3.4, Yt + 0.15, TREE.z + Math.sin(a) * 3.4);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
    }
    const rope = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.05, 6, 36), paint("#b79a6a", 1));
    rope.rotation.x = Math.PI / 2;
    rope.position.set(TREE.x, Yt + 1.3, TREE.z);
    root.add(rope);
    const sign = signBoard([
        "JANGAN",
        "DITEBANG"
    ], {
        w: 1.7,
        h: 0.85,
        height: 0.55,
        style: {
            bg: "#d9c9a0",
            fg: "#7a1f1a",
            trim: "#6a4a2a"
        }
    });
    sign.position.set(SIGN.x, groundY(SIGN.x, SIGN.z), SIGN.z);
    sign.rotation.y = 0.3;
    root.add(sign);
    const E = excavator();
    E.g.traverse((o)=>{
        o.userData.soft = true;
    });
    E.g.position.set(EXC.x, groundY(EXC.x, EXC.z), EXC.z);
    E.g.rotation.y = EXC.yaw;
    root.add(E.g);
    const D = bulldozer();
    D.g.position.set(DOZ.x, groundY(DOZ.x, DOZ.z), DOZ.z);
    D.g.rotation.y = DOZ.yaw;
    root.add(D.g);
    for (const x of [
        -38,
        -30,
        -22,
        -14,
        14,
        22,
        30,
        38
    ]){
        const y = groundY(x, -13.6);
        root.add(box(0.06, 1.5, 0.06, paint("#c9a36b"), x, y + 0.75, -13.6), box(0.3, 0.14, 0.03, paint("#ff7a1a", 0.8, {
            emissive: "#ff5a00",
            ei: 0.25
        }), x + 0.16, y + 1.38, -13.6));
    }
    const zinc = Object.assign(new THREE.MeshStandardMaterial({
        map: (()=>{
            const t = ctex("zinc", 256, 256, (g)=>{
                g.fillStyle = "#b9c2c8";
                g.fillRect(0, 0, 256, 256);
                for(let x = 0; x < 256; x += 16){
                    g.fillStyle = "rgba(60,70,80,0.28)";
                    g.fillRect(x, 0, 6, 256);
                    g.fillStyle = "rgba(255,255,255,0.3)";
                    g.fillRect(x + 8, 0, 3, 256);
                }
            });
            const c = t.clone();
            c.repeat.set(1, 1);
            c.needsUpdate = true;
            return c;
        })(),
        roughness: 0.55,
        metalness: 0.3
    }), {});
    const fz = YARD.z - 4.9, fy = groundY(YARD.x, fz), fence = new THREE.Group();
    for(let i = 0; i < 7; i++){
        fence.add(box(2.5, 1.9, 0.06, zinc, YARD.x - 8.5 + i * 2.5 + 1.25, fy + 0.95, fz), box(0.12, 2.0, 0.12, paint("#5a4a3a"), YARD.x - 8.5 + i * 2.5, fy + 1.0, fz));
    }
    fence.add(box(0.12, 2.0, 0.12, paint("#5a4a3a"), YARD.x + 9, fy + 1.0, fz));
    root.add(inked(fence));
    const psign = signBoard([
        "PROYEK",
        "PELEBARAN JALAN"
    ], {
        w: 3.5,
        h: 1.4,
        height: 0.6,
        posts: false,
        style: {
            bg: "#f6c744",
            fg: "#1a1a1a",
            trim: "#3a3a3a"
        }
    });
    psign.position.set(YARD.x, fy + 0.3, fz + 0.05);
    root.add(psign);
    const tbl = new THREE.Group(), woodM = paint("#9a6a3a", 0.9);
    tbl.add(box(2.3, 0.08, 1.5, woodM, 0, 1.0, 0));
    for (const sx of [
        -1,
        1
    ])for (const sz of [
        -1,
        1
    ])tbl.add(box(0.08, 1.0, 0.08, woodM, sx * 1.05, 0.5, sz * 0.65));
    const bp = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.35), new THREE.MeshStandardMaterial({
        map: blueprintTex(),
        emissiveMap: blueprintTex(),
        emissive: "#ffffff",
        emissiveIntensity: 0.55,
        roughness: 0.9
    }));
    bp.rotation.x = -Math.PI / 2;
    bp.position.y = 1.045;
    tbl.add(bp);
    tbl.position.set(YARD.x - 0.2, groundY(YARD.x, YARD.z - 2.1), YARD.z - 2.1);
    tbl.rotation.y = 0.15;
    root.add(inked(tbl));
    for(let i = 0; i < 6; i++)root.add(box(0.5, 0.2, 0.3, paint("#cfc7b8"), YARD.x + 6 + i % 3 * 0.55, groundY(YARD.x + 6, YARD.z - 3.5) + 0.1 + Math.floor(i / 3) * 0.2, YARD.z - 3.7));
    const sand = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.1, 9), paint("#d8c08a", 1));
    sand.position.set(YARD.x - 6.5, groundY(YARD.x - 6.5, YARD.z - 3.2) + 0.5, YARD.z - 3.2);
    sand.castShadow = true;
    root.add(sand);
    const HUTS = [
        [
            66,
            26,
            0.3,
            "#f4e2b4",
            "#b4523a"
        ],
        [
            88,
            46,
            -0.4,
            "#a9dcc0",
            "#4a78b8"
        ],
        [
            70,
            48,
            0.2,
            "#f0a99a",
            "#b4523a"
        ],
        [
            102,
            36,
            -0.9,
            "#efc064",
            "#4f9a5a"
        ],
        [
            98,
            20,
            0.6,
            "#a4cdf0",
            "#b4523a"
        ],
        [
            62,
            40,
            0.9,
            "#f6c49a",
            "#4a78b8"
        ]
    ];
    for (const [x, z, yaw, c, rf] of HUTS){
        const h = hut(c, rf);
        h.position.set(x, groundY(x, z), z);
        h.rotation.y = yaw;
        root.add(h);
    }
    const W1 = well(1), W2 = well(2);
    W1.g.position.set(WELL1.x, groundY(WELL1.x, WELL1.z), WELL1.z);
    W2.g.position.set(WELL2.x, groundY(WELL2.x, WELL2.z), WELL2.z);
    root.add(W1.g, W2.g);
    const wsign = signBoard([
        "SUMUR",
        "WARGA"
    ], {
        w: 1.5,
        h: 0.7,
        height: 0.85,
        style: {
            bg: "#e9dcb8",
            fg: "#2a3a5a",
            trim: "#7a4a22"
        }
    });
    wsign.position.set(WELL1.x - 3.1, groundY(WELL1.x - 3.1, WELL1.z + 1.4), WELL1.z + 1.4);
    wsign.rotation.y = 0.35;
    root.add(wsign);
    const waterM = new THREE.MeshStandardMaterial({
        color: "#4fb8e8",
        emissive: "#2a88c0",
        emissiveIntensity: 0.3,
        roughness: 0.25
    });
    for(let i = 0; i < 10; i++){
        const a = i / 10 * TAU;
        const m = new THREE.Mesh(blobGeo(0.4, i + 40, 0.2, 0.7), stoneM);
        m.position.set(SPRING.x + Math.cos(a) * 1.3, groundY(SPRING.x, SPRING.z) + 0.1, SPRING.z + Math.sin(a) * 1.3);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
    }
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.2, 18), waterM);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(SPRING.x, groundY(SPRING.x, SPRING.z) + 0.12, SPRING.z);
    root.add(pool);
    const ch = [
        [
            SPRING.x,
            SPRING.z
        ],
        [
            54,
            24
        ],
        [
            61,
            27
        ],
        [
            67,
            29
        ],
        [
            72,
            32
        ],
        [
            WELL1.x - 3,
            WELL1.z - 1.5
        ]
    ];
    for(let i = 0; i < ch.length - 1; i++){
        const [x0, z0] = ch[i], [x1, z1] = ch[i + 1], len = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.55), waterM);
        m.position.set((x0 + x1) / 2, groundY((x0 + x1) / 2, (z0 + z1) / 2) + 0.07, (z0 + z1) / 2);
        m.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
        m.receiveShadow = true;
        root.add(m);
    }
    const dryM = new THREE.MeshStandardMaterial({
        map: crackTex("village", "#c9a36b", "#5e3f22"),
        roughness: 1,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4
    });
    const dry = terrain({
        x0: 56,
        x1: 110,
        z0: 16,
        z1: 58,
        cell: 2,
        h: (x, z)=>groundY(x, z) + 0.06,
        tile: [
            7,
            7
        ],
        mat: dryM
    });
    dry.castShadow = false;
    root.add(dry);
    const bare = new Batch();
    for(let i = 0; i < 9; i++){
        const x = BARE.x - 30 + r() * 60, z = BARE.z - 22 + r() * 44;
        bare.add(kit.q_DeadTree_1, at(x, groundY(x, z), z, r() * 6, 1.3 + r() * 0.7));
    }
    for(let i = 0; i < 16; i++){
        const x = BARE.x - 36 + r() * 72, z = BARE.z - 26 + r() * 52;
        bare.add(kit[`q_Rock_Medium_${1 + i % 3}`], at(x, groundY(x, z) - 0.05, z, r() * 6, 0.8 + r() * 1.3));
    }
    bare.build(root);
    const devil = new THREE.Group();
    devil.name = "pusaran";
    for(let i = 0; i < 9; i++){
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55 + (i + 1) * 0.3, 0.55 + i * 0.3, 0.9, 12, 1, true), new THREE.MeshBasicMaterial({
            color: "#d9b987",
            transparent: true,
            opacity: 0.26,
            side: THREE.DoubleSide,
            depthWrite: false
        }));
        m.position.y = 0.45 + i * 0.85;
        devil.add(m);
    }
    devil.position.set(BARE.x - 9, groundY(BARE.x - 9, BARE.z + 3), BARE.z + 3);
    root.add(devil);
    const veg = new Batch();
    for(let i = 0; i < 140; i++){
        const x = -44 + r() * 88, z = -50 + r() * 78;
        if (Math.hypot(x, z) < 27 || z > -14.8 && z < -1 || x > 24 && z > -16 && z < 8 || x < -40) continue;
        veg.add(kit[`tree_${1 + i % 5}`], at(x, groundY(x, z) - 0.1, z, r() * 6, 1.0 + r() * 0.9));
    }
    for(let i = 0; i < 40; i++){
        const x = 52 + r() * 70, z = 4 + r() * 58;
        if (HUTS.some(([hx, hz])=>Math.hypot(hx - x, hz - z) < 8) || Math.hypot(x - WELL1.x, z - WELL1.z) < 7 || Math.hypot(x - WELL2.x, z - WELL2.z) < 7) continue;
        veg.add(kit[`tree_${1 + i % 5}`], at(x, groundY(x, z) - 0.1, z, r() * 6, 0.9 + r() * 0.8));
    }
    for(let i = 0; i < 30; i++){
        const x = -40 + r() * 80, z = -20 + r() * 40;
        if (Math.hypot(x, z) < 22) continue;
        veg.add(kit.bush, at(x, groundY(x, z), z, r() * 6, 0.8 + r() * 0.7));
    }
    veg.build(root);
    const YS = groundY(SLAB.x, SLAB.z), slab = new THREE.Group();
    slab.name = "irisan";
    const soilSide = new THREE.MeshStandardMaterial({
        map: dirtTex("#8a5e3a"),
        roughness: 1
    }), top = new THREE.MeshStandardMaterial({
        map: rep(lawnTex(), 5, 1),
        roughness: 0.95
    });
    const face = new THREE.MeshStandardMaterial({
        map: sectionTex(),
        emissiveMap: sectionTex(),
        emissive: "#ffffff",
        emissiveIntensity: 0.35,
        roughness: 0.95
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(SEC_W, SEC_H, 3.2), [
        soilSide,
        soilSide,
        top,
        soilSide,
        face,
        soilSide
    ]);
    body.position.set(SLAB.x, YS + SEC_H / 2, SLAB.z);
    body.castShadow = body.receiveShadow = true;
    slab.add(body);
    slab.add(box(SEC_W + 0.6, 1.4, 3.6, soilSide, SLAB.x, YS - 0.7, SLAB.z));
    const mini = banyan(0.42, 7);
    mini.position.set(SLAB.x - SEC_W / 2 + TREE_FX * SEC_W, YS + SEC_H, SLAB.z);
    slab.add(mini);
    const spout = box(1.1, 0.7, 1.3, paint("#a9a39a", 0.9, {
        flat: true
    }), SLAB.x + 10.5, YS + 0.65, SLAB.z + 0.3);
    slab.add(spout);
    const basin = new THREE.Mesh(new THREE.CircleGeometry(1.4, 20), waterM);
    basin.rotation.x = -Math.PI / 2;
    basin.position.set(SLAB.x + 12.7, YS + 0.14, SLAB.z + 3.0);
    slab.add(basin);
    for(let i = 0; i < 12; i++){
        const a = i / 12 * TAU, m = new THREE.Mesh(blobGeo(0.34, i + 70, 0.2, 0.7), stoneM);
        m.position.set(SLAB.x + 12.7 + Math.cos(a) * 1.55, YS + 0.12, SLAB.z + 3.0 + Math.sin(a) * 1.55);
        m.castShadow = true;
        slab.add(m);
    }
    const brook = box(2.4, 0.05, 0.5, waterM, SLAB.x + 11.3, YS + 0.12, SLAB.z + 1.6);
    slab.add(brook);
    root.add(inked(slab));
    const ghost = new THREE.Group();
    ghost.name = "hantu";
    const gm = new THREE.MeshStandardMaterial({
        color: "#f6f6ff",
        emissive: "#aab4ff",
        emissiveIntensity: 0.6,
        roughness: 0.8,
        side: THREE.DoubleSide
    });
    const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.82, 1.6, 18, 1, true), gm);
    gb.position.y = 0.95;
    ghost.add(gb);
    const gh = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), gm);
    gh.position.y = 1.8;
    gh.scale.y = 1.08;
    ghost.add(gh);
    for(let i = 0; i < 9; i++){
        const a = i / 9 * TAU, m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), gm);
        m.position.set(Math.cos(a) * 0.76, 0.18, Math.sin(a) * 0.76);
        ghost.add(m);
    }
    const blk = new THREE.MeshBasicMaterial({
        color: "#16141c"
    });
    for (const sx of [
        -1,
        1
    ]){
        const e = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), blk);
        e.scale.set(0.07, 0.13, 0.05);
        e.position.set(sx * 0.17, 1.86, 0.4);
        ghost.add(e);
        const a = limb(V(sx * 0.7, 1.15, 0.1), V(sx * 1.25, 1.55, 0.2), 0.12, 0.09, gm, 6);
        a.castShadow = false;
        ghost.add(a);
    }
    const mo = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), blk);
    mo.scale.set(0.11, 0.17, 0.05);
    mo.position.set(0, 1.55, 0.42);
    ghost.add(mo);
    const GH = {
        x: -2.4,
        z: -8.0
    }, gy0 = groundY(GH.x, GH.z);
    ghost.position.set(GH.x, gy0, GH.z);
    ghost.visible = false;
    root.add(ghost);
    const starM = new THREE.MeshBasicMaterial({
        color: "#ffe36a"
    }), stars = [];
    for(let i = 0; i < 10; i++){
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), starM);
        m.visible = false;
        root.add(m);
        stars.push(m);
    }
    const smokeG = new THREE.SphereGeometry(1, 8, 6), puffs = [], wp = new THREE.Vector3();
    for (const src of [
        E.exh,
        D.exh
    ])for(let k = 0; k < 8; k++){
        const m = new THREE.Mesh(smokeG, new THREE.MeshBasicMaterial({
            color: "#55555c",
            transparent: true,
            opacity: 0,
            depthWrite: false
        }));
        m.visible = false;
        root.add(m);
        puffs.push({
            m,
            src,
            k
        });
    }
    const gE = E.g.position.y, gD = D.g.position.y;
    const tick = (id, f, t)=>{
        let boom = 0.75, stick = -1.1, bucket = -0.9;
        if (f < 40) boom = 0.5 + 0.25 * sm(f / 40);
        if (f >= 1068 && f < 1130) {
            const u = sm((f - 1068) / 50);
            boom = 0.75 + 0.22 * u;
            stick = -1.1 + 0.6 * u;
            bucket = -0.9 + 0.6 * sm((f - 1090) / 30);
        } else if (f >= 1130) {
            const u = sm((f - 1130) / 60);
            boom = 0.97 - 0.52 * u;
            stick = -0.5 - 0.9 * u;
            bucket = -0.3 - 0.8 * u;
            E.house.rotation.y = 2.14 * u;
        }
        if (f < 1130) E.house.rotation.y = 0;
        const on = f < 1190, vib = on ? Math.sin(t * 11) * 0.008 : 0;
        E.boom.rotation.z = boom + vib;
        E.stick.rotation.z = stick + vib * 1.4;
        E.bucket.rotation.z = bucket - vib;
        E.g.position.y = gE + (on ? Math.sin(t * 17) * 0.01 : 0);
        D.g.position.y = gD + (on ? Math.sin(t * 15 + 1) * 0.01 : 0);
        for (const p of puffs){
            const age = (t * 0.75 + p.k / 8) % 1, a = on ? Math.min(1, age / 0.1) * (1 - age) ** 1.3 * 0.55 : 0;
            p.src.getWorldPosition(wp);
            p.m.position.set(wp.x + age * 1.4, wp.y + 0.7 + age * 2.6, wp.z - age * 0.8);
            p.m.scale.setScalar(0.16 + age * 0.85);
            p.m.material.opacity = a;
            p.m.visible = a > 0.01;
        }
        let gv = 0, yaw = 0.95;
        if (f >= 380 && f < 440) gv = sm((f - 380) / 14);
        else if (f >= 648 && f < 674) {
            gv = sm((f - 648) / 8);
            yaw = 0.1;
        } else if (f >= 674 && f < 684) {
            gv = 1 - sm((f - 674) / 10);
            yaw = 0.1;
        }
        ghost.visible = gv > 0.01;
        ghost.scale.setScalar(1.25 * Math.max(0.01, gv));
        ghost.position.y = gy0 + 0.55 + 0.18 * Math.sin(t * 4.5);
        ghost.rotation.set(0, yaw, 0.08 * Math.sin(t * 3.2));
        const sa = (f - 674) / 18;
        stars.forEach((m, i)=>{
            const on2 = sa > 0 && sa < 1, a = i / stars.length * TAU;
            m.visible = on2;
            if (on2) {
                m.position.set(GH.x + Math.cos(a) * sa * 2.4, gy0 + 1.6 + Math.sin(a * 2) * 0.6 * sa + sa * 0.6, GH.z + 0.4 + Math.sin(a) * sa * 1.2);
                m.scale.setScalar(1 - sa * 0.8);
                m.rotation.set(t * 5, t * 4, 0);
            }
        });
        devil.rotation.y = t * 4;
        devil.children.forEach((c, i)=>{
            c.position.x = Math.sin(t * 2 + i * 0.7) * 0.35 * (i + 1) * 0.3;
            c.rotation.y = t * 2 + i;
        });
        const u = f < 1133 ? 0 : f >= 1246 ? 1 : sm((f - 1133) / 113);
        W1.water.position.y = 0.42 - 1.0 * u;
        W2.water.position.y = 0.42 - 1.0 * u;
        dryM.opacity = 0.96 * u;
        const L = 1.6 + 0.65 * Math.sin(Math.max(0, f - 1133) * 0.06);
        W1.rope.scale.y = L;
        W1.rope.position.y = 2.1 - L / 2;
        W1.bucket.position.y = 2.1 - L - 0.12;
    };
    return {
        rig,
        tick
    };
}
