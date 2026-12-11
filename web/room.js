import * as THREE from "three";
import { stdFrom, metal, Lamp } from "./real.js";
const rng = (seed)=>{
    let s = seed >>> 0 || 1;
    return ()=>(s = s * 1664525 + 1013904223 >>> 0) / 4294967296;
};
const cache = new Map();
const tex = (key, w, h, draw)=>{
    let t = cache.get(key);
    if (!t) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        draw(c.getContext("2d"), w, h);
        t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 16;
        cache.set(key, t);
    }
    return t;
};
const speckle = (g, w, h, n, a, seed)=>{
    const r = rng(seed);
    for(let i = 0; i < n; i++){
        g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`;
        g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
};
const shadeHex = (hex, k)=>{
    const c = new THREE.Color(hex);
    c.multiplyScalar(k);
    return "#" + c.getHexString();
};
export const Tex = {
    plaster: (col = "#e9e1d3")=>tex("plaster" + col, 512, 512, (g, w, h)=>{
            g.fillStyle = col;
            g.fillRect(0, 0, w, h);
            speckle(g, w, h, 5000, 0.05, 3);
        }),
    parquet: (a = "#b88a5a", b = "#8f6540")=>tex("parquet" + a + b, 1024, 1024, (g, w, h)=>{
            const r = rng(7), pw = w / 8;
            g.fillStyle = b;
            g.fillRect(0, 0, w, h);
            for(let i = 0; i < 8; i++){
                let y = -r() * 400;
                while(y < h){
                    const L = 380 + r() * 220;
                    g.fillStyle = shadeHex(a, 0.82 + r() * 0.3);
                    g.fillRect(i * pw + 2, y + 2, pw - 4, L - 4);
                    g.strokeStyle = "rgba(60,30,10,.25)";
                    g.lineWidth = 1;
                    for(let k = 0; k < 9; k++){
                        const yy = y + 6 + r() * (L - 12);
                        g.beginPath();
                        g.moveTo(i * pw + 4, yy);
                        g.lineTo(i * pw + pw - 4, yy + (r() - 0.5) * 6);
                        g.stroke();
                    }
                    y += L;
                }
            }
            speckle(g, w, h, 3000, 0.06, 5);
        }),
    carpet: (col = "#5d6f86")=>tex("carpet" + col, 512, 512, (g, w, h)=>{
            g.fillStyle = col;
            g.fillRect(0, 0, w, h);
            speckle(g, w, h, 22000, 0.16, 9);
        }),
    ceilTile: (col = "#f1f1ee")=>tex("ceil" + col, 512, 512, (g, w, h)=>{
            g.fillStyle = col;
            g.fillRect(0, 0, w, h);
            speckle(g, w, h, 9000, 0.09, 11);
            g.fillStyle = "rgba(90,90,90,.55)";
            g.fillRect(0, 0, w, 5);
            g.fillRect(0, h / 2 - 2, w, 5);
            g.fillRect(0, 0, 5, h);
            g.fillRect(w / 2 - 2, 0, 5, h);
        }),
    wood: (col = "#8a5a36")=>tex("wood" + col, 512, 512, (g, w, h)=>{
            g.fillStyle = col;
            g.fillRect(0, 0, w, h);
            const r = rng(13);
            for(let i = 0; i < 70; i++){
                g.strokeStyle = `rgba(40,20,5,${0.05 + r() * 0.12})`;
                g.lineWidth = 1 + r() * 2;
                const y = r() * h;
                g.beginPath();
                g.moveTo(0, y);
                g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 14, w * 0.6, y + (r() - 0.5) * 14, w, y + (r() - 0.5) * 8);
                g.stroke();
            }
        }),
    fabric: (col = "#6b7f9a")=>tex("fabric" + col, 256, 256, (g, w, h)=>{
            g.fillStyle = col;
            g.fillRect(0, 0, w, h);
            speckle(g, w, h, 9000, 0.14, 17);
            g.strokeStyle = "rgba(0,0,0,.07)";
            for(let i = 0; i < w; i += 4){
                g.beginPath();
                g.moveTo(i, 0);
                g.lineTo(i, h);
                g.stroke();
            }
        }),
    art: (seed = 1, pal = [
        "#e4572e",
        "#f3a712",
        "#29335c",
        "#a8c686",
        "#f0e6d2"
    ])=>tex("art" + seed + pal.join(), 512, 512, (g, w, h)=>{
            const r = rng(seed * 31 + 5);
            g.fillStyle = pal[pal.length - 1];
            g.fillRect(0, 0, w, h);
            for(let i = 0; i < 7; i++){
                g.fillStyle = pal[Math.floor(r() * (pal.length - 1))];
                if (r() < 0.5) {
                    g.beginPath();
                    g.arc(r() * w, r() * h, 40 + r() * 110, 0, 7);
                    g.fill();
                } else g.fillRect(r() * w * 0.8, r() * h * 0.8, 60 + r() * 200, 40 + r() * 170);
            }
        }),
    windows: (lit, seed = 4)=>tex("win" + lit + seed, 256, 512, (g, w, h)=>{
            const r = rng(seed);
            g.fillStyle = lit ? "#000" : "#8c99a8";
            g.fillRect(0, 0, w, h);
            for(let y = 8; y < h - 10; y += 24)for(let x = 8; x < w - 10; x += 20){
                const on = r() < 0.38;
                g.fillStyle = lit ? on ? r() < 0.7 ? "#ffd89a" : "#cfe4ff" : "#000" : on ? "#c9d6e6" : "#4d5b6d";
                g.fillRect(x, y, 13, 15);
            }
        })
};
export const surf = (t, size, o = {})=>{
    const c = t.clone();
    c.repeat.set(1 / size, 1 / size);
    c.needsUpdate = true;
    return stdFrom({
        map: c,
        ...o.color ? {
            color: new THREE.Color(o.color)
        } : {}
    }, {
        rough: o.rough ?? 0.85,
        bump: o.bump ?? 1.4,
        metal: o.metal ?? 0,
        coat: o.coat
    });
};
export const flat = (color, rough = 0.7, metalness = 0, coat = 0)=>coat ? new THREE.MeshPhysicalMaterial({
        color,
        roughness: rough,
        metalness,
        clearcoat: coat,
        clearcoatRoughness: 0.06
    }) : new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness
    });
const worldUV = (geo)=>{
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
    for(let i = 0; i < p.count; i++){
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i));
        else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i));
        else uv.setXY(i, p.getX(i), p.getY(i));
    }
};
const shadowed = (m, cast = true)=>{
    m.castShadow = cast;
    m.receiveShadow = true;
    return m;
};
export const boxAt = (x0, y0, z0, x1, y1, z1, m)=>{
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    worldUV(g);
    return shadowed(new THREE.Mesh(g, m));
};
export const box = (w, h, d, m, x = 0, y = 0, z = 0)=>{
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y + h / 2, z);
    worldUV(g);
    return shadowed(new THREE.Mesh(g, m));
};
export const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 20)=>{
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.translate(x, y + h / 2, z);
    return shadowed(new THREE.Mesh(g, m));
};
export const blob = (sx, sy, sz, m, x = 0, y = 0, z = 0)=>{
    const g = new THREE.SphereGeometry(1, 24, 16);
    g.scale(sx, sy, sz);
    g.translate(x, y + sy, z);
    return shadowed(new THREE.Mesh(g, m));
};
export const at = (o, x, z, yaw = 0, y = 0)=>{
    o.position.set(x, y, z);
    o.rotation.y = yaw;
    return o;
};
const grp = (...c)=>{
    const g = new THREE.Group();
    g.add(...c);
    return g;
};
export function shell(o) {
    const { w, d, h } = o, t = o.t ?? 0.2, g = new THREE.Group(), ops = o.openings ?? [];
    const trim = o.trim ?? flat("#f4f1ea", 0.5), frame = o.frame ?? flat("#f4f1ea", 0.45), hall = o.hall ?? flat("#3b3a40", 0.9);
    const glass = new THREE.MeshStandardMaterial({
        color: "#cfe0ee",
        roughness: 0.04,
        metalness: 0,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        envMapIntensity: 1.5
    });
    g.add(boxAt(-t, -0.3, -t, w + t, 0, d + t, o.floor));
    g.add(boxAt(-t, h, -t, w + t, h + 0.2, d + t, o.ceil));
    const wb = (s, a0, a1, y0, y1, o0, o1, m, cast = true)=>{
        if (a1 - a0 < 1e-3 || y1 - y0 < 1e-3) return;
        const me = s === "N" ? boxAt(a0, y0, -o1, a1, y1, -o0, m) : s === "S" ? boxAt(a0, y0, d + o0, a1, y1, d + o1, m) : s === "W" ? boxAt(-o1, y0, a0, -o0, y1, a1, m) : boxAt(w + o0, y0, a0, w + o1, y1, a1, m);
        me.castShadow = cast;
        g.add(me);
    };
    for (const s of [
        "N",
        "S",
        "W",
        "E"
    ]){
        const list = ops.filter((p)=>p.wall === s).sort((a, b)=>a.at - b.at), ns = s === "N" || s === "S";
        let cur = ns ? -t : 0;
        const end = ns ? w + t : d;
        for (const p of list){
            const a0 = p.at - p.w / 2, a1 = p.at + p.w / 2;
            wb(s, cur, a0, 0, h, 0, t, o.wall);
            wb(s, a0, a1, 0, p.y, 0, t, o.wall);
            wb(s, a0, a1, p.y + p.h, h, 0, t, o.wall);
            cur = a1;
            const f = 0.05, fm = frame;
            wb(s, a0, a0 + f, p.y, p.y + p.h, 0, t, fm);
            wb(s, a1 - f, a1, p.y, p.y + p.h, 0, t, fm);
            wb(s, a0, a1, p.y + p.h - f, p.y + p.h, 0, t, fm);
            if (p.kind === "door") {
                const dep = 2.2;
                wb(s, a0 - 0.3, a1 + 0.3, 0, p.y + p.h + 0.3, dep, dep + 0.1, hall, false);
                wb(s, a0 - 0.1, a0, 0, p.y + p.h, t, dep, hall, false);
                wb(s, a1, a1 + 0.1, 0, p.y + p.h, t, dep, hall, false);
                wb(s, a0, a1, p.y + p.h, p.y + p.h + 0.1, t, dep, hall, false);
                wb(s, a0, a1, -0.05, 0, t, dep, hall, false);
            } else {
                wb(s, a0, a1, p.y, p.y + f, 0, t, fm);
                wb(s, a0 - 0.06, a1 + 0.06, p.y - 0.04, p.y, 0, t + 0.08, fm);
                if (p.w > 1.4) wb(s, p.at - 0.025, p.at + 0.025, p.y, p.y + p.h, 0.04, 0.12, fm);
                wb(s, a0, a1, p.y, p.y + p.h, 0.09, 0.095, glass, false);
            }
        }
        wb(s, cur, end, 0, h, 0, t, o.wall);
        let c2 = 0;
        const e2 = ns ? w : d;
        for (const p of list.filter((q)=>q.kind === "door")){
            wb(s, c2, p.at - p.w / 2, 0, 0.11, -0.025, 0, trim, false);
            c2 = p.at + p.w / 2;
        }
        wb(s, c2, e2, 0, 0.11, -0.025, 0, trim, false);
        wb(s, 0, e2, h - 0.09, h, -0.04, 0, trim, false);
    }
    return {
        group: g,
        openings: ops
    };
}
export const table = (w, d, h, top, leg = top)=>{
    const g = grp(box(w, 0.05, d, top, 0, h - 0.05, 0)), lx = w / 2 - 0.06, lz = d / 2 - 0.06;
    for (const sx of [
        -1,
        1
    ])for (const sz of [
        -1,
        1
    ])g.add(box(0.06, h - 0.05, 0.06, leg, sx * lx, 0, sz * lz));
    return g;
};
export const chair = (seat, frame)=>{
    const g = grp(box(0.44, 0.05, 0.42, seat, 0, 0.44, 0), box(0.44, 0.44, 0.04, seat, 0, 0.5, -0.19));
    for (const sx of [
        -1,
        1
    ])for (const sz of [
        -1,
        1
    ])g.add(box(0.04, 0.44, 0.04, frame, sx * 0.2, 0, sz * 0.18));
    return g;
};
export const sofa = (w, fab)=>{
    const g = grp(box(w, 0.28, 0.92, fab, 0, 0.1, 0), box(w, 0.5, 0.2, fab, 0, 0.3, -0.36), box(0.2, 0.2, 0.92, fab, -w / 2 + 0.1, 0.38, 0), box(0.2, 0.2, 0.92, fab, w / 2 - 0.1, 0.38, 0));
    const n = Math.max(2, Math.round((w - 0.4) / 0.62)), cw = (w - 0.4) / n;
    for(let i = 0; i < n; i++)g.add(blob(cw / 2 - 0.01, 0.1, 0.4, fab, -w / 2 + 0.2 + cw * (i + 0.5), 0.36, 0.08));
    for (const sx of [
        -1,
        1
    ])for (const sz of [
        -1,
        1
    ])g.add(cyl(0.03, 0.03, 0.1, flat("#2a2420", 0.5), sx * (w / 2 - 0.1), 0, sz * 0.38));
    return g;
};
export const armchair = (fab)=>sofa(0.95, fab);
export const shelf = (w, h, d, wood, seed = 1)=>{
    const g = grp(box(0.03, h, d, wood, -w / 2 + 0.015, 0, 0), box(0.03, h, d, wood, w / 2 - 0.015, 0, 0), box(w, h, 0.02, wood, 0, 0, -d / 2 + 0.01), box(w, 0.03, d, wood, 0, h - 0.03, 0), box(w, 0.04, d, wood, 0, 0, 0));
    const r = rng(seed), rows = Math.max(2, Math.round(h / 0.38)), pal = [
        "#b5443a",
        "#2f5d8a",
        "#d9a441",
        "#4e7a4f",
        "#e8e1cf",
        "#6b4a7a",
        "#2a2a2e"
    ];
    for(let i = 0; i < rows; i++){
        const y = 0.04 + i * (h - 0.07) / rows;
        if (i > 0) g.add(box(w - 0.06, 0.025, d - 0.02, wood, 0, y, 0));
        let x = -w / 2 + 0.06;
        while(x < w / 2 - 0.1){
            const bw = 0.025 + r() * 0.04, bh = 0.2 + r() * 0.12;
            if (r() < 0.12) {
                x += 0.1 + r() * 0.15;
                continue;
            }
            g.add(box(bw, bh, d - 0.08, flat(pal[Math.floor(r() * pal.length)], 0.75), x + bw / 2, y + 0.025, 0));
            x += bw + 0.004;
        }
    }
    return g;
};
export const desk = (w, d, top, body)=>{
    const g = grp(box(w, 0.04, d, top, 0, 0.72, 0), box(0.04, 0.72, d - 0.04, body, -w / 2 + 0.03, 0, 0), box(0.4, 0.62, d - 0.1, body, w / 2 - 0.22, 0.1, 0), box(0.04, 0.72, d - 0.04, body, w / 2 - 0.03, 0, 0));
    for(let i = 0; i < 3; i++)g.add(box(0.36, 0.015, 0.012, metal("#c4c9d0", 0.2, 1), w / 2 - 0.22, 0.2 + i * 0.2, d / 2 - 0.04));
    return g;
};
export const officeChair = (fab, yaw = 0)=>{
    const dark = flat("#26272b", 0.28, 0, 1), g = grp(cyl(0.03, 0.03, 0.32, metal("#b4bac2", 0.18, 1), 0, 0.06, 0), blob(0.24, 0.045, 0.22, fab, 0, 0.42, 0), box(0.44, 0.5, 0.06, fab, 0, 0.5, -0.2));
    for(let i = 0; i < 5; i++){
        const a = i / 5 * Math.PI * 2, s = box(0.3, 0.03, 0.04, dark, 0.15, 0.04, 0);
        const sp = grp(s);
        sp.rotation.y = a;
        g.add(sp);
        g.add(cyl(0.025, 0.025, 0.04, dark, Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3, 10));
    }
    for (const sx of [
        -1,
        1
    ])g.add(box(0.04, 0.03, 0.26, dark, sx * 0.26, 0.64, 0), box(0.03, 0.2, 0.03, dark, sx * 0.26, 0.45, 0.02));
    g.rotation.y = yaw;
    return g;
};
export const monitor = (w, screenCol = "#8fc4ff")=>{
    const h = w * 0.58, scr = new THREE.MeshStandardMaterial({
        color: "#0b0e14",
        emissive: screenCol,
        emissiveIntensity: 1.1,
        roughness: 0.25
    });
    const g = grp(box(w + 0.03, h + 0.03, 0.03, flat("#16181d", 0.25, 0, 1), 0, 0.2, 0), box(w, h, 0.005, scr, 0, 0.215, 0.018), box(0.05, 0.2, 0.03, flat("#16181d", 0.25, 0, 1), 0, 0, -0.03), box(0.24, 0.015, 0.16, flat("#16181d", 0.25, 0, 1), 0, 0, 0));
    g.userData.screen = scr;
    return g;
};
export const keyboard = ()=>box(0.42, 0.02, 0.14, flat("#2b2d33", 0.3, 0, 1), 0, 0, 0);
export const mug = (col = "#e8e1cf")=>cyl(0.04, 0.035, 0.09, flat(col, 0.12, 0, 1), 0, 0, 0, 14);
export const plant = (pot, leaf, seed = 1, scale = 1)=>{
    const r = rng(seed), g = grp(cyl(0.16, 0.12, 0.3, pot, 0, 0, 0, 16), cyl(0.15, 0.15, 0.02, flat("#3a2a1c", 1), 0, 0.29, 0, 16));
    for(let i = 0; i < 9; i++){
        const a = r() * 6.283, rr = 0.05 + r() * 0.15, s = 0.1 + r() * 0.08;
        const b = blob(s * 0.8, s * 1.8, s * 0.35, leaf, Math.cos(a) * rr, 0.3 + r() * 0.35, Math.sin(a) * rr);
        b.rotation.set((r() - 0.5) * 0.9, a, (r() - 0.5) * 0.9);
        g.add(b);
    }
    g.scale.setScalar(scale);
    return g;
};
export const rug = (w, d, m)=>box(w, 0.015, d, m, 0, 0, 0);
export const picture = (w, h, art, frame = "#2a2a2e")=>{
    const g = grp(box(w + 0.06, h + 0.06, 0.03, flat(frame, 0.5), 0, 0, 0));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
        map: art,
        roughness: 0.6
    }));
    p.position.set(0, (h + 0.06) / 2, 0.017);
    g.add(p);
    return g;
};
export const onWall = (o, side, pos, y, room)=>{
    o.position.set(side === "N" ? pos : side === "S" ? pos : side === "W" ? 0.02 : room.w - 0.02, y, side === "N" ? 0.02 : side === "S" ? room.d - 0.02 : pos);
    o.rotation.y = side === "N" ? 0 : side === "S" ? Math.PI : side === "W" ? Math.PI / 2 : -Math.PI / 2;
    return o;
};
export const shadeMat = (col = "#ffe2b0")=>new THREE.MeshStandardMaterial({
        color: "#fff6e6",
        emissive: col,
        emissiveIntensity: 0.6,
        roughness: 0.9,
        side: THREE.DoubleSide
    });
export const floorLamp = (x, z, col = "#ffd9a0", intensity = 8)=>{
    const sh = shadeMat(col), body = grp(cyl(0.12, 0.12, 0.02, flat("#2a2a2e", 0.4), 0, 0, 0, 16), cyl(0.012, 0.012, 1.45, flat("#2a2a2e", 0.4), 0, 0.02, 0, 8));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.3, 24, 1, true), sh);
    shade.position.y = 1.62;
    body.add(shade);
    body.position.set(x, 0, z);
    const lamp = new Lamp({
        pos: [
            x,
            1.6,
            z
        ],
        color: col,
        intensity,
        bulb: 0.03
    });
    lamp.glow.push(sh);
    return {
        body,
        lamp
    };
};
export const tableLamp = (x, y, z, col = "#ffd9a0", intensity = 5)=>{
    const sh = shadeMat(col), body = grp(cyl(0.07, 0.08, 0.03, flat("#3a342e", 0.4), 0, 0, 0, 16), cyl(0.012, 0.012, 0.22, flat("#3a342e", 0.4), 0, 0.03, 0, 8));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.2, 20, 1, true), sh);
    shade.position.y = 0.34;
    body.add(shade);
    body.position.set(x, y, z);
    const lamp = new Lamp({
        pos: [
            x,
            y + 0.32,
            z
        ],
        color: col,
        intensity,
        bulb: 0.025
    });
    lamp.glow.push(sh);
    return {
        body,
        lamp
    };
};
export const ceilingPanel = (x, z, h, w = 1.2, d = 0.6, col = "#f4f8ff", intensity = 14)=>{
    const m = new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: col,
        emissiveIntensity: 1,
        roughness: 0.6
    }), body = grp(box(w, 0.03, d, m, 0, 0, 0));
    body.position.set(x, h - 0.035, z);
    const lamp = new Lamp({
        pos: [
            x,
            h - 0.4,
            z
        ],
        color: col,
        intensity
    });
    lamp.glow.push(m);
    return {
        body,
        lamp
    };
};
export const skylight = (x, y, z, intensity = 6, color = "#cfe0ff")=>new Lamp({
        pos: [
            x,
            y,
            z
        ],
        color,
        intensity,
        channel: "day",
        range: 9
    });
export function garden(opts) {
    const r = rng(opts.seed ?? 3), g = new THREE.Group(), lawn = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), opts.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(opts.cx, -0.32, opts.cz);
    lawn.receiveShadow = true;
    g.add(lawn);
    const leaf = [
        flat("#3f7a3c", 0.9),
        flat("#4f8a43", 0.9),
        flat("#2f6a3a", 0.9)
    ], trunk = flat("#5a4030", 0.9), fence = flat("#e8e2d6", 0.7);
    const dir = {
        N: [
            0,
            -1
        ],
        S: [
            0,
            1
        ],
        W: [
            -1,
            0
        ],
        E: [
            1,
            0
        ]
    }[opts.facing], side = [
        -dir[1],
        dir[0]
    ];
    for(let i = 0; i < 7; i++){
        const dist = 6 + r() * 16, lat = (r() - 0.5) * 30, x = opts.cx + dir[0] * dist + side[0] * lat, z = opts.cz + dir[1] * dist + side[1] * lat, big = r() < 0.5;
        if (big) {
            g.add(cyl(0.12, 0.18, 2.4, trunk, x, -0.32, z, 8));
            g.add(blob(1.6 + r(), 1.5 + r() * 0.6, 1.6 + r(), leaf[i % 3], x, 1.6, z));
        } else g.add(blob(1.2 + r(), 0.8 + r() * 0.3, 1.2 + r(), leaf[i % 3], x, -0.32, z));
    }
    for(let i = -14; i <= 14; i++){
        const x = opts.cx + dir[0] * 5 + side[0] * i * 0.5, z = opts.cz + dir[1] * 5 + side[1] * i * 0.5;
        g.add(box(0.06, 1.0, 0.06, fence, x, -0.32, z));
    }
    return g;
}
export function city(opts) {
    const r = rng(opts.seed ?? 5), g = new THREE.Group(), base = opts.baseY ?? -70, N = opts.count ?? 70;
    const day = Tex.windows(false), nightT = Tex.windows(true), mats = [];
    for(let k = 0; k < 3; k++){
        const m = new THREE.MeshStandardMaterial({
            map: day.clone(),
            emissiveMap: nightT.clone(),
            emissive: "#ffffff",
            emissiveIntensity: 0,
            roughness: 0.6,
            metalness: 0.0,
            envMapIntensity: 4,
            color: [
                "#9fb0c4",
                "#b8c2cf",
                "#8d9bb0"
            ][k]
        });
        mats.push(m);
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), flat("#6b6f76", 0.95));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(opts.cx, base, opts.cz);
    g.add(ground);
    for(let i = 0; i < N; i++){
        const rMin = opts.rMin ?? 35, rMax = opts.rMax ?? 420, rad = rMin + r() * (rMax - rMin), lat = (r() - 0.5) * 2 * rMax, w = 18 + r() * 28, d = 18 + r() * 28, h = 40 + r() * 150 * (1 - rad / 600);
        const m = mats[i % 3], geo = new THREE.BoxGeometry(w, h, d);
        const uv = geo.attributes.uv;
        for(let j = 0; j < uv.count; j++)uv.setXY(j, uv.getX(j) * w / 12, uv.getY(j) * h / 24);
        const b = new THREE.Mesh(geo, m);
        b.position.set(opts.cx + lat, base + h / 2, opts.cz - rad);
        b.castShadow = true;
        g.add(b);
    }
    const dayMaps = mats.map((m)=>m.map), nightMaps = mats.map((m)=>m.emissiveMap);
    for (const t of [
        ...dayMaps,
        ...nightMaps
    ]){
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.needsUpdate = true;
    }
    return {
        group: g,
        tick: (night)=>{
            mats.forEach((m, i)=>{
                const n = night > 0.5;
                m.emissiveMap = n ? nightMaps[i] : dayMaps[i];
                m.emissiveIntensity = n ? 1.6 : 0.55;
            });
        }
    };
}
