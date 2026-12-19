const rad = (d)=>d * Math.PI / 180;
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const lerp = (a, b, t)=>a + (b - a) * t;
const lerp3 = (a, b, t)=>[
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t),
        lerp(a[2], b[2], t)
    ];
const sub3 = (a, b)=>[
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
const add3 = (a, b)=>[
        a[0] + b[0],
        a[1] + b[1],
        a[2] + b[2]
    ];
const len3 = (a)=>Math.hypot(a[0], a[1], a[2]);
export const ASPECT = 9 / 16;
export const glide = (u)=>{
    const x = clamp01(u);
    return x * x * x * (x * (6 * x - 15) + 10);
};
export const bezier = (x1, y1, x2, y2)=>(u)=>{
        if (u <= 0) return 0;
        if (u >= 1) return 1;
        const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
        const X = (t)=>((ax * t + bx) * t + cx) * t, Y = (t)=>((ay * t + by) * t + cy) * t, dX = (t)=>(3 * ax * t + 2 * bx) * t + cx;
        let t = u;
        for(let i = 0; i < 8; i++){
            const e = X(t) - u;
            if (Math.abs(e) < 1e-6) break;
            const d = dX(t);
            if (Math.abs(d) < 1e-6) break;
            t -= e / d;
        }
        if (t < 0 || t > 1 || Math.abs(X(t) - u) > 1e-4) {
            let lo = 0, hi = 1;
            t = u;
            for(let i = 0; i < 30; i++){
                if (X(t) < u) lo = t;
                else hi = t;
                t = (lo + hi) / 2;
            }
        }
        return Y(t);
    };
const EASES = {
    linear: (u)=>u,
    smooth: glide,
    in: bezier(0.42, 0, 1, 1),
    out: bezier(0, 0, 0.58, 1),
    inout: bezier(0.42, 0, 0.58, 1)
};
export const easeFn = (e = "smooth")=>Array.isArray(e) ? bezier(e[0], e[1], e[2], e[3]) : EASES[e];
const prog = (f, f0, f1, e)=>easeFn(e)(clamp01((f - f0) / Math.max(1, f1 - f0)));
const full = (c)=>({
        fov: 40,
        roll: 0,
        ...c
    });
const mix = (a, b, k)=>({
        pos: lerp3(a.pos, b.pos, k),
        look: lerp3(a.look, b.look, k),
        fov: lerp(a.fov, b.fov, k),
        roll: lerp(a.roll, b.roll, k)
    });
export const runKeys = (keys, f)=>{
    let cur = full(keys[0].s(f));
    for(let i = 1; i < keys.length; i++){
        const k = keys[i];
        if (f < k.f) break;
        cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), prog(f, k.f, k.f + (k.dur ?? 24), k.ease ?? "smooth"));
    }
    return cur;
};
export const keyEnd = (keys, f)=>{
    let e = 0;
    for (const k of keys)if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
    return Math.max(f, e);
};
export const viewCam = (keys, f, o = {})=>{
    let k;
    for(let i = 1; i < keys.length; i++)if (f >= keys[i].f) k = keys[i];
    else break;
    const dur = k?.dur ?? 24;
    if (!k || k.cut || dur > (o.snap ?? 10) || f - k.f >= dur) return runKeys(keys, f);
    return runKeys(keys, Math.min(f + (o.lead ?? 4), k.f + dur));
};
export const pushK = (f, f0, rate, punch = 0, n = 35)=>{
    const x = Math.max(0, f - f0);
    let s = rate * x;
    if (punch > rate) for(let i = 0; i < Math.min(x, n); i++)s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
    return Math.exp(-s);
};
export const dolly = (pos, look, k, rest = {})=>({
        pos: [
            look[0] + (pos[0] - look[0]) * k,
            look[1] + (pos[1] - look[1]) * k,
            look[2] + (pos[2] - look[2]) * k
        ],
        look,
        ...rest
    });
export const zoom = (pos, look, fov, k, rest = {})=>({
        pos,
        look,
        fov: 360 / Math.PI * Math.atan(Math.tan(fov * Math.PI / 360) * k),
        ...rest
    });
export const rolled = (s, roll)=>(f)=>({
            ...s(f),
            roll
        });
export const orbit = (o)=>(f)=>{
        const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), a = rad(lerp(o.a0, o.a1, u)), r = lerp(o.radius, o.r1 ?? o.radius, u), c = o.center;
        return {
            pos: [
                c[0] + Math.sin(a) * r,
                lerp(o.h, o.h1 ?? o.h, u),
                c[2] + Math.cos(a) * r
            ],
            look: [
                c[0],
                c[1] + (o.lookH ?? 0),
                c[2]
            ],
            fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u),
            roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u)
        };
    };
export const spline = (pts, u)=>{
    const n = pts.length - 1;
    if (n <= 0) return pts[0];
    const x = clamp01(u) * n, i = Math.min(Math.floor(x), n - 1), t = x - i;
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n)];
    const c = (k)=>0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
    return [
        c(0),
        c(1),
        c(2)
    ];
};
export const path = (o)=>(f)=>{
        const u = prog(f, o.f0, o.f1, o.ease ?? "inout");
        const look = typeof o.look === "function" ? o.look(f) : Array.isArray(o.look[0]) ? spline(o.look, u) : o.look;
        return {
            pos: spline(o.pts, u),
            look,
            fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u),
            roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u)
        };
    };
export const move = (o)=>(f)=>{
        const u = prog(f, o.f0, o.f1, o.ease ?? "inout");
        return {
            pos: lerp3(o.from, o.to, u),
            look: lerp3(o.look, o.look1 ?? o.look, u),
            fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u),
            roll: lerp(o.roll ?? 0, o.roll1 ?? o.roll ?? 0, u)
        };
    };
export const pan = (o)=>move({
        from: o.pos,
        to: o.pos,
        look: o.look,
        look1: o.look1,
        f0: o.f0,
        f1: o.f1,
        fov: o.fov,
        fov1: o.fov1,
        roll: o.roll,
        ease: o.ease
    });
export const reveal = (o)=>{
    const v = sub3(o.from, o.look), d0 = len3(v), dir = [
        v[0] / d0,
        v[1] / d0,
        v[2] / d0
    ];
    return (f)=>{
        const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), d = lerp(d0, o.toDist, u);
        return {
            pos: add3(o.look, [
                dir[0] * d,
                dir[1] * d,
                dir[2] * d
            ]),
            look: o.look,
            fov: lerp(o.fov ?? 40, o.fov1 ?? o.fov ?? 40, u),
            roll: o.roll ?? 0
        };
    };
};
export const crane = (o)=>move({
        from: o.pos,
        to: [
            o.pos[0],
            o.pos[1] + o.dy,
            o.pos[2]
        ],
        look: o.look,
        f0: o.f0,
        f1: o.f1,
        fov: o.fov,
        roll: o.roll,
        ease: o.ease
    });
export const track = (o)=>(f)=>{
        const t = o.target(f), tl = o.target(f - (o.lag ?? 0)), off = typeof o.offset === "function" ? o.offset(f) : o.offset;
        return {
            pos: add3(tl, off),
            look: add3(t, o.lookOffset ?? [
                0,
                0,
                0
            ]),
            fov: o.fov ?? 40,
            roll: o.roll ?? 0
        };
    };
export const dollyZoom = (o)=>{
    const v = sub3(o.from, o.look), d0 = len3(v), dir = [
        v[0] / d0,
        v[1] / d0,
        v[2] / d0
    ];
    return (f)=>{
        const u = prog(f, o.f0, o.f1, o.ease ?? "inout"), d = lerp(d0, o.toDist, u);
        return {
            pos: add3(o.look, [
                dir[0] * d,
                dir[1] * d,
                dir[2] * d
            ]),
            look: o.look,
            fov: Math.max(8, Math.min(100, 360 / Math.PI * Math.atan(Math.tan(o.fov * Math.PI / 360) * d0 / d))),
            roll: o.roll ?? 0
        };
    };
};
export const kickAmp = (f, kicks)=>{
    let a = 0;
    for (const [f0, g] of kicks){
        const n = Math.floor(f - f0 + 1e-6);
        if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
    }
    return a;
};
export const withKicks = (c, f, kicks)=>{
    const a = kickAmp(f, kicks);
    if (!a) return c;
    const d = sub3(c.look, c.pos), L = len3(d), h = Math.hypot(d[0], d[2]) || 1;
    const m = 3 / 640 * Math.tan(c.fov * Math.PI / 360) * L * a;
    return {
        ...c,
        look: [
            c.look[0] - d[2] / h * m,
            c.look[1] + 0.6 * m,
            c.look[2] + d[0] / h * m
        ],
        roll: c.roll + a * 0.004
    };
};
const warnedBox = new Set();
export const keepInside = (c, box, label = "", margin = 0.15)=>{
    const p = [
        0,
        1,
        2
    ].map((i)=>Math.max(box.min[i] + margin, Math.min(box.max[i] - margin, c.pos[i])));
    if (p[0] !== c.pos[0] || p[1] !== c.pos[1] || p[2] !== c.pos[2]) {
        if (!warnedBox.has(label)) {
            warnedBox.add(label);
            console.warn(`camera: "${label}" left the room (${c.pos.map((v)=>v.toFixed(2)).join(", ")}); clamped. Move the path inside or hide the wall.`);
        }
        return {
            ...c,
            pos: p
        };
    }
    return c;
};
const at = (c, az, d, y)=>[
        c[0] + Math.sin(rad(az)) * d,
        y,
        c[2] + Math.cos(rad(az)) * d
    ];
export const establish = (o)=>(f)=>dolly(at(o.subject, o.az ?? 40, o.dist ?? 6, o.h ?? o.subject[1] + 0.4), o.subject, pushK(f, o.f0 ?? 0, o.push ?? 0.0025), {
            fov: o.fov ?? 44,
            roll: o.roll ?? 0
        });
export const action = (o)=>{
    const fov = o.fov ?? 40, mid = [
        (o.actor[0] + o.target[0]) / 2,
        (o.actor[1] + o.target[1]) / 2,
        (o.actor[2] + o.target[2]) / 2
    ];
    const dx = o.target[0] - o.actor[0], dz = o.target[2] - o.actor[2], sep = Math.hypot(dx, dz) || 1, s = o.side ?? 1;
    const fit = sep * 1.35 / (2 * Math.tan(fov * Math.PI / 360) * ASPECT);
    const d = o.dist ?? Math.min(Math.max(fit, 2.2), o.maxDist ?? 99);
    const pos = [
        mid[0] + dz / sep * s * d,
        o.h ?? mid[1] + 0.1,
        mid[2] - dx / sep * s * d
    ];
    return (f)=>dolly(pos, mid, pushK(f, o.f0 ?? 0, o.push ?? 0.002), {
            fov,
            roll: o.roll ?? 0
        });
};
export const insert = (o)=>(f)=>dolly(at(o.object, o.az ?? 25, o.dist ?? 1.6, o.h ?? o.object[1] + 0.25), o.object, pushK(f, o.f0 ?? 0, o.push ?? 0.0025), {
            fov: o.fov ?? 36,
            roll: o.roll ?? 0
        });
export const reaction = (o)=>(f)=>dolly(at(o.face, o.az ?? 8, o.dist ?? 1.7, o.face[1]), o.face, pushK(f, o.f0 ?? 0, o.push ?? 0.003), {
            fov: o.fov ?? 34,
            roll: o.roll ?? 0
        });
export const mechanism = (o)=>orbit({
        center: o.center,
        radius: o.radius,
        r1: o.radius * 0.9,
        h: o.h,
        a0: o.a0 ?? -15,
        a1: (o.a0 ?? -15) + (o.sweep ?? 30),
        f0: o.f0,
        f1: o.f1,
        lookH: o.lookH,
        fov: o.fov ?? 42,
        roll: o.roll ?? 0,
        ease: "inout"
    });
export const payoff = (o)=>orbit({
        center: o.subject,
        radius: o.dist ?? 4,
        r1: (o.dist ?? 4) * (o.pull ?? 1.35),
        h: o.h ?? o.subject[1] + 0.4,
        a0: o.az ?? 20,
        a1: o.az ?? 20,
        f0: o.f0,
        f1: o.f1,
        fov: o.fov ?? 44,
        roll: 0,
        roll1: o.roll ?? 0.07,
        ease: "inout"
    });
export const low = (o)=>(f)=>dolly(at(o.subject, o.az ?? 28, o.dist ?? 2.4, o.h ?? 0.3), o.subject, pushK(f, o.f0 ?? 0, o.push ?? 0.002), {
            fov: o.fov ?? 52,
            roll: o.roll ?? 0
        });
export const closeup = (o)=>(f)=>dolly(at(o.face, o.az ?? 20, o.dist ?? 1.0, o.face[1]), o.face, pushK(f, o.f0 ?? 0, o.push ?? 0.003), {
            fov: o.fov ?? 28,
            roll: o.roll ?? 0
        });
export const WHIP_EASE = [
    0.7,
    0,
    0.3,
    1
];
export const whip = (o)=>{
    const dur = Math.max(8, Math.min(18, Math.round(o.dur ?? 12)));
    return {
        key: {
            f: o.f,
            dur,
            ease: WHIP_EASE,
            s: o.to
        },
        blur: {
            mode: "MOTION_BLUR",
            a: o.f - 5,
            b: o.f + dur + 6,
            shutter: o.shutter ?? 0.9
        }
    };
};
export const yawed = (s, deg, roll = 0)=>(f)=>{
        const c = s(f), d = sub3(c.look, c.pos), a = rad(deg), cs = Math.cos(a), sn = Math.sin(a);
        return {
            ...c,
            look: [
                c.pos[0] + d[0] * cs + d[2] * sn,
                c.look[1],
                c.pos[2] - d[0] * sn + d[2] * cs
            ],
            roll: (c.roll ?? 0) + roll
        };
    };
