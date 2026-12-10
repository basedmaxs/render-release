import { Track } from "./action.js";
export const STILL = 0.15;
const bodyStep = (t, g, fps)=>{
    const p0 = t.at(g, fps), p1 = t.at(g + 1, fps);
    return Math.hypot(p1.x - p0.x, p1.z - p0.z) * fps + Math.abs(p1.y - p0.y) * fps * 1.5 + Math.abs((p1.gk ?? 0) - (p0.gk ?? 0)) * fps;
};
const stepIn = (tracks, a, b, fps)=>{
    let v = 0;
    for(let g = a; g < b; g++)v = Math.max(v, ...tracks.map((t)=>bodyStep(t, g, fps)));
    return v;
};
export const cutSides = (A, endA, B, startB = 0, fps = 30, win = 5)=>{
    const a = A.length ? stepIn(A, endA - win - 1, endA - 1, fps) : Infinity, b = B.length ? stepIn(B, startB, startB + win, fps) : Infinity, stillA = a < STILL, stillB = b < STILL, notes = [];
    if (stillA) notes.push(`A side: no body moves in the last ${win} frames of the shot before the cut (speed ${a.toFixed(2)}): start the move before the cut (the hand already swinging for the handle)`);
    if (stillB) notes.push(`B side: no body moves in the first ${win} frames of the shot after the cut (speed ${b.toFixed(2)}): open the shot inside the move, not on a held pose`);
    return {
        a,
        b,
        stillA,
        stillB,
        notes
    };
};
