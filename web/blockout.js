import * as THREE from "three";
import { Batch, paint, texMat } from "./diorama.js";
const V = THREE.Vector3, Y = new V(0, 1, 0);
export class Blockout {
    batch = new Batch();
    groups = new Map();
    curGroup = null;
    mats = new Map();
    cur = "default";
    M = new THREE.Matrix4();
    pal;
    o;
    used = [];
    stats = {
        kept: 0,
        hidden: 0
    };
    constructor(pal, o = {}){
        this.pal = pal;
        this.o = o;
    }
    mat(label) {
        let m = this.mats.get(label);
        if (m) return m;
        const s = this.pal[label];
        if (s === undefined) throw new Error(`blockout: label "${label}" is not in the palette`);
        if (typeof s === "string") m = paint(s, 0.9);
        else if (s.tex) {
            const t = texMat(s.tex(), 1, 1, {
                rough: s.rough,
                bump: s.bump
            });
            if (s.color) t.color.set(s.color);
            if (s.emissive) {
                t.emissive.set(s.emissive);
                t.emissiveIntensity = s.ei ?? 1;
                t.userData.noRich = true;
            }
            m = t;
        } else {
            m = paint(s.color ?? "#cccccc", s.rough ?? 0.9, {
                flat: s.flat,
                emissive: s.emissive,
                ei: s.ei
            });
            if (s.emissive) m.userData.noRich = true;
        }
        if (typeof s !== "string" && s.kind) m.userData.rich = s.kind;
        this.mats.set(label, m);
        this.used.push(label);
        return m;
    }
    tileOf(label) {
        const s = this.pal[label];
        return typeof s === "object" && s.tile ? s.tile : 1;
    }
    tag(label, fn) {
        const prev = this.cur;
        this.mat(label);
        this.cur = label;
        try {
            return fn();
        } finally{
            this.cur = prev;
        }
    }
    group(name, fn) {
        let b = this.groups.get(name);
        if (!b) {
            b = new Batch();
            this.groups.set(name, b);
        }
        const prev = this.curGroup;
        this.curGroup = b;
        try {
            return fn();
        } finally{
            this.curGroup = prev;
        }
    }
    turned(x, z, yaw, fn) {
        const prev = this.M.clone();
        const m = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeTranslation(-x, 0, -z));
        this.M = prev.clone().multiply(m);
        try {
            return fn();
        } finally{
            this.M = prev;
        }
    }
    placed(x, y, z, yaw, scale, fn) {
        const prev = this.M.clone();
        const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y, yaw), new V(scale, scale, scale));
        this.M = prev.clone().multiply(m);
        try {
            return fn();
        } finally{
            this.M = prev;
        }
    }
    put(g0, local = null, label = this.cur) {
        const mat = this.mat(label), tile = this.tileOf(label), gy = this.o.ground ?? 0;
        const g = g0.index ? g0.toNonIndexed() : g0.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        g.applyMatrix4(local ? this.M.clone().multiply(local) : this.M);
        const pos = g.attributes.position, nor = g.attributes.normal;
        const P = [], N = [], U = [];
        const a = new V(), b = new V(), c = new V(), ab = new V(), ac = new V(), fn = new V(), ctr = new V(), vn = new V();
        for(let t = 0; t < pos.count / 3; t++){
            a.fromBufferAttribute(pos, 3 * t);
            b.fromBufferAttribute(pos, 3 * t + 1);
            c.fromBufferAttribute(pos, 3 * t + 2);
            ab.subVectors(b, a);
            ac.subVectors(c, a);
            fn.crossVectors(ab, ac);
            if (fn.lengthSq() < 1e-12) continue;
            fn.normalize();
            ctr.copy(a).add(b).add(c).divideScalar(3);
            if (fn.y < -0.9 && Math.max(a.y, b.y, c.y) <= gy + 0.03 || this.o.hide?.(ctr, fn, label)) {
                this.stats.hidden++;
                continue;
            }
            this.stats.kept++;
            const vs = [
                a,
                b,
                c
            ];
            for(let k = 0; k < 3; k++){
                const v = vs[k];
                vn.fromBufferAttribute(nor, 3 * t + k);
                const ax = Math.abs(vn.x), ay = Math.abs(vn.y), az = Math.abs(vn.z);
                P.push(v.x, v.y, v.z);
                N.push(vn.x, vn.y, vn.z);
                if (ay >= ax && ay >= az) U.push(v.x / tile, v.z / tile);
                else if (ax >= az) U.push(v.z / tile, v.y / tile);
                else U.push(v.x / tile, v.y / tile);
            }
        }
        if (!P.length) return;
        const out = new THREE.BufferGeometry();
        out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
        out.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
        out.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
        (this.curGroup ?? this.batch).addGeo(out, mat);
    }
    poly(faces, label = this.cur) {
        const ctr = new V();
        let n = 0;
        for (const f of faces)for (const p of f){
            ctr.add(p);
            n++;
        }
        ctr.divideScalar(n);
        const P = [];
        for (const f of faces)for(let i = 1; i + 1 < f.length; i++){
            let [p, q, r] = [
                f[0],
                f[i],
                f[i + 1]
            ];
            const nn = new V().crossVectors(new V().subVectors(q, p), new V().subVectors(r, p)), mid = new V().add(p).add(q).add(r).divideScalar(3).sub(ctr);
            if (nn.dot(mid) < 0) [q, r] = [
                r,
                q
            ];
            P.push(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
        g.computeVertexNormals();
        this.put(g, null, label);
    }
    box(x0, x1, y0, y1, z0, z1, label = this.cur) {
        this.put(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), label);
    }
    cyl(x, z, y0, h, r, seg = 20, r2 = r, label = this.cur) {
        this.put(new THREE.CylinderGeometry(r2, r, h, seg), new THREE.Matrix4().makeTranslation(x, y0 + h / 2, z), label);
    }
    frustum(x0, x1, y0, y1, z0, z1, tx = 0, tz = 0, label = this.cur) {
        const lo = [
            new V(x0, y0, z0),
            new V(x1, y0, z0),
            new V(x1, y0, z1),
            new V(x0, y0, z1)
        ], hi = [
            new V(x0 + tx, y1, z0 + tz),
            new V(x1 - tx, y1, z0 + tz),
            new V(x1 - tx, y1, z1 - tz),
            new V(x0 + tx, y1, z1 - tz)
        ];
        this.poly([
            lo,
            hi,
            [
                lo[0],
                lo[1],
                hi[1],
                hi[0]
            ],
            [
                lo[1],
                lo[2],
                hi[2],
                hi[1]
            ],
            [
                lo[2],
                lo[3],
                hi[3],
                hi[2]
            ],
            [
                lo[3],
                lo[0],
                hi[0],
                hi[3]
            ]
        ], label);
    }
    gable(x0, x1, y0, z0, z1, h, ridge = "x", roof = this.cur, end = roof, under = end) {
        let A, B;
        if (ridge === "x") {
            const zm = (z0 + z1) / 2;
            A = [
                new V(x0, y0, z0),
                new V(x0, y0, z1),
                new V(x0, y0 + h, zm)
            ];
            B = [
                new V(x1, y0, z0),
                new V(x1, y0, z1),
                new V(x1, y0 + h, zm)
            ];
        } else {
            const xm = (x0 + x1) / 2;
            A = [
                new V(x0, y0, z0),
                new V(x1, y0, z0),
                new V(xm, y0 + h, z0)
            ];
            B = [
                new V(x0, y0, z1),
                new V(x1, y0, z1),
                new V(xm, y0 + h, z1)
            ];
        }
        const ctr = new V().add(A[0]).add(A[1]).add(A[2]).add(B[0]).add(B[1]).add(B[2]).divideScalar(6);
        const part = (faces, label)=>{
            const P = [];
            for (const f of faces)for(let i = 1; i + 1 < f.length; i++){
                let [p, q, r] = [
                    f[0],
                    f[i],
                    f[i + 1]
                ];
                const nn = new V().crossVectors(new V().subVectors(q, p), new V().subVectors(r, p)), mid = new V().add(p).add(q).add(r).divideScalar(3).sub(ctr);
                if (nn.dot(mid) < 0) [q, r] = [
                    r,
                    q
                ];
                P.push(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z);
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
            g.computeVertexNormals();
            this.put(g, null, label);
        };
        part([
            A,
            B
        ], end);
        part(ridge === "x" ? [
            [
                A[0],
                B[0],
                B[2],
                A[2]
            ],
            [
                A[1],
                B[1],
                B[2],
                A[2]
            ]
        ] : [
            [
                A[0],
                B[0],
                B[2],
                A[2]
            ],
            [
                A[1],
                B[1],
                B[2],
                A[2]
            ]
        ], roof);
        part(ridge === "x" ? [
            [
                A[0],
                A[1],
                B[1],
                B[0]
            ]
        ] : [
            [
                A[0],
                A[1],
                B[1],
                B[0]
            ]
        ], under);
    }
    lathe(x, z, profile, seg = 24, o = {}, label = this.cur) {
        const sx = o.sx ?? 1, sz = o.sz ?? 1, lobes = o.lobes ?? 0, depth = o.depth ?? 0.2;
        const P = [], I = [], ring = (r, y, k)=>{
            const t = 2 * Math.PI * k / seg, rr = lobes ? r * (1 - depth * (1 - Math.abs(Math.cos(lobes * t / 2)))) : r;
            return [
                x + sx * rr * Math.cos(t),
                y,
                z + sz * rr * Math.sin(t)
            ];
        };
        profile.forEach(([r, y])=>{
            for(let k = 0; k < seg; k++)P.push(...ring(r, y, k));
        });
        for(let j = 0; j + 1 < profile.length; j++)for(let k = 0; k < seg; k++){
            const a0 = j * seg + k, a1 = j * seg + (k + 1) % seg, b0 = (j + 1) * seg + k, b1 = (j + 1) * seg + (k + 1) % seg;
            I.push(a0, b0, b1, a0, b1, a1);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
        g.setIndex(I);
        g.computeVertexNormals();
        this.put(g, null, label);
        const cap = (j, up)=>{
            const [r, y] = profile[j];
            if (r <= 0.0001) return;
            const C = [
                x,
                y,
                z
            ];
            for(let k = 0; k < seg; k++)C.push(...ring(r, y, k));
            const CI = [];
            for(let k = 0; k < seg; k++){
                const a = 1 + k, b = 1 + (k + 1) % seg;
                if (up) CI.push(0, b, a);
                else CI.push(0, a, b);
            }
            const cg = new THREE.BufferGeometry();
            cg.setAttribute("position", new THREE.Float32BufferAttribute(C, 3));
            cg.setIndex(CI);
            cg.computeVertexNormals();
            this.put(cg, null, label);
        };
        cap(0, false);
        cap(profile.length - 1, true);
    }
    dome(x, z, y0, r, h = r, seg = 20, label = this.cur) {
        this.put(new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1), 0, Math.PI * 2, 0, Math.PI / 2), new THREE.Matrix4().makeTranslation(x, y0, z).multiply(new THREE.Matrix4().makeScale(1, h / r, 1)), label);
    }
    disc(x, y, z, r, t = 0.06, seg = 28, label = this.cur) {
        this.put(new THREE.CylinderGeometry(r, r, t, seg), new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), label);
    }
    rod(p, q, r = 0.05, seg = 8, label = this.cur) {
        const a = new V(...p), b = new V(...q), d = new V().subVectors(b, a), len = d.length();
        if (len < 1e-6) return;
        const m = new THREE.Matrix4().compose(new V().addVectors(a, b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize()), new V(1, 1, 1));
        this.put(new THREE.CylinderGeometry(r, r, len, seg), m, label);
    }
    wall(axis, a0, a1, p0, p1, y0, y1, openings = [], label = this.cur) {
        const seg = (s0, s1, v0, v1)=>{
            if (s1 - s0 < 0.001 || v1 - v0 < 0.001) return;
            if (axis === "x") this.box(s0, s1, v0, v1, p0, p1, label);
            else this.box(p0, p1, v0, v1, s0, s1, label);
        };
        let c = a0;
        for (const o of [
            ...openings
        ].sort((m, n)=>m.a0 - n.a0)){
            seg(c, o.a0, y0, y1);
            seg(o.a0, o.a1, y0, o.y0);
            seg(o.a0, o.a1, o.y1, y1);
            c = o.a1;
        }
        seg(c, a1, y0, y1);
    }
    frame(axis, a0, a1, y0, y1, p, o = {}) {
        const cols = o.cols ?? 2, rows = o.rows ?? 3, t = o.t ?? 0.07, d = o.d ?? 0.12, bars = o.bars ?? this.cur;
        const bar = (s0, s1, v0, v1)=>{
            if (axis === "x") this.box(s0, s1, v0, v1, p - d / 2, p + d / 2, bars);
            else this.box(p - d / 2, p + d / 2, v0, v1, s0, s1, bars);
        };
        bar(a0, a1, y0, y0 + t);
        bar(a0, a1, y1 - t, y1);
        bar(a0, a0 + t, y0, y1);
        bar(a1 - t, a1, y0, y1);
        for(let i = 1; i < cols; i++){
            const s = a0 + (a1 - a0) * i / cols;
            bar(s - t / 2, s + t / 2, y0, y1);
        }
        for(let j = 1; j < rows; j++){
            const v = y0 + (y1 - y0) * j / rows;
            bar(a0, a1, v - t / 2, v + t / 2);
        }
        if (o.glass) {
            if (axis === "x") this.box(a0 + t, a1 - t, y0 + t, y1 - t, p - 0.012, p + 0.012, o.glass);
            else this.box(p - 0.012, p + 0.012, y0 + t, y1 - t, a0 + t, a1 - t, o.glass);
        }
    }
    steps(axis, a, dir, p0, p1, y0, n, rise, run, label = this.cur) {
        for(let i = 0; i < n; i++){
            const s0 = a + dir * i * run, s1 = a + dir * (i + 1) * run, lo = Math.min(s0, s1), hi = Math.max(s0, s1);
            if (axis === "x") this.box(lo, hi, y0, y0 + (i + 1) * rise, p0, p1, label);
            else this.box(p0, p1, y0, y0 + (i + 1) * rise, lo, hi, label);
        }
    }
    build(root, o = {}) {
        this.batch.build(root, o);
        for (const [name, b] of this.groups){
            const g = new THREE.Group();
            g.name = name;
            b.build(g, o);
            root.add(g);
        }
        this.groups.clear();
    }
}
