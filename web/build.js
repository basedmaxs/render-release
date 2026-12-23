import * as THREE from "three";
import { Batch, at, lawnTex, dirtTex, plankTex, tileTex, plasterTex, gravelTex, natureKit, paint } from "./diorama.js";
import { signBoard } from "./labels.js";
import { rng } from "./paint.js";
import { ColorRig } from "./rich.js";
import { X, PLACES } from "./plan.js";
const GUDANG = PLACES[10].a;
const R = 0.45, L = 1.2;
const k = (f, a, b)=>{
    const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const pop = (o, f, a)=>{
    const t = Math.min(1, Math.max(0, (f - a) / 14));
    o.visible = f >= a;
    const s = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
    o.scale.setScalar(Math.max(0.001, s));
};
const std = (c, rough = 0.6, metal = 0, emissive = "#000000", ei = 0)=>new THREE.MeshStandardMaterial({
        color: c,
        roughness: rough,
        metalness: metal,
        emissive,
        emissiveIntensity: ei,
        side: THREE.DoubleSide
    });
function mesh(g, m, x = 0, y = 0, z = 0, parent) {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent?.add(o);
    return o;
}
const box = (w, h, d, m, x, y, z, p)=>mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
const cyl = (r, h, m, x, y, z, p, seg = 20)=>mesh(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z, p);
const textured = (t, rx, ry, rough = 0.95)=>{
    const m = t.clone();
    m.wrapS = m.wrapT = THREE.RepeatWrapping;
    m.repeat.set(rx, ry);
    m.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
        map: m,
        roughness: rough
    });
};
function makeDrum(holder) {
    const g = new THREE.Group();
    holder.add(g);
    const body = new THREE.Group();
    g.add(body);
    const shellM = std("#2f5f86", 0.42, 0.45), lidM = std("#2f5f86", 0.42, 0.45), steel = std("#9aa0a6", 0.35, 0.8), dark = std("#2a2a2e", 0.5, 0.6), wood = std("#b9793f", 0.8), rim = std("#565a60", 0.4, 0.7);
    const half = (parent, up, m, z = 0)=>{
        mesh(new THREE.CylinderGeometry(R, R, L, 40, 1, true, up ? 0 : Math.PI, Math.PI).rotateZ(Math.PI / 2), m, 0, 0, z, parent);
        for (const s of [
            -1,
            1
        ])mesh(new THREE.CircleGeometry(R, 40, up ? 0 : Math.PI, Math.PI).rotateY(Math.PI / 2), m, s * L / 2, 0, z, parent);
        for (const x of [
            -L / 2,
            -L / 6,
            L / 6,
            L / 2
        ])mesh(new THREE.TorusGeometry(R + 0.008, 0.014, 8, 48, Math.PI).rotateX(up ? 0 : Math.PI).rotateY(Math.PI / 2), rim, x, 0, z, parent);
    };
    const base = new THREE.Group(), hinge = new THREE.Group(), lid = new THREE.Group();
    body.add(base, hinge);
    hinge.position.set(0, 0, -R);
    hinge.add(lid);
    half(base, false, shellM);
    half(lid, true, lidM, R);
    const cut = box(L, 0.018, 0.018, std("#ffdf70", 0.5, 0, "#ffb020", 2.5), 0, 0, R + 0.012, body);
    const sparks = Array.from({
        length: 14
    }, ()=>mesh(new THREE.SphereGeometry(0.012, 6, 5), std("#fff0a0", 0.5, 0, "#ffc030", 3), 0, 0, 0, body));
    const hinges = [
        -0.32,
        0.32
    ].map((x)=>{
        const h = new THREE.Group();
        box(0.13, 0.11, 0.025, steel, 0, 0.055, -0.02, h);
        box(0.13, 0.11, 0.025, steel, 0, -0.055, -0.02, h);
        cyl(0.022, 0.15, dark, 0, 0, -0.035, h).rotation.z = Math.PI / 2;
        h.position.set(x, 0, -R);
        body.add(h);
        return h;
    });
    const handle = new THREE.Group();
    cyl(0.038, 0.46, wood, 0, 0, 0.05, handle).rotation.z = Math.PI / 2;
    for (const x of [
        -0.2,
        0.2
    ])box(0.03, 0.03, 0.09, dark, x, 0, 0, handle);
    handle.position.set(0, 0.17, 2 * R - 0.02);
    lid.add(handle);
    const gauge = new THREE.Group();
    cyl(0.125, 0.05, steel, 0, 0, 0, gauge, 32).rotation.x = Math.PI / 2;
    mesh(new THREE.CircleGeometry(0.105, 32), std("#fbf6e6"), 0, 0, 0.027, gauge);
    for(let i = 0; i < 7; i++){
        const a = -2.2 + i * 0.733;
        box(0.008, 0.022, 0.004, std(i > 4 ? "#d0342c" : "#222222"), Math.sin(a) * 0.085, Math.cos(a) * 0.085, 0.03, gauge).rotation.z = -a;
    }
    const needle = new THREE.Group();
    box(0.012, 0.09, 0.006, std("#d0342c"), 0, 0.035, 0, needle);
    needle.position.z = 0.036;
    gauge.add(needle);
    gauge.position.set(0, 0.37, R + 0.3);
    gauge.rotation.x = -0.75;
    lid.add(gauge);
    const vent = (parent)=>{
        const v = new THREE.Group();
        cyl(0.11, 0.015, steel, 0, 0, 0, v, 28);
        for(let i = 0; i < 4; i++)cyl(0.022, 0.004, std("#0b0b0d"), Math.cos(i * 1.571) * 0.062, 0.009, Math.sin(i * 1.571) * 0.062, v, 12);
        const cover = new THREE.Group();
        for(let i = 0; i < 4; i++)cyl(0.028, 0.006, rim, Math.cos(i * 1.571) * 0.062, 0.015, Math.sin(i * 1.571) * 0.062, cover, 12);
        box(0.03, 0.03, 0.1, dark, 0, 0.03, 0, cover);
        v.add(cover);
        parent.add(v);
        return {
            v,
            cover
        };
    };
    const low = vent(body);
    low.v.position.set(L / 2 + 0.015, -0.2, 0.05);
    low.v.rotation.z = -Math.PI / 2;
    const high = vent(lid);
    high.v.position.set(0.38, R + 0.012, R);
    const coals = new THREE.Group(), cm = std("#3a2a26", 0.9, 0, "#ff5a10", 1.6), r = rng(11);
    for(let i = 0; i < 46; i++)mesh(new THREE.IcosahedronGeometry(0.045 + r() * 0.025), i % 3 ? cm : dark, -0.48 + r() * 0.96, r() * 0.06, -0.22 + r() * 0.44, coals);
    body.add(coals);
    const rods = new THREE.Group();
    for(let i = 0; i < 9; i++)cyl(0.011, 0.74, steel, -0.44 + i * 0.11, 0, 0, rods).rotation.x = Math.PI / 2;
    for (const z of [
        -0.36,
        0.36
    ])box(L - 0.06, 0.02, 0.035, rim, 0, -0.022, z, rods);
    body.add(rods);
    const low2 = new THREE.Group();
    for(let i = 0; i < 8; i++)cyl(0.008, 0.6, dark, -0.4 + i * 0.115, -0.29, 0, low2).rotation.x = Math.PI / 2;
    body.add(low2);
    const legs = new THREE.Group(), legM = std("#4b4f55", 0.4, 0.75), legList = [];
    for (const x of [
        -0.46,
        0.46
    ])for (const z of [
        -0.27,
        0.27
    ])legList.push(cyl(0.032, 1, legM, x, 0, z, legs));
    g.add(legs);
    const can = new THREE.Group();
    cyl(0.13, 0.19, std("#b9bec4", 0.35, 0.85), 0, 0, 0, can);
    for (const y of [
        -0.06,
        0,
        0.06
    ])mesh(new THREE.TorusGeometry(0.132, 0.006, 6, 32).rotateX(Math.PI / 2), steel, 0, y, 0, can);
    g.add(can);
    const ash = Array.from({
        length: 16
    }, ()=>mesh(new THREE.SphereGeometry(0.012, 6, 5), std("#b8b4ae", 1), 0, 0, 0, g));
    const wheels = [
        0.36,
        -0.36
    ].map((z)=>{
        const w = new THREE.Group();
        mesh(new THREE.TorusGeometry(0.135, 0.045, 12, 32), std("#1c1c1f", 0.85), 0, 0, 0, w);
        cyl(0.09, 0.05, steel, 0, 0, 0, w).rotation.x = Math.PI / 2;
        for(let i = 0; i < 3; i++)box(0.17, 0.022, 0.056, dark, 0, 0, 0, w).rotation.z = i * 1.047;
        w.position.set(0.5, 0.18, z);
        g.add(w);
        return w;
    });
    const axle = cyl(0.022, 0.78, dark, 0.5, 0.18, 0, g);
    axle.rotation.x = Math.PI / 2;
    const shelf = new THREE.Group();
    for(let i = 0; i < 3; i++)box(L, 0.035, 0.095, wood, 0, 0, i * 0.105, shelf);
    for (const x of [
        -0.45,
        0.45
    ])box(0.035, 0.04, 0.34, dark, x, -0.04, 0.09, shelf);
    cyl(0.14, 0.018, std("#f4efe2", 0.3), -0.32, 0.028, 0.11, shelf, 28);
    const plated = box(0.16, 0.045, 0.1, std("#7a3a22", 0.7), -0.32, 0.06, 0.11, shelf);
    shelf.position.set(0, 0, R + 0.06);
    body.add(shelf);
    const meatM = std("#c4506a", 0.65), meats = [
        -0.24,
        0.2
    ].map((x)=>{
        const s = new THREE.Group();
        mesh(new THREE.SphereGeometry(0.11, 20, 12).scale(1.25, 0.38, 0.9), meatM, 0, 0, 0, s);
        box(0.11, 0.012, 0.028, std("#f4e2d4"), 0.02, 0.043, 0, s);
        s.position.x = x;
        body.add(s);
        return s;
    });
    const blue = new THREE.Color("#2f5f86"), black = new THREE.Color("#4a4d57"), pink = new THREE.Color("#c4506a"), brown = new THREE.Color("#7a3a22"), burnt = new THREE.Color("#17110e"), pale = new THREE.Color("#d98a8f");
    const keys = [
        [
            0,
            0
        ],
        [
            268,
            0
        ],
        [
            290,
            1.25
        ],
        [
            300,
            1.25
        ],
        [
            306,
            0
        ],
        [
            335,
            1.35
        ],
        [
            388,
            1.35
        ],
        [
            465,
            0
        ],
        [
            525,
            0
        ],
        [
            548,
            1.3
        ],
        [
            560,
            1.7
        ],
        [
            690,
            1.7
        ],
        [
            745,
            0
        ],
        [
            884,
            0
        ],
        [
            898,
            0.55
        ],
        [
            915,
            0
        ],
        [
            1020,
            1.75
        ],
        [
            1300,
            1.75
        ],
        [
            1389,
            1.2
        ],
        [
            1412,
            0
        ],
        [
            1580,
            0
        ],
        [
            1592,
            1.8
        ],
        [
            1868,
            1.8
        ],
        [
            1875,
            0
        ],
        [
            2228,
            0
        ],
        [
            2250,
            1.4
        ],
        [
            2355,
            1.4
        ],
        [
            2395,
            0
        ],
        [
            2556,
            0
        ],
        [
            2576,
            1.15
        ],
        [
            2622,
            1.15
        ],
        [
            2640,
            0
        ]
    ];
    const lidAt = (f)=>{
        let i = 0;
        while(i < keys.length - 1 && keys[i + 1][0] <= f)i++;
        const a = keys[i], b = keys[i + 1] ?? a;
        return a[1] + (b[1] - a[1]) * k(f, a[0], b[0]);
    };
    return (f)=>{
        const cy = 0.47 + 0.35 * k(f, 690, 728);
        body.position.y = cy;
        shellM.color.copy(blue).lerp(black, k(f, 45, 70));
        lidM.color.copy(shellM.color);
        lidM.emissive.set("#ff3a10");
        lidM.emissiveIntensity = f > 800 && f < 985 ? 0.22 * k(f, 800, 860) * (1 - k(f, 955, 985)) : 0;
        hinge.rotation.x = -lidAt(f);
        hinge.position.set(0, 0, -R);
        const fall = k(f, 392, 412) * (1 - k(f, 448, 466));
        if (fall > 0) {
            hinge.position.set(0.25 * fall, -cy * fall + 0.04 * fall, -R + 1.05 * fall);
            hinge.rotation.x = -lidAt(f) * (1 - fall) + 0.12 * fall;
        }
        cut.visible = f >= 217 && f < 272;
        const c = k(f, 217, 266);
        cut.scale.x = Math.max(0.001, c);
        cut.position.x = -L / 2 * (1 - c);
        sparks.forEach((s, i)=>{
            s.visible = f >= 217 && f < 268;
            const t = (f * 3 + i * 7) % 20 / 20;
            s.position.set(-L / 2 + L * c + (i % 5 - 2) * 0.05 * t, i % 3 * 0.08 * t - 0.2 * t * t, R + 0.03 + 0.2 * t);
        });
        hinges.forEach((h, i)=>pop(h, f, 478 + i * 10));
        pop(handle, f, 930);
        pop(gauge, f, 2668);
        pop(low.v, f, 1462);
        pop(high.v, f, 1490);
        const open = f >= 2830 && f < 2895 ? 1 - k(f, 2838, 2862) : f >= 2895 ? k(f, 2903, 2925) : 1;
        low.cover.rotation.y = f < 2830 ? 0.78 + Math.sin(f * 0.11) * 0.5 : 0.78 * open;
        high.cover.rotation.y = 0.78 + Math.sin(f * 0.09) * 0.4;
        needle.rotation.z = f < 2830 ? 1.9 - 2.6 * k(f, 2680, 2790) + Math.sin(f * 0.2) * 0.04 : -0.9 + 1.4 * k(f, 2840, 2885) - 0.5 * k(f, 2905, 2940);
        coals.visible = f >= 578;
        const raise = k(f, 1120, 1140);
        coals.position.y = -0.4 + 0.11 * raise;
        low2.visible = f >= 1125;
        const dead = f >= 1031 && f < 1130 ? k(f, 1031, 1080) : f >= 1389 && f < 1500 ? k(f, 1400, 1430) * (1 - k(f, 1470, 1500)) : 0;
        cm.emissiveIntensity = (1.6 + Math.sin(f * 0.4) * 0.25) * (1 - 0.93 * dead);
        legs.visible = f >= 688;
        const lh = Math.max(0.05, cy - 0.34);
        for (const l of legList){
            l.scale.y = lh;
            l.position.y = lh / 2;
        }
        pop(can, f, 1215);
        can.position.set(0, cy - R - 0.11, 0);
        ash.forEach((a, i)=>{
            a.visible = f >= 1150 && f < 1300;
            const t = (f * 2 + i * 11) % 30 / 30;
            a.position.set((i % 4 - 1.5) * 0.04, cy - R - t * 0.2, (i % 3 - 1) * 0.05);
        });
        wheels.forEach((w, i)=>{
            pop(w, f, 2128 + i * 12);
            w.rotation.z = -f * 0.06 * (f > 2183 ? 1 - k(f, 2195, 2210) : 0);
        });
        axle.visible = f >= 2118;
        shelf.visible = f >= 2342;
        shelf.children.slice(0, 3).forEach((p, i)=>{
            p.visible = f >= 2342 + i * 9;
        });
        plated.visible = f >= 2360;
        if (f >= 2342) shelf.position.z = R + 0.06 + 0.4 * (1 - k(f, 2342, 2362));
        rods.position.y = -0.04;
        rods.visible = f >= 1790;
        rods.children.forEach((c2, i)=>{
            c2.visible = f >= 1790 + Math.min(i, 9) * 5;
        });
        const onCoals = f >= 1600 && f < 1860, grill = f >= 1860;
        meatM.color.copy(onCoals ? pink.clone().lerp(burnt, k(f, 1645, 1720)) : f < 2552 ? brown : f < 2600 ? brown.clone().lerp(burnt, k(f, 2556, 2570)) : f < 2625 ? pale : brown);
        meats.forEach((m, i)=>{
            m.visible = onCoals && !(f > 1775) || grill;
            m.position.y = onCoals ? -0.2 : -0.005;
            m.position.z = i ? 0.05 : -0.04;
        });
    };
}
export function buildMeadow(root) {
    const r = rng(5), kit = natureKit(), pick = (a)=>a[Math.floor(r() * a.length) % a.length];
    const lawn = lawnTex(), planks = plankTex(), tiles = tileTex("#d9b48a", "#8a6a50"), plaster = plasterTex("#eee4cf"), gravel = gravelTex(), dirt = dirtTex();
    const under = mesh(new THREE.PlaneGeometry(900, 300).rotateX(-Math.PI / 2), std("#6f9a55", 1), 300, -0.05, -60, root);
    under.castShadow = false;
    const ground = (i, t, rep)=>mesh(new THREE.PlaneGeometry(56, 60).rotateX(-Math.PI / 2), textured(t, rep, rep), X(i), 0, -8, root);
    const V = new Batch();
    const trees = (i, n, zNear, zFar)=>{
        for(let j = 0; j < n; j++){
            const x = X(i) - 22 + r() * 44, z = zNear - r() * (zNear - zFar);
            V.add(kit[pick([
                "tree_1",
                "tree_2",
                "tree_3",
                "tree_4",
                "pine_1",
                "pine_2"
            ])], at(x, 0, z, r() * 6, 0.8 + r() * 0.6));
        }
    };
    const greens = (i, n)=>{
        for(let j = 0; j < n; j++){
            const x = X(i) + (r() < 0.5 ? -1 : 1) * (1.9 + r() * 7), z = -5 + r() * 7;
            V.add(kit[pick([
                "bush",
                "bush_flowers",
                "q_Grass_Common_Tall",
                "q_Flower_3_Group",
                "q_Clover_1"
            ])], at(x, 0, z, r() * 6, 0.55 + r() * 0.5));
        }
    };
    const fence = (i, color, z, h = 1.3)=>{
        const m = std(color, 0.85);
        for(let x = -8; x <= 8; x += 0.34)box(0.26, h + r() * 0.08, 0.05, m, X(i) + x, h / 2, z, root);
        box(16.4, 0.09, 0.06, m, X(i), h * 0.75, z + 0.06, root);
    };
    const house = (x, z, wall, roof)=>{
        box(5, 3, 3, std(wall, 0.9), x, 1.5, z, root);
        mesh(new THREE.ConeGeometry(4, 1.6, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.7), std(roof, 0.8), x, 3.8, z, root);
        for (const dx of [
            -1.4,
            1.4
        ])box(0.8, 0.8, 0.05, std("#9fd4ee", 0.2, 0.3), x + dx, 1.7, z + 1.52, root);
        box(0.8, 1.6, 0.05, std("#7a4a2a"), x, 0.8, z + 1.52, root);
    };
    const room = (i, wall, trim)=>{
        const m = textured(plaster, 6, 2);
        m.color.set(wall);
        box(18, 5.5, 0.2, m, X(i), 2.75, -3.6, root);
        box(18, 0.25, 0.26, std(trim), X(i), 0.13, -3.55, root);
        for (const s of [
            -1,
            1
        ])box(0.2, 5.5, 9, m, X(i) + s * 5.2, 2.75, 0.8, root);
    };
    const oil = (x, z, color, lie = false)=>{
        const g = new THREE.Group(), m = std(color, 0.5, 0.5);
        cyl(0.38, 1.1, m, 0, 0, 0, g, 28);
        for (const y of [
            -0.55,
            -0.18,
            0.18,
            0.55
        ])mesh(new THREE.TorusGeometry(0.385, 0.014, 8, 36).rotateX(Math.PI / 2), std("#777b80", 0.4, 0.7), 0, y, 0, g);
        if (lie) {
            g.rotation.z = Math.PI / 2;
            g.position.set(x, 0.38, z);
        } else g.position.set(x, 0.55, z);
        root.add(g);
    };
    const shelves = (i, x, color)=>{
        for (const y of [
            0.9,
            1.7,
            2.5
        ]){
            box(2.4, 0.07, 0.35, std("#8a5a34"), X(i) + x, y, -3.3, root);
            for(let j = 0; j < 5; j++)cyl(0.09 + r() * 0.05, 0.2 + r() * 0.2, std(pick([
                color,
                "#c8ccd0",
                "#d98b2b",
                "#3b7f9e"
            ]), 0.5, 0.3), X(i) + x - 0.9 + j * 0.45, y + 0.2, -3.3, root);
        }
    };
    const bulbs = (i, z)=>{
        for(let j = 0; j <= 14; j++){
            const x = -4.2 + j * 0.6, y = 3.0 - Math.sin(j / 14 * Math.PI) * 0.35;
            mesh(new THREE.SphereGeometry(0.055, 10, 8), std("#fff0b0", 0.4, 0, "#ffc850", 3), X(i) + x, y, z, root);
            box(0.6, 0.012, 0.012, std("#222222"), X(i) + x + 0.3, y + 0.07, z, root);
        }
        for (const s of [
            -4.4,
            4.4
        ])cyl(0.06, 3.2, std("#5a3a22"), X(i) + s, 1.6, z, root);
    };
    ground(0, gravel, 14);
    for(let x = -9; x <= 9; x += 0.3)box(0.27, 2.2, 0.07, std(Math.abs(Math.round(x * 3)) % 2 ? "#8d9aa3" : "#a9754f", 0.6, 0.4), x, 1.1, -5 - Math.round(x / 0.3) % 2 * 0.05, root);
    oil(-2.6, -3.2, "#b5482f");
    oil(-1.8, -3.6, "#3d7a4e");
    oil(2.5, -3.0, "#c79a2a");
    oil(2.9, -1.4, "#6b7885", true);
    for(let j = 0; j < 3; j++)mesh(new THREE.TorusGeometry(0.34, 0.13, 10, 28).rotateX(Math.PI / 2), std("#202024", 0.9), -2.7, 0.14 + j * 0.26, -1.6, root);
    trees(0, 26, -9, -24);
    ground(1, lawn, 9);
    fence(1, "#f2efe6", -4.6, 1.1);
    house(X(1) - 3.5, -9, "#e8c27a", "#a8442f");
    house(X(1) + 4.5, -11, "#cfe0e8", "#4a5a78");
    trees(1, 22, -12, -26);
    greens(1, 26);
    ground(2, lawn, 9);
    trees(2, 60, -8, -30);
    greens(2, 40);
    const scorch = mesh(new THREE.CircleGeometry(0.85, 32).rotateX(-Math.PI / 2), std("#1d1712", 1), X(2), 0.012, 0, root);
    const flames = Array.from({
        length: 16
    }, (_, j)=>{
        const c = mesh(new THREE.ConeGeometry(0.07, 0.34, 8), std("#ff8a1e", 0.6, 0, "#ff6a00", 2), X(2) + Math.cos(j * 2.4) * (0.45 + 0.35 * r()), 0.15, Math.sin(j * 2.4) * 0.55, root);
        c.castShadow = false;
        return c;
    });
    ground(3, planks, 14);
    box(12, 4, 0.3, std("#d9a86a", 0.9), X(3), 2, -4.4, root);
    for (const x of [
        -2.6,
        2.6
    ]){
        box(1.6, 1.4, 0.05, std("#8fd0f0", 0.15, 0.3), X(3) + x, 2, -4.22, root);
        box(1.75, 0.1, 0.12, std("#5a3a22"), X(3) + x, 1.25, -4.2, root);
        box(0.07, 1.45, 0.08, std("#5a3a22"), X(3) + x, 2, -4.18, root);
    }
    for (const x of [
        -2.2,
        2.3
    ]){
        cyl(0.28, 0.5, std("#b5603a", 0.8), X(3) + x, 0.25, -2.4, root);
        V.add(kit.bush_flowers, at(X(3) + x, 0.45, -2.4, r() * 6, 0.55));
    }
    ground(4, gravel, 10);
    room(4, "#9fb3bd", "#4a5a66");
    shelves(4, -2.4, "#b5482f");
    box(2.3, 0.1, 0.6, std("#8a5a34"), X(4) + 2.4, 0.95, -3.1, root);
    for (const x of [
        1.4,
        3.4
    ])box(0.09, 0.95, 0.5, std("#4a3020"), X(4) + x, 0.48, -3.1, root);
    for(let j = 0; j < 6; j++)box(0.06, 0.55, 0.03, std("#c8ccd0", 0.35, 0.8), X(4) + 1.5 + j * 0.36, 2.0, -3.45, root).rotation.z = (r() - 0.5) * 0.3;
    ground(5, dirt, 8);
    for(let x = -9; x <= 9; x += 0.62)for(let y = 0; y < 2; y++)box(0.58, 0.27, 0.35, std(pick([
        "#b9a48a",
        "#a8957c",
        "#c6b398"
    ]), 0.95), X(5) + x + y * 0.3, 0.15 + y * 0.29, -5, root);
    trees(5, 44, -8, -28);
    greens(5, 18);
    ground(6, tiles, 16);
    room(6, "#f0d9a8", "#b5603a");
    shelves(6, 2.3, "#d2452f");
    box(2.2, 0.9, 0.6, std("#3b7f9e"), X(6) - 2.6, 0.45, -3.1, root);
    box(2.4, 0.08, 0.7, std("#e8e2d4", 0.4), X(6) - 2.6, 0.94, -3.1, root);
    ground(7, lawn, 9);
    mesh(new THREE.PlaneGeometry(56, 2.6).rotateX(-Math.PI / 2), textured(gravel, 22, 1), X(7), 0.008, 0.1, root);
    house(X(7) - 4.5, -9, "#f1e6c8", "#8a3a2a");
    trees(7, 24, -11, -24);
    greens(7, 16);
    V.add(kit.tree_2, at(X(7) + 2.9, 0, -2.6, 1.2, 0.9));
    ground(8, lawn, 9);
    fence(8, "#c98a52", -4.4);
    bulbs(8, -2.6);
    box(1.5, 0.07, 0.8, std("#d2452f"), X(8) + 2.3, 0.78, -2.3, root);
    for (const x of [
        1.7,
        2.9
    ])box(0.08, 0.78, 0.08, std("#5a3a22"), X(8) + x, 0.39, -2.3, root);
    for(let j = 0; j < 4; j++)cyl(0.06, 0.18, std(pick([
        "#f2b91f",
        "#2f7fbf",
        "#3f9e57"
    ]), 0.3), X(8) + 1.8 + j * 0.33, 0.9, -2.3, root);
    trees(8, 26, -8, -22);
    greens(8, 18);
    ground(9, planks, 14);
    fence(9, "#4a3a5a", -4.4, 1.5);
    bulbs(9, -2.4);
    trees(9, 26, -7, -20);
    for (const [dx, z] of [
        [
            -1.8,
            2.2
        ],
        [
            1.8,
            2.2
        ],
        [
            0,
            -1.6
        ],
        [
            5,
            2
        ]
    ]){
        const p = new THREE.PointLight("#ffc37a", dx ? 14 : 9, 9, 1.6);
        p.position.set(X(9) + dx, 2.7, z);
        root.add(p);
    }
    ground(10, gravel, 10);
    room(10, "#c9c2b2", "#d0342c");
    shelves(10, -2.7, "#6b7885");
    shelves(10, 2.7, "#c79a2a");
    oil(X(10) - 0.78, 0.1, "#cfd6dc");
    oil(X(10) + 0.78, 0.1, "#2f62b5");
    for (const [x, t] of [
        [
            -0.72,
            "GALVANIS"
        ],
        [
            0.72,
            "KIMIA"
        ]
    ]){
        const s = signBoard(t, {
            w: 0.95,
            h: 0.34,
            height: 1.35
        });
        s.position.set(X(10) + x, 0, -0.5);
        root.add(s);
        for (const a of [
            0.785,
            -0.785
        ])box(0.95, 0.11, 0.05, std("#e0241c", 0.5, 0, "#e0241c", 0.6), X(10) + x, 0.62, 0.52, root).rotation.z = a;
    }
    V.build(root);
    const cut = new THREE.Group();
    cut.position.set(X(9) + 5, 1.3, 0);
    root.add(cut);
    cyl(0.55, 0.12, std("#aab0b6", 0.3, 0.85), 0.35, 0, 0, cut, 48).rotation.x = Math.PI / 2;
    mesh(new THREE.CircleGeometry(0.48, 48), std("#fbf6e6", 0.6, 0, "#fbf6e6", 0.25), 0.35, 0, 0.065, cut);
    for(let i = 0; i < 11; i++){
        const a = -2.2 + i * 0.44;
        box(0.022, 0.085, 0.01, std(i > 7 ? "#d0342c" : "#222222"), 0.35 + Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.075, cut).rotation.z = -a;
    }
    const bigN = new THREE.Group();
    box(0.045, 0.4, 0.02, std("#d0342c"), 0, 0.16, 0, bigN);
    cyl(0.05, 0.04, std("#222222"), 0, 0, 0, bigN).rotation.x = Math.PI / 2;
    bigN.position.set(0.35, 0, 0.09);
    cut.add(bigN);
    const coil = new THREE.Group();
    const pts = Array.from({
        length: 220
    }, (_, i)=>{
        const a = i * 0.26, rr = 0.05 + i * 0.0014;
        return new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, -i * 0.0012);
    });
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.022, 10), std("#e8a13a", 0.3, 0.8, "#ff6a10", 0.8), 0, 0, 0, coil);
    coil.position.set(-0.55, 0, 0.15);
    cut.add(coil);
    box(0.62, 0.045, 0.045, std("#aab0b6", 0.3, 0.85), -0.2, 0, -0.1, cut);
    const holder = new THREE.Group();
    root.add(holder);
    const upd = makeDrum(holder);
    const steak = new THREE.Group();
    mesh(new THREE.SphereGeometry(0.11, 18, 12).scale(1.25, 0.38, 0.9), std("#c4506a", 0.65), 0, 0, 0, steak);
    root.add(steak);
    const rig = new ColorRig(root);
    const starts = [
        0,
        301,
        560,
        755,
        1020,
        1312,
        1590,
        1872,
        2212,
        2396
    ];
    return {
        rig,
        update: (f)=>{
            let i = 0;
            while(i < starts.length - 1 && f >= starts[i + 1])i++;
            const gone = f >= GUDANG;
            holder.visible = !gone;
            const push = i === 7 ? -0.32 + 0.6 * k(f, 1900, 2075) : 0, lift = i === 7 ? 0.07 * k(f, 1895, 1915) * (1 - k(f, 2070, 2100)) : 0;
            holder.position.set(X(i) + push, lift + (lift > 0 ? Math.abs(Math.sin(f * 0.25)) * 0.012 : 0), 0);
            upd(f);
            steak.visible = f >= 150 && f < 272;
            const t1 = k(f, 152, 172), t2 = Math.min(1, Math.max(0, (f - 172) / 24));
            if (f < 172) steak.position.set(-0.65 + 0.65 * t1, 1.35 - 0.38 * t1 + Math.sin(t1 * Math.PI) * 0.55, -0.3 + 0.35 * t1);
            else steak.position.set(0.95 * t2, 0.97 * (1 - t2 * t2) + 0.05 * t2 + Math.sin(t2 * Math.PI) * 0.5, 0.05 + 0.75 * t2);
            steak.rotation.set(f < 196 ? f * 0.35 : 0, 0, f < 196 ? f * 0.2 : 0);
            const burn = k(f, 590, 625) * (1 - k(f, 705, 728));
            scorch.visible = f >= 600;
            scorch.scale.setScalar(0.3 + 0.7 * k(f, 600, 660));
            flames.forEach((c, j)=>{
                c.visible = burn > 0.02;
                const s = burn * (0.75 + 0.35 * Math.abs(Math.sin(f * 0.45 + j * 1.7)));
                c.scale.set(s, s * 1.15, s);
                c.position.y = 0.17 * s;
            });
            bigN.rotation.z = 2.0 - 3.0 * k(f, 2745, 2820) + Math.sin(f * 0.17) * 0.05;
            coil.rotation.z = -0.4 - 2.2 * k(f, 2740, 2820) - f * 0.004;
            cut.visible = f >= 2690 && f < 2850;
        }
    };
}
