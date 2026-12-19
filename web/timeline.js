import { FACES } from "./faces.js";
export const GESTURE_FRAMES = 5;
export const GESTURE_LEAD = 4;
export const HEAD_TRAIL = 3;
export const FACE_LEAD = 2;
export const DISSOLVE = 6;
export const msToFrame = (ms, fps = 30)=>Math.round(ms / 1000 * fps);
export const beat = (wordFrame)=>wordFrame - GESTURE_LEAD;
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const bezier = (x1, y1, x2, y2)=>(x)=>{
        x = clamp01(x);
        if (x === 0 || x === 1) return x;
        const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
        let t = x;
        for(let i = 0; i < 8; i++){
            const e = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx;
            if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break;
            t -= e / d;
        }
        return ((ay * t + by) * t + cy) * t;
    };
export const easeOut = bezier(0.2, 0.9, 0.3, 1);
export const easeInOut = bezier(0.6, 0, 0.3, 1);
export const easeBack = (x)=>{
    const s = 1.6, u = clamp01(x) - 1;
    return u * u * ((s + 1) * u + s) + 1;
};
export const lerpClamp = (x, a0, a1, b0, b1, easing = (t)=>t)=>b0 + (b1 - b0) * easing(clamp01((x - a0) / (a1 - a0)));
export const keyed = (frame, keys, base, easing = easeOut)=>{
    let v = base;
    for (const k of keys){
        const dur = k.dur ?? GESTURE_FRAMES;
        if (frame >= k.at) v = k.value;
        else if (frame > k.at - dur) {
            v = lerpClamp(frame, k.at - dur, k.at, v, k.value, easing);
            break;
        } else break;
    }
    return v;
};
const nameOf = (f)=>typeof f === "string" ? f : "neutral";
export const faceAt = (frame, keys, start = "neutral")=>{
    let face = start, since = 0, blink = 0;
    for (const k of [
        ...keys
    ].sort((a, b)=>a.word - b.word)){
        const land = k.word - FACE_LEAD;
        if (frame >= land) {
            face = k.face;
            since = land;
        } else if (frame === land - 1) blink = 1;
        else if (frame === land - 2) blink = 0.5;
    }
    if (blink === 0) {
        const p = frame % 100;
        if (p === 60 || p === 62) blink = 0.5;
        if (p === 61) blink = 1;
    }
    const resolved = typeof face === "string" ? FACES[face] ?? FACES.neutral : face;
    return {
        name: nameOf(face),
        face: resolved,
        age: frame - since,
        blink
    };
};
