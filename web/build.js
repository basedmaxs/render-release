import * as THREE from "three";
import { DIO, Batch, at, terrain, hill, lawnTex, fieldsTex, dirtTex, plankTex, texMat, natureKit, paint, tuft } from "./diorama.js";
import { signBoard, plate } from "./labels.js";
import { ctex, rng } from "./paint.js";
import { ColorRig } from "./rich.js";
import { leafPt, BITE, SIREN, SLAB, SAUNG, FLOOR_Y, LEAF_BASE, LEAF_DIR, LEAF_LEN, smooth, clamp01 } from "./story.js";
export const LABELS = {
    corn: [
        "KEBUN JAGUNG"
    ],
    paddy: [
        "SAWAH PAK TARSO"
    ],
    saung: [
        "SAUNG"
    ]
};
export const groundY = (x, z)=>{
    const away = smooth(44, 100, Math.hypot(x * 0.85, z));
    let h = hill(x, z, -70, -80, 60, 50, 16) + hill(x, z, 60, -95, 70, 55, 20) + hill(x, z, 120, 10, 50, 50, 9) + hill(x, z, -120, 30, 50, 50, 11) + hill(x, z, -10, 110, 70, 40, 7);
    h += (Math.sin(x * 0.05 + 1) * Math.cos(z * 0.06) * 1.2 + Math.sin(x * 0.12) * Math.sin(z * 0.1) * 0.5) * (0.2 + 0.8 * away);
    const basin = smooth(-2.4, -3.4, z) * (1 - smooth(62, 78, Math.abs(x))) * (1 - smooth(-52, -64, z) * 0.0);
    return -0.02 + h * away - 0.5 * basin;
};
const farY = (x, z)=>{
    const d = Math.max(0, -z - 150);
    return 3 + Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 2) * 3 + smooth(80, 280, d) * (55 + 35 * Math.sin(x * 0.008 + 1.3) + 14 * Math.sin(x * 0.02));
};
const dsMat = (hex, rough = 0.8)=>new THREE.MeshStandardMaterial({
        color: hex,
        roughness: rough,
        side: THREE.DoubleSide
    });
const BITES = [
    0.5,
    0.58,
    0.66
];
const leafWidth = (u, bitten)=>{
    let w = 0.18 * (1 - 0.55 * u * u);
    if (bitten) for (const c of BITES){
        const d = (u - c) / 0.03;
        if (Math.abs(d) < 1) w -= 0.12 * Math.sqrt(1 - d * d);
    }
    return w;
};
const leafGeo = (N = 90, lift = 0)=>{
    const pos = [], idx = [];
    for(let i = 0; i <= N; i++){
        const u = i / N, [dx, dz] = LEAF_DIR, c = leafPt(u), wl = leafWidth(u, false), wr = leafWidth(u, true);
        pos.push(c[0] - -dz * wl, c[1] + lift, c[2] - dx * wl, c[0] + -dz * wr, c[1] + lift, c[2] + dx * wr);
        if (i < N) {
            const a = i * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
};
const cornPlant = (seed)=>{
    const r = rng(seed), g = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 2.3, 5), paint("#7fb03f"));
    stalk.position.y = 1.15;
    g.add(stalk);
    for(let k = 0; k < 6; k++){
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.012, 0.15 + 0.03 * (k % 3)), paint(k % 2 ? "#4fa23a" : "#5fb844", 0.85));
        leaf.geometry.translate(0.5, 0, 0);
        leaf.position.y = 0.55 + 0.28 * k;
        leaf.rotation.set(0, k * 2.4 + r() * 1.2, 0.18 + 0.22 * r());
        leaf.rotation.order = "YXZ";
        g.add(leaf);
    }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 5), paint("#d9c25a"));
    tassel.position.y = 2.45;
    g.add(tassel);
    const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 6), paint("#e5c449"));
    cob.position.set(0.09, 1.35, 0);
    cob.rotation.z = 0.25;
    g.add(cob);
    return g;
};
export function buildSawah(root, _kit) {
    const r = rng(11), kit = natureKit(), pickK = (a)=>a[Math.floor(r() * a.length) % a.length];
    const lawn = new THREE.MeshStandardMaterial({
        map: lawnTex("#6fc44a", "#5fb83f"),
        roughness: 0.95
    });
    lawn.userData.rich = "ground";
    root.add(terrain({
        x0: -420,
        x1: 420,
        z0: -150,
        z1: 150,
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
    const dirt = new THREE.MeshStandardMaterial({
        map: dirtTex(),
        roughness: 1
    });
    dirt.userData.rich = "ground";
    dirt.map = dirt.map.clone();
    dirt.map.repeat.set(75, 1);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(140, 1.9).rotateX(-Math.PI / 2), dirt);
    path.position.set(0, 0.03, 0);
    path.receiveShadow = true;
    root.add(path);
    const paddyTex = ctex("paddy", 1024, 1024, (g, rr)=>{
        g.fillStyle = "#86cf49";
        g.fillRect(0, 0, 1024, 1024);
        for(let y = 0; y < 1024; y += 64){
            g.fillStyle = y % 128 ? "#a7dcec" : "#6fbf3a";
            g.fillRect(0, y + 44, 1024, 14);
        }
        for(let i = 0; i < 1400; i++){
            const x = rr() * 1024, y = rr() * 1024;
            g.fillStyle = rr() < 0.5 ? "#5aa835" : "#b3e86a";
            g.fillRect(x, y, 3 + rr() * 5, 10 + rr() * 14);
        }
    });
    const paddyM = new THREE.MeshStandardMaterial({
        map: paddyTex.clone(),
        roughness: 0.85
    });
    paddyM.map.repeat.set(15, 6);
    paddyM.map.needsUpdate = true;
    paddyM.userData.rich = "ground";
    const paddy = new THREE.Mesh(new THREE.PlaneGeometry(150, 60).rotateX(-Math.PI / 2), paddyM);
    paddy.position.set(0, -0.08, -33);
    paddy.receiveShadow = true;
    root.add(paddy);
    const stubbleTex = ctex("stubble", 512, 512, (g, rr)=>{
        g.fillStyle = "#c9b469";
        g.fillRect(0, 0, 512, 512);
        for(let y = 0; y < 512; y += 32){
            g.fillStyle = y % 64 ? "#b99f52" : "#d9c87c";
            g.fillRect(0, y + 10, 512, 8);
        }
        for(let i = 0; i < 700; i++){
            g.fillStyle = rr() < 0.5 ? "#a98e45" : "#e4d58e";
            g.fillRect(rr() * 512, rr() * 512, 2 + rr() * 3, 6 + rr() * 8);
        }
    });
    const stubM = new THREE.MeshStandardMaterial({
        map: stubbleTex.clone(),
        roughness: 1
    });
    stubM.map.repeat.set(4, 1.6);
    stubM.map.needsUpdate = true;
    stubM.userData.rich = "ground";
    const stub = new THREE.Mesh(new THREE.PlaneGeometry(26, 10).rotateX(-Math.PI / 2), stubM);
    stub.position.set(-15, -0.05, -9);
    stub.receiveShadow = true;
    root.add(stub);
    const T = new Batch();
    for(let x = 2; x < 34; x += 0.8)for(let z = -3.7; z > -10; z -= 0.7){
        if (Math.abs(x - SAUNG[0]) < 2.4 && z > SAUNG[1] - 1.6 && z < SAUNG[1] + 1.6) continue;
        T.add(tuft(Math.floor(r() * 99), 0.55 + r() * 0.2, r() < 0.5 ? "#6fcf3a" : "#58b43c"), at(x + (r() - 0.5) * 0.3, -0.05, z + (r() - 0.5) * 0.3, r() * 6, 1));
    }
    for(let x = -26; x < -2; x += 1.6)for(let z = -3.7; z > -13; z -= 1.4)T.add(tuft(Math.floor(r() * 99), 0.16, "#c9b469"), at(x, -0.04, z, r() * 6, 1));
    T.build(root, {
        cast: false
    });
    const C = new Batch();
    let nCorn = 0;
    for(let x = -12; x <= 32; x += 1.2)for(let z = 5.6; z <= 21; z += 1.1){
        const px = x + (r() - 0.5) * 0.35, pz = z + (r() - 0.5) * 0.3;
        if (Math.hypot(px - LEAF_BASE[0], pz - LEAF_BASE[2]) < 1.1) continue;
        C.add(cornPlant(Math.floor(r() * 1000)), at(px, groundY(px, pz), pz, r() * 6.28, 0.9 + r() * 0.25));
        nCorn++;
    }
    C.build(root);
    const hero = new THREE.Group();
    root.add(hero);
    const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 2.5, 6), paint("#7fb03f"));
    hs.position.set(LEAF_BASE[0], 1.25, LEAF_BASE[2]);
    hs.castShadow = true;
    hero.add(hs);
    for(let k = 0; k < 4; k++){
        const l = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.012, 0.17), paint("#4fa23a", 0.85));
        l.geometry.translate(0.5, 0, 0);
        l.position.set(LEAF_BASE[0], 1.45 + 0.28 * k, LEAF_BASE[2]);
        l.rotation.set(0, 1.0 + k * 1.7, 0.22);
        l.rotation.order = "YXZ";
        l.castShadow = true;
        hero.add(l);
    }
    const leaf = new THREE.Mesh(leafGeo(), dsMat("#58b43c", 0.7));
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    hero.add(leaf);
    const rib = new THREE.Mesh(leafGeo(90, 0.006), dsMat("#8fd05a", 0.7));
    rib.scale.set(1, 1, 1);
    rib.castShadow = false;
    hero.add(rib);
    const bodyM = [
        paint("#9bdc3a", 0.7),
        paint("#7fc22d", 0.7)
    ], limpM = paint("#cfdba0", 0.9), headM = paint("#3a5a1a", 0.8), eyeM = paint("#ffffff", 0.4);
    const cat = new THREE.Group(), segs = [];
    const NS = 8;
    for(let i = 0; i < NS; i++){
        const s = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.095 : 0.078 + 0.004 * (NS - i) * 0.3, 10, 8), i === 0 ? headM : bodyM[i % 2]);
        s.castShadow = true;
        segs.push(s);
        cat.add(s);
    }
    for (const sx of [
        -1,
        1
    ]){
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeM);
        e.userData.eye = sx;
        segs[0].add(e);
        e.position.set(sx * 0.045, 0.035, 0.07);
    }
    root.add(cat);
    const Sg = new Batch(), [sx, sz] = SAUNG, bamboo = paint("#b59a4a", 0.8), thatch = paint("#c9a24c", 0.95), wood = paint("#8a5a34", 0.85);
    const plank = texMat(plankTex(), 1.6, 1.2);
    Sg.addGeo(new THREE.BoxGeometry(3.4, 0.1, 2.6), plank, new THREE.Matrix4().makeTranslation(sx, FLOOR_Y - 0.05, sz));
    for (const [dx, dz] of [
        [
            -1.6,
            -1.2
        ],
        [
            1.6,
            -1.2
        ],
        [
            -1.6,
            1.2
        ],
        [
            1.6,
            1.2
        ]
    ]){
        Sg.addGeo(new THREE.CylinderGeometry(0.08, 0.09, FLOOR_Y + 0.1, 6), bamboo, new THREE.Matrix4().makeTranslation(sx + dx, (FLOOR_Y + 0.1) / 2 - 0.1, sz + dz));
        Sg.addGeo(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), bamboo, new THREE.Matrix4().makeTranslation(sx + dx, FLOOR_Y + 1.1, sz + dz));
    }
    for (const s of [
        -1,
        1
    ]){
        const roof = new THREE.BoxGeometry(4.0, 0.1, 1.9);
        roof.translate(0, 0.05, 0.95 * s);
        Sg.addGeo(roof, thatch, new THREE.Matrix4().makeTranslation(sx, FLOOR_Y + 2.2, sz).multiply(new THREE.Matrix4().makeRotationX(-s * 0.5)));
    }
    Sg.addGeo(new THREE.BoxGeometry(3.4, 0.5, 0.06), bamboo, new THREE.Matrix4().makeTranslation(sx, FLOOR_Y + 0.35, sz - 1.25));
    for(let i = 0; i < 3; i++)Sg.addGeo(new THREE.BoxGeometry(0.9, 0.08, 0.3), wood, new THREE.Matrix4().makeTranslation(sx - 1.6 + i * 0.0, 0.15 + i * 0.25, sz + 1.5 + 0.12 * (2 - i) + 0.0 + 0.0 * i));
    Sg.build(root);
    const pl = plate(LABELS.saung, {
        w: 1.5,
        h: 0.5
    });
    pl.position.set(sx, FLOOR_Y + 2.15, sz + 1.32);
    pl.rotation.x = -0.12;
    root.add(pl);
    const s1 = signBoard(LABELS.corn, {
        w: 2.2,
        h: 0.8,
        height: 0.9,
        style: {
            bg: "#fff6dc",
            fg: "#2c5a2a",
            trim: "#7a4a22"
        }
    });
    s1.position.set(-7.5, 0, 3.0);
    s1.rotation.y = 0.25;
    root.add(s1);
    const s2 = signBoard(LABELS.paddy, {
        w: 2.6,
        h: 0.8,
        height: 0.9,
        style: {
            bg: "#fff6dc",
            fg: "#2c5a2a",
            trim: "#7a4a22"
        }
    });
    s2.position.set(-9.5, -0.05, -2.2);
    s2.rotation.y = 0.15;
    root.add(s2);
    const V = new Batch();
    const trees = [
        "tree_1",
        "tree_2",
        "tree_3",
        "tree_4",
        "tree_5"
    ];
    const tree = (x, z, h)=>V.add(kit[pickK(trees)], at(x, groundY(x, z), z, r() * 6, h / 6));
    for(let i = 0; i < 90; i++){
        const x = -150 + r() * 300, z = -140 + r() * 85;
        tree(x, z, 6 + r() * 5);
    }
    for(let i = 0; i < 50; i++){
        const x = -150 + r() * 300, z = 30 + r() * 80;
        tree(x, z, 5 + r() * 5);
    }
    for (const [x, z] of [
        [
            -24,
            3.0
        ],
        [
            -14,
            2.6
        ],
        [
            -6,
            -1.8
        ],
        [
            30,
            2.6
        ],
        [
            -30,
            -1.5
        ],
        [
            38,
            -1.8
        ]
    ])tree(x, z, 5.5 + r() * 2);
    for(let i = 0; i < 60; i++){
        const x = -60 + r() * 130, z = (r() < 0.5 ? -1 : 1) * (1.6 + r() * 1.2);
        if (Math.abs(z) < 1.1) continue;
        V.add(kit[pickK([
            "q_Grass_Common_Tall",
            "q_Flower_3_Group",
            "q_Flower_4_Group",
            "q_Grass_Wispy_Tall"
        ])], at(x, groundY(x, z), z, r() * 6, 0.8 + r() * 0.5));
    }
    for(let i = 0; i < 24; i++){
        const x = -80 + r() * 170, z = 28 + r() * 20;
        V.add(kit[pickK([
            "bush",
            "bush_flowers"
        ])], at(x, groundY(x, z), z, r() * 6, 1 + r() * 0.8));
    }
    V.build(root);
    const siren = new THREE.Group();
    siren.position.set(SIREN[0], 0, SIREN[2]);
    root.add(siren);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.09), paint("#6a4a2a"));
    post.position.y = 0.85;
    post.castShadow = true;
    siren.add(post);
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.45), paint("#6a4a2a"));
    sb.position.y = 0.05;
    siren.add(sb);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), paint("#f4f1e6"));
    lampBase.position.y = 1.76;
    siren.add(lampBase);
    const domeM = new THREE.MeshStandardMaterial({
        color: "#e0302c",
        emissive: "#ff3b30",
        emissiveIntensity: 1.2,
        roughness: 0.4
    });
    domeM.userData.noRich = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeM);
    dome.position.y = 1.82;
    siren.add(dome);
    const ringM = new THREE.MeshStandardMaterial({
        color: "#ff5a4a",
        emissive: "#ff3b30",
        emissiveIntensity: 0.9,
        roughness: 0.5
    });
    ringM.userData.noRich = true;
    const rings = [
        0,
        1,
        2
    ].map(()=>{
        const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 56).rotateX(Math.PI / 2), ringM);
        m.position.set(SIREN[0], 1.95, SIREN[2]);
        m.castShadow = false;
        root.add(m);
        return m;
    });
    const slab = new THREE.Group();
    root.add(slab);
    const secTex = ctex("leafsection", 1024, 640, (g, rr)=>{
        g.fillStyle = "#e6f5c4";
        g.fillRect(0, 0, 1024, 640);
        g.fillStyle = "#a9d862";
        g.fillRect(0, 0, 1024, 70);
        g.fillRect(0, 570, 1024, 70);
        g.strokeStyle = "#2f7a3a";
        g.lineWidth = 5;
        for(let x = 0; x < 1024; x += 96){
            g.strokeRect(x + 4, 6, 88, 58);
            g.strokeRect(x + 4, 576, 88, 58);
        }
        g.fillStyle = "#e9f6c8";
        g.fillRect(0, 0, 1024, 10);
        for(let x = 0; x < 1024; x += 64){
            g.fillStyle = "#5fb844";
            g.beginPath();
            g.roundRect(x + 5, 80, 54, 210, 20);
            g.fill();
            g.lineWidth = 5;
            g.strokeStyle = "#2f7a3a";
            g.stroke();
            for(let k = 0; k < 5; k++){
                g.fillStyle = "#2f8f3a";
                g.beginPath();
                g.arc(x + 20 + rr() * 24, 110 + k * 36 + rr() * 8, 6.5, 0, 6.3);
                g.fill();
            }
        }
        for(let row = 0; row < 3; row++)for(let x = 0; x < 1100; x += 92){
            g.fillStyle = "#79c850";
            g.beginPath();
            g.arc(x + (row % 2 ? 46 : 0), 340 + row * 70, 36, 0, 6.3);
            g.fill();
            g.lineWidth = 4;
            g.strokeStyle = "#2f7a3a";
            g.stroke();
            g.fillStyle = "#2f8f3a";
            g.beginPath();
            g.arc(x + (row % 2 ? 46 : 0) + 8, 340 + row * 70 - 4, 6, 0, 6.3);
            g.fill();
        }
        g.fillStyle = "#efe2a8";
        g.beginPath();
        g.arc(820, 440, 58, 0, 6.3);
        g.fill();
        g.strokeStyle = "#a48a3a";
        g.lineWidth = 6;
        g.stroke();
        g.fillStyle = "#c9e8f0";
        g.beginPath();
        g.arc(820, 440, 30, 0, 6.3);
        g.fill();
    });
    const secM = new THREE.MeshStandardMaterial({
        map: secTex,
        roughness: 0.9
    });
    secM.userData.noRich = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), secM);
    face.position.set(0, 0, 0.252);
    slab.add(face);
    const block = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 0.5), paint("#4fa23a", 0.85));
    block.castShadow = true;
    slab.add(block);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.0, 0.34), paint("#6a4a2a"));
    stand.position.set(0, -1.2, 0);
    slab.add(stand);
    const sbase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.8), paint("#6a4a2a"));
    sbase.position.set(0, -1.7, 0);
    slab.add(sbase);
    slab.position.set(SLAB[0], SLAB[1], SLAB[2]);
    const ripShape = new THREE.Shape();
    [
        [
            0,
            0.35
        ],
        [
            0.14,
            0.2
        ],
        [
            0.07,
            0.05
        ],
        [
            0.2,
            -0.1
        ],
        [
            0.05,
            -0.18
        ],
        [
            0,
            -0.3
        ],
        [
            -0.06,
            -0.15
        ],
        [
            -0.2,
            -0.05
        ],
        [
            -0.08,
            0.08
        ],
        [
            -0.17,
            0.22
        ]
    ].forEach(([x, y], i)=>i ? ripShape.lineTo(x, y) : ripShape.moveTo(x, y));
    const rip = new THREE.Mesh(new THREE.ShapeGeometry(ripShape), new THREE.MeshStandardMaterial({
        color: "#4a3418",
        roughness: 1
    }));
    rip.position.set(0.1, 0.25, 0.256);
    rip.scale.setScalar(0.001);
    slab.add(rip);
    const bigHead = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), paint("#9bdc3a", 0.7));
    bigHead.position.set(-0.35, 1.0, 0.35);
    bigHead.castShadow = true;
    slab.add(bigHead);
    const jaws = [
        -1,
        1
    ].map((s)=>{
        const j = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 6), paint("#3a2a14", 0.8));
        j.position.set(-0.35 + s * 0.14, 0.62, 0.55);
        j.rotation.z = s * 0.3;
        slab.add(j);
        return j;
    });
    for (const s of [
        -1,
        1
    ]){
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), eyeM);
        e.position.set(-0.35 + s * 0.17, 1.12, 0.7);
        slab.add(e);
    }
    const waspBody = paint("#2a2218", 0.6), waspAb = paint("#e0872a", 0.6), wingM = dsMat("#e8f3ff", 0.4);
    const NW = 14, wasps = [];
    for(let i = 0; i < NW; i++){
        const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), waspBody);
        b.scale.set(0.07, 0.07, 0.16);
        g.add(b);
        const ab = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), waspAb);
        ab.scale.set(0.075, 0.075, 0.12);
        ab.position.z = -0.17;
        g.add(ab);
        const hd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), waspBody);
        hd.position.z = 0.16;
        g.add(hd);
        const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.09), wingM);
        w1.geometry.translate(0.11, 0, 0);
        w1.position.set(0.04, 0.07, 0);
        const w2 = w1.clone();
        w2.scale.x = -1;
        w2.position.x = -0.04;
        g.add(w1, w2);
        g.scale.setScalar(1.7);
        g.visible = false;
        root.add(g);
        wasps.push({
            g,
            w1,
            w2,
            s: [
                78 + r() * 10,
                9 + r() * 6,
                6 + r() * 14
            ],
            t: [
                BITE[0] + (r() - 0.5) * 0.5,
                BITE[1] + 0.1 + r() * 0.25,
                BITE[2] + (r() - 0.5) * 0.4
            ],
            k: i
        });
    }
    const rig = new ColorRig(root);
    rig.add({
        pos: [
            SAUNG[0] + 1.2,
            FLOOR_Y + 1.5,
            SAUNG[1] + 1.1
        ],
        color: "#ffb04a",
        intensity: 22,
        range: 8,
        per: {
            golden: {
                k: 1
            }
        },
        halo: {
            size: 2.6,
            k: 0.8
        }
    });
    void nCorn;
    const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    const tick = (id, f, _t)=>{
        const limp = f >= 1395, near = id === 2 || id === 3 || id === 13 || id >= 16 && id <= 17 || id === 1 || id === 11 || id === 12 || id === 14 || id === 15;
        cat.visible = near;
        const ph = f * 0.2;
        for(let i = 0; i < NS; i++){
            const u = 0.62 - i * 0.032, side = limp ? 0.1 : 0.035 + (i === 0 ? 0.03 * Math.sin(f * 0.9) : 0);
            const p = leafPt(u, side), hump = limp ? 0 : 0.05 * Math.max(0, Math.sin(ph - i * 0.8));
            segs[i].position.set(p[0], p[1] + 0.075 + hump, p[2]);
            segs[i].material = i === 0 ? headM : limp ? limpM : bodyM[i % 2];
        }
        const sOn = f >= 830 && f < 1062;
        siren.visible = sOn;
        domeM.emissiveIntensity = 0.8 + 0.7 * (0.5 + 0.5 * Math.sin(f * 0.5));
        rings.forEach((m, i)=>{
            m.visible = sOn;
            const u = (((f - 838) / 42 + i / 3) % 1 + 1) % 1, rad = 0.35 + 9 * Math.pow(u, 0.85);
            m.scale.set(rad, 1 - 0.7 * u, rad);
        });
        slab.visible = id === 9 || id === 10;
        const jaw = Math.max(0, Math.sin((f - 663) * 0.35)), open = clamp01((f - 690) / 50);
        rip.scale.setScalar(Math.max(0.001, open * 1.9));
        jaws.forEach((j, k)=>{
            const s = k ? 1 : -1;
            j.rotation.z = s * (0.15 + 0.5 * (1 - jaw) * (f < 760 ? 1 : 0.4));
        });
        bigHead.position.y = 1.0 - 0.05 * Math.sin((f - 663) * 0.35) - 0.2 * open * 0.3;
        for (const w of wasps){
            const f0 = 1060 + w.k * 5, f1 = 1380 + w.k % 4 * 4, u = clamp01((f - f0) / (f1 - f0)), vis = f >= 1056 && f < 1424 && id >= 14 && id <= 17;
            w.g.visible = vis;
            if (!vis) continue;
            const x = w.s[0] + (w.t[0] - w.s[0]) * u, z = w.s[2] + (w.t[2] - w.s[2]) * u, y = w.s[1] + (w.t[1] - w.s[1]) * Math.pow(u, 1.7);
            const wob = (1 - u) * 0.5, px = x + Math.sin(f * 0.21 + w.k) * wob, pz = z + Math.cos(f * 0.17 + w.k * 2) * wob, py = y + Math.sin(f * 0.3 + w.k) * 0.12 + (u >= 1 ? 0.15 * Math.sin(f * 0.4 + w.k) : 0);
            const u2 = clamp01((f + 3 - f0) / (f1 - f0)), nx = w.s[0] + (w.t[0] - w.s[0]) * u2, nz = w.s[2] + (w.t[2] - w.s[2]) * u2;
            w.g.position.set(px, py, pz);
            w.g.rotation.set(0, Math.atan2(nx - x, nz - z) + (u >= 1 ? f * 0.05 : 0), 0);
            const fl = Math.sin(f * 2.4 + w.k) * 0.7;
            w.w1.rotation.z = 0.2 + fl;
            w.w2.rotation.z = -0.2 - fl;
        }
        void up;
        void tmp;
    };
    return {
        rig,
        tick
    };
}
