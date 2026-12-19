import { glide, runKeys } from "./camera.js";
export const LEAD = 10;
export const MOVE = 30;
export const CREEP = 0.0015;
export const RACK = 12;
export const creep = (s, f0, rate = CREEP)=>(f)=>{
        const c = s(f), k = 1 - Math.min(0.12, Math.max(0, f - f0) * rate);
        return {
            ...c,
            pos: [
                0,
                1,
                2
            ].map((i)=>c.look[i] + (c.pos[i] - c.look[i]) * k)
        };
    };
export const landKeys = (beats, from = 0)=>beats.map((b, i)=>{
        const dur = Math.max(15, b.dur ?? MOVE), land = i ? b.word - LEAD : from;
        return {
            f: Math.max(from, b.cut ? land : land - dur),
            dur,
            cut: b.cut,
            s: creep(b.s, Math.max(from, land))
        };
    });
export const rackFocus = (beats, from = 0, keys)=>{
    if (!beats.some((b)=>b.focus)) return (_f)=>undefined;
    const lands = beats.map((b, i)=>i ? b.word - LEAD : from);
    const lookAt = (f)=>keys ? runKeys(keys, f).look : [
            0,
            0,
            0
        ];
    const pt = (i, f)=>{
        const b = beats[i].focus;
        return b ? typeof b === "function" ? b(f) : b : undefined;
    };
    const lerp3 = (a, b, u)=>[
            a[0] + (b[0] - a[0]) * u,
            a[1] + (b[1] - a[1]) * u,
            a[2] + (b[2] - a[2]) * u
        ];
    return (f)=>{
        let k = 0;
        for(let i = 0; i < beats.length; i++)if (f >= lands[i]) k = i;
        const here = pt(k, f), j = k + 1;
        if (j < beats.length) {
            const r = beats[j].cut ? 0 : beats[j].rack ?? RACK, t0 = lands[j] - r;
            if (r > 0 && f >= t0 && (here || pt(j, f))) return lerp3(here ?? lookAt(f), pt(j, f) ?? lookAt(f), glide((f - t0) / r));
        }
        return here;
    };
};
