import * as THREE from "three";
import { DIO, Batch, at, terrain, lawnTex, dirtTex, plankTex, paint, blobGeo, natureKit, hill } from "./diorama.js";
import { plate, signBoard, stencil } from "./labels.js";
import { ctex, rng } from "./paint.js";
import { Blockout } from "./blockout.js";
import { ColorRig } from "./rich.js";
import { heroPose, FINGER, NODULE, NODULE_LOCAL, DBLOCK } from "./story.js";
export const LABELS = {
    harvest: [
        "PANEN",
        "BULAN DEPAN"
    ],
    rhizobium: "RHIZOBIUM",
    factory: [
        "PABRIK PUPUK",
        "BAWAH TANAH"
    ],
    school: "SD NEGERI 2",
    exam: "UJIAN"
};
const smooth = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const groundY = (x, z)=>{
    const away = smooth(60, 160, Math.hypot(x * 0.6, Math.min(0, z + 40)));
    const h = hill(x, z, -60, -170, 90, 60, 26) + hill(x, z, 110, -190, 100, 60, 34) + hill(x, z, 20, -220, 140, 50, 40);
    return -0.02 + h * away + Math.sin(x * 0.05) * Math.cos(z * 0.06) * 0.25 * away;
};
const GREEN = [
    "#4fa83a",
    "#5cb843",
    "#3f9a35",
    "#6bc443"
], POD = "#a8d56e";
const leafMat = (hex)=>{
    const m = paint(hex, 0.85).clone();
    m.side = THREE.DoubleSide;
    return m;
};
const LEAF = GREEN.map(leafMat), STEM = paint("#4a9a3a", 0.9), PODM = paint(POD, 0.8);
const CIRC = new THREE.CircleGeometry(1, 6);
export function soyPlant(seed, h = 0.55, withPods = true) {
    const r = rng(seed), g = new THREE.Group(), k = h / 0.55;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * k, 0.02 * k, h, 5), STEM);
    stem.position.y = h / 2;
    g.add(stem);
    const nodes = 4;
    for(let n = 0; n < nodes; n++){
        const y = h * (0.28 + 0.2 * n), a0 = r() * 6.28 + n * 2.4, reach = h * (0.16 + 0.02 * (nodes - n));
        for(let s = 0; s < 3; s++){
            const a = a0 + (s - 1) * 0.55, m = new THREE.Mesh(CIRC, LEAF[(seed + n + s) % LEAF.length]);
            const ls = h * (0.15 + 0.03 * r());
            m.scale.set(ls, ls * 1.25, 1);
            m.position.set(Math.cos(a) * reach, y + (s === 1 ? 0.03 : 0) * h, Math.sin(a) * reach);
            m.rotation.set(-Math.PI / 2 + 0.35 + 0.2 * r(), 0, -a + Math.PI / 2);
            g.add(m);
        }
        if (withPods && n >= 1 && n <= 2) {
            const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.012 * k, 0.05 * k, 2, 5), PODM);
            p.position.set(Math.cos(a0 + 3) * reach * 0.5, y - 0.02, Math.sin(a0 + 3) * reach * 0.5);
            p.rotation.z = 0.8;
            g.add(p);
        }
    }
    return g;
}
const ROOT = paint("#e6d3a6", 0.8), NOD = paint("#c79a63", 0.9, {
    flat: true
}), CLOD = paint("#5b3f2a", 1, {
    flat: true
});
const NODIN = new THREE.MeshStandardMaterial({
    color: "#ff5f8a",
    emissive: "#ff3d73",
    emissiveIntensity: 0.55,
    roughness: 0.45
});
const cylBetween = (a, b, r0, r1, mat)=>{
    const d = b.clone().sub(a), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 5), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
};
export function rootSystem(seed, k = 1, o = {}) {
    const r = rng(seed), g = new THREE.Group(), nN = o.nodules ?? 44, nodR = o.nodR ?? 0.03;
    const tip = new THREE.Vector3(0.02 * k, -0.46 * k, 0), top = new THREE.Vector3(0, 0, 0);
    g.add(cylBetween(top, tip, 0.022 * k, 0.005 * k, ROOT));
    const spots = [], lat = 15;
    for(let i = 0; i < lat; i++){
        const t = 0.04 + 0.8 * (i / lat), y = -0.46 * k * t, side = i % 2 ? 1 : -1, ang = r() * 6.28;
        const len = (0.2 - 0.12 * t) * k * (0.8 + 0.5 * r()), dz = o.flat2d ? 0 : Math.sin(ang) * len * 0.8, dx = (o.flat2d ? 1 : Math.cos(ang)) * side * len;
        const a = new THREE.Vector3(0.02 * k * t, y, 0), b = new THREE.Vector3(a.x + dx, y - len * 0.45, dz);
        g.add(cylBetween(a, b, 0.009 * k, 0.003 * k, ROOT));
        for (const u of [
            0.35,
            0.7,
            1
        ])spots.push(a.clone().lerp(b, u));
        if (i % 3 === 0) {
            const c = b.clone().add(new THREE.Vector3(dx * 0.4, -len * 0.3, o.flat2d ? 0 : dz * 0.4));
            g.add(cylBetween(b, c, 0.004 * k, 0.002 * k, ROOT));
            spots.push(c);
        }
    }
    for(let i = 0; i < nN; i++){
        const p = spots[Math.floor(r() * spots.length) % spots.length].clone(), rr = nodR * k * (0.75 + 0.6 * r());
        const m = new THREE.Mesh(blobGeo(rr, seed * 17 + i, 0.18), NOD);
        m.position.copy(p);
        if (o.flat2d) m.position.z = 0.01 * k;
        g.add(m);
    }
    for(let i = 0; i < 9; i++){
        const p = spots[Math.floor(r() * spots.length) % spots.length];
        const m = new THREE.Mesh(blobGeo(0.012 * k, seed + i * 5, 0.3), CLOD);
        m.position.set(p.x + (r() - 0.5) * 0.02 * k, p.y + (r() - 0.5) * 0.02 * k, p.z + 0.012 * k);
        g.add(m);
    }
    return g;
}
export function splitNodule(rad) {
    const g = new THREE.Group(), halves = [];
    for (const s of [
        -1,
        1
    ]){
        const h = new THREE.Group(), om = NOD.clone();
        om.side = THREE.DoubleSide;
        om.flatShading = false;
        const outer = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 12, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), om);
        const face = (rr, mat, dx)=>{
            const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 24).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2), mat);
            m.position.x = dx;
            return m;
        };
        const coreMat = new THREE.MeshStandardMaterial({
            color: "#ff9db8",
            emissive: "#ff7aa0",
            emissiveIntensity: 0.8,
            roughness: 0.4
        });
        h.add(outer, face(rad * 0.985, NODIN, 0), face(rad * 0.55, coreMat, s * 0.002));
        h.userData.s = s;
        g.add(h);
        halves.push(h);
    }
    g.userData.halves = halves;
    return g;
}
export function buildAkar(root) {
    const r = rng(7), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const bo = new Blockout({
        "bund": {
            tex: ()=>dirtTex("#a87a4e"),
            tile: 2.6,
            rough: 1
        },
        "bund dark": {
            tex: ()=>dirtTex("#7a5232"),
            tile: 2.6,
            rough: 1
        },
        "topsoil": {
            tex: ()=>dirtTex("#5a3a22"),
            tile: 1.6,
            rough: 1
        },
        "subsoil": {
            tex: ()=>dirtTex("#8a5a34"),
            tile: 1.8,
            rough: 1
        },
        "clay": {
            tex: ()=>dirtTex("#c08a4a"),
            tile: 2,
            rough: 1
        },
        "turf": {
            tex: ()=>lawnTex(),
            tile: 4,
            rough: 0.95
        },
        "bambu": "#d9b86a",
        "bambu tua": "#a8843c",
        "alang": "#b8923e",
        "papan": {
            tex: ()=>plankTex("#b9814d"),
            tile: 1.4
        },
        "papan tua": {
            tex: ()=>plankTex("#9a6a43"),
            tile: 1.4
        },
        "tali": "#d8c9a0",
        "seragam putih": "#f4f1e6",
        "seragam merah": "#d6342b",
        "tas merah": "#d63a2a",
        "tas strap": "#8a1f18",
        "gesper": "#e9b83a",
        "batu": "#a9a39a"
    });
    const lawn = new THREE.MeshStandardMaterial({
        map: lawnTex(),
        roughness: 0.95
    });
    lawn.userData.rich = "ground";
    root.add(terrain({
        x0: -420,
        x1: 420,
        z0: -260,
        z1: 180,
        cell: 3.6,
        h: groundY,
        tile: [
            14,
            10
        ],
        mat: lawn
    }));
    const rows = ctex("ladang-rows", 1024, 1024, (g, rr)=>{
        g.fillStyle = "#6a4a2c";
        g.fillRect(0, 0, 1024, 1024);
        for(let i = 0; i < 16; i++){
            const y = i * 64;
            g.fillStyle = i % 2 ? "#4f8f35" : "#3f7f2e";
            g.fillRect(0, y + 14, 1024, 36);
            g.fillStyle = "rgba(120,200,80,0.35)";
            g.fillRect(0, y + 18, 1024, 8);
        }
        for(let i = 0; i < 2600; i++){
            g.fillStyle = `rgba(${rr() > 0.5 ? "30,90,30" : "170,230,110"},0.35)`;
            g.beginPath();
            g.arc(rr() * 1024, rr() * 1024, 2 + rr() * 5, 0, 6.28);
            g.fill();
        }
    });
    rows.wrapS = rows.wrapT = THREE.RepeatWrapping;
    rows.repeat.set(8, 6);
    const fieldMat = new THREE.MeshStandardMaterial({
        map: rows,
        roughness: 1
    });
    fieldMat.userData.rich = "ground";
    for (const cx of [
        0,
        60
    ]){
        const field = new THREE.Mesh(new THREE.PlaneGeometry(120, 80).rotateX(-Math.PI / 2), fieldMat);
        field.position.set(cx, 0.015, -36);
        field.receiveShadow = true;
        root.add(field);
    }
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(190, 230, 7, 1), paint("#6f8fb0", 1, {
        flat: true
    }));
    mtn.position.set(70, 85, -520);
    mtn.castShadow = false;
    root.add(mtn);
    const mtn2 = new THREE.Mesh(new THREE.ConeGeometry(150, 150, 6, 1), paint("#7f9fb8", 1, {
        flat: true
    }));
    mtn2.position.set(-190, 50, -480);
    mtn2.castShadow = false;
    root.add(mtn2);
    for (const cx of [
        0,
        60
    ]){
        bo.tag("bund", ()=>bo.frustum(cx - 34, cx + 34, 0, 0.3, 5.0, 6.4, 0.18, 0.1));
        bo.tag("bund dark", ()=>{
            bo.box(cx - 34, cx + 34, -0.1, 0.02, 4.8, 4.98);
            bo.box(cx - 40, cx + 40, -0.1, 0.012, 7.2, 9.6);
        });
    }
    const hut = (cx, cz, yaw = 0, o = {})=>bo.placed(cx, 0, cz, yaw, 1, ()=>{
            const ext = o.porch ? 1.0 : 0;
            bo.tag("bambu tua", ()=>{
                for (const [x, z] of [
                    [
                        -1.6,
                        -1.4
                    ],
                    [
                        1.6,
                        -1.4
                    ],
                    [
                        -1.6,
                        1.4 + ext
                    ],
                    [
                        1.6,
                        1.4 + ext
                    ]
                ])bo.cyl(x, z, 0, 1.0, 0.08, 6);
            });
            bo.tag("papan", ()=>bo.box(-1.9, 1.9, 1.0, 1.12, -1.7, 1.7 + ext));
            bo.tag("bambu", ()=>{
                bo.box(-1.8, 1.8, 1.12, 3.0, -1.6, -1.5);
                bo.box(-1.8, -1.7, 1.12, 3.0, -1.6, 1.6);
                bo.box(1.7, 1.8, 1.12, 3.0, -1.6, 1.6);
                bo.box(-1.8, -0.4, 1.12, 3.0, 1.5, 1.6);
                bo.box(0.4, 1.8, 1.12, 3.0, 1.5, 1.6);
            });
            bo.tag("bambu tua", ()=>{
                for(let i = 0; i < 8; i++)bo.box(-1.8 + i * 0.5, -1.74 + i * 0.5, 1.12, 3.0, 1.49, 1.62);
            });
            bo.gable(-2.3, 2.3, 3.0, -2.1, 2.1 + ext, 1.5, "x", "alang", "alang", "bambu tua");
            bo.tag("papan tua", ()=>bo.steps("z", 1.75 + ext, 1, -0.5, 0.5, 0, 3, 0.35, 0.4, "papan tua"));
        });
    hut(-26, 10, 0);
    hut(68, 9.5, 0, {
        porch: true
    });
    const fx = 60;
    bo.tag("bambu tua", ()=>{
        bo.cyl(fx - 3.4, 9.0, 0, 2.2, 0.05, 6);
        bo.cyl(fx + 3.4, 9.0, 0, 2.2, 0.05, 6);
        bo.rod([
            fx - 3.4,
            2.1,
            9.0
        ], [
            fx + 3.4,
            2.1,
            9.0
        ], 0.012, 5, "tali");
    });
    bo.tag("seragam putih", ()=>{
        bo.box(fx - 1.3, fx - 0.5, 1.15, 2.05, 8.95, 9.02);
        bo.box(fx - 1.55, fx - 1.3, 1.65, 2.05, 8.95, 9.02);
        bo.box(fx - 0.5, fx - 0.25, 1.65, 2.05, 8.95, 9.02);
    });
    bo.tag("seragam merah", ()=>{
        bo.box(fx + 0.3, fx + 1.0, 1.35, 2.05, 8.95, 9.02);
        bo.box(fx + 0.3, fx + 0.62, 1.1, 1.35, 8.95, 9.02);
        bo.box(fx + 0.68, fx + 1.0, 1.1, 1.35, 8.95, 9.02);
    });
    bo.tag("tas merah", ()=>bo.frustum(fx + 2.0, fx + 2.55, 0.12, 0.72, 5.8, 6.2, 0.03, 0.04));
    bo.tag("tas strap", ()=>{
        bo.box(fx + 2.08, fx + 2.12, 0.15, 0.7, 6.18, 6.24);
        bo.box(fx + 2.43, fx + 2.47, 0.15, 0.7, 6.18, 6.24);
        bo.box(fx + 2.0, fx + 2.55, 0.5, 0.56, 6.18, 6.25);
    });
    bo.tag("gesper", ()=>bo.box(fx + 2.2, fx + 2.34, 0.34, 0.46, 6.2, 6.27));
    bo.tag("bambu", ()=>{
        for(let i = -6; i <= 6; i++)bo.cyl(fx + i * 1.2, 3.2, 0, 1.1, 0.05, 6);
        bo.box(fx - 7.4, fx + 7.4, 0.35, 0.42, 3.15, 3.25);
        bo.box(fx - 7.4, fx + 7.4, 0.85, 0.92, 3.15, 3.25);
    });
    const dbx = DBLOCK[0], dbz = DBLOCK[2];
    bo.group("soilBlock", ()=>{
        bo.tag("turf", ()=>bo.box(dbx - 3.4, dbx + 3.4, -0.08, 0.04, dbz - 1.7, dbz + 1.7));
        bo.tag("topsoil", ()=>bo.box(dbx - 3.4, dbx + 3.4, -1.0, -0.08, dbz - 1.7, dbz + 1.7));
        bo.tag("subsoil", ()=>bo.box(dbx - 3.4, dbx + 3.4, -2.3, -1.0, dbz - 1.7, dbz + 1.7));
        bo.tag("clay", ()=>bo.box(dbx - 3.4, dbx + 3.4, -3.6, -2.3, dbz - 1.7, dbz + 1.7));
    });
    bo.tag("turf", ()=>{
        bo.box(dbx - 60, dbx + 60, -0.4, -0.02, dbz - 40, dbz - 1.75);
        bo.box(dbx - 60, dbx - 3.45, -0.4, -0.02, dbz - 1.75, dbz + 30);
        bo.box(dbx + 3.45, dbx + 60, -0.4, -0.02, dbz - 1.75, dbz + 30);
    });
    bo.build(root);
    const sgn = signBoard(LABELS.harvest, {
        w: 2.2,
        h: 1.1,
        height: 1.0,
        style: {
            bg: "#fff6dc",
            fg: "#a8321f",
            trim: "#7a4a22",
            font: "poster"
        }
    });
    sgn.position.set(fx + 0.6, 0, 4.4);
    sgn.rotation.y = -0.15;
    root.add(sgn);
    const exam = plate(LABELS.exam, {
        w: 0.55,
        h: 0.2,
        style: {
            bg: "#ffffff",
            fg: "#1d2f6f",
            trim: "#d6342b",
            trimW: 0.1
        }
    });
    exam.position.set(fx + 2.27, 0.33, 6.29);
    root.add(exam);
    const school = stencil(LABELS.school, {
        w: 0.9,
        h: 0.2,
        color: "#1d2f6f"
    });
    school.position.set(fx - 0.9, 1.5, 9.04);
    root.add(school);
    const V = new Batch();
    const plantRows = (cx, x0, x1, z0, z1)=>{
        for(let z = z0; z >= z1; z -= 0.72)for(let x = x0; x <= x1; x += 0.36){
            const jx = (r() - 0.5) * 0.08, jz = (r() - 0.5) * 0.08, h = 0.5 + 0.15 * r();
            V.add(soyPlant(Math.floor(r() * 1000), h, r() < 0.7), at(cx + x + jx, 0, z + jz, r() * 6.28, 1));
        }
    };
    plantRows(0, -15, 15, 4.3, -14);
    plantRows(60, -12, 12, 4.3, -12);
    const palm = (x, z, h, seed)=>{
        const g = new THREE.Group(), rr = rng(seed), trunk = paint("#8a6a44", 1), frond = leafMat("#3f9a35"), lean = (rr() - 0.5) * 0.5;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, h, 7), trunk);
        t.position.set(lean * h * 0.25, h / 2, 0);
        t.rotation.z = -lean * 0.5;
        g.add(t);
        for(let i = 0; i < 9; i++){
            const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4.6, 4).rotateZ(Math.PI / 2).translate(2.3, 0, 0), frond);
            f.position.set(lean * h * 0.5, h, 0);
            f.rotation.set(0, i * 0.7, -0.45 - rr() * 0.3);
            g.add(f);
        }
        V.add(g, at(x, groundY(x, z), z, rr() * 6, 1));
    };
    for (const [x, z] of [
        [
            -34,
            8
        ],
        [
            -30,
            13
        ],
        [
            -22,
            14
        ],
        [
            -40,
            6
        ],
        [
            -18,
            16
        ],
        [
            26,
            14
        ],
        [
            36,
            10
        ],
        [
            44,
            16
        ],
        [
            74,
            8
        ],
        [
            80,
            14
        ],
        [
            86,
            6
        ]
    ])palm(x, z, 7 + r() * 3.5, Math.floor(r() * 99));
    for(let i = 0; i < 90; i++){
        const x = -120 + r() * 240, z = -60 + r() * 90;
        if (Math.abs(z - 5) < 12 || Math.abs(x) < 40 && z > -20) continue;
        V.add(kit[pickK([
            "tree_1",
            "tree_2",
            "tree_3",
            "tree_4",
            "tree_5"
        ])], at(x, groundY(x, z), z, r() * 6, 0.9 + r() * 0.7));
    }
    for(let i = 0; i < 120; i++){
        const x = -80 + r() * 200, z = 9 + r() * 24;
        if (Math.abs(x - 60) < 6 && z < 13) continue;
        V.add(kit[pickK([
            "bush",
            "q_Grass_Common_Tall",
            "q_Grass_Common_Short",
            "q_Flower_4_Single"
        ])], at(x, groundY(x, z), z, r() * 6, 0.9 + r()));
    }
    V.build(root);
    const D = new THREE.Group();
    D.position.set(dbx, 0, dbz);
    root.add(D);
    const giant = soyPlant(5, 2.4, true);
    giant.traverse((o)=>{
        o.castShadow = true;
    });
    D.add(giant);
    const gr = rootSystem(11, 3.4, {
        nodules: 15,
        flat2d: true,
        nodR: 0.034
    });
    gr.position.set(0, -0.05, 0.03);
    D.add(gr);
    const big = new THREE.Group();
    big.name = "bigNodule";
    big.position.set(NODULE.x, NODULE.y, 0);
    D.add(big);
    big.add(new THREE.Mesh(new THREE.SphereGeometry(NODULE.r, 28, 20), new THREE.MeshStandardMaterial({
        color: "#c79a63",
        roughness: 0.9
    })));
    const bact = [], bm = new THREE.MeshStandardMaterial({
        color: "#ff8fb1",
        emissive: "#ff5f8a",
        emissiveIntensity: 0.6,
        roughness: 0.5
    });
    for(let i = 0; i < 70; i++){
        const a = r() * 6.28, d = Math.sqrt(r()) * NODULE.r * 0.82, m = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.07, 3, 6), bm);
        m.position.set(NODULE.x + Math.cos(a) * d, NODULE.y + Math.sin(a) * d, 0.02 + r() * 0.03);
        m.userData = {
            a,
            d,
            i
        };
        D.add(m);
        bact.push(m);
    }
    const pl = plate(LABELS.rhizobium, {
        w: 1.25,
        h: 0.36,
        style: {
            bg: "#ffffff",
            fg: "#c2185b",
            trim: "#c2185b",
            trimW: 0.1,
            font: "poster"
        }
    });
    pl.position.set(NODULE.x + 0.1, NODULE.y - NODULE.r - 0.35, 0.06);
    D.add(pl);
    const fac = signBoard(LABELS.factory, {
        w: 2.5,
        h: 0.9,
        height: 0.7,
        style: {
            bg: "#fff6dc",
            fg: "#1d2f6f",
            trim: "#c8312b",
            font: "poster"
        }
    });
    fac.position.set(dbx - 2.1, 0.02, dbz + 1.35);
    fac.rotation.y = 0.12;
    root.add(fac);
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 8), paint("#8a8f9a", 0.7));
    chim.position.set(NODULE.x - 0.25, NODULE.y + NODULE.r + 0.2, 0.0);
    chim.name = "cerobong";
    D.add(chim);
    const hero = new THREE.Group();
    hero.name = "heroPlant";
    root.add(hero);
    hero.add(soyPlant(3, 0.7, true));
    hero.add(rootSystem(21, 1.5, {
        nodules: 42,
        nodR: 0.028
    }));
    const n0 = splitNodule(0.06);
    n0.name = "nodule0";
    n0.position.set(...NODULE_LOCAL);
    hero.add(n0);
    const finger = new THREE.Group();
    finger.name = "finger";
    const fm = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.16, 4, 8), new THREE.MeshStandardMaterial({
        color: "#f1d6bd",
        roughness: 0.7
    }));
    fm.rotation.z = Math.PI / 2;
    finger.add(fm);
    const nail = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8).scale(1.3, 0.55, 0.9), new THREE.MeshStandardMaterial({
        color: "#ffeee2",
        roughness: 0.25
    }));
    nail.position.set(-0.085, 0.0, 0.011);
    finger.add(nail);
    root.add(finger);
    hero.visible = false;
    finger.visible = false;
    const rig = new ColorRig(root);
    const tick = (_id, f, t)=>{
        const hp = heroPose(f);
        hero.visible = hp.visible;
        if (hp.visible) {
            hero.position.set(...hp.pos);
            hero.rotation.set(hp.tilt, hp.yaw, hp.roll, "YXZ");
            hero.scale.setScalar(hp.scale);
        }
        n0.userData.halves.forEach((h)=>{
            const s = h.userData.s;
            h.rotation.y = -s * hp.open * 1.25;
            h.position.x = s * hp.open * 0.012;
        });
        const fg = FINGER(f);
        finger.visible = hp.visible && fg.visible;
        if (finger.visible) {
            finger.position.set(...fg.pos);
            finger.rotation.set(0, fg.ry, fg.rz, "YXZ");
        }
        for (const m of bact){
            const u = m.userData, sp = 0.9 + 0.5 * (u.i % 5 / 5), a = u.a + t * sp * (u.i % 2 ? 1 : -1);
            m.position.x = NODULE.x + Math.cos(a) * u.d;
            m.position.y = NODULE.y + Math.sin(a) * u.d;
            m.rotation.z = a + Math.PI / 2 + Math.sin(t * 6 + u.i) * 0.3;
            const s = 1 + 0.18 * Math.sin(t * 5 + u.i);
            m.scale.set(s, 1 / s, s);
        }
        giant.rotation.z = Math.sin(t * 1.3) * 0.012;
    };
    return {
        rig,
        tick
    };
}
