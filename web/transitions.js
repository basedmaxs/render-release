import { easeFn } from "./camera.js";
export const DISSOLVE_FRAMES = 6, PUSH_OVERLAP = 2;
const at = (p, f)=>typeof p === "function" ? p(f) : p;
const sub = (a, b)=>[
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
const add = (a, b)=>[
        a[0] + b[0],
        a[1] + b[1],
        a[2] + b[2]
    ];
const len = (a)=>Math.hypot(a[0], a[1], a[2]);
const lerp3 = (a, b, u)=>[
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u
    ];
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
export const matchCut = (prev, a, b, o = {})=>()=>{
        const c = prev(), off = sub(c.pos, a), look = add(b, sub(c.look, a));
        let pos = add(b, off), fov = c.fov;
        const minY = o.minY ?? 1.0;
        if (pos[1] < minY) {
            const d0 = len(off);
            pos = [
                pos[0],
                minY,
                pos[2]
            ];
            fov = 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) * len(sub(pos, b)) / d0) * 180 / Math.PI;
        }
        return {
            pos,
            look,
            fov,
            roll: c.roll
        };
    };
export const pushInto = (o)=>(f)=>{
        const c0 = o.from(Math.min(f, o.f0)), t = at(o.target, f), u = easeFn(o.ease ?? "in")(clamp01((f - o.f0) / Math.max(1, o.f1 - o.f0)));
        const d = sub(t, c0.pos), l = len(d) || 1, near = sub(t, [
            d[0] / l * (o.end ?? 0.15),
            d[1] / l * (o.end ?? 0.15),
            d[2] / l * (o.end ?? 0.15)
        ]);
        return {
            ...c0,
            pos: lerp3(c0.pos, near, u),
            look: lerp3(c0.look, t, u)
        };
    };
export const pullFrom = (o)=>(f)=>{
        const end = o.to(f), t = at(o.surface, f), u = easeFn(o.ease ?? "out")(clamp01((f - o.f0) / Math.max(1, o.f1 - o.f0)));
        const d = sub(t, o.to(o.f1).pos), l = len(d) || 1, s = o.start ?? 0.15, near = sub(t, [
            d[0] / l * s,
            d[1] / l * s,
            d[2] / l * s
        ]);
        return {
            ...end,
            pos: lerp3(near, end.pos, u),
            look: lerp3(t, end.look, u)
        };
    };
export const xfadeOf = (shots)=>{
    const out = {};
    for (const s of shots)if (s.via?.kind === "dissolve") out[s.id] = s.via.frames ?? DISSOLVE_FRAMES;
    else if (s.via?.kind === "push") out[s.id] = s.via.frames ?? PUSH_OVERLAP;
    return out;
};
export const layersFrom = (shots, xfade)=>(f)=>{
        for (const s of shots){
            const x = xfade[s.id];
            if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [
                {
                    id: s.id - 1,
                    alpha: 1
                },
                {
                    id: s.id,
                    alpha: (f - (s.a - x / 2) + 1) / (x + 1)
                }
            ];
        }
        return [
            {
                id: (shots.find((s)=>f >= s.a && f < s.b) ?? shots[shots.length - 1]).id,
                alpha: 1
            }
        ];
    };
