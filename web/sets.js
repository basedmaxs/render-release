import * as THREE from "three";
import { Batch, paint, texMat, plankTex, dirtTex, gravelTex, track, DIO } from "./diorama.js";
import { stoneHD, cobbleHD } from "./paint.js";
import { ColorRig } from "./rich.js";
import { canyonWall, abyss, trussBridge, crane, strataTex, STRATA, quiltTex, rugTex, pitTex, gothicWindow, roseWindow, jarOfDragons, soldierCrowd, galleon, seaSurface, rain, lightShaft, bar } from "./detail.js";
import { pbr } from "./pbr.js";
import { foamLayer } from "./seafx.js";
import { hangBanner, carvedWord, newspaper, handSign, moneyBag, tinCan } from "./labels.js";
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
export function canyonSet(root, rig, at = [
    0,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const HALF = 30;
    g.add(canyonWall({
        x0: -500,
        x1: 500,
        y0: -340,
        y1: 0,
        z: -HALF,
        side: -1,
        seed: 3,
        tile: 40
    }));
    g.add(canyonWall({
        x0: -500,
        x1: 500,
        y0: -340,
        y1: 0,
        z: HALF,
        side: 1,
        seed: 7,
        tile: 40
    }));
    g.add(abyss(5000, 140, -340));
    const fade = new Uint8Array(64 * 4);
    for(let k = 0; k < 64; k++){
        const u = k / 63, v = Math.round(255 * Math.min(1, Math.max(0, (0.5 - Math.abs(u - 0.5) - 0.08) / 0.34)));
        fade.set([
            v,
            v,
            v,
            255
        ], k * 4);
    }
    const alphaMap = new THREE.DataTexture(fade, 64, 1);
    alphaMap.magFilter = alphaMap.minFilter = THREE.LinearFilter;
    alphaMap.needsUpdate = true;
    for(let i = 1; i <= 6; i++){
        const m = new THREE.MeshBasicMaterial({
            color: "#2a58d8",
            transparent: true,
            opacity: 0.1 + i * 0.012,
            alphaMap,
            depthWrite: false,
            fog: false
        });
        const s = mesh(new THREE.PlaneGeometry(1000, 2 * HALF - 2).rotateX(-Math.PI / 2), m, false, false);
        s.position.y = -i * 48;
        g.add(s);
    }
    const sand = pbr("sand", {
        tile: 6,
        normal: 1.2
    });
    for (const s of [
        -1,
        1
    ]){
        const m = mesh(new THREE.PlaneGeometry(1400, 600).rotateX(-Math.PI / 2), sand, false, true);
        m.position.set(0, -0.05, s * (HALF + 300));
        g.add(m);
    }
    const st = strataTex("mesa");
    for(let i = 0; i < 9; i++){
        const w = 40 + i * 37 % 60, h = 10 + i * 19 % 26, sx = (i - 4) * 130 + i * 53 % 40;
        const m = pbr("strata", {
            tile: 26
        });
        void st;
        const b = mesh(new THREE.BoxGeometry(w, h, 34), m, false, true);
        b.position.set(sx, h / 2, HALF + 260 + i % 3 * 50);
        g.add(b);
        const t = mesh(new THREE.BoxGeometry(w * 0.7, 4, 24), m, false, true);
        t.position.set(sx, h + 2, b.position.z);
        g.add(t);
    }
    const B = new Batch();
    track(B, -480, 480, HALF + 4, ()=>0);
    B.build(g);
    const br = trussBridge({
        len: 2 * HALF,
        w: 5.2,
        h: 7,
        bays: 10,
        arch: 11
    });
    br.rotation.y = Math.PI / 2;
    br.position.set(70, 0, 0);
    g.add(br);
    for (const z of [
        -HALF - 2,
        HALF + 2
    ])g.add(box(7, 3, 6, paint("#7a6a60", 0.95), 70, -1.6, z));
    const B2 = new Batch();
    track(B2, -480, 480, 0, ()=>0);
    const plat = new THREE.Group();
    plat.position.set(-6, 0, HALF - 2);
    g.add(plat);
    plat.add(put(mesh(new THREE.BoxGeometry(4.2, 0.22, 17), texMat(plankTex(), 1.1, 4.4)), 0, 0, -8.5));
    const T = new Batch(), steel = paint("#6a5a50", 0.55, {
        metal: 0.3
    }), wood = paint("#5a4030", 0.9);
    for (const z of [
        -3,
        -15
    ])for (const x of [
        -1.6,
        1.6
    ]){
        T.addGeo(new THREE.BoxGeometry(0.3, 0.3, 0.3), wood, new THREE.Matrix4().makeTranslation(x, -0.3, z));
        bar(T, steel, V(x, -0.1, z), V(x * 1.7, -150, z * 0.6 - 3), 0.38);
    }
    for(let y = -6; y > -150; y -= 7){
        const k = 1 + -y / 150 * 0.7;
        for (const z of [
            -3,
            -15
        ]){
            const zz = z * 0.6 * (-y / 150) + z * (1 - -y / 150) - 3 * (-y / 150);
            bar(T, steel, V(-1.6 * k, y, zz), V(1.6 * k, y - 4, zz), 0.14);
            bar(T, steel, V(1.6 * k, y, zz), V(-1.6 * k, y - 4, zz), 0.14);
        }
    }
    for (const x of [
        -2.1,
        2.1
    ])bar(T, wood, V(x, 0.2, -0.5), V(x, 0.2, -16.5), 0.16, 0.3);
    T.build(plat);
    const cr = crane(24, 20);
    cr.position.set(0, 0.1, -13.5);
    cr.rotation.y = -0.5;
    plat.add(cr);
    const beam = mesh(new THREE.BoxGeometry(5.4, 0.34, 0.5), paint("#8a5a34", 0.9));
    beam.position.set(6.4, 14, -9);
    beam.rotation.y = 0.3;
    plat.add(beam);
    const plank = mesh(new THREE.BoxGeometry(0.42, 0.12, 26), texMat(plankTex(), 0.2, 6));
    plank.position.set(-16, 0.02, HALF - 12);
    g.add(plank);
    for(let i = 0; i < 3; i++){
        const bo = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 10), paint(i === 1 ? "#b9202a" : "#d8d4c8", 0.5));
        bo.position.set(-16, 0.17, HALF - 6 - i * 6);
        g.add(bo);
    }
    const br2 = trussBridge({
        len: 2 * HALF,
        w: 4.4,
        h: 6,
        bays: 10,
        arch: 9
    });
    br2.rotation.y = Math.PI / 2;
    br2.position.set(-170, 0, 0);
    g.add(br2);
    const cr2 = crane(22, 18);
    cr2.position.set(-170, 0.1, HALF - 4);
    g.add(cr2);
    const hall = new THREE.Group();
    hall.position.set(150, 0, -HALF - 90);
    g.add(hall);
    const brick = new THREE.MeshStandardMaterial({
        map: stoneHD("unionBrick", [
            "#a8472f",
            "#b5573a",
            "#9c3f2c"
        ], "#6a3426").clone(),
        roughness: 0.9
    });
    brick.map.repeat.set(6, 2);
    brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping;
    hall.add(box(90, 18, 24, brick, 0, 9, 0));
    const vault = mesh(new THREE.CylinderGeometry(13, 13, 90, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI), new THREE.MeshStandardMaterial({
        color: "#7fa6d8",
        transparent: true,
        opacity: 0.55,
        roughness: 0.2,
        metalness: 0.3,
        side: THREE.DoubleSide
    }), false, false);
    vault.position.set(0, 18, 0);
    hall.add(vault);
    const un = carvedWord("UNION", {
        w: 14,
        h: 2.2
    });
    un.position.set(0, 14, 12.1);
    hall.add(un);
    const ban = hangBanner([
        "FIRST LINE IN",
        "GETS IT ALL!"
    ], {
        w: 20,
        h: 5
    });
    ban.position.set(0, 7.5, 12.3);
    hall.add(ban);
    return {
        tick: ()=>{
            void B2;
        }
    };
}
export function hallSet(root, rig, at = [
    500,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const W = 20, Hh = 15, Z0 = 10, Z1 = -36;
    const stone = stoneHD("hallStone", [
        "#8f8a86",
        "#9a948f",
        "#847f7c",
        "#a39d98"
    ], "#6c6764");
    const wallM = pbr("stone_blocks", {
        tile: 2.6,
        tint: "#e2dad0",
        keep: 0.75,
        normal: 1.15
    }), floorT = stoneHD("hallFloor", [
        "#8c90a0",
        "#7e8294",
        "#989cac"
    ], "#5c5e6a");
    void stone;
    void floorT;
    const floorM = pbr("stone_blocks", {
        tile: 3.2,
        tint: "#c6cadc",
        keep: 0.5,
        rough: 0.55,
        normal: 0.8
    });
    g.add(put(mesh(new THREE.PlaneGeometry(W, Z0 - Z1).rotateX(-Math.PI / 2), floorM, false, true), 0, 0, (Z0 + Z1) / 2));
    g.add(put(mesh(new THREE.PlaneGeometry(W, Z0 - Z1).rotateX(Math.PI / 2), paint("#6a5f66", 0.95), false, false), 0, Hh, (Z0 + Z1) / 2));
    for (const s of [
        -1,
        1
    ])g.add(box(0.6, Hh, Z0 - Z1, wallM, s * (W / 2 + 0.3), Hh / 2, (Z0 + Z1) / 2));
    g.add(box(W, Hh, 0.6, wallM, 0, Hh / 2, Z1 - 0.3));
    g.add(box(W, Hh, 0.6, wallM, 0, Hh / 2, Z0 + 0.3));
    const rugM = texMat(rugTex(), 1, 1, {
        rough: 0.95,
        bump: 0.8
    });
    const rug = mesh(new THREE.PlaneGeometry(3.6, Z0 - Z1 - 6).rotateX(-Math.PI / 2), rugM, false, true);
    rug.position.set(0, 0.03, (Z0 + Z1 + 6) / 2);
    g.add(rug);
    const stoneM = pbr("stone_blocks", {
        tile: 1.6,
        tint: "#d4ccc2",
        keep: 0.7
    });
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 6; i++){
        const z = Z0 - 4 - i * 7;
        g.add(put(mesh(new THREE.CylinderGeometry(0.55, 0.62, Hh - 2, 18), stoneM), s * 8.2, (Hh - 2) / 2 + 0.5, z));
        g.add(box(1.5, 0.5, 1.5, stoneM, s * 8.2, 0.25, z));
        g.add(box(1.5, 0.6, 1.5, stoneM, s * 8.2, Hh - 1.2, z));
        if (i < 5) {
            const w = gothicWindow(2.4, 6.4, i + s + 3);
            w.position.set(s * (W / 2 - 0.1), 3.4, z - 3.5);
            w.rotation.y = -s * Math.PI / 2;
            g.add(w);
            const bn = mesh(new THREE.PlaneGeometry(1.6, 4.6), paint("#8a1f2a", 0.9), false, true);
            bn.material.side = THREE.DoubleSide;
            bn.position.set(s * (W / 2 - 0.15), 8.6 - 2.3, z - 0.3);
            bn.rotation.y = -s * Math.PI / 2;
            bn.position.y = 7;
            g.add(bn);
            const em = mesh(new THREE.CircleGeometry(0.5, 20), paint(DIO.gold, 0.4, {
                metal: 0.6
            }), false, false);
            em.position.set(s * (W / 2 - 0.2), 7.6, z - 0.3);
            em.rotation.y = -s * Math.PI / 2;
            g.add(em);
            rig.add({
                kind: "spot",
                pos: [
                    at[0] + s * (W / 2 + 3),
                    at[1] + 9,
                    at[2] + z - 3.5
                ],
                target: [
                    at[0] + s * 2,
                    at[1],
                    at[2] + z - 3.5
                ],
                color: "#ffd9a0",
                intensity: 70,
                range: 30,
                angle: 0.7,
                per: {
                    indoor: {
                        k: 1
                    }
                }
            });
        }
    }
    const rose = roseWindow(1.9, 2);
    rose.position.set(0, 11.6, Z1 + 0.05);
    g.add(rose);
    const red = new THREE.MeshStandardMaterial({
        color: "#9c1f24",
        roughness: 0.85
    }), gold = paint("#e2ac28", 0.35, {
        metal: 0.8
    });
    for(let i = 0; i < 3; i++)g.add(box(9 - i * 1.4, 0.32, 5 - i * 0.9, i % 2 ? red : stoneM, 0, 0.16 + i * 0.32, Z1 + 3 - i * 0.4));
    const th = new THREE.Group();
    th.position.set(0, 0.96, Z1 + 1.8);
    g.add(th);
    const quilt = quiltTex();
    const qm = new THREE.MeshStandardMaterial({
        map: quilt,
        roughness: 0.8
    });
    qm.map = quilt.clone();
    qm.map.repeat.set(1.6, 2.4);
    qm.map.wrapS = qm.map.wrapT = THREE.RepeatWrapping;
    qm.map.needsUpdate = true;
    th.add(put(mesh(new THREE.BoxGeometry(2.6, 5.4, 0.35), qm), 0, 3.4, -0.4));
    const tip = new THREE.Shape();
    tip.moveTo(-1.5, 0);
    tip.lineTo(-1.5, 6.2);
    tip.lineTo(0, 7.8);
    tip.lineTo(1.5, 6.2);
    tip.lineTo(1.5, 0);
    tip.closePath();
    tip.holes.push(new THREE.Path([
        new THREE.Vector2(-1.15, 0),
        new THREE.Vector2(1.15, 0),
        new THREE.Vector2(1.15, 6.1),
        new THREE.Vector2(0, 7.2),
        new THREE.Vector2(-1.15, 6.1)
    ]));
    th.add(put(mesh(new THREE.ExtrudeGeometry(tip, {
        depth: 0.5,
        bevelEnabled: false
    }), gold), 0, 0.6, -0.7));
    th.add(box(2.6, 0.7, 1.7, red, 0, 1.2, 0.3));
    th.add(box(2.9, 0.5, 2.0, gold, 0, 0.7, 0.3));
    for (const s of [
        -1,
        1
    ]){
        th.add(box(0.4, 1.2, 1.7, red, s * 1.5, 1.9, 0.3));
        th.add(put(mesh(new THREE.SphereGeometry(0.28, 12, 10), gold), s * 1.5, 2.6, 0.9));
    }
    const sh = mesh(new THREE.CircleGeometry(0.5, 20), paint("#2a56c8", 0.4), false, false);
    sh.position.set(0, 6.3, -0.15);
    th.add(sh);
    for (const s of [
        -1,
        1
    ]){
        const cur = mesh(new THREE.PlaneGeometry(3.2, 12, 14, 1), red, false, true);
        const p = cur.geometry.attributes.position;
        for(let i = 0; i < p.count; i++)p.setZ(i, Math.sin(p.getX(i) * 4.5) * 0.25);
        cur.geometry.computeVertexNormals();
        cur.material.side = THREE.DoubleSide;
        put(cur, s * 4.4, 6.4, Z1 + 0.5);
        g.add(cur);
    }
    g.add(put(mesh(new THREE.BoxGeometry(12.5, 0.7, 0.5), gold), 0, 12.3, Z1 + 0.6));
    g.add(put(mesh(new THREE.BoxGeometry(12.5, 1.2, 0.35), red), 0, 11.5, Z1 + 0.55));
    const cand = (x, z)=>{
        const c = new THREE.Group();
        c.add(put(mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.4, 10), gold), 0, 1.2, 0));
        c.add(put(mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.12, 14), gold), 0, 0.06, 0));
        for(let i = -2; i <= 2; i++){
            const a = put(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), gold), 0, 2.2, 0);
            const arm = mesh(new THREE.TorusGeometry(0.4, 0.03, 6, 16, Math.PI), gold, false);
            arm.position.set(i * 0.0, 2.25, 0);
            arm.rotation.set(0, Math.PI / 2, 0);
            void a;
            const cx = i * 0.28;
            c.add(put(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), paint("#f4ecd8", 0.7)), cx, 2.7 - Math.abs(i) * 0.12, 0));
            c.add(put(mesh(new THREE.ConeGeometry(0.05, 0.16, 8), new THREE.MeshStandardMaterial({
                color: "#ffd070",
                emissive: "#ff9a30",
                emissiveIntensity: 3
            }), false, false), cx, 2.95 - Math.abs(i) * 0.12, 0));
        }
        c.add(put(mesh(new THREE.BoxGeometry(1.3, 0.05, 0.05), gold), 0, 2.45, 0));
        c.position.set(x, 0, z);
        g.add(c);
        rig.add({
            pos: [
                at[0] + x,
                at[1] + 3.2,
                at[2] + z
            ],
            color: "#ffb060",
            intensity: 9,
            range: 12,
            flicker: 0.5,
            halo: {
                size: 1.6
            },
            per: {
                indoor: {
                    k: 1
                }
            }
        });
    };
    cand(-5, Z1 + 4);
    cand(5, Z1 + 4);
    cand(-5.2, -8);
    cand(5.2, -8);
    const jar = jarOfDragons(8, 1.5);
    jar.position.set(0, 0, -9);
    g.add(jar);
    rig.add({
        pos: [
            at[0],
            at[1] + 9,
            at[2] - 6
        ],
        color: "#ffe2b0",
        intensity: 120,
        range: 30,
        per: {
            indoor: {
                k: 1
            }
        }
    });
    rig.add({
        pos: [
            at[0],
            at[1] + 6,
            at[2] + 4
        ],
        color: "#ffd6a0",
        intensity: 60,
        range: 26,
        per: {
            indoor: {
                k: 1
            }
        }
    });
    return {
        tick: ()=>undefined
    };
}
export function courtSet(root, rig, at = [
    1000,
    0,
    0
]) {
    void rig;
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const floorM = pbr("cobble", {
        tile: 3.2,
        tint: "#f6eee2",
        normal: 1.2
    });
    g.add(put(mesh(new THREE.PlaneGeometry(120, 160).rotateX(-Math.PI / 2), floorM, false, true), 0, 0, -50));
    const run = new THREE.MeshStandardMaterial({
        map: rugTex("#a8202a", "#e9b83a", "#8a1620").clone(),
        roughness: 0.95
    });
    run.map.repeat.set(1, 14);
    run.map.wrapS = run.map.wrapT = THREE.RepeatWrapping;
    g.add(put(mesh(new THREE.PlaneGeometry(4, 120).rotateX(-Math.PI / 2), run, false, true), 0, 0.03, -62));
    g.add(soldierCrowd({
        cols: 40,
        rows: 40,
        gap: 0.95,
        x: -25,
        z: 6,
        seed: 4,
        colors: [
            "#2a3a8a",
            "#1d2f6f",
            "#7a1f2a"
        ]
    }));
    g.add(soldierCrowd({
        cols: 40,
        rows: 40,
        gap: 0.95,
        x: 25,
        z: 6,
        seed: 9,
        colors: [
            "#8a1f2a",
            "#c8312b",
            "#2a3a8a"
        ]
    }));
    const wall = pbr("stone_blocks", {
        tile: 3,
        tint: "#f0ece2",
        keep: 0.7
    }), roof = pbr("roof_tiles", {
        tile: 3,
        tint: "#7a90b8",
        keep: 0.3
    });
    const keep = new THREE.Group();
    keep.position.set(0, 0, -112);
    g.add(keep);
    keep.add(box(26, 16, 8, wall, 0, 8, 0));
    const arch = mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.4, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2), paint("#1a1c28", 0.9), false, false);
    arch.position.set(0, 4.6, 0);
    keep.add(arch);
    keep.add(box(6.4, 4.6, 8.4, paint("#1a1c28", 0.9), 0, 2.3, 0));
    for (const s of [
        -1,
        1
    ]){
        const tw = new THREE.Group();
        tw.position.set(s * 15, 0, 0);
        tw.add(put(mesh(new THREE.CylinderGeometry(3.2, 3.6, 26, 18), wall), 0, 13, 0));
        tw.add(put(mesh(new THREE.ConeGeometry(4.2, 9, 18), roof), 0, 30.5, 0));
        keep.add(tw);
        const side = box(8, 11, 44, wall, s * 38, 5.5, 30);
        g.add(put(side, s * 40, 5.5, -76));
        const rf = mesh(new THREE.BoxGeometry(9.4, 1.6, 45), roof);
        g.add(put(rf, s * 40, 11.8, -76));
    }
    for (const s of [
        -1,
        1
    ])for(let i = 0; i < 6; i++){
        const b = mesh(new THREE.PlaneGeometry(1.6, 4.4), paint("#8a1f2a", 0.9), false, true);
        b.material.side = THREE.DoubleSide;
        b.position.set(s * 35.4, 7, -60 - i * 7);
        b.rotation.y = -s * Math.PI / 2;
        g.add(b);
        const em = mesh(new THREE.CircleGeometry(0.5, 16), paint(DIO.gold, 0.4, {
            metal: 0.6
        }), false, false);
        em.position.set(s * 35.3, 7.4, -60 - i * 7);
        em.rotation.y = -s * Math.PI / 2;
        g.add(em);
    }
    const town = new Batch(), r = (i)=>{
        const v = Math.sin(i * 91.7) * 43758.5;
        return v - Math.floor(v);
    };
    for(let i = 0; i < 160; i++){
        const x = (r(i) - 0.5) * 220, z = -126 - r(i + 400) * 50, h = 4 + r(i + 900) * 8, c = [
            "#e8d8c0",
            "#d8a890",
            "#c8b8a8",
            "#e0c8a8"
        ][i % 4];
        town.addGeo(new THREE.BoxGeometry(5 + r(i + 5) * 4, h, 5 + r(i + 7) * 4), paint(c, 0.9), new THREE.Matrix4().makeTranslation(x, h / 2, z));
        town.addGeo(new THREE.ConeGeometry(4.2, 3, 4).rotateY(Math.PI / 4), paint([
            "#c8503a",
            "#a8403a",
            "#b85a3a"
        ][i % 3], 0.85), new THREE.Matrix4().makeTranslation(x, h + 1.5, z));
    }
    town.build(g);
    for(let i = 0; i < 7; i++){
        const h = 50 + r(i) * 40, m = mesh(new THREE.ConeGeometry(34 + r(i + 3) * 20, h, 7), paint("#9aa6c8", 1), false, false);
        m.position.set((i - 3) * 80, h / 2 - 2, -330 - r(i) * 80);
        g.add(m);
        const cap = mesh(new THREE.ConeGeometry(12, h * 0.25, 7), paint("#f4f6fc", 1), false, false);
        cap.position.set(m.position.x, h * 0.88 - 2, m.position.z);
        g.add(cap);
    }
    const stoneM = pbr("stone_blocks", {
        tile: 1.3,
        tint: "#efe8da",
        keep: 0.45
    }), bal = new THREE.Group();
    bal.position.set(0, 0, 12);
    g.add(bal);
    const prof = [
        [
            0.0,
            0
        ],
        [
            0.22,
            0
        ],
        [
            0.22,
            0.1
        ],
        [
            0.12,
            0.2
        ],
        [
            0.16,
            0.5
        ],
        [
            0.24,
            0.72
        ],
        [
            0.1,
            0.9
        ],
        [
            0.18,
            1.0
        ],
        [
            0,
            1.0
        ]
    ].map(([x, y])=>new THREE.Vector2(x, y));
    const bg = new THREE.LatheGeometry(prof, 12);
    for(let i = -16; i <= 16; i++)bal.add(put(mesh(bg, stoneM), i * 0.9, 4.2, 0));
    bal.add(box(31, 0.4, 0.8, stoneM, 0, 5.4, 0));
    bal.add(box(31, 0.35, 1.0, stoneM, 0, 4.1, 0));
    bal.add(box(34, 0.5, 6, stoneM, 0, 3.8, 3));
    bal.add(put(mesh(new THREE.PlaneGeometry(34, 6).rotateX(-Math.PI / 2), paint("#c8c0b0", 1), false, true), 0, 4.06, 3.2));
    for (const x of [
        -12,
        12
    ]){
        bal.add(box(1.4, 1.8, 1.4, stoneM, x, 5.0, 0));
        const pot = mesh(new THREE.CylinderGeometry(0.5, 0.35, 0.7, 12), paint("#b8654a", 0.9));
        pot.position.set(x, 6.2, 0);
        bal.add(pot);
        const fl = mesh(new THREE.SphereGeometry(0.5, 10, 8), paint("#d8312b", 0.8));
        fl.position.set(x, 6.7, 0);
        bal.add(fl);
    }
    const flag = hangBanner([
        "",
        ""
    ], {
        w: 2.4,
        h: 6,
        bg: "#8a1f2a",
        trim: "#e9b83a"
    });
    flag.position.set(-6, 9, 12.4);
    g.add(flag);
    return {
        tick: ()=>undefined
    };
}
export function stormSea(root, rig, at = [
    1500,
    0,
    0
]) {
    const g = new THREE.Group();
    g.position.set(...at);
    root.add(g);
    const sea = seaSurface({
        size: 700,
        cells: 170,
        amp: 1.7
    });
    g.add(sea.mesh);
    const foam = foamLayer(sea, {
        amp: 1.7,
        tile: 14,
        strength: 1.3
    });
    g.add(foam.mesh);
    const ship = galleon();
    ship.scale.setScalar(1.25);
    ship.position.set(0, 0.2, -40);
    ship.rotation.y = -0.5;
    g.add(ship);
    const moon = V(-120, 150, -200);
    for (const k of [
        0,
        1
    ])g.add(lightShaft(V(moon.x + k * 30, moon.y + k * 10, moon.z), V(-8 + k * 24, 4, -40), 4, 26, "#c0d4ff", 1.1 - k * 0.3));
    const mo = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), new THREE.MeshBasicMaterial({
        color: "#f4f8ff",
        fog: false
    }));
    mo.position.copy(moon).multiplyScalar(1.6);
    g.add(mo);
    const rn = rain(1800, [
        70,
        46,
        70
    ]);
    g.add(rn.mesh);
    for (const [x, y, z] of [
        [
            -8.6,
            5.2,
            2.4
        ],
        [
            -8.6,
            5.2,
            -2.4
        ],
        [
            5.5,
            2.6,
            0
        ]
    ])rig.add({
        pos: [
            at[0] + ship.position.x + x * 1.2,
            at[1] + y * 1.2,
            at[2] + ship.position.z + z
        ],
        color: "#ffb458",
        intensity: 26,
        range: 14,
        flicker: 0.25,
        halo: {
            size: 2.4
        },
        per: {
            night: {
                k: 1
            }
        }
    });
    return {
        tick: (t, cam)=>{
            sea.tick(t * 1.1);
            foam.tick(t);
            const hs = (x, z)=>{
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
            ship.position.y = 0.4 + hs(ship.position.x, ship.position.z) * 0.8;
            ship.rotation.z = 0.08 * Math.sin(t * 0.9);
            ship.rotation.x = 0.05 * Math.sin(t * 1.3 + 1);
            rn.mesh.visible = Math.hypot(cam.x - at[0], cam.z - at[2]) < 400;
            if (rn.mesh.visible) rn.tick(t, new THREE.Vector3(cam.x - at[0], cam.y, cam.z - at[2]));
        }
    };
}
export { STRATA, pitTex, newspaper, handSign, moneyBag, tinCan, gravelTex };
