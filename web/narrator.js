import { ASPECT } from "./camera.js";
import { LEAD, MOVE } from "./landhold.js";
const { sin, cos, tan, atan, hypot, max, min, PI } = Math;
const rad = (d)=>d * PI / 180;
const SIZES = {
    wide: {
        fov: 52,
        width: 5.0,
        height: 3.2
    },
    medium: {
        fov: 42,
        width: 2.4,
        height: 2.2
    },
    close: {
        fov: 34,
        width: 1.2,
        height: 1.2
    },
    insert: {
        fov: 28,
        width: 0.5,
        height: 0.6
    }
};
export const MARKS = [];
const asFn = (t)=>typeof t === "function" ? t : Array.isArray(t) ? ()=>t : (f)=>{
        const p = t.fig(f).pos;
        return [
            p[0],
            p[1] + (t.h ?? 1.15),
            p[2]
        ];
    };
export const fitDist = (w, h, fov, margin = 1.15)=>{
    const vh = tan(rad(fov) / 2), hh = vh * ASPECT;
    return max(0.8, w / 2 * margin / hh, h / 2 * margin / vh);
};
export const blocked = (cam, target, p, r = 0.45)=>{
    const dx = target[0] - cam[0], dz = target[2] - cam[2], l2 = dx * dx + dz * dz;
    if (l2 < 1e-6) return false;
    const t = ((p[0] - cam[0]) * dx + (p[2] - cam[2]) * dz) / l2;
    if (t < 0.05 || t > 0.97) return false;
    return hypot(cam[0] + dx * t - p[0], cam[2] + dz * t - p[2]) < r;
};
const lens = (c)=>{
    const ts = (Array.isArray(c.target) && c.target.length && typeof c.target[0] !== "number" ? c.target : [
        c.target
    ]).map(asFn);
    const av = (c.avoid ?? []).map(asFn), sz = SIZES[c.size ?? "medium"], r = c.clear ?? 0.45;
    return (f)=>{
        const ps = ts.map((t)=>t(f));
        const lo = [
            min(...ps.map((p)=>p[0])),
            min(...ps.map((p)=>p[1])),
            min(...ps.map((p)=>p[2]))
        ], hi = [
            max(...ps.map((p)=>p[0])),
            max(...ps.map((p)=>p[1])),
            max(...ps.map((p)=>p[2]))
        ];
        const mid = [
            (lo[0] + hi[0]) / 2,
            (lo[1] + hi[1]) / 2,
            (lo[2] + hi[2]) / 2
        ];
        const w = max(c.width ?? sz.width, hypot(hi[0] - lo[0], hi[2] - lo[2]) + sz.width * 0.35), h = max(sz.height, hi[1] - lo[1] + sz.height * 0.5);
        const dist = fitDist(w, h, sz.fov), base = c.from ?? 0, a0 = av.map((g)=>g(f));
        const at = (deg)=>[
                mid[0] + sin(rad(deg)) * dist,
                mid[1] + (c.lift ?? 0.2),
                mid[2] + cos(rad(deg)) * dist
            ];
        let az = base;
        if (a0.length) for (const k of [
            0,
            15,
            -15,
            30,
            -30,
            45,
            -45,
            60,
            -60,
            75,
            -75
        ]){
            const p = at(base + k);
            if (!a0.some((q)=>blocked(p, mid, q, r)) && !ps.some((t)=>a0.some((q)=>blocked(p, t, q, r)))) {
                az = base + k;
                break;
            }
        }
        return {
            pos: at(az),
            look: mid,
            fov: sz.fov
        };
    };
};
export const narrate = (a, cues, end)=>{
    const out = [];
    cues.forEach((c, i)=>{
        const cam = lens(c), next = cues[i + 1], from = i ? c.word - LEAD : a, to = next ? next.word - LEAD : end ?? from + 120;
        out.push({
            word: i ? c.word : a,
            s: cam,
            dur: c.dur ?? MOVE,
            cut: c.cut
        });
        const ts = (Array.isArray(c.target) && c.target.length && typeof c.target[0] !== "number" ? c.target : [
            c.target
        ]).map(asFn);
        MARKS.push({
            a: from,
            b: to,
            leave: next ? max(15, next.dur ?? MOVE) : 0,
            word: c.word,
            targets: ts,
            avoid: (c.avoid ?? []).map(asFn),
            clear: c.clear ?? 0.45,
            cam,
            note: c.note,
            size: c.size ?? "medium"
        });
    });
    return out;
};
