import * as THREE from "three";
import { inked } from "./ink.js";
import { TAG_FAMILY as LABEL_FAMILY, COMIC_FAMILY as POSTER_FAMILY } from "./comic.js";
const FONT = {
    sign: ()=>`800 PXpx ${LABEL_FAMILY}`,
    poster: ()=>`PXpx ${POSTER_FAMILY}`
};
const cache = new Map();
export function paintLabel(lines, wPx, hPx, st = {}) {
    const L = Array.isArray(lines) ? lines : [
        lines
    ];
    const key = JSON.stringify([
        L,
        wPx,
        hPx,
        st
    ]);
    const hit = cache.get(key);
    if (hit) return hit;
    const W = Math.round(wPx), H = Math.round(hPx);
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    const tw = st.trimW ?? (st.trim ? 0.08 : 0), pad = (st.pad ?? 0.14) * H, rad = (st.radius ?? 0.12) * H, bw = tw * H;
    if (!st.transparent) {
        const rr = (x, y, w, h, r)=>{
            g.beginPath();
            g.roundRect(x, y, w, h, r);
        };
        rr(0, 0, W, H, rad);
        g.fillStyle = st.trim ?? st.bg ?? "#ffffff";
        g.fill();
        rr(bw, bw, W - 2 * bw, H - 2 * bw, Math.max(0, rad - bw * 0.6));
        g.fillStyle = st.bg ?? "#ffffff";
        g.fill();
        if (st.stripes) {
            g.save();
            rr(bw, bw, W - 2 * bw, H - 2 * bw, Math.max(0, rad - bw * 0.6));
            g.clip();
            const n = Math.max(6, Math.round(W / (H * 0.45)) * 2), sw = W / n;
            for(let i = 0; i < n; i++){
                g.fillStyle = st.stripes[i % 2];
                g.fillRect(i * sw, 0, sw + 1, H);
            }
            g.restore();
        }
    }
    const fam = FONT[st.font ?? "sign"]();
    const inner = {
        x: bw + pad,
        y: bw + pad * 0.7,
        w: W - 2 * (bw + pad),
        h: H - 2 * (bw + pad * 0.7)
    };
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.textAlign = st.align === "left" ? "left" : "center";
    let px = inner.h / L.length * 0.92;
    const ls = (p)=>(st.spacing ?? 0) * p / 100;
    const widthAt = (p)=>{
        g.font = fam.replace("PX", String(Math.round(p)));
        return Math.max(...L.map((t)=>g.measureText(t).width + ls(p) * t.length));
    };
    const w0 = widthAt(px);
    if (w0 > inner.w) px *= inner.w / w0;
    g.font = fam.replace("PX", String(Math.round(px)));
    g.letterSpacing = `${ls(px)}px`;
    const lh = inner.h / L.length, cx = st.align === "left" ? inner.x : W / 2;
    L.forEach((t, i)=>{
        const y = inner.y + lh * (i + 0.5) + px * 0.04;
        if (st.shadow) {
            g.fillStyle = st.shadow;
            g.fillText(t, cx + px * 0.05, y + px * 0.06);
        }
        if (st.outline) {
            g.strokeStyle = st.outline;
            g.lineWidth = px * (st.outlineW ?? 0.16);
            g.strokeText(t, cx, y);
        }
        g.fillStyle = st.fg ?? "#14213d";
        g.fillText(t, cx, y);
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    cache.set(key, tex);
    return tex;
}
export function labelMat(tex, o = {}) {
    return new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: o.glow ?? 0.75,
        roughness: 0.95,
        metalness: 0,
        transparent: !!o.transparent,
        alphaTest: o.transparent ? 0.04 : 0,
        depthWrite: !o.transparent,
        side: o.side ?? THREE.FrontSide,
        polygonOffset: !!o.transparent,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
    });
}
const PX_PER_M = 256;
const faceTex = (text, w, h, st)=>paintLabel(text, Math.min(2048, w * PX_PER_M), Math.min(2048, h * PX_PER_M), st);
const woodMat = (c = "#8a5a34")=>new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.9
    });
const mesh = (g, m, cast = true)=>{
    const o = new THREE.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = true;
    return o;
};
export function signBoard(text, o = {}) {
    const w = o.w ?? 2.4, h = o.h ?? 0.9, y0 = o.height ?? 1.0, grp = new THREE.Group();
    const st = {
        bg: "#f7f1e1",
        fg: "#1c2a4a",
        trim: "#7a4a22",
        trimW: 0.09,
        ...o.style
    };
    const back = mesh(new THREE.BoxGeometry(w, h, 0.07), woodMat(o.postColor));
    back.position.set(0, y0 + h / 2, 0);
    grp.add(back);
    const face = mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), labelMat(faceTex(text, w, h, st)), false);
    face.position.set(0, y0 + h / 2, 0.037);
    grp.add(face);
    if (o.posts !== false) for (const sx of [
        -1,
        1
    ]){
        const p = mesh(new THREE.BoxGeometry(0.1, y0 + h * 0.9, 0.1), woodMat(o.postColor));
        p.position.set(sx * (w / 2 - 0.12), (y0 + h * 0.9) / 2, -0.02);
        grp.add(p);
    }
    return inked(grp);
}
export function gateBanner(text, o = {}) {
    const span = o.span ?? 7, H = o.poleH ?? 5, w = o.w ?? span - 0.6, h = o.h ?? 1.3, grp = new THREE.Group();
    const st = {
        bg: "#fff6dc",
        fg: "#b3202a",
        trim: "#1d2f6f",
        trimW: 0.1,
        font: "poster",
        outline: "#ffffff",
        outlineW: 0.1,
        ...o.style
    };
    for (const sx of [
        -1,
        1
    ]){
        const p = mesh(new THREE.CylinderGeometry(0.09, 0.11, H, 10), woodMat(o.poleColor ?? "#e9e2cf"));
        p.position.set(sx * span / 2, H / 2, 0);
        grp.add(p);
        const b = mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({
            color: "#f2c230",
            roughness: 0.5
        }));
        b.position.set(sx * span / 2, H + 0.1, 0);
        grp.add(b);
    }
    const bar = mesh(new THREE.BoxGeometry(span, 0.14, 0.16), woodMat(o.poleColor ?? "#e9e2cf"));
    bar.position.set(0, H - 0.2, 0);
    grp.add(bar);
    const board = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st)), false);
    board.position.set(0, H - 0.3 - h / 2, 0.09);
    grp.add(board);
    const back = mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06), woodMat("#4b3a2a"));
    back.position.set(0, H - 0.3 - h / 2, 0.04);
    grp.add(back);
    if (o.awning !== false) {
        const aw = mesh(new THREE.PlaneGeometry(w + 0.2, 0.45), labelMat(paintLabel("", Math.min(2048, (w + 0.2) * PX_PER_M), 0.45 * PX_PER_M, {
            bg: "#ffffff",
            stripes: [
                "#d6342b",
                "#fffaf0"
            ],
            pad: 0,
            radius: 0.04
        })), false);
        aw.position.set(0, H - 0.3 + 0.1, 0.12);
        aw.rotation.x = -0.25;
        grp.add(aw);
    }
    const cols = o.flags ?? [
        "#e63946",
        "#ffd23f",
        "#2a9d8f",
        "#3a86ff",
        "#fffaf0"
    ];
    grp.add(bunting(new THREE.Vector3(-span / 2, H - 0.05, 0.1), new THREE.Vector3(-span / 2 - 3.2, H * 0.45, 1.6), {
        colors: cols,
        flag: 0.34
    }));
    grp.add(bunting(new THREE.Vector3(span / 2, H - 0.05, 0.1), new THREE.Vector3(span / 2 + 3.2, H * 0.45, 1.6), {
        colors: cols,
        flag: 0.34
    }));
    return inked(grp);
}
const flat = (text, o, st)=>{
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), labelMat(faceTex(text, o.w, o.h, {
        transparent: true,
        ...st,
        ...o.style
    }), {
        transparent: true
    }));
    m.receiveShadow = true;
    return m;
};
export const hillNumber = (text, o)=>flat(text, o, {
        fg: "#fffdf2",
        outline: "#2f5a22",
        outlineW: 0.14,
        font: "poster",
        shadow: "rgba(20,50,10,0.35)"
    });
export const groundText = (text, o)=>flat(text, o, {
        fg: o.color ?? "#8fd35a",
        font: "sign",
        spacing: 12
    });
export const stencil = (text, o)=>flat(text, o, {
        fg: o.color ?? "#ffe9a8",
        outline: o.outline,
        font: "sign"
    });
export function lie(m, normal, up = new THREE.Vector3(0, 0, -1)) {
    const n = normal.clone().normalize(), x = new THREE.Vector3().crossVectors(up, n).normalize(), y = new THREE.Vector3().crossVectors(n, x).normalize();
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n));
    return m;
}
export function plate(text, o = {}) {
    const w = o.w ?? 0.5, h = o.h ?? 0.22, grp = new THREE.Group();
    const st = {
        bg: "#f4c64a",
        fg: "#4a2a0c",
        trim: "#a8741a",
        trimW: 0.12,
        radius: 0.2,
        ...o.style
    };
    const m = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st), {
        glow: 0.6
    }), false);
    grp.add(m);
    const rv = new THREE.MeshStandardMaterial({
        color: "#7a521a",
        roughness: 0.4,
        metalness: 0.5
    });
    for (const sx of [
        -1,
        1
    ])for (const sy of [
        -1,
        1
    ]){
        const r = mesh(new THREE.SphereGeometry(h * 0.045, 8, 6), rv, false);
        r.position.set(sx * (w / 2 - h * 0.12), sy * (h / 2 - h * 0.12), h * 0.02);
        grp.add(r);
    }
    return inked(grp);
}
export function priceTag(text, o = {}) {
    const w = o.w ?? 0.32, h = o.h ?? 0.2, drop = o.drop ?? 0.12, grp = new THREE.Group();
    const st = {
        bg: "#fffdf4",
        fg: "#1c2a4a",
        trim: "#c0392b",
        trimW: 0.1,
        radius: 0.18,
        ...o.style
    };
    const c = mesh(new THREE.PlaneGeometry(w, h), labelMat(faceTex(text, w, h, st), {
        side: THREE.DoubleSide
    }), false);
    c.position.set(0, -drop - h / 2, 0);
    grp.add(c);
    const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, drop, 4), new THREE.MeshStandardMaterial({
        color: "#8a7d6a"
    }), false);
    s.position.set(0, -drop / 2, 0);
    grp.add(s);
    return grp;
}
export function bunting(a, b, o = {}) {
    const cols = (o.colors ?? [
        "#e63946",
        "#ffd23f",
        "#2a9d8f",
        "#3a86ff"
    ]).map((c)=>new THREE.Color(c)), fs = o.flag ?? 0.3, gap = o.gap ?? fs * 1.25;
    const len = a.distanceTo(b), n = Math.max(2, Math.floor(len / gap)), sag = o.sag ?? len * 0.07;
    const at = (u)=>new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u), 0));
    const pos = [], col = [], pts = [];
    for(let i = 0; i <= 40; i++)pts.push(at(i / 40));
    const side = new THREE.Vector3().subVectors(b, a).setY(0).normalize(), fwd = new THREE.Vector3().crossVectors(side, new THREE.Vector3(0, 1, 0)).normalize();
    for(let i = 0; i < n; i++){
        const u0 = (i + 0.5) / n, p = at(u0), q = at(Math.min(1, u0 + fs * 0.5 / len)), p0 = at(Math.max(0, u0 - fs * 0.5 / len));
        const c = cols[i % cols.length];
        for (const v of [
            p0,
            q,
            p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0)).addScaledVector(fwd, 0.0)
        ]){
            pos.push(v.x, v.y, v.z);
            col.push(c.r, c.g, c.b);
        }
        for (const v of [
            q,
            p0,
            p.clone().add(new THREE.Vector3(0, -fs * 1.1, 0))
        ]){
            pos.push(v.x, v.y, v.z);
            col.push(c.r, c.g, c.b);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const flags = mesh(g, new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        side: THREE.DoubleSide
    }), true);
    const string = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 4), new THREE.MeshStandardMaterial({
        color: "#3b3228",
        roughness: 1
    }), false);
    const grp = new THREE.Group();
    grp.add(flags, string);
    return grp;
}
