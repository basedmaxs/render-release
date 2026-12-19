const hex = (h)=>[
        1,
        3,
        5
    ].map((i)=>parseInt(h.slice(i, i + 2), 16));
const toHex = (c)=>"#" + c.map((v)=>Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const isHex = (s)=>typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s);
const mixAny = (a, b, k)=>{
    if (a === undefined) return k >= 0.5 ? b : a;
    if (b === undefined) return k < 0.5 ? a : b;
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
    if (isHex(a) && isHex(b)) {
        const x = hex(a), y = hex(b);
        return toHex(x.map((v, i)=>v + (y[i] - v) * k));
    }
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v)=>typeof v === "number") ? a.map((v, i)=>v + (b[i] - v) * k) : k < 0.5 ? a : b;
    if (a && b && typeof a === "object" && typeof b === "object") {
        const o = {};
        for (const key of new Set([
            ...Object.keys(a),
            ...Object.keys(b)
        ]))o[key] = mixAny(a[key], b[key], k);
        return o;
    }
    return k < 0.5 ? a : b;
};
export const mixPreset = (A, B, k)=>{
    const P = mixAny({
        ...A,
        vol: undefined
    }, {
        ...B,
        vol: undefined
    }, k);
    if (A.vol && B.vol) P.vol = mixAny(A.vol, B.vol, k);
    else if (A.vol) P.vol = {
        ...A.vol,
        gain: A.vol.gain * (1 - k)
    };
    else if (B.vol) P.vol = {
        ...B.vol,
        gain: B.vol.gain * k
    };
    else delete P.vol;
    if (P.vol && P.vol.gain < 0.02) delete P.vol;
    return P;
};
export const withWeather = (P, cover, fog)=>cover === undefined && (fog === undefined || fog === 1) ? P : {
        ...P,
        cloud: {
            ...P.cloud,
            cover: cover ?? P.cloud.cover
        },
        fogDensity: P.fogDensity * (fog ?? 1)
    };
export const lightingAt = (story, id, f, PRESETS)=>{
    const s = story.SHOTS[id - 1], sky = story.skyAt ? story.skyAt(f) : null;
    if (!sky) return {
        light: s.light,
        P: withWeather(PRESETS[s.light], s.cover, s.fog),
        sun: s.sun,
        k: 0
    };
    const A = withWeather(PRESETS[sky.a], sky.cover[0], sky.fog[0]), B = withWeather(PRESETS[sky.b], sky.cover[1], sky.fog[1]);
    return {
        light: s.light,
        P: mixPreset(A, B, sky.k),
        sun: sky.sun,
        k: sky.k
    };
};
