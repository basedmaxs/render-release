
export const LEAD = 10;
export const MOVE = 30;
export const CREEP = 0.0015;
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
